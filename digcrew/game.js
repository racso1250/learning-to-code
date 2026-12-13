// Dino Dig Crew
// Dig up dinosaur fossils with your crew, sell them to the museum,
// or bring them back to life with the Reviver for Dino Kingdom park.
// (The 3D dig site itself is in world3d.js.)

const $ = id => document.getElementById(id);
const mcanvas = $("modal-canvas"), mctx = mcanvas.getContext("2d");
const SAVE_KEY = "digcrew-save-3d";

let state = null;
let screen = "dig";
let tool = "pick";
const mouse = { down: false };
let radarT = 0;
let pickCool = 0, brushCool = 0, brushSoundCool = 0;
let roarBoost = 0, chamberCool = 0;
let paused = true;
let shake = 0;
let hudCool = 0;
let crackToldAt = -99;

// ================= Saving =================

function freshState() {
  return {
    v: 1, money: 100, day: 1, energy: 100, daylight: 150,
    site: "badlands", owned: { badlands: true }, digs: {},
    lab: [], book: {}, team: [], pack: [],
    pick: 0, brush: 0, radar: 0, radarLeft: 0, dynamite: 2,
    cook: false, tent: false, lights: false,
    reviver: false, printer: false, chamber: false,
    casts: 0, toys: 0, printing: null, nextId: 1,
  };
}

function save() {
  if (!state) return;
  if (window.worldSync) worldSync();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* no saving in private windows */ }
}

function loadSave() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.v === 1) return Object.assign(freshState(), s);
  } catch (e) { /* broken or missing save */ }
  return null;
}


const energyMax = () => 100 + (state.cook ? 40 : 0) + (state.tent ? 60 : 0);
const dayLen = () => 150 + (state.lights ? 60 : 0);
const radarMax = () => state.radar === 0 ? 0 : state.radar === 1 ? 3 : 6;
const dig = () => state.digs[state.site];
const site = () => SITES[state.site];
const money = n => "$" + Math.round(n).toLocaleString();
function bookOf(id) {
  if (!state.book[id]) state.book[id] = { found: 0, museum: 0, revived: 0, park: 0 };
  return state.book[id];
}

// ================= Sounds =================

const sfx = {
  pick() { playNoise(0, 0.07, 1600, 500, 0.18); },
  brush() { playNoise(0, 0.06, 4000, 2500, 0.04); },
  crack() { playBonk(); },
  found() { playJingle(); },
  boom() { playNoise(0, 0.7, 900, 50, 0.6); playTone(0, 0.5, 90, 40, 0.4); },
  radar() { playTone(0, 0.15, 900, 1500, 0.12); playTone(0.2, 0.15, 900, 1500, 0.08); },
  cash() { playTone(0, 0.08, 1300, 1300, 0.14); playTone(0.09, 0.15, 1750, 1750, 0.14); },
  chamber() { playTone(0, 0.55, 200, 300, 0.32); playTone(0.55, 0.8, 300, 230, 0.32); playTone(0.1, 1.2, 100, 120, 0.15); },
  roar() { playNoise(0, 0.9, 500, 120, 0.35); playTone(0, 0.9, 140, 70, 0.3); },
  screech() { playTone(0, 0.25, 900, 1400, 0.15); playTone(0.25, 0.3, 1300, 800, 0.15); },
  print() { playTone(0, 0.05, 600, 600, 0.08); playTone(0.1, 0.05, 800, 800, 0.08); },
};

// ================= Dinosaur shapes =================

const planOf = sp => PLANS[sp.plan](sp.opts || {});

// Every point the dinosaur covers, so we know how big it is
function planBox(p, fat) {
  let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  const add = (x, y, r) => {
    r = fat ? (r || 0) : 0;
    minx = Math.min(minx, x - r); maxx = Math.max(maxx, x + r);
    miny = Math.min(miny, y - r); maxy = Math.max(maxy, y + r);
  };
  p.spine.forEach(q => add(q[0], q[1], q[2] / 2));
  p.legs.concat(p.arms).forEach(l => l.forEach(q => add(q[0], q[1], q[2] / 2)));
  add(p.skull.x - p.skull.rx, p.skull.y - p.skull.ry); add(p.skull.x + p.skull.rx, p.skull.y + p.skull.ry);
  p.extras.forEach(e => {
    if (e.pts) e.pts.forEach(q => add(q[0], q[1] - (e.t === "sail" ? q[2] : 0)));
    if (e.t === "frill") { add(e.x - e.r, e.y - e.r); add(e.x + e.r * 0.5, e.y); }
    if (e.t === "plate") { add(e.x, e.y - e.s); }
    if (e.t === "club") { add(e.x - e.r, e.y - e.r); add(e.x + e.r, e.y + e.r); }
  });
  return { minx, miny, maxx, maxy, w: maxx - minx, h: maxy - miny };
}

function shadeColor(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
}

