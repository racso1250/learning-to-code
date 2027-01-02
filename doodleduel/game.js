// ===== Doodle Duel =====
// You draw a weapon, and it comes to life in your hand. Then you fight
// doodle monsters, seeing everything through your own eyes (first person).
// Your drawing decides how strong you are: how much ink you used, which
// colours, how spiky it is, and how big it is.

const W = 960, H = 540;          // the size of the battle picture
const HORIZON = 215;             // where the floor meets the sky
const INK_START = 3000;          // how much ink you get at the start
const INK_PER_WIN = 400;         // extra ink for every monster you beat
const PENS = [4, 9, 18];         // thin, medium and thick pens
const SWING = 0.3;               // how long a swing takes, in seconds
const SAVE_KEY = "doodleduel-save";

const COLOURS = {
  black:  { hex: "#2b2b3a", name: "Ink",   icon: "✏️", passive: "Tough ink: extra health" },
  red:    { hex: "#ef4444", name: "Fire",  icon: "🔥", passive: "Hot: hits harder" },
  blue:   { hex: "#3b82f6", name: "Water", icon: "💧", passive: "Bubbly: blocks some damage" },
  green:  { hex: "#22c55e", name: "Leaf",  icon: "🌿", passive: "Leafy: heals slowly, swings faster" },
  yellow: { hex: "#f5b301", name: "Zap",   icon: "⚡", passive: "Sparky: more critical hits" },
  purple: { hex: "#a855f7", name: "Magic", icon: "✨", passive: "Magic: steals health when it hits" },
};
const ORDER = ["black", "red", "blue", "green", "yellow", "purple"];

// The colour you use the most gives you a power (E) and a super move (Q)
const POWERS = {
  black:  { name: "Ink Slam",      cd: 5,   tip: "a big slam that knocks the monster back" },
  red:    { name: "Fireball",      cd: 2.5, tip: "throws a fireball straight ahead" },
  blue:   { name: "Bubble Shield", cd: 8,   tip: "a bubble that blocks most damage" },
  green:  { name: "Leaf Heal",     cd: 8,   tip: "heals you" },
  yellow: { name: "Lightning",     cd: 4.5, tip: "lightning strikes the monster, wherever it is" },
  purple: { name: "Magic Star",    cd: 4,   tip: "a star that chases the monster and steals health" },
};
const SUPERS = {
  black: "Mega Smash", red: "Fire Storm", blue: "Tidal Wave",
  green: "Wild Growth", yellow: "Thunder Storm", purple: "Star Shower",
};

const TEST = location.search.includes("test");
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// =====================================================================
// Pen strokes: measuring them and drawing them
// =====================================================================
// A stroke is { c: colour name, w: pen width, p: [[x, y], [x, y], ...] }

function strokeLength(s) {
  let len = 0;
  for (let i = 1; i < s.p.length; i++) len += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]);
  return len;
}

// Ink: longer lines and thicker pens use more
function strokeInk(s) {
  return Math.max(strokeLength(s), s.w) * s.w / 8;
}

function inkUsed(strokes) {
  return strokes.reduce((sum, s) => sum + strokeInk(s), 0);
}

// The box that fits around the whole drawing
function boxOf(strokes) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const s of strokes) {
    for (const [x, y] of s.p) {
      x1 = Math.min(x1, x - s.w / 2); y1 = Math.min(y1, y - s.w / 2);
      x2 = Math.max(x2, x + s.w / 2); y2 = Math.max(y2, y + s.w / 2);
    }
  }
  if (x1 === Infinity) return { x: 0, y: 0, w: 1, h: 1 };
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}

// Trace a smooth line through the points
function tracePath(ctx, pts) {
  ctx.beginPath();
  if (pts.length === 1) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[0][0] + 0.1, pts[0][1]);
    return;
  }
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last[0], last[1]);
}

// Draw strokes. "upto" (0 to 1) draws only part of the drawing, so we can
// watch a monster being drawn. It gives back where the pencil tip is.
function drawStrokes(ctx, strokes, upto = 1, extra = 0, colour = null) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const total = strokes.reduce((t, s) => t + Math.max(1, strokeLength(s)), 0);
  let budget = upto * total;
  let tip = null;
  for (const s of strokes) {
    if (budget <= 0) break;
    const len = Math.max(1, strokeLength(s));
    let pts = s.p;
    if (budget < len) {
      // Only part of this stroke has been drawn so far
      pts = [s.p[0]];
      let d = 0;
      for (let i = 1; i < s.p.length && d < budget; i++) {
        d += Math.hypot(s.p[i][0] - s.p[i - 1][0], s.p[i][1] - s.p[i - 1][1]);
        pts.push(s.p[i]);
      }
    }
    budget -= len;
    ctx.strokeStyle = colour || COLOURS[s.c].hex;
    ctx.lineWidth = s.w + extra;
    tracePath(ctx, pts);
    ctx.stroke();
    tip = pts[pts.length - 1];
  }
  return tip;
}

// Make a slightly wobbled copy, so the lines "boil" like a cartoon
function wiggle(strokes, seed) {
  return strokes.map((s, n) => {
    const ph = seed * 2.1 + n * 1.7;
    let d = 0;
    return {
      c: s.c, w: s.w,
      p: s.p.map((pt, i) => {
        if (i > 0) d += Math.hypot(pt[0] - s.p[i - 1][0], pt[1] - s.p[i - 1][1]);
        return [pt[0] + Math.sin(d * 0.07 + ph) * 1.3, pt[1] + Math.cos(d * 0.06 + ph * 1.3) * 1.3];
      }),
    };
  });
}

// Turn a drawing into three picture "frames" (each a tiny bit different)
// with a white sticker outline and a soft shadow.
const PAD = 16;
function makeSprites(strokes) {
  const box = boxOf(strokes);
  const imgs = [0, 1, 2].map(k => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(box.w + PAD * 2);
    c.height = Math.ceil(box.h + PAD * 2);
    const g = c.getContext("2d");
    g.translate(PAD - box.x, PAD - box.y);
    const wobbly = k === 0 ? strokes : wiggle(strokes, k);
    g.shadowColor = "rgba(40, 30, 20, 0.28)";
    g.shadowBlur = 8;
    g.shadowOffsetY = 4;
    drawStrokes(g, wobbly, 1, 11, "#ffffff");
    g.shadowColor = "transparent";
    drawStrokes(g, wobbly);
    return c;
  });
  // Smaller copies, made by halving again and again. Drawing a big picture
  // very small looks fuzzy and speckly, so far-away things use these instead.
  const mips = imgs.map(img => {
    const list = [img];
    for (let k = 0; k < 3; k++) {
      const prev = list[list.length - 1];
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(prev.width / 2));
      c.height = Math.max(1, Math.round(prev.height / 2));
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(prev, 0, 0, c.width, c.height);
      list.push(c);
    }
    return list;
  });
  return { imgs, mips, w: imgs[0].width, h: imgs[0].height, box };
}

// Pick the best-sized copy of a picture for how big it will be drawn
function pickImg(spr, frame, drawW) {
  const r = drawW / spr.w;
  const level = r < 0.125 ? 3 : r < 0.25 ? 2 : r < 0.5 ? 1 : 0;
  return spr.mips[frame][level];
}

// Count the sharp corners: spiky drawings hit harder!
function countSpikes(strokes) {
  let spikes = 0;
  for (const s of strokes) {
    if (strokeLength(s) < 60) continue;
    // Walk along the line, dropping a point every 8 pixels
    const pts = [s.p[0]];
    let carry = 0;
    for (let i = 1; i < s.p.length; i++) {
      const [x1, y1] = s.p[i - 1], [x2, y2] = s.p[i];
      const seg = Math.hypot(x2 - x1, y2 - y1);
      let d = 8 - carry;
      while (d <= seg) {
        pts.push([x1 + (x2 - x1) * d / seg, y1 + (y2 - y1) * d / seg]);
        d += 8;
      }
      carry = seg - (d - 8);
    }
    for (let i = 2; i < pts.length - 2; i++) {
      const a1 = Math.atan2(pts[i][1] - pts[i - 2][1], pts[i][0] - pts[i - 2][0]);
      const a2 = Math.atan2(pts[i + 2][1] - pts[i][1], pts[i + 2][0] - pts[i][0]);
      let turn = Math.abs(a2 - a1);
      if (turn > Math.PI) turn = Math.PI * 2 - turn;
      if (turn > 1.0) {
        spikes++;
        i += 3;
      }
    }
  }
  return spikes;
}

