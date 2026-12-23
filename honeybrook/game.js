// Honeybrook Farm: the game itself.

const canvas = document.getElementById("view"), screenCtx = canvas.getContext("2d");
// We draw on a tiny canvas first, then blow it up so you can see the chunky pixels
const small = document.createElement("canvas"), ctx = small.getContext("2d");
const el = id => document.getElementById(id);
const SAVE_KEY = "honeybrook-v1";
const W = 106, H = 56;                 // size of the valley in squares
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
const key = (x, y) => x + "," + y;
const safe = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

const sfx = {
  dig: () => playNoise(0, 0.12, 500, 200, 0.25), water: () => playNoise(0, 0.3, 2400, 1200, 0.12), chop: () => playNoise(0, 0.1, 900, 200, 0.35), clink: () => playTone(0, 0.09, 1400, 900, 0.1),
  pop: () => playTone(0, 0.1, 500, 900, 0.12), coin: () => { playTone(0, 0.08, 900, 900, 0.1); playTone(0.08, 0.14, 1300, 1300, 0.1); }, no: () => playTone(0, 0.15, 220, 160, 0.12), splash: () => playNoise(0, 0.3, 1500, 300, 0.25), step: () => playNoise(0, 0.04, 400, 200, 0.03),
};

// ================= The map =================
// g grass, p path, k cobbles, w water, d wooden deck, c cliff
const map = [];
function buildMap() {
  for (let y = 0; y < H; y++) { map[y] = []; for (let x = 0; x < W; x++) map[y][x] = y < 3 ? "c" : "g"; }
  const fill = (x0, y0, x1, y1, k) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (k !== "p" || map[y][x] === "g") map[y][x] = k; };
  // The river runs through the middle of the lane, and the lake is south of your farm
  for (let y = 3; y < H; y++) { const c = 52 + Math.round(Math.sin(y * 0.25) * 1.5); fill(c - 1, y, c + 1, y, "w"); }
  for (let y = 36; y < 52; y++) for (let x = 4; x < 30; x++) if (Math.hypot((x - 17) / 10, (y - 45) / 5.4) < 1) map[y][x] = "w";
  for (const [y0, y1] of [[16, 17], [44, 45]]) for (let y = y0; y <= y1; y++) for (let x = 46; x < 60; x++) if (map[y][x] === "w") map[y][x] = "d";
  for (let y = 38; y <= 44; y++) for (let x = 17; x <= 18; x++) if (map[y][x] === "w") map[y][x] = "d";
  fill(78, 19, 90, 27, "k");
  fill(10, 8, 10, 16, "p"); fill(10, 16, 82, 17, "p"); fill(81, 13, 82, 18, "p"); fill(74, 13, 101, 13, "p");
  [74, 88, 100].forEach(x => fill(x, 12, x, 13, "p")); fill(95, 3, 96, 13, "p");
  fill(80, 28, 81, 45, "p"); fill(74, 33, 95, 33, "p"); [74, 84, 95].forEach(x => fill(x, 32, x, 33, "p"));
  fill(33, 17, 33, 44, "p"); fill(29, 39, 33, 40, "p"); fill(33, 44, 80, 45, "p"); fill(24, 8, 24, 16, "p");
  // The village has proper stone streets
  for (let y = 12; y < 37; y++) for (let x = 68; x < W; x++) if (map[y][x] === "p") map[y][x] = "k";
}
const CAVE = { x: 95, y: 3 }, CRATE = { x: 13, y: 8 }, BOARD = { x: 79, y: 19 }, STALL = { x: 88, y: 25 }, BALLOON = { x: 41, y: 12 }, MAILBOX = { x: 8, y: 8 };
const TREE = { x: 84, y: 22 };
const LAMPS = [[78, 27], [90, 27], [78, 20], [90, 20], [72, 14], [79, 14], [86, 14], [94, 14], [102, 14], [72, 34], [78, 34], [88, 34], [98, 34], [32, 18], [12, 9], [34, 41], [38, 18], [47, 15], [57, 18], [66, 15]];
// The valley is split into places. Walk off the edge of one and you arrive in the next.
const ZONES = {
  farm: { name: "@ Farm", x: 0, y: 0, w: 36, h: 35 }, lane: { name: "Honeybrook Lane", x: 36, y: 0, w: 32, h: 35 }, village: { name: "Honeybrook Village", x: 68, y: 0, w: 38, h: 37 },
  lake: { name: "Whisker Lake", x: 0, y: 35, w: 36, h: 21 }, river: { name: "Riverside Walk", x: 36, y: 35, w: 32, h: 21 }, woods: { name: "Bramble Woods", x: 68, y: 37, w: 38, h: 19 },
};
const zoneAt = (x, y) => Object.keys(ZONES).find(k => { const z = ZONES[k]; return x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h; }) || "farm";
const onBorder = (x, y) => [35, 36, 67, 68].includes(x) || (x < 68 ? y === 34 || y === 35 : y === 36 || y === 37);
let zone = "farm";
// Wooden signposts that tell you which way to go
const SIGNS = [[34, 15, "➡ Honeybrook Lane, then the village · ⬇ Whisker Lake"], [38, 15, "⬅ Your farm · ➡ Over the bridge to Honeybrook Village"], [65, 18, "➡ Honeybrook Village"], [70, 15, "⬅ The lane and your farm · ➡ Village square"], [82, 34, "⬇ Bramble Woods"], [34, 33, "⬇ Whisker Lake"], [34, 42, "⬆ Your farm · ➡ Riverside Walk"], [82, 39, "⬆ Honeybrook Village · ⬅ Riverside Walk"]];
// Bushes, barrels and flower beds that make the village cosy
const DECO = [];
for (const [x, y, k] of [[26, 39, "barrel"], [34, 38, "bush"], [7, 8, "bush"], [12, 7, "bed"], [43, 14, "crates"], [60, 14, "bush"], [40, 19, "bush"], [63, 19, "bench"], [45, 14, "barrel"], [72, 12, "bed"], [76, 12, "bed"], [86, 12, "bed"], [90, 12, "bed"], [98, 12, "bed"], [102, 12, "bed"], [72, 32, "bed"], [76, 32, "bed"], [93, 32, "bed"], [97, 32, "bed"], [78, 11, "bush"], [79, 11, "bush"], [80, 11, "bush"], [81, 11, "bush"], [82, 11, "bush"], [83, 11, "bush"], [84, 11, "bush"], [92, 11, "bush"], [93, 11, "bush"], [79, 22, "bed"], [89, 22, "bed"], [88, 19, "bench"], [83, 27, "bench"], [72, 18, "bed"], [76, 18, "bed"], [71, 22, "tree"], [71, 26, "tree"], [75, 22, "tree"], [75, 26, "tree"], [94, 19, "tree"], [94, 24, "tree"], [98, 19, "tree"], [98, 24, "tree"], [102, 19, "tree"], [102, 24, "tree"]]) DECO.push([x, y, k]);
// The village is kept neat: no wild trees, weeds or rocks grow here
const inTown = (x, y) => x >= 68 && y < 37;
const inFarm = (x, y) => x >= 3 && x <= 32 && y >= 9 && y <= 33;
const doorOf = b => ({ x: b.x + Math.floor(b.w / 2), y: b.y + b.h });
const fixed = {};                     // things that never move: buildings, lamps, trees at the edge
function buildFixed() {
  Object.keys(fixed).forEach(k => delete fixed[k]);
  for (const [id, b] of Object.entries(BUILDINGS)) if (!b.mine || S.barn) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) fixed[key(x, y)] = id;
  for (let x = 82; x <= 86; x++) for (let y = 21; y <= 22; y++) fixed[key(x, y)] = "tree";
  SIGNS.forEach(([x, y]) => fixed[key(x, y)] = "sign");
  [CRATE, BOARD, STALL, MAILBOX].forEach(o => fixed[key(o.x, o.y)] = "thing"); [0, 1, 2].forEach(i => fixed[key(BALLOON.x + i, BALLOON.y)] = "thing");
  LAMPS.forEach(([x, y]) => fixed[key(x, y)] = "lamp");
  DECO.forEach(([x, y]) => { if (!fixed[key(x, y)]) fixed[key(x, y)] = "deco"; });
  for (let y = 3; y < H; y++) for (let x = 0; x < W; x++) if ((x < 2 || x > W - 3 || y > H - 3 || onBorder(x, y)) && map[y][x] === "g") fixed[key(x, y)] = "edge";
}

// ================= Saving =================
let S = null;      // everything about your farm that gets saved
function freshSave(o) {
  return Object.assign({
    name: "Farmer", farm: "Honeybrook", look: { hair: "#6a3a1a", style: "short", top: "#3a86c8", skin: "#f0c090", hat: true }, pet: "dog", petName: "Biscuit",
    day: 1, season: 0, year: 1, time: 360, coins: 200, energy: 100, max: 100, x: 10.5, y: 10, inv: [{ id: "radish_seed", n: 10 }, { id: "tulip_seed", n: 5 }, { id: "bun", n: 2 }],
    tools: { hoe: 0, can: 0, axe: 0, pick: 0, rod: 0 }, soil: {}, objs: {}, crate: [], hearts: {}, talked: {}, gifted: {}, animals: [], barn: false, house: 0, water: 20,
    stats: { flowers: 0, fish: {}, planted: 0, winter: 0, shipped: 0 }, queens: [], deepest: 0, rain: false, request: null, showDone: false, petted: false, tips: {}, music: true, finale: false, room: { wall: "#e9c58c", rug: "#c8483c" },
  }, o);
}
const store = () => { if (S) try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage is full or switched off */ } };
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s ? Object.assign(freshSave(), s) : null; } catch (e) { return null; } }

function scatter(from = 2, to = W - 2) {
  const R = seeded(Math.floor(Math.random() * 1e6) + 1);
  for (let y = 4; y < H - 2; y++) for (let x = from; x < to; x++) {
    if (!canPlace(x, y) || nearImportant(x, y) || inTown(x, y)) continue;
    const r = R(), wood = x > 67 && y > 37, farm = inFarm(x, y);
    let o = null;
    if (wood) { if (r < 0.2) o = { k: "tree", v: R() < 0.7 ? 1 : 0, hp: 5 }; else if (r < 0.25) o = { k: "weed" }; }
    else if (farm) {
      // Nobody has looked after this farm for years! It gets wilder the further you go from the house
      const wild = noise(x / 5, y / 5), far = Math.min(1, Math.hypot(x - 10, y - 9) / 16), q = r / (0.62 + far * 0.38);
      if (q < 0.06 + wild * 0.07) o = { k: "tree", v: R() < 0.35 ? 1 : 0, hp: 5 }; else if (q < 0.21) o = { k: "rock", hp: 2 }; else if (q < 0.29) o = { k: "log" };
      else if (q < 0.31 && far > 0.4) o = { k: "stump", hp: 6 }; else if (q < 0.33 && far > 0.4) o = { k: "boulder", hp: 6 }; else if (q < 0.5 + wild * 0.4) o = { k: "weed" };
    }
    else if (r < 0.05) o = { k: "tree", v: R() < 0.5 ? 1 : 0, hp: 5 }; else if (r < 0.065) o = { k: "weed" };
    if (o) S.objs[key(x, y)] = o;
  }
}
// Keep doors, bridges and the start of the farm clear
function nearImportant(x, y) {
  // On your farm the mess grows right up to the path
  if (inFarm(x, y)) return x > 5 && x < 16 && y < 13 || DIRS.some(d => { const f = fixed[key(x + d[0], y + d[1])]; return f && f !== "edge"; });
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ("pkd".includes((map[y + j] || [])[x + i] || "c") || fixed[key(x + i, y + j)] && fixed[key(x + i, y + j)] !== "edge") return true;
  if (Object.values(PEOPLE).some(P => P.plan.some(p => Math.abs(p[1] - x) < 2 && Math.abs(p[2] - y) < 2))) return true;
  return x > 5 && x < 17 && y < 15;
}
const canPlace = (x, y) => y > 2 && y < H && x >= 0 && x < W && map[y][x] === "g" && !fixed[key(x, y)] && !S.objs[key(x, y)] && !S.soil[key(x, y)];

