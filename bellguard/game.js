// Bellguard: jump through the Echo Holes, rescue your friends, wake the Great Bell.
const el = id => document.getElementById(id), cv = el("view"), ctx = cv.getContext("2d"); ctx.imageSmoothingEnabled = false;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), TAU = Math.PI * 2, turn = (a, b) => Math.abs(((a - b) % TAU + TAU * 1.5) % TAU - Math.PI);
let X1 = 602, Y1 = 332; // these grow in the great big rooms
const X0 = 38, Y0 = 76, ROOMS = 5, KEY = "bellguard-save";
const save = Object.assign({ chimes: 0, up: {}, maths: "easy", best: 0, wins: 0, sound: true, music: true, right: 0, runs: 0, found: [], seen: [], wear: -1 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } })());
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is switched off */ } };
const beep = (...a) => { if (save.sound) try { playTone(...a); } catch (e) { /* no sound yet */ } }, hiss = (...a) => { if (save.sound) try { playNoise(...a); } catch (e) { /* no sound yet */ } };

// ================= Notes: the power-ups you collect as you climb =================
const NOTES = {
  power: ["💪", "Loud Note", "+20% damage"], quick: ["⚡", "Quick Note", "Attack 15% faster"], legs: ["👟", "Skipping Note", "Run 12% faster"], heart: ["❤️", "Warm Note", "+25 health, and heal it"],
  crit: ["🎯", "Sharp Note", "+12% chance of a double hit"], spark: ["🌩️", "Crackle Note", "Hits jump to a second monster", 1], chill: ["❄️", "Shiver Note", "Hits can freeze monsters"], burn: ["🌶️", "Pepper Note", "Hits leave monsters hot and bothered"],
  sip: ["🍵", "Tea Note", "Get 2 health for each monster you beat"], boomdash: ["💥", "Bang Note", "Your dash hurts everything you pass"], twodash: ["💨", "Double Note", "One more dash before you need a rest", 1], big: ["📏", "Tall Note", "Your weapon reaches 18% further"],
  more: ["🏹", "Echo Note", "Attack again with a ghostly echo", 1], chorus: ["⏳", "Chorus Note", "Your special comes back 25% sooner"], shield: ["🛡️", "Soft Note", "Take 12% less damage"], star: ["⭐", "Star Note", "A star spins round you and bonks monsters", 1], thorn: ["🦔", "Prickly Note", "Anything that hurts you gets hurt back"], rich: ["🔔", "Golden Note", "+30% chimes"],
};
const n = k => (G.notes[k] || 0), up = k => save.up[k] || 0;
const UPS = { heart: ["❤️", "Bigger heart", "+10 health", 5, 40], arm: ["💪", "Stronger paws", "+6% damage", 5, 50], life: ["🕯️", "Second wind", "Get back up once each climb", 1, 250], note: ["🎵", "Head start", "Start with a free note", 2, 120], luck: ["🍀", "Lucky bell", "Rare notes turn up more often", 3, 80], purse: ["🔔", "Deep pockets", "+15% chimes", 4, 60] };
if (save.earned === undefined) save.earned = save.chimes + Object.entries(save.up).reduce((t, [k, c]) => t + UPS[k][4] * c * (c + 1) / 2, 0); // bells from before weapons were invented still count
const maxHp = h => HEROES[h.id].hp + 25 * n("heart") + 10 * up("heart") + 2 * save.found.length;
let might = () => (1 + 0.2 * n("power")) * (1 + 0.06 * up("arm")), reach = () => 1 + 0.18 * n("big"), pace = () => 1 / (1 + 0.15 * n("quick"));

// ================= Starting a climb =================
let G = null, time = 0, shakeT = 0, busy = true;
const KEYS = {}, mouse = { x: 320, y: 180, l: false, r: false, used: false };
const PADS = [{ u: "KeyW", d: "KeyS", l: "KeyA", r: "KeyD", hit: "Space", dash: "KeyQ", sp: "KeyE", cast: "KeyR" }, { u: "ArrowUp", d: "ArrowDown", l: "ArrowLeft", r: "ArrowRight", hit: "Enter", dash: "Period", sp: "Slash", cast: "Comma" }];
function newClimb(ids) {
  G = { realm: 0, room: 0, notes: {}, foes: [], shots: [], zones: [], parts: [], nums: [], doors: [], blocks: [], chimes: 0, beaten: 0, right: 0, asked: 0, streak: 0, t: 0, phase: "fight", life: up("life"), prize: "note", waves: [], heroes: [], music: 0 };
  G.heroes = ids.map((id, i) => ({ id, pad: i, x: 300 + i * 40, y: 290, r: 7, hp: 1, dir: 1, a: -1.57, cool: 0, swing: 0, combo: 0, dash: 0, dashes: 0, rest: 0, sp: 0, safe: 0, walk: 0, down: false, hurt: 0 })); G.heroes.forEach(h => h.hp = maxHp(h)); save.runs++; keep(); openRoom("note");
}
function openRoom(prize) {
  Object.assign(G, { prize, foes: [], shots: [], zones: [], fires: [], doors: [], phase: "fight", waves: [], wait: 0.9 }); const boss = G.room === ROOMS, hard = prize === "elite"; G.blocks = []; G.things = []; G.wild = !boss && (G.room === 0 || G.room === 3); const duel = !boss && G.room === 2; G.W = G.wild ? 1280 : 640; G.H = G.wild ? 720 : 360; X1 = G.W - 38; Y1 = G.H - 28;
  if (!boss) for (let i = 0, k = (G.wild ? 12 : 2) + Math.floor(Math.random() * 4); i < k; i++) for (let tr = 0; tr < 20; tr++) { const b = { x: Math.round(rnd(110, G.W - 110)), y: Math.round(rnd(125, G.H - 95)), r: 11 }; if (G.blocks.every(o => gap(o, b) > 70)) { G.blocks.push(b); break; } }
  G.seed = G.realm * 40 + G.room * 7 + Math.floor(rnd(0, 99)); G.pic = roomArt(G.realm, G.seed, G.blocks, G.W, G.H); if (boss) G.heroes.forEach(h => heal(h, maxHp(h) * 0.3)); G.heroes.forEach((h, i) => { h.x = G.W / 2 - 15 + i * 34; h.y = G.H - 50; h.a = -1.57; h.safe = 1; h.dash = 0; });
  if (boss) { G.waves = G.realm === 3 ? [["boss"], ["jack"]] : [["boss"]]; } else if (duel) { G.waves = [[G.realm % 2 ? "jack" : "mini"]]; } else { const depth = G.realm * ROOMS + G.room, total = Math.round((G.wild ? 1.25 : 1) * (5.5 + depth * 0.7) * (hard ? 1.5 : 1) * (G.heroes.length > 1 ? 1.4 : 1)), w = depth < 2 ? 2 : 3; for (let i = 0; i < w; i++) G.waves.push(Array.from({ length: Math.max(2, Math.round(total / w) + (i === w - 1 ? 1 : 0)) }, () => oneOf(REALMS[G.realm].foes))); }
  if (G.wild) fillWild(); lookAt(1);
  G.title = 2.2; G.name = boss ? REALMS[G.realm].boss : duel ? "Mini boss!" : REALMS[G.realm].name + " · room " + (G.room + 1); if (boss) { hiss(0, 0.8, 300, 60, 0.4); beep(0.2, 0.6, 110, 70, 0.12); }
}
function addFoe(id, x, y) {
  const depth = G.realm * ROOMS + G.room, tough = (0.85 + depth * 0.18) * (G.prize === "elite" ? 1.35 : 1) * (G.heroes.length > 1 ? 1.3 : 1);
  if (id === "boss") { const hp = REALMS[G.realm].bossHp * (G.heroes.length > 1 ? 1.6 : 1); return G.foes.push({ boss: true, n: G.realm, name: REALMS[G.realm].boss, x: 320, y: 130, r: 34, hp, max: hp, hit: 11 + G.realm * 5, speed: 30, t: 1.6, move: 0, mode: "think", seen: 0, slow: 0, walk: 0, dir: 1, hurt: 0, kx: 0, ky: 0, burn: 0 }); }
  if (id === "jack") return addJack(); if (id === "mini") return addMini(); const F = FOES[id]; if (x === undefined) for (let i = 0; i < 40; i++) { x = rnd(X0 + 16, X1 - 16); y = rnd(Y0 + 16, Y1 - 40); if (G.heroes.every(h => h.down || Math.hypot(h.x - x, h.y - y) > 110) && G.blocks.every(b => Math.hypot(b.x - x, b.y - y) > 30)) break; }
  G.foes.push({ id, x, y, r: F.r, hp: F.hp * tough, max: F.hp * tough, hit: Math.round(F.hit * (1 + depth * 0.07)), speed: F.speed * rnd(0.9, 1.1) * (1 + depth * 0.012), t: rnd(0.4, 1.6), mode: "in", born: 0.7, slow: 0, walk: rnd(0, 9), dir: 1, hurt: 0, kx: 0, ky: 0, burn: 0, a: 0 });
}

