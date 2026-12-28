// Bell riddles: get one right and your next prize is better. You choose how tricky they are.
const LEVELS = { easy: "Easy: + and −", medium: "Medium: × and bigger + −", hard: "Hard: × ÷ and missing numbers", off: "No maths" };
const whole = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), oneOf = a => a[Math.floor(Math.random() * a.length)];
function riddle(level) {
  let text, right, a, b; const add = top => { a = whole(2, top); b = whole(2, top); if (Math.random() < 0.5) { text = a + " + " + b; right = a + b; } else { if (b > a) [a, b] = [b, a]; text = a + " − " + b; right = a - b; } };
  if (level === "easy") add(12); else if (level === "medium") { if (Math.random() < 0.55) { a = whole(2, 10); b = whole(2, 10); text = a + " × " + b; right = a * b; } else add(60); }
  else { const k = whole(0, 3); a = whole(3, 12); b = whole(3, 12); if (k === 0) { text = a + " × " + b; right = a * b; } else if (k === 1) { text = a * b + " ÷ " + a; right = b; } else if (k === 2) { text = a + " × ? = " + a * b; right = b; } else { const c = whole(10, 90); text = c + " + ? = " + (c + a * b); right = a * b; } }
  const picks = new Set([right]); for (let i = 0; picks.size < 4 && i < 200; i++) { const n = right + oneOf([-10, -3, -2, -1, 1, 2, 3, 10, a, -b]); if (n >= 0) picks.add(n); } for (let n = right + 4; picks.size < 4; n++) picks.add(n);
  return { text: text.includes("?") ? text : text + " = ?", right, picks: [...picks].sort((x, y) => x - y) };
}