// ================= Bag =================
const count = id => id === "anyveg" ? sumOf(i => ITEMS[i].crop && ITEMS[i].food) : id === "anyfish" ? sumOf(i => ITEMS[i].fish) : sumOf(i => i === id);
const sumOf = f => S.inv.reduce((a, s) => a + (f(s.id) ? s.n : 0), 0);
function give(id, n = 1, quiet) {
  const s = S.inv.find(s => s.id === id); if (s) s.n += n; else S.inv.push({ id, n });
  if (!quiet) toast(ITEMS[id].icon + " +" + n + " " + ITEMS[id].name);
  drawBar();
}
function take(id, n = 1) {
  const ok = id === "anyveg" ? i => ITEMS[i].crop && ITEMS[i].food : id === "anyfish" ? i => ITEMS[i].fish : i => i === id;
  if (count(id) < n) return false;
  S.inv.filter(s => ok(s.id)).sort((a, b) => ITEMS[a.id].sell - ITEMS[b.id].sell).forEach(s => { const k = Math.min(n, s.n); s.n -= k; n -= k; });
  S.inv = S.inv.filter(s => s.n > 0);
  drawBar();
  return true;
}
let sel = 0;       // which slot you are holding: 0-4 are tools, then the first things in your bag
const SLOTS = 12;
const held = () => sel < 5 ? { tool: TOOLS[sel].id } : S.inv[sel - 5] ? { item: S.inv[sel - 5].id } : {};
function choose(i) { sel = (i + SLOTS) % SLOTS; fishing = null; drawBar(); const h = held(); el("bar").title = h.tool ? TOOLS[sel].name : h.item ? ITEMS[h.item].name : ""; }
function drawBar() {
  if (!S) return;
  let h = "";
  for (let i = 0; i < SLOTS; i++) {
    const s = S.inv[i - 5], tool = i < 5, name = tool ? TOOLS[i].name : s ? ITEMS[s.id].name : "Empty";
    h += '<button class="slot' + (tool ? " tool" : "") + (i === sel ? " on" : "") + '" data-slot="' + i + '" title="' + name + '" tabindex="-1"><em>' + (i < 9 ? i + 1 : "") + "</em>" + (tool ? ico(TOOLS[i].icon) : s ? ico(ITEMS[s.id].icon) : "") + "<small>" + (i === 1 ? S.water : s ? s.n : "") + "</small></button>";
  }
  el("bar").innerHTML = h;
}

// ================= Messages and panels =================
function toast(html) { const d = document.createElement("div"); d.innerHTML = pix(html); el("toast").append(d); while (el("toast").children.length > 4) el("toast").firstChild.remove(); setTimeout(() => d.remove(), 3200); }
function tip(id, html) { if (!S.tips[id]) { S.tips[id] = 1; toast("💡 " + html); } }
let panelOpen = false, onClose = null, acts = {};
function panel(html, after, low) { el("panel").classList.toggle("low", !!low); panelOpen = true; onClose = after || null; Object.keys(keys).forEach(k => keys[k] = false); el("panel").innerHTML = '<div class="card">' + pix(html) + "</div>"; el("panel").hidden = false; }
function closePanel() { if (!panelOpen) return; panelOpen = false; el("panel").hidden = true; const f = onClose; onClose = null; acts = {}; if (f) f(); }
// A button that runs some code when it's pressed
let actN = 0;
function btn(text, fn, cls = "", off) { const id = "a" + actN++; acts[id] = fn; return '<button class="b ' + cls + '" data-act="' + id + '"' + (off ? " disabled" : "") + ">" + text + "</button>"; }
const row = (icon, name, small, right) => '<div class="row"><span class="i">' + ico(icon) + '</span><span class="t">' + name + "<small>" + (small || "") + "</small></span>" + right + "</div>";
const closeBtn = (t = "Close") => "<div>" + btn(t, closePanel, "alt") + "</div>";
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]"); if (a && acts[a.dataset.act]) { sfx.pop(); acts[a.dataset.act](); return; }
  const s = e.target.closest("[data-slot]"); if (s && S) choose(+s.dataset.slot);
});

const shown = {};
function setHtml(id, html) { if (shown[id] !== html) { shown[id] = html; el(id).innerHTML = pix(html); } }
function hud() {
  const m = Math.floor(S.time / 10) * 10, hr = Math.floor(m / 60) % 24;
  setHtml("clock", "<b>" + ((hr + 11) % 12 + 1) + ":" + String(m % 60).padStart(2, "0") + (hr < 12 ? " am" : " pm") + "</b><br>" + SEASON_ICON[S.season] + " " + SEASONS[S.season] + " day " + S.day + (S.rain ? S.season === 3 ? " 🌨️" : " 🌧️" : "") + "<br>🪙 " + S.coins.toLocaleString());
  el("energy").firstChild.style.height = Math.max(0, S.energy / S.max * 162) + "px"; el("energy").firstChild.style.background = S.energy < 25 ? "#f07040" : "#8fd14f"; if (!el("energy").lastChild.innerHTML) el("energy").lastChild.innerHTML = pix("⚡");
  const q = QUEENS.filter(q => !S.queens.includes(q.id)), r = q.find(ready);
  setHtml("goal", place === "cave" ? "<b>💎 Glowstone Cave</b><br>Floor " + cave.floor + ". Break rocks to find the ladder down." :
    r ? "<b>" + r.icon + " " + r.title + " is ready!</b><br>Go to the Great Hive Tree in the village." : q.length ? "<b>" + q[0].icon + " " + q[0].title + "</b><br>" + q[0].want + " (" + Math.min(q[0].need, q[0].have(S)) + "/" + q[0].need + ")" : "<b>👑 All six queens are home!</b><br>The valley is humming.");
}
const ready = q => !S.queens.includes(q.id) && q.have(S) >= q.need;
function checkQueens() { QUEENS.forEach(q => { if (ready(q) && !S.tips["q" + q.id]) { S.tips["q" + q.id] = 1; playJingle(); toast(q.icon + " <b>" + q.title + " is listening!</b> Visit the Great Hive Tree in the village."); } }); }
function spend(n) { S.energy = Math.max(0, S.energy - n); if (S.energy < 20) tip("tired" + S.day + S.season, "You're getting tired. Eat something, or go home to bed."); }
function coins(n) { S.coins += n; }

// ================= Is this square blocked? =================
let place = "valley", cave = null;
function solid(x, y) {
  if (place === "cave") return x < 1 || y < 1 || x >= cave.w - 1 || y >= cave.h - 1 || (cave.objs[key(x, y)] && cave.objs[key(x, y)].k === "rock");
  if (place === "home") return homeSolid(x, y);
  if (x < 0 || y < 0 || x >= W || y >= H) return true;
  if (x === CAVE.x && y === CAVE.y) return false;
  if ("cw".includes(map[y][x]) || fixed[key(x, y)]) return true;
  const o = S.objs[key(x, y)];
  return !!o && !["sprinkler", "weed", "forage"].includes(o.k);
}
const me = { x: 10.5, y: 10, dir: 0, walk: 0, act: 0 };
function blocked(x, y) { const r = 0.27; for (const [a, b] of [[-r, -r], [r, -r], [-r, 0.12], [r, 0.12]]) if (solid(Math.floor(x + a), Math.floor(y + b))) return true; return false; }
function moveThing(o, dx, dy) { if (!blocked(o.x + dx, o.y)) o.x += dx; if (!blocked(o.x, o.y + dy)) o.y += dy; }
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const front = () => { const d = DIRS[me.dir]; return { x: Math.floor(me.x) + d[0], y: Math.floor(me.y - 0.1) + d[1] }; };

// ================= Using tools =================
function targets(level, f) {
  const d = DIRS[me.dir];
  if (level === 0) return [f];
  if (level === 1) return [0, 1, 2].map(i => ({ x: f.x + d[0] * i, y: f.y + d[1] * i }));
  const out = [], c = { x: f.x + d[0], y: f.y + d[1] }, r = level > 2 ? 2 : 1;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) out.push({ x: c.x + i + (r > 1 ? d[0] : 0), y: c.y + j + (r > 1 ? d[1] : 0) });
  return out;
}
const world = () => place === "cave" ? cave.objs : place === "home" ? home.objs : S.objs;
function useHeld(f) {
  if (me.act > 0.1 || fishing) { if (fishing) fishPress(); return; }
  const h = held(), k = key(f.x, f.y), o = world()[k];
  if (h.item) return useItem(h.item, f);
  if (!h.tool) return;
  if (place === "home") { sfx.no(); toast("Best not to use that indoors!"); return; }
  if (S.energy <= 0) { sfx.no(); toast("😴 You're too tired. Eat something or go to bed."); return; }
  const lv = S.tools[h.tool]; me.act = 0.3;
  if (o && o.k === "log" && h.tool === "axe") { spend(1.5); delete world()[k]; bits(f, "#a5683c"); sfx.chop(); give("wood", 2); return; }
  // Big old stumps and boulders need a better tool than the one you start with
  if (o && (o.k === "stump" && h.tool === "axe" || o.k === "boulder" && h.tool === "pick")) {
    const st = o.k === "stump"; o.shake = 0.3; if (!lv) { sfx.no(); toast((st ? "This stump is too tough! You need a <b>Sturdy Axe</b>" : "This boulder is too hard! You need a <b>Sturdy Rock Hammer</b>") + " from Boaz."); return; }
    spend(2); o.hp -= 1 + lv; bits(f, st ? "#9a6440" : "#b8b0c4"); if (st) sfx.chop(); else sfx.clink();
    if (o.hp <= 0) { delete world()[k]; playPoof(); give(st ? "wood" : "stone", 12); } checkQueens(); return;
  }
  if (o && o.k === "weed" && h.tool !== "can" && h.tool !== "rod") { delete world()[k]; bits(f, "#6fbf52"); sfx.dig(); give("fibre"); return; }
  if (h.tool === "hoe") {
    let n = 0;
    targets(lv, f).forEach(t => { const a = key(t.x, t.y); if (place === "valley" && inFarm(t.x, t.y) && canPlace(t.x, t.y)) { S.soil[a] = { wet: S.rain }; bits(t, "#8a5a3a"); n++; } });
    if (n) { spend(2); sfx.dig(); tip("seeds", "Choose your seeds and press Space to plant them, then water them."); }
    else if (S.soil[k] && !S.soil[k].crop && !S.soil[k].wet) { delete S.soil[k]; sfx.dig(); }
    else { sfx.no(); if (!inFarm(f.x, f.y)) toast("You can only dig fields on your own farm."); }
  } else if (h.tool === "can") {
    if (place === "valley" && map[f.y] && "wd".includes(map[f.y][f.x])) { S.water = canSize(); sfx.splash(); toast("🚿 Your watering can is full!"); drawBar(); return; }
    let n = 0; targets(lv, f).forEach(t => { const s = S.soil[key(t.x, t.y)]; if (place === "valley" && s && !s.wet && S.water > 0) { s.wet = true; S.water--; n++; bits(t, "#7ac8f0"); } });
    if (n) { spend(1.5); sfx.water(); drawBar(); } else { sfx.no(); if (!S.water) toast("🚿 Empty! Fill it up at the river or the lake."); }
  } else if (h.tool === "axe") {
    if (!o || !["tree", "sapling", "fence", "gnome", "hive", "lantern", "sprinkler"].includes(o.k)) { sfx.no(); return; }
    spend(2); sfx.chop(); o.shake = 0.3;
    if (o.k !== "tree") { delete S.objs[k]; give(o.k === "sapling" ? "acorn" : o.k); return; }
    bits(f, "#9a6440"); o.hp -= 1 + lv;
    if (o.hp <= 0) { delete S.objs[k]; give("wood", 5 + Math.floor(Math.random() * 3)); if (Math.random() < 0.75) give("acorn", Math.random() < 0.3 ? 2 : 1); playPoof(); }
  } else if (h.tool === "pick") {
    const g = place === "cave" && cave.grumps.find(g => Math.hypot(g.x - f.x - 0.5, g.y - f.y - 0.5) < 1.1);
    if (g) return bopGrump(g, lv);
    if (!o || o.k !== "rock") { sfx.no(); return; }
    spend(1.5); sfx.clink(); o.shake = 0.3; o.hp -= 1 + lv; bits(f, "#b8b0c4");
    if (o.hp <= 0) { delete world()[k]; playCrunch(); give("stone", o.ore ? 1 : 2); if (o.ore) give(o.ore); if (place === "cave") rockBroken(f); }
  } else if (h.tool === "rod") {
    if (place === "valley" && map[f.y] && map[f.y][f.x] === "w") { spend(3); sfx.splash(); fishing = { x: f.x + 0.5, y: f.y + 0.5, wait: rnd(1.2, 4), s: "wait" }; toast("🎣 Wait for a bite…"); }
    else { sfx.no(); toast("🎣 Stand next to the water and face it."); }
  }
  checkQueens();
}
const canSize = () => 20 + S.tools.can * 15;
function useItem(id, f) {
  const I = ITEMS[id], k = key(f.x, f.y);
  if (I.seed) {
    const s = S.soil[k], C = CROPS[I.seed];
    if (place !== "valley" || !s) { sfx.no(); toast("🌱 Dig some soil with your hoe first."); return; }
    if (s.crop) { sfx.no(); return; }
    if (C.s !== S.season) { sfx.no(); toast(C.name + " only grows in " + SEASONS[C.s] + "."); return; }
    take(id); s.crop = { id: I.seed, age: 0 }; sfx.pop(); tip("water", "Now water it! Press 2 for your watering can.");
  } else if (id === "acorn") {
    if (place !== "valley" || !canPlace(f.x, f.y)) { sfx.no(); toast("🌰 Plant acorns on open grass."); return; }
    take(id); S.objs[k] = { k: "sapling", age: 0, v: Math.random() < 0.5 ? 1 : 0 }; S.stats.planted++; sfx.dig(); checkQueens();
  } else if (I.place) {
    const s = S.soil[k];
    if (place !== "valley" || !inFarm(f.x, f.y) || !(canPlace(f.x, f.y) || (s && !s.crop && !S.objs[k] && id === "sprinkler"))) { sfx.no(); toast("Put this on open ground on your farm."); return; }
    delete S.soil[k]; take(id); S.objs[k] = { k: id, age: 0 }; sfx.pop(); tip("move", "Hit it with your axe if you want to pick it up again.");
  } else if (I.food) {
    if (S.energy >= S.max) { toast("You're full of energy already!"); return; }
    take(id); S.energy = Math.min(S.max, S.energy + I.food); sfx.pop(); toast(I.icon + " Yum! +" + I.food + " energy");
  } else { sfx.no(); toast(I.icon + " " + I.name + ": sell it in the crate by your house, or give it to a friend."); }
}

