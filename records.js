import { icon } from "./pc-icons.js";
import { createShift, RETURN_REASONS, ASSIGNED_REFERENCES } from "./shift.js";
export const shift = createShift();
const summaries = {
  "0246":
    "A resident reported knocking inside a bedroom wall. Maintenance secured loose heating pipes; the resident reports no further noise. Resolved.",
  "0247":
    "A resident reported visual disturbances after a medication change. The medication was discontinued and symptoms resolved. No further assessment required.",
  "0248":
    "The child expressed concerns about his motherâ€™s identity. After assessment and contact with her, he withdrew them. Reunification was completed; no further intervention is recommended.",
  "0261":
    "Historical psychological assessment. Status: Approved. Reviewed by Michael Bennett. Further action: None required.",
  "MED-0187":
    "Medical records enquiry. Received: 19/08/2004. Closed: 20/08/2004. Status: Closed. All relevant documentation has been reviewed. No discrepancies identified. Further action: None required.",
};
let selected = ASSIGNED_REFERENCES[0],
  search = "",
  searchFocus = false,
  choosingReason = false;
let matches = [];
function referenceParts(value) {
  const match = value.toUpperCase().replace(/[\s-]/g, "").match(/^([A-Z]*)(\d+)$/);
  return match ? { prefix: match[1], number: match[2].replace(/^0+(?=\d)/, "") } : null;
}
function searchRecord() {
  const query = referenceParts(search);
  matches = query ? Object.keys(summaries).filter((ref) => {
    const candidate = referenceParts(ref);
    return candidate.number === query.number && (!query.prefix || candidate.prefix === query.prefix);
  }) : [];
  selected = matches.length === 1 ? matches[0] : matches.length ? "search-results" : "not-found";
  searchFocus = false;
  choosingReason = false;
}
function wrap(
  label,
  c,
  text,
  x,
  y,
  width,
  size = 15,
  lineHeight = 22,
  color = "#151515",
) {
  c.font = `${size}px Tahoma, Arial`;
  for (const paragraph of text.split("\n")) {
    if (!paragraph) {
      y += 10;
      continue;
    }
    let line = "";
    for (const word of paragraph.split(" ")) {
      if (line && c.measureText(line + " " + word).width > width) {
        label(line, x, y, size, color);
        y += lineHeight;
        line = "";
      }
      line += (line ? " " : "") + word;
    }
    label(line, x, y, size, color);
    y += lineHeight;
  }
  return y;
}
const titles = {
  "0246": "Nighttime disturbances",
  "0247": "Medication review",
  "0248": "Family reunification",
  "0261": "Historical psychological assessment",
  "MED-0187": "Medical records enquiry",
};
const blue = "#133966",
  ink = "#1c2936",
  edge = "#7e94ad";
