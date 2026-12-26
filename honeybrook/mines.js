// The mines: big twisty floors, monsters, swords, bombs, a lift, and prize chests on the way down.

const THEMES = {
  earth: { name: "Dusty Tunnels", g: "#96714e", w: "#6e4e3a", glow: "#ffd08a", foes: ["blob", "blob", "bat", "crab"] }, moss: { name: "Mossy Depths", g: "#6f7f56", w: "#46583e", glow: "#b8f07a", foes: ["moss", "beetle", "bat", "beetle"] },
  ice: { name: "Frozen Halls", g: "#9cbcd2", w: "#54769a", glow: "#c8f4ff", foes: ["frost", "wisp", "icebat", "frost"] }, gem: { name: "Crystal Caverns", g: "#80699a", w: "#4e3a70", glow: "#e8a8ff", foes: ["bones", "gemcrab", "wisp", "bones"] },
  fire: { name: "Fiery Deep", g: "#704848", w: "#4a262c", glow: "#ff9a4a", foes: ["ember", "soot", "soot", "firebat", "ember"] }, ruins: { name: "Sunstone Ruins", g: "#cda066", w: "#966a3a", glow: "#ffe07a", foes: ["sand", "bones", "beetle", "sand"] },
};
const themeFor = (kind, f) => kind === "hollow" ? "hollow" : kind === "bramble" ? "thorn" : kind === "ruins" ? "ruins" : kind === "fire" ? "fire" : ["earth", "moss", "ice", "gem", "fire"][Math.min(4, Math.floor((f - 1) / 20))];
const BOTTOM = 100, LAST_FLOOR = kind => kind === "glow" ? BOTTOM : kind === "hollow" ? HUSH_FLOOR : kind === "bramble" ? DEEP_FLOOR : 60;
// What hurts, how fast it is, and what it leaves behind. look: which drawing, and in what colour
const FOES = {
  blob: { name: "Green Blob", look: "blob", k: "#7ac84a", hp: 12, dmg: 6, sp: 3.2, go: "hop", drop: [["goo", 0.7]] }, moss: { name: "Moss Blob", look: "blob", k: "#3f9a7a", hp: 15, dmg: 8, sp: 3.4, go: "hop", drop: [["goo", 0.8]] }, frost: { name: "Frost Blob", look: "blob", k: "#7ac8f0", hp: 16, dmg: 8, sp: 3.2, go: "hop", drop: [["goo", 0.8]] },
  ember: { name: "Ember Blob", look: "blob", k: "#f06a2a", hp: 18, dmg: 10, sp: 3.8, go: "hop", drop: [["goo", 0.8], ["ash", 0.3]] }, sand: { name: "Sand Blob", look: "blob", k: "#e0b050", hp: 16, dmg: 9, sp: 3.4, go: "hop", drop: [["goo", 0.8]] },
  bat: { name: "Cave Bat", look: "bat", k: "#7a5a9a", hp: 8, dmg: 6, sp: 3, go: "fly", drop: [["batwing", 0.6]] }, icebat: { name: "Ice Bat", look: "bat", k: "#8ab8e0", hp: 10, dmg: 7, sp: 3.2, go: "fly", drop: [["batwing", 0.6]] }, firebat: { name: "Fire Bat", look: "bat", k: "#d8482a", hp: 11, dmg: 9, sp: 3.5, go: "fly", drop: [["batwing", 0.6], ["ash", 0.3]] },
  crab: { name: "Rock Crab", look: "crab", k: "#8683a3", hp: 18, dmg: 8, sp: 2, go: "hide", drop: [["crabshell", 0.7], ["stone", 0.6]] }, gemcrab: { name: "Crystal Crab", look: "crab", k: "#c88af0", hp: 24, dmg: 10, sp: 2.2, go: "hide", drop: [["crabshell", 0.7], ["crystal", 0.08]] },
  beetle: { name: "Horned Beetle", look: "beetle", k: "#3a6a8a", hp: 16, dmg: 9, sp: 4.6, go: "charge", drop: [["crabshell", 0.4], ["copper", 0.4]] }, wisp: { name: "Chill Wisp", look: "wisp", k: "#c8e8ff", hp: 12, dmg: 9, sp: 1.6, go: "ghost", drop: [["wispdust", 0.7]] },
  bones: { name: "Rattlebones", look: "bones", k: "#f0e8d0", hp: 20, dmg: 10, sp: 2, go: "walk", drop: [["oldbone", 0.7]] }, soot: { name: "Sootling", look: "soot", k: "#3a3040", hp: 5, dmg: 6, sp: 3.4, go: "walk", drop: [["ash", 0.5]] },
};
thing("goo", "Blob Goo", 8, (q, B) => { B(9, 11, 7, 5, "#7ac84a"); B(6, 8, 3, 2, "#a8e878"); q(12, 9, 2, 2, "#d8ffb0"); }); thing("batwing", "Bat Wing", 18, q => { for (let i = 0; i < 12; i++) q(3 + i, 4 + Math.floor(i / 3), 1, 9 - Math.abs(i % 4 - 2) - (i >> 2), "#7a5a9a"); q(3, 3, 12, 1, "#a888c8"); });
thing("crabshell", "Rocky Shell", 26, (q, B) => { B(9, 11, 7, 5, "#8683a3"); q(5, 7, 5, 2, "#d6d5e0"); [6, 10, 13].forEach(x => q(x, 10, 1, 5, "#5a5678")); }); thing("wispdust", "Wisp Dust", 40, q => [[5, 4], [11, 6], [8, 10], [4, 12], [13, 12], [9, 14]].forEach(([x, y], i) => { q(x, y, 2, 2, i % 2 ? "#c8e8ff" : "#ffffff"); q(x - 1, y + 1, 4, 1, "#9ac8f0"); }));
thing("oldbone", "Old Bone", 32, q => { for (let i = 0; i < 8; i++) q(5 + i, 12 - i, 2, 2, "#f0e8d0"); [[3, 12], [5, 14], [12, 3], [14, 5]].forEach(([x, y]) => q(x, y, 3, 3, "#fff8e8")); }); thing("ash", "Magic Ash", 30, (q, B) => { B(9, 13, 7, 3, "#4a4050"); B(9, 11, 4, 2, "#6a5a70"); q(7, 9, 2, 2, "#ff9a4a"); q(11, 12, 1, 1, "#ffd08a"); });