// ================= Fishing: stop the marker in the green, three times =================
let fishing = null;
function hookFish() {
  const night = S.time > 1080, all = Object.keys(FISH).filter(i => FISH[i].when.includes(S.season) && (!FISH[i].night || night) && !FISH[i].rare);
  const id = Math.random() < 0.03 + S.tools.rod * 0.02 ? "legend" : pick(all);
  Object.assign(fishing, { s: "play", id, a: 0, hits: 0, miss: 0, zone: rnd(1.5, 5), size: 0.85 + S.tools.rod * 0.2 });
}
function fishPress() {
  const F = fishing;
  if (F.s === "wait") { fishing = null; toast("You pulled the line in too early."); return; }
  if (F.s === "bite") { hookFish(); sfx.pop(); return; }
  let d = Math.abs(((F.a - F.zone) % 6.283 + 9.425) % 6.283 - 3.1416);
  if (d < F.size / 2 + 0.07) { F.hits++; F.zone = (F.a + rnd(2, 4.6)) % 6.283; playTone(0, 0.1, 500 + F.hits * 200, 700 + F.hits * 200, 0.12); } else { F.miss++; sfx.no(); }
  if (F.hits >= 3) {
    const f = FISH[F.id]; fishing = null; sfx.splash(); give(F.id, 1, true); toast(f.icon + " You caught a <b>" + f.name + "</b>!"); bits({ x: me.x - 0.5, y: me.y - 1.5 }, "#7ac8f0");
    if (!f.junk) S.stats.fish[F.id] = (S.stats.fish[F.id] || 0) + 1; checkQueens();
  } else if (F.miss >= 3) { fishing = null; toast("🐟 It got away! Try again."); }
}

// ================= The cave =================
function enterCave(floor) {
  place = "cave"; fishing = null;
  const w = 18, h = 13, objs = {}, grumps = [], ores = ["copper", "copper", "silver", "ruby", "silver", "star", "sapphire", "star", "crystal"];
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) if (Math.hypot(x - 9, y - 3) > 2.2 && Math.random() < 0.27) {
    const top = Math.min(ores.length, 2 + Math.floor(floor / 2)); objs[key(x, y)] = { k: "rock", hp: 2 + Math.floor(floor / 6), ore: Math.random() < 0.26 ? ores[Math.floor(Math.pow(Math.random(), 1.4) * top)] : undefined };
  }
  objs["9,2"] = { k: "exit" };
  for (let i = 0; i < Math.min(5, Math.floor(floor / 2)); i++) grumps.push({ x: rnd(3, w - 3), y: rnd(7, h - 2), hp: 2 + Math.floor(floor / 5), walk: 0, cool: 0 });
  cave = { floor, w, h, objs, grumps, land: caveLand(w, h, floor), broken: 0, ladder: false };
  me.x = 9.5; me.y = 3.6; me.dir = 0;
  S.deepest = Math.max(S.deepest, floor); checkQueens();
}
function rockBroken(f) {
  cave.broken++;
  const left = Object.values(cave.objs).filter(o => o.k === "rock").length;
  if (!cave.ladder && (Math.random() < 0.05 + cave.broken * 0.035 || !left)) { cave.ladder = true; cave.objs[key(f.x, f.y)] = { k: "ladder" }; playJingle(); toast("🪜 You found the ladder down!"); }
}
function leaveCave() { place = "valley"; cave = null; me.x = 95.5; me.y = 4.6; me.dir = 0; }
function bopGrump(g, lv) {
  spend(1); playBonk(); g.hp -= 1 + lv; const d = Math.hypot(g.x - me.x, g.y - me.y) || 1; for (let i = 0; i < 6; i++) moveThing(g, (g.x - me.x) / d * 0.2, (g.y - me.y) / d * 0.2); g.cool = 1;
  if (g.hp <= 0) { cave.grumps = cave.grumps.filter(o => o !== g); playPoof(); bits({ x: g.x - 0.5, y: g.y - 0.8 }, "#b088e0"); toast("🍄 The Grump has cheered up and left you a present!"); give("mushroom"); }
}
function updateGrumps(dt) {
  for (const g of cave.grumps) {
    const dx = me.x - g.x, dy = me.y - g.y, d = Math.hypot(dx, dy) || 1; g.cool -= dt;
    if (d < 6 && g.cool <= 0) { moveThing(g, dx / d * dt * 1.7, dy / d * dt * 1.7); g.walk += dt; g.face = dx < 0 ? -1 : 1; } else g.walk = 0;
    if (d < 0.65 && g.cool <= 0) { g.cool = 1.6; spend(8); playBonk(); toast("😠 A Grump bumped you! -8 energy"); }
  }
  if (S.energy <= 0) { leaveCave(); me.x = 10.5; me.y = 9; panel("<h2>😵 Phew!</h2><p>You ran out of energy in the cave. Boaz found you and carried you home for a rest.</p>" + closeBtn("Thank you, Boaz"), () => sleep()); }
}

// ================= People =================
let folk = [];
function findPath(sx, sy, gx, gy) {
  const from = { [key(sx, sy)]: null }, q = [[sx, sy]];
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    if (x === gx && y === gy) { const out = []; let k = key(x, y); while (from[k]) { out.unshift(k.split(",").map(Number)); k = from[k]; } return out; }
    for (const [a, b] of DIRS) { const k = key(x + a, y + b); if (k in from || valleySolid(x + a, y + b)) continue; from[k] = key(x, y); q.push([x + a, y + b]); }
  }
  return [];
}
const valleySolid = (x, y) => { const p = place; place = "valley"; const r = solid(x, y); place = p; return r; };
function planFor(id) {
  const P = PEOPLE[id], h = S.time / 60, d = doorOf(BUILDINGS[P.home]);
  // Everyone is at home early, late, and for a while in the morning and evening, so you can visit
  if (h < 8 || h >= 19 || (h >= 10 && h < 12 && S.day !== DAYS)) return { x: d.x, y: d.y, home: true };
  if (S.day === DAYS && h >= 10) { const i = Object.keys(PEOPLE).indexOf(id); return { x: 83 + i % 4 * 2, y: 24 + Math.floor(i / 4) * 2 }; }
  let p = P.plan[0]; P.plan.forEach(q => { if (h >= q[0]) p = q; }); return { x: p[1], y: p[2] };
}
function placeFolk() {
  folk = Object.keys(PEOPLE).map(id => { const p = planFor(id); return { id, x: p.x + 0.5, y: p.y + 0.7, dir: 0, walk: 0, path: [], goal: key(p.x, p.y), hidden: !!p.home }; });
}
function updateFolk(dt) {
  for (const f of folk) {
    const p = planFor(f.id), g = key(p.x, p.y);
    if (g !== f.goal) { f.goal = g; f.hidden = false; f.path = findPath(Math.floor(f.x), Math.floor(f.y), p.x, p.y); if (!f.path.length && Math.hypot(me.x - f.x, me.y - f.y) > 14) { f.x = p.x + 0.5; f.y = p.y + 0.7; } }
    if (f.path.length) {
      if (place === "valley" && Math.hypot(me.x - f.x, me.y - f.y) < 0.9) { f.walk = 0; face(f, me); continue; }
      const [a, b] = f.path[0], dx = a + 0.5 - f.x, dy = b + 0.7 - f.y, d = Math.hypot(dx, dy), s = 2.1 * dt;
      if (d <= s) { f.x += dx; f.y += dy; f.path.shift(); } else { f.x += dx / d * s; f.y += dy / d * s; }
      f.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 1 : 2 : dy < 0 ? 3 : 0; f.walk += dt * 0.8;
    } else { f.walk = 0; if (p.home) f.hidden = true; else if (Math.hypot(me.x - f.x, me.y - f.y) < 2.5) face(f, me); else f.dir = 0; }
  }
}
function face(f, o) { const dx = o.x - f.x, dy = o.y - f.y; f.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 1 : 2 : dy < 0 ? 3 : 0; }
const hearts = id => Math.min(8, Math.floor((S.hearts[id] || 0) / 100));
function addHearts(id, n) { const b = hearts(id); S.hearts[id] = Math.max(0, Math.min(800, (S.hearts[id] || 0) + n)); if (hearts(id) > b) { playJingle(); toast("❤️ You and " + PEOPLE[id].name + " are better friends now!"); } checkQueens(); }
function bigFace(c, look) { const x = c.getContext("2d"), z = Math.floor(c.width / 26); x.imageSmoothingEnabled = false; x.setTransform(z / PX, 0, 0, z / PX, Math.floor((c.width - 26 * z) / 2), c.height - 33 * z); person(x, 39, 96, 0, 0, look, 0); }
const portrait = id => '<img class="bust" alt="" src="' + bust(PEOPLE[id].look, S.rain ? "#8ea4b8" : S.time > 1110 ? "#4a4a88" : "#8fcdf0").toDataURL() + '">';
function talk(id, line) {
  const P = PEOPLE[id];
  if (!line) {
    if (!S.talked[id]) { S.talked[id] = 1; addHearts(id, 15); }
    const h = hearts(id);
    line = h >= 6 && Math.random() < 0.4 ? "You know, " + safe(S.name) + ", the valley feels like home because you're in it." : S.rain && Math.random() < 0.3 ? "Lovely weather for the plants, isn't it?" : S.day === DAYS ? "It's the Harvest Show today! Take your best thing to the stall in the square." : P.lines[(S.day + Math.floor(Math.random() * 2) + h) % P.lines.length];
  }
  const h = held(), can = h.item && !S.gifted[id], r = S.request;
  panel('<div class="talk"><div class="says"><p>' + line + "</p><div>" +
    (r && r.who === id && !r.done && count(r.id) >= r.n ? btn("Hand over " + r.n + " " + ITEMS[r.id].icon + " " + ITEMS[r.id].name, () => { take(r.id, r.n); r.done = true; coins(r.pay); sfx.coin(); addHearts(id, 60); talk(id, "You found it! You're a star. Here's " + r.pay + " coins."); }) : "") +
    (h.item ? btn(can ? "Give " + ITEMS[h.item].icon + " " + ITEMS[h.item].name : "Already had a present today", () => gift(id, h.item), "", !can) : '<small>Hold something from your bag to give it as a present.</small><br>') + btn("Bye!", closePanel, "alt") + '</div></div><div class="frame">' + portrait(id) + "<b>" + P.name + "</b><small>" + P.job + "</small><span>" + heartRow(id) + "</span></div></div>", null, true);
}
function gift(id, item) {
  const P = PEOPLE[id]; if (S.gifted[id] || !take(item)) return; S.gifted[id] = 1;
  if (P.love.includes(item)) { addHearts(id, 65); talk(id, "Oh! " + ITEMS[item].name + "! This is my FAVOURITE. Thank you!"); }
  else if (P.like.includes(item)) { addHearts(id, 40); talk(id, "How kind! I really like this."); }
  else if (item === "oldboot") { addHearts(id, -10); talk(id, "A soggy boot. How… thoughtful."); }
  else { addHearts(id, 20); talk(id, "A present for me? Thank you!"); }
}
function newRequest() {
  const pool = S.season === 3 ? ["leek", "frostcab", "minnow", "wood", "stone", "holly", "mushroom"] : [...Object.keys(CROPS).filter(c => CROPS[c].s === S.season && CROPS[c].d < 6), "wood", "stone", "minnow", "copper", ...FORAGE[S.season]];
  const id = pick(pool), n = ["wood", "stone"].includes(id) ? 10 : id === "copper" ? 3 : 1 + Math.floor(Math.random() * 2); S.request = { who: pick(Object.keys(PEOPLE)), id, n, pay: Math.round((ITEMS[id].sell * n * 2.2 + 40) / 5) * 5, done: false };
}

