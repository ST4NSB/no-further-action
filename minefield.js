// A small, mouse-only minesweeper-style game for the office computer.
export function minefield({ rect, grad, label, hit, c }) {
  const side = 10, total = side * side, mines = 12;
  let board, state, flagMode;

  function reset() {
    board = Array.from({ length: total }, () => ({ mine: false, open: false, flag: false, count: 0 }));
    state = "ready";
    flagMode = false;
  }
  function neighbors(i) {
    const x = i % side, y = Math.floor(i / side), result = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && nx < side && ny >= 0 && ny < side) result.push(ny * side + nx);
    }
    return result;
  }
  function plant(first) {
    const safe = new Set([first, ...neighbors(first)]);
    const choices = Array.from({ length: total }, (_, i) => i).filter(i => !safe.has(i));
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    choices.slice(0, mines).forEach(i => { board[i].mine = true; });
    board.forEach((cell, i) => { cell.count = neighbors(i).filter(n => board[n].mine).length; });
    state = "playing";
  }
  function click(i) {
    const cell = board[i];
    if (state === "won" || state === "lost" || cell.open) return;
    if (flagMode) { cell.flag = !cell.flag; return; }
    if (cell.flag) return;
    if (state === "ready") plant(i);
    if (cell.mine) { cell.open = true; state = "lost"; return; }
    const queue = [i];
    while (queue.length) {
      const n = queue.pop(), next = board[n];
      if (next.open || next.flag || next.mine) continue;
      next.open = true;
      if (!next.count) queue.push(...neighbors(n));
    }
    if (board.every(cell => cell.mine || cell.open)) state = "won";
  }
  function draw() {
    rect(14, 40, 772, 520, "#c6c6c6");
    grad(14, 40, 772, 43, "#fffdf1", "#d9d6c6");
    label("Minefield", 35, 68, 20, "#153550", "bold");
    label("Mines: " + mines + "    Flags: " + board.filter(cell => cell.flag).length, 185, 68, 16);
    grad(482, 46, 135, 31, flagMode ? "#b7d4ff" : "#fff", flagMode ? "#729de0" : "#c8c6b8");
    label(flagMode ? "Flag mode" : "Reveal mode", 494, 68, 15, "#192137", "bold");
    hit(482, 46, 135, 31, () => { flagMode = !flagMode; });
    grad(633, 46, 137, 31, "#fff", "#c8c6b8");
    label("New game", 655, 68, 16, "#192137", "bold");
    hit(633, 46, 137, 31, reset);
    for (let i = 0; i < total; i++) {
      const x = 200 + (i % side) * 40, y = 100 + Math.floor(i / side) * 40, cell = board[i];
      const revealed = cell.open || (state === "lost" && cell.mine);
      rect(x, y, 39, 39, revealed ? (cell.mine ? "#e67b70" : "#d6d4c9") : "#888b8e");
      if (!revealed) {
        grad(x + 1, y + 1, 36, 36, "#fff", "#b3b4ad");
        if (cell.flag) { label("⚑", x + 8, y + 29, 27, "#be2922", "bold", "Segoe UI Symbol"); }
        hit(x, y, 39, 39, () => click(i));
      } else if (cell.mine) {
        c.fillStyle = "#222"; c.beginPath(); c.arc(x + 19, y + 19, 9, 0, Math.PI * 2); c.fill();
      } else if (cell.count) {
        label(String(cell.count), x + 13, y + 29, 25, ["", "#164ca4", "#218124", "#ba2c25", "#532c8c", "#832b22", "#136b6b", "#222", "#555"][cell.count], "bold");
      }
    }
    label(state === "won" ? "You cleared the field!" : state === "lost" ? "Mine hit! Choose New game to try again." : "Click to reveal. Toggle Flag mode to mark a mine.", 153, 537, 16, "#25364a", "bold");
  }
  reset();
  return { draw };
}