// Work out all the stats from a drawing
function analyse(strokes) {
  const ink = {};
  ORDER.forEach(c => (ink[c] = 0));
  let total = 0;
  for (const s of strokes) {
    const v = strokeInk(s);
    ink[s.c] += v;
    total += v;
  }
  const share = {};
  ORDER.forEach(c => (share[c] = total ? ink[c] / total : 0));
  const box = boxOf(strokes);
  const size = clamp(Math.hypot(box.w, box.h) / 560, 0.15, 1.25);
  const spikes = countSpikes(strokes);
  const fill = Math.min(total / INK_START, 2.2);
  let dominant = "black";
  ORDER.forEach(c => { if (share[c] > share[dominant]) dominant = c; });
  return {
    total, share, size, spikes, fill, dominant,
    maxHp: Math.round(70 + 70 * fill + 45 * size + 40 * share.black),
    power: 6 + 5 * fill + Math.min(spikes, 24) * 0.22 + 5 * share.red + 3 * share.black,
    speed: 1 + 0.9 * share.green - 0.35 * size,
    defence: 0.05 + 0.45 * share.blue,
    has: c => share[c] >= 0.1,
  };
}

// =====================================================================
// Saving
// =====================================================================
let game = { round: 0, strokes: [], name: "" };

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  } catch (e) { /* saving isn't allowed here, never mind */ }
}

function load() {
  try {
    const g = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (g && Array.isArray(g.strokes)) return g;
  } catch (e) { /* nothing saved */ }
  return null;
}

const inkCap = () => INK_START + game.round * INK_PER_WIN;

// =====================================================================
// The drawing page
// =====================================================================
const pad = document.getElementById("pad");
const pctx = pad.getContext("2d");
const PAD_SIZE = 500;
let strokes = [];
let penColour = "black", penWidth = PENS[1];
let drawing = null;
let warnedInk = false;

function setupPad() {
  const dpr = window.devicePixelRatio || 1;
  pad.width = PAD_SIZE * dpr;
  pad.height = PAD_SIZE * dpr;
  pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// The colour and pen buttons
const colourBox = document.getElementById("colours");
ORDER.forEach(c => {
  const b = document.createElement("button");
  b.style.background = COLOURS[c].hex;
  b.title = COLOURS[c].name;
  b.textContent = COLOURS[c].icon;
  b.onclick = () => { penColour = c; showTools(); };
  b.dataset.c = c;
  colourBox.appendChild(b);
});
const penBox = document.getElementById("pens");
PENS.forEach(w => {
  const b = document.createElement("button");
  b.innerHTML = `<i style="width:${w + 2}px;height:${w + 2}px"></i>`;
  b.onclick = () => { penWidth = w; showTools(); };
  b.dataset.w = w;
  penBox.appendChild(b);
});
penBox.appendChild(Object.assign(document.createElement("button"), {
  textContent: "🧽", title: "Rubber", onclick: () => { penWidth = -1; showTools(); },
}));
penBox.lastChild.dataset.w = -1;

function showTools() {
  colourBox.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.c === penColour));
  penBox.querySelectorAll("button").forEach(b => b.classList.toggle("on", +b.dataset.w === penWidth));
  penBox.querySelectorAll("i").forEach(i => (i.style.background = COLOURS[penColour].hex));
}

function padPoint(e) {
  const r = pad.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * PAD_SIZE, (e.clientY - r.top) / r.height * PAD_SIZE];
}

// The rubber removes whole strokes that it touches
function rubOut(pt) {
  const before = strokes.length;
  strokes = strokes.filter(s => !s.p.some(q => Math.hypot(q[0] - pt[0], q[1] - pt[1]) < 12 + s.w / 2));
  if (strokes.length !== before) { playNoise(0, 0.1, 1200, 400, 0.15); drawPad(); }
}

pad.addEventListener("pointerdown", e => {
  e.preventDefault();
  pad.setPointerCapture(e.pointerId);
  const pt = padPoint(e);
  if (penWidth < 0) { drawing = "rub"; rubOut(pt); return; }
  if (inkUsed(strokes) + penWidth >= inkCap()) { outOfInk(); return; }
  drawing = { c: penColour, w: penWidth, p: [pt] };
  strokes.push(drawing);
  drawPad();
});

pad.addEventListener("pointermove", e => {
  if (!drawing) return;
  const pt = padPoint(e);
  if (drawing === "rub") { rubOut(pt); return; }
  const last = drawing.p[drawing.p.length - 1];
  const step = Math.hypot(pt[0] - last[0], pt[1] - last[1]);
  if (step < 2.5) return;
  if (inkUsed(strokes) + step * drawing.w / 8 > inkCap()) { outOfInk(); return; }
  drawing.p.push(pt);
  if (Math.random() < 0.15) playNoise(0, 0.05, 2500, 1500, 0.03);   // scritch scratch
  drawPad();
});

const stopDrawing = () => { drawing = null; warnedInk = false; };
pad.addEventListener("pointerup", stopDrawing);
pad.addEventListener("pointercancel", stopDrawing);

function outOfInk() {
  drawing = null;
  if (!warnedInk) { playTone(0, 0.15, 300, 200, 0.06); warnedInk = true; }
  document.getElementById("draw-warn").textContent = "Out of ink! Undo something, or win battles to get more.";
}

document.getElementById("undo").onclick = () => { strokes.pop(); drawPad(); };
document.getElementById("clear").onclick = () => {
  if (strokes.length && !confirm("Rub out your whole drawing?")) return;
  strokes = [];
  drawPad();
};

function drawPad() {
  pctx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);
  // Faint guide lines, like graph paper
  pctx.strokeStyle = "#eef2f8";
  pctx.lineWidth = 1;
  for (let i = 25; i < PAD_SIZE; i += 25) {
    pctx.beginPath(); pctx.moveTo(i, 0); pctx.lineTo(i, PAD_SIZE); pctx.stroke();
    pctx.beginPath(); pctx.moveTo(0, i); pctx.lineTo(PAD_SIZE, i); pctx.stroke();
  }
  if (!strokes.length) {
    pctx.fillStyle = "#b8bccb";
    pctx.font = "26px 'Patrick Hand', sans-serif";
    pctx.textAlign = "center";
    pctx.fillText("Draw your weapon here!", 250, 220);
    pctx.font = "20px 'Patrick Hand', sans-serif";
    pctx.fillText("A sword, a wand, a hammer... anything.", 250, 255);
    pctx.fillText("You'll hold it by the bottom.", 250, 285);
    // a little hand at the bottom, to show where you hold it
    pctx.font = "40px sans-serif";
    pctx.fillText("✊", 250, 470);
  }
  drawStrokes(pctx, strokes);
  updateStats();
}

const STAT_BARS = [
  ["❤️ Health", st => st.maxHp, 300, "#ef4444"],
  ["💥 Power", st => st.power, 24, "#f97316"],
  ["💨 Speed", st => st.speed * 10, 20, "#22c55e"],
  ["🛡️ Defence", st => st.defence * 100, 50, "#3b82f6"],
  ["📐 Reach", st => st.size * 100, 125, "#a855f7"],
];

function updateStats() {
  const used = inkUsed(strokes), cap = inkCap();
  document.getElementById("ink-bar").style.width = Math.min(100, used / cap * 100) + "%";
  document.getElementById("ink-text").textContent = `Ink left: ${Math.max(0, Math.round((1 - used / cap) * 100))}%`;
  if (used < cap - 20) document.getElementById("draw-warn").textContent = "";
  const st = analyse(strokes);
  document.getElementById("stats").innerHTML = STAT_BARS.map(([label, get, max, col]) => {
    const v = get(st);
    return `<div class="stat"><span>${label}</span><div class="bar"><i style="width:${clamp(v / max * 100, 2, 100)}%;background:${col}"></i></div><b>${Math.round(v)}</b></div>`;
  }).join("") + `<div class="stat"><span>🦔 Spikes</span><span>${st.spikes} sharp corner${st.spikes === 1 ? "" : "s"}</span></div>`;

  if (!strokes.length) {
    document.getElementById("powers").innerHTML = "<i>Start drawing to see your powers!</i>";
    return;
  }
  const d = st.dominant;
  let html = `<div class="main">Main colour: <b style="color:${COLOURS[d].hex}">${COLOURS[d].icon} ${COLOURS[d].name}</b><br>
    <b>E</b>: ${POWERS[d].name} (${POWERS[d].tip})<br><b>Q</b>: SUPER, ${SUPERS[d]}</div>`;
  const extras = ORDER.filter(c => st.has(c)).map(c => `${COLOURS[c].icon} ${COLOURS[c].passive}`);
  html += extras.join("<br>");
  document.getElementById("powers").innerHTML = html;
}