// Draw a dinosaur into a box. mode = "bones", "alive" or "shadow"
function drawCreature(c, sp, X, Y, W, H, mode) {
  // Shadows are drawn solid on a spare canvas first, so overlapping parts don't look blotchy
  if (mode === "shadow") {
    const off = document.createElement("canvas");
    off.width = c.canvas.width; off.height = c.canvas.height;
    drawCreature(off.getContext("2d"), sp, X, Y, W, H, "solid");
    c.save(); c.globalAlpha = 0.5; c.drawImage(off, 0, 0); c.restore();
    return;
  }
  const p = planOf(sp);
  const box = planBox(p, true);
  const k = Math.min(W / box.w, H / box.h) * 0.92;
  const ox = X + (W - box.w * k) / 2 - box.minx * k;
  const oy = Y + (H - box.h * k) / 2 - box.miny * k;
  const tx = x => ox + x * k, ty = y => oy + y * k;
  c.save();
  c.lineCap = "round"; c.lineJoin = "round";

  const line = (pts, width) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      c.lineWidth = Math.max(1, (width != null ? width : (a[2] + b[2]) / 2) * k);
      c.beginPath(); c.moveTo(tx(a[0]), ty(a[1])); c.lineTo(tx(b[0]), ty(b[1])); c.stroke();
    }
  };
  const ellipse = (e, fill) => {
    c.beginPath(); c.ellipse(tx(e.x), ty(e.y), e.rx * k, e.ry * k, 0, 0, Math.PI * 2);
    if (fill) c.fill(); else c.stroke();
  };
  const tri = e => {
    c.beginPath();
    c.moveTo(tx(e.x - e.s / 2), ty(e.y + 0.4)); c.lineTo(tx(e.x + e.s / 2), ty(e.y + 0.4)); c.lineTo(tx(e.x), ty(e.y - e.s));
    c.closePath();
  };
  const frill = e => {
    c.beginPath(); c.moveTo(tx(e.x), ty(e.y));
    c.arc(tx(e.x), ty(e.y), e.r * k, Math.PI * 0.85, Math.PI * 1.85); c.closePath();
  };

  if (mode === "bones") {
    const bone = sp.bone ? sp.bone.color : "#f3e6c4";
    c.strokeStyle = bone; c.fillStyle = bone;
    const bw = 0.34;
    line(p.spine, bw * 1.3);
    p.legs.forEach(l => line(l, bw * 1.2));
    p.arms.forEach(l => line(l, bw));
    p.ribs.forEach(x => {
      const y = spineYAt(p.spine, x);
      line([[x, y + 0.2], [x - 0.4, y + p.ribLen]], bw * 0.8);
    });
    p.extras.forEach(e => {
      if (e.t === "horn" || e.t === "claw" || e.t === "crest") line(e.pts, bw);
      if (e.t === "plate") { tri(e); c.lineWidth = bw * k; c.stroke(); }
      if (e.t === "frill") { c.lineWidth = bw * k; frill(e); c.stroke(); }
      if (e.t === "club") { c.beginPath(); c.arc(tx(e.x), ty(e.y), e.r * k, 0, 7); c.fill(); }
      if (e.t === "sail") e.pts.forEach(q => line([[q[0], q[1]], [q[0], q[1] - q[2]]], bw * 0.8));
    });
    ellipse(p.skull, true);
    c.fillStyle = "#3b2418";
    c.beginPath(); c.arc(tx(p.skull.x - p.skull.rx * 0.3), ty(p.skull.y - p.skull.ry * 0.15), Math.max(1.5, p.skull.ry * 0.38 * k), 0, 7); c.fill();
    c.strokeStyle = "#3b2418"; c.lineWidth = Math.max(1, 0.12 * k);
    c.beginPath(); c.moveTo(tx(p.skull.x - p.skull.rx * 0.1), ty(p.skull.y + p.skull.ry * 0.4)); c.lineTo(tx(p.skull.x + p.skull.rx * 0.95), ty(p.skull.y + p.skull.ry * 0.3)); c.stroke();
    c.restore();
    return;
  }

  const shadow = mode === "solid";
  const main = shadow ? "#5a4636" : sp.color;
  const back = shadow ? "#5a4636" : sp.color2;
  const dark = shadow ? "#5a4636" : shadeColor(sp.color, -0.3);
  const ivory = shadow ? "#5a4636" : "#efe4c8";

  // Things behind the body
  p.extras.forEach(e => {
    c.fillStyle = back; c.strokeStyle = back;
    if (e.t === "sail") {
      c.beginPath(); c.moveTo(tx(e.pts[0][0]), ty(e.pts[0][1]));
      e.pts.forEach(q => c.lineTo(tx(q[0]), ty(q[1] - q[2])));
      const last = e.pts[e.pts.length - 1]; c.lineTo(tx(last[0]), ty(last[1])); c.closePath(); c.fill();
    }
    if (e.t === "wing") {
      c.fillStyle = shadow ? main : shadeColor(sp.color, -0.15);
      c.beginPath(); e.pts.forEach((q, i) => i ? c.lineTo(tx(q[0]), ty(q[1])) : c.moveTo(tx(q[0]), ty(q[1]))); c.closePath(); c.fill();
    }
    if (e.t === "frill") { frill(e); c.fill(); }
    if (e.t === "plate") { tri(e); c.fill(); }
    if (e.t === "crest") line(e.pts, e.w);
  });

  const half = p.legs.length >= 2 ? p.legs.length / 2 : 0;
  c.strokeStyle = dark;
  p.legs.slice(0, half).forEach(l => line(l));

  c.strokeStyle = main; line(p.spine);
  c.fillStyle = main; ellipse(p.skull, true);
  // A darker back, like real animals have
  c.strokeStyle = back;
  const backLine = p.spine.map(q => [q[0], q[1] - q[2] * 0.28, q[2] * 0.42]);
  line(backLine);

  c.strokeStyle = main;
  p.legs.slice(half).forEach(l => line(l));
  p.arms.forEach(l => line(l));

  if (p.feathers && !shadow) {
    c.strokeStyle = back;
    c.lineWidth = Math.max(1, 0.18 * k);
    for (let i = 1; i < p.spine.length - 1; i++) {
      const q = p.spine[i];
      for (let j = 0; j < 3; j++) {
        const x = q[0] + j * 0.6, y = spineYAt(p.spine, x) - q[2] * 0.45;
        c.beginPath(); c.moveTo(tx(x), ty(y)); c.lineTo(tx(x - 0.6), ty(y - 0.5)); c.stroke();
      }
    }
    p.arms.forEach(a => {
      for (let i = 1; i < a.length; i++) {
        c.beginPath(); c.moveTo(tx(a[i][0]), ty(a[i][1])); c.lineTo(tx(a[i][0] - 0.5), ty(a[i][1] + 0.7)); c.stroke();
      }
    });
  }

  p.extras.forEach(e => {
    c.fillStyle = e.t === "club" ? dark : ivory; c.strokeStyle = ivory;
    if (e.t === "horn" || e.t === "claw") line(e.pts, e.w);
    if (e.t === "club") { c.beginPath(); c.arc(tx(e.x), ty(e.y), e.r * k, 0, 7); c.fill(); }
  });

  if (!shadow) {
    const ex = tx(p.skull.x - p.skull.rx * 0.3), ey = ty(p.skull.y - p.skull.ry * 0.25);
    const er = Math.max(1.5, p.skull.ry * 0.3 * k);
    c.fillStyle = "#fff8d0"; c.beginPath(); c.arc(ex, ey, er, 0, 7); c.fill();
    c.fillStyle = "#1a1008"; c.beginPath(); c.arc(ex + er * 0.25, ey, er * 0.55, 0, 7); c.fill();
    c.strokeStyle = dark; c.lineWidth = Math.max(1, 0.12 * k);
    c.beginPath(); c.moveTo(tx(p.skull.x - p.skull.rx * 0.1), ty(p.skull.y + p.skull.ry * 0.4)); c.lineTo(tx(p.skull.x + p.skull.rx * 0.95), ty(p.skull.y + p.skull.ry * 0.3)); c.stroke();
  }
  c.restore();
}

