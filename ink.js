// Pen paths in local coordinates. The adult x-height is six units.
// Each pass independently perturbs control points, nib pressure and spacing.
const pen = {
  C: [9, "M8 3Q9 -1 5 0C0 1 -2 12 4 11Q7 11 9 8"],
  W: [13, "M0 0Q1 8 3 11L7 2Q7 8 9 11L13 0"],
  a: [7, "M6 6C3 1 -2 11 2 11Q5 11 6 5Q5 13 8 10"],
  c: [6, "M5 6C5 2 -2 8 1 11Q3 12 6 9"],
  d: [7, "M5 6C2 3 -2 11 2 11Q6 10 6 -1Q4 14 8 10"],
  e: [6, "M0 9Q6 8 4 5C2 4 -2 10 2 11Q4 12 7 9"],
  f: [5, "M0 15C2 13 0 -3 6 1M-1 6L5 5"],
  g: [7, "M5 6C2 2 -2 11 2 11Q5 10 6 5C6 14 4 19 0 15Q-1 13 8 10"],
  h: [7, "M0 11Q1 -2 2 0L0 11Q5 1 6 7Q5 13 8 10"],
  i: [3, "M1 5Q0 13 4 10M1 2L1.2 1.6"],
  k: [6, "M1 0L0 11M5 5L1 8Q3 11 7 11"],
  l: [3, "M0 8C5 -3 0 -3 0 8Q0 13 4 10"],
  m: [10, "M0 5L0 11Q4 0 4 10Q9 0 9 9Q9 12 11 10"],
  n: [7, "M0 5L0 11Q5 1 6 7Q5 13 8 10"],
  o: [7, "M4 5C0 4 -2 12 3 11C6 11 7 4 3 5Q5 8 8 6"],
  p: [7, "M1 5L0 16M1 9C6 -1 10 12 2 11"],
  r: [5, "M0 5L0 11Q1 4 5 5"],
  s: [5, "M5 5C-3 5 7 9 4 10Q2 12 0 11"],
  t: [5, "M2 1Q-1 15 5 10M-1 6L5 5"],
  0: [7, "M4 1C-1 1 -2 13 3 11C7 10 7 0 4 1"],
  2: [7, "M0 4C2 -3 11 1 0 11L7 10"],
  6: [7, "M6 0C-1 2 -2 14 4 11C9 7 4 3 1 8"],
  1: [5, "M0 4L3 1L3 11"],
  "?": [7, "M0 3C0 -2 10 0 5 5Q2 7 3 8M3 11L3.2 11"],
  "'": [2, "M1 1L.5 3"],
  ",": [3, "M1 10L0 13"],
  ".": [3, "M1 11L1.2 11"],
};
const wax = {
  A: "M0 11L4 0L8 11M1 7L6 7",
  D: "M0 0L0 11Q13 7 4 1L0 0",
  E: "M7 0L0 0L0 11L7 11M0 5L6 5",
  F: "M0 11L0 0L7 0M0 5L6 5",
  G: "M8 2C-2 -6 -3 17 8 10L8 6L4 6",
  H: "M0 0L0 11M7 0L7 11M0 6L7 5",
  I: "M1 0L6 0M4 0L4 11M1 11L7 11",
  L: "M0 0L0 11L7 11",
  M: "M0 11L0 0L4 7L9 0L9 11",
  N: "M0 11L0 0L7 11L7 0",
  O: "M4 0C-2 0 -2 12 4 11C11 11 9 0 4 0",
  R: "M0 11L0 0C11 -1 9 6 0 6L8 11",
  S: "M7 1C-3 -2 0 5 4 5C11 7 5 14 0 10",
  T: "M0 0L9 0M5 0L4 11",
  U: "M0 0L0 8Q4 15 8 8L8 0",
  W: "M0 0L2 11L5 5L8 11L10 0",
};
export function random(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function handwriting(c, lines, child = false) {
  const r = random(child ? 247 : 93);
  c.lineCap = c.lineJoin = "round";
  lines.forEach((text, row) => {
    c.save();
    const width = [...text].reduce(
      (w, ch) => w + (child ? 11.8 : (pen[ch]?.[0] ?? 5) + 0.57),
      0,
    );
    const scale = (child ? 1040 : 1810) / Math.max(width, child ? 276 : 0);
    c.translate(
      child ? 80 : 75 + row * 23,
      child ? 666 + row * 172 : 50 + row * 186,
    );
    c.scale(scale, scale);
    c.rotate(child ? 0.018 : -0.014);
    let x = 0;
    for (const ch of text) {
      if (ch === " ") {
        x += child ? 10 : 5 + r();
        continue;
      }
      const [advance, d] = child ? [11.3, wax[ch]] : pen[ch];
      const fixed = ch === "?";
      c.save();
      c.translate(
        x,
        fixed
          ? 0
          : (r() - 0.5) * (child ? 3 : 0.86) + 0.36 * Math.sin(x * 0.13),
      );
      c.transform(
        0.92 + r() * 0.16,
        0,
        child ? (r() - 0.5) * 0.24 : -0.12 - r() * 0.13,
        fixed ? 1 : 0.94 + r() * 0.12,
        0,
        0,
      );
      c.rotate(fixed ? 0 : (r() - 0.5) * (child ? 0.23 : 0.09));
      const path = new Path2D(
        d.replace(
          /-?\d+(?:\.\d+)?/g,
          (n) => Number(n) + (r() - 0.5) * (child ? 1.1 : 0.43),
        ),
      );
      c.globalAlpha = 0.78 + 0.22 * r();
      c.lineWidth = (child ? 1.14 : 0.72) * (0.83 + r() * 0.34);
      c.stroke(path);
      c.restore();
      x += advance + 0.2 + r() * (child ? 1.45 : 0.73);
    }
    c.restore();
  });
}