// The row of monster pictures at the top of the drawing page
const thumbs = OPPONENTS.map(o => {
  const spr = makeSprites(o.strokes);
  return spr.imgs[0].toDataURL();
});

function openDraw() {
  mode = "draw";
  strokes = game.strokes.map(s => ({ c: s.c, w: s.w, p: s.p.map(q => q.slice()) }));
  document.getElementById("battle-screen").hidden = true;
  document.getElementById("draw-screen").hidden = false;
  const o = OPPONENTS[game.round];
  document.getElementById("draw-title").textContent = game.strokes.length ? "Improve your weapon" : "Draw your weapon";
  document.getElementById("draw-sub").textContent =
    `Battle ${game.round + 1} of ${OPPONENTS.length}: next up is ${o.name}, ${o.title}.` +
    (game.round ? ` You've won ${game.round} battle${game.round > 1 ? "s" : ""}, so you have ${game.round * INK_PER_WIN} extra ink!` : "");
  document.getElementById("ladder").innerHTML = OPPONENTS.map((op, i) =>
    `<div class="rung ${i < game.round ? "beaten" : i === game.round ? "next" : ""}" title="${op.name}"><img src="${thumbs[i]}" alt="${op.name}"></div>`).join("");
  document.getElementById("ladder").hidden = flow === "team";
  document.getElementById("fight").textContent = flow === "team" ? "Next: pick your team →" : "⚔ Fight!";
  if (flow === "team") {
    document.getElementById("draw-sub").textContent = "Draw the weapon you'll carry into the big team battle!";
  }
  document.getElementById("fighter-name").value = game.name;
  setupPad();
  showTools();
  drawPad();
  window.scrollTo(0, 0);
}

document.getElementById("fight").onclick = () => {
  if (inkUsed(strokes) < 250) {
    document.getElementById("draw-warn").textContent = "Draw a bit more first! Your weapon is too tiny.";
    return;
  }
  game.strokes = strokes;
  game.name = document.getElementById("fighter-name").value.trim() || "My doodle";
  save();
  if (flow === "team") openTeamSetup();
  else startBattle();
};

// =====================================================================
// The battle
// =====================================================================
const canvas = document.getElementById("battle");
const ctx = canvas.getContext("2d");
let mode = "title";
let B = null;          // everything about the current battle
const keys = {};

function sizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
sizeCanvas();

function makeEnemy(o, demo) {
  const st = analyse(o.strokes);
  st.maxHp = Math.round(st.maxHp * o.mult * 1.5);   // monsters are a bit tougher than drawings
  st.power *= 0.6 + 0.4 * o.mult;
  return {
    opp: o, st, spr: makeSprites(o.strokes),
    hp: st.maxHp, lx: 0, tlx: rand(-0.4, 0.4), d: 2.6, td: 2.6, z: 0, vz: 0,
    state: "walk", t: 1.5, hopCd: 0.5, super: 0, flash: 0, squash: 0, down: 0, big: false,
    cd: { red: rand(2, 4), yellow: rand(3, 5), purple: rand(3, 5), green: 6 },
    demo,
  };
}

function makeMe() {
  const st = analyse(game.strokes);
  return {
    st, spr: makeSprites(game.strokes), name: game.name,
    hp: st.maxHp, dodge: 0, swing: 0, swingHit: true, swingCd: 0, blocking: false,
    powerCd: 0, super: 0, shield: 0, boost: 0, hurt: 0, cast: 0, down: 0,
  };
}

function newBattle(en, me, phase) {
  return {
    phase, t: 0, en, me, shots: [], marks: [], bolts: [], parts: [], texts: [], queue: [],
    shake: 0, flash: 0, flashCol: "#fff", banner: null, result: null, endT: 0, paused: false,
  };
}

function startBattle() {
  mode = "battle";
  document.getElementById("draw-screen").hidden = true;
  document.getElementById("battle-screen").hidden = false;
  document.getElementById("title").hidden = true;
  document.getElementById("result").hidden = true;
  B = newBattle(makeEnemy(OPPONENTS[game.round]), makeMe(), "intro");
  document.getElementById("battle-screen").scrollIntoView({ block: "center" });
}

// A monster hopping around behind the title screen
function startDemo() {
  B = newBattle(makeEnemy(OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)], true), null, "demo");
  B.en.td = 2;
}

// Where something at sideways position lx and distance d appears on screen.
// Things further away are smaller and closer to the horizon.
function scr(lx, d, z = 0) {
  const s = 1 / d;
  const look = B.me ? B.me.dodge * 0.9 : 0;
  return { x: W / 2 + (lx - look) * 430 * s, y: HORIZON + 300 * s - z * 160 * s, s };
}

// ----- Words and splats -----
function say(text, x, y, col = "#2b2b3a", size = 34) {
  B.texts.push({ text, x, y, col, size, t: 0 });
}

function splat(x, y, col, n = 14, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), v = rand(80, 360) * power;
    B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: rand(3, 9), col, life: rand(0.5, 1) });
  }
}

function enemyCentre() {
  const e = B.en;
  const p = scr(e.lx, e.d, e.z);
  return { x: p.x, y: p.y - e.spr.h * 0.82 * p.s * 0.55, top: p.y - e.spr.h * 0.82 * p.s };
}

// ----- Hurting the monster -----
function hurtEnemy(dmg, label, col) {
  const e = B.en, m = B.me;
  if (e.down || B.phase !== "fight") return 0;
  const d = Math.max(1, Math.round(dmg * (1 - e.st.defence)));
  e.hp -= d;
  e.flash = 0.22;
  m.super = Math.min(100, m.super + d * 1.2);
  e.super = Math.min(100, e.super + d * 0.4);
  if (m.st.has("purple")) m.hp = Math.min(m.st.maxHp, m.hp + d * m.st.share.purple * 0.45);
  const c = enemyCentre();
  say((label ? label + " " : "") + "-" + d, c.x + rand(-30, 30), c.top - 10, label ? "#ef4444" : "#2b2b3a", label ? 44 : 36);
  splat(c.x, c.y, col || COLOURS[m.st.dominant].hex, 16);
  B.shake = Math.min(18, B.shake + 4 + d * 0.25);
  playBonk();
  if (e.hp <= 0) {
    e.hp = 0;
    e.down = 0.01;
    endBattle("win");
  }
  return d;
}

// ----- Getting hurt yourself -----
function hurtMe(dmg, blocked) {
  const m = B.me, e = B.en;
  if (m.down || B.phase !== "fight") return;
  let d = dmg * (1 - m.st.defence);
  if (m.shield > 0) d *= 0.2;
  d = Math.max(1, Math.round(d));
  m.hp -= d;
  m.hurt = 0.45;
  e.super = Math.min(100, e.super + d * 0.9);
  m.super = Math.min(100, m.super + d * 0.7);
  say((blocked ? "Blocked! " : "") + "-" + d, W / 2 + rand(-60, 60), H - 150, blocked ? "#3b82f6" : "#ef4444", 40);
  B.shake = Math.min(22, B.shake + (blocked ? 4 : 10));
  if (blocked) playTone(0, 0.1, 600, 300, 0.07);
  else playNoise(0, 0.25, 900, 100, 0.5);
  if (m.hp <= 0) {
    m.hp = 0;
    m.down = 0.01;
    endBattle("lose");
  }
}

function endBattle(result) {
  if (B.result) return;
  B.result = result;
  B.phase = "end";
  B.endT = 0;
  B.shots = [];
  B.marks = [];
  if (result === "win") {
    B.banner = { text: "K.O.!", t: 0, col: "#ef4444" };
    playJingle();
    splat(enemyCentre().x, enemyCentre().y, "#2b2b3a", 40, 1.6);
  } else {
    B.banner = { text: "Scribbled!", t: 0, col: "#2b2b3a" };
    playPoof();
  }
}