// ================= Moving about =================
function slide(o, dx, dy) { o.x = clamp(o.x + dx, X0 + o.r, X1 - o.r); o.y = clamp(o.y + dy, Y0 + o.r, Y1 - o.r); if (!o.boss) for (const b of G.blocks) { const nx = clamp(o.x, b.x - b.r, b.x + b.r), ny = clamp(o.y, b.y - b.r, b.y + b.r), ex = o.x - nx, ey = o.y - ny, d = Math.hypot(ex, ey), R = o.r * 0.8; if (d < R) { if (d > 0.01) { o.x = nx + ex / d * R; o.y = ny + ey / d * R; } else o.y = b.y + b.r + R; } } }
// Go round a pillar instead of pushing against it
function roundBlocks(o, x, y) { for (const b of G.blocks) { const ex = b.x - o.x, ey = b.y - o.y, d = Math.hypot(ex, ey); if (d < b.r + o.r + 12 && ex * x + ey * y > 0) { const side = ex * y - ey * x >= 0 ? 1 : -1; return [-ey / d * side - ex / d * 0.15, ex / d * side - ey / d * 0.15]; } } return [x, y]; }
const inBlock = s => G.blocks.some(b => Math.abs(s.x - b.x) < b.r && Math.abs(s.y - b.y) < b.r), up2 = () => G.heroes.filter(h => !h.down), nearest = o => up2().sort((a, b) => gap(a, o) - gap(b, o))[0];
const awake = () => G.foes.filter(f => f.mode !== "in"), puff = (x, y, k, c = 8, v = 70) => { for (let i = 0; i < c; i++) { const a = rnd(0, TAU), s = rnd(0.3, 1) * v; G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(0.25, 0.6), k, r: rnd(1, 3) }); } if (G.parts.length > 320) G.parts.splice(0, G.parts.length - 320); };
const say = (x, y, s, k = "#ffffff") => { G.nums.push({ x, y, s: String(s), k, t: 0.8 }); if (G.nums.length > 40) G.nums.shift(); };