// Our own Raptor Resonating Chamber: a curled bone-and-copper horn
function drawChamber(c, x, y, s) {
  c.save();
  c.translate(x, y);
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = Math.PI * 0.9 + t * Math.PI * 1.35;
    const r = s * (0.18 + 0.28 * t);
    const px = Math.cos(a) * r * 1.3, py = Math.sin(a) * r;
    const rad = s * (0.025 + 0.11 * t * t);
    c.fillStyle = i % 6 === 0 ? "#7a4a22" : (t > 0.85 ? "#f0e2c0" : "#c8874a");
    c.beginPath(); c.arc(px, py, rad, 0, 7); c.fill();
  }
  // The open mouth of the horn
  const a = Math.PI * 2.25, r = s * 0.46;
  c.fillStyle = "#2b1d14";
  c.beginPath(); c.ellipse(Math.cos(a) * r * 1.3, Math.sin(a) * r, s * 0.06, s * 0.13, a, 0, 7); c.fill();
  // Mouthpiece
  c.fillStyle = "#e0c070";
  const b = Math.PI * 0.9, rb = s * 0.18;
  c.beginPath(); c.arc(Math.cos(b) * rb * 1.3, Math.sin(b) * rb, s * 0.04, 0, 7); c.fill();
  c.restore();
}

function pickSpecies(siteId) {
  const list = SITES[siteId].species;
  const weights = list.map(id => RARITY[rarityOf(SPECIES[id])].weight);
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= weights[i]; if (r <= 0) return list[i]; }
  return list[0];
}


function useEnergy(n) {
  if (state.energy < n) {
    toast("You're out of energy! Your crew keeps digging until sunset.");
    return false;
  }
  state.energy -= n;
  return true;
}


function checkDone() {
  const d = dig();
  const info = digInfo();
  if (!d || d.done || info.found < info.total) return;
  d.done = true;
  const sp = SPECIES[d.sp];
  const cond = info.cond;
  const cracks = d.crack.length;
  const rar = rarityOf(sp);
  sfx.found();
  if (rar === "legendary" || rar === "super") { setTimeout(() => sfx.found(), 250); setTimeout(() => sfx.found(), 500); }
  showModal({
    title: (rar === "legendary" ? "🌟 LEGENDARY! " : rar === "super" ? "✨ SUPER RARE! " : rar === "rare" ? "⭐ Rare! " : "") + "You found a " + sp.name + "!",
    text: "Condition: " + cond + "%" + (cracks ? " (some bones are cracked)" : " (perfect, not a single crack!)") + ". " + sp.fact,
    draw: c => { c.fillStyle = SITES[state.site].layers[3]; c.fillRect(0, 0, 480, 260); drawCreature(c, sp, 20, 20, 440, 220, "bones"); },
    buttons: [{ label: "🧱 Wrap it in plaster and send it to the lab", fn: () => {
      state.lab.push({ id: state.nextId++, sp: d.sp, cond, alive: false });
      bookOf(d.sp).found++;
      worldNewDig();
      updateTabs();
      save();
      toast("A new mystery fossil is buried here. Keep digging!");
    } }],
  });
}

// ================= The HUD =================