// ================= Swords =================
const SWORDS = [["Rusty Sword", 5, "#a88a78", "#d0b8a0"], ["Copper Cutlass", 9, "#e8782a", "#ffc090"], ["Silver Sabre", 15, "#c8d8ec", "#ffffff"], ["Starlight Blade", 24, "#ffd63a", "#fffbd0"], ["Sunfire Sword", 38, "#ff5a2a", "#ffe07a"]];
const SWORD_COST = [null, { coins: 800, copperbar: 5 }, { coins: 3000, silverbar: 5, crabshell: 5 }, { coins: 9000, starbar: 5, wispdust: 8 }, { coins: 25000, starbar: 10, emberstone: 8, oldbone: 10 }];
SWORDS.forEach(([name, dmg, k, hi], i) => { thing("sword" + i, name, 0, q => { for (let j = 0; j < 10; j++) { q(6 + j, 11 - j, 2, 2, k); q(6 + j, 11 - j, 1, 1, hi); } q(3, 9, 6, 2, "#5a3a24"); q(6, 10, 2, 5, "#5a3a24"); q(2, 14, 3, 2, "#8a5230"); q(3, 13, 3, 2, "#8a5230"); if (i > 2) q(15, 1, 2, 2, "#fff"); }, { about: "Hold it and press Space to swing", weapon: i + 1 }); });
const swordNow = () => SWORDS.findLastIndex((s, i) => count("sword" + i));
// Before your first trip down a mine, Boaz gives you a sword
function swordGift(after) {
  story([
    ["🔨", "Boaz puts down his hammer", "“You're off to the mines? With a <b>watering can</b>?” Boaz shakes his head. “There are monsters down there. Blobs. Bats. Rocks that turn out to be crabs. Wait there.”"],
    [ITEMS.sword0.icon, "A sword of your own", "He takes something down from above the forge and blows the dust off. “It's a bit rusty, but so am I. This was my first sword. <b>Now it's yours.</b>”"],
    ["💗", "Boaz's rules", "“Hold it and press <b>Space</b> to swing. Take a snack. And if your hearts get low, <b>climb out!</b> Bring me ore and I'll make you a better one.”"],
  ], () => { getSword(0); playJingle(); store(); toast("You got the <b>" + SWORDS[0][0] + "</b>! It's in your bag."); if (after) after(); });
}
// Things to make for the mines
const KIT = { popper: { goo: 3, copper: 2, stone: 3 }, bigpopper: { goo: 5, ash: 2, silver: 2 }, tonic: { goo: 2, mushroom: 1, fibre: 3 }, bigtonic: { wispdust: 2, honey: 1, mushroom: 2 } };
thing("popper", "Rock Popper", 20, (q, B) => { B(9, 11, 5, 5, "#e8485a"); q(6, 8, 2, 3, "#ffa8b0"); q(9, 3, 1, 4, "#c8b090"); q(10, 2, 2, 2, "#ffd63a"); }, { about: "Boom! Breaks the rocks close by. Hold it and press Space" }); thing("bigpopper", "Mega Popper", 60, (q, B) => { B(9, 10, 7, 7, "#3a3048"); q(4, 7, 3, 4, "#8a7e9a"); q(9, 1, 1, 3, "#c8b090"); q(10, 0, 3, 3, "#ff9a2a"); q(7, 9, 5, 3, "#ffd63a"); }, { about: "A much bigger boom! Stand well back" });
thing("tonic", "Healing Tonic", 30, q => { q(7, 2, 4, 3, "#a5683c"); q(6, 5, 6, 2, "#ffc8d0"); q(4, 7, 10, 9, "#e8485a"); q(4, 7, 2, 9, "#ff9aa8"); q(8, 9, 2, 5, "#fff"); q(7, 11, 4, 1, "#fff"); }, { about: "+50 health", heal: 50 }); thing("bigtonic", "Super Tonic", 90, q => { q(7, 1, 4, 3, "#a5683c"); q(6, 4, 6, 2, "#e0c8ff"); q(3, 6, 12, 11, "#8a4ac0"); q(3, 6, 2, 11, "#c89af0"); q(8, 8, 2, 7, "#fff"); q(6, 11, 6, 1, "#fff"); }, { about: "Fills up all your health", heal: 999 });
MAKE["Mining kit"] = KIT;

// ================= Health =================
const maxHp = () => 100 + Math.min(100, Math.floor(S.deepest / 10) * 10), hpNow = () => Math.min(maxHp(), S.hp ?? maxHp());
function heal(n) { S.hp = Math.min(maxHp(), hpNow() + n); }
function floatNum(x, y, text, k) { if (cave) (cave.nums = cave.nums || []).push({ x, y, text, k, life: 0.9 }); }
function hurtMe(n, dx, dy) {
  if (me.safe > 0 || !cave) return; n = Math.max(1, Math.round(n * rnd(0.85, 1.2) * (gear("shield") ? 0.7 : 1) * (kitOn("armour") ? 0.75 : 1))); S.hp = Math.max(0, hpNow() - n); me.safe = 0.9; playBonk(); floatNum(me.x, me.y - 1.4, "-" + n, "#ff5a5a"); for (let i = 0; i < 5; i++) moveThing(me, dx * 0.12, dy * 0.12);
}
function faint() {
  if (charmSaves()) return;
  const lost = Math.min(1000, Math.floor(S.coins * 0.1)), floor = cave.floor; leaveCave(); S.coins -= lost; S.hp = null; me.x = 10.5; me.y = 9; zone = "farm"; S.x = me.x; S.y = me.y;
  panel("<h2>😵 Knocked out!</h2><p>The monsters on floor " + floor + " were too much for you. Boaz found you at the bottom of the ladder and carried you home." + (lost ? " You dropped 🪙 " + lost.toLocaleString() + " on the way." : "") + "</p><p>Take some food or a Healing Tonic next time, and try a better sword!</p>" + closeBtn("Thank you, Boaz"), () => { if (!linked) return sleep(); S.energy = Math.min(S.energy, S.max / 2); toast("😴 You have a rest at home. Your friend is still out there!"); });
}