// ================= Animals and your pet =================
let pets = [], pet = null;
const inBarnYard = () => ({ x: rnd(19, 30), y: rnd(9.5, 14) });
function placeAnimals() {
  pets = S.animals.map(a => { const p = inBarnYard(); return { a, x: p.x, y: p.y, face: 1, walk: 0, tx: p.x, ty: p.y, wait: rnd(0, 4) }; });
  pet = { x: S.x + 1.5, y: S.y + 0.3, face: 1, walk: 0, wait: 0 };
}
function updateAnimals(dt) {
  for (const p of pets) {
    p.wait -= dt; if (p.wait <= 0) { const t = inBarnYard(); p.tx = t.x; p.ty = t.y; p.wait = rnd(4, 10); }
    const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy);
    if (d > 0.2) { const ox = p.x, oy = p.y; const q = place; place = "valley"; moveThing(p, dx / d * dt, dy / d * dt); place = q; p.walk += dt; p.face = dx < 0 ? -1 : 1; if (Math.hypot(p.x - ox, p.y - oy) < dt * 0.2) p.tx = p.x, p.ty = p.y; } else p.walk = 0;
  }
  if (place !== "cave") {
    const dx = me.x - pet.x, dy = me.y - pet.y, d = Math.hypot(dx, dy);
    if (d > 14) { pet.x = me.x; pet.y = me.y; }
    if (d > 1.7) { const s = Math.min(6, d * 1.7) * dt; pet.x += dx / d * s; pet.y += dy / d * s; pet.walk += dt; pet.face = dx < 0 ? -1 : 1; } else pet.walk = 0;
  }
}
function cuddle() { S.petted = true; heartsAt(pet.x, pet.y - 0.8); S.energy = Math.min(S.max, S.energy + 5); playTone(0, 0.1, 600, 1000, 0.1); toast("💗 " + safe(S.petName) + " gives you a cuddle. +5 energy"); }
function petAnimal(p) {
  const a = p.a, A = ANIMALS[a.k]; p.wait = 3; p.tx = p.x; p.ty = p.y;
  if (a.ready) { a.ready = false; const n = a.love > 4 && Math.random() < 0.35 ? 2 : 1; give(A.gives, n); }
  if (!a.petted) { a.petted = true; a.love = (a.love || 0) + 1; }
  heartsAt(p.x, p.y - 1); playTone(0, 0.1, 700, 1000, 0.08); toast("💗 " + a.name + " the " + A.name.toLowerCase() + " loves you!");
}

// ================= What's in front of me? =================
function action(f) {
  const k = key(f.x, f.y), near = (x, y, r = 1.5) => Math.hypot(me.x - x, me.y - y) < r;
  if (fishing) return null;
  if (place === "home") return homeAction(f);
  if (place === "cave") {
    const o = [cave.objs[key(Math.floor(me.x), Math.floor(me.y))], cave.objs[k]].find(o => o && o.k !== "rock");
    if (o && o.k === "ladder") return ["Climb down to floor " + (cave.floor + 1), () => enterCave(cave.floor + 1)];
    if (o && o.k === "exit") return ["Go back outside", leaveCave];
    return null;
  }
  const who = folk.filter(p => !p.hidden && near(p.x, p.y, 1.6)).sort((a, b) => Math.hypot(me.x - a.x, me.y - a.y) - Math.hypot(me.x - b.x, me.y - b.y))[0]; if (who) return ["Talk to " + PEOPLE[who.id].name, () => { face(who, me); talk(who.id); }];
  const s = S.soil[k]; if (s && s.crop && ripe(s.crop)) return ["Pick the " + CROPS[s.crop.id].name.toLowerCase(), () => harvest(k, f)];
  const o = S.objs[k];
  if (o && o.k === "forage") return ["Pick up " + ITEMS[o.id].name, () => { delete S.objs[k]; sfx.pop(); give(o.id); }];
  if (o && o.k === "hive") return o.honey ? ["Collect the honey", () => { give(o.honey); o.honey = null; o.age = 0; sfx.pop(); }] : ["Listen to the hive", () => toast("🐝 Bzzz! Honey takes 3 days.")];
  const a = pets.find(p => near(p.x, p.y, 1.4)); if (a) return [(a.a.ready ? "Collect from " : "Pet ") + safe(a.a.name), () => petAnimal(a)];
  for (const [id, b] of Object.entries(BUILDINGS)) { if (b.mine && !S.barn) continue; const d = doorOf(b); if (near(d.x + 0.5, d.y + 0.2, 1.15)) return [id === "house" ? "Go inside" : id === "barn" ? "Look in the barn" : "Visit " + b.name, id === "house" ? enterHome : id === "barn" ? DOORS.barn : () => enterRoom(id)]; }
  if (near(CRATE.x + 0.5, CRATE.y + 0.5, 1.6)) return ["Open the selling crate", openCrate];
  if (near(BOARD.x + 0.5, BOARD.y + 0.5, 1.7)) return ["Read the notice board", openBoard];
  if (near(MAILBOX.x + 0.5, MAILBOX.y + 0.6, 1.2)) return ["Open the mailbox", () => { panel("<h2>💌 A postcard from Great-Aunt Hattie</h2><p>“" + POSTCARDS[S.season] + "”</p>" + closeBtn("Put it back")); }];
  for (const [x, y, text] of SIGNS) if (near(x + 0.5, y + 0.6, 1.2)) return ["Read the signpost", () => panel("<h2>Signpost</h2>" + text.split(" · ").map(l => "<p>" + l + "</p>").join("") + closeBtn())];
  if (S.day === DAYS && near(STALL.x + 0.5, STALL.y + 0.5, 1.9)) return ["Enter the Harvest Show", openShow];
  if (near(TREE.x + 0.5, 23.3, 2.1)) return ["Speak to the Great Hive Tree", openTree];
  if (near(BALLOON.x + 0.5, BALLOON.y + 0.6, 1.7)) return ["Look at your balloon", () => toast("🎈 Forty-one holes. Looks like you're staying a while!")];
  if (near(CAVE.x + 0.5, CAVE.y + 0.6, 1.3)) return ["Enter Glowstone Cave", openCave];
  if (!S.petted && pet && near(pet.x, pet.y, 1)) return ["Pet " + safe(S.petName), cuddle];
  return null;
}
const ripe = c => c.age >= CROPS[c.id].d;
function harvest(k, f) {
  const s = S.soil[k], C = CROPS[s.crop.id], id = s.crop.id;
  give(id); sfx.pop(); bits(f, C.c);
  if (C.flower) S.stats.flowers++; if (C.s === 3) S.stats.winter++;
  if (C.again) s.crop.age = C.d - C.again; else delete s.crop;
  checkQueens(); tip("sell", "Sell your crops in the crate by your house, or give one to a friend.");
}