// ================= Hitting =================
function strike(f, d, h, o = {}) {
  if (f.hp <= 0 || f.mode === "in") return; const big = !o.echo && Math.random() < 0.05 + 0.12 * n("crit"); d = Math.max(1, Math.round(d * might() * comboUp() * (big ? 2 : 1) * rnd(0.9, 1.1))); f.hp -= d; if (!f.boss || !(f.flash > time)) { f.hurt = f.boss ? 0.06 : 0.1; f.flash = time + 0.4; } say(f.x, f.y - f.r - 10, d + (big ? "!" : ""), o.k || (big ? "#ffe04a" : "#ffffff"));
  if (!f.boss && o.push) { const a = Math.atan2(f.y - h.y, f.x - h.x); f.kx = Math.cos(a) * o.push; f.ky = Math.sin(a) * o.push; if (o.push > 170) { f.mode = "stun"; f.t = 0.35; } }
  if (!o.echo) { G.hits = (G.hits || 0) + 1; G.hitT = 2.2; G.bestHits = Math.max(G.bestHits || 0, G.hits); if (n("chill") && Math.random() < 0.18 * n("chill")) f.slow = f.boss ? 0.5 : 1.3; if (n("burn") || h.id === "newt") f.burn = 2.5; if (n("spark")) { const g = awake().filter(g => g !== f && g.hp > 0 && gap(f, g) < 95).sort((a, b) => gap(a, f) - gap(b, f))[0]; if (g) { G.parts.push({ line: [f.x, f.y, g.x, g.y], t: 0.12 }); strike(g, d * 0.4 * n("spark") / might(), h, { echo: 1, k: "#ffe86a" }); } } }
  beep(0, 0.05, big ? 520 : 330, 140, 0.05); if (f.hp <= 0) beaten(f, h);
}
function beaten(f, h) {
  if (!G.foes.includes(f)) return; G.foes = G.foes.filter(o => o !== f); G.beaten++; puff(f.x, f.y, "#e8f4ff", f.boss ? 60 : 14, f.boss ? 180 : 90); hiss(0, f.boss ? 0.9 : 0.15, 1400, 200, f.boss ? 0.4 : 0.12); if (n("sip") && h && !h.down) heal(h, 2 * n("sip"));
  G.chimes += Math.round((f.boss ? 40 + G.realm * 20 : 2) * (1 + 0.3 * n("rich") + 0.15 * up("purse"))); if (f.boss) { shakeT = 0.8; G.foes = []; G.shots = []; G.zones = []; if (G.waves.length) G.wait = 1.5; }
}
const heal = (h, v) => { const was = h.hp; h.hp = Math.min(maxHp(h), h.hp + v); if (h.hp - was >= 1) say(h.x, h.y - 24, "+" + Math.round(h.hp - was), "#8af08a"); };
function ouch(h, d, from) {
  if (h.down || h.safe > 0 || h.dash > 0) return; d = Math.max(1, Math.round(d * Math.pow(0.88, n("shield")))); h.hp -= d; h.safe = 0.75; h.hurt = 0.2; shakeT = Math.max(shakeT, 0.18); say(h.x, h.y - 22, "-" + d, "#ff7a7a"); hiss(0, 0.15, 700, 200, 0.2); if (n("thorn") && from && from.hp > 0) strike(from, 14 * n("thorn"), h, { echo: 1, k: "#ffb0c0" });
  if (h.hp > 0) return; if (G.life > 0) { G.life--; h.hp = Math.round(maxHp(h) / 2); h.safe = 2.5; say(h.x, h.y - 34, "Second wind!", "#ffe04a"); puff(h.x, h.y, "#ffe04a", 30, 130); beep(0, 0.3, 440, 880, 0.08); return; }
  h.hp = 0; h.down = true; puff(h.x, h.y, HEROES[h.id].top, 20, 100); if (!up2().length) { G.phase = "over"; G.wait = 1.4; }
}
function aimFor(h) {
  if (h.pad === 0 && mouse.used && G.heroes.length === 1) return Math.atan2(mouse.y + G.cam.y - (h.y - 8), mouse.x + G.cam.x - h.x); const far = ["fox", "otter"].includes(h.id) ? 330 : 95, f = awake().filter(f => gap(f, h) < far + f.r).sort((a, b) => gap(a, h) - a.r - gap(b, h) + b.r)[0]; return f ? Math.atan2(f.y - h.y, f.x - h.x) : h.a;
}
function swipe(h, a, len, wide, d, push, echo) { const L = len * reach(); smashThings(h, L, a, wide); awake().forEach(f => { const q = gap(f, h); if (q < L + f.r && (q < f.r + 10 || turn(Math.atan2(f.y - h.y, f.x - h.x), a) < wide / 2 + 0.2)) strike(f, d, h, { push, echo }); }); G.shots = G.shots.filter(s => !(s.foe && !s.big && Math.hypot(s.x - h.x, s.y - h.y) < L && turn(Math.atan2(s.y - h.y, s.x - h.x), a) < wide / 2)); }
function attack(h) {
  if (h.cool > 0 || h.dash > 0) return; const a = h.a = aimFor(h); if (Math.abs(Math.cos(a)) > 0.15) h.dir = Math.cos(a) < 0 ? -1 : 1; const again = f => { for (let i = 1; i <= n("more"); i++) G.zones.push({ later: f, t: 0, delay: 0.14 * i }); };
  if (h.id === "hare") { h.combo = (h.combo + 1) % 3; const b = h.combo === 0; h.cool = (b ? 0.34 : 0.2) * pace(); swipe(h, a, b ? 46 : 36, b ? 2.4 : 1.7, b ? 20 : 11, b ? 180 : 70); again(() => swipe(h, a, 42, 2, 6, 0, 1)); h.reach = b ? 46 : 36; hiss(0, 0.07, 5000, 2000, 0.06); slide(h, Math.cos(a) * 5, Math.sin(a) * 5); }
  if (h.id === "badger") { h.cool = 0.58 * pace(); swipe(h, a, 50, 2.7, 34, 230); again(() => swipe(h, a, 56, 3, 14, 0, 1)); h.reach = 50; hiss(0, 0.16, 1600, 300, 0.14); slide(h, Math.cos(a) * 7, Math.sin(a) * 7); }
  if (h.id === "fox") { h.cool = 0.34 * pace(); const go = (e, d) => G.shots.push({ x: h.x + Math.cos(a) * 12, y: h.y - 4 + Math.sin(a) * 12, vx: Math.cos(a + e) * 360, vy: Math.sin(a + e) * 360, t: 1.1, d, h, kind: "arrow", r: 5 * reach() }); go(0, 16); again(() => go(rnd(-0.12, 0.12), 8)); h.reach = 0; beep(0, 0.06, 900, 500, 0.03); }
  if (h.id === "otter") { h.cool = 0.46 * pace(); const go = (e, d) => G.shots.push({ x: h.x + Math.cos(a) * 14, y: h.y - 6 + Math.sin(a) * 14, vx: Math.cos(a + e) * 210, vy: Math.sin(a + e) * 210, t: 1.9, d, h, kind: "bubble", r: 7 * reach(), seek: 1, pass: 1, got: [] }); go(0, 18); again(() => go(rnd(-0.6, 0.6), 9)); h.reach = 0; beep(0, 0.12, 400, 760, 0.03); }
  if (h.id === "newt") { h.cool = 0.38 * pace(); swipe(h, a, 48, 2.2, 19, 110); again(() => swipe(h, a, 52, 2.4, 9, 0, 1)); h.reach = 48; hiss(0, 0.12, 2600, 600, 0.08); slide(h, Math.cos(a) * 5, Math.sin(a) * 5); }
  h.swing = h.swingMax = Math.min(0.2, h.cool);
}
function special(h) {
  if (h.sp > 0) return; h.sp = 9 * Math.pow(0.75, n("chorus")); const a = aimFor(h); shakeT = Math.max(shakeT, 0.15);
  if (h.id === "hare") { h.spin = 1; h.safe = Math.max(h.safe, 1); beep(0, 0.4, 300, 900, 0.05); } if (h.id === "badger") { G.parts.push({ ring: [h.x, h.y, 120 * reach()], t: 0.4 }); awake().forEach(f => { if (gap(f, h) < 120 * reach() + f.r) strike(f, 62, h, { push: 330 }); }); G.shots = G.shots.filter(s => !s.foe); beep(0, 1, 196, 194, 0.12); hiss(0, 0.5, 600, 60, 0.35); }
  if (h.id === "newt") { const R = 100 * reach(); G.parts.push({ ring: [h.x, h.y, R], t: 0.4 }); awake().forEach(f => { if (gap(f, h) < R + f.r) strike(f, 40, h, { push: 200 }); }); for (let i = 0; i < 20; i++) flame(h.x + Math.cos(i / 20 * TAU) * R * 0.75, h.y + Math.sin(i / 20 * TAU) * R * 0.75, 3.5, h); hiss(0, 0.6, 1800, 200, 0.25); }
  if (h.id === "fox") { for (let i = -4; i <= 4; i++) G.shots.push({ x: h.x, y: h.y - 4, vx: Math.cos(a + i * 0.14) * 380, vy: Math.sin(a + i * 0.14) * 380, t: 1.1, d: 20, h, kind: "arrow", r: 5 * reach() }); beep(0, 0.2, 1200, 400, 0.05); }
  if (h.id === "otter") { G.parts.push({ ring: [h.x, h.y, 150 * reach()], t: 0.4 }); awake().forEach(f => { if (gap(f, h) < 150 * reach() + f.r) { strike(f, 26, h); f.slow = f.boss ? 1.5 : 3; } }); beep(0, 0.6, 1400, 300, 0.06); }
}
// Cinder's flames sit on the floor and burn any monster standing in them
const flame = (x, y, t, h) => { if (x > X0 && x < X1 && y > Y0 && y < Y1) G.fires.push({ x, y, t, h }); if (G.fires.length > 90) G.fires.shift(); };
function dash(h, dx, dy) { if (h.dashes > n("twodash") || h.dash > 0) return; if (!dx && !dy) { dx = Math.cos(h.a); dy = Math.sin(h.a); } const l = Math.hypot(dx, dy) || 1; h.dvx = dx / l; h.dvy = dy / l; h.dash = 0.17; h.dashes++; h.rest = 0.85; h.bonked = []; hiss(0, 0.14, 3000, 800, 0.08); }