let toastTimer = null;
function toast(msg, secs) {
  const t = $("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), (secs || 2.6) * 1000);
}

function updateHud() {
  $("money").textContent = money(state.money);
  $("day").textContent = "Day " + state.day;
  const d = dig();
  if (screen !== "dig" || !d) return;
  $("site-name").textContent = site().name;
  const sp = SPECIES[d.sp];
  const info = digInfo();
  const known = info.found / info.total >= 0.5;
  const guess = known ? "Looks like a " + sp.name + "!" : "Mystery fossil";
  // Once you know what it is, the Bone Map shows you the whole skeleton
  const bm = $("bone-map");
  if (known && !d.done) {
    if (bm.hidden || bm.dataset.sp !== d.sp + d.ox) {
      bm.hidden = false;
      bm.dataset.sp = d.sp + d.ox;
      $("bm-name").textContent = sp.name;
      const pc = $("bm-pic").getContext("2d");
      pc.clearRect(0, 0, 120, 64);
      drawCreature(pc, sp, 2, 2, 116, 60, "alive");
      if (!d.mapShown) { d.mapShown = true; toast("It's a " + sp.name + "! Check the Bone Map to see where the rest of it is."); }
    }
    if (!bm.classList.contains("small")) drawBoneMap($("bm"));
  } else bm.hidden = true;
  $("fossil-info").textContent = guess + " · Bones uncovered: " + info.found + "/" + info.total + " · Condition " + info.cond + "%";
  $("energy-fill").style.width = (100 * state.energy / energyMax()) + "%";
  $("sun-fill").style.width = (100 * state.daylight / dayLen()) + "%";
  $("pick-name").textContent = PICKS[state.pick].name;
  $("brush-name").textContent = BRUSHES[state.brush].name;
  $("dyn-count").textContent = "(" + state.dynamite + ")";
  $("radar-count").textContent = state.radar ? "(" + state.radarLeft + " left)" : "(buy in shop)";
  $("chamber-btn").hidden = !(state.chamber && state.pack.length);
  $("chamber-btn").disabled = chamberCool > 0;
}

function renderCrewList() {
  const el = $("crew-list");
  if (!state.team.length && !state.pack.length) {
    el.innerHTML = '<span class="muted">Just you for now. Hire diggers in the shop!</span>';
    return;
  }
  el.innerHTML = state.team.map(t => {
    const c = CREW.find(c => c.id === t.id);
    return '<div class="crew-row"><span class="crew-dot" style="background:' + c.shirt + '"></span><b>' + c.name + '</b> <span class="stars">' + "★".repeat(t.lvl) + '</span></div>';
  }).join("") + state.pack.map(r =>
    '<div class="crew-row"><span class="crew-dot" style="background:' + SPECIES[r.sp].color + '"></span><b>' + r.name + '</b> <span class="muted">' + SPECIES[r.sp].name + '</span></div>'
  ).join("");
}

function updateTabs() {
  const lab = document.querySelector('#tabs [data-screen="lab"]');
  lab.innerHTML = "🧪 Lab" + (state.lab.length ? '<span class="dot">' + state.lab.length + "</span>" : "");
}

// ================= Pop-ups =================

let modalAnim = null, modalT = 0, modalReady = null;

function showModal(o) {
  paused = true;
  mouse.down = false;
  $("modal").hidden = false;
  $("modal-title").textContent = o.title;
  $("modal-text").textContent = o.text;
  mctx.clearRect(0, 0, mcanvas.width, mcanvas.height);
  if (o.draw) o.draw(mctx);
  modalAnim = o.anim || null; modalT = 0;
  const box = $("modal-buttons");
  box.innerHTML = "";
  o.buttons.forEach(b => {
    const btn = document.createElement("button");
    btn.textContent = b.label;
    if (b.second) btn.className = "second";
    btn.onclick = () => { closeModal(); if (b.fn) b.fn(); };
    box.appendChild(btn);
  });
  box.style.visibility = o.wait ? "hidden" : "visible";
  modalReady = o.wait ? { at: o.wait, fn: o.onReady } : null;
}

function closeModal() {
  $("modal").hidden = true;
  modalAnim = null; modalReady = null;
  paused = screen !== "dig";
}

function endDay() {
  const d = dig();
  showModal({
    title: "Sunset on day " + state.day + " 🌙",
    text: "Your crew packs up the tools and heads back to camp. Tomorrow you'll have full energy" + (state.radar ? " and a recharged radar" : "") + ".",
    draw: c => {
      const g = c.createLinearGradient(0, 0, 0, 260);
      g.addColorStop(0, "#3a2a6a"); g.addColorStop(0.6, "#e0603a"); g.addColorStop(1, "#ffb050");
      c.fillStyle = g; c.fillRect(0, 0, 480, 260);
      c.fillStyle = "#ffd890"; c.beginPath(); c.arc(240, 200, 46, 0, 7); c.fill();
      c.fillStyle = "#3b2418"; c.fillRect(0, 200, 480, 60);
      // Tents
      [[90, "#d0603a"], [360, "#3a8ac0"]].forEach(([x, col]) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(x - 40, 205); c.lineTo(x, 150); c.lineTo(x + 40, 205); c.fill();
        c.fillStyle = "#2b1d14"; c.beginPath(); c.moveTo(x - 8, 205); c.lineTo(x, 180); c.lineTo(x + 8, 205); c.fill();
      });
      c.fillStyle = "#ffb040"; c.beginPath(); c.arc(240, 222, 8 + Math.random() * 2, 0, 7); c.fill();
    },
    buttons: [{ label: "☀️ Start day " + (state.day + 1), fn: newDay }],
  });
}

function newDay() {
  state.day++;
  state.energy = energyMax();
  state.daylight = dayLen();
  state.radarLeft = radarMax();
  save();
}

// ================= The lab =================

function museumPrice(item) {
  const sp = SPECIES[item.sp];
  const first = bookOf(item.sp).museum === 0;
  return Math.round(sp.value * item.cond / 100 * (first ? 1.5 : 1));
}
function parkPrice(item) {
  const sp = SPECIES[item.sp];
  return sp.value * (sp.raptor && state.chamber ? TRAINED_TIMES : PARK_TIMES);
}