// ================= Shops and doors =================
function buyRow(id, cost, after) { const I = ITEMS[id]; return row(I.icon, I.name, I.about, "🪙 " + cost + btn("Buy", () => { buy(id, 1, cost); after(); }, "", S.coins < cost) + btn("×5", () => { buy(id, 5, cost); after(); }, "alt", S.coins < cost * 5)); }
function buy(id, n, cost) { if (S.coins < cost * n) return; coins(-cost * n); give(id, n, true); sfx.coin(); }
const purse = () => '<p>You have 🪙 <b>' + S.coins.toLocaleString() + "</b></p>";
// Pay with coins and things from your bag
const canPay = c => S.coins >= (c.coins || 0) && Object.entries(c).every(([i, n]) => i === "coins" || count(i) >= n);
function pay(c) { if (!canPay(c)) return false; Object.entries(c).forEach(([i, n]) => i === "coins" ? coins(-n) : take(i, n)); sfx.coin(); return true; }
const priceText = c => Object.entries(c).map(([i, n]) => i === "coins" ? "🪙 " + n : ITEMS[i].icon + " " + n + " " + ITEMS[i].name + " (you have " + count(i) + ")").join(" · ");
const DOORS = {
  house: enterHome,
  seeds() {
    const next = SEASONS[(S.season + 1) % 4], again = DOORS.seeds;
    panel("<h2>🌱 Odette's Seeds</h2>" + purse() + '<div class="rows">' + Object.keys(CROPS).filter(c => CROPS[c].s === S.season).map(c => buyRow(c + "_seed", CROPS[c].cost, again)).join("") + buyRow("acorn", 20, again) + buyRow("lantern", 80, again) + buyRow("fence", 5, again) + buyRow("gnome", 350, again) + (S.queens.includes("meadow") ? buyRow("hive", 400, again) : row("🐝", "Beehive", "Bring the Meadow Queen home first", "🔒")) + (S.queens.includes("river") ? buyRow("sprinkler", 250, again) : row("💦", "Sprinkler", "Bring the River Queen home first", "🔒")) + "</div><p><small>Plants only live in their own season. " + next + " seeds arrive in " + (DAYS + 1 - S.day) + " days.</small></p>" + closeBtn());
  },
  smith() {
    panel("<h2>🔨 Boaz's Toolsmith</h2>" + purse() + '<div class="rows">' + TOOLS.map(t => { const lv = S.tools[t.id], u = UPGRADES[lv + 1], c = u && { coins: u.coins, [u.ore]: u.n }; return row(t.icon, LEVELS[lv] + " " + t.name, u ? "Next: " + LEVELS[lv + 1] + ". " + priceText(c) : "The best there is!", u ? btn("Upgrade", () => { if (pay(c)) { S.tools[t.id]++; if (t.id === "can") S.water = canSize(); playJingle(); drawBar(); DOORS.smith(); } }, "", !canPay(c)) : "⭐"); }).join("") + "</div><p><small>Better hoes and cans reach more squares. Better axes and hammers need fewer hits. A better rod makes the green part bigger.</small></p>" + closeBtn());
  },
  cafe() { panel("<h2>🥐 Nani's Bakery</h2>" + purse() + '<div class="rows">' + buyRow("bun", 40, DOORS.cafe) + buyRow("cocoa", 75, DOORS.cafe) + buyRow("milk", 120, DOORS.cafe) + buyRow("egg", 60, DOORS.cafe) + "</div>" + closeBtn()); },
  work() {
    const H = [{ coins: 1000, wood: 40, stone: 20 }, { coins: 4000, wood: 90, stone: 60 }][S.house], B = { coins: 600, wood: 30, stone: 15 };
    panel("<h2>🪚 Felix's Workshop</h2>" + purse() + '<div class="rows">' + row("🏠", ["Bigger house", "Grand house", "Your grand house"][S.house], H ? "+25 energy every day. " + priceText(H) : "Finished. It's beautiful!", H ? btn("Build", () => { if (pay(H)) { S.house++; S.max += 25; S.energy += 25; playJingle(); DOORS.work(); } }, "", !canPay(H)) : "⭐") + row("🐄", "Barn", S.barn ? "Built! Buy animals from Juniper." : "A home for animals on your farm. " + priceText(B), S.barn ? "⭐" : btn("Build", () => { if (pay(B)) { S.barn = true; for (let y = 5; y < 8; y++) for (let x = 22; x < 27; x++) delete S.objs[key(x, y)]; buildFixed(); playJingle(); DOORS.work(); } }, "", !canPay(B))) + "</div>" + closeBtn());
  },
  ranch() {
    const full = S.animals.length >= 8;
    panel("<h2>🐔 Juniper's Ranch</h2>" + purse() + (S.barn ? "" : "<p><b>You need a barn first.</b> Felix can build one for you.</p>") + '<div class="rows">' + Object.entries(ANIMALS).map(([k, A]) => row(A.icon, A.name, "Gives " + ITEMS[A.gives].icon + " " + ITEMS[A.gives].name + (A.every > 1 ? " every " + A.every + " days" : " every day"), "🪙 " + A.cost + btn("Adopt", () => { if (S.coins < A.cost) return; coins(-A.cost); S.animals.push({ k, name: pick(PET_NAMES.filter(n => !S.animals.some(a => a.name === n)).concat("Daisy")), love: 0, age: 0 }); placeAnimals(); playJingle(); toast(A.icon + " Say hello to " + S.animals[S.animals.length - 1].name + "!"); DOORS.ranch(); }, "", !S.barn || full || S.coins < A.cost))).join("") + "</div>" + (full ? "<p>Your barn is full.</p>" : "") + closeBtn());
  },
  tower() { panel("<h2>🐝 Quill's Tower</h2><p>Big maps of the valley cover every wall. Professor Quill has written what each queen wants:</p>" + queenRows() + closeBtn()); },
  hut() { panel("<h2>⚓ Captain Moss's Hut</h2><p>The Captain keeps a list of every fish in the valley.</p><div class='rows'>" + Object.entries(FISH).filter(([, f]) => !f.junk).map(([i, f]) => row(S.stats.fish[i] ? f.icon : "❔", S.stats.fish[i] ? f.name : "???", (f.rare ? "Very rare" : f.when.map(s => SEASONS[s]).join(", ")) + (f.night ? ", after 6 pm" : ""), S.stats.fish[i] ? "×" + S.stats.fish[i] : "")).join("") + "</div>" + closeBtn()); },
  barn() { panel("<h2>🐄 Your barn</h2><div class='rows'>" + (S.animals.map(a => row(ANIMALS[a.k].icon, safe(a.name), "Friendship " + (a.love || 0) + (a.ready ? " · has something for you!" : ""), "")).join("") || "<p>It's empty. Juniper has animals who need a home.</p>") + "</div>" + closeBtn()); },
};
function openHome() {
  panel("<h2>🍳 Your kitchen</h2><div class='rows'>" + RECIPES.map(r => { const ok = Object.entries(r.need).every(([i, n]) => count(i) >= n), nm = i => i === "anyveg" ? "🥕 any fruit or veg" : i === "anyfish" ? "🐟 any fish" : ITEMS[i].icon + " " + ITEMS[i].name; return row(ITEMS[r.id].icon, ITEMS[r.id].name + " (+" + ITEMS[r.id].food + " energy)", Object.entries(r.need).map(([i, n]) => n + " " + nm(i)).join(" + "), btn("Cook", () => { if (Object.entries(r.need).every(([i, n]) => count(i) >= n)) { Object.entries(r.need).forEach(([i, n]) => take(i, n)); give(r.id); openHome(); } }, "", !ok)); }).join("") + "</div>" + closeBtn());
}
function openCrate() {
  const total = S.crate.reduce((a, s) => a + ITEMS[s.id].sell * s.n, 0);
  const put = (id, n) => { if (take(id, n)) { const s = S.crate.find(s => s.id === id); if (s) s.n += n; else S.crate.push({ id, n }); openCrate(); } };
  panel("<h2>📦 Selling crate</h2><p>You'll be paid while you sleep. In the crate now: <b>🪙 " + total + "</b> " + S.crate.map(s => ITEMS[s.id].icon + "×" + s.n).join(" ") + "</p><div class='rows'>" + S.inv.map(s => row(ITEMS[s.id].icon, ITEMS[s.id].name + " ×" + s.n, "🪙 " + ITEMS[s.id].sell + " each", btn("Sell 1", () => put(s.id, 1), "alt") + btn("Sell all", () => put(s.id, s.n)))).join("") + "</div>" + (S.crate.length ? btn("Take everything back", () => { S.crate.forEach(s => give(s.id, s.n, true)); S.crate = []; openCrate(); }, "alt") : "") + closeBtn());
}
function openBoard() {
  const r = S.request;
  panel("<h2>📌 Notice board</h2>" + (r ? row(ITEMS[r.id].icon, PEOPLE[r.who].name + " would like " + r.n + " " + ITEMS[r.id].name, r.done ? "Done, thank you!" : "Reward: 🪙 " + r.pay + " and friendship. Take it to them today. You have " + count(r.id) + ".", r.done ? "✅" : "") : "") + "<p>🏆 <b>Harvest Show</b> on day " + DAYS + " of every season, here in the square. Bring the best thing you've grown, made or found!</p>" + closeBtn());
}
function openShow() {
  if (S.showDone) { panel("<h2>🏆 Harvest Show</h2><p>You've already entered this season. Come back next time!</p>" + closeBtn()); return; }
  const enter = id => {
    if (!take(id)) return; const v = ITEMS[id].sell, p = v >= 350 ? ["🥇 FIRST prize", 1500] : v >= 180 ? ["🥈 Second prize", 700] : v >= 80 ? ["🥉 Third prize", 350] : ["🎗️ A lovely ribbon for joining in", 120];
    S.showDone = true; coins(p[1]); playJingle(); Object.keys(PEOPLE).forEach(i => S.hearts[i] = Math.min(800, (S.hearts[i] || 0) + 25)); checkQueens();
    panel("<h2>" + p[0] + "!</h2><p>Everyone claps for your " + ITEMS[id].icon + " " + ITEMS[id].name + ". You win <b>🪙 " + p[1] + "</b>, and the whole village likes you a bit more.</p>" + closeBtn("Hooray!"));
  };
  panel("<h2>🏆 Harvest Show</h2><p>What will you show the judges? The more special it is, the better your prize.</p><div class='rows'>" + [...S.inv].filter(s => !ITEMS[s.id].seed).sort((a, b) => ITEMS[b.id].sell - ITEMS[a.id].sell).map(s => row(ITEMS[s.id].icon, ITEMS[s.id].name, "", btn("Show this", () => enter(s.id)))).join("") + "</div>" + closeBtn("Not yet"));
}
const queenRows = () => '<div class="rows">' + QUEENS.map(q => row(q.icon, S.queens.includes(q.id) ? q.name : q.title, q.want, S.queens.includes(q.id) ? "👑 Home" : "<b>" + Math.min(q.need, q.have(S)) + "/" + q.need + "</b>")).join("") + "</div>";
function openTree() {
  const q = QUEENS.find(ready);
  if (!q) { panel("<h2>🌳 The Great Hive Tree</h2><p>" + (S.queens.length === 6 ? "The whole tree glows gold and hums a happy tune." : "Six bee queens used to live here. When you do what a queen loves most, she'll come home.") + "</p>" + queenRows() + closeBtn()); return; }
  S.queens.push(q.id); Object.entries(q.give).forEach(([i, n]) => give(i, n, true)); if (q.id === "hearth") { S.max += 25; S.energy += 25; }
  playJingle(); store();
  panel("<h1>" + q.icon + "</h1><h2>" + q.name + " has come home!</h2><p>A golden light spirals down through the leaves, and a hive begins to glow.</p><p>🎁 <b>" + q.gift + "</b></p><p>" + S.queens.length + " of 6 queens are home.</p>" + closeBtn("Bzzz!"), () => {
    if (S.queens.length === 6 && !S.finale) { S.finale = true; store(); panel("<h1>🌟🐝🌟</h1><h2>Honeybrook is humming again!</h2><p>The Great Hive Tree turns gold from its roots to its highest leaf. Bees pour out over the valley, and everyone runs to the square to dance.</p><p>A little boat bumps against the lake pier, and out climbs Great-Aunt Hattie, with an octopus-shaped hat. She looks at the golden tree for a long time.</p><p>“I left you a mess,” she says, “and you made it a home. The farm is yours, " + safe(S.name) + ". For good.”</p><p>Felix quietly hides the balloon patches.</p><p>You did it! Your farm goes on for as long as you like.</p>" + closeBtn("Keep farming")); }
  });
}
function openCave() {
  const go = f => () => { closePanel(); enterCave(f); }; let h = btn("Floor 1", go(1)); for (let f = 5; f <= S.deepest; f += 5) h += btn("Floor " + f, go(f), "alt");
  panel("<h2>💎 Glowstone Cave</h2><p>Break rocks with your hammer (4) to find ore, gems and the ladder down. Watch out for Grumps: bop them to cheer them up! The lift stops every 5 floors.</p>" + h + closeBtn("Not now"));
}
function openBag() {
  panel("<h2>🎒 Your bag</h2><p>Click something to hold it.</p><div class='grid'>" + S.inv.map((s, i) => { const id = "a" + actN++; acts[id] = () => { S.inv.splice(i, 1); S.inv.unshift(s); choose(5); closePanel(); }; const I = ITEMS[s.id]; return '<button class="slot" data-act="' + id + '" title="' + I.name + (I.about ? ": " + I.about : "") + '">' + ico(I.icon) + "<small>" + s.n + "</small></button>"; }).join("") + "</div>" + closeBtn());
}
function openJournal() {
  panel("<h2>📖 Journal</h2><h3>The six queens</h3>" + queenRows() + "<h3>Friends</h3><div class='rows'>" + Object.entries(PEOPLE).map(([id, P]) => row("🙂", P.name + " <small>" + P.job + "</small>", heartRow(id) + (hearts(id) > 1 ? " · loves " + P.love.map(i => ITEMS[i].icon).join(" ") : " · make friends to learn what they love"), "")).join("") + "</div>" + closeBtn());
}

// ================= A new day =================
function growAll() {
  const around = (k, r, f) => { const [x, y] = k.split(",").map(Number); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) f(key(x + i, y + j)); };
  for (const [k, o] of Object.entries(S.objs)) if (o.k === "sprinkler") around(k, 1, a => { if (S.soil[a]) S.soil[a].wet = true; });
  const buzz = new Set(); for (const [k, o] of Object.entries(S.objs)) if (o.k === "hive") around(k, 3, a => buzz.add(a));
  for (const [k, s] of Object.entries(S.soil)) {
    if (s.crop && s.wet) s.crop.age += 1 + (buzz.has(k) && Math.random() < 0.3 ? 1 : 0);
    if (!s.crop && !s.wet && Math.random() < 0.2) delete S.soil[k]; else s.wet = false;
  }
  for (const [k, o] of Object.entries(S.objs)) {
    if (o.k === "sapling" && ++o.age >= 5) S.objs[k] = { k: "tree", v: o.v, hp: 5 };
    if (o.k === "hive" && !o.honey && ++o.age >= 3) { let fl = false; around(k, 3, a => { const c = S.soil[a] && S.soil[a].crop; if (c && CROPS[c.id].flower && ripe(c)) fl = true; }); o.honey = fl ? "flowerhoney" : "honey"; }
    if (o.k === "forage" && Math.random() < 0.3) delete S.objs[k];
  }
  S.animals.forEach(a => { a.age = (a.age || 0) + 1; a.petted = false; if (a.age % ANIMALS[a.k].every === 0) a.ready = true; });
}
function wildThings() {
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(rnd(3, W - 3)), y = Math.floor(rnd(4, H - 3)); if (!canPlace(x, y) || nearImportant(x, y)) continue;
    if (i < 9) S.objs[key(x, y)] = { k: "forage", id: pick(FORAGE[S.season]) }; else if (i < 13 && !inTown(x, y)) S.objs[key(x, y)] = { k: "weed" }; else if (i < 15 && inFarm(x, y)) S.objs[key(x, y)] = { k: "rock", hp: 2 }; else if (i > 57 && x > 67 && y > 37) S.objs[key(x, y)] = { k: "tree", v: 1, hp: 5 };
  }
}
function sleep(late) {
  if (place === "cave") leaveCave();
  fishing = null;
  let total = 0; const sold = S.crate.map(s => { const v = ITEMS[s.id].sell * s.n; total += v; return row(ITEMS[s.id].icon, ITEMS[s.id].name + " ×" + s.n, "", "🪙 " + v); }).join("");
  coins(total); S.stats.shipped += total; S.crate = [];
  growAll();
  S.day++; let news = "";
  if (S.day > DAYS) {
    S.day = 1; S.season = (S.season + 1) % 4; if (!S.season) S.year++; S.showDone = false; let gone = 0;
    Object.values(S.soil).forEach(s => { if (s.crop && CROPS[s.crop.id].s !== S.season) { delete s.crop; gone++; } });
    news = "<p>" + SEASON_ICON[S.season] + " <b>" + SEASONS[S.season] + " is here!</b> Odette has new seeds." + "</p><p>📮 <b>A postcard from Great-Aunt Hattie:</b> “" + POSTCARDS[S.season] + "”" + (gone ? " Last season's plants have finished." : "") + "</p>";
  }
  if (S.day === DAYS) news += "<p>🏆 <b>It's Harvest Show day!</b> Take your best thing to the stall in the village square.</p>"; if (S.day === DAYS - 1) news += "<p>🏆 The Harvest Show is tomorrow.</p>";
  S.rain = S.day !== DAYS && !(S.day === 1 && S.season === 0) && Math.random() < 0.22;
  if (S.rain) { if (S.season < 3) { Object.values(S.soil).forEach(s => s.wet = true); news += "<p>🌧️ It's raining, so your plants are already watered!</p>"; } else news += "<p>🌨️ It's snowing!</p>"; }
  wildThings(); S.talked = {}; S.gifted = {}; S.petted = false; newRequest();
  S.time = 360; S.energy = late ? S.max * 0.7 : S.max; S.x = 10.5; S.y = 9; placeFolk(); placeAnimals(); wakeUp(); store(); drawBar(); fade = 1;
  panel("<h2>" + SEASON_ICON[S.season] + " " + SEASONS[S.season] + ", day " + S.day + (S.year > 1 ? ", year " + S.year : "") + "</h2>" + (late ? "<p>😴 You stayed up too late and nodded off, so you're a bit sleepy.</p>" : "") + news + (sold ? "<h3>Sold last night</h3><div class='rows'>" + sold + "</div><p>Total: <b>🪙 " + total + "</b></p>" : "<p>Nothing in the selling crate last night.</p>") + closeBtn("Good morning!"));
}

