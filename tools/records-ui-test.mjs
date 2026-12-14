import { strict as assert } from "node:assert";
globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
};
const { emailUI, recordsUI, shift, recordsKey } = await import("../records.js");
let labels, hits;
globalThis.Path2D = class {};
const c = {
  translate() {},
  scale() {},
  createLinearGradient() {
    return { addColorStop() {} };
  },
  fill() {},
  stroke() {},
  font: "",
  measureText: (text) => ({ width: text.length * 7 }),
  save() {},
  restore() {},
  beginPath() {},
  rect() {},
  clip() {},
};
function render(fn) {
  labels = [];
  hits = [];
  fn({
    rect() {},
    grad() {},
    label(text, x, y) {
      labels.push({ text, x, y });
    },
    hit(x, y, w, h, run) {
      hits.push({ x, y, w, h, run });
    },
    c,
  });
}
function click(x, y) {
  const h = hits.findLast(
    (h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h,
  );
  assert.ok(h, `missing hit at ${x},${y}`);
  h.run();
}
render(emailUI);
assert.ok(labels.some((l) => l.text === "Daily case reviews"));
assert.ok(labels.some((l) => l.text === "Today, 22 October 2004"));
assert.ok(labels.some((l) => l.text === "Important"));
assert.ok(!labels.some((l) => l.text === "PIN"));
assert.ok(
  labels.some((l) =>
    l.text.includes("physical records can be found in the archive"),
  ),
);
assert.ok(
  labels
    .map((l) => l.text)
    .join(" ")
    .includes(
      "Your three assigned cases are available in the Records application.",
    ),
);
assert.ok(!labels.some((l) => l.text.includes("Folder on my desk")));
assert.deepEqual(
  labels.filter((l) => l.x === 32 && (l.y - 98) % 64 === 0).map((l) => l.text),
  [
    "Helen Carter",
    "Daniel Foster",
    "Sarah Mitchell",
    "Helen Carter",
    "Helen Carter",
    "Helen Carter",
    "Michael Bennett",
  ],
);
click(40, 165);
render(emailUI);
assert.ok(labels.some((l) => l.text === "UV torch"));
assert.ok(labels.some((l) => l.text === "19 October 2004"));
assert.ok(
  labels
    .map((l) => l.text)
    .join(" ")
    .includes("UV torch is still on Michael's desk, number 04?"),
);
click(40, 225);
render(emailUI);
assert.ok(labels.some((l) => l.text === "Have you heard from Michael?"));
assert.ok(labels.some((l) => l.text === "18 October 2004"));
click(40, 353);
render(emailUI);
assert.ok(labels.some((l) => l.text === "Outstanding assignments"));
assert.ok(labels.some((l) => l.text === "11 October 2004"));
click(40, 417);
render(emailUI);
assert.ok(labels.some((l) => l.text === "Bathroom lights"));
assert.ok(labels.some((l) => l.text === "5 October 2004"));
click(40, 482);
render(emailUI);
assert.ok(labels.some((l) => l.text === "Michael Bennett"));
assert.ok(labels.some((l) => l.text === "Michael"));
assert.ok(
  labels
    .map((l) => l.text)
    .join(" ")
    .includes("I've left the documents on my desk."),
);
assert.ok(!labels.some((l) => /desk (04|05)|number 04/.test(l.text)));
render(recordsUI);
click(60, 245);
render(recordsUI);
assert.ok(labels.some((l) => l.text.includes("preceding assigned case")));
click(160, 122);
for (const key of "0248") recordsKey({ key });
recordsKey({ key: "Enter" });
render(recordsUI);
assert.ok(labels.some((l) => l.text.includes("preceding assigned case")));
click(60, 200);
render(recordsUI);
assert.ok(
  labels.some((l) => l.text.includes("physical records in the archive")),
);
click(280, 483);
assert.equal(shift.getReview("0246").decision, "approve");
render(recordsUI);
click(60, 245);
render(recordsUI);
click(420, 483);
render(recordsUI);
assert.equal(shift.completed, 1);
click(270, 317);
assert.equal(shift.getReview("0247").decision, "return");
render(recordsUI);
assert.ok(labels.some((l) => l.text === "Status: Returned for Review"));
console.log("Records and email UI checks passed.");

render(emailUI);
assert.ok(labels.some((l) => l.text === "4 October 2004"));
click(43, 106);
render(emailUI);
assert.ok(labels.some((l) => l.text === "22 October 2004"));
assert.ok(!labels.some((l) => l.text.includes("Today")));

for (const [query, expected] of [
  ...["MED-0187", "MED0187", "MED 0187", "med-0187", "0187", "187"].map(q => [q, "MED-0187"]),
  ["0261", "0261"], ["261", "0261"],
]) {
  render(recordsUI);
  click(160, 122);
  for (let i = 0; i < 20; i++) recordsKey({ key: "Backspace" });
  for (const key of query) recordsKey({ key });
  recordsKey({ key: "Enter" });
  render(recordsUI);
  assert.ok(labels.some(l => l.text === "Reference " + expected), query);
}
console.log("Reference normalization checks passed.");