// ----- Your attacks -----
function swing() {
  const m = B && B.me;
  if (!m || B.phase !== "fight" || m.swingCd > 0 || m.blocking || m.down) return;
  m.swing = SWING;
  m.swingHit = false;
  m.swingCd = (0.4 + 0.15 * m.st.size) / (1 + 0.5 * m.st.share.green) / (m.boost > 0 ? 1.7 : 1);
  playNoise(0, 0.15, 3000, 600, 0.12);
}

function swingLands() {
  const m = B.me, e = B.en;
  // Knock back fireballs and stars that are close
  for (const s of B.shots) {
    if (s.from === "en" && s.d < 1.15 && Math.abs(s.lx - m.dodge) < 0.65) {
      s.from = "me";
      s.vd = 3;
      s.homing = true;
      s.dmg *= 1.5;
      say("Whack!", W / 2, H - 230, "#f97316", 40);
      playTone(0, 0.12, 400, 900, 0.08);
    }
  }
  const reach = 1.4 + 0.35 * m.st.size;
  if (e.d < reach && Math.abs(e.lx - m.dodge) < 0.62 && !e.down) {
    let dmg = m.st.power * rand(0.85, 1.15);
    const crit = Math.random() < 0.06 + m.st.share.yellow * 0.45;
    if (crit) dmg *= 2;
    if (e.state === "dazed") dmg *= 1.4;
    hurtEnemy(dmg, crit ? "CRIT!" : null);
    e.td = Math.min(2.4, e.d + 0.1);
    e.squash = -0.15;
    // A good hit can stop a monster getting ready to attack
    if (e.state === "windup" && !e.big && (crit || Math.random() < 0.25)) {
      e.state = "walk";
      e.t = 1;
      e.td = e.d + 0.4;
      say("Interrupted!", W / 2, 150, "#22c55e", 38);
    }
  }
}

function usePower() {
  const m = B && B.me;
  if (!m || B.phase !== "fight" || m.powerCd > 0 || m.down) return;
  const e = B.en, d = m.st.dominant;
  m.powerCd = POWERS[d].cd;
  m.cast = 0.3;
  if (d === "black") {
    if (e.d < 2.2) { hurtEnemy(m.st.power * 1.4, "SLAM!"); e.td = Math.min(2.8, e.d + 0.8); }
    else say("Too far!", W / 2, 160);
    B.shake += 10;
    splat(W / 2, H - 120, COLOURS.black.hex, 20);
    playNoise(0, 0.3, 600, 80, 0.5);
  } else if (d === "red") {
    B.shots.push({ kind: "fire", from: "me", lx: m.dodge, d: 0.7, z: 0.5, vd: 3, dmg: m.st.power * 1.2 });
    playNoise(0, 0.3, 1500, 300, 0.25);
  } else if (d === "blue") {
    m.shield = 3.5;
    say("Bubble shield!", W / 2, H - 200, "#3b82f6");
    playTone(0, 0.3, 300, 700, 0.06);
  } else if (d === "green") {
    healMe(m.st.maxHp * 0.14);
  } else if (d === "yellow") {
    zapEnemy(m.st.power * 1.0);
  } else if (d === "purple") {
    B.shots.push({ kind: "star", from: "me", lx: m.dodge, d: 0.7, z: 0.6, vd: 2.2, homing: true, dmg: m.st.power * 0.8 });
    playTone(0, 0.25, 900, 1600, 0.05);
  }
}

function healMe(amount) {
  const m = B.me;
  m.hp = Math.min(m.st.maxHp, m.hp + amount);
  say("+" + Math.round(amount), W / 2 + 120, H - 180, "#22c55e", 40);
  for (let i = 0; i < 14; i++) {
    B.parts.push({ x: rand(200, 760), y: H + 10, vx: rand(-30, 30), vy: rand(-300, -160), r: rand(4, 8), col: "#22c55e", life: 1.2, leaf: true });
  }
  playJingle();
}

function zapEnemy(dmg) {
  const c = enemyCentre();
  addBolt(c.x, c.y);
  B.flash = 0.12;
  B.flashCol = "#fff7c2";
  hurtEnemy(dmg, "ZAP!", COLOURS.yellow.hex);
  playNoise(0, 0.35, 5000, 400, 0.35);
}

function addBolt(x, y) {
  const pts = [[x + rand(-80, 80), -10]];
  const n = 8;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    pts.push([pts[0][0] + (x - pts[0][0]) * k + (i < n ? rand(-30, 30) : 0), -10 + (y + 10) * k]);
  }
  B.bolts.push({ pts, t: 0.35 });
}

function useSuper() {
  const m = B && B.me;
  if (!m || B.phase !== "fight" || m.super < 100 || m.down) return;
  m.super = 0;
  m.cast = 0.4;
  const d = m.st.dominant, e = B.en, p = m.st.power;
  B.banner = { text: SUPERS[d] + "!", t: 0, col: COLOURS[d].hex };
  playTone(0, 0.5, 200, 1200, 0.08);
  const later = (s, fn) => B.queue.push({ at: B.t + s, fn });
  if (d === "black") {
    later(0.35, () => {
      hurtEnemy(p * 3.2, "SMASH!");
      e.td = 2.8;
      B.shake = 28;
      B.flash = 0.15;
      B.flashCol = "#ffffff";
    });
  } else if (d === "red") {
    for (let i = 0; i < 6; i++) later(i * 0.18, () => B.shots.push({ kind: "rain", from: "me", lx: B.en.lx + rand(-0.15, 0.15), d: B.en.d, z: 3.5, vz: -7, dmg: p * 0.75 }));
  } else if (d === "blue") {
    B.shots.push({ kind: "wave", from: "me", lx: 0, d: 0.7, z: 0, vd: 2.4, wide: true, dmg: p * 2.4 });
    m.shield = 3;
    playNoise(0, 1, 800, 200, 0.4);
  } else if (d === "green") {
    healMe(m.st.maxHp * 0.35);
    m.boost = 6;
  } else if (d === "yellow") {
    for (let i = 0; i < 3; i++) later(i * 0.3, () => zapEnemy(p * 1.15));
  } else if (d === "purple") {
    for (let i = 0; i < 6; i++) later(i * 0.12, () => B.shots.push({ kind: "star", from: "me", lx: m.dodge + rand(-0.5, 0.5), d: 0.7, z: rand(0.3, 1), vd: 2.2, homing: true, dmg: p * 0.6 }));
  }
}

// ----- The monster's brain -----
function windupTime() {
  return Math.max(0.42, 0.85 - game.round * 0.055);
}

function startWindup(big) {
  const e = B.en;
  e.state = "windup";
  e.big = big;
  e.t = big ? 1.3 : windupTime();
  e.tlx = e.lx;
  e.td = e.d;
  if (big) {
    e.super = 0;
    say("It's glowing... BLOCK!", W / 2, 150, "#ef4444", 40);
    playTone(0, 1.2, 100, 400, 0.06);
  } else {
    playTone(0, 0.12, 700, 900, 0.05);
  }
}

function enemyCasts(dt) {
  const e = B.en, R = game.round;
  if (e.d < 1.4) return;
  for (const c of ["red", "yellow", "purple", "green"]) {
    if (e.st.share[c] < 0.12) continue;
    e.cd[c] -= dt;
    if (e.cd[c] > 0) continue;
    const p = e.st.power;
    if (c === "red") {
      B.shots.push({ kind: "fire", from: "en", lx: e.lx, d: e.d, z: 0.5, vd: -(1.3 + R * 0.08), dmg: p * 0.8 });
      playNoise(0, 0.3, 1500, 300, 0.2);
    } else if (c === "yellow") {
      B.marks.push({ lx: B.me.dodge, t: Math.max(0.6, 0.95 - R * 0.03), dmg: p * 0.9 });
      playTone(0, 0.3, 1200, 1500, 0.03);
    } else if (c === "purple") {
      B.shots.push({ kind: "star", from: "en", lx: e.lx, d: e.d, z: 0.6, vd: -0.85, homing: true, dmg: p * 0.6 });
      playTone(0, 0.25, 1500, 800, 0.05);
    } else if (c === "green") {
      if (e.hp > e.st.maxHp * 0.8) { e.cd[c] = 2; continue; }
      e.hp = Math.min(e.st.maxHp, e.hp + e.st.maxHp * 0.08);
      const ce = enemyCentre();
      say("+heal", ce.x, ce.top - 10, "#22c55e");
      splat(ce.x, ce.y, "#22c55e", 10, 0.6);
    }
    e.cd[c] = rand(4, 6) * (1.4 - e.st.share[c]) * (1 - R * 0.035) + (c === "green" ? 4 : 0);
    // only one trick at a time
    for (const k in e.cd) e.cd[k] = Math.max(e.cd[k], 1.4);
    break;
  }
}

