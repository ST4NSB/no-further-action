import { strict as assert } from "node:assert";
globalThis.localStorage = {
  getItem() {
    return null;
  },
  setItem() {},
};
const { emailUI, recordsUI, shift, recordsKey, scrollEmail } = await import("../records.js");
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
  h.run(x, y);
}
render(emailUI);
assert.ok(labels.some(l => l.text === "Records review responsibilities"));
assert.ok(labels.some(l => l.text === "12 January 2004"));
assert.ok(labels.some(l => l.text === "Important"));
assert.ok(labels.some(l => l.text.includes("Welcome to the Records Audit")));
const initialBodyY = labels.find(l => l.text === "Hi Johan,").y;
click(775, 500); render(emailUI);
assert.ok(labels.find(l => l.text === "Hi Johan,").y < initialBodyY);
const scrolledBodyY = labels.find(l => l.text === "Hi Johan,").y;
click(775, 232); render(emailUI);
assert.ok(labels.find(l => l.text === "Hi Johan,").y > scrolledBodyY);
click(690, 205); render(emailUI);
assert.ok(labels.some(l => l.text === "Today, 22 October 2004"));
assert.ok(labels.map(l => l.text).join(" ").includes("Your three assigned cases are available in the Records application."));
assert.ok(!labels.some(l => l.text === "Coffee" || l.text === "Office printer"));
click(40, 150); render(emailUI);
assert.ok(labels.some(l => l.text === "UV torch"));
assert.ok(labels.map(l => l.text).join(" ").includes("UV torch is still on Michael's desk, number 04?"));
click(40, 205); render(emailUI);
assert.ok(labels.some(l => l.text === "Have you heard from Michael?"));
click(690, 205); render(emailUI);
assert.ok(labels.some(l => l.text.includes("I haven't heard from him either.")));
click(40, 260); render(emailUI);
assert.ok(labels.some(l => l.text === "Outstanding assignments"));
click(690, 205); render(emailUI);
assert.ok(labels.some(l => l.text === "Michael Bennett"));
assert.ok(!labels.some(l => l.text === "Case 0261 correspondence"));
scrollEmail(9999, 100); render(emailUI);
assert.ok(labels.some(l => l.text === "Older records"));
assert.ok(labels.some(l => l.text === "Returning case folders"));
assert.ok(labels.some(l => l.text === "9 threads"));
render(recordsUI);
assert.ok(!labels.some((l) => l.text === "0247" || l.text === "0248"));
assert.equal(labels.filter((l) => l.text === "Case locked").length, 2);
click(160, 122);
for (const key of "0248") recordsKey({ key });
recordsKey({ key: "Enter" });
render(recordsUI);
assert.ok(labels.some((l) => l.text.includes("No record found")));
click(60, 200);
render(recordsUI);
assert.ok(
  labels.some((l) => l.text.includes("physical records in the archive")),
);
assert.ok(!hits.some((h) => h.x <= 280 && h.x + h.w > 280 && h.y <= 483 && h.y + h.h > 483));
assert.equal(shift.getReview("0246"), null);
shift.inspect("0246");
render(recordsUI);
click(280, 483);
assert.equal(shift.getReview("0246").decision, "approve");
render(recordsUI);
assert.ok(labels.some((l) => l.text === "0247"));
assert.ok(!labels.some((l) => l.text === "0248" && l.x === 59));
assert.equal(labels.filter((l) => l.text === "Case locked").length, 1);
click(60, 245);
render(recordsUI);
shift.inspect("0247");
render(recordsUI);
click(420, 483);
render(recordsUI);
assert.equal(shift.completed, 1);
click(270, 317);
assert.equal(shift.getReview("0247").decision, "return");
render(recordsUI);
assert.ok(labels.some((l) => l.text === "Status: Returned for Review"));
console.log("Records and email UI checks passed.");

scrollEmail(-9999, 100); render(emailUI);
click(43, 106); render(emailUI);
click(690, 205); render(emailUI);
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