// ================= Little bits that fly about =================
let parts = [];
function bits(f, c) { for (let i = 0; i < 9; i++) parts.push({ x: f.x + 0.5, y: f.y + 0.6, vx: rnd(-2, 2), vy: rnd(-4, -1), g: 11, life: 0.5, c, r: rnd(2, 5) }); }
function heartsAt(x, y) { for (let i = 0; i < 4; i++) parts.push({ x: x + rnd(-0.4, 0.4), y, vx: rnd(-0.3, 0.3), vy: rnd(-1.5, -0.8), g: 0, life: 1, heart: true }); }

// ================= Music: a few soft notes, a little different every time =================
let noteT = 1, noteI = 0;
function music(dt) {
  if (!S.music) return; noteT -= dt; if (noteT > 0) return;
  const base = [262, 294, 220, 247][S.season] * (place === "cave" ? 0.5 : 1), sc = [1, 1.125, 1.25, 1.5, 1.667, 2], n = noteI++;
  noteT = pick([0.45, 0.45, 0.9]) * (S.time > 1140 ? 1.5 : 1); if (n % 16 > 12) return;
  const f = base * sc[Math.abs(Math.round(Math.sin(n * 0.7) * 2.5 + 2.5 + rnd(-1, 1))) % 6]; playTone(0, 0.5, f, f, 0.025); if (n % 4 === 0) playTone(0, 1, base / 2, base / 2, 0.03);
}

function showPlace() { const p = el("place"); p.textContent = ZONES[zone].name.replace("@", S.name + "'s"); p.classList.remove("go"); void p.offsetWidth; p.classList.add("go"); }

// ================= Every frame =================
const keys = {}; let lastPrompt = "", lastHud = "", mouse = null, t = 0, land = null, lands = {}, landFor = -1, fade = 0, zoom = 1, vw = 0, vh = 0, cam = { x: 0, y: 0 }, saveT = 0;
function tick(dt) {
  t += dt; fade = Math.max(0, fade - dt * 1.3);
  if (!S || panelOpen) return;
  S.time += dt * 1.8;   // a whole day lasts ten minutes
  if (S.time >= 1440) { sleep(true); return; }
  me.act = Math.max(0, me.act - dt);
  if (!fishing) {
    let dx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), dy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
    if (dx || dy) {
      const l = Math.hypot(dx, dy), sp = (S.queens.includes("wood") ? 6 : 4.7) * dt; moveThing(me, dx / l * sp, dy / l * sp);
      me.dir = dx ? dx < 0 ? 1 : 2 : dy < 0 ? 3 : 0; const w = Math.floor(me.walk * 3.5); me.walk += dt; if (Math.floor(me.walk * 3.5) !== w) sfx.step();
    } else me.walk = 0;
  } else {
    const F = fishing;
    if (F.s === "wait") { F.wait -= dt; if (F.wait <= 0) { F.s = "bite"; F.wait = 1.6; playTone(0, 0.12, 900, 1200, 0.15); } }
    else if (F.s === "bite") { F.wait -= dt; if (F.wait <= 0) { fishing = null; toast("🐟 Too slow! Press Space when you see the !"); } }
    else F.a = (F.a + dt * 2.3 * FISH[F.id].hard) % 6.283;
  }
  if (place === "valley") {
    const z = ZONES[zone], out = Math.max(z.x - me.x, me.x - z.x - z.w, z.y - me.y, me.y - z.y - z.h);
    if (out > 0.15) {
      const near = out < 1; zone = zoneAt(me.x, me.y); fade = 1; fishing = null;
      // Step a little way in, and show the name of the place
      if (near) { const n = ZONES[zone]; me.x = Math.max(n.x + 0.6, Math.min(n.x + n.w - 0.6, me.x)); me.y = Math.max(n.y + 0.6, Math.min(n.y + n.h - 0.6, me.y)); pet.x = me.x; pet.y = me.y; showPlace(); }
    }
  }
  if (place === "valley") { S.x = me.x; S.y = me.y; } else if (place === "cave") updateGrumps(dt); else if (me.y > home.h - 0.75) leaveHome();
  if (!S || panelOpen) return;
  updateFolk(dt); updateAnimals(dt); music(dt);
  parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
  for (const o of Object.values(world())) if (o.shake) o.shake = Math.max(0, o.shake - dt);
  if ((saveT += dt) > 10) { saveT = 0; store(); }
  const a = action(front()); el("prompt").hidden = !a; if (a) { const p = pix("<b>E</b> " + a[0]); if (el("prompt").innerHTML !== p && lastPrompt !== p) { lastPrompt = p; el("prompt").innerHTML = p; } }
  hud();
}