function updateEnemy(dt) {
  const e = B.en;
  e.flash -= dt;
  e.squash *= Math.pow(0.003, dt);
  e.vz -= 9 * dt;
  e.z += e.vz * dt;
  if (e.z <= 0) {
    if (e.vz < -2) e.squash = 0.22;
    e.z = 0;
    e.vz = 0;
  }
  e.lx += (e.tlx - e.lx) * Math.min(1, dt * 3);
  e.d += (e.td - e.d) * Math.min(1, dt * (e.state === "lunge" ? 14 : 3.5));
  e.t -= dt;
  if (e.down) {
    e.down += dt;
    return;
  }
  if (e.st.has("green") && !e.demo) e.hp = Math.min(e.st.maxHp, e.hp + e.st.maxHp * 0.006 * e.st.share.green * dt);

  if (e.state === "walk") {
    e.hopCd -= dt;
    if (e.hopCd <= 0 && e.z === 0) {
      e.vz = rand(2.2, 3.4);
      e.hopCd = rand(0.55, 1.05) / Math.max(0.6, e.st.speed);
      e.tlx = clamp(e.tlx + rand(-0.6, 0.6), -0.85, 0.85);
      if (e.demo) e.td = clamp(e.td + rand(-0.4, 0.4), 1.6, 2.6);
      else if (e.d > 1.8 || Math.random() < 0.65) e.td = Math.max(1.15, e.td - rand(0.35, 0.6));
      else e.td = Math.min(2.6, e.td + 0.3);
      if (!e.demo) playTone(0, 0.08, 250, 420, 0.03);
    }
    if (e.demo || B.phase !== "fight") return;
    enemyCasts(dt);
    if (e.super >= 100 && e.d < 1.9 && e.z === 0) startWindup(true);
    else if (e.d < 1.6 && e.z === 0 && e.t <= 0) startWindup(false);
  } else if (e.state === "windup") {
    if (e.t <= 0) {
      e.state = "lunge";
      e.t = 0.16;
      e.td = 0.8;
      playNoise(0, 0.15, 2000, 400, 0.2);
    }
  } else if (e.state === "lunge") {
    if (e.t <= 0) monsterHits();
  } else if (e.state === "dazed") {
    if (e.t <= 0) {
      e.state = "walk";
      e.td = 1.8;
      e.t = 1.2;
    }
  }
}

function monsterHits() {
  const e = B.en, m = B.me;
  const inLane = e.big || Math.abs(e.lx - m.dodge) < 0.55;
  if (inLane) {
    let dmg = e.st.power * rand(0.85, 1.15) * (e.big ? 2.2 : 1);
    if (m.blocking) dmg *= e.big ? 0.25 : 0.35;
    hurtMe(dmg, m.blocking);
    e.state = "walk";
    e.td = 1.9;
    e.t = rand(1, 2.2) * (1 - game.round * 0.05);
  } else {
    say("Dodged!", W / 2, 150, "#22c55e", 44);
    playTone(0, 0.15, 500, 1000, 0.06);
    e.state = "dazed";
    e.t = 1.0;
    e.td = 1.05;
  }
  e.big = false;
}

// ----- Fireballs, stars, waves and lightning -----
function updateShots(dt) {
  const m = B.me, e = B.en;
  for (const s of B.shots) {
    if (s.kind === "rain") {
      // falling from the sky onto the monster
      s.z += s.vz * dt;
      if (s.z <= 0.4) { s.dead = true; hurtEnemy(s.dmg, null, "#f97316"); }
      continue;
    }
    s.d += s.vd * dt;
    if (s.from === "en") {
      if (s.homing) s.lx += (m.dodge - s.lx) * Math.min(1, dt * 1.1);
      if (s.d <= 0.62) {
        s.dead = true;
        if (Math.abs(s.lx - m.dodge) < 0.45) hurtMe(s.dmg * (m.blocking ? 0.3 : 1), m.blocking);
      }
    } else {
      if (s.homing) s.lx += (e.lx - s.lx) * Math.min(1, dt * 4);
      if (s.d >= e.d) {
        s.dead = true;
        if (s.wide || s.homing || Math.abs(s.lx - e.lx) < 0.55) {
          hurtEnemy(s.dmg, null, s.kind === "fire" ? "#f97316" : s.kind === "wave" ? "#3b82f6" : "#a855f7");
          if (s.wide) e.td = 2.8;
        } else {
          say("Missed", scr(s.lx, s.d).x, scr(s.lx, s.d).y - 60, "#6b6f85", 28);
        }
      }
    }
    if (Math.random() < 0.5 && s.kind !== "wave") {
      const p = scr(s.lx, s.d, s.z);
      B.parts.push({ x: p.x + rand(-6, 6), y: p.y + rand(-6, 6), vx: 0, vy: -40, r: rand(4, 10) * p.s, col: s.kind === "fire" ? "#f97316" : "#c084fc", life: 0.35 });
    }
  }
  B.shots = B.shots.filter(s => !s.dead);

  for (const k of B.marks) {
    k.t -= dt;
    if (k.t <= 0) {
      k.dead = true;
      const p = scr(k.lx, 0.75);
      addBolt(p.x, H + 20);
      B.flash = 0.1;
      B.flashCol = "#fff7c2";
      playNoise(0, 0.35, 5000, 400, 0.35);
      if (Math.abs(k.lx - m.dodge) < 0.45) hurtMe(k.dmg * (m.blocking ? 0.5 : 1), m.blocking);
      else say("Missed me!", W / 2, 160, "#22c55e");
    }
  }
  B.marks = B.marks.filter(k => !k.dead);
}

function updateMe(dt) {
  const m = B.me;
  if (m.down) { m.down += dt; return; }
  const left = keys.ArrowLeft || keys.KeyA, right = keys.ArrowRight || keys.KeyD;
  m.blocking = !!(keys.KeyS || keys.ArrowDown || keys.ShiftLeft || keys.ShiftRight) && m.swing <= 0;
  const target = (right ? 1 : 0) - (left ? 1 : 0);
  m.dodge += clamp(target - m.dodge, -dt * 7, dt * 7);
  m.swingCd -= dt; m.powerCd -= dt; m.shield -= dt; m.boost -= dt; m.hurt -= dt; m.cast -= dt;
  if (m.swing > 0) {
    m.swing -= dt;
    if (!m.swingHit && m.swing < SWING * 0.55) {
      m.swingHit = true;
      swingLands();
    }
  }
  if (m.st.has("green")) m.hp = Math.min(m.st.maxHp, m.hp + m.st.maxHp * 0.006 * m.st.share.green * dt);
}

function update(dt) {
  if (!B || B.paused) return;
  B.t += dt;
  if (B.phase === "end") {
    B.endT += dt;
    dt *= 0.35;   // slow motion for the knockout!
    if (B.endT > 2 && document.getElementById("result").hidden && mode === "battle") showResult();
  }
  if (B.phase === "intro" && B.t > 2.8) {
    B.phase = "count";
    B.countT = 0;
    splat(enemyCentre().x, enemyCentre().y, "#ffe066", 26, 0.8);
    playTone(0, 0.2, 400, 800, 0.08);
  }
  if (B.phase === "count") {
    const before = Math.floor(B.countT / 0.5);
    B.countT += dt;
    const after = Math.floor(B.countT / 0.5);
    if (after !== before && after <= 3) playTone(0, 0.12, after === 3 ? 880 : 440, after === 3 ? 880 : 440, 0.08);
    if (B.countT > 2) B.phase = "fight";
  }
  if (B.phase !== "intro") updateEnemy(dt);
  if (B.me && (B.phase === "fight" || B.phase === "end")) {
    updateMe(dt);
    if (B.phase === "fight") updateShots(dt);
  }
  for (const q of B.queue) if (B.t >= q.at) { q.done = true; q.fn(); }
  B.queue = B.queue.filter(q => !q.done);
  for (const p of B.parts) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += (p.leaf ? 40 : 600) * dt;
    p.life -= dt;
  }
  B.parts = B.parts.filter(p => p.life > 0);
  for (const t of B.texts) t.t += dt;
  B.texts = B.texts.filter(t => t.t < 1.1);
  for (const b of B.bolts) b.t -= dt;
  B.bolts = B.bolts.filter(b => b.t > 0);
  if (B.banner) { B.banner.t += dt; if (B.banner.t > 1.6 && B.phase !== "end") B.banner = null; }
  B.shake *= Math.pow(0.002, dt);
  B.flash -= dt;
}

