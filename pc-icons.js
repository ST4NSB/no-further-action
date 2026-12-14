// Draw at the canvas' native resolution so the same artwork works at 16 and 44 pixels.
export function icon(c, name, x, y, size) {
  c.save();
  c.translate(x, y);
  c.scale(size / 32, size / 32);
  function shape(path, top, bottom, stroke = "#324e71") {
    const g = c.createLinearGradient(0, 2, 6, 30);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    c.fillStyle = g;
    c.strokeStyle = stroke;
    c.lineWidth = 0.85;
    c.lineJoin = "round";
    const p = new Path2D(path);
    c.fill(p);
    c.stroke(p);
  }
  function line(path, color, w = 1) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(new Path2D(path));
  }
  if (name === "Records") {
    shape("M3 5L12 1H29V26L23 31H3Z", "#afdafb", "#4774a6");
    shape("M3 5H23V31H3Z", "#f4faff", "#87adce");
    line("M23 5L29 1M23 5V31", "#375c86");
    for (let i = 0; i < 2; i++) {
      shape("M5 7H21V16H5Z", "#fff", "#83a1bc");
      shape("M10 9H16V12H10Z", "#fffffc", "#faebbb", "#61758b");
      line("M10 14H16", "#37506d", 1.5);
      c.translate(0, 12);
    }
    c.translate(0, -24);
    shape("M15 16V10H20L22 12H30V24H15Z", "#ffe688", "#e28c0d", "#915e14");
    shape("M13 15L28 16L30 25L15 25Z", "#fff7a4", "#f4ad21", "#a4670a");
    line("M14 16L27 17", "#fffbd0");
  } else if (name === "Email") {
    shape("M29 12A11 11 0 1 1 7 12A11 11 0 1 1 29 12", "#8de5ff", "#01389b");
    line("M7 11H29M18 1Q7 12 18 23Q29 12 18 1M9 6Q18 10 27 6", "#c4f6ff");
    shape("M2 12H28V30H2Z", "#fffdea", "#e4aa41", "#92661c");
    line("M2 29L14 19H17L28 29", "#ac7320");
    shape("M2 12L15 23L28 12Z", "#fff", "#ffecaa", "#996a17");
    line("M3 28L12 21M18 21L27 28", "#fff8d2");
  } else if (name === "Pairs") {
    shape("M3 5H21V29H3Z", "#ffffff", "#d2dce9");
    shape("M11 2H29V26H11Z", "#fffdf4", "#dce6f6");
    c.fillStyle = "#c92835";
    c.font = "bold 18px Arial";
    c.fillText("♥", 12, 20);
  } else if (name === "Minefield") {
    shape("M3 3H29V29H3Z", "#f6f6ef", "#a5b2c3");
    c.fillStyle = "#253750";
    c.beginPath(); c.arc(16, 16, 7, 0, Math.PI * 2); c.fill();
    line("M16 5V27M5 16H27M8 8L24 24M24 8L8 24", "#253750", 2);
    c.fillStyle = "white"; c.fillRect(12, 11, 3, 3);
  } else if (name === "lock") {
    line("M9 16V10A7 7 0 0 1 23 10V16", "#637580", 4);
    shape("M5 14H27V30H5Z", "#fff2ae", "#c59739", "#8a682e");
    line("M16 19V25", "#725326", 3);
  } else if (name === "start") {
    for (let i = 0; i < 4; i++) {
      c.save();
      c.translate((i % 2) * 14, Math.floor(i / 2) * 13);
      shape(
        i % 2
          ? "M3 4Q10 8 15 4L12 15Q6 19 0 15Z"
          : "M3 4Q9 0 15 4L12 15Q6 11 0 15Z",
        ["#ff8366", "#c5ff76", "#7adfff", "#fff677"][i],
        ["#be2407", "#629500", "#0064dc", "#faac08"][i],
        "#417643",
      );
      c.restore();
    }
  } else if (name === "sound") {
    shape("M2 12H8L17 4V28L8 20H2Z", "#fff", "#acbbd1");
    line("M20 11Q26 16 20 21M24 7Q34 16 24 25", "#07478c", 2);
  } else if (name === "search") {
    line("M18 18L29 29", "#324767", 6);
    shape("M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12", "#ffffff", "#7fb5eb");
    line("M5 12Q6 5 13 5", "#ffffff", 2);
  }
  c.restore();
}