function renderLab() {
  let h = '<h2 class="section">🧪 The Lab</h2>';
  if (!state.lab.length) h += '<p class="muted">No fossils here yet. Go to the dig site and uncover some dinosaurs!</p>';
  h += '<div class="cards">';
  state.lab.forEach(item => {
    const sp = SPECIES[item.sp];
    const col = item.cond >= 70 ? "#4fb04a" : item.cond >= 40 ? "#e0b030" : "#d04a3a";
    h += '<div class="fcard' + (item.alive ? " alive" : "") + '">';
    h += '<canvas width="480" height="260" data-sp="' + item.sp + '" data-mode="' + (item.alive ? "alive" : "bones") + '"></canvas>';
    h += "<h4>" + sp.name + (bookOf(item.sp).museum === 0 && !item.alive ? '<span class="new-tag">New for the museum!</span>' : "") + "</h4>";
    if (item.alive) {
      h += '<div class="muted">🟢 Alive and healthy!</div>';
      const trained = sp.raptor && state.chamber;
      h += '<button class="park" data-act="park" data-id="' + item.id + '">🎢 Sell ' + (trained ? "trained raptor " : "") + "to Dino Kingdom: " + money(parkPrice(item)) + "</button>";
      const full = packOf(item.sp) >= MAX_PACK;
      if (trained) h += '<button class="keep" data-act="keep" data-id="' + item.id + '"' + (full ? " disabled" : "") + '>🦖 Keep it in your crew (' + packOf(item.sp) + "/" + MAX_PACK + " " + sp.name + "s)" + (full ? " · full" : "") + "</button>";
      else if (sp.raptor) h += '<small class="muted">Print the Raptor Resonating Chamber to train raptors: they\'re worth more, and can join your crew!</small>';
    } else {
      h += '<div class="muted">🦴 Fossil · Condition ' + item.cond + '%</div><div class="cond"><div style="width:' + item.cond + "%;background:" + col + '"></div></div>';
      h += '<button class="museum" data-act="museum" data-id="' + item.id + '">🏛️ Sell to the museum: ' + money(museumPrice(item)) + "</button>";
      if (state.casts > 0 && item.cond < 100) h += '<button class="fix" data-act="fix" data-id="' + item.id + '">🩹 Fix with a bone cast (you have ' + state.casts + ")</button>";
      if (state.reviver) {
        const ok = item.cond >= REVIVE_MIN;
        h += '<button class="revive" data-act="revive" data-id="' + item.id + '"' + (ok && state.money >= REVIVE_COST ? "" : " disabled") + ">⚡ Revive it: " + money(REVIVE_COST) + "</button>";
        if (!ok) h += '<small class="muted">Too broken to revive (needs ' + REVIVE_MIN + '%). Fix it with bone casts from the 3D printer.</small>';
      } else {
        h += '<small class="muted">Buy the Reviver in the shop to bring it back to life. Dino Kingdom pays ' + PARK_TIMES + " times as much for live dinosaurs!</small>";
      }
    }
    h += "</div>";
  });
  h += "</div>";

  // The 3D printer
  h += '<h3 class="section">🖨️ 3D Printer</h3><div class="panel">';
  if (!state.printer) {
    h += '<p class="muted">You don\'t have a 3D printer yet. Buy one in the shop to print bone casts, toys and the Raptor Resonating Chamber!</p>';
  } else {
    if (state.printing) {
      const pr = PRINTS[state.printing.item];
      h += "<b>Printing: " + pr.name + '…</b><div class="progress"><div id="print-fill"></div></div>';
    } else {
      h += '<p class="muted">The printer is ready. What should it make?</p>';
    }
    Object.keys(PRINTS).forEach(key => {
      const pr = PRINTS[key];
      const done = pr.once && state.chamber;
      h += '<div class="print-row"><div class="info"><b>' + pr.name + "</b><br><small>" + pr.desc + "</small></div>";
      h += '<button class="buy" data-act="print" data-item="' + key + '"' + (done || state.printing || state.money < pr.cost ? " disabled" : "") + ">" + (done ? "✔ Printed" : "Print: " + money(pr.cost)) + "</button></div>";
    });
    h += '<p><b>You have:</b> ' + state.casts + " bone casts, " + state.toys + " dino toys" +
      (state.toys ? ' <button class="buy" data-act="toys">Sell toys to the gift shop: ' + money(state.toys * TOY_PRICE) + "</button>" : "") + "</p>";
  }
  h += "</div>";

  // The chamber and your raptor pack
  if (state.chamber) {
    h += '<h3 class="section">📯 Raptor Resonating Chamber</h3><div class="panel machine"><canvas id="chamber-pic" width="200" height="140"></canvas><div>';
    h += "<p>Blow into it and it makes a deep hoot that raptors listen to. Raptors you revive now come out trained!</p>";
    h += "<p><b>Your raptor crew</b> (up to " + MAX_PACK + " of each kind):</p><ul class=\"pack\">";
    Object.keys(SPECIES).filter(k => SPECIES[k].raptor).forEach(k => {
      const mine = state.pack.filter(r => r.sp === k);
      h += "<li><b>" + SPECIES[k].name + " " + mine.length + "/" + MAX_PACK + ":</b> " + (mine.length ? mine.map(r => r.name).join(", ") : '<span class="muted">none yet</span>') + "</li>";
    });
    h += "</ul>";
    h += '<button class="buy" data-act="blow">📯 Blow the chamber</button></div></div>';
  }
  $("lab").innerHTML = h;
  document.querySelectorAll("#lab canvas[data-sp]").forEach(cv => {
    const c = cv.getContext("2d");
    if (cv.dataset.mode === "alive") {
      c.fillStyle = "#7ab04a"; c.fillRect(0, 220, 480, 40);
    }
    drawCreature(c, SPECIES[cv.dataset.sp], 20, 16, 440, 220, cv.dataset.mode);
  });
  const cp = $("chamber-pic");
  if (cp) drawChamber(cp.getContext("2d"), 100, 75, 140);
}

const RAPTOR_NAMES = ["Blaze", "Echo", "Dart", "Flicker", "Rusty", "Shadow", "Pip", "Zara", "Comet", "Nova", "Ziggy", "Ember", "Scout", "Bolt", "Juno", "Talon", "Pepper", "Storm", "Kiwi", "Rex"];
// How many raptors of one kind are in your crew
const packOf = sp => state.pack.filter(r => r.sp === sp).length;

function labAction(act, el) {
  const id = +el.dataset.id;
  const item = state.lab.find(i => i.id === id);
  const sp = item && SPECIES[item.sp];
  if (act === "museum") {
    const price = museumPrice(item);
    state.money += price; bookOf(item.sp).museum++;
    state.lab = state.lab.filter(i => i !== item);
    sfx.cash(); toast("The museum paid " + money(price) + " for your " + sp.name + "!");
  }
  if (act === "fix") {
    state.casts--; item.cond = Math.min(100, item.cond + 30);
    sfx.print(); toast("Bone casts fitted! Your " + sp.name + " is now " + item.cond + "%.");
  }
  if (act === "park") {
    const price = parkPrice(item);
    state.money += price; bookOf(item.sp).park++;
    state.lab = state.lab.filter(i => i !== item);
    sfx.cash(); toast("Dino Kingdom paid " + money(price) + "! Your " + sp.name + " has a new home at the park.");
  }
  if (act === "keep") {
    if (packOf(item.sp) >= MAX_PACK) return;
    const used = state.pack.map(r => r.name);
    const name = RAPTOR_NAMES.find(n => !used.includes(n)) || RAPTOR_NAMES[state.pack.length % RAPTOR_NAMES.length] + " " + (state.pack.length + 1);
    state.pack.push({ id: item.id, sp: item.sp, name });
    state.lab = state.lab.filter(i => i !== item);
    rebuildWorkers(); renderCrewList();
    sfx.screech(); toast(name + " the " + sp.name + " joined your crew! Raptors dig really fast.");
  }
  if (act === "revive") return revive(item);
  if (act === "print") {
    const pr = PRINTS[el.dataset.item];
    if (state.money < pr.cost || state.printing) return;
    state.money -= pr.cost;
    state.printing = { item: el.dataset.item, t: 0 };
    sfx.print();
  }
  if (act === "toys") {
    const price = state.toys * TOY_PRICE;
    state.money += price; state.toys = 0;
    sfx.cash(); toast("The gift shop bought your toys for " + money(price) + "!");
  }
  if (act === "blow") {
    sfx.chamber();
    if (state.pack.length) { setTimeout(sfx.screech, 1300); toast("Your raptors answer from the dig site!"); }
    else toast("HOOOOO… No raptors to hear it yet.");
    return;
  }
  updateTabs();
  save();
  renderLab();
}

