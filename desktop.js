// Mini-apps painted at the same logical resolution as the desktop.
export function desktopApps({ rect, grad, label, hit, c }) {
  const symbols = ["★", "♦", "♞", "☂", "♫", "♥", "✿", "☀"];
  let deck = [],
    found,
    up,
    turns,
    until,
    best = 0;
  let text = "",
    caret = 0,
    saved = true;
  try {
    text = localStorage.getItem("meridian.notes") || "";
    best = Number(localStorage.getItem("meridian.best"));
  } catch {}
  caret = text.length;
  function shuffle() {
    deck = symbols.concat(symbols);
    for (let i = 15; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    found = new Set();
    up = [];
    turns = until = 0;
  }
  shuffle();
  function flip(i) {
    if (until || found.has(i) || up.includes(i)) return;
    up.push(i);
    if (up.length === 2) {
      turns++;
      if (deck[up[0]] === deck[i]) {
        up.forEach((v) => found.add(v));
        up = [];
        if (found.size === 16 && (!best || turns < best)) {
          best = turns;
          try {
            localStorage.setItem("meridian.best", best);
          } catch {}
        }
      } else until = performance.now() + 820;
    }
  }
  function game() {
    rect(14, 40, 772, 520, "#12574d");
    grad(14, 40, 772, 43, "#fffdf1", "#d9d6c6");
    label("Pairs", 36, 68, 20, "#153550", "bold");
    label(
      "Turns   " +
        turns +
        "       Matched   " +
        found.size / 2 +
        " / 8       Best   " +
        (best || "—"),
      143,
      67,
      17,
    );
    grad(633, 46, 137, 31, "#fff", "#c8c6b8");
    label("New game", 655, 68, 16, "#192137", "bold");
    hit(633, 46, 137, 31, shuffle);
    for (let i = 0; i < 16; i++) {
      const x = 117 + (i % 4) * 144,
        y = 96 + Math.floor(i / 4) * 104;
      const face = found.has(i) || up.includes(i);
      rect(x + 3, y + 4, 130, 92, "#072e2c");
      rect(x, y, 130, 92, found.has(i) ? "#b1d1b3" : "#fff9e7");
      if (face) {
        c.textAlign = "center";
        label(
          deck[i],
          x + 65,
          y + 66,
          58,
          [
            "#c07007",
            "#2458ae",
            "#172641",
            "#913680",
            "#186541",
            "#c32425",
            "#ad4370",
            "#ad5800",
          ][symbols.indexOf(deck[i])],
          "",
          "Segoe UI Symbol",
        );
        c.textAlign = "left";
      } else {
        grad(x + 5, y + 5, 120, 82, "#365da7", "#153e82");
        for (let j = 0; j < 8; j++)
          for (let k = 0; k < 12; k++)
            rect(
              x + 9 + k * 10,
              y + 9 + j * 10,
              3,
              3,
              (k + j) % 2 ? "#799acf" : "#496cb2",
            );
        rect(x + 49, y + 28, 32, 36, "#164082");
        label("?", x + 56, y + 56, 27, "#fce5b5", "bold");
        hit(x, y, 130, 92, () => flip(i));
      }
    }
    label(
      found.size === 16
        ? "All eight pairs found in " +
            turns +
            " turns!   Click New game to play again."
        : "Turn over two cards at a time to find the matching pairs.",
      98,
      541,
      17,
      "white",
      "bold",
    );
  }
  function rows(value) {
    let lines = [""];
    for (const ch of value) {
      if (ch === "\n") lines.push("");
      else if (lines.at(-1).length >= 54) lines.push(ch);
      else lines[lines.length - 1] += ch;
    }
    return lines;
  }
  function notes() {
    rect(14, 40, 772, 520, "#fffef7");
    const lines = rows(text),
      before = rows(text.slice(0, caret));
    lines.forEach((s, i) =>
      label(s, 34, 76 + i * 28, 22, "#1c2430", "", "Consolas"),
    );
    rect(
      34 + before.at(-1).length * 12.1,
      56 + (before.length - 1) * 28,
      2,
      24,
      "#1f355a",
    );
    hit(
      14,
      40,
      772,
      480,
      (x, y) => {
        const line = Math.min(
          lines.length - 1,
          Math.max(0, Math.floor((y - 53) / 28)),
        );
        caret = 0;
        for (let i = 0; i < line; i++) {
          caret += lines[i].length;
          if (text[caret] === "\n") caret++;
        }
        caret += Math.min(
          lines[line].length,
          Math.max(0, Math.round((x - 34) / 12.1)),
        );
      },
      "text",
    );
    rect(14, 524, 772, 36, "#ebe9dc");
    label(
      (saved ? "Saved on this computer" : "Session only") +
        "     |     " +
        lines.length +
        " / 16 lines",
      30,
      548,
      16,
    );
  }
  function key(e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let start = caret,
      end = caret,
      insert = "";
    if (e.key === "ArrowLeft") caret = Math.max(0, caret - 1);
    else if (e.key === "ArrowRight") caret = Math.min(text.length, caret + 1);
    else if (e.key === "Backspace") start = Math.max(0, caret - 1);
    else if (e.key === "Delete") end++;
    else if (e.key === "Enter") insert = "\n";
    else if (e.key.length === 1) insert = e.key;
    else return;
    e.preventDefault();
    if (start === end && !insert) return;
    const value = text.slice(0, start) + insert + text.slice(end);
    if (rows(value).length > 16) return;
    text = value;
    caret = start + insert.length;
    try {
      localStorage.setItem("meridian.notes", text);
      saved = true;
    } catch {
      saved = false;
    }
  }
  return {
    game,
    notes,
    key,
    tick() {
      if (until && performance.now() > until) {
        up = [];
        until = 0;
        return true;
      }
      return false;
    },
  };
}