// ================= Digging out a floor =================
function digFloor(w, h, arena) {
  const open = new Set(), oval = (cx, cy, rx, ry) => { for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(h - 3, cy + ry); y++) for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(w - 3, cx + rx); x++) if (Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1) open.add(key(x, y)); };
  const hall = (a, b) => { const go = (x, y) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (x + i > 1 && y + j > 1 && x + i < w - 2 && y + j < h - 2) open.add(key(x + i, y + j)); }; let [x, y] = a; const side = Math.random() < 0.5; const xs = () => { while (x !== b[0]) { go(x, y); x += Math.sign(b[0] - x); } }, ys = () => { while (y !== b[1]) { go(x, y); y += Math.sign(b[1] - y); } }; side ? (xs(), ys()) : (ys(), xs()); go(x, y); };
  let sx = Math.floor(rnd(6, w - 6)); if (arena) { sx = w >> 1; oval(w / 2 - 0.5, h / 2, w / 2 - 2, h / 2 - 2); }
  else { oval(sx, 5, 4, 3); let last = [sx, 5]; const n = 4 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const c = [Math.floor(rnd(4, w - 5)), Math.floor(rnd(5, h - 4))]; oval(c[0], c[1], rnd(2.5, 5.5), rnd(2, 4)); hall(last, c); if (Math.random() < 0.6) last = c; } }
  const sy = 3; for (let y = sy; y < sy + 3; y++) for (let x = sx - 2; x <= sx + 2; x++) open.add(key(x, y)); return { open, sx, sy };
}
// Can you still get everywhere if these squares are blocked?
function allJoined(open, shut, from) { const seen = new Set([from]), q = [from]; while (q.length) { const [x, y] = q.pop().split(",").map(Number); for (const [a, b] of DIRS) { const k = key(x + a, y + b); if (open.has(k) && !shut.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } } return seen.size === open.size - [...shut].filter(k => open.has(k)).length; }
function oreFor(kind, f) {
  if (kind !== "glow") { const o = CAVES[kind].ores; return o[Math.floor(Math.pow(Math.random(), 1.4) * Math.min(o.length, 3 + Math.floor(f / 2)))]; }
  const L = [["copper", f < 20 ? 14 : 5], ["silver", f < 8 ? 1 : f < 40 ? 9 : 6], ["star", f < 25 ? 0 : f < 60 ? 5 : 9], ["ruby", f < 5 ? 0 : 1.6], ["sapphire", f < 15 ? 0 : 1.6], ["crystal", f < 40 ? 0 : 1.4], ["emberstone", f < 80 ? 0 : 2], ["mystery", 1.6]]; let r = Math.random() * L.reduce((a, l) => a + l[1], 0); for (const [id, n] of L) if ((r -= n) <= 0) return id; return "copper";
}
const BOSSES = { glow: ["King Blob", 30, 750, "#5ab048", "#c8f090"], ruins: ["The Great Sand Blob", 10, 420, "#d8a850", "#fff0b0"], fire: ["The Magma Blob", 10, 620, "#d8482a", "#ffc04a"] };
const bossHere = (kind, f) => BOSSES[kind] && BOSSES[kind][1] === f && (!S.bosses[kind] || today() - S.bosses[kind] >= 7);
function enterCave(floor, kind = cave ? cave.kind : "glow") {
  floor = Math.max(1, Math.min(LAST_FLOOR(kind), floor)); place = "cave"; fishing = null; if (riding) hopOff(true);
  const boss = bossHere(kind, floor), w = boss ? 22 : 22 + Math.floor(Math.random() * 11), h = boss ? 16 : 16 + Math.floor(Math.random() * 7), { open, sx, sy } = digFloor(w, h, boss), objs = {}, foes = [], theme = themeFor(kind, floor), T1 = THEMES[theme], shut = new Set(), home0 = key(sx, sy + 1), far = (x, y) => Math.hypot(x - sx, y - sy - 1);
  objs[key(sx, sy)] = { k: "exit" }; const fixedIn = (x, y, o) => { objs[key(x, y)] = o; shut.add(key(x, y)); }; if (kind !== "hollow" && (floor === 1 || floor % 5 === 0)) fixedIn(sx + 2, sy, { k: "lift" });
  if (kind === "glow" && floor % 10 === 0 && !S.mineGot[floor] && !boss) fixedIn(sx - 2, sy, { k: "prize" });
  const cells = [...open].map(k => k.split(",").map(Number)), spot = min => { for (let i = 0; i < 80; i++) { const [x, y] = pick(cells); if (far(x, y) > min && !objs[key(x, y)]) return [x, y]; } return null; };
  if (theme === "fire") for (let i = 0; i < 40; i++) { const p = spot(3); if (!p) break; const k = key(...p); shut.add(k); if (allJoined(open, shut, home0)) objs[k] = { k: "lava" }; else shut.delete(k); if (Object.values(objs).filter(o => o.k === "lava").length > 13) break; }
  if (kind === "bramble") deepRoom(floor, boss, { objs, open, shut, home0, spot, fixedIn, sx, sy });
  const seed = Math.random() * 99; for (const [x, y] of cells) { const k = key(x, y); if (objs[k] || far(x, y) < 2.3 || boss && far(x, y) < 11 && Math.random() < 0.95) continue; const thick = noise(x / 3 + seed, y / 3); if (Math.random() < (boss ? 0.3 : 0.1 + thick * 0.42)) objs[k] = { k: "rock", th: theme, hp: 2 + Math.floor(floor / 9), ore: Math.random() < 0.2 ? oreFor(kind, floor) : undefined }; else if (!boss && Math.random() < 0.022) objs[k] = { k: "crate", v: Math.floor(Math.random() * 3) }; }
  if (!boss && Math.random() < 0.14 + luckNow() * 0.06) { const p = spot(6); if (p) objs[key(...p)] = { k: "loot" }; }
  const torches = cells.filter(([x, y]) => !open.has(key(x, y - 1)) && (x * 7 + y * 3) % 6 === 0).map(([x, y]) => [x, y]);
  cave = { kind, floor, w, h, objs, foes, open, theme, torches, land: null, broken: 0, ladder: false, nums: [], bombs: [], sx, sy }; cave.land = mineLand(cave);
  if (boss && kind === "hollow") hushRoom(); else if (boss) { const [, , hp] = BOSSES[kind]; foes.push({ boss: kind, id: "boss", x: w / 2, y: h / 2 + 2.5, hp, max: hp, dmg: kind === "bramble" ? 34 : 16, walk: 0, mode: "walk", wait: 3, face: 1 }); toast("👑 <b>" + BOSSES[kind][0] + "</b> blocks the way! Step back when you see a red circle."); }
  else { const n = kind === "bramble" ? Math.max(9, Math.min(20, Math.round((10 + floor / 4) * open.size / 190))) : Math.min(12, Math.round((2 + floor / 9) * open.size / 190)); for (let i = 0; i < n; i++) addFoe(pick(T1.foes), 6); if (T1.foes.includes("soot")) for (let i = 0; i < 2; i++) addFoe("soot", 6); }
  const wake = swordNow() === NIGHTTHORN || kind === "bramble" ? bestBlade(kind) : -1; if (wake >= 0 && swordNow() >= 0 && bladeDmg(wake) > bladeDmg(swordNow())) { carryBlade(wake); toast(ITEMS["sword" + wake].icon + " You swap to your <b>" + SWORDS[wake][0] + "</b>."); }
  me.x = sx + 0.5; me.y = sy + 1.6; me.dir = 0; me.safe = 1.2; fade = Math.max(fade, 0.6);
  if (S.sword == null || swordNow() < 0) { getSword(S.sword ?? 0); choose(5); tip("sword", "Boaz has lent you a <b>" + SWORDS[S.sword][0] + "</b>! Hold it (6) and press Space to fight monsters."); }
  joinFloor();
  if (kind === "glow") S.deepest = Math.max(S.deepest, floor); else if (kind === "hollow") S.deep.hollow = Math.max(S.deep.hollow || 0, floor); else deepPrize(kind, floor);
}
function addFoe(id, min) {
  if (mirror()) return send({ foe: id });
  const F = FOES[id], cells = [...cave.open]; for (let i = 0; i < 60; i++) { const [x, y] = pick(cells).split(",").map(Number); if (Math.hypot(x - cave.sx, y - cave.sy) < min || cave.objs[key(x, y)] || cave.foes.some(f => Math.hypot(f.x - x, f.y - y) < 1.5)) continue;
    const deep = cave.kind === "bramble" ? 75 + cave.floor * 4 : cave.floor, up = 1.5 + deep / 16, hp = Math.round(F.hp * up); cave.foes.push({ id, x: x + 0.5, y: y + 0.6, hp, max: hp, dmg: Math.round(F.dmg * (1.25 + deep / 40)), walk: 0, face: 1, wait: rnd(0.3, 1.5), z: 0, vx: 0, vy: 0, hidden: F.go === "hide" }); return; }
}
// Every pixel of a floor: dark rock, a wall face wherever there's ground below it, and the ground itself
function mineLand(C) {
  const { w, h, open, theme, floor } = C, th = THEMES[theme], W2 = w * 16, H2 = h * 16, c = document.createElement("canvas"); c.width = W2; c.height = H2; const x = c.getContext("2d"), im = x.createImageData(W2, H2), D = im.data, sd = floor * 13.7, grid = new Uint8Array(w * h);
  open.forEach(k => { const [a, b] = k.split(",").map(Number); grid[b * w + a] = 1; }); const wob = new Float32Array(W2 * H2); for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) wob[j * W2 + i] = noise(i / 7 + sd, j / 7) * 6 - 3;
  const on = new Uint8Array(W2 * H2); for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const d = wob[j * W2 + i], a = Math.floor((i + d) / 16), b = Math.floor((j - d * 0.7) / 16); on[j * W2 + i] = a >= 0 && b >= 0 && a < w && b < h && grid[b * w + a]; }
  const at = (i, j) => i >= 0 && j >= 0 && i < W2 && j < H2 && on[j * W2 + i], FACE = 17;
  for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) {
    let col; if (on[j * W2 + i]) { const n = noise(i / 13 + sd, j / 10), crack = Math.abs(noise(i / 17 + 5 + sd, j / 17) - 0.5) < 0.01, dark2 = !at(i, j - 5) ? -0.35 : !at(i - 3, j) || !at(i + 3, j) || !at(i, j + 3) ? -0.2 : 0, r = hash(i, j + floor); col = shade(th.g, dark2 + (crack ? -0.25 : n > 0.66 ? 0.12 : n < 0.34 ? -0.12 : 0) + (r < 0.02 ? 0.22 : r > 0.985 ? -0.2 : 0)); if (theme === "moss" && noise(i / 9, j / 9 + sd) > 0.7 && r < 0.6) col = r < 0.3 ? "#7fae4a" : "#5f9240"; if (theme === "gem" && r < 0.0025) col = th.glow; if (theme === "ice" && n > 0.72 && (i + j) % 11 < 2) col = "#e8f8ff"; }
    else { let d = 0; for (let k = 1; k <= FACE; k++) if (at(i, j + k)) { d = k; break; }
      if (d) { const v = noise(i / 6 + sd, j / 4), f = (i / 9 + noise(i / 16, j / 8) * 2) % 1; col = shade(th.w, d > FACE - 3 ? 0.42 : (f < 0.12 ? -0.35 : 0.1) + (v - 0.5) * 0.35 - (d < 4 ? 0.25 : 0)); if (theme === "gem" && hash(i >> 2, j >> 3) < 0.03) col = shade(th.glow, -0.1); }
      else { const near = at(i - 4, j) || at(i + 4, j) || at(i, j - 4); col = shade(th.w, near ? -0.4 : -0.72 + (noise(i / 9, j / 9) > 0.6 ? 0.06 : 0)); } }
    const p = parse(col), o = (j * W2 + i) * 4; D[o] = p[0]; D[o + 1] = p[1]; D[o + 2] = p[2]; D[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}

// ================= Breaking things =================
function breakRock(k, o, f) { delete cave.objs[k]; playCrunch(); giveLoose("stone", o.ore ? 1 : 2); if (o.ore) giveLoose(o.ore); minedRock(o); rockBroken(f); }
const newLadder = (x, y) => { if (cave.ladder || cave.floor >= LAST_FLOOR(cave.kind)) return; cave.ladder = true; cave.objs[key(x, y)] = { k: "ladder" }; playJingle(); toast("🪜 You found the ladder down!"); };
function rockBroken(f) { cave.broken++; S.broke++; const left = Object.values(cave.objs).filter(o => o.k === "rock").length; if (!cave.ladder && !cave.foes.some(g => g.boss) && (Math.random() < 0.02 + luckNow() * 0.012 + cave.broken * 0.004 || !left)) newLadder(f.x, f.y); }
function smash(k) { const o = cave.objs[k], [x, y] = k.split(",").map(Number); if (!o || o.k !== "crate") return false; delete cave.objs[k]; playCrunch(); bits({ x, y }, "#c08850"); const r = Math.random(), f = cave.floor; if (r < 0.3) { const c = Math.floor(rnd(8, 20) + f); coins(c); floatNum(x + 0.5, y, "+" + c, "#ffd63a"); } else if (r < 0.5) giveLoose(pick(["copper", "silver", "stone", "goo"]), 2); else if (r < 0.62) give("tonic"); else if (r < 0.7) give("popper", 2); else if (r < 0.78) give(pick(["bun", "mushroom", "trailmix"])); return true; }
function swing(id) {
  if (place !== "cave") { me.act = 0.3; playNoise(0, 0.12, 2600, 900, 0.08); return; } const n = ITEMS[id].weapon - 1, round = n === SCYTHE; if (me.act > (n === QUICK ? 0.2 : 0.1)) return; me.act = 0.3; playNoise(0, 0.12, 2600, 900, 0.12); const [dx, dy] = DIRS[me.dir], dmg = bladeDmg(n) * (gear("bopper") ? 1.15 : 1) * (gear("starbopper") ? 1.25 : 1);
  for (const g of cave.foes.slice()) { const ax = g.x - me.x, ay = g.y - me.y, d = Math.hypot(ax, ay), reach = (g.boss ? 2.7 : 1.8) + (round ? 0.6 : 0); if (d > reach || !round && d > (g.boss ? 1.6 : 0.7) && (ax * dx + ay * dy) / d < 0.25) continue; const big = Math.random() < 0.06 + luckNow() * 0.03; hitFoe(g, dmg * rnd(0.85, 1.15) * (big ? 2 : 1), ax / (d || 1), ay / (d || 1), big); bladeExtra(g, n, dmg); if (!cave) return; }
  if (!cave) return; const f = front(); [[0, 0], [dy, dx], [-dy, -dx]].forEach(([a, b]) => smash(key(f.x + a, f.y + b))); bladeSwipe(n, f, dx, dy);
}
function hitFoe(g, n, dx, dy, big) {
  if (mirror()) return sendHit(g, n, dx, dy, big); g.by = byPal ? "pal" : "me";
  if (g.hidden) { g.hidden = false; g.wait = 0.3; } if (g.shield) { if (!(g.hurt > 0)) floatNum(g.x, g.y - 2.6, "0", "#a8a4b8"); g.hurt = 0.1; return tip("shield", "Your sword goes straight through the fog! Light all four lanterns first."); } n = Math.max(1, Math.round(n)); g.hp -= n; if (g.thirds && g.hp <= g.max * g.thirds / 3) { g.hp = Math.round(g.max * g.thirds / 3); g.thirds--; g.open = 0; } g.hurt = 0.22; if (!g.boss) { const tough = cave.kind === "bramble" ? 0.35 : 1; g.vx = dx * 7 * tough; g.vy = dy * 7 * tough; g.stun = 0.35 * tough; } playTone(0, 0.08, big ? 500 : 300, 120, 0.16); floatNum(g.x, g.y - (g.boss ? 2.6 : 0.9), (big ? "" : "") + n + (big ? "!" : ""), big ? "#ffd63a" : "#ffffff"); if (g.hp <= 0) endFoe(g);
}
function endFoe(g) {
  if (g.by === "pal" && palHere() && !mirror()) return palKill(g);
  cave.foes = cave.foes.filter(o => o !== g); S.foes++; playPoof(); if (g.boss) return bossDone(g); const F = FOES[g.id]; S.beaten[g.id] = (S.beaten[g.id] || 0) + 1; bits({ x: g.x - 0.5, y: g.y - 0.8 }, F.k); F.drop.forEach(([id, p]) => { if (Math.random() < p) giveLoose(id); }); if (Math.random() < 0.03) give(pick(["ruby", "sapphire", "tonic", "tmap"])); gain("mine", 3);
  const x = Math.floor(g.x), y = Math.floor(g.y); if (!cave.ladder && cave.open.has(key(x, y)) && !cave.objs[key(x, y)] && key(x, y) !== key(Math.floor(me.x), Math.floor(me.y)) && Math.random() < (cave.foes.length ? 0.07 : 0.4)) newLadder(x, y);
}
function bossDone(g) {
  if (g.boss === "hollow") return hushDone();
  const first = !S.bosses[g.boss], n = first ? 2500 : 700; if (palHere()) send({ boss: [g.boss, first] }); S.bosses[g.boss] = today(); cave.foes = []; coins(n); if (first) give("trophy_" + g.boss, 1, true); give("starbar", 2, true); give("tmap", 1, true); give("goo", 10, true); newLadder(cave.sx, cave.sy + 3); store();
  if (g.boss === "bramble") return kingBeaten("🪙 " + n.toLocaleString() + "<br>2 " + ITEMS.starbar.icon + " Star Bars<br>1 " + ITEMS.tmap.icon + " Treasure Map" + (first ? "<br>1 " + ITEMS.trophy_bramble.icon + " Bramble King Trophy" : ""));
  panel("<h2>👑 You beat " + BOSSES[g.boss][0] + "!</h2><p>SPLAT! It bursts into a hundred tiny blobs, and they all bounce away squeaking.</p><p><b>🪙 " + n.toLocaleString() + (first ? "<br>1 " + ITEMS["trophy_" + g.boss].icon + " " + ITEMS["trophy_" + g.boss].name : "") + "<br>2 " + ITEMS.starbar.icon + " Star Bars<br>10 " + ITEMS.goo.icon + " Blob Goo<br>1 " + ITEMS.tmap.icon + " Treasure Map</b></p>" + closeBtn("Hooray!"));
}
function dropBomb(id) {
  if (place !== "cave" || !cave.open) { sfx.no(); toast("Only use this in the mines!"); return; } if (cave.bombs.length > 2) return; const f = front(), k = key(f.x, f.y), here = cave.open.has(k) && !cave.objs[k] ? [f.x, f.y] : [Math.floor(me.x), Math.floor(me.y)]; take(id); cave.bombs.push({ x: here[0] + 0.5, y: here[1] + 0.6, id, wait: 1.7, r: id === "popper" ? 1.9 : 3.3, dmg: id === "popper" ? 30 : 80 }); playNoise(0, 0.5, 3000, 2000, 0.06);
}
function boom(b) {
  if (palHere()) send({ boom: [b.x, b.y, b.r] }); playNoise(0, 0.5, 500, 50, 0.5); for (let i = 0; i < 4; i++) bits({ x: b.x - 0.5 + rnd(-1, 1), y: b.y - 0.6 + rnd(-1, 1) }, i % 2 ? "#ffd63a" : "#ff8a2a"); cave.flash = { x: b.x, y: b.y, r: b.r, life: 0.25 };
  Object.entries(cave.objs).forEach(([k, o]) => { const [x, y] = k.split(",").map(Number); if (Math.hypot(x + 0.5 - b.x, y + 0.5 - b.y) > b.r) return; if (o.k === "rock") breakRock(k, o, { x, y }); else if (o.k === "crate") smash(k); });
  cave.foes.slice().forEach(g => { const dx = g.x - b.x, dy = g.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < b.r + 0.3) hitFoe(g, b.dmg, dx / d, dy / d); }); if (!cave) return; const dx = me.x - b.x, dy = me.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < b.r) hurtMe(b.id === "popper" ? 12 : 25, dx / d, dy / d);
}