// =====================================================================
// Drawing the battle
// =====================================================================

// A wobbly pencil line
function pencil(g, pts, col, width, seed = 1) {
  g.strokeStyle = col;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.beginPath();
  pts.forEach(([x, y], i) => {
    const jx = Math.sin(i * 1.7 + seed) * 1.5, jy = Math.cos(i * 2.3 + seed) * 1.5;
    if (i === 0) g.moveTo(x + jx, y + jy);
    else g.lineTo(x + jx, y + jy);
  });
  g.stroke();
}

// The background is drawn once, then copied every frame
const bg = document.createElement("canvas");
const BG_EXTRA = 120;
function makeBackground() {
  const bw = W + BG_EXTRA * 2;
  bg.width = bw;
  bg.height = H;
  const g = bg.getContext("2d");
  // Paper sky with notebook lines
  g.fillStyle = "#fdfaf0";
  g.fillRect(0, 0, bw, H);
  g.strokeStyle = "#d4e3f5";
  g.lineWidth = 1.5;
  for (let y = 30; y < HORIZON; y += 30) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(bw, y); g.stroke();
  }
  // Sun
  g.fillStyle = "rgba(250, 204, 21, 0.25)";
  g.beginPath(); g.arc(bw - 230, 80, 42, 0, Math.PI * 2); g.fill();
  pencil(g, Array.from({ length: 30 }, (_, i) => [bw - 230 + Math.cos(i / 28 * 6.4) * 42, 80 + Math.sin(i / 28 * 6.4) * 42]), "#f5b301", 4);
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2;
    pencil(g, [[bw - 230 + Math.cos(a) * 55, 80 + Math.sin(a) * 55], [bw - 230 + Math.cos(a) * 72, 80 + Math.sin(a) * 72]], "#f5b301", 4, i);
  }
  // Clouds
  [[200, 70, 1], [520, 110, 0.8], [880, 55, 0.7]].forEach(([cx, cy, s], n) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + i / 40 * Math.PI;
      const bump = 1 + 0.18 * Math.abs(Math.sin(i / 40 * Math.PI * 4));
      pts.push([cx + Math.cos(a) * 70 * s * bump, cy + Math.sin(a) * 30 * s * bump]);
    }
    pts.push(pts[0]);
    g.fillStyle = "#ffffff";
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
    pencil(g, pts, "#9ca3af", 2.5, n);
  });
  // Hills on the horizon
  [[0, "#d9f0d0", 50, 0.006], [1, "#c6e6b8", 32, 0.011]].forEach(([n, col, amp, f]) => {
    const pts = [];
    for (let x = 0; x <= bw; x += 12) pts.push([x, HORIZON - 8 - amp * (0.6 + 0.4 * Math.sin(x * f + n * 2)) * Math.abs(Math.sin(x * f * 0.7 + n))]);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, HORIZON);
    pts.forEach(([x, y]) => g.lineTo(x, y));
    g.lineTo(bw, HORIZON);
    g.fill();
    pencil(g, pts, "#6b7280", 2, n);
  });
  // A couple of doodled trees
  [[110, 1], [bw - 90, 0.8], [700, 0.6]].forEach(([tx, s], n) => {
    pencil(g, [[tx, HORIZON], [tx, HORIZON - 40 * s]], "#7c5a3a", 4, n);
    g.fillStyle = "#bfe3a8";
    g.beginPath(); g.arc(tx, HORIZON - 55 * s, 26 * s, 0, Math.PI * 2); g.fill();
    pencil(g, Array.from({ length: 24 }, (_, i) => [tx + Math.cos(i / 22 * 6.4) * 26 * s, HORIZON - 55 * s + Math.sin(i / 22 * 6.4) * 26 * s]), "#4b7a3a", 2.5, n);
  });
  // The floor: a big sheet of paper going off into the distance
  const grd = g.createLinearGradient(0, HORIZON, 0, H);
  grd.addColorStop(0, "#efe7cf");
  grd.addColorStop(1, "#f8f2e0");
  g.fillStyle = grd;
  g.fillRect(0, HORIZON, bw, H - HORIZON);
  g.strokeStyle = "rgba(120, 160, 210, 0.35)";
  g.lineWidth = 1.5;
  for (const d of [0.62, 0.72, 0.85, 1, 1.2, 1.45, 1.8, 2.3, 3, 4.2, 6.5]) {
    const y = HORIZON + 300 / d;
    if (y > H) continue;
    g.beginPath(); g.moveTo(0, y); g.lineTo(bw, y); g.stroke();
  }
  for (let i = -14; i <= 14; i++) {
    g.beginPath();
    g.moveTo(bw / 2 + i * 14, HORIZON);
    g.lineTo(bw / 2 + i * 260, H + 200);
    g.stroke();
  }
  pencil(g, Array.from({ length: 50 }, (_, i) => [i / 49 * bw, HORIZON]), "#6b7280", 2.5, 3);
}
makeBackground();

function drawBackground() {
  const look = B.me ? B.me.dodge * 0.9 : 0;
  ctx.drawImage(bg, -BG_EXTRA - look * 60, 0, W + BG_EXTRA * 2, H);
}

function drawEnemy() {
  const e = B.en;
  const frame = Math.floor(B.t * 7) % 3;
  const p = scr(e.lx, e.d, e.z);
  const sc = 0.82 * p.s;
  const w = e.spr.w * sc, h = e.spr.h * sc;
  // shadow on the floor
  const fp = scr(e.lx, e.d, 0);
  ctx.fillStyle = "rgba(60, 50, 30, 0.16)";
  ctx.beginPath();
  ctx.ellipse(fp.x, fp.y - 6 * p.s, w * 0.36 / (1 + e.z * 0.4), 14 * p.s, 0, 0, Math.PI * 2);
  ctx.fill();

  // While it's getting ready to attack, its side of the floor glows red
  if (e.state === "windup" || e.state === "lunge") {
    const pulse = 0.18 + 0.12 * Math.sin(B.t * 20);
    ctx.fillStyle = e.big ? `rgba(239, 68, 68, ${pulse})` : `rgba(239, 68, 68, ${pulse})`;
    ctx.beginPath();
    if (e.big) {
      ctx.rect(0, HORIZON + 300 / e.d, W, H);
    } else {
      const a = scr(e.lx - 0.55, e.d), b = scr(e.lx + 0.55, e.d), c = scr(e.lx + 0.55, 0.62), d = scr(e.lx - 0.55, 0.62);
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
    }
    ctx.fill();
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  if (e.state === "windup") {
    ctx.translate(rand(-4, 4), rand(-2, 2));
    ctx.rotate(-0.08);
    if (e.big) { ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 30 + 15 * Math.sin(B.t * 15); }
  }
  if (e.state === "dazed") ctx.rotate(Math.sin(B.t * 9) * 0.12);
  if (e.down) {
    ctx.rotate(Math.min(1.5, e.down * 3) * (e.lx > 0 ? 1 : -1));
    ctx.globalAlpha = Math.max(0, 1 - e.down * 0.5);
  }
  ctx.scale(1 + e.squash, 1 - e.squash);
  if (e.flash > 0 && Math.floor(e.flash * 30) % 2 === 0) ctx.globalAlpha *= 0.45;
  ctx.drawImage(e.spr.imgs[frame], -w / 2, -h, w, h);
  ctx.restore();

  // A big red "!" when it's about to attack, and stars when it's dizzy
  if (e.state === "windup") {
    ctx.font = `${Math.round(70 * Math.min(1.4, p.s * 1.2))}px 'Gochi Hand', cursive`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 6;
    const t = e.big ? "!!" : "!";
    ctx.strokeText(t, p.x, p.y - h - 10);
    ctx.fillText(t, p.x, p.y - h - 10);
  }
  if (e.state === "dazed") {
    ctx.font = "30px sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const a = B.t * 5 + i * 2.1;
      ctx.fillText("⭐", p.x + Math.cos(a) * w * 0.35, p.y - h - 5 + Math.sin(a) * 12);
    }
  }
}