// ================= Heroes, every frame =================
function heroTick(h, dt) {
  h.cool = Math.max(0, h.cool - dt); h.swing = Math.max(0, h.swing - dt); h.sp = Math.max(0, h.sp - dt); h.safe = Math.max(0, h.safe - dt); h.hurt = Math.max(0, h.hurt - dt); if (h.dashes && (h.rest -= dt) <= 0) { h.dashes = 0; } if (h.down) return;
  const P = PADS[h.pad], solo = G.heroes.length === 1, on = k => KEYS[P[k]] || solo && ["u", "d", "l", "r"].includes(k) && KEYS[PADS[1][k]]; let dx = (on("r") ? 1 : 0) - (on("l") ? 1 : 0), dy = (on("d") ? 1 : 0) - (on("u") ? 1 : 0); if (h.brain) [dx, dy] = h.brain(h);
  if (h.dash > 0) { h.dash -= dt; if (h.id === "newt" && !G.fires.some(z => gap(z, h) < 11)) flame(h.x, h.y, 2.2, h); slide(h, h.dvx * 430 * dt, h.dvy * 430 * dt); G.parts.push({ ghost: h.id, x: h.x, y: h.y, dir: h.dir, t: 0.2 }); if (n("boomdash")) awake().forEach(f => { if (!h.bonked.includes(f) && gap(f, h) < f.r + 16) { h.bonked.push(f); strike(f, 22 * n("boomdash"), h, { push: 200 }); } }); return; }
  if (dx || dy) { const l = Math.hypot(dx, dy), s = HEROES[h.id].speed * (1 + 0.12 * n("legs")) * (h.swing > 0 ? 0.6 : 1) * dt; slide(h, dx / l * s, dy / l * s); h.walk += dt; h.a = h.swing > 0 ? h.a : Math.atan2(dy, dx); if (dx && !(h.swing > 0)) h.dir = dx < 0 ? -1 : 1; } else h.walk = 0;
  if (KEYS[P.hit] || KEYS["!" + P.hit] || solo && (mouse.l || KEYS["!click"])) attack(h); if (KEYS["!" + P.dash] || solo && KEYS["!mouse"]) dash(h, dx, dy); if (KEYS["!" + P.sp]) special(h); if (KEYS["!" + P.cast]) cast(h);
  if (h.spin > 0) { h.spin -= dt; h.whirl = (h.whirl || 0) - dt; if (h.whirl <= 0) { h.whirl = 0.12; swipe(h, 0, 56, 7, 13, 60); } }
  for (let i = 0; i < n("star"); i++) { const a = time * 3.2 + i * TAU / n("star"), s = { x: h.x + Math.cos(a) * 42, y: h.y - 6 + Math.sin(a) * 34 }; awake().forEach(f => { if (gap(f, s) < f.r + 7 && !(f.starT > time)) { f.starT = time + 0.45; strike(f, 12, h, { echo: 1, k: "#ffe86a" }); } }); }
}

// ================= Monsters, every frame =================
const shoot = (f, a, v, o = {}) => G.shots.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 5, d: f.hit, foe: true, from: f, r: 5, kind: "orb", ...o });
const blast = (x, y, r, delay, d, from) => G.zones.push({ x: clamp(x, X0, X1), y: clamp(y, Y0, Y1), r, t: 0, delay, d, from, foe: true });
function foeTick(f, dt) {
  f.hurt = Math.max(0, f.hurt - dt); if (f.mode === "in") { f.born -= dt; if (f.born <= 0) { f.mode = "go"; } return; }
  if (f.burn > 0) { f.burn -= dt; f.burnT = (f.burnT || 0.5) - dt; if (f.burnT <= 0) { f.burnT = 0.5; const hot = 4 * Math.max(1, n("burn") + (G.heroes.some(h => h.id === "newt") ? 1 : 0)) * might(); f.hp -= hot; say(f.x + 6, f.y - f.r - 4, Math.round(hot), "#ff9a4a"); if (f.hp <= 0) return beaten(f, up2()[0]); } }
  if (Math.abs(f.kx) + Math.abs(f.ky) > 4) { slide(f, f.kx * dt, f.ky * dt); f.kx *= Math.pow(0.004, dt); f.ky *= Math.pow(0.004, dt); }
  if (f.mode === "nap") { if (f.hp < f.max || up2().some(h => gap(h, f) < 185)) G.foes.forEach(o => { if (o.camp === f.camp && o.mode === "nap") { o.mode = "go"; o.t = rnd(0.3, 1); say(o.x, o.y - 26, "!", "#ffe04a"); } }); return; }
  if (f.slow > 0) { f.slow -= dt; if (!f.boss) return; dt *= 0.45; } const h = nearest(f); if (!h) return; const a = Math.atan2(h.y - f.y, h.x - f.x), d = gap(f, h); if (f.mode !== "rush") f.dir = h.x < f.x ? -1 : 1; if (f.boss) return bossTick(f, dt, h, a, d); f.t -= dt;
  if (f.mode === "stun") { if (f.t <= 0) { f.mode = "go"; f.t = 0.5; } return; } const ai = FOES[f.id].ai, walk = (b, s = 1) => { let x = Math.cos(b), y = Math.sin(b); G.foes.forEach(o => { const q = gap(o, f); if (o !== f && q < o.r + f.r + 5 && q > 0) { x += (f.x - o.x) / q; y += (f.y - o.y) / q; } }); [x, y] = roundBlocks(f, x, y); const l = Math.hypot(x, y) || 1; slide(f, x / l * f.speed * s * dt, y / l * f.speed * s * dt); f.walk += dt * s; };
  const ready = (mode, t) => { f.mode = mode; f.t = t; f.a = a; };
  if (f.mode === "go") {
    if (ai === "bite") { walk(a); if (d < 34 && f.t <= 0) ready("warn", 0.45); } if (ai === "shoot") { walk(d < 120 ? a + 3.14 : d > 190 ? a : a + 1.57); if (f.t <= 0) ready("warn", 0.55); } if (ai === "ram") { walk(a, 0.8); if (f.t <= 0 && d < 260) ready("warn", 0.75); }
    if (ai === "drop") { walk(d > 90 ? a : a + 1.7); if (f.t <= 0) { f.t = rnd(1.8, 2.8); blast(h.x + rnd(-14, 14), h.y + rnd(-14, 14), 26, 0.95, f.hit, f); } } if (ai === "slam") { walk(a); if (d < 58 && f.t <= 0) { ready("warn", 0.95); blast(f.x, f.y, 56, 0.95, f.hit, f); } } if (ai === "pop") { walk(a); if (d < 32) { ready("warn", 0.8); blast(f.x, f.y, 44, 0.8, f.hit, f); } }
  } else if (f.mode === "warn" && f.t <= 0) {
    if (ai === "bite") { f.mode = "rush"; f.t = 0.2; f.v = 230; } if (ai === "ram") { f.mode = "rush"; f.t = 0.65; f.v = 340; hiss(0, 0.2, 900, 300, 0.08); } if (ai === "shoot") { const k = G.realm > 1 ? 1 : 0; for (let i = -k; i <= k; i++) shoot(f, a + i * 0.3, 125 + G.realm * 12); f.mode = "go"; f.t = rnd(1.7, 2.6); beep(0, 0.08, 500, 300, 0.03); } if (ai === "slam") { f.mode = "go"; f.t = 1.6; } if (ai === "pop") { f.hp = 0; beaten(f, null); }
  } else if (f.mode === "rush") { const x = f.x, y = f.y; slide(f, Math.cos(f.a) * f.v * dt, Math.sin(f.a) * f.v * dt); f.walk += dt * 3; up2().forEach(p => { if (gap(p, f) < p.r + f.r + 2) ouch(p, f.hit, f); }); if (f.t <= 0 || Math.hypot(f.x - x, f.y - y) < f.v * dt * 0.3) { f.mode = f.id === "cogling" ? "stun" : "go"; f.t = f.id === "cogling" ? 0.9 : rnd(0.6, 1.1); } }
}
// Bosses pick one trick after another. They speed up when they're half beaten
const TRICKS = [["hops", "ring", "spores", "aim"], ["ticks", "charge", "ring", "rows", "helpers"], ["spiral", "icicles", "aim", "charge", "rows"], ["stomps", "rows", "spiral", "helpers", "charge", "ring"]];
function bossTick(f, dt, h, a, d) {
  const mad = f.hp < f.max / 2, q = mad ? 1.35 : 1; f.t -= dt * q; f.walk += dt; f.gun = (f.gun || 0) - dt * q; if (d < f.r + 10) ouch(h, f.hit * 0.7, f); const drift = (b, s) => slide(f, Math.cos(b) * f.speed * s * dt, Math.sin(b) * f.speed * s * dt);
  if (f.mode === "think") { drift(d > 110 ? a : a + 1.6, 1); if (f.t <= 0) { f.trick = TRICKS[f.n][f.move++ % TRICKS[f.n].length]; f.mode = "do"; f.gun = 0; f.i = 0; f.a = a; f.t = { hops: 3.4, ring: 2.6, spores: 2.4, aim: 2.8, ticks: 4, charge: 3.3, rows: 4, helpers: 1.2, spiral: 3.6, icicles: 3.2, stomps: 3.6 }[f.trick]; } return; }
  const each = (s, go) => { if (f.gun <= 0) { f.gun = s; go(f.i++); } }, D = f.hit;
  if (f.trick === "ring") each(0.85, i => { const c = 14 + f.n * 2; for (let k = 0; k < c; k++) shoot(f, (k + i % 2 / 2) / c * TAU, 95 + f.n * 8); beep(0, 0.12, 300, 200, 0.05); });
  if (f.trick === "aim") each(0.5, () => { const b = Math.atan2(h.y - f.y, h.x - f.x); for (let k = -1; k < 2; k++) shoot(f, b + k * 0.2, 165); beep(0, 0.08, 600, 300, 0.04); });
  if (f.trick === "spiral") each(0.09, i => { shoot(f, i * 0.42, 105); shoot(f, i * 0.42 + 3.14, 105); });
  if (f.trick === "ticks") each(0.16, i => { const b = f.a + i * 0.21; shoot(f, b, 120); shoot(f, b + 1.57, 120); if (i % 4 === 0) beep(0, 0.03, 1200, 1100, 0.03); });
  if (f.trick === "spores") each(0.22, () => blast(rnd(X0 + 20, X1 - 20), rnd(Y0 + 20, Y1 - 20), 30, 1.1, D, f)); if (f.trick === "icicles") each(0.32, () => { blast(h.x + rnd(-24, 24), h.y + rnd(-24, 24), 27, 0.9, D, f); blast(rnd(X0, X1), rnd(Y0, Y1), 27, 1, D, f); });
  if (f.trick === "stomps" || f.trick === "hops") { if (f.jump > 0) { f.jump -= dt * q; const k = Math.min(1, dt * 3.4 * q); f.x += (f.tx - f.x) * k; f.y += (f.ty - f.y) * k; if (f.jump <= 0) { shakeT = 0.35; hiss(0, 0.4, 400, 50, 0.35); for (let k2 = 0; k2 < 10; k2++) shoot(f, k2 / 10 * TAU, 110); } } else each(0.25, () => { f.jump = 0.9; f.tx = clamp(h.x, X0 + 40, X1 - 40); f.ty = clamp(h.y, Y0 + 40, Y1 - 40); blast(f.tx, f.ty, 58, 0.9 / q, D * 1.2, f); }); }
  if (f.trick === "charge") { if (f.rush > 0) { f.rush -= dt; const x = f.x, y = f.y; slide(f, Math.cos(f.a) * 330 * dt, Math.sin(f.a) * 330 * dt); up2().forEach(p => { if (gap(p, f) < p.r + f.r) ouch(p, D, f); }); if (Math.hypot(f.x - x, f.y - y) < 330 * dt * 0.4) { f.rush = 0; shakeT = 0.2; } f.gun = 0.15; } else if (f.aim > 0) { f.aim -= dt * q; if (f.aim <= 0) f.rush = 0.85; } else each(0.1, () => { f.aim = 0.7; f.a = Math.atan2(h.y - f.y, h.x - f.x); }); }
  if (f.trick === "rows") each(1.25, i => { const hole = rnd(X0 + 60, X1 - 60), side = i % 2; if (side) { const hy = rnd(Y0 + 40, Y1 - 40); for (let y = Y0 + 6; y < Y1; y += 17) if (Math.abs(y - hy) > 30) G.shots.push({ x: X0 + 4, y, vx: 120, vy: 0, t: 6, d: D, foe: true, from: f, r: 5, kind: "orb" }); } else for (let x = X0 + 6; x < X1; x += 17) if (Math.abs(x - hole) > 32) G.shots.push({ x, y: Y0 + 4, vx: 0, vy: 95, t: 6, d: D, foe: true, from: f, r: 5, kind: "orb" }); beep(0, 0.15, 260, 180, 0.05); });
  if (f.trick === "helpers") each(9, () => { if (G.foes.length < 6) for (let k = 0; k < 2 + G.heroes.length; k++) addFoe(oneOf(REALMS[G.realm].foes)); });
  if (f.t <= 0 && !(f.jump > 0) && !(f.rush > 0)) { f.mode = "think"; f.aim = 0; f.t = mad ? 0.9 : 1.5; }
}