function view() {
  const d = Math.min(2, devicePixelRatio || 1), cw = Math.round(innerWidth * d), ch = Math.round(innerHeight * d);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const p = Math.max(2, Math.round(ch / 270)), sw = Math.ceil(cw / p), sh = Math.ceil(ch / p);
  if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; }
  view.p = p; zoom = p / PX / d; vw = sw * PX; vh = sh * PX;
  ctx.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0); ctx.imageSmoothingEnabled = false;
}
function show() { screenCtx.imageSmoothingEnabled = false; screenCtx.drawImage(small, 0, 0, small.width * view.p, small.height * view.p); }
function draw() { view(); if (S) drawWorld(); else drawTitle(); show(); }
function drawWorld() {
  const inHome = place === "home", inCave = place !== "valley", room = inHome ? home : cave, mw = inCave ? room.w : W, mh = inCave ? room.h : H, x = ctx;
  const Z = inCave ? { x: 0, y: 0, w: mw, h: mh } : ZONES[zone], fit = (p, a, n, v) => n * T < v ? a * T + (n * T - v) / 2 : Math.max(a * T, Math.min((a + n) * T - v, p * T - v / 2));
  cam.x = fit(me.x, Z.x, Z.w, vw); cam.y = fit(me.y, Z.y, Z.h, vh);
  cam.x = snap(cam.x); cam.y = snap(cam.y);
  x.fillStyle = "#171020"; x.fillRect(0, 0, vw, vh); x.save(); x.translate(-cam.x, -cam.y);
  if (!inCave) { if (landFor !== S.season || !land) { lands = {}; landFor = S.season; land = true; } if (!lands[zone]) lands[zone] = paintLand(map, W, H, S.season, Z); }
  const L = inCave ? room.land : lands[zone], sx = Math.max(Z.x * T, cam.x), sy = Math.max(Z.y * T, cam.y), sw = Math.min(vw, (Z.x + Z.w) * T - sx), sh = Math.min(vh, (Z.y + Z.h) * T - sy);
  x.beginPath(); x.rect(Z.x * T, Z.y * T, Z.w * T, Z.h * T); x.clip();
  x.drawImage(L, (sx - Z.x * T) / PX, (sy - Z.y * T) / PX, sw / PX, sh / PX, sx, sy, sw, sh);
  const x0 = Math.floor(cam.x / T) - 2, x1 = Math.ceil((cam.x + vw) / T) + 2, y0 = Math.floor(cam.y / T) - 1, y1 = Math.ceil((cam.y + vh) / T) + 3, list = [], add = (y, f) => list.push([y, f]);
  for (let y = y0; y <= y1; y++) for (let i = x0; i <= x1; i++) {
    const k = key(i, y), px = i * T, py = y * T;
    if (!inCave) {
      if (map[y] && map[y][i] === "w" && (i * 7 + y * 13) % 5 === 0) { const g = (t * 0.5 + i * 0.37 + y * 0.21) % 1; x.globalAlpha = Math.sin(g * Math.PI) * 0.6; box(x, px + 6 + g * 10, py + 20 + (i % 3) * 8, 22, 3, "#fff", 2); x.globalAlpha = 1; }
      const s = S.soil[k];
      if (s) { drawSoil(x, px, py, s.wet, [[-1, 0], [1, 0], [0, -1], [0, 1]].map(d => S.soil[key(i + d[0], y + d[1])])); if (s.crop) { const a = cropArt(s.crop.id, s.crop.age / CROPS[s.crop.id].d), r = ripe(s.crop); add(py + 34, () => { put(x, a, px - 3 + (r && Math.sin(t * 2 + i + y) > 0.8 ? 3 : 0), py - 44); }); } }
      // A low hedge along the bottom of each place, so tall trees never hide what's behind them
      if (!inCave && y >= Z.y + Z.h) continue;
      if (fixed[k] === "edge" && y >= Z.y + Z.h - 2) { const a = bushArt(S.season); add(py + 40, () => put(x, a, px + 24 - a.w / 2, py + 50 - a.h)); }
      else if (fixed[k] === "edge") { const a = treeArt((i * 3 + y) % 3 ? 1 : blossom(i, y), S.season); add(py + 40, () => putTree(x, a, px, py)); }
    }
    const o = world()[k]; if (!o) continue;
    const wob = o.shake ? Math.sin(o.shake * 50) * 4 * o.shake / 0.3 : 0;
    if (o.k === "tree") { const a = treeArt(o.v ? 1 : blossom(i, y), S.season); add(py + 40, () => putTree(x, a, px, py, wob)); }
    else { const a = objArt(o.k, o, S.season), flat = o.k === "ladder"; add(flat ? py - 500 : py + 38, () => { put(x, a, px + 24 - a.w / 2 + wob, py + 46 - a.h); if (o.k === "hive") { for (let b = 0; b < 3; b++) bee(x, px + 24 + Math.cos(t * 1.3 + b * 2) * 26, py + 10 + Math.sin(t * 1.9 + b * 2) * 14, t + b, 0.9); if (o.honey) { symbol(x, "🍯", px + 24, py - 24 + Math.sin(t * 3) * 3, 20); } } }); }
  }
  if (!inCave) {
    for (const [id, b] of Object.entries(BUILDINGS)) if (!b.mine || S.barn) { const a = houseArt(id, b, S.season, id === "house" ? S.house : 0), by = (b.y + b.h) * T; add(by - 8, () => { put(x, a, b.x * T - 21, by - a.h + 8); if (["house", "cafe", "smith"].includes(id) && (id !== "house" || S.house)) for (let i = 0; i < 3; i++) { const g = (t * 0.25 + i / 3) % 1; pdot(x, (b.x + b.w) * T - 51 + Math.sin(g * 5) * 6, by - 222 - g * 46, 5 + g * 9, "rgba(255,255,255," + (0.6 - g * 0.6) + ")"); } }); }
    add(23 * T - 6, () => hiveTree(x, 84.5 * T, 23 * T, S.season, S.queens, t));
    for (let i = 0; i < S.queens.length * 3; i++) { const a = t * (0.4 + i % 4 * 0.13) + i * 1.7; add(29 * T, () => bee(x, 84.5 * T + Math.cos(a) * (70 + i * 6), 20 * T + Math.sin(a * 1.4) * 80, t + i, 1.1)); }
    add((CRATE.y + 1) * T - 6, () => put(x, propArt("crate", 0), CRATE.x * T - 6, CRATE.y * T - 12));
    add((BOARD.y + 1) * T - 6, () => { put(x, propArt("board", 0), BOARD.x * T - 15, BOARD.y * T - 42); if (S.request && !S.request.done) symbol(x, "❗", BOARD.x * T + 24, BOARD.y * T - 46 + Math.sin(t * 4) * 3, 22); });
    add((STALL.y + 1) * T - 6, () => S.day === DAYS ? put(x, propArt("stall", 0), STALL.x * T - 27, STALL.y * T - 78) : put(x, propArt("basket", 0), STALL.x * T - 3, STALL.y * T - 6));
    SIGNS.forEach(([i, y]) => add((y + 1) * T - 8, () => put(x, propArt("sign", 0), i * T - 6, y * T - 30)));
    add((MAILBOX.y + 1) * T - 8, () => put(x, propArt("mail", 0), MAILBOX.x * T, MAILBOX.y * T - 27));
    DECO.forEach(([i, y, k]) => { if (k === "tree") { const a = treeArt(S.season === 0 && y % 2 ? 2 : 0, S.season); add(y * T + 40, () => putTree(x, a, i * T, y * T)); return; } const a = decoArt(k, S.season); add((y + 1) * T - 8, () => put(x, a, i * T + 24 - a.w / 2, (y + 1) * T + 2 - a.h)); });
    LAMPS.forEach(([i, y]) => add((y + 1) * T - 8, () => put(x, propArt("lamp", S.time > 1080 ? 1 : 0), i * T, y * T - 66)));
    add((BALLOON.y + 1) * T - 8, () => balloon(x, BALLOON.x * T + 24, (BALLOON.y + 1) * T - 6));
    add(3 * T, () => { const a = CAVE.x * T + 24, b = 3 * T + 30; pdot(x, a, b - 28, 46, "#5a4a6a", 50); box(x, a - 48, b - 30, 96, 26, "#5a4a6a", 8); pdot(x, a, b - 22, 34, LINE, 42); box(x, a - 34, b - 24, 68, 22, LINE); pdot(x, a, b - 18, 29, "#1c1228", 36); box(x, a - 29, b - 20, 58, 18, "#1c1228"); [[-38, 0], [38, 40], [-22, 70]].forEach(p => pdot(x, a + p[0], b - 14 - p[1] * 0.6, 6, "#a8f0ff")); });
    folk.filter(f => !f.hidden).forEach(f => add(f.y * T, () => { person(x, f.x * T, f.y * T, f.dir, f.walk, PEOPLE[f.id].look, 0); if (S.request && S.request.who === f.id && !S.request.done && count(S.request.id) >= S.request.n) { symbol(x, "❗", f.x * T, f.y * T - 92, 20); } }));
    pets.forEach(p => add(p.y * T, () => { animal(x, p.a.k, p.x * T, p.y * T, p.face, p.walk, t); if (p.a.ready) { symbol(x, ITEMS[ANIMALS[p.a.k].gives].icon, p.x * T, p.y * T - 58 + Math.sin(t * 3) * 3, 18); } }));
    if (pet) add(pet.y * T, () => animal(x, S.pet, pet.x * T, pet.y * T, pet.face, pet.walk, t));
  } else if (inHome) { drawHome(x, add); add(pet.y * T, () => animal(x, S.pet, pet.x * T, pet.y * T, pet.face, pet.walk, t)); }
  else cave.grumps.forEach(g => add(g.y * T, () => animal(x, "grump", g.x * T, g.y * T, g.face || 1, g.walk, t)));
  add(me.y * T, () => {
    const h = held(), a = me.act / 0.3; person(x, me.x * T, me.y * T, me.dir, me.walk, { ...S.look, legs: "#4a5a8a" }, a);
    if (h.item && !me.act) { symbol(x, ITEMS[h.item].icon, me.x * T, me.y * T - 106, 24); }
    if (h.tool && (me.act > 0 || fishing)) { const s = me.dir === 1 ? -1 : 1, down = fishing ? 0 : (1 - a) * 24, art = toolArt(h.tool), px = snap(me.x * T + s * 27), py = snap(me.y * T - 69 + down); x.save(); x.translate(px, py); x.scale(s, 1); x.drawImage(art, -24, -24, 48, 48); x.restore(); }
  });
  // Corner marks round the square you're pointing at
  const f = front(), h = held(); if (!fishing && !inHome && (h.tool || (h.item && (ITEMS[h.item].seed || ITEMS[h.item].place || h.item === "acorn")))) targets(h.tool === "hoe" || h.tool === "can" ? S.tools[h.tool] : 0, f).forEach(q => { [[0, 0, 1, 1], [45, 0, -1, 1], [0, 45, 1, -1], [45, 45, -1, -1]].forEach(([i, y, u, v]) => { x.fillStyle = "#fff6d0"; for (let k = 0; k < 4; k++) { x.fillRect(q.x * T + i + u * k * 3, q.y * T + y, 3, 3); x.fillRect(q.x * T + i, q.y * T + y + v * k * 3, 3, 3); } }); });
  list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  parts.forEach(p => { x.globalAlpha = Math.min(1, p.life * 3); if (p.heart) { symbol(x, "💗", p.x * T, p.y * T, 18); } else pdot(x, p.x * T, p.y * T, p.r, p.c); x.globalAlpha = 1; });
  if (fishing) drawFishing(x);
  x.restore();
  if (!inCave && S.rain) { x.strokeStyle = "#dff0ffa0"; x.lineWidth = 2; for (let i = 0; i < 130; i++) { const a = (i * 137.5 + t * (S.season === 3 ? 30 : 120)) % vw, b = (i * 71.3 + t * (S.season === 3 ? 70 : 700)) % vh; if (S.season === 3) pdot(x, a + Math.sin(t + i) * 12, b, 2.5 + i % 3, "#fff"); else { x.fillStyle = "#cfe8ffb0"; x.fillRect(snap(a), snap(b), 3, 9); x.fillRect(snap(a) + 3, snap(b) + 9, 3, 6); } } }
  // Petals, seeds or leaves drifting on the wind
  if (!inCave && !S.rain && S.season < 3) for (let i = 0; i < 16; i++) { const a = (i * 211 + t * (26 + i % 5 * 6)) % (vw + 40) - 20, b = (i * 137 + t * (16 + i % 3 * 7) + Math.sin(t * 1.4 + i) * 22) % (vh + 20); x.fillStyle = [["#ffd3dc", "#f3a9c4"], ["#fffbe0", "#d8f0a0"], ["#ee9834", "#ba4832"]][S.season][i % 2]; x.fillRect(snap(a), snap(b), Math.sin(t * 3 + i) > 0 ? 6 : 3, 3); }
  drawNight(place === "cave", inHome);
  if (fade > 0) { x.fillStyle = "#1e1432"; for (let j = 0; j < vh; j += 9) for (let i = 0; i < vw; i += 9) if (hash(i / 9, j / 9) < fade * 1.1) x.fillRect(i, j, 9, 9); }   // the picture breaks up into little squares
}
// Trees go see-through when you walk behind them, so you can always see yourself
function putTree(x, a, px, py, wob = 0) { if (Math.abs(me.x * T - px - 24) < 50 && me.y * T < py + 36 && me.y * T > py - 105) x.globalAlpha = 0.35; put(x, a, px - 48 + wob, py - 146); x.globalAlpha = 1; }
// In spring, one tree in five is covered in pink blossom
const blossom = (x, y) => S.season === 0 && hash(x, y) < 0.2 ? 2 : 0;
function drawFishing(x) {
  const F = fishing, a = F.x * T, b = F.y * T + Math.sin(t * 3) * 3 + (F.s === "bite" ? 6 : 0), cx = snap(me.x * T + (me.x * T - cam.x > vw - 200 ? -120 : 120)), cy = snap(me.y * T - 60);
  pline(x, me.x * T + (me.dir === 1 ? -42 : 42), me.y * T - 80, a, b, 16, "#ffffff");
  pdot(x, a, b, 9, EDGE); x.fillStyle = "#e84a3a"; x.fillRect(snap(a) - 6, snap(b) - 3, 12, 6); x.fillStyle = "#ffffff"; x.fillRect(snap(a) - 6, snap(b) - 6, 12, 3);
  if (F.s === "bite") symbol(x, "❗", cx, cy + 40);
  if (F.s !== "play") return;
  // The ring: work out the colour of every pixel from how far round the circle it is
  for (let j = -20; j < 20; j++) for (let i = -20; i < 20; i++) {
    const d = Math.hypot(i + 0.5, j + 0.5); if (d > 20) continue; const an = Math.atan2(j + 0.5, i + 0.5), off = Math.abs(((an - F.zone) % 6.283 + 9.425) % 6.283 - 3.1416);
    x.fillStyle = d > 19 ? EDGE : d > 18 ? "#d6a05c" : d > 12 ? off < F.size / 2 ? (d > 16.5 ? "#c0f080" : "#6cc83c") : (d > 16.5 ? "#8a5434" : "#6a3f28") : d > 11 ? EDGE : (i + j * 3) % 11 === 0 ? "#6ab4e8" : "#3f8fd0"; x.fillRect(cx + i * PX, cy + j * PX, PX, PX);
  }
  const mx = cx + Math.cos(F.a) * 45, my = cy + Math.sin(F.a) * 45; pdot(x, mx, my, 12, EDGE); pdot(x, mx, my, 9, "#ffffff");
  symbol(x, F.hits ? "🐟" : "🌧", cx, cy + 4);
  for (let i = 0; i < 3; i++) { pdot(x, cx - 18 + i * 18, cy + 72, 9, EDGE); pdot(x, cx - 18 + i * 18, cy + 72, 6, i < F.hits ? "#6cc83c" : "#f4e4c0"); }
  for (let i = 0; i < F.miss; i++) { pdot(x, cx - 9 + i * 18, cy + 90, 6, "#e8324a"); }
}
// Night time: a dark sheet with soft holes cut in it wherever there's a light
const dark = document.createElement("canvas"), dc = dark.getContext("2d");
function drawNight(inCave, inHome) {
  const h = S.time / 60, n = inHome ? (h > 18 || h < 6.3 ? 0.34 : 0) : inCave ? 0.55 : Math.max(0, Math.min(0.66, (h - 17.5) / 3 * 0.66)) + (h < 7 ? (7 - h) * 0.18 : 0) + (S.rain && S.season < 3 ? 0.13 : 0); if (n < 0.02) return;
  const q = 1 / PX; dark.width = Math.ceil(vw * q); dark.height = Math.ceil(vh * q); dc.scale(q, q); dc.fillStyle = inCave ? "rgba(20,10,40," + n + ")" : h > 17 && h < 19.5 ? `rgba(${90 - (h - 17) * 26},40,${60 + (h - 17) * 12},${n})` : "rgba(24,26,84," + n + ")"; dc.fillRect(0, 0, vw, vh); dc.globalCompositeOperation = "destination-out";
  const lights = [], hole = (a, b, r, s = 1) => { a -= cam.x; b -= cam.y; if (a < -r || b < -r || a > vw + r || b > vh + r) return; const g = dc.createRadialGradient(a, b, 0, a, b, r); steps(g, 7, v => "rgba(0,0,0," + (s * v).toFixed(3) + ")"); dc.fillStyle = g; dc.fillRect(a - r, b - r, r * 2, r * 2); lights.push([a, b, r]); };
  hole(me.x * T, me.y * T - 25, inCave ? 260 : 130, inCave ? 0.95 : 0.55);
  if (inHome) { hole(home.mid * T, 3 * T, 230 + Math.sin(t * 9) * 6, 0.95); hole(2.5 * T, 2.6 * T, 130, 0.8); }
  else if (!inCave && h > 17) { LAMPS.forEach(([i, y]) => hole(i * T + 24, y * T - 26, 150)); Object.entries(BUILDINGS).forEach(([, b]) => { if (!b.mine) [1, b.w - 1].forEach(i => hole((b.x + i) * T, (b.y + b.h) * T - 52, 72, 0.9)); }); for (const [k, o] of Object.entries(S.objs)) if (o.k === "lantern") { const [i, y] = k.split(",").map(Number); hole(i * T + 24, y * T, 135); } if (S.queens.length) hole(84.5 * T, 20 * T, 120 + S.queens.length * 32, 0.9); }
  ctx.drawImage(dark, 0, 0, vw, vh);
  if (!inCave && h > 17) { ctx.globalCompositeOperation = "lighter"; lights.slice(1).forEach(([a, b, r]) => { const g = ctx.createRadialGradient(a, b, 0, a, b, r * 0.7); steps(g, 6, v => "rgba(255,180,70," + (0.24 * v).toFixed(3) + ")"); ctx.fillStyle = g; ctx.fillRect(a - r, b - r, r * 2, r * 2); }); ctx.globalCompositeOperation = "source-over"; if (!inHome && S.season === 1 && h > 19) for (let i = 0; i < 26; i++) pdot(ctx, (i * 173 + Math.sin(t * 0.5 + i) * 40) % vw, (i * 97 + Math.cos(t * 0.4 + i * 2) * 40) % vh, 2.4, "rgba(230,255,120," + (0.5 + Math.sin(t * 2 + i) * 0.5) + ")"); }
}