function revive(item) {
  if (state.money < REVIVE_COST) return;
  state.money -= REVIVE_COST;
  const sp = SPECIES[item.sp];
  const bubbles = [];
  for (let i = 0; i < 30; i++) bubbles.push({ x: 140 + Math.random() * 200, y: Math.random() * 260, s: 2 + Math.random() * 5, v: 30 + Math.random() * 60 });
  showModal({
    title: "Reviving your " + sp.name + "…",
    text: "The Reviver hums and glows. Bubbles everywhere!",
    wait: 4,
    anim: (c, t, dt) => {
      c.fillStyle = "#14202a"; c.fillRect(0, 0, 480, 260);
      // The glass pod
      const g = c.createLinearGradient(0, 0, 0, 260);
      g.addColorStop(0, "#2a8a6a"); g.addColorStop(1, "#4ae0a0");
      c.fillStyle = g; c.globalAlpha = 0.5 + 0.1 * Math.sin(t * 8);
      c.fillRect(60, 20, 360, 220);
      c.globalAlpha = 1;
      const p = Math.min(1, t / 3.5);
      c.globalAlpha = 1 - p; drawCreature(c, sp, 70, 30, 340, 200, "bones");
      c.globalAlpha = p; drawCreature(c, sp, 70, 30, 340, 200, "alive");
      c.globalAlpha = 1;
      c.fillStyle = "#c0ffe8aa";
      bubbles.forEach(b => {
        b.y -= b.v * dt; if (b.y < 20) b.y = 240;
        c.beginPath(); c.arc(b.x, b.y, b.s, 0, 7); c.fill();
      });
      c.strokeStyle = "#a0c0d0"; c.lineWidth = 6; c.strokeRect(60, 20, 360, 220);
      c.fillStyle = "#5a6a78"; c.fillRect(40, 0, 400, 22); c.fillRect(40, 238, 400, 22);
      if (Math.random() < dt * 4) { c.strokeStyle = "#e0f0ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(80 + Math.random() * 320, 22); c.lineTo(200 + Math.random() * 80, 120); c.stroke(); }
    },
    onReady: () => {
      $("modal-title").textContent = "It's alive! 🦖";
      $("modal-text").textContent = "Your " + sp.name + " opens its eyes and looks around." + (sp.raptor && state.chamber ? " It hears the chamber and comes to you: it's trained!" : "");
      sp.plan === "raptor" || sp.plan === "ptero" ? sfx.screech() : sfx.roar();
    },
    buttons: [{ label: "Awesome!", fn: () => {
      item.alive = true; bookOf(item.sp).revived++;
      save(); renderLab();
    } }],
  });
}

// ================= The shop =================

function itemRow(name, desc, label, enabled, act, owned) {
  return '<div class="item"><div class="info"><b>' + name + "</b><small>" + desc + '</small></div><button class="buy' + (owned ? " owned" : "") + '" data-act="' + act + '"' + (enabled ? "" : " disabled") + ">" + label + "</button></div>";
}

function renderShop() {
  const m = state.money;
  let h = '<h2 class="section">🛒 Shop</h2><p class="muted">The museum and Dino Kingdom pay you, and you spend it here on your crew, your gear and your camp.</p><div class="shop-cols">';

  h += '<div class="panel"><h3 class="section">👷 Your crew</h3>';
  CREW.forEach(c => {
    const t = state.team.find(t => t.id === c.id);
    if (!t) h += itemRow(c.name + " · " + c.job, "Digs with a safe brush, all by themselves, and knows where the bones are.", "Hire: " + money(c.cost), m >= c.cost, "hire:" + c.id);
    else {
      const cost = 200 * t.lvl;
      h += itemRow(c.name + ' <span class="stars">' + "★".repeat(t.lvl) + "☆".repeat(MAX_LEVEL - t.lvl) + "</span>", t.lvl < MAX_LEVEL ? "Train " + c.name + " to dig faster." : c.name + " is a digging master!",
        t.lvl < MAX_LEVEL ? "Train: " + money(cost) : "★ Max", t.lvl < MAX_LEVEL && m >= cost, "train:" + c.id, t.lvl >= MAX_LEVEL);
    }
  });
  h += "</div>";

  h += '<div class="panel"><h3 class="section">⛏️ Digging gear</h3>';
  const np = PICKS[state.pick + 1];
  h += np ? itemRow(np.name, "Hits harder" + (np.r ? ", digs a wider area" : "") + " and cracks fewer bones. (You have: " + PICKS[state.pick].name + ")", "Buy: " + money(np.cost), m >= np.cost, "pick")
          : itemRow(PICKS[state.pick].name, "The best digging tool there is!", "✔ Owned", false, "", true);
  const nb = BRUSHES[state.brush + 1];
  h += nb ? itemRow(nb.name, "Safe digging, but faster" + (nb.r ? " and wider" : "") + ". (You have: " + BRUSHES[state.brush].name + ")", "Buy: " + money(nb.cost), m >= nb.cost, "brush")
          : itemRow(BRUSHES[state.brush].name, "The best brush there is!", "✔ Owned", false, "", true);
  if (state.radar === 0) h += itemRow("Ground Radar", "See the bones glowing through the rock! 3 scans a day.", "Buy: " + money(600), m >= 600, "radar");
  else if (state.radar === 1) h += itemRow("Super Radar", "6 scans a day, and each one lasts longer.", "Buy: " + money(2000), m >= 2000, "radar");
  else h += itemRow("Super Radar", "6 scans a day.", "✔ Owned", false, "", true);
  h += itemRow("Dynamite x3", "Blasts a big hole in seconds. Bones in the blast may crack!", "Buy: " + money(150), m >= 150, "dynamite");
  h += "</div>";

  h += '<div class="panel"><h3 class="section">⛺ Camp &amp; lab</h3>';
  h += itemRow("Camp Cook", "Yummy food: +40 energy every day.", state.cook ? "✔ Owned" : "Buy: " + money(400), !state.cook && m >= 400, "cook", state.cook);
  h += itemRow("Big Comfy Tent", "Sleep better: +60 energy every day.", state.tent ? "✔ Owned" : "Buy: " + money(1000), !state.tent && m >= 1000, "tent", state.tent);
  h += itemRow("Floodlights", "Your crew can keep digging for longer every day.", state.lights ? "✔ Owned" : "Buy: " + money(1500), !state.lights && m >= 1500, "lights", state.lights);
  h += itemRow("3D Printer", "Print bone casts to fix fossils, toys for the gift shop, and the Raptor Resonating Chamber.", state.printer ? "✔ Owned" : "Buy: " + money(1500), !state.printer && m >= 1500, "printer", state.printer);
  h += itemRow("⚡ The Reviver", "Bring fossils back to life! Dino Kingdom park pays 3 times as much for a live dinosaur.", state.reviver ? "✔ Owned" : "Buy: " + money(3000), !state.reviver && m >= 3000, "reviver", state.reviver);
  h += "</div></div>";
  $("shop").innerHTML = h;
}

function shopAction(act) {
  const [what, who] = act.split(":");
  const pay = n => { if (state.money < n) return false; state.money -= n; sfx.cash(); return true; };
  if (what === "hire") {
    const c = CREW.find(c => c.id === who);
    if (pay(c.cost)) { state.team.push({ id: who, lvl: 1 }); toast(c.name + " joined your crew!"); rebuildWorkers(); }
  }
  if (what === "train") {
    const t = state.team.find(t => t.id === who);
    if (t.lvl < MAX_LEVEL && pay(200 * t.lvl)) t.lvl++;
  }
  if (what === "pick" && PICKS[state.pick + 1] && pay(PICKS[state.pick + 1].cost)) state.pick++;
  if (what === "brush" && BRUSHES[state.brush + 1] && pay(BRUSHES[state.brush + 1].cost)) state.brush++;
  if (what === "radar") {
    const cost = state.radar === 0 ? 600 : 2000;
    if (state.radar < 2 && pay(cost)) { state.radar++; state.radarLeft = radarMax(); }
  }
  if (what === "dynamite" && pay(150)) state.dynamite += 3;
  if (what === "cook" && !state.cook && pay(400)) { state.cook = true; state.energy += 40; }
  if (what === "tent" && !state.tent && pay(1000)) { state.tent = true; state.energy += 60; }
  if (what === "lights" && !state.lights && pay(1500)) { state.lights = true; state.daylight += 60; }
  if (what === "printer" && !state.printer && pay(1500)) { state.printer = true; toast("Your 3D printer is set up in the lab!"); }
  if (what === "reviver" && !state.reviver && pay(3000)) { state.reviver = true; toast("The Reviver is in the lab. Time to bring back some dinosaurs!"); }
  renderCrewList();
  save();
  renderShop();
}

// ================= Map =================

function renderMap() {
  let h = '<h2 class="section">🗺️ Dig Sites</h2><p class="muted">Buy a truck permit to dig somewhere new. Each place has different dinosaurs, and harder rock!</p>';
  Object.keys(SITES).forEach(id => {
    const st = SITES[id];
    const own = state.owned[id];
    const names = st.species.map(s => bookOf(s).found ? SPECIES[s].name : "???").join(", ");
    h += '<div class="site' + (state.site === id ? " here" : "") + '"><div class="swatch" style="background:linear-gradient(' + st.top + " 0 10%," + st.layers.join(",") + ')"></div>';
    h += '<div class="info"><h4>' + st.name + "</h4><div>" + st.blurb + '</div><small class="muted">Dinosaurs: ' + names + " · Rock: " + "🪨".repeat(Math.round(st.hard * 2 - 1)) + "</small></div>";
    h += '<div class="go">';
    if (state.site === id) h += '<button class="buy owned" disabled>📍 You\'re here</button>';
    else if (own) h += '<button class="buy" data-site="' + id + '">🚚 Go here</button>';
    else h += '<button class="buy" data-site="' + id + '"' + (state.money >= st.cost ? "" : " disabled") + ">Truck permit: " + money(st.cost) + "</button>";
    h += "</div></div>";
  });
  $("map").innerHTML = h;
}

function travel(id) {
  const st = SITES[id];
  if (!state.owned[id]) {
    if (state.money < st.cost) return;
    state.money -= st.cost; state.owned[id] = true; sfx.cash();
  }
  state.site = id;
  if (!state.digs[id]) state.digs[id] = newDigData(id);
  show("dig");
  worldEnter();
  me.x = zoneX(id); me.z = 13;
  save();
  toast("Welcome to " + st.name + "!");
}

// ================= Fossil book =================

function renderBook() {
  const all = Object.keys(SPECIES);
  const found = all.filter(s => bookOf(s).found).length;
  let h = '<button id="close-book">📕 Put the book away</button><h2 class="section">📖 Fossil Book</h2><p class="muted">You\'ve found ' + found + " of " + all.length + " kinds of dinosaur.</p>";
  Object.keys(SITES).forEach(id => {
    h += '<h3 class="section">' + SITES[id].name + '</h3><div class="cards">';
    SITES[id].species.forEach(s => {
      const b = bookOf(s), sp = SPECIES[s];
      h += '<div class="book-card"><canvas width="300" height="160" data-book="' + s + '"></canvas>';
      if (b.found) {
        h += "<h4>" + sp.name + " " + RARITY[rarityOf(sp)].badge + "</h4><p>" + sp.fact + "</p><p class=\"muted\">Found " + b.found + " · Museum " + b.museum + " · Revived " + b.revived + "</p>";
      } else {
        h += "<h4>??? " + RARITY[rarityOf(sp)].badge + "</h4><p class=\"muted\">" + (RARITY[rarityOf(sp)].label ? RARITY[rarityOf(sp)].label + "! " : "") + "Not found yet.</p>";
      }
      h += "</div>";
    });
    h += "</div>";
  });
  $("book").innerHTML = h;
  document.querySelectorAll("#book canvas[data-book]").forEach(cv => {
    const s = cv.dataset.book, b = bookOf(s), c = cv.getContext("2d");
    if (b.found && !b.revived) { c.fillStyle = "#3b2418"; c.fillRect(0, 0, 300, 160); }
    drawCreature(c, SPECIES[s], 10, 10, 280, 140, b.revived ? "alive" : b.found ? "bones" : "shadow");
  });
}

// ================= Screens =================

function show(name) {
  screen = name;
  document.querySelectorAll(".screen").forEach(s => s.hidden = s.id !== "screen-" + name);
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.screen === name));
  paused = name !== "dig" || !$("modal").hidden;
  if (name === "lab") renderLab();
  if (name === "shop") renderShop();
  if (name === "map") renderMap();
  if (name === "book") renderBook();
  if (name === "dig") { renderCrewList(); worldResize(); }
  updateHud();
}