// ================= Everything, every frame =================
function step(dt) {
  if (G.freeze > 0) { G.freeze -= dt; return; } moreTick(dt);
  G.t += dt; G.title = Math.max(0, G.title - dt); shakeT = Math.max(0, shakeT - dt); G.heroes.forEach(h => heroTick(h, dt)); G.foes.slice().forEach(f => G.foes.includes(f) && foeTick(f, dt));
  G.zones = G.zones.filter(z => { z.t += dt; if (z.t < z.delay) return true; if (z.later) { if (up2().length) z.later(); return false; } if (z.foe) { puff(z.x, z.y, REALMS[G.realm].glow, 12, z.r * 3); hiss(0, 0.2, 900, 150, 0.12); up2().forEach(h => { if (Math.hypot(h.x - z.x, h.y - z.y) < z.r + h.r * 0.4) ouch(h, z.d, z.from); }); if (z.from && !z.from.boss) awake().forEach(f => { if (f !== z.from && f.id && z.from.id === "fizz" && gap(f, z) < z.r + f.r) strike(f, 30, up2()[0] || G.heroes[0], { echo: 1 }); }); } return false; });
  G.fires = G.fires.filter(z => (z.t -= dt) > 0); if (G.fires.length) awake().forEach(f => { const z = !(f.fireT > time) && G.fires.find(z => gap(z, f) < f.r + 8); if (z) { f.fireT = time + 0.5; f.burn = 2.5; strike(f, 8, z.h, { echo: 1, k: "#ff9a4a" }); } });
  G.shots = G.shots.filter(s => {
    if (s.seek) { const f = awake().filter(f => !s.got.includes(f)).sort((a, b) => gap(a, s) - gap(b, s))[0]; if (f && gap(f, s) < 190) { const a = Math.atan2(f.y - s.y, f.x - s.x), k = Math.min(1, dt * 5); s.vx += (Math.cos(a) * 210 - s.vx) * k; s.vy += (Math.sin(a) * 210 - s.vy) * k; } }
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; if (s.boom && (s.t <= 0 || inBlock(s))) { boom(s); return false; } if (!s.foe && smashAt(s)) { if (s.boom) boom(s); return false; } if (s.t <= 0 || s.x < X0 - 6 || s.x > X1 + 6 || s.y < Y0 - 14 || s.y > Y1 + 6) return false; if (inBlock(s)) { puff(s.x, s.y, "#cfd6ff", 3, 40); return false; }
    if (s.foe) { for (const h of up2()) if (Math.hypot(h.x - s.x, h.y - 3 - s.y) < s.r + h.r - 2 && h.dash <= 0) { ouch(h, s.d, s.from); return false; } return true; }
    for (const f of awake()) if (gap(f, s) < f.r + s.r && !(s.got && s.got.includes(f))) { strike(f, s.d, s.h, { push: 60 }); if (s.boom) { boom(s); return false; } if (s.pass-- > 0) { s.got.push(f); return true; } return false; } return true; });
  G.parts = G.parts.filter(p => { p.t -= dt; if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; } return p.t > 0; }); G.nums = G.nums.filter(m => { m.t -= dt; m.y -= dt * 22; return m.t > 0; });
  if (G.phase === "over") { if ((G.wait -= dt) <= 0) finish(false); return; }
  if (G.phase === "fight" && !G.foes.length && (G.wait -= dt) <= 0) { if (G.waves.length) { G.waves.shift().forEach(id => addFoe(id)); G.wait = 0.5; } else cleared(); }
  if (G.phase === "doors") for (const d of G.doors) if (up2().some(h => Math.abs(h.x - d.x) < 20 && h.y < Y0 + 24)) { G.room++; if (G.room > ROOMS) { G.room = 0; G.realm++; } openRoom(d.prize); story("in" + G.realm + "-" + G.room); return; }
}
// The pillars sink into the floor when a room is clear, so nothing blocks the doors
function cleared() { G.phase = "prize"; G.blocks.forEach(b => puff(b.x, b.y, "#cfd6ff", 6, 50)); G.blocks = []; G.pic = roomArt(G.realm, G.seed, [], G.W, G.H); G.shots = []; G.zones = []; G.heroes.forEach(h => { if (h.down) { h.down = false; h.hp = Math.round(maxHp(h) * 0.4); h.safe = 1; } h.spin = 0; }); [523, 659, 784].forEach((v, i) => beep(i * 0.09, 0.25, v, v, 0.05)); if (G.room === ROOMS) { G.heroes.forEach(h => heal(h, maxHp(h) * 0.5)); if (G.realm === REALMS.length - 1) return story("end", () => finish(true)); } story("won" + G.realm + "-" + G.room, askRiddle); }
const DOORS = { note: ["🎵", "Note"], heart: ["❤️", "Healing"], chimes: ["🔔", "Chimes"], elite: ["💀", "Hard room: a RARE note"], boss: ["👑", "Boss!"], mini: ["⚔️", "Mini boss!"] };
function openDoors() { G.phase = "doors"; const next = G.room + 1; if (next === ROOMS) G.doors = [{ x: G.W / 2, prize: "boss" }]; else if (next === 2) G.doors = [{ x: G.W / 2, prize: "mini" }]; else { const c = ["note", Math.random() < 0.5 ? "heart" : "chimes", ...(next > 1 && next !== ROOMS + 1 ? ["elite"] : [])]; G.doors = c.map((prize, i) => ({ x: G.W / 2 + (i - (c.length - 1) / 2) * 150, prize })); } }