function pane(rect, x, y, w, h) {
  rect(x, y, w, h, edge);
  rect(x + 1, y + 1, w - 2, h - 2, "#fff");
}
function button(ui, x, y, w, text, action, primary = false) {
  const { rect, grad, label, hit, c } = ui;
  rect(x, y, w, 30, "#294e79");
  rect(x + 1, y + 1, w - 2, 28, primary ? "#ecac37" : "#fff");
  grad(x + 2, y + 2, w - 4, 26, "#fff", "#f8f7f4", "#dedbcf");
  c.save();
  c.textAlign = "center";
  label(text, x + w / 2, y + 20, 14, "#171b20");
  c.restore();
  hit(x, y, w, 30, action);
}
function statusBar(ui, left, right) {
  const { rect, label } = ui;
  rect(0, 540, 800, 1, "#aaa795");
  rect(0, 541, 800, 1, "white");
  rect(566, 545, 1, 17, "#aba896");
  rect(567, 545, 1, 17, "white");
  label(left, 12, 558, 13, ink);
  label(right, 580, 558, 13, ink);
}
function endLabel(ui, text, x, y, size, color, weight) {
  ui.c.save();
  ui.c.textAlign = "right";
  ui.label(text, x, y, size, color, weight);
  ui.c.restore();
}
export function recordsUI(ui) {
  const { rect, label, hit, c, grad } = ui;
  rect(0, 32, 800, 534, "#ece9d8");
  grad(0, 32, 800, 63, "#fff", "#edf3fc", "#d2e3fa");
  icon(c, "Records", 15, 43, 41);
  label("Records Audit and Review", 68, 61, 21, blue, "bold");
  label("Clinical Audit Department", 69, 82, 14, "#46617e");
  endLabel(ui, "Johan Lenonian", 780, 60, 15, blue, "bold");
  endLabel(ui, "Records Review Officer", 780, 81, 14, "#435771");
  rect(0, 94, 800, 1, "#93a9c5");
  icon(c, "search", 15, 111, 22);
  label("Reference", 44, 128, 14, ink, "bold");
  rect(127, 106, 202, 32, searchFocus ? "#286bc1" : edge);
  rect(129, 108, 198, 28, "white");
  c.save();
  c.beginPath();
  c.rect(134, 109, 189, 26);
  c.clip();
  c.font = "15px Tahoma, Arial";
  const fieldX = Math.min(135, 318 - c.measureText(search).width);
  label(search, fieldX, 127, 15, ink);
  if (searchFocus)
    rect(fieldX + c.measureText(search).width + 1, 113, 1, 18, ink);
  c.restore();
  hit(
    127,
    106,
    202,
    32,
    () => {
      searchFocus = true;
      choosingReason = false;
    },
    "text",
  );
  button(ui, 339, 107, 82, "Search", searchRecord);
  label(
    "Search assigned and archived records by reference.",
    439,
    127,
    13,
    "#494c50",
  );
  // The list and the detail pane use the same header and bottom baselines.
  pane(rect, 12, 150, 219, 379);
  pane(rect, 241, 150, 547, 379);
  for (const [x, w] of [
    [13, 217],
    [242, 545],
  ]) {
    grad(x, 151, w, 32, "#f4f8ff", "#c6d9f1");
    rect(x, 183, w, 1, "#92aac8");
  }
  label("Assigned reviews", 24, 172, 15, blue, "bold");
  label("Record details", 259, 172, 15, blue, "bold");
  const status = (ref) => {
    const review = shift.getReview(ref);
    if (review)
      return review.decision === "approve" ? "Approved" : "Returned for Review";
    return shift.isAvailable(ref) ? "Pending" : "Locked";
  };
  ASSIGNED_REFERENCES.forEach((ref, i) => {
    const y = 184 + i * 56,
      active = selected === ref,
      locked = !shift.isAvailable(ref);
    if (active) rect(13, y, 217, 55, "#316ac5");
    rect(13, y + 55, 217, 1, "#e1e6ef");
    icon(c, locked ? "lock" : "Records", 24, y + 14, 25);
    label(ref, 59, y + 22, 16, active ? "white" : blue, "bold");
    label(
      status(ref),
      59,
      y + 42,
      13,
      active ? "#fff" : locked ? "#636d79" : "#334a5f",
    );
    hit(13, y, 217, 55, () => {
      selected = ref;
      searchFocus = choosingReason = false;
    });
  });
  rect(13, 470, 217, 58, "#f2f5fa");
  rect(13, 469, 217, 1, "#ced8e2");
  label("Completed", 25, 492, 13, ink);
  endLabel(ui, shift.completed + " of 3", 217, 492, 13, ink, "bold");
  for (let i = 0; i < 3; i++)
    rect(25 + i * 65, 503, 62, 10, i < shift.completed ? "#4b9639" : "#d3dbe6");
  statusBar(
    ui,
    searchFocus
      ? "Enter a reference and press Enter to search."
      : "Records Audit and Review",
    "Assigned reviews: " + shift.completed + " / 3",
  );
  if (!selected || selected === "not-found") {
    label(
      selected
        ? "No record found."
        : "Select an assigned record or search by reference.",
      259,
      221,
      15,
      ink,
    );
    return;
  }
  if (selected === "search-results") {
    label("Matching records", 260, 213, 16, blue, "bold");
    matches.forEach((ref, i) => {
      const y = 230 + i * 48;
      label(ref + "  —  " + titles[ref], 260, y + 20, 15, blue);
      hit(250, y, 525, 44, () => { selected = ref; });
    });
    return;
  }
  const assigned = ASSIGNED_REFERENCES.includes(selected);
  const review = shift.getReview(selected);
  endLabel(
    ui,
    assigned ? status(selected) : "Read-only record",
    770,
    172,
    14,
    blue,
  );
  label("Reference " + selected, 260, 213, 14, "#486689", "bold");
  if (assigned && !shift.isAvailable(selected)) {
    label("Complete the preceding assigned case first.", 260, 248, 15, ink);
    return;
  }
  label(titles[selected], 259, 242, 20, blue, "bold");
  rect(260, 254, 508, 1, "#d7e1ea");
  wrap(label, c, summaries[selected], 260, 282, 507, 15, 22, ink);
  if (review) {
    label("Status: " + status(selected), 260, 415, 15, blue, "bold");
    if (review.reason)
      wrap(label, c, "Reason: " + review.reason, 260, 443, 506);
    return;
  }
  if (!assigned) return;
  rect(242, 393, 545, 135, "#f5f6f7");
  rect(242, 392, 545, 1, "#ccd5df");
  wrap(
    label,
    c,
    "Consult the corresponding physical records in the archive before submitting your decision.",
    260,
    419,
    490,
    14,
    20,
    "#364c61",
  );
  button(
    ui,
    260,
    468,
    120,
    "Approve",
    () => shift.submit(selected, "approve"),
    true,
  );
  button(ui, 392, 468, 175, "Return for Review", () => (choosingReason = true));
  if (choosingReason) {
    // Occlude the decision controls, including their hit targets.
    rect(242, 260, 545, 268, "#f3f2e9");
    hit(242, 260, 545, 268, () => {}, "default");
    label("Choose a reason for return:", 260, 289, 15, blue, "bold");
    pane(rect, 259, 302, 510, 176);
    RETURN_REASONS.forEach((reason, i) => {
      const y = 303 + i * 29;
      if (i % 2) rect(260, y, 508, 29, "#eef4fc");
      label(reason, 270, y + 20, 14, ink);
      hit(260, y, 508, 29, () => {
        shift.submit(selected, "return", reason);
        choosingReason = false;
      });
    });
    button(ui, 674, 488, 95, "Cancel", () => (choosingReason = false));
  }
}
export function recordsKey(e) {
  if (!searchFocus) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Backspace") search = search.slice(0, -1);
  else if (e.key === "Enter") searchRecord();
  else if (
    e.key.length === 1 &&
    /^[a-z0-9\s-]$/i.test(e.key) &&
    search.length < 20
  )
    search += e.key.toUpperCase();
}
const messages = [
  {
    to: "Johan Lenonian",
    subject: "Daily case reviews",
    important: true,
    date: "22 October 2004",
    body: "Johan,\n\nYour three assigned cases are available in the Records application.\n\nThe corresponding physical records can be found in the archive. Please check the original documentation against the electronic summaries before submitting your reviews.\n\nIf any discrepancies or outstanding concerns are identified, return the case for further review.\n\nPlease ensure all assigned reviews are completed before leaving.\n\nHelen Carter\nRecords Audit and Review Department",
    from: "Helen Carter",
  },
  {
    to: "Johan Lenonian",
    subject: "UV torch",
    date: "19 October 2004",
    body: "Hi Johan,\n\nIf you're in this evening, could you check whether my UV torch is still on Michael's desk, number 04? He borrowed it a couple of weeks ago.\n\nNever did find out what he needed it for.\n\nThanks,\nDaniel",
    from: "Daniel Foster",
  },
  {
    to: "Johan Lenonian",
    subject: "Have you heard from Michael?",
    date: "18 October 2004",
    body: "Hi Johan,\n\nHave you heard anything from Michael?\n\nHis sister rang again this morning. Apparently she hasn't been able to get hold of him either.\n\nIt's getting a bit worrying now.\n\nSarah",
    from: "Sarah Mitchell",
  },
  {
    to: "Records Audit and Review",
    subject: "Michael Bennett",
    date: "14 October 2004",
    body: "Michael is currently away from the office. We don't have a confirmed date for his return.\n\nHelen",
    from: "Helen Carter",
  },
  {
    to: "Records Audit and Review",
    subject: "Outstanding assignments",
    date: "11 October 2004",
    body: "Hi all,\n\nI've redistributed Michael's outstanding assignments for the time being.\n\nPlease forward any queries regarding his previous reviews directly to me until further notice.\n\nThanks,\nHelen",
    from: "Helen Carter",
  },
  {
    to: "All Staff",
    subject: "Bathroom lights",
    date: "5 October 2004",
    body: "Just a quick reminder to please switch off the bathroom lights when leaving.\n\nMichael seems to be the only one remembering to do this lately.\n\nIt's a small thing, but there's no reason to leave them on all evening.\n\nThanks,\nHelen",
    from: "Helen Carter",
  },
  {
    to: "Johan Lenonian",
    subject: "The office stapler",
    date: "4 October 2004",
    body: "Johan,\n\nThe stapler has survived another encounter with the quarterly reports. I think it deserves its own staff badge.\n\nI've left the documents on my desk.\n\nMichael",
    from: "Michael Bennett",
  },
];
let selectedMail = 0;
function mailDate(message, short = false) {
  const [day, month, year] = message.date.split(" ");
  const today =
    shift.time.slice(0, 10) === year + "-10-" + day.padStart(2, "0");
  if (short) return today ? "Today" : day + " " + month.slice(0, 3);
  return today ? "Today, " + message.date : message.date;
}
export function emailUI(ui) {
  const { rect, grad, label, hit, c } = ui;
  rect(0, 32, 800, 534, "#ece9d8");
  icon(c, "Email", 13, 39, 26);
  label("Inbox", 48, 60, 18, blue, "bold");
  pane(rect, 12, 74, 240, 455);
  pane(rect, 262, 74, 526, 455);
  messages.forEach((m, i) => {
    const y = 75 + i * 64,
      active = i === selectedMail;
    if (active) rect(13, y, 238, 63, "#d7e8ff");
    rect(13, y + 63, 238, 1, "#d7e1eb");
    if (m.important) label("!", 19, y + 23, 17, "#bd251b", "bold");
    label(m.from, 32, y + 23, 14, ink, m.important ? "bold" : "");
    endLabel(ui, mailDate(m, true), 240, y + 23, 12, "#405b77");
    label(
      m.subject,
      32,
      y + 45,
      13,
      active ? blue : "#475869",
      m.important ? "bold" : "",
    );
    hit(13, y, 238, 63, () => (selectedMail = i));
  });
  const m = messages[selectedMail];
  grad(263, 75, 524, 111, "#fff", "#eaf0f8");
  for (const [i, [key, value]] of [
    ["From", m.from],
    ["To", m.to],
    ["Subject", m.subject],
    ["Date", mailDate(m)],
  ].entries()) {
    const y = 99 + i * 24;
    label(key + ":", 279, y, 14, "#53657b");
    label(value, 346, y, 15, ink, i === 2 ? "bold" : "");
  }
  if (m.important) {
    label("!", 666, 99, 17, "#ba241c", "bold");
    label("Important", 678, 99, 14, "#9b251a", "bold");
  }
  rect(263, 186, 524, 1, "#bdcada");
  wrap(label, c, m.body, 279, 212, 492, 15, 19, ink);
  statusBar(
    ui,
    messages.length + " messages",
    "Message " + (selectedMail + 1) + " of " + messages.length,
  );
}