// Going to the Fossil Book: your explorer takes it out of their pocket and opens it
function goTo(name) {
  if (bookA || !state || name === screen) return;
  if (name === "book") {
    show("dig");
    bookAnim(true, () => { show("book"); hideBookFade(); });
  } else if (screen === "book") {
    show("dig");
    bookAnim(false, () => show(name));
  } else show(name);
}

document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => goTo(b.dataset.screen));
$("lab").addEventListener("click", e => { const b = e.target.closest("button[data-act]"); if (b && !b.disabled) labAction(b.dataset.act, b); });
$("shop").addEventListener("click", e => { const b = e.target.closest("button[data-act]"); if (b && !b.disabled && b.dataset.act) shopAction(b.dataset.act); });
$("map").addEventListener("click", e => { const b = e.target.closest("button[data-site]"); if (b && !b.disabled) travel(b.dataset.site); });
$("book").addEventListener("click", e => { if (e.target.closest("#close-book")) goTo("dig"); });

function setTool(t) {
  tool = t;
  document.querySelectorAll(".tool").forEach(b => b.classList.toggle("active", b.dataset.tool === t));
}
document.querySelectorAll(".tool").forEach(b => b.onclick = () => setTool(b.dataset.tool));
$("radar-btn").onclick = () => useRadar();
$("chamber-btn").onclick = () => callRaptors();
$("end-day").onclick = () => { if (!paused) endDay(); };
$("give-up").onclick = () => {
  showModal({
    title: "Dig somewhere else?",
    text: "Your crew will fill in this pit and bury a new mystery fossil to find. You'll lose the bones you've uncovered here.",
    draw: c => { c.fillStyle = site().layers[2]; c.fillRect(0, 0, 480, 260); c.fillStyle = "#f3e6c4"; c.font = "bold 90px sans-serif"; c.textAlign = "center"; c.fillText("?", 240, 165); },
    buttons: [
      { label: "Yes, new dig", fn: () => { worldNewDig(); save(); } },
      { label: "Keep digging here", second: true },
    ],
  });
};