// ================= Drawing =================
const at = (s, x, y, flip) => { if (flip) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(s, -Math.round(s.width / 2), Math.round(y)); ctx.restore(); } else ctx.drawImage(s, Math.round(x - s.width / 2), Math.round(y)); };
function word(s, x, y, k = "#fff", size = 12, align = "center") { ctx.font = Math.round(size * 1.25) + "px 'Jersey 10', monospace"; ctx.textAlign = align; ctx.fillStyle = "#1a1230"; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => ctx.fillText(s, Math.round(x) + a, Math.round(y) + b)); ctx.fillStyle = k; ctx.fillText(s, Math.round(x), Math.round(y)); }
function disc(x, y, r, k, flat = 1) { ctx.fillStyle = k; for (let j = -Math.round(r * flat); j <= r * flat; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (j / flat) ** 2))); ctx.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } }
function hoop(x, y, r, k, thick = 2) { ctx.fillStyle = k; const c = Math.ceil(r * 4); for (let i = 0; i < c; i++) ctx.fillRect(Math.round(x + Math.cos(i / c * TAU) * r), Math.round(y + Math.sin(i / c * TAU) * r), thick, thick); }
function drawHero(h) {
  const f = h.walk ? 1 + Math.floor(h.walk * 8) % 2 : 0; if (h.down) { ctx.globalAlpha = 0.5; at(heroArt(h.id, 0), h.x, h.y - 32); ctx.globalAlpha = 1; word("zzz", h.x, h.y - 24 + Math.sin(time * 3) * 2, "#cfd6ff", 10); return; } if (h.safe > 0 && Math.floor(time * 16) % 2 && h.dash <= 0) ctx.globalAlpha = 0.55;
  const arm = () => { const s = h.swing > 0 ? 1 - h.swing / h.swingMax : 0, melee = ["hare", "badger", "newt"].includes(h.id), a = h.spin > 0 ? time * 22 : h.swing > 0 && melee ? h.a - 1.2 + s * 2.4 : h.swing > 0 ? h.a : h.dir > 0 ? 0.5 : 2.64, pull = !melee && h.swing > 0 ? -3 * (1 - s) : 0; ctx.save(); ctx.translate(Math.round(h.x + Math.cos(a) * (6 + pull)), Math.round(h.y - 3 + Math.sin(a) * 5)); ctx.rotate(a); { const z = 1 + gear() * 0.05; ctx.scale(z, Math.cos(a) < 0 ? -z : z); } ctx.drawImage(armArt(HEROES[h.id].arm === "picks" ? "hare" : h.id), 0, -10); ctx.restore(); if (h.swing > 0 && h.reach) { const L = h.reach * reach(); for (let i = 0; i < 16; i++) { const b = h.a - 1.1 + s * 2.4 - i * 0.07; if (b < h.a - 1.3) break; ctx.fillStyle = i < 5 ? "#ffffff" : FLAMES[h.id][2]; ctx.globalAlpha = 1 - i / 18; for (let r = L * 0.62; r < L; r += 3) ctx.fillRect(Math.round(h.x + Math.cos(b) * r), Math.round(h.y - 3 + Math.sin(b) * r), 2, 2); } ctx.globalAlpha = 1; } };
  const back = Math.sin(h.a) < -0.4 && h.swing > 0; if (back) arm(); at(heroArt(h.id, f, h.hurt > 0), h.x, h.y - 35, h.dir < 0); if (!back) arm(); ctx.globalAlpha = 1; if (G.heroes.length > 1) word(h.pad ? "2" : "1", h.x, h.y - 42, h.pad ? "#ffb06a" : "#8af0e0", 10);
  for (let i = 0; i < n("star"); i++) { const a = time * 3.2 + i * TAU / n("star"), x = h.x + Math.cos(a) * 42, y = h.y - 6 + Math.sin(a) * 34; ctx.fillStyle = "#ffe04a"; ctx.fillRect(x - 1, y - 5, 3, 11); ctx.fillRect(x - 5, y - 1, 11, 3); ctx.fillStyle = "#fff8c0"; ctx.fillRect(x - 1, y - 1, 3, 3); }
}
function drawFoe(f) {
  if (f.mode === "in") { const s = 1 - f.born / 0.7; hoop(f.x, f.y, 16 - s * 8, REALMS[G.realm].glow); return; } const pale = f.hurt > 0;
  if (f.boss) { const j = f.jump > 0 ? Math.sin(f.jump / 0.9 * Math.PI) * 60 : 0, s = bossArt(f.n, Math.floor(f.walk * 3) % 2, pale); if (f.aim > 0) line(f, f.a, 420, 26); at(s, f.x, f.y - (f.jack ? 78 : 66) - j, f.dir < 0); return; }
  if (f.mode === "warn" && ["bite", "ram"].includes(FOES[f.id].ai)) line(f, f.a, FOES[f.id].ai === "ram" ? 190 : 42, 8); const jig = f.mode === "warn" ? Math.sin(time * 50) * 1.5 : 0, hop = f.id === "flit" ? 8 + Math.sin(time * 5 + f.walk) * 3 : f.id === "puffer" ? 5 + Math.sin(time * 3 + f.x) * 2 : 0; at(foeArt(f.id, Math.floor(f.walk * 6) % 2, pale), f.x + jig, f.y - 25 - hop, f.dir < 0);
  if (f.mode === "nap") word("z", f.x + 9, f.y - 24 + Math.sin(time * 3 + f.x) * 2, "#cfd6ff", 11);
  if (f.slow > 0) { ctx.fillStyle = "#c8f0ffa0"; ctx.fillRect(Math.round(f.x - f.r - 2), Math.round(f.y - f.r - 8), f.r * 2 + 4, f.r * 2 + 10); ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(f.x - f.r), Math.round(f.y - f.r - 6), 3, 6); } if (f.burn > 0 && Math.random() < 0.3) G.parts.push({ x: f.x + rnd(-6, 6), y: f.y - 6, vx: 0, vy: -40, t: 0.35, k: oneOf(["#ff8a3a", "#ffd04a"]), r: 2 });
  if (f.mode === "warn") word("!", f.x, f.y - f.r - 20, "#ff6a6a", 16); if (f.hp < f.max) { ctx.fillStyle = "#1a1230"; ctx.fillRect(Math.round(f.x - 11), Math.round(f.y + 9), 22, 4); ctx.fillStyle = "#ff6a7a"; ctx.fillRect(Math.round(f.x - 10), Math.round(f.y + 10), Math.round(20 * f.hp / f.max), 2); }
}
function line(f, a, L, w) { ctx.fillStyle = "#ff5a6a66"; for (let i = f.r; i < L; i += 4) { ctx.fillRect(Math.round(f.x + Math.cos(a) * i - w / 4), Math.round(f.y + Math.sin(a) * i - w / 4), w / 2, w / 2); } }
function bar(x, y, w, v, k, back = "#1a1230") { ctx.fillStyle = back; ctx.fillRect(x - 1, y - 1, w + 2, 9); ctx.fillStyle = "#4a3f66"; ctx.fillRect(x, y, w, 7); ctx.fillStyle = k; ctx.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), 7); ctx.fillStyle = "#ffffff50"; ctx.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), 2); }
function draw() {
  if (!G) return drawTower(); ctx.save(); if (shakeT > 0) ctx.translate(Math.round(rnd(-1, 1) * shakeT * 9), Math.round(rnd(-1, 1) * shakeT * 9)); ctx.translate(-Math.round(G.cam.x), -Math.round(G.cam.y)); ctx.drawImage(G.pic, 0, 0); drawThings();
  G.doors.forEach(d => { if (d.hole) return; const lit = 0.5 + Math.sin(time * 4) * 0.5, k = { elite: "#ff6a7a", boss: "#ffd04a", mini: "#d8a0ff", heart: "#ff9ab0", chimes: "#ffe08a", note: "#9ff0e0" }[d.prize]; ctx.fillStyle = "#1a1230"; ctx.fillRect(d.x - 20, 10, 40, 54); ctx.fillStyle = "#5a3f30"; ctx.fillRect(d.x - 17, 13, 34, 51); ctx.fillStyle = k; ctx.fillRect(d.x - 14, 16, 28, 48); ctx.fillStyle = "#ffffff" + (lit > 0.5 ? "60" : "30"); ctx.fillRect(d.x - 10, 20, 20, 44); ctx.font = "16px serif"; ctx.textAlign = "center"; ctx.fillStyle = "#1a1230"; ctx.fillText(DOORS[d.prize][0], d.x, 44); word(DOORS[d.prize][1], d.x, 78, "#fff", 11); });
  G.zones.forEach(z => { if (!z.foe) return; const k = z.t / z.delay; disc(z.x, z.y, z.r, "#ff4a5a38"); disc(z.x, z.y, z.r * k, "#ff4a5a50"); hoop(z.x, z.y, z.r, "#ff8a8a", 1); });
  G.fires.forEach(z => { const s = Math.min(1, z.t), w = Math.floor(time * 9 + z.x) % 3, C = FLAMES[z.h.id]; [[C[1], 5, 9], [C[2], 3, 7], [C[3], 1, 4]].forEach(([k, a, t]) => { ctx.fillStyle = k; for (let j = 0; j < t * s; j++) { const c = Math.max(1, Math.round(a * (1 - j / t))); ctx.fillRect(Math.round(z.x) - c + (j > 3 ? w - 1 : 0), Math.round(z.y) + 3 - j, c * 2, 1); } }); });
  [...G.heroes, ...G.foes].forEach(o => { if (o.mode !== "in") disc(o.x, o.y + (o.jack ? 25 : o.boss ? 34 : 5), o.r * 1.1, "#00000048", 0.4); });
  G.parts.forEach(p => { if (p.ghost) { ctx.globalAlpha = p.t * 2; at(heroArt(p.ghost, 1), p.x, p.y - 35, p.dir < 0); ctx.globalAlpha = 1; } });
  [...G.heroes.map(h => [h.y, () => drawHero(h)]), ...G.foes.map(f => [f.y + (f.boss ? 20 : 0), () => drawFoe(f)])].sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  G.shots.forEach(s => { const x = Math.round(s.x), y = Math.round(s.y); if (s.kind === "arrow") { const a = Math.atan2(s.vy, s.vx); for (let i = 0; i < 12; i++) { ctx.fillStyle = i < 3 ? "#bfe8ff" : i > 9 ? "#ff8a9a" : "#f0e4c4"; ctx.fillRect(Math.round(s.x - Math.cos(a) * i), Math.round(s.y - Math.sin(a) * i), 2, 2); } } else if (s.kind === "fireball") { const C = FLAMES[s.h.id]; disc(x, y, 9, C[1]); disc(x, y, 7, C[2]); disc(x, y, 4, C[3]); if (Math.random() < 0.5) G.parts.push({ x, y, vx: rnd(-20, 20), vy: rnd(-20, 20), t: 0.3, k: "#ff9a3a", r: 3 }); } else if (s.kind === "bubble") { disc(x, y, 7, "#2a8a9a"); disc(x, y, 6, "#7fe3e0"); ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 3, y - 4, 2, 2); } else { disc(x, y, 6, "#3a1440"); disc(x, y, 5, "#ff5a9a"); disc(x, y, 3, "#ffd0e4"); } });
  G.parts.forEach(p => { if (p.ghost) return; if (p.line) { const [a, b, c, d] = p.line; ctx.fillStyle = "#fff6a0"; for (let i = 0; i <= 14; i++) ctx.fillRect(Math.round(a + (c - a) * i / 14 + rnd(-4, 4)), Math.round(b + (d - b) * i / 14 + rnd(-4, 4)), 3, 3); return; } if (p.ring) { hoop(p.ring[0], p.ring[1], p.ring[2] * (1 - p.t / 0.4), "#fff2b0", 3); return; } ctx.fillStyle = p.k; ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.ceil(p.r), Math.ceil(p.r)); });
  G.nums.forEach(m => { ctx.globalAlpha = Math.min(1, m.t * 3); word(m.s, m.x, m.y, m.k, 12); ctx.globalAlpha = 1; }); ctx.restore();
  if (G.wild) { ctx.fillStyle = "#120e22d0"; ctx.fillRect(0, 338, 640, 22); }
  drawMore(); G.heroes.forEach((h, i) => { const x = i ? 446 : 12, y = 343; bar(x, y, 100, h.hp / maxHp(h), "#ff6a7a"); word(Math.ceil(h.hp) + "/" + maxHp(h), x + 50, y + 7, "#fff", 9); bar(x + 108, y, 46, 1 - h.sp / (9 * Math.pow(0.75, n("chorus"))), h.sp > 0 ? "#7a6ab0" : "#7fe3e0"); word(h.sp > 0 ? "" : "special!", x + 131, y + 7, "#fff", 9); });
  word("🔔 " + Math.floor(G.phase === "home" ? save.chimes : G.chimes), 628, 18, "#ffe08a", 13, "right"); Object.entries(G.notes).forEach(([k, c], i) => { ctx.font = "11px serif"; ctx.textAlign = "left"; ctx.fillStyle = "#fff"; const x = 200 + i * Math.min(19, (G.heroes.length > 1 ? 236 : 420) / Object.keys(G.notes).length); ctx.fillText(NOTES[k][0], x, 352); if (c > 1) word(c, x + 14, 355, "#ffe04a", 9); });
  const b = G.foes.find(f => f.boss); if (b) { word(b.name, 320, 18, "#ffe04a", 14); bar(200, 24, 240, b.hp / b.max, "#e84a7a"); } if (G.title > 0) { ctx.globalAlpha = Math.min(1, G.title); word(G.name, 320, 200, G.room === ROOMS ? "#ff8a9a" : "#fff", 26); ctx.globalAlpha = 1; } if (G.phase === "doors") word(G.doors.length > 1 ? "Choose a door!" : G.doors[0].prize === "boss" ? "The boss is next…" : G.doors[0].hole ? "Jump in!" : "A mini boss is next…", 320, 158, "#ffe08a", 16);
}
const stars = Array.from({ length: 90 }, (_, i) => [spot(i, 1) * 640, spot(i, 2) * 250, spot(i, 3)]);
function drawTower() {
  for (let y = 0; y < 360; y += 3) { ctx.fillStyle = tint("#141a44", y / 900 + 0.02); ctx.fillRect(0, y, 640, 3); } stars.forEach(([x, y, s]) => { ctx.fillStyle = s > 0.7 && Math.sin(time * 2 + x) > 0 ? "#ffffff" : "#8a94d8"; ctx.fillRect(x, y, s > 0.85 ? 2 : 1, s > 0.85 ? 2 : 1); }); disc(540, 66, 26, "#f4ecd0"); disc(530, 60, 24, tint("#141a44", 0.09));
  for (let x = 0; x < 640; x += 2) { const h = 50 + Math.sin(x / 60) * 14 + Math.sin(x / 23) * 6; ctx.fillStyle = "#c4d4f4"; ctx.fillRect(x, 360 - h, 2, h); ctx.fillStyle = "#ffffff"; ctx.fillRect(x, 360 - h, 2, 4); } [[120, 0], [520, 0]].forEach(([X]) => { ctx.fillStyle = "#4a4470"; ctx.fillRect(X - 34, 60, 68, 260); for (let j = 0; j < 22; j++) for (let i = 0; i < 6; i++) { ctx.fillStyle = tint("#5a5488", (spot(i + X, j) - 0.5) * 0.3); ctx.fillRect(X - 34 + i * 12 - j % 2 * 4, 62 + j * 12, 11, 11); } ctx.fillStyle = "#1a1230"; ctx.fillRect(X - 22, 74, 44, 44); disc(X, 98 + Math.sin(time * 1.6) * 0, 13, "#e9b83c"); ctx.fillStyle = "#e9b83c"; ctx.fillRect(X - 17, 104, 34, 6); ctx.fillStyle = "#ffe9a0"; ctx.fillRect(X - 8, 90, 3, 12); for (let i = 0; i < 9; i++) { ctx.fillStyle = "#e4f2ff"; ctx.fillRect(X - 34 + i * 8, 60, 6, 6 + spot(i, X) * 16); } for (let j = 0; j < 34; j++) { ctx.fillStyle = j % 4 ? "#3a5aa0" : "#6a8ad0"; ctx.fillRect(X - 42 + j * 1.24, 58 - j, 84 - j * 2.48, 1); } });
  Object.keys(HEROES).forEach((id, i) => { const x = [50, 190, 455, 600, 320][i]; disc(x, 322, 9, "#00000040", 0.4); at(heroArt(id, 1 + Math.floor(time * 3 + i) % 2), x, 282, i > 1); });
  for (let i = 0; i < 50; i++) { ctx.fillStyle = "#ffffff"; ctx.fillRect((i * 97 + Math.sin(time + i) * 14 + time * 9) % 640, (i * 53 + time * (18 + i % 5 * 7)) % 360, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
}

// A gentle little tune, different on each floor of the tower
let nextNote = 0, noteN = 0; const SCALES = [[196, 233, 262, 294, 349], [220, 262, 294, 330, 392], [247, 294, 330, 370, 440], [185, 220, 247, 294, 330]];
function tune() { if (!save.music || !save.sound || busy && G || !started || time < nextNote) return; const S = SCALES[G ? G.realm : 1], b = G && G.foes.some(f => f.boss), p = noteN++; nextNote = time + (b ? 0.19 : 0.27); if ((p * 7 + (p >> 3)) % 5 < 3) beep(0, 0.22, S[(p * 3 + (p >> 2)) % 5], S[(p * 3 + (p >> 2)) % 5], 0.012); if (p % 8 === 0) beep(0, 0.5, S[p / 8 % 3] / 2, S[p / 8 % 3] / 2, 0.022); }
let started = false, last = performance.now(); const BG = {};
function frame(now) { const dt = Math.min(0.034, (now - last) / 1000); last = now; time += dt; if (G && !busy && !BG.hold) { step(dt); } Object.keys(KEYS).forEach(k => { if (k[0] === "!") delete KEYS[k]; }); draw(); tune(); requestAnimationFrame(frame); }

addEventListener("keydown", e => { started = true; if (busy) return menuKey(e); if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Slash", "Enter", "Tab"].includes(e.code)) e.preventDefault(); if (e.repeat) return; KEYS[e.code] = true; KEYS["!" + e.code] = true; if (e.code !== "Space") { /* only the mouse turns on mouse aiming */ } else mouse.used = false; if (e.code === "KeyP" || e.code === "Escape") pausePage(); });
addEventListener("keyup", e => delete KEYS[e.code]); const letGo = () => { Object.keys(KEYS).forEach(k => delete KEYS[k]); mouse.l = false; }; addEventListener("blur", () => { letGo(); if (G && !busy) pausePage(); });
const point = e => { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * 640; mouse.y = (e.clientY - r.top) / r.height * 360; };
addEventListener("mousemove", point); cv.addEventListener("mousedown", e => { started = true; point(e); mouse.used = true; if (e.button === 2) KEYS["!mouse"] = true; else { mouse.l = true; KEYS["!click"] = true; } }); addEventListener("mouseup", () => mouse.l = false); addEventListener("contextmenu", e => { if (!busy) e.preventDefault(); });