// ================= Title and making your farmer =================
let draft = null;
function drawTitle() {
  // Sky in stripes, puffy clouds and three rows of hills, all in whole pixels
  const x = ctx, sky = ["#5aa8e0", "#74b8e8", "#8ec8ee", "#a8d6f0", "#c4e2ee", "#e0ecdc", "#f8ecc4"]; for (let y = 0; y < vh; y += 3) { const v = y / (vh * 0.62) * 6, i = Math.min(6, Math.floor(v)); x.fillStyle = sky[i]; x.fillRect(0, y, vw, 3); if (i < 6 && v - i > 0.8) { x.fillStyle = sky[i + 1]; for (let k = y / 3 % 2 * 3; k < vw; k += 6) x.fillRect(k, y, 3, 3); } }
  for (let i = 0; i < 6; i++) { const a = (i * 260 + t * 9) % (vw + 260) - 130, b = 50 + (i * 67) % 150; [["#b8d4ec", 6], ["#ffffff", 0]].forEach(([k, o]) => [[0, 0, 32], [30, 9, 22], [-30, 9, 21]].forEach(p => pdot(x, a + p[0], b + p[1] + o, p[2], k, p[2] * 0.66))); }
  ["#a4d47c", "#80c05a", "#5ea648"].forEach((c, i) => { for (let a = 0; a < vw; a += 3) { const y = snap(vh * (0.56 + i * 0.13) + Math.sin(a * 0.006 + i * 2) * 28 + noise(a / 12, i) * 9); x.fillStyle = c; x.fillRect(a, y, 3, vh - y); x.fillStyle = shade(c, 0.3); x.fillRect(a, y, 3, 3); if (hash(a, i) < 0.2) { x.fillStyle = shade(c, -0.25); x.fillRect(a, y + 12 + snap(hash(i, a) * 90), 3, 6); } } });
  [[0.03, 1], [0.1, 0], [0.19, 1], [0.8, 1], [0.89, 0], [0.97, 1], [0.15, 0], [0.84, 0]].forEach(([a, k], i) => put(x, treeArt(k || 2, 0), vw * a - 72, vh - (i > 5 ? 235 : 265 + i % 2 * 20))); for (let a = 0; a < vw; a += 46) put(x, cropArt(["tulip", "sunflower", "aster"][a / 46 % 3 | 0], 1), a, vh - 90); for (let i = 0; i < 9; i++) bee(x, vw * (0.5 + Math.cos(t * 0.3 + i * 0.7) * 0.44), vh * (0.45 + Math.sin(t * 0.5 + i * 1.9) * 0.3), t + i, 2);
}
function openTitle() {
  const s = loadSave();
  panel("<h1>🐝 Honeybrook Farm</h1><p>Leave the noisy city behind! Great-Aunt Hattie has set sail around the world, and her old farm is yours to look after. Grow crops, make friends, and solve a mystery: <b>where have all the bees gone?</b></p>" + (s ? btn("▶ Carry on (" + safe(s.name) + ", " + SEASONS[s.season] + " day " + s.day + ")", () => start(s)) : "") + btn("🌱 New farm", () => { draft = freshSave(); draft.look.style = "short"; openMaker(!!s); }, s ? "alt" : "") + '<p><a href="../index.html">← Back to the arcade</a></p>');
}
function openMaker(had) {
  const L = draft.look, keep = () => { ["name", "petName"].forEach(i => { const e = el("in-" + i); if (e) draft[i] = e.value.trim().slice(0, 14) || freshSave()[i]; }); };
  const sw = (k, cs) => cs.map(c => { const id = "a" + actN++; acts[id] = () => { keep(); L[k] = c; openMaker(had); }; return '<button class="swatch' + (L[k] === c ? " on" : "") + '" style="background:' + c + '" data-act="' + id + '" aria-label="colour ' + c + '"></button>'; }).join(""), op = (o, k, v, n) => btn(n, () => { keep(); o[k] = v; openMaker(had); }, o[k] === v ? "" : "alt");
  panel('<h2>Who are you?</h2><div class="who"><canvas id="face" width="156" height="204"></canvas><div>Name <input type="text" id="in-name" maxlength="14" value="' + safe(draft.name) + '"><h3>Skin</h3>' + sw("skin", ["#fae0c0", "#f0c090", "#c88a5a", "#8a5a3c", "#5a3a28"]) + "<h3>Hair</h3>" + sw("hair", ["#2b1d1a", "#6a3a1a", "#c87a30", "#ffcf5a", "#c8402a", "#5a7ae0", "#e070c0"]) + "</div></div><h3>Hair style</h3>" + [["short", "Short"], ["long", "Long"], ["bun", "Bun"], ["pigtails", "Pigtails"], ["curly", "Curly"], ["wild", "Wild"]].map(o => op(L, "style", o[0], o[1])).join("") + "<h3>Top</h3>" + sw("top", ["#3a86c8", "#e85a4a", "#6ab84a", "#ffb01f", "#8a5ac0", "#f08aa0", "#4a4a5a"]) + " " + op(L, "hat", true, "👒 Hat") + op(L, "hat", false, "No hat") + "<h3>Your pet</h3>" + op(draft, "pet", "dog", "🐶 Dog") + op(draft, "pet", "cat", "🐱 Cat") + ' called <input type="text" id="in-petName" maxlength="14" value="' + safe(draft.petName) + '"><p>' + btn("🎈 Start!", () => { keep(); const go = () => { const s = draft; S = s; S.map2 = true; buildFixed(); scatter(); newRequest(); start(s, true); }; if (had) panel("<h2>Start again?</h2><p>This will replace the farm you've already got.</p>" + btn("Yes, new farm", go) + btn("No, go back", openTitle, "alt")); else go(); }) + btn("Back", openTitle, "alt") + "</p>");
  bigFace(el("face"), { ...L, legs: "#4a5a8a" });
}
// The valley grew, so farms saved before that need their trees and rocks moving along
function moveOldFarm() {
  const old = S.objs, fresh = !Object.keys(old).length; S.map2 = true; buildFixed(); if (fresh) return; S.objs = {};
  for (const [k, o] of Object.entries(old)) { const [x, y] = k.split(",").map(Number), nx = x >= 43 ? x + 26 : x; if ((x < 34 || x >= 43) && canPlace(nx, y)) S.objs[key(nx, y)] = o; else if (ITEMS[o.k] && ITEMS[o.k].place) give(o.k, 1, true); }
  scatter(37, 67); S.x = me.x = 10.5; S.y = me.y = 9.5;
}
// Tell a story one page at a time
function story(pages, after) {
  const [p, ...rest] = pages;
  panel('<div class="story">' + ico(p[0]) + "<h2>" + p[1] + "</h2><p>" + p[2] + "</p>" + closeBtn("Next ▶") + "</div>", () => rest.length ? story(rest, after) : after());
}
// Hattie sends a postcard at the start of each new season
const POSTCARDS = [
  "I've been round the whole world once, and I liked it so much I'm going again! Is my old hoe behaving itself?", "It's so hot here that my hat has gone to sleep. Plant sunflowers for me. Bees can't resist them.",
  "I met an octopus who plays the drums. Eight arms! Enter the Harvest Show, won't you? I never won. I blame the judges.", "I can see icebergs from my window. Even in the snow, some flowers grow. The Frost Queen always loved those best.",
];
function start(s, isNew) {
  S = s; place = "valley"; cave = null; me.x = S.x; me.y = S.y; land = null; if (!s.map2) { moveOldFarm(); } if (!s.tidy) { s.tidy = true; for (const k of Object.keys(S.objs)) { const [x, y] = k.split(",").map(Number); if (inTown(x, y) && ["tree", "weed", "rock", "log"].includes(S.objs[k].k)) delete S.objs[k]; } }
  buildFixed(); zone = zoneAt(me.x, me.y); if (blocked(me.x, me.y)) { me.x = 10.5; me.y = 9.5; zone = "farm"; } placeFolk(); placeAnimals(); if (!S.request) newRequest();
  el("hud").hidden = false; panelOpen = false; el("panel").hidden = true; onClose = null; acts = {}; choose(0); hud(); store();
  if (isNew) story([
    ["🏙️", "The big city", "Every day is the same. You sort parcels under a buzzing light, on the 40th floor of a tall grey building. The only green thing you ever see is the traffic light."],
    ["💌", "A postcard", "Then one morning, a parcel arrives with <b>your</b> name on it. Inside are a rusty key, a jar with one last spoon of honey, and a postcard:<br><br>“Dear " + safe(S.name) + ", I'm off to sail around the world at last! My farm in Honeybrook needs somebody kind. It's a bit of a mess. So was I, when I started. Love, Great-Aunt Hattie.”"],
    ["🎈", "Up and away", "You put down the parcels, pack one bag, and take " + safe(S.petName) + " along in a second-hand balloon. It gets you to Honeybrook. Just."],
    ["🐝", "Honeybrook", "“Hattie's family! At last!” says Professor Quill. “This valley used to hum with bees, but one winter all six queens flew away, and the Great Hive Tree went dark. If you bring this farm back to life… maybe they'll come home.”"],
  ], () => panel("<h2>🌱 First things to do</h2><p>1. Dig some soil with your hoe (<b>1</b>, then <b>Space</b>)<br>2. Plant your seeds (<b>6</b>)<br>3. Water them (<b>2</b>) every day<br>4. Clear the mess: axe (<b>3</b>) for trees and logs, hammer (<b>4</b>) for rocks<br>5. Go into your house and sleep in your bed</p><p>Walk with <b>WASD</b> or the arrows. Press <b>E</b> to talk and open things. To reach the village, follow the path east off the edge of your farm, then go along the lane and over the bridge.</p>" + closeBtn("Let's go!")));
}
el("panel").addEventListener("click", e => { if (e.target === el("panel") && S) closePanel(); });
addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  if (panelOpen) { if (e.code === "Escape" && S) closePanel(); return; }
  if (!S || e.ctrlKey || e.metaKey || e.altKey) return;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (e.code === "Space") { if (!e.repeat || !fishing) useHeld(front()); }
  if (e.repeat) return;
  if (e.code === "KeyE") { if (fishing) { fishPress(); return; } const a = action(front()); if (a) a[1](); }
  if (/^Digit[1-9]$/.test(e.code)) choose(+e.code[5] - 1);
  if (e.code === "KeyB" || e.code === "Tab") openBag(); if (e.code === "KeyJ") openJournal();
  if (e.code === "KeyM") { S.music = !S.music; toast(S.music ? "🎵 Music on" : "🔇 Music off"); }
});
addEventListener("keyup", e => keys[e.code] = false);
addEventListener("blur", () => Object.keys(keys).forEach(k => keys[k] = false));
addEventListener("wheel", e => { if (S && !panelOpen) choose(sel + Math.sign(e.deltaY)); }, { passive: true });
canvas.addEventListener("mousedown", e => {
  if (!S || panelOpen) return; if (fishing) { fishPress(); return; }
  // Turn to face where you clicked, then use what you're holding
  const wx = (e.clientX / zoom + cam.x) / T, wy = (e.clientY / zoom + cam.y) / T, dx = wx - me.x, dy = wy - me.y + 0.3; me.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 1 : 2 : dy < 0 ? 3 : 0;
  const c = { x: Math.floor(wx), y: Math.floor(wy) }, f = Math.max(Math.abs(c.x - Math.floor(me.x)), Math.abs(c.y - Math.floor(me.y))) <= 1 ? c : front(), s = place === "valley" && S.soil[key(f.x, f.y)];
  if (s && s.crop && ripe(s.crop)) harvest(key(f.x, f.y), f); else useHeld(f);
});
addEventListener("beforeunload", store);

buildMap();
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!window.BP.hold) tick(dt); draw(); requestAnimationFrame(frame); }
window.BP = {};   // used by the test robot
openTitle();
requestAnimationFrame(frame);
