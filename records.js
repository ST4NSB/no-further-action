import { icon } from "./pc-icons.js";
import identities from "./narrative/case-identities.json" assert { type: "json" };
import { createShift, RETURN_REASONS, ASSIGNED_REFERENCES } from "./shift.js";
export const shift = createShift();
const summaries = {
  "0246":
    "A resident reported knocking inside a bedroom wall. Maintenance secured loose heating pipes; the resident reports no further noise. Resolved.",
  "0247":
    "A resident reported visual disturbances after a medication change. The medication was discontinued and symptoms resolved. No further assessment required.",
  "0248":
    "The child expressed concerns about his mother’s identity. After assessment and contact with her, he withdrew them. Reunification was completed; no further intervention is recommended.",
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
    if (ASSIGNED_REFERENCES.includes(ref) && !shift.isAvailable(ref)) return false;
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
  label("Records Audit and Review Department", 69, 82, 14, "#46617e");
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
    label(locked ? "Case locked" : ref, 59, y + 22, 16, active ? "white" : blue, "bold");
    label(
      status(ref),
      59,
      y + 42,
      13,
      active ? "#fff" : locked ? "#636d79" : "#334a5f",
    );
    if (!locked) hit(13, y, 217, 55, () => {
      selected = ref;
      searchFocus = choosingReason = false;
    });
  });
  label("Assigned: 14/10/2004", 25, 454, 13, "#52677a");
  rect(13, 470, 217, 58, "#f2f5fa");
  rect(13, 469, 217, 1, "#ced8e2");
  label("Completed", 25, 492, 13, ink);
  endLabel(ui, shift.completed + " of 3", 217, 492, 13, ink, "bold");
  for (let i = 0; i < 3; i++)
    rect(25 + i * 65, 503, 62, 10, i < shift.completed ? "#4b9639" : "#d3dbe6");
  statusBar(
    ui,
    searchFocus
      ? (document.documentElement.classList.contains("touch") ? "Enter a reference and tap Search." : "Enter a reference and press Enter to search.")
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
      label(ref + "  �  " + titles[ref], 260, y + 20, 15, blue);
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
  if (assigned) {
    const info = identities[selected];
    label(`${info.facility}  |  ${info.identifier}  |  Age ${info.age}`, 260, 278, 13, "#486689");
  }
  wrap(label, c, summaries[selected], 260, assigned ? 306 : 282, 507, 15, 22, ink);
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
    shift.isInspected(selected) ? "Physical records inspected. Submit your review below." : "Inspect the corresponding physical records in the archive cabinet marked B / Ledgers before submitting your review.",
    260,
    419,
    490,
    14,
    20,
    "#364c61",
  );
  if (!shift.isInspected(selected)) return;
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
export function recordQuery(value) {
  if (value !== undefined) search = value.toUpperCase().replace(/[^A-Z0-9 -]/g, "").slice(0,20);
  return search;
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
    body: "Johan,\n\nYour three assigned cases are available in the Records application.\n\nThe corresponding physical records can be found in the archive. The folders for your assigned reviews are stored in the cabinet marked B / Ledgers. Please check the original documentation against the electronic summaries before submitting your reviews.\n\nIf any discrepancies or outstanding concerns are identified, return the case for further review.\n\nPlease ensure all assigned reviews are completed before leaving.\n\nHelen Carter\nRecords Audit and Review Department",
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
const induction = {
  from: "Helen Carter", to: "Johan Lenonian", date: "12 January 2004",
  subject: "Records review responsibilities", important: true,
  body: "Hi Johan,\n\nWelcome to the Records Audit and Review Department.\n\nAs a Records Review Officer, your responsibility is to ensure that the information recorded in our electronic system accurately reflects the original documentation submitted by the residential care facilities under our supervision.\n\nYour assigned cases will be available through the Records application on your workstation. The corresponding physical folders are stored in the archive and can be located using their individual reference numbers.\n\nAssigned case folders can be retrieved from the cabinet marked B / Ledgers using the four-digit case reference.\n\nFor each assigned case, you are expected to examine the original documentation and compare it against the electronic summary.\n\nIf the information is consistent and there are no outstanding concerns, you may approve the case. If you identify discrepancies, missing information or matters requiring further assessment, the case should be returned for further review.\n\nYou are not expected to conduct clinical assessments yourself. Your responsibility is to identify matters that may require further attention.\n\nApproval confirms that the electronic record accurately reflects the supporting documentation; it does not constitute approval of any clinical treatment or decision.\n\nAs agreed, you may complete your assigned workload outside normal office hours, provided all outstanding reviews are submitted before you leave.\n\nPlease let me know if you have any questions.\n\nKind regards,\nHelen Carter\nRecords Audit and Review Department",
};
messages[0].thread = [induction, { ...messages[0] }];
messages[2].from = "Sarah";
messages[2].thread = [{ ...messages[2] }, {
  from: "Johan Lenonian", to: "Sarah", date: "18 October 2004", subject: "Re: Have you heard from Michael?",
  body: "No, nothing yet. I haven't heard from him either.\n\nI'll let you know if I do.\n\nJohan",
}];
const michaelUpdate = messages[3], assignments = messages[4];
messages.splice(3, 2, {
  ...michaelUpdate,
  subject: assignments.subject,
  thread: [assignments, michaelUpdate],
});
messages.push(
  {from:"Helen Carter",to:"Records Audit and Review",date:"28 September 2004",subject:"Returning case folders",body:"Hi all,\n\nPlease make sure physical case folders are returned to their original cabinet after use.\n\nWe had two folders reported missing last week that were subsequently found on people's desks.\n\nPlease do not leave confidential records unattended overnight.\n\nThanks,\nHelen"},
  {from:"Michael Bennett",to:"Johan Lenonian",date:"6 October 2004",subject:"Friday",body:"Johan,\n\nA few of us are going out after work on Friday. Sarah asked me to see if you wanted to come along.\n\nI know you usually work late, but the offer's there.\n\nMichael"},
  {from:"Michael Bennett",to:"Johan Lenonian",date:"29 September 2004",subject:"Older records",body:"Johan,\n\nHave you noticed any older approved cases appearing in the recent correspondence lists?\n\nI've come across a couple while checking the August records. I'm going through the original files to see whether anything was missed.\n\nLet me know if you've had the same issue.\n\nMichael"}
);
const pinned = messages.shift();
messages.sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
messages.unshift(pinned);
let selectedMail = 0, threadIndex = 0, mailOffset = 0, mailLimit = 0, inboxOffset = 0;
export function openInstructions() { selectedMail = 0; threadIndex = 0; mailOffset = inboxOffset = 0; }
const mailTrack = { x: 768, y: 225, width: 16, height: 292 };
const inboxTrack = { x: 233, y: 131, width: 16, height: 396 };
const inboxLimit = Math.max(0, (messages.length - 1) * 56 - inboxTrack.height);
let mailDrag = null;
const arrowSize = 16;
function scrollThumb(track, offset, limit) {
  const span = track.height - 2 * arrowSize;
  const height = Math.min(span, Math.max(24, span * track.height / (track.height + limit)));
  return { height, y: track.y + arrowSize + (span - height) * (limit ? offset / limit : 0) };
}
export function scrollEmail(delta, x = 800) {
  if (x < 252) inboxOffset = Math.max(0, Math.min(inboxLimit, inboxOffset + delta));
  else mailOffset = Math.max(0, Math.min(mailLimit, mailOffset + delta));
}
export function startEmailScroll(x, y) {
  const track = x >= inboxTrack.x && x <= inboxTrack.x + inboxTrack.width ? inboxTrack : mailTrack;
  const limit = track === inboxTrack ? inboxLimit : mailLimit;
  const offset = track === inboxTrack ? inboxOffset : mailOffset;
  if (!limit || x < track.x || x > track.x + track.width || y < track.y || y > track.y + track.height) return false;
  if (y < track.y + arrowSize || y > track.y + track.height - arrowSize) {
    scrollEmail(y < track.y + arrowSize ? -56 : 56, track === inboxTrack ? 100 : 800);
    return true;
  }
  const thumb = scrollThumb(track, offset, limit);
  mailDrag = {track, grab: y >= thumb.y && y <= thumb.y + thumb.height ? y - thumb.y : thumb.height / 2};
  dragEmailScroll(y); return true;
}
export function dragEmailScroll(y) {
  if (!mailDrag) return false;
  const {track, grab} = mailDrag, limit = track === inboxTrack ? inboxLimit : mailLimit;
  const offset = track === inboxTrack ? inboxOffset : mailOffset;
  const travel = track.height - 2 * arrowSize - scrollThumb(track, offset, limit).height;
  const next = Math.max(0, Math.min(limit, (y - track.y - arrowSize - grab) / travel * limit));
  if (track === inboxTrack) inboxOffset = next; else mailOffset = next;
  return true;
}
export function endEmailScroll() { mailDrag = null; }
function drawScrollbar(ui, track, offset, limit) {
  const {rect, grad, label, hit, c} = ui;
  const thumb = scrollThumb(track, offset, limit), x = track.x, y = track.y, w = track.width;
  rect(x, y, w, track.height, "#8292a5");
  rect(x + 1, y + 1, w - 2, track.height - 2, "#f2f1e9");
  for (const [at, symbol] of [[y, "▲"], [y + track.height - arrowSize, "▼"]]) {
    rect(x, at, w, arrowSize, "#758aa5");
    grad(x + 1, at + 1, w - 2, arrowSize - 2, "#ffffff", "#bdcde0");
    c.save(); c.textAlign = "center"; label(symbol, x + w / 2, at + 12, 10, "#294c78"); c.restore();
  }
  rect(x, thumb.y, w, thumb.height, "#587394");
  grad(x + 1, thumb.y + 1, w - 2, thumb.height - 2, "#e4f0ff", "#86a9d2", "#b5cbe5");
  for (let i = -1; i <= 1; i++) rect(x + 4, thumb.y + thumb.height / 2 + i * 3, w - 8, 1, "#718da9");
  hit(x, y, w, track.height, (px, py) => { startEmailScroll(px, py); endEmailScroll(); });
}
function mailDate(message, short = false) {
  const [day, month, year] = message.date.split(" ");
  const today =
    shift.time.slice(0, 10) === year + "-" + String(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].indexOf(month) + 1).padStart(2, "0") + "-" + day.padStart(2, "0");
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
    const y = i === 0 ? 75 : 131 + (i - 1) * 56 - inboxOffset;
    const top = i === 0 ? 75 : 131, bottom = i === 0 ? 131 : 527;
    if (y + 55 <= top || y >= bottom) return;
    const active = i === selectedMail;
    c.save(); c.beginPath(); c.rect(13, top, 219, bottom - top); c.clip();
    if (active) rect(13, y, 219, 55, "#d7e8ff");
    rect(13, y + 55, 219, 1, "#d7e1eb");
    if (m.important) label("!", 19, y + 23, 17, "#bd251b", "bold");
    label(m.from, 32, y + 23, 14, ink, m.important ? "bold" : "");
    endLabel(ui, mailDate(m, true), 226, y + 23, 12, "#405b77");
    label(m.subject, 32, y + 45, 13, active ? blue : "#475869", m.important ? "bold" : "");
    c.restore();
    hit(13, Math.max(top, y), 219, Math.min(bottom, y + 55) - Math.max(top, y), () => { selectedMail = i; threadIndex = mailOffset = 0; });
  });
  if (inboxLimit) drawScrollbar(ui, inboxTrack, inboxOffset, inboxLimit);
  const entry = messages[selectedMail];
  const thread = entry.thread || [entry];
  const m = thread[threadIndex];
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
  if (thread.length > 1) {
    label(`Thread: ${threadIndex + 1} of ${thread.length}`, 279, 207, 13, blue, "bold");
    if (threadIndex > 0) button(ui, 510, 190, 110, "Previous", () => { threadIndex--; mailOffset = 0; });
    if (threadIndex < thread.length - 1) button(ui, 631, 190, 140, "Next message", () => { threadIndex++; mailOffset = 0; });
  }
  c.save(); c.beginPath(); c.rect(270, 225, 496, 292); c.clip();
  const bottom = wrap(label, c, m.body, 279, 244 - mailOffset, 478, 15, 19, ink);
  c.restore();
  mailLimit = Math.max(0, bottom + mailOffset - 513);
  if (mailLimit) drawScrollbar(ui, mailTrack, mailOffset, mailLimit);
  statusBar(
    ui,
    messages.length + " threads",
    "Thread " + (selectedMail + 1) + " of " + messages.length,
  );
}