document.addEventListener("keydown", e => {
  if (paused || screen !== "dig") return;
  if (e.code === "Digit1") setTool("pick");
  if (e.code === "Digit2") setTool("brush");
  if (e.code === "Digit3") setTool("dynamite");
  if (e.code === "KeyR") useRadar();
  if (e.code === "KeyC") callRaptors();
  if (e.code === "KeyB") goTo("book");
});

// ================= Main loop =================

let last = performance.now();
let saveCool = 10;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt);
  requestAnimationFrame(frame);
}

function tick(dt) {
  if (!state) return;

  // The modal can have its own animation (the Reviver)
  if (modalAnim && !$("modal").hidden) {
    modalT += dt;
    modalAnim(mctx, modalT, dt);
    if (modalReady && modalT >= modalReady.at) {
      $("modal-buttons").style.visibility = "visible";
      const fn = modalReady.fn; modalReady = null;
      if (fn) fn();
    }
  }

  // The 3D printer keeps working wherever you are
  if (state.printing) {
    const pr = PRINTS[state.printing.item];
    state.printing.t += dt;
    const fill = $("print-fill");
    if (fill) fill.style.width = Math.min(100, 100 * state.printing.t / pr.time) + "%";
    if (state.printing.t >= pr.time) {
      const key = state.printing.item;
      state.printing = null;
      if (key === "chamber") state.chamber = true;
      if (key === "cast") state.casts++;
      if (key === "toy") state.toys++;
      sfx.found();
      toast("🖨️ The 3D printer finished your " + pr.name + "!");
      save();
      if (screen === "lab") renderLab();
    }
  }

  const active = !paused && screen === "dig";
  if (active) {
    state.daylight -= dt;
    brushSoundCool -= dt;
    radarT = Math.max(0, radarT - dt);
    roarBoost = Math.max(0, roarBoost - dt);
    chamberCool = Math.max(0, chamberCool - dt);
  }
  shake = Math.max(0, shake - dt);
  if (screen === "dig") worldUpdate(dt, active);
  if (active && state.daylight <= 0) { state.daylight = 0; endDay(); }

  hudCool -= dt;
  if (hudCool <= 0) { updateHud(); hudCool = 0.1; }
  saveCool -= dt;
  if (saveCool <= 0) { save(); saveCool = 10; }
}

// ================= Starting up =================

function start(s) {
  state = s;
  if (!state.digs[state.site]) state.digs[state.site] = newDigData(state.site);
  $("title").hidden = true;
  rebuildWorkers();
  updateTabs();
  show("dig");
  worldEnter();
  me.x = zoneX(state.site); me.z = 13;
  crew.forEach(w => { w.x = me.x + lerp(-6, 6, Math.random()); w.z = 12; });
  save();
}

function drawTitle() {
  const c = $("title-canvas").getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, 240);
  g.addColorStop(0, "#a85a2e"); g.addColorStop(1, "#5a2e18");
  c.fillStyle = g; c.fillRect(0, 0, 520, 240);
  c.fillStyle = "#9bb04a"; c.fillRect(0, 0, 520, 8);
  drawCreature(c, SPECIES.trex, 10, 30, 320, 190, "bones");
  drawCreature(c, SPECIES.velociraptor, 330, 110, 180, 110, "alive");
  drawChamber(c, 440, 60, 70);
}

const saved = loadSave();
if (saved) $("continue-btn").hidden = false;
$("continue-btn").onclick = () => { getAudio(); start(saved); };
$("new-btn").onclick = () => { getAudio(); start(freshState()); };
drawTitle();
requestAnimationFrame(frame);

$("bone-map").addEventListener("click", () => $("bone-map").classList.toggle("small"));