// ================= What monsters do =================
function updateFoes(dt) {
  me.safe = Math.max(0, (me.safe || 0) - dt); if (!cave.open) return; cave.nums.forEach(n => { n.life -= dt; n.y -= dt * 0.9; }); cave.nums = cave.nums.filter(n => n.life > 0); if (cave.flash && (cave.flash.life -= dt) <= 0) cave.flash = null;
  for (const b of cave.bombs.slice()) if ((b.wait -= dt) <= 0) { cave.bombs = cave.bombs.filter(o => o !== b); boom(b); if (panelOpen) return; }
  if (mirror()) mirrorTick(dt); else boazTick(dt); if (!cave || panelOpen) return;
  for (const g of mirror() ? [] : cave.foes) {
    const who = aim(g), dx = who.x - g.x, dy = who.y - g.y, d = Math.hypot(dx, dy) || 1; g.hurt = Math.max(0, (g.hurt || 0) - dt); if (g.boss) { bossTick(g, dt, dx, dy, d); continue; }
    const F = FOES[g.id], seen = d < 7.5 || g.hp < g.max, fly = F.go === "fly" || F.go === "ghost", go = (x, y) => { if (fly) { g.x = Math.max(1.5, Math.min(cave.w - 1.5, g.x + x)); g.y = Math.max(1.5, Math.min(cave.h - 1.5, g.y + y)); } else moveThing(g, x, y); }; g.wait -= dt;
    if (g.stun > 0) { g.stun -= dt; go(g.vx * dt, g.vy * dt); g.vx *= 0.88; g.vy *= 0.88; continue; }
    if (F.go === "hop") { if (g.z > 0 || g.hop > 0) { g.hop -= dt; go(g.vx * dt, g.vy * dt); g.z = Math.max(0, Math.sin(Math.max(0, g.hop) / 0.45 * 3.14) * 22); if (g.hop <= 0) { g.z = 0; g.hop = 0; g.wait = seen ? rnd(0.45, 1) : rnd(1, 3); } } else if (g.wait <= 0) { const a = seen ? Math.atan2(dy, dx) + rnd(-0.35, 0.35) : rnd(0, 6.28); g.vx = Math.cos(a) * F.sp; g.vy = Math.sin(a) * F.sp; g.hop = 0.45; g.z = 0.1; g.face = g.vx < 0 ? -1 : 1; } }
    else if (F.go === "fly") { if (seen) { const a = Math.atan2(dy, dx) + Math.sin(t * 3 + g.max) * 0.9; const s = g.wait > 0 ? -0.6 : 1; go(Math.cos(a) * F.sp * s * dt, Math.sin(a) * F.sp * s * dt); g.walk += dt; g.face = dx < 0 ? -1 : 1; } }
    else if (F.go === "ghost") { if (seen) { go(dx / d * F.sp * dt, (dy / d * F.sp + Math.sin(t * 2 + g.max)) * dt); g.face = dx < 0 ? -1 : 1; } }
    else if (F.go === "charge") { if (g.dash > 0) { g.dash -= dt; const ox = g.x, oy = g.y; go(g.vx * dt, g.vy * dt); g.walk += dt * 2; if (g.dash <= 0 || Math.hypot(g.x - ox, g.y - oy) < F.sp * dt * 0.3) { g.dash = 0; g.wait = rnd(0.8, 1.5); } } else if (seen && g.wait <= 0) { g.vx = dx / d * F.sp; g.vy = dy / d * F.sp; g.dash = 0.9; g.face = dx < 0 ? -1 : 1; } }
    else if (F.go === "hide" && g.hidden) { if (d < 1.9) { g.hidden = false; g.wait = 0.35; playTone(0, 0.1, 900, 500, 0.08); } } else if (seen && g.wait <= 0) { go(dx / d * F.sp * dt, dy / d * F.sp * dt); g.walk += dt; g.face = dx < 0 ? -1 : 1; }
    if (!g.hidden && d < 0.68 && (g.z || 0) < 16) { const was = who.safe; hurt(who, g.dmg, dx / d, dy / d); if (was <= 0 && fly) g.wait = 1.2; }
  }
  shotTick(dt); if (cave) deepTick(dt); if (cave && !panelOpen && hpNow() <= 0) faint();
}
function bossTick(g, dt, dx, dy, d) {
  if (g.boss === "hollow") return hushTick(g, dt, dx, dy, d); g.wait -= dt; if (d < 1.3) hurt(aim(g), g.dmg * 0.7, dx / d, dy / d);
  if (g.mode === "walk") { if (d > 0.9) { moveThing(g, dx / d * dt * 1.7, dy / d * dt * 1.7); g.walk += dt; } if (g.wait <= 0) { g.mode = "warn"; g.wait = 1; playTone(0, 0.5, 160, 320, 0.12); } }
  else if (g.mode === "warn") { if (g.wait <= 0) { g.mode = "rest"; g.wait = 1.5; g.stomps = (g.stomps || 0) + 1; playNoise(0, 0.4, 300, 60, 0.5); for (let i = 0; i < 4; i++) bits({ x: g.x - 1.5 + i, y: g.y - 0.6 }, BOSSES[g.boss][3]); stomp(g); if (g.stomps % 3 === 0 && cave.foes.length < 5) { const kid = { glow: "blob", ruins: "sand", fire: "ember", bramble: "creeper" }[g.boss]; addFoe(kid, 3); } if (g.boss === "bramble") thornRing(g); } }
  else if (g.wait <= 0) { g.mode = "walk"; g.wait = g.hp < g.max / 2 ? 1.5 : 2.6; }
}

