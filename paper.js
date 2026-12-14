import { random, handwriting } from "./ink.js";
import med from "./narrative/NAR-03.md";
import a from "./narrative/NAR-04.md";
import b from "./narrative/NAR-05.md";
import c from "./narrative/NAR-06.md";
import d from "./narrative/NAR-07.md";
import identities from "./narrative/case-identities.json" assert { type: "json" };

function pages(markdown) {
  return markdown
    .replaceAll("\r", "")
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [heading, ...body] = section.trim().split("\n");
      return {
        title: heading.replace(/^Folder page \d — /, ""),
        text: body.join("\n").trim(),
      };
    });
}
export const folders = Object.fromEntries(
  [a, b, c, d].map((source) => [
    source.match(/Case (\d+)/)[1],
    pages(source).slice(1),
  ]),
);
export const letter = pages(med)[0];
export const message =
  "THAT IS NOT MUM\n\nSHE SAID IF I DIDNT LIE\n\nSHE WOULD GET ANOTHER ME";
export const dates = Object.fromEntries(Object.entries(identities).map(([ref, info]) => [ref, info.pages.map(page => page[0])]));
export function pageMetadata(ref, index) {
  const info = identities[ref], [date, author] = info.pages[index];
  return `Meridian Care Group\nFacility: ${info.facility}\nResident: ${info.resident}  |  ID: ${info.identifier}\nDate of birth: ${info.dob}  |  Age: ${info.age}\nDate: ${date}\nAuthor: ${author}`;
}
export function isDrawing(page) { return page === folders["0248"].find(p => p.title === "Child's drawing"); }