// The monster being drawn by an invisible pencil, at the start
function drawEnemyBeingDrawn() {
  const e = B.en;
  const p = scr(e.lx, e.d, 0);
  const sc = 0.82 * p.s;
  const upto = Math.min(1, B.t / 2.5);
  ctx.save();
  ctx.translate(p.x - e.spr.w * sc / 2, p.y - e.spr.h * sc);
  ctx.scale(sc, sc);
  ctx.translate(PAD - e.spr.box.x, PAD - e.spr.box.y);
  const tip = drawStrokes(ctx, e.opp.strokes, upto);
  ctx.restore();
  if (tip && upto < 1) {
    const tx = p.x - e.spr.w * sc / 2 + (tip[0] + PAD - e.spr.box.x) * sc;
    const ty = p.y - e.spr.h * sc + (tip[1] + PAD - e.spr.box.y) * sc;
    ctx.font = "54px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("✏️", tx - 6, ty + 4);
    if (Math.random() < 0.3) playNoise(0, 0.05, 2500, 1500, 0.03);
  }
  bigText(`${e.opp.name} is being drawn...`, W / 2, 70, 40, "#2b2b3a");
  smallText(e.opp.taunt, W / 2, 110, 22);
}

function drawShots() {
  // furthest first, so close ones are drawn on top
  const list = B.shots.slice().sort((a, b) => b.d - a.d);
  for (const s of list) {
    const p = scr(s.lx, s.d, s.z);
    if (s.kind === "fire" || s.kind === "rain") {
      const r = 26 * p.s;
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (s.kind === "star") {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(B.t * 6);
      const r = 30 * p.s;
      ctx.fillStyle = s.from === "me" ? "#c084fc" : "#a855f7";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (s.kind === "wave") {
      const y = HORIZON + 300 / s.d;
      const hgt = 140 / s.d;
      ctx.fillStyle = "rgba(59, 130, 246, 0.55)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y - hgt * (0.8 + 0.2 * Math.sin(x * 0.03 + B.t * 10)));
      ctx.lineTo(W, y);
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
  // Yellow warning patches where lightning is about to strike
  for (const k of B.marks) {
    const a = scr(k.lx - 0.45, 1.4), b = scr(k.lx + 0.45, 1.4), c = scr(k.lx + 0.45, 0.62), d = scr(k.lx - 0.45, 0.62);
    ctx.fillStyle = `rgba(250, 204, 21, ${0.25 + 0.2 * Math.sin(B.t * 25)})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill();
    ctx.font = "50px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⚡", (a.x + c.x) / 2, H - 60);
  }
  for (const b of B.bolts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, b.t * 4);
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 20;
    pencil(ctx, b.pts, "#fde047", 12, 0);
    pencil(ctx, b.pts, "#ffffff", 4, 0);
    ctx.restore();
  }
}

// Your weapon, held in your hand at the bottom of the screen
function drawWeapon() {
  const m = B.me;
  const spr = m.spr;
  const frame = Math.floor(B.t * 7) % 3;
  const hs = Math.min(300 / spr.h, 340 / spr.w, 1);
  const w = spr.w * hs, h = spr.h * hs;
  let px = W * 0.74 - m.dodge * 40, py = H - 22, ang = -0.28 + Math.sin(B.t * 2.2) * 0.03;
  py += Math.abs(Math.sin(B.t * 3)) * 6;
  if (m.swing > 0) {
    const k = 1 - m.swing / SWING;
    const out = k < 0.6 ? k / 0.6 : 1 - (k - 0.6) / 0.4 * 0.5;
    ang = -0.28 - 1.5 * out;
    px -= 300 * out;
    py -= 60 * Math.sin(out * Math.PI * 0.5);
  } else if (m.blocking) {
    ang = -1.35;
    px = W * 0.5 + 150;
    py = H - 10;
  }
  if (m.cast > 0) py -= 70 * Math.sin(m.cast / 0.3 * Math.PI);
  if (m.down) { py += m.down * 300; ang += m.down; }

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(ang);
  if (m.boost > 0) { ctx.shadowColor = "#22c55e"; ctx.shadowBlur = 25; }
  ctx.drawImage(spr.imgs[frame], -w / 2, -h, w, h);
  ctx.shadowBlur = 0;
  // the sleeve and the hand
  ctx.fillStyle = "#60a5fa";
  ctx.strokeStyle = "#2b2b3a";
  ctx.lineWidth = 4;
  roundRect(-46, 10, 92, 120, 20);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd3ad";
  roundRect(-40, -38, 80, 66, 26);
  ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(-32, -10 + i * 16); ctx.lineTo(-10, -10 + i * 16); ctx.stroke();
  }
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bigText(t, x, y, size, col) {
  ctx.font = `${size}px 'Gochi Hand', cursive`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = size / 5;
  ctx.strokeText(t, x, y);
  ctx.fillStyle = col;
  ctx.fillText(t, x, y);
}

function smallText(t, x, y, size = 20, col = "#4b4f63") {
  ctx.font = `${size}px 'Patrick Hand', sans-serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = col;
  ctx.fillText(t, x, y);
}

function bar(x, y, w, h, frac, col, back = "#ffffff") {
  ctx.fillStyle = back;
  roundRect(x, y, w, h, h / 2);
  ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = col;
    roundRect(x, y, Math.max(h, w * frac), h, h / 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#2b2b3a";
  ctx.lineWidth = 3;
  roundRect(x, y, w, h, h / 2);
  ctx.stroke();
}

function drawHud() {
  const m = B.me, e = B.en;
  // Your health (top left) and the monster's (top right)
  ctx.textAlign = "left";
  ctx.font = "26px 'Gochi Hand', cursive";
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText(m.name, 22, 34);
  bar(20, 42, 300, 22, m.hp / m.st.maxHp, m.hp / m.st.maxHp > 0.3 ? "#22c55e" : "#ef4444");
  smallText(`${Math.ceil(m.hp)} / ${m.st.maxHp}`, 170, 59, 18, "#2b2b3a");
  ctx.textAlign = "right";
  ctx.font = "26px 'Gochi Hand', cursive";
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText(`${e.opp.name}`, W - 22, 34);
  bar(W - 320, 42, 300, 22, e.hp / e.st.maxHp, "#ef4444");
  smallText(`${Math.ceil(e.hp)} / ${e.st.maxHp}`, W - 170, 59, 18, "#2b2b3a");
  bar(W - 200, 70, 180, 10, e.super / 100, e.super >= 100 ? "#ef4444" : "#f59e0b");
  smallText("Round " + (game.round + 1), W / 2, 34, 22);

  // Your power (E) and super meter (Q), bottom left
  const d = m.st.dominant;
  const ready = m.powerCd <= 0;
  ctx.fillStyle = ready ? "#ffffff" : "#e5e1d3";
  roundRect(20, H - 92, 72, 72, 16);
  ctx.fill();
  ctx.strokeStyle = ready ? COLOURS[d].hex : "#9ca3af";
  ctx.lineWidth = 4;
  ctx.stroke();
  if (!ready) {
    ctx.fillStyle = "rgba(43, 43, 58, 0.25)";
    const frac = clamp(m.powerCd / POWERS[d].cd, 0, 1);
    ctx.fillRect(22, H - 90 + 68 * (1 - frac), 68, 68 * frac);
  }
  ctx.font = "36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(COLOURS[d].icon, 56, H - 44);
  smallText("E", 82, H - 26, 18, "#2b2b3a");
  ctx.textAlign = "left";
  ctx.font = "20px 'Patrick Hand', sans-serif";
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText(POWERS[d].name, 104, H - 66);
  const full = m.super >= 100;
  bar(104, H - 52, 200, 18, m.super / 100, full ? (Math.floor(B.t * 6) % 2 ? "#facc15" : "#f97316") : "#facc15");
  ctx.textAlign = "left";
  ctx.font = "18px 'Patrick Hand', sans-serif";
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText(full ? `Q: ${SUPERS[d]}! READY!` : `Super: ${SUPERS[d]}`, 104, H - 16);

  // Help for the first battle
  if (game.round === 0 && B.t < 22) {
    smallText("A / D: dodge   ·   S: block   ·   Space or click: swing   ·   E: power   ·   Q: super", W / 2, 62, 18, "#4b4f63");
  }
}

function draw() {
  if (!B) return;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (B.shake > 0.5) ctx.translate(rand(-B.shake, B.shake), rand(-B.shake, B.shake));
  drawBackground();
  if (B.phase === "intro") drawEnemyBeingDrawn();
  else drawEnemy();
  drawShots();
  for (const p of B.parts) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.fillStyle = p.col;
    ctx.beginPath();
    if (p.leaf) ctx.ellipse(p.x, p.y, p.r * 1.6, p.r * 0.8, p.x * 0.05, 0, Math.PI * 2);
    else ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (B.me) drawWeapon();
  ctx.restore();

  if (B.me) {
    const m = B.me;
    // A bubble around the edge of the screen when your shield is up
    if (m.shield > 0) {
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.35 + 0.15 * Math.sin(B.t * 8)})`;
      ctx.lineWidth = 26;
      roundRect(10, 10, W - 20, H - 20, 60);
      ctx.stroke();
    }
    // Red edges when you get hit
    if (m.hurt > 0) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.9);
      g.addColorStop(0, "rgba(239, 68, 68, 0)");
      g.addColorStop(1, `rgba(239, 68, 68, ${m.hurt})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (m.blocking) smallText("🛡️ Blocking", W / 2, H - 40, 26, "#3b82f6");
  }
  if (B.flash > 0) {
    ctx.globalAlpha = Math.min(1, B.flash * 5);
    ctx.fillStyle = B.flashCol;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  for (const t of B.texts) {
    ctx.globalAlpha = Math.min(1, (1.1 - t.t) * 3);
    bigText(t.text, t.x, t.y - t.t * 50, t.size, t.col);
  }
  ctx.globalAlpha = 1;
  if (B.me && B.phase !== "intro") drawHud();
  if (B.phase === "count") {
    const n = Math.floor(B.countT / 0.5);
    const word = ["3", "2", "1", "FIGHT!"][Math.min(3, n)];
    const k = (B.countT % 0.5) / 0.5;
    bigText(word, W / 2, H / 2 + 30, 110 + 40 * (1 - k), n >= 3 ? "#ef4444" : "#2b2b3a");
  }
  if (B.banner) {
    const k = Math.min(1, B.banner.t * 4);
    bigText(B.banner.text, W / 2, 190, 60 + 30 * (1 - k), B.banner.col);
  }
  if (B.paused) {
    ctx.fillStyle = "rgba(253, 250, 240, 0.75)";
    ctx.fillRect(0, 0, W, H);
    bigText("Paused", W / 2, H / 2, 80, "#2b2b3a");
    smallText("Press P to keep fighting", W / 2, H / 2 + 50, 24);
  }
}

// =====================================================================
// After the battle
// =====================================================================
function showResult() {
  const box = document.getElementById("result");
  const o = OPPONENTS[game.round];
  let html;
  if (B.result === "win") {
    game.round++;
    if (game.round >= OPPONENTS.length) {
      html = `<h2 class="logo">🏆 Doodle Champion! 🏆</h2>
        <p>You beat the Scribble King! <b>${game.name}</b> is the greatest weapon ever drawn.</p>
        <p>Thanks for playing! You can start a new tournament with the same weapon.</p>
        <div><button id="again" class="big">Play again</button><button id="redraw">Draw something new</button></div>`;
      game.round = 0;
      try { localStorage.setItem("academy-doodleduel", '{"won":1}'); } catch (e) { /* never mind */ } // tells the Game Academy you won
      save();
      box.innerHTML = html;
      box.hidden = false;
      document.getElementById("again").onclick = startBattle;
      document.getElementById("redraw").onclick = () => { game.strokes = []; openDraw(); };
      for (let i = 0; i < 80; i++) splat(rand(0, W), rand(-50, 100), COLOURS[ORDER[i % 6]].hex, 1, 1);
      return;
    }
    save();
    const next = OPPONENTS[game.round];
    html = `<h2 class="logo">You beat ${o.name}!</h2>
      <p>You won with ${Math.ceil(B.me.hp)} health left. You get <b>${INK_PER_WIN} more ink</b>!</p>
      <img class="result-pic" src="${thumbs[game.round]}" alt="${next.name}">
      <p>Next up: <b>${next.name}</b>, ${next.title}. ${next.taunt}</p>
      <div><button id="add" class="big">✏ Add to my weapon</button><button id="next">Fight ${next.name} now</button></div>`;
  } else {
    html = `<h2 class="logo">${o.name} wins this time!</h2>
      <p>Your weapon got scribbled out. Try dodging when the floor glows red, and block when a monster glows!</p>
      <p>You can also change your drawing: more ink means more health, spikes hit harder, and blue blocks damage.</p>
      <div><button id="retry" class="big">Try again</button><button id="add">✏ Change my weapon</button></div>`;
  }
  box.innerHTML = html + `<p><button id="to-title">Back to the start</button></p>`;
  box.hidden = false;
  const on = (id, fn) => { const b = document.getElementById(id); if (b) b.onclick = fn; };
  on("add", openDraw);
  on("next", startBattle);
  on("retry", startBattle);
  on("to-title", showTitle);
}

function showTitle() {
  mode = "title";
  document.getElementById("draw-screen").hidden = true;
  document.getElementById("team-screen").hidden = true;
  document.getElementById("battle-screen").hidden = false;
  document.getElementById("result").hidden = true;
  document.getElementById("title").hidden = false;
  if (document.pointerLockElement) document.exitPointerLock();
  T = null;
  const saved = load();
  const cont = document.getElementById("continue");
  cont.hidden = !(saved && saved.strokes.length);
  if (saved) cont.textContent = `Continue (battle ${saved.round + 1} of ${OPPONENTS.length})`;
  startDemo();
}

document.getElementById("start").onclick = () => {
  getAudio();
  flow = "duel";
  game = { round: 0, strokes: [], name: "" };
  openDraw();
};
document.getElementById("continue").onclick = () => {
  getAudio();
  flow = "duel";
  game = load() || game;
  openDraw();
};
document.getElementById("team-start").onclick = () => {
  getAudio();
  flow = "team";
  game = load() || { round: 0, strokes: [], name: "" };
  if (game.strokes.length) openTeamSetup();
  else openDraw();
};

// =====================================================================
// Controls
// =====================================================================
window.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  keys[e.code] = true;
  if (mode === "team" && T) { teamKeyDown(e); return; }
  if (mode !== "battle" || !B) return;
  if (["Space", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.code)) e.preventDefault();
  if (e.code === "KeyP") { B.paused = !B.paused; return; }
  if (B.paused) return;
  if (e.code === "Space" && !e.repeat) swing();
  if (e.code === "KeyE") usePower();
  if (e.code === "KeyQ") useSuper();
});
window.addEventListener("keyup", e => { keys[e.code] = false; });
window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; });
document.addEventListener("visibilitychange", () => {
  if (document.hidden && B && mode === "battle" && B.phase === "fight") B.paused = true;
  if (document.hidden && T && mode === "team") T.paused = true;
});
canvas.addEventListener("pointerdown", e => {
  if (mode === "team" && T) { teamPointer(e); return; }
  if (mode !== "battle" || !B) return;
  if (B.paused) { B.paused = false; return; }
  if (e.button === 2) usePower();
  else swing();
});
canvas.addEventListener("contextmenu", e => e.preventDefault());

// =====================================================================
// The main loop
// =====================================================================
let last = performance.now();
function loop(now) {
  const dt = clamp((now - last) / 1000, 0, 0.033);
  last = now;
  if (mode === "team") {
    teamUpdate(dt);
    teamDraw();
  } else {
    update(dt);
    draw();
  }
  requestAnimationFrame(loop);
}

// Start once every script file has loaded (team.js comes after this one)
window.addEventListener("DOMContentLoaded", () => {
  showTitle();
  requestAnimationFrame(loop);
});

// A secret helper for testing the game
if (TEST) {
  window.DD = {
    get B() { return B; }, get game() { return game; }, set game(g) { game = g; },
    get strokes() { return strokes; }, set strokes(s) { strokes = s; drawPad(); },
    analyse, OPPONENTS, startBattle, openDraw, swing, usePower, useSuper, keys, update, draw,
    step(n, dt = 1 / 60) { for (let i = 0; i < n; i++) update(dt); draw(); },
    get T() { return T; }, teamPlan: () => teamPlan, startTeamBattle: () => startTeamBattle(), openTeamSetup: () => openTeamSetup(),
    tstep(n, dt = 1 / 60) { for (let i = 0; i < n; i++) teamUpdate(dt); teamDraw(); },
  };
}