// ================= The lift, and prizes =================
function liftPanel(kind) {
  if (S.sword == null) return panel("<h2>⛏️ Stop!</h2><p>There's a note nailed up by the way in:</p><p>“<b>NOBODY goes down without a sword.</b> Monsters! Come and see me at my workshop in the village first. I've got something for you. — Boaz”</p>" + closeBtn("I'll go and see Boaz"));
  if (kind === "bramble" && !S.deepMet) return deepGift();
  if (kind === "bramble" && !S.kit) return kitGift();
  const deep = Math.min(LAST_FLOOR(kind), kind === "glow" ? S.deepest : S.deep[kind] || 0), C = CAVES[kind], stops = [1]; for (let f = 5; f <= deep; f += 5) stops.push(f); const next = kind === "glow" ? [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].find(f => !S.mineGot[f]) : null;
  panel("<h2>💎 " + C.name + "</h2><p>" + (C.hint || "Break rocks with your hammer (4) to find the ladder down. Hold your sword and press Space to fight.") + "</p><p>The deepest you've been is floor <b>" + deep + "</b>" + (kind === "glow" ? " of " + BOTTOM : kind === "bramble" ? " of " + DEEP_FLOOR : "") + ". The lift stops every 5 floors." + (next ? " There's a prize waiting on floor " + next + "." : kind !== "glow" ? " There are prizes on floors 5 and 10." : "") + "</p><h3>Lift</h3><div class='liftgrid'>" + stops.map(f => btn("Floor " + f, () => { closePanel(); enterCave(f, kind); }, cave && cave.floor === f ? "" : "alt")).join("") + "</div>" + (kind === "bramble" ? boazRow() + kitRows() + deepNotes() : "") + bladePick(kind, () => liftPanel(kind)) + (cave ? btn("Go up and out", () => { closePanel(); leaveCave(); }, "alt") : "") + closeBtn("Not now"));
}
const MINE_PRIZES = { 10: () => getSword(1), 20: () => giveGear("shield"), 30: () => (give("silverbar", 5, true), "5 Silver Bars"), 40: () => getSword(2), 50: () => giveGear("lamp"), 60: () => (give("starbar", 6, true), "6 Star Bars"), 70: () => giveGear("starbopper"), 80: () => getSword(3), 90: () => (coins(8000), "8,000 coins"), 100: () => { coins(20000); getSword(4); give("deeptrophy", 1, true); return "the Sunfire Sword, 20,000 coins and the Deepest Digger Trophy"; } };
function giveGear(id) { if (gear(id)) { coins(1500); return "1,500 coins"; } S.gear[id] = 1; return "the " + GEAR[id][0]; }
function openPrize(k) { const f = cave.floor; if (S.mineGot[f]) return; S.mineGot[f] = 1; delete cave.objs[k]; const what = MINE_PRIZES[f](); playJingle(); store(); panel("<h2>🎁 Floor " + f + "!</h2><p>" + (f === BOTTOM ? "This is it. The very bottom of the mine! Nobody has stood here for a hundred years." : "Somebody left a big chest here, a long time ago.") + "</p><p>You get <b>" + what + "</b>!</p>" + closeBtn("Wow!")); }
function deepPrize(kind, floor) {
  S.deep[kind] = Math.max(S.deep[kind] || 0, floor); const id = kind + floor; if (![5, 10].includes(floor) || S.deepWon[id]) return; S.deepWon[id] = 1;
  const n = floor === 5 ? 500 : 2000, gem = kind === "ruins" ? "sunstone" : "emberstone"; coins(n); give(gem, floor === 5 ? 2 : 5, true); playJingle(); panel("<h2>🎁 A treasure room!</h2><p>Floor " + floor + " of " + CAVES[kind].name + ". You find 🪙 " + n.toLocaleString() + " and " + (floor === 5 ? 2 : 5) + " " + ITEMS[gem].icon + " " + ITEMS[gem].name + "s.</p>" + closeBtn("Wow!"));
}
buildable("x", "deeptrophy", "Deepest Digger Trophy", "You reached the bottom of the mine!", {}, 22, 30, q => { q(4, 25, 14, 4, WOOD1); q(9, 18, 4, 7, "#d89a18"); q(4, 8, 14, 11, "#ffc93a"); q(4, 8, 3, 11, "#fff0a0"); q(8, 11, 6, 5, "#b080ff"); q(9, 11, 2, 2, "#fff"); q(6, 3, 10, 3, "#8c96b0"); q(10, 1, 2, 8, "#a5683c"); }); delete MAKE.x;