function drawing(ctx, r) {
  // Broken crayon trails with grain, uneven coverage and overlapping passes.
  function line(color, w, ...pts) {
    ctx.lineCap = "round";
    ctx.strokeStyle = color;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath();
      ctx.lineWidth = w * (0.15 + 0.36 * r());
      ctx.globalAlpha = 0.27 + 0.24 * r();
      for (let i = 2; i < pts.length; i += 2) {
        const x = pts[i - 2],
          y = pts[i - 1],
          dx = pts[i] - x,
          dy = pts[i + 1] - y;
        const steps = Math.ceil(Math.hypot(dx, dy) / 13);
        for (let k = 0; k <= steps; k++)
          ctx.lineTo(
            x + (dx * k) / steps + w * (r() - 0.5),
            y + (dy * k) / steps + w * (r() - 0.5),
          );
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function oval(color, w, x, y, rx, ry) {
    const pts = [];
    for (let i = 0; i < 26; i++) {
      let t = i * 0.26;
      pts.push(
        x + rx * Math.cos(t) * (1 + r() * 0.08),
        y + ry * Math.sin(t) * (1 + r() * 0.06),
      );
    }
    line(color, w, ...pts);
  }
  const blue = "#317ac5",
    green = "#579438",
    red = "#bc4431",
    brown = "#884922",
    black = "#363334",
    yellow = "#f3bc1e";
  for (let i = 0; i < 18; i++)
    line(
      blue,
      14,
      60 + r() * 190,
      105 + i * 6,
      385,
      141 + i * 7,
      780,
      105 + i * 7,
      1122 - r() * 120,
      83 + i * 6,
    );
  for (let i = 0; i < 27; i++)
    line(
      yellow,
      17,
      175 + r() * 103,
      216 + r() * 108,
      180 + r() * 106,
      210 + r() * 115,
    );
  oval(yellow, 14, 228, 267, 72, 81);
  for (let t = 0; t < 6.2; t += 0.61)
    line(
      yellow,
      11,
      228 + 96 * Math.cos(t),
      267 + 92 * Math.sin(t),
      228 + (127 + 51 * r()) * Math.cos(t),
      267 + 149 * Math.sin(t),
    );
  for (let i = 0; i < 67; i++)
    line(
      green,
      14,
      45 + r() * 130,
      1145 + 4 * i,
      525,
      1108 + i * 5,
      1137 - r() * 93,
      1113 + i * 5,
    );
  for (let i = 0; i < 95; i++) {
    let x = r() * 1060 + 64,
      y = 1108 + r() * 353;
    line(green, 7, x - 16, y - 34 * r(), x, y, x + 13, y - 43 * r());
  }
  line(brown, 13, 426, 670, 448, 1117, 1037, 1134, 1015, 665, 425, 681);
  for (let i = 0; i < 51; i++)
    line(red, 15, 719 - i * 6.8, 380 + i * 5.7, 722 + i * 6.5, 364 + i * 6);
  line(red, 15, 363, 688, 720, 354, 1082, 673, 359, 686);
  for (let i = 0; i < 24; i++)
    line(brown, 12, 521 + i * 6, 1110 - r() * 21, 514 + i * 6, 840 + r() * 23);
  line(brown, 10, 520, 1110, 512, 838, 658, 838, 669, 1125);
  oval(black, 7, 631, 981, 7, 9);
  line(blue, 12, 759, 735, 952, 724, 960, 934, 758, 942, 756, 731);
  function face(x, y, s, angry = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    oval(brown, 9, 0, 0, 89, 101);
    for (let i = 0; i < 17; i++)
      line(
        brown,
        11,
        -93,
        -40 - i * 2,
        -54,
        -83 - i * 2,
        24,
        -88 - i * 1.6,
        92,
        -51 - i * 2,
      );
    for (let side of [-1, 1]) line(black, 12, side * 33, -10, side * 33, -1);
    if (angry) {
      // Consume the same crayon samples so the child's strokes stay identical.
      ctx.save(); ctx.beginPath(); ctx.rect(0,0,0,0); ctx.clip();
      line(black,8,-25,45,24,44); ctx.restore();
      const saved=r;
      r=random(127);
      line(black,12,-57,-40,-12,-17);
      line(black,12,10,-17,53,-43);
      line(black,11,-37,55,-16,35,12,32,31,50);
      r=saved;
    } else line(black, 8, -25, 45, 24, 44);
    ctx.restore();
  }
  line(red, 13, 811, 933, 852, 856, 907, 932);
  for (let i = 0; i < 9; i++)
    line(brown, 7, 812 + i, 793, 795 + i, 889, 785 + i, 901);
  for (let i = 0; i < 10; i++)
    line(brown, 7, 890 + i, 789, 901 + i, 861, 910 + i, 890);
  face(851, 816, 0.52, true);
  line(blue, 10, 749, 943, 969, 934);
  line(black, 12, 296, 1188, 286, 1328, 228, 1346);
  line(black, 12, 382, 1194, 412, 1334, 465, 1342);
  line(brown, 11, 274, 1051, 190, 1154, 157, 1136);
  line(brown, 11, 404, 1049, 511, 1137, 541, 1119);
  for (let i = 0; i < 24; i++)
    line(blue, 14, 271 + i * 5, 1021 + r() * 18, 267 + i * 6, 1202 - r() * 13);
  line(blue, 12, 271, 1020, 402, 1017, 416, 1203, 268, 1209, 274, 1017);
  face(335, 922, 1.08);
}
function printPage(ctx, ref, index, page) {
  const medical = page === letter;
  ctx.fillStyle = "#25282a";
  if (!medical) {
    ctx.fillStyle="#293d41";
    ctx.fillRect(105,65,10,32);
    ctx.font = "bold 27px Arial";
    ctx.fillText("MERIDIAN CARE GROUP  /  CASE RECORD", 129, 94);
    ctx.font = "25px monospace"; ctx.fillText("REF  " + ref, 895, 94);
    ctx.fillRect(105, 116, 990, 3);
    ctx.font = "bold 46px Georgia"; ctx.fillText(page.title, 105, 180, 990);
    const info = pageMetadata(ref, index).split("\n").slice(1);
    ctx.font = "26px Arial";
    info.forEach((line, i) => ctx.fillText(line, 105, 230 + i * 36, 990));
    ctx.fillRect(105, 420, 990, 1);
    ctx.fillStyle="#222325";
    for(const y of [347,1349]){
      ctx.fillStyle="#bcb8ac";ctx.beginPath();ctx.arc(44,y,14,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#635442";ctx.beginPath();ctx.arc(43,y+2,11,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle="#222325";
  }
  if (medical) {
    let y = 171;
    for (const [i, paragraph] of page.text.split("\n\n").entries()) {
      ctx.font = i ? '32px "Times New Roman"' : "bold 30px Arial";
      let row = "";
      for (const word of paragraph.split(" ")) {
        if (ctx.measureText(row + word).width > 988) { ctx.fillText(row,105,y); y += 43; row = ""; }
        row += word + " ";
      }
      if (i === page.text.split("\n\n").length - 1) {
        ctx.save(); ctx.translate(102,y+15); ctx.rotate(-.08); ctx.strokeStyle="#273453"; ctx.lineWidth=3;
        ctx.stroke(new Path2D("M0 56Q72 -44 38 55L29 37L74 21Q56 74 105 0Q82 96 138 8Q88 85 154 30Q125 67 179 28Q149 74 210 38L284 29M42 64L207 53")); ctx.restore();
      }
      ctx.fillText(row,105,y,990); y += 82;
    }
    return;
  }
  const paragraphs = page.text.split("\n\n");
  function linesFor(width) {
    const lines = [];
    for (const paragraph of paragraphs) {
      let row = "";
      for (const word of paragraph.split(/\s+/)) {
        if (row && ctx.measureText(row + " " + word).width > width) { lines.push(row); row = ""; }
        row += (row ? " " : "") + word;
      }
      lines.push(row, "");
    }
    return lines;
  }
  ctx.font = '29px "Times New Roman"';
  let lines = linesFor(990), columns = 1;
  if (lines.length * 36 > 1050) { columns = 2; lines = linesFor(470); }
  const perColumn = Math.ceil(lines.length / columns);
  const leading = Math.min(36, 1050 / Math.max(1, perColumn));
  lines.forEach((line, i) => {
    const col = Math.floor(i / perColumn), row = i % perColumn;
    if (line) ctx.fillText(line, 105 + col * 515, 460 + row * leading, columns === 1 ? 990 : 470);
  });
  ctx.fillRect(105, 1553, 990, 1);
  ctx.font = "23px monospace"; ctx.save();ctx.translate(106,1596);ctx.rotate(-.027);
  ctx.strokeStyle=ctx.fillStyle="#813e32ce";ctx.lineWidth=2;ctx.strokeRect(-8,-25,188,37);
  ctx.fillText("CONFIDENTIAL",0,0);ctx.restore(); ctx.fillText(ref + "  /  0" + (index + 1), 914, 1599);
}
export function paint(canvas, ref, index, page, reverse, light, uv, reveal) {
  canvas.width = 1200;
  canvas.height = 1697;
  const ctx = canvas.getContext("2d"),
    r = random(76 + index);
  const stock = ctx.createLinearGradient(0, 0, 1180, 1630);
  ["#e7e4da", "#fffdf4", "#f4f2e9", "#d6d2c8"].forEach((col, i) =>
    stock.addColorStop([0, 0.28, 0.82, 1][i], col),
  );
  ctx.fillStyle = stock;
  ctx.fillRect(0, 0, 1200, 1697);
  if (reverse) {
    ctx.strokeStyle = "#605d56";
    ctx.lineCap = "round";
    ctx.lineWidth = 5;
    ctx.stroke(new Path2D("M345 278Q406 436 568 564L491 542M567 563L550 483"));
  } else if (isDrawing(page)) drawing(ctx, r);
  else printPage(ctx, ref, index, page);
  if (page === letter) {
    for (const y of [564, 1131]) {
      const fold = ctx.createLinearGradient(0, y - 18, 0, y + 23);
      ["#543e2800", "#543e2833", "#ffffffbb", "#ffffff00"].forEach((v, i) =>
        fold.addColorStop([0, 0.4, 0.46, 1][i], v),
      );
      ctx.fillStyle = fold;
      ctx.fillRect(0, y - 18, 1200, 41);
    }
    for (let i = 0; i < 870; i++) {
      ctx.fillStyle = "rgba(87,54,24," + r() * 0.24 + ")";
      ctx.fillRect(r() ** 3 * 109, r() * 1697, r() * 8, r() * 5);
    }
  }
  for (let i = 0; i < 94000; i++) {
    ctx.fillStyle = i % 2 ? "#63503613" : "#ffffff41";
    ctx.fillRect(r() * 1200, r() * 1697, 1 + r() * 4, 1 + r());
  }
  const brightness = Math.min(
    1,
    0.035 + Math.sqrt(light.luminance) * 4.7 + (light.on ? 0.27 : 0),
  );
  ctx.fillStyle = "rgba(2,6,13," + (1 - brightness) + ")";
  ctx.fillRect(0, 0, 1200, 1697);
  if (uv) {
    const g = ctx.createRadialGradient(1080, 860, 10, 1070, 862, 1150);
    g.addColorStop(0, "#8461ff66");
    g.addColorStop(1, "#563dee0a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1200, 1697);
  }
  if (reveal) {
    ctx.strokeStyle = "#aae6ad";
    ctx.shadowColor = "#88ef95aa";
    ctx.shadowBlur = 15;
    handwriting(ctx, message.split("\n\n"), true);
  }
  return brightness;
}