// ================= What it all looks like =================
const MINE_SOLID = ["lift", "crate", "prize"]; CAVE_SOLID.push(...MINE_SOLID);
const ROCK_COLS = { earth: ["#4a3a3a", "#6e5648", "#94765e", "#b89a7a", "#dcc4a0"], moss: ["#34463c", "#506850", "#728a66", "#98b080", "#c4d8a4"], ice: ["#3a5478", "#5c80a8", "#88aed0", "#b8d8ec", "#f0fbff"], gem: ["#3a2c5a", "#5a4684", "#8066ac", "#a890d0", "#dccaf4"], fire: ["#2e1c28", "#4a2e38", "#6a4448", "#906058", "#c08870"], ruins: ["#6a4a28", "#94703c", "#bc9450", "#dcb870", "#f8e0a4"] };
function mineArt(k, o) {
  const own = deepArt(k, o); if (own) return own;
  if (k === "rock" && o.th) return psprite("mrock" + o.th + (o.ore || ""), 20, 18, c => { lumps(c, [[7, 10, 6], [13, 10, 6], [10, 7, 6]], ROCK_COLS[o.th], 0.22, 5); dotpx(c, 9, 8, 1, 4, ROCK_COLS[o.th][1]); dotpx(c, 10, 11, 3, 1, ROCK_COLS[o.th][1]); const q = { copper: "#ff8a3a", silver: "#f4fbff", star: "#ffe04a", ruby: "#ff3a60", sapphire: "#3a8cff", crystal: "#f08aff", sunstone: "#ffb02a", emberstone: "#ff5a2a", mystery: "#ffe48a" }[o.ore]; if (q) [[4, 8], [11, 5], [13, 11], [8, 12]].forEach(([i, y]) => { dotpx(c, i - 1, y - 1, 5, 5, ROCK_COLS[o.th][0]); dotpx(c, i, y, 3, 3, q); dotpx(c, i, y, 2, 1, shade(q, 0.7)); dotpx(c, i + 2, y + 2, 1, 1, shade(q, -0.4)); }); }, "#241c34", [10, 15, 9]);
  if (k === "hlamp") return lampPost(o.lit ? [1, 1, 1, 1] : [0, 0, 0, 0], o.lit); if (k === "crate") return psprite("crate" + o.v, 18, 20, c => { const q = (...r) => dotpx(c, ...r); if (o.v === 0) { q(1, 4, 16, 15, "#a5713c"); q(1, 4, 16, 3, "#d8a060"); q(1, 9, 16, 1, "#6e4424"); q(1, 14, 16, 1, "#6e4424"); for (let i = 0; i < 12; i++) q(3 + i, 6 + i, 2, 1, "#c08850"); } else if (o.v === 1) { for (let y = 2; y < 19; y++) { const n = 6 + Math.round(Math.sin((y - 2) / 17 * 3.14) * 2); for (let i = -n; i < n; i++) q(9 + i, y, 1, 1, shade("#9a6034", -i * 0.035 - (i % 4 === 0 ? 0.15 : 0))); } q(2, 6, 14, 2, "#8c96b0"); q(2, 14, 14, 2, "#8c96b0"); } else { for (let y = 4; y < 19; y++) { const n = Math.round(4 + Math.sin((y - 3) / 16 * 3) * 4); for (let i = -n; i < n; i++) q(9 + i, y, 1, 1, shade("#c8785a", -i * 0.05)); } q(5, 2, 8, 3, "#e09a78"); q(3, 10, 12, 1, "#fff0d0"); } }, EDGE, [9, 17, 8]);
  if (k === "lift") return psprite("minelift", 24, 34, c => { const q = (...r) => dotpx(c, ...r); q(1, 2, 3, 30, "#7a5234"); q(20, 2, 3, 30, "#7a5234"); q(0, 0, 24, 4, "#a5713c"); q(0, 0, 24, 1, "#d8a060"); q(4, 4, 16, 28, "#1a1424"); q(5, 12, 14, 18, "#6a7490"); q(5, 12, 14, 2, "#a8b4c8"); [6, 9, 12, 15].forEach(x => q(x, 14, 1, 14, "#2a2438")); q(11, 4, 2, 8, "#c8b090"); q(5, 28, 14, 3, "#8c96b0"); q(18, 18, 2, 3, "#ffd63a"); }, EDGE);
  if (k === "prize") return psprite("mineprize", 24, 24, c => { const q = (...r) => dotpx(c, ...r); q(1, 9, 22, 13, "#7a4ac0"); q(1, 4, 22, 6, "#9a6ae0"); q(1, 4, 22, 1, "#d0b0ff"); q(1, 10, 22, 1, "#3a2060"); [3, 18].forEach(x => q(x, 4, 3, 18, "#ffc93a")); q(9, 8, 6, 5, "#ffd63a"); q(11, 9, 2, 3, "#5a3020"); }, EDGE); return null;
}
const foeArt = (id, f, face) => { const F = FOES[id]; return psprite("foe" + id + f + face, 26, 26, c => { if (face < 0) { c.translate(26, 0); c.scale(-1, 1); } FOE_LOOK[F.look]((...r) => dotpx(c, ...r), F.k, f); }, shade(F.k, -0.75)); };
const FOE_LOOK = {
  blob(q, k, f) { const h = f === 1 ? 9 : f === 2 ? 14 : 12, w = f === 1 ? 11 : f === 2 ? 8 : 10; for (let y = 0; y < h; y++) { const n = Math.round(w * Math.sqrt(1 - Math.max(0, (h * 0.75 - y) / (h * 0.75)) ** 2)); for (let i = -n; i < n; i++) q(13 + i, 24 - h + y, 1, 1, shade(k, (h / 2 - y) * 0.045 - i * 0.012)); } q(13 - Math.round(w * 0.5), 26 - h, 4, 2, shade(k, 0.65)); q(14, 27 - h, 2, 4, "#1d1220"); q(19, 27 - h, 2, 4, "#1d1220"); q(14, 27 - h, 1, 1, "#fff"); q(19, 27 - h, 1, 1, "#fff"); q(16, 32 - h, 3, 1, shade(k, -0.5)); q(13, 21 - h, 1, 4, shade(k, -0.2)); q(12, 19 - h, 3, 2, shade(k, 0.4)); },
  bat(q, k, f) { ball(q, 13, 13, 4, k, 5); [-1, 1].forEach(s => { for (let i = 0; i < 8; i++) { const x = 13 + s * (4 + i), y = f ? 9 + Math.floor(i / 2) : 13 - Math.floor(i / 2); q(x, y, 1, 7 - Math.floor(i / 2) - (i % 3 === 2 ? 2 : 0), shade(k, -0.2)); q(x, y, 1, 1, shade(k, 0.3)); } }); q(10, 6, 2, 3, k); q(15, 6, 2, 3, k); q(11, 11, 2, 2, "#ffe04a"); q(15, 11, 2, 2, "#ffe04a"); q(12, 12, 1, 1, "#1d1220"); q(15, 12, 1, 1, "#1d1220"); q(12, 16, 1, 2, "#fff"); q(15, 16, 1, 2, "#fff"); },
  crab(q, k, f) { if (f < 0) return; [5, 9, 16, 20].forEach((x, i) => q(x + (i % 2 ? f : -f), 21, 2, 4, "#d8643a")); q(1, 14 - f, 4, 5, "#e87a4a"); q(21, 14 + f, 4, 5, "#e87a4a"); q(1, 14 - f, 2, 2, "#1d1220"); q(23, 14 + f, 2, 2, "#1d1220"); ball(q, 13, 14, 9, k, 7); [[8, 10], [15, 9], [11, 15]].forEach(([x, y]) => q(x, y, 4, 2, shade(k, 0.35))); q(9, 19, 8, 3, "#d8643a"); q(10, 18, 2, 3, "#fff"); q(15, 18, 2, 3, "#fff"); q(11, 19, 1, 2, "#1d1220"); q(15, 19, 1, 2, "#1d1220"); },
  beetle(q, k, f) { [6, 11, 16].forEach((x, i) => q(x + (i % 2 ? f : -f), 21, 2, 4, "#1d1a28")); ball(q, 11, 15, 9, k, 7); q(10, 8, 1, 14, shade(k, -0.4)); q(5, 10, 4, 2, shade(k, 0.5)); ball(q, 20, 17, 3, shade(k, -0.35), 4); q(21, 9, 2, 6, "#e8dcc0"); q(23, 7, 2, 3, "#e8dcc0"); q(21, 16, 2, 2, "#ffe04a"); },
  wisp(q, k, f) { for (let y = 0; y < 20; y++) { const n = Math.max(1, Math.round(y < 11 ? 8 * Math.sqrt(1 - ((10 - y) / 11) ** 2) : 8 - (y - 11) * 0.5)); for (let i = -n; i < n; i++) if (y < 16 || (i + 20 + f * 2) % 4 < 2) q(13 + i, 3 + y, 1, 1, shade(k, (8 - y) * 0.02 - i * 0.02)); } q(10, 11, 3, 4, "#2a3a6a"); q(16, 11, 3, 4, "#2a3a6a"); q(11, 12, 1, 1, "#fff"); q(17, 12, 1, 1, "#fff"); q(13, 17, 3, 2, "#5a7ab8"); },
  bones(q, k, f) { q(9, 2, 10, 9, k); q(8, 4, 12, 5, k); q(8, 4, 2, 5, "#fff"); q(11, 5, 3, 3, "#2a1a30"); q(16, 5, 3, 3, "#2a1a30"); q(12, 6, 1, 1, "#7affd8"); q(17, 6, 1, 1, "#7affd8"); [11, 13, 15, 17].forEach(x => q(x, 10, 1, 2, "#5a4a50")); q(13, 12, 2, 8, k); [13, 15, 17].forEach(y => q(9, y, 10, 1, k)); q(6 - f, 13, 2, 6, k); q(20 + f, 13, 2, 6, k); q(10, 20, 8, 1, k); q(10 - f, 21, 2, 4, k); q(16 + f, 21, 2, 4, k); },
  soot(q, k, f) { ball(q, 13, 18 - f, 5, k); [[7, 13], [13, 11], [19, 14], [6, 19], [20, 20]].forEach(([x, y]) => q(x, y - f, 1, 2, k)); q(10, 16 - f, 3, 3, "#fff"); q(15, 16 - f, 3, 3, "#fff"); q(11, 17 - f, 1, 2, "#1d1220"); q(16, 17 - f, 1, 2, "#1d1220"); q(10, 23, 2, 2, "#ff8a3a"); q(15, 23, 2, 2, "#ff8a3a"); },
};
const bossArt = (kind, f) => psprite("bigblob" + kind + f, 72, 62, c => {
  const q = (...r) => dotpx(c, ...r), [, , , K, hi] = BOSSES[kind], h = f === 1 ? 36 : 42, w = f === 1 ? 33 : 30; for (let y = 0; y < h; y++) { const n = Math.round(w * Math.sqrt(1 - Math.max(0, (h * 0.78 - y) / (h * 0.78)) ** 2)); for (let i = -n; i < n; i++) q(36 + i, 59 - h + y, 1, 1, shade(K, (h * 0.42 - y) * 0.018 - i * 0.006 + (hash(i >> 1, y >> 1) < 0.02 ? 0.2 : 0))); } const T0 = 59 - h;
  ball(q, 22, T0 + 12, 5, hi, 3); q(29, T0 + 6, 5, 2, hi); [[14, 34, 3], [52, 28, 3], [46, 37, 2], [24, 37, 2]].forEach(([x, y, r]) => ball(q, x, T0 + y - (42 - h), r, shade(K, 0.25))); q(26, T0 + 15, 6, 9, "#1d1220"); q(41, T0 + 15, 6, 9, "#1d1220"); q(27, T0 + 16, 3, 3, "#fff"); q(42, T0 + 16, 3, 3, "#fff"); q(23, T0 + 12, 9, 2, shade(K, -0.6)); q(41, T0 + 12, 9, 2, shade(K, -0.6)); q(28, T0 + 29, 17, 4, "#3a1428"); [30, 35, 40].forEach(x => q(x, T0 + 29, 3, 2, "#fff"));
  q(25, T0 - 7, 22, 7, "#ffc93a"); [25, 34, 43].forEach(x => q(x, T0 - 13, 4, 7, "#ffc93a")); q(25, T0 - 1, 22, 2, "#c88818"); [28, 35, 42].forEach((x, i) => q(x, T0 - 5, 2, 3, ["#e8303a", "#3a86e8", "#e8303a"][i])); q(25, T0 - 7, 1, 7, "#fff0a0");
}, EDGE);
function drawMine(x, add) {
  if (!cave.open) return; drawDeep(x, add); cave.torches.forEach(([a, b]) => add(b * T - 40, () => { const u = snap(a * T + 21), v = snap(b * T - 36), f = Math.floor(t * 8 + a) % 3; x.fillStyle = "#5a3a24"; x.fillRect(u, v, 6, 18); x.fillStyle = "#ff8a2a"; x.fillRect(u - 3, v - 9, 12, 9); x.fillStyle = "#ffd63a"; x.fillRect(u, v - 12 - f * 2, 6, 12); x.fillStyle = "#fffbd0"; x.fillRect(u, v - 6, 6, 3); }));
  cave.bombs.forEach(b => add(b.y * T, () => { const p = 1 + Math.sin(b.wait * 22) * 0.08; symbol(x, ITEMS[b.id].icon, b.x * T, b.y * T - 14 * p); pdot(x, b.x * T + 6, b.y * T - 44, 4 + Math.sin(t * 40) * 2, "#ffd63a"); }));
  for (const g of cave.foes) add(g.y * T, () => {
    if (g.boss) return drawBoss(x, g); const F = FOES[g.id], px = g.x * T, py = g.y * T; if (g.hidden) { const a = mineArt("rock", { th: cave.theme, ore: g.id === "gemcrab" ? "crystal" : undefined }); put(x, a, px - a.w / 2, py - a.h + 6); return; }
    const f = F.look === "blob" ? g.z > 0 ? 2 : g.wait < 0.25 ? 1 : 0 : F.look === "wisp" ? Math.floor(t * 4) % 2 : F.look === "bat" ? Math.floor(t * 9) % 2 : g.walk ? Math.floor((g.walk + g.max) * 6) % 2 : 0, a = foeArt(g.id, f, g.face), up = F.go === "fly" ? 24 + Math.sin(t * 5 + g.max) * 5 : F.go === "ghost" ? 14 + Math.sin(t * 3 + g.max) * 5 : g.z || 0;
    x.fillStyle = "rgba(20,10,30,.3)"; x.fillRect(snap(px - 18), snap(py - 3), 36, 6); if (F.go === "ghost") x.globalAlpha = 0.8; if (g.hurt > 0 && Math.floor(t * 30) % 2) x.globalAlpha = 0.35; put(x, a, px - a.w / 2, py - a.h - up + 6); x.globalAlpha = 1; if (g.hp < g.max) { x.fillStyle = "#2a1420"; x.fillRect(snap(px - 21), snap(py - 72 - up), 42, 9); x.fillStyle = "#e8485a"; x.fillRect(snap(px - 18), snap(py - 69 - up), snap(36 * Math.max(0, g.hp / g.max)), 3); }
  });
  add(1e6, () => { if (cave.flash) { x.fillStyle = "rgba(255,230,140," + cave.flash.life * 3 + ")"; const R = cave.flash.r * T; for (let j = -R; j <= R; j += PX) { const n = Math.sqrt(R * R - j * j); x.fillRect(snap(cave.flash.x * T - n), snap(cave.flash.y * T + j), snap(n * 2), PX); } } x.font = '18px "Press Start 2P", monospace'; x.textAlign = "center"; cave.nums.forEach(n => { x.globalAlpha = Math.min(1, n.life * 3); x.fillStyle = "#1d1220"; [[-3, 0], [3, 0], [0, -3], [0, 3]].forEach(([a, b]) => x.fillText(n.text, snap(n.x * T) + a, snap(n.y * T) + b)); x.fillStyle = n.k; x.fillText(n.text, snap(n.x * T), snap(n.y * T)); x.globalAlpha = 1; }); x.textAlign = "left"; });
}
function drawBoss(x, g) {
  if (g.boss === "hollow") return drawHush(x, g);
  const jump = g.mode === "warn" ? Math.sin((1 - g.wait) * 3.1) * 70 : 0, up2 = g.mode === "rest" || Math.floor(g.walk * 4) % 2 ? 1 : 0, a = g.boss === "bramble" ? kingArt(up2) : bossArt(g.boss, up2), px = g.x * T, py = g.y * T; if (g.mode === "warn") { x.fillStyle = "rgba(232,48,58," + (0.25 + Math.sin(t * 20) * 0.1) + ")"; const R = 2.7 * T; for (let j = -R; j <= R; j += PX) { const n = Math.sqrt(R * R - j * j); x.fillRect(snap(px - n), snap(py + j), snap(n * 2), PX); } }
  x.fillStyle = "rgba(20,10,30,.35)"; x.fillRect(snap(px - 80), snap(py - 6), 160, 12); if (g.hurt > 0) x.globalAlpha = 0.6; put(x, a, px - a.w / 2 + (g.hurt > 0 ? Math.sin(t * 60) * 4 : 0), py - a.h + 9 - jump); x.globalAlpha = 1; x.fillStyle = "#2a1420"; x.fillRect(snap(px - 75), snap(py - a.h - 15), 150, 15); x.fillStyle = "#e8485a"; x.fillRect(snap(px - 72), snap(py - a.h - 12), snap(144 * g.hp / g.max), 9);
}
// Your sword, sweeping round as you swing it
function drawSwing(x, id, a, who = me) { const s = 1 - a, base = [Math.PI / 2, Math.PI, 0, -Math.PI / 2][who.dir], an = base - 1.2 + s * 2.4, art = iconArt(ITEMS[id].icon), px = who.x * T, py = who.y * T - 36, k = SWORDS[ITEMS[id].weapon - 1][3]; for (let i = 0; i < 9; i++) { const b = an - i * 0.13; if (b < base - 1.25) break; x.globalAlpha = 0.5 - i * 0.05; pdot(x, px + Math.cos(b) * 66, py + Math.sin(b) * 60, 5, k); } x.globalAlpha = 1; x.save(); x.translate(snap(px + Math.cos(an) * 39), snap(py + Math.sin(an) * 36)); x.rotate(an + Math.PI / 4); x.drawImage(art, -27, -27, 54, 54); x.restore(); }
const healthBar = document.createElement("div"); healthBar.id = "health"; healthBar.hidden = true; healthBar.innerHTML = "<i></i><span></span>"; el("energy").after(healthBar);
function healthHud() { healthBar.hidden = place !== "cave" && hpNow() >= maxHp(); if (healthBar.hidden) return; healthBar.firstChild.style.height = hpNow() / maxHp() * 162 + "px"; if (!healthBar.lastChild.innerHTML) healthBar.lastChild.innerHTML = pix("❤️"); healthBar.title = hpNow() + " of " + maxHp() + " health"; }
function mineUse(id, f) {
  const I = ITEMS[id]; if (I.weapon) { swing(id); return true; } if (id === "popper" || id === "bigpopper") { dropBomb(id); return true; }
  if (I.heal) { if (hpNow() >= maxHp()) { toast("You're not hurt!"); return true; } take(id); heal(I.heal); sfx.pop(); toast(I.icon + " Gulp! That's better."); return true; } return false;
}
function mineAction(f) { const k = key(f.x, f.y), o = cave.objs[k]; if (!o) return null; if (o.k === "lift") return ["Use the lift", () => liftPanel(cave.kind)]; if (o.k === "prize") return ["Open the big chest", () => openPrize(k)]; if (o.k === "crate") return ["Smash it open", () => smash(k)]; return deepAction(o, k); }
const beastRows = () => "<p>You've beaten <b>" + S.foes + "</b> monsters.</p><div class='rows'>" + Object.entries(FOES).map(([id, F]) => row(S.beaten[id] ? F.icon : "❔", S.beaten[id] ? F.name : "???", S.beaten[id] ? "Beaten " + S.beaten[id] + " · leaves " + F.drop.map(d => ITEMS[d[0]].icon + " " + ITEMS[d[0]].name).join(", ") : "Somewhere in the mines…", "")).join("") + "</div>";
Object.keys(FOES).forEach(id => { const c = chr(nextIcon++); FOES[id].icon = c; ICONS[c] = g => fit(foeArt(id, 0, 1), g); });
MEDALS.push(["Monster Masher", "Beat 100 monsters", () => S.foes >= 100], ["Rock Bottom", "Reach floor 100 of the mine", () => S.deepest >= 100], ["Shiny Steel", "Get the Starlight Blade", () => (S.sword ?? 0) === 3 || !!(S.blades && S.blades[3])]);
