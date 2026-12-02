// ===== Ore Rush =====
// A side-on mining game. Walk into blocks to dig them, collect ores, sell them in town,
// and spend the coins on better tools, tickets to new mines, and a bigger home.
//
// The parts of this file:
//   1. Setting up       2. Saving         3. Building the worlds (town, home, mines)
//   4. Pictures of blocks                 5. Moving and digging
//   6. Ladders, ropes, dynamite, potions  7. Shops and other places
//   8. Drawing          9. Keys and buttons   10. Go!

// ===== 1. Setting up =====
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 960, H = 576;
// Draw at the screen's real sharpness (phones and new laptops have extra-tiny pixels)
const DPR = Math.min(2, window.devicePixelRatio || 1);
canvas.width = W * DPR;
canvas.height = H * DPR;
const testing = location.search.includes("test");
function el(id) { return document.getElementById(id); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function rand(a, b) { return a + Math.random() * (b - a); }
function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
function sound(fn) { try { fn(); } catch (e) { } }      // (sounds can fail before you've clicked)

ROCKS.wall = { name: "Wall", tier: 99, hard: 99, colour: "#6a4428" };   // the walls inside your home

let mode = "intro";       // intro, play, panel or paused
let world = null;         // the place you are in right now (town, home or a mine)
const keys = {};
let toast = { text: "", time: 0 };
let particles = [];
let bombs = [];
let shake = 0;
let hurtFlash = 0;
let clock = 0;

// Everything about you that gets saved
let state = null;
function newState(name, shirt) {
  return {
    name: name, shirt: shirt, coins: 0, health: 100,
    pick: 0, bag: 0, lamp: 0,                 // which pickaxe, bag and lamp you have (a number in the lists in data.js)
    items: { ladder: 10, rope: 1, dynamite: 0, potion: 1 },
    gear: {}, ores: {}, found: {}, tickets: { hills: true },
    house: 0, furniture: [], earned: 0, deepest: 0, seen: {},
  };
}

// You, the miner. x and y are your top-left corner, measured in blocks.
const me = { x: 0, y: 0, w: 0.62, h: 0.86, vx: 0, vy: 0, ground: false, climbing: false, face: 1,
  peak: 0, dig: null, swing: 0, lavaTick: 0 };

function say(text, seconds) {
  toast.text = text;
  toast.time = seconds || 3;
}

// ===== 2. Saving =====
const SAVE = "orerush-save";
function save() {
  if (!state || testing) return;
  try { localStorage.setItem(SAVE, JSON.stringify(state)); } catch (e) { }
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE));
    if (!s || !s.name) return null;
    const fresh = newState(s.name, s.shirt);
    for (const k in fresh) if (s[k] === undefined) s[k] = fresh[k];
    return s;
  } catch (e) { return null; }
}

// ===== 3. Building the worlds =====
// A world is a grid of blocks. Each square holds the name of a block ("" means empty air).
// "back" remembers which rock was there first, so dug-out holes show a dark rock wall behind.
function makeWorld(kind, w, h) {
  return { kind: kind, w: w, h: h, t: new Array(w * h).fill(""), back: new Array(w * h).fill(""), places: [] };
}
function get(x, y) {
  if (x < 0 || x >= world.w || y >= world.h) return "bedrock";
  if (y < 0) return "";
  return world.t[y * world.w + x];
}
function set(x, y, id) {
  if (x < 0 || x >= world.w || y < 0 || y >= world.h) return;
  world.t[y * world.w + x] = id;
}
function solid(id) { return !!(ROCKS[id] || ORES[id]); }

// ----- The town of Pebbleton -----
const GROUND = 14;     // which row the ground is on, in town and at home
const TOWN = [
  { id: "station",   x: 2,  w: 9,  name: "Train Station" },
  { id: "ores",      x: 13, w: 7,  name: "Ore Shop" },
  { id: "tools",     x: 22, w: 7,  name: "Tool Shop" },
  { id: "furniture", x: 31, w: 7,  name: "Furniture Shop" },
  { id: "builder",   x: 40, w: 7,  name: "Builder's Yard" },
  { id: "home",      x: 50, w: 10, name: "Your home" },
];
function makeTown() {
  const t = makeWorld("town", 62, 18);
  for (let y = GROUND; y < t.h; y++) for (let x = 0; x < t.w; x++) t.t[y * t.w + x] = "townground";
  t.places = TOWN.map(function (b) { return { id: b.id, x0: b.x + 1, x1: b.x + b.w - 1, name: b.name }; });
  return t;
}

// ----- Your home (inside) -----
function makeHome() {
  const house = HOUSES[state.house];
  const t = makeWorld("home", house.wide, 18);
  for (let y = 0; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) {
      if (y >= GROUND) t.t[y * t.w + x] = "floor";
      else if (y < 6 || x === 0 || x === t.w - 1) t.t[y * t.w + x] = "wall";
    }
  }
  t.places.push({ id: "door", x0: 1, x1: 3, name: "Go outside" });
  state.furniture.forEach(function (f, i) {
    const x = furnitureSpot(i);
    if (f === "bed") t.places.push({ id: "bed", x0: x - 1.2, x1: x + 1.2, name: "Sleep in your bed" });
    if (f === "piano") t.places.push({ id: "piano", x0: x - 1, x1: x + 1, name: "Play the piano" });
    if (f === "cat") t.places.push({ id: "cat", x0: x - 1, x1: x + 1, name: "Stroke your cat" });
    if (f === "arcade") t.places.push({ id: "arcade", x0: x - 1, x1: x + 1, name: "Play the arcade machine" });
  });
  if (state.furniture.indexOf("bed") < 0) t.places.push({ id: "floor", x0: 3.5, x1: t.w - 1, name: "Have a nap" });
  return t;
}
// Where piece of furniture number i stands in your home (measured in blocks from the left)
function furnitureSpot(i) {
  const house = HOUSES[state.house];
  const gap = (house.wide - 6) / house.room;
  return 4.5 + gap * i + gap / 2 - 0.5;
}

// ----- A mine -----
function rockAt(mine, depth) {
  for (const layer of mine.layers) if (depth < layer[0]) return layer[1];
  return mine.layers[mine.layers.length - 1][1];
}
function makeMine(mine) {
  const t = makeWorld("mine", MINE_W, SKY + MINE_DEEP + 1);
  t.mine = mine;
  const at = function (x, y) { return y * t.w + x; };
  // Fill it with rock, in layers
  for (let y = SKY; y < t.h; y++) {
    for (let x = 0; x < t.w; x++) {
      const rock = (x === 0 || x === t.w - 1 || y === t.h - 1) ? "bedrock" : rockAt(mine, y - SKY);
      t.t[at(x, y)] = rock;
      t.back[at(x, y)] = rock === "bedrock" ? rockAt(mine, y - SKY) : rock;
    }
  }
  // Ores grow in "veins": little wiggly clumps
  for (const o of mine.ores) {
    const [id, from, to, veins, size] = o;
    for (let v = 0; v < veins; v++) {
      let x = randInt(1, t.w - 2), y = SKY + randInt(from, Math.min(to, MINE_DEEP - 1));
      for (let s = 0; s < size; s++) {
        if (x > 0 && x < t.w - 1 && y > SKY && y < t.h - 1 && ROCKS[t.t[at(x, y)]]) t.t[at(x, y)] = id;
        if (Math.random() < 0.5) x += Math.random() < 0.5 ? -1 : 1; else y += Math.random() < 0.5 ? -1 : 1;
      }
    }
  }
  // Caves: empty tunnels that wiggle through the rock
  for (let c = 0; c < 16; c++) {
    let x = randInt(3, t.w - 4), y = SKY + randInt(10, MINE_DEEP - 6);
    let dir = rand(0, Math.PI * 2);
    const length = randInt(15, 45);
    for (let s = 0; s < length; s++) {
      for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) {
        const cx = Math.round(x) + dx, cy = Math.round(y) + dy;
        if (cx > 0 && cx < t.w - 1 && cy > SKY + 8 && cy < t.h - 2) t.t[at(cx, cy)] = "";
      }
      dir += rand(-0.6, 0.6);
      x += Math.cos(dir); y += Math.sin(dir) * 0.6;
    }
  }
  // In Fire Mountain, the bottoms of deep caves are full of lava
  if (mine.lava) {
    for (let y = SKY + 25; y < t.h - 1; y++) {
      for (let x = 1; x < t.w - 1; x++) {
        if (t.t[at(x, y)] === "" && solid(t.t[at(x, y + 1)]) && Math.random() < 0.45) t.t[at(x, y)] = "lava";
      }
    }
  }
  // The train station sign at the top on the left
  t.places.push({ id: "train", x0: 1, x1: 6, name: "Ride the train back to town" });
  return t;
}

// Go somewhere new
function enter(newWorld, x) {
  world = newWorld;
  me.x = x;
  me.y = (world.kind === "mine" ? SKY : GROUND) - me.h - 0.01;
  me.vx = me.vy = 0;
  me.climbing = false;
  me.dig = null;
  me.peak = me.y;
  bombs = [];
  particles = [];
}
function goTown(x) {
  enter(makeTown(), x === undefined ? 11.5 : x);
  save();
}
function goHome() {
  enter(makeHome(), 2);
  const homeName = HOUSES[state.house].name;
  say("Welcome home to your " + homeName.toLowerCase() + "!", 3);
}
function goMine(id) {
  const mine = MINES.find(function (m) { return m.id === id; });
  enter(makeMine(mine), 7.5);
  say("Welcome to " + mine.name + "! Walk into a block to dig it, or press S to dig down.", 5);
  sound(function () { playTone(0, 0.15, 330, 330, 0.06); playTone(0.18, 0.15, 440, 440, 0.06); playTone(0.36, 0.3, 660, 660, 0.06); });
}

// ===== 4. Pictures of blocks =====
// Each block gets a little 32 x 32 picture, drawn once at the start and reused.
let seed = 1;
function seeded() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = function (c) { return clamp(Math.round(c + amount * 255), 0, 255); };
  return "rgb(" + f(n >> 16) + "," + f((n >> 8) & 255) + "," + f(n & 255) + ")";
}
function picture(draw) {
  const c = document.createElement("canvas");
  c.width = c.height = TILE * DPR;
  const g = c.getContext("2d");
  g.scale(DPR, DPR);
  draw(g);
  return c;
}
// A rectangle with rounded corners
function rounded(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
const rockPics = {}, darkPics = {}, orePics = {};
function makePictures() {
  for (const id in ROCKS) {
    const rock = ROCKS[id];
    seed = id.length * 977 + id.charCodeAt(0) * 31;
    rockPics[id] = picture(function (g) {
      // a smooth gradient, a little lighter at the top
      const grad = g.createLinearGradient(0, 0, TILE, TILE);
      grad.addColorStop(0, shade(rock.colour, 0.07));
      grad.addColorStop(1, shade(rock.colour, -0.07));
      g.fillStyle = grad;
      g.fillRect(0, 0, TILE, TILE);
      // soft round pebbles
      for (let i = 0; i < 9; i++) {
        g.fillStyle = seeded() < 0.5 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.08)";
        g.beginPath();
        g.arc(3 + seeded() * 26, 3 + seeded() * 26, 1 + seeded() * 3, 0, Math.PI * 2);
        g.fill();
      }
      if (id === "floor" || id === "wall") {   // planks
        g.fillStyle = "rgba(0,0,0,0.12)";
        for (let y = 0; y < TILE; y += 8) g.fillRect(0, y, TILE, 1);
      }
      if (id === "ice" || id === "crystal" || id === "geode") {
        g.fillStyle = "rgba(255,255,255,0.16)";
        g.beginPath(); g.moveTo(4, 28); g.lineTo(13, 6); g.lineTo(17, 6); g.lineTo(9, 28); g.fill();
      }
      // a bevel: light along the top and left, shadow along the bottom and right
      g.fillStyle = "rgba(255,255,255,0.06)";
      g.fillRect(0, 0, TILE, 1.5); g.fillRect(0, 0, 1.5, TILE);
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(0, TILE - 1.5, TILE, 1.5); g.fillRect(TILE - 1.5, 0, 1.5, TILE);
    });
    darkPics[id] = picture(function (g) {
      g.drawImage(rockPics[id], 0, 0, TILE, TILE);
      g.fillStyle = "rgba(6,8,18,0.66)";
      g.fillRect(0, 0, TILE, TILE);
    });
  }
  for (const id in ORES) {
    const ore = ORES[id];
    seed = id.length * 1231 + id.charCodeAt(1) * 17;
    orePics[id] = picture(function (g) {
      const light = shade(ore.dots || "#9a6a2a", 0.25), deep = shade(ore.dots || "#9a6a2a", -0.25);
      if (ore.chest) {
        const grad = g.createLinearGradient(0, 8, 0, 27);
        grad.addColorStop(0, "#b07a3a"); grad.addColorStop(1, "#6a3e14");
        g.fillStyle = grad; rounded(g, 5, 9, 22, 18, 4); g.fill();
        g.fillStyle = "#ffd23a"; g.fillRect(5, 15, 22, 2); rounded(g, 13.5, 13, 5, 7, 1.5); g.fill();
        return;
      }
      if (ore.idol) {
        const grad = g.createLinearGradient(10, 6, 22, 28);
        grad.addColorStop(0, "#fff2a0"); grad.addColorStop(1, "#d89a10");
        g.fillStyle = grad;
        g.beginPath(); g.arc(16, 10, 4, 0, Math.PI * 2); g.fill();
        rounded(g, 11, 14, 10, 10, 3); g.fill();
        g.fillRect(12, 23, 3, 4); g.fillRect(17, 23, 3, 4);
        return;
      }
      if (ore.bone) {
        g.strokeStyle = ore.dots; g.lineCap = "round";
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(8, 16); g.lineTo(24, 16); g.stroke();
        g.fillStyle = ore.dots;
        [[7, 13], [7, 19], [25, 13], [25, 19]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 3, 0, Math.PI * 2); g.fill(); });
        if (id === "fossil") { g.lineWidth = 3; g.beginPath(); g.moveTo(11, 23); g.lineTo(21, 23); g.moveTo(13, 6); g.lineTo(13, 11); g.stroke(); }
        return;
      }
      const count = ore.gem ? 3 : 5;
      for (let i = 0; i < count; i++) {
        const x = 5 + seeded() * 18, y = 5 + seeded() * 18, s = ore.gem ? 6 + seeded() * 4 : 4 + seeded() * 3;
        const grad = g.createLinearGradient(x, y, x + s, y + s);
        grad.addColorStop(0, light);
        grad.addColorStop(1, deep);
        g.fillStyle = grad;
        g.beginPath();
        if (ore.gem) {           // gems are cut crystals
          g.moveTo(x + s / 2, y - 2); g.lineTo(x + s, y + s * 0.35); g.lineTo(x + s / 2, y + s + 2); g.lineTo(x, y + s * 0.35);
        } else {                 // metals are smooth round nuggets
          g.ellipse(x + s / 2, y + s / 2, s / 2 + 1, s / 2, seeded(), 0, Math.PI * 2);
        }
        g.closePath();
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.75)";   // a shiny spot
        g.beginPath(); g.arc(x + s * 0.4, y + s * 0.3, ore.gem ? 1.4 : 1.1, 0, Math.PI * 2); g.fill();
      }
    });
  }
}
// A small picture of an ore, for the shop lists
function swatch(id) {
  return '<span class="swatch" style="background:' + (ORES[id].dots || "#9a6a2a") + '"></span>';
}

// ===== 5. Moving and digging =====
function onLadderNow() {
  const cx = Math.floor(me.x + me.w / 2);
  return get(cx, Math.floor(me.y + me.h / 2)) === "ladder" || get(cx, Math.floor(me.y + me.h - 0.05)) === "ladder";
}
function inLava() {
  for (let y = Math.floor(me.y); y <= Math.floor(me.y + me.h - 0.01); y++)
    for (let x = Math.floor(me.x); x <= Math.floor(me.x + me.w - 0.01); x++)
      if (get(x, y) === "lava") return true;
  return false;
}
// Can you stand on the block at (x, y)? Solid blocks yes, and the very top of a ladder too.
function standable(x, y, down) {
  const id = get(x, y);
  if (solid(id)) return true;
  return id === "ladder" && !down && get(x, y - 1) !== "ladder";
}

function tick(dt) {
  clock += dt;
  const left = keys.KeyA || keys.ArrowLeft, right = keys.KeyD || keys.ArrowRight;
  const up = keys.KeyW || keys.ArrowUp, down = keys.KeyS || keys.ArrowDown;
  const jump = keys.Space;
  const lava = inLava();

  // ----- Walking -----
  const speed = 5;
  me.vx = (right ? speed : 0) - (left ? speed : 0);
  if (me.vx) me.face = me.vx > 0 ? 1 : -1;

  // ----- Ladders -----
  const ladder = onLadderNow();
  if (ladder && (up || down)) me.climbing = true;
  if (!ladder) me.climbing = false;

  const canAct = me.ground || me.climbing;
  const cx = Math.floor(me.x + me.w / 2);
  const blockAbove = solid(get(cx, Math.floor(me.y - 0.05)));

  if (me.climbing) {
    me.vy = up ? -4 : down ? 4 : 0;
    if (jump) { me.climbing = false; me.vy = -9; }
  } else {
    me.vy = Math.min(me.vy + 30 * dt, 18);      // gravity
    if (lava) me.vy = Math.min(me.vy, 2.5);    // lava is thick and slow
    if ((jump || (up && !blockAbove)) && (me.ground || lava)) {
      me.vy = lava ? -6 : -9.6;
      me.ground = false;
      sound(function () { playTone(0, 0.08, 300, 500, 0.03); });
    }
  }

  // ----- Digging: find the block you are pushing against -----
  let target = null;
  if (canAct) {
    const feetRow = Math.floor(me.y + me.h - 0.05), headRow = Math.floor(me.y + 0.05), midRow = Math.floor(me.y + me.h / 2);
    if (down && !(me.climbing && !solid(get(cx, Math.floor(me.y + me.h + 0.05))))) {
      const ty = Math.floor(me.y + me.h + 0.05);
      if (solid(get(cx, ty))) target = { x: cx, y: ty };
    } else if (left || right) {
      const tx = right ? Math.floor(me.x + me.w + 0.08) : Math.floor(me.x - 0.08);
      for (const ty of [midRow, feetRow, headRow]) {
        if (solid(get(tx, ty))) { target = { x: tx, y: ty }; break; }
      }
    } else if (up && blockAbove) {
      target = { x: cx, y: Math.floor(me.y - 0.05) };
    }
  }
  if (target) {
    // Shuffle to the middle of the block when digging down, so you fit in the hole
    if (target.y > me.y + me.h - 0.1) me.x += clamp(target.x + 0.5 - me.w / 2 - me.x, -3 * dt, 3 * dt);
    digAt(target, dt);
  } else {
    me.dig = null;
  }
  me.swing = me.dig ? me.swing + dt * 14 : 0;

  // ----- Moving, and bumping into blocks -----
  moveX(me.vx * dt);
  const wasGround = me.ground;
  moveY(me.vy * dt, down);
  if (me.climbing || me.vy < 0 || lava) me.peak = me.y;
  if (me.ground && !wasGround) {
    const fall = me.y - me.peak;
    if (fall > 4) {
      hurt(Math.round((fall - 4) * 7));
      say("Ouch! That was a long way down. Ladders help you get down safely.", 3);
    }
    me.peak = me.y;
  }
  if (me.ground) me.peak = me.y;

  // ----- Lava hurts -----
  if (lava) {
    me.lavaTick -= dt;
    hurt(40 * dt, true);
    if (me.lavaTick <= 0) {
      me.lavaTick = 0.4;
      say("Hot hot hot! Jump out of the lava!", 1.5);
      sound(function () { playNoise(0, 0.25, 2000, 400, 0.08); });
    }
  }

  // ----- How deep have you been? -----
  if (world.kind === "mine") {
    const depth = depthNow();
    if (depth > state.deepest) state.deepest = depth;
  }

  updateBombs(dt);
  for (const p of particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 20 * dt; p.life -= dt;
  }
  particles = particles.filter(function (p) { return p.life > 0; });
  if (toast.time > 0) toast.time -= dt;
  if (hurtFlash > 0) hurtFlash -= dt;
  if (shake > 0) shake -= dt;
  saveTimer -= dt;
  if (saveTimer <= 0) { saveTimer = 5; save(); }
}
let saveTimer = 5;

function depthNow() {
  return world.kind === "mine" ? Math.max(0, Math.floor(me.y + me.h - SKY)) : 0;
}

function moveX(dx) {
  me.x += dx;
  const top = Math.floor(me.y + 0.01), bottom = Math.floor(me.y + me.h - 0.01);
  if (dx > 0) {
    const tx = Math.floor(me.x + me.w);
    for (let y = top; y <= bottom; y++) if (solid(get(tx, y))) { me.x = tx - me.w - 0.001; break; }
  } else if (dx < 0) {
    const tx = Math.floor(me.x);
    for (let y = top; y <= bottom; y++) if (solid(get(tx, y))) { me.x = tx + 1.001; break; }
  }
}
function moveY(dy, down) {
  const oldBottom = me.y + me.h;
  me.y += dy;
  me.ground = false;
  const leftCol = Math.floor(me.x + 0.01), rightCol = Math.floor(me.x + me.w - 0.01);
  if (dy > 0) {
    const ty = Math.floor(me.y + me.h);
    for (let x = leftCol; x <= rightCol; x++) {
      const isTopOfLadder = get(x, ty) === "ladder" && oldBottom <= ty + 0.02;
      if (solid(get(x, ty)) || (isTopOfLadder && standable(x, ty, down) && !me.climbing)) {
        me.y = ty - me.h;
        me.vy = 0;
        me.ground = true;
        break;
      }
    }
  } else if (dy < 0) {
    const ty = Math.floor(me.y);
    for (let x = leftCol; x <= rightCol; x++) {
      if (solid(get(x, ty))) { me.y = ty + 1.001; me.vy = 0; break; }
    }
  }
}

// How long a block takes to dig, with the pickaxe you have
function digTime(id) {
  const info = ROCKS[id] || ORES[id];
  const hard = ROCKS[id] ? info.hard : 0.7 + info.tier * 0.12;
  const power = PICKS[state.pick].power;
  return Math.max(0.07, hard * Math.pow(0.62, power - info.tier));
}
let tooHardTimer = 0;
function digAt(target, dt) {
  const id = get(target.x, target.y);
  const info = ROCKS[id] || ORES[id];
  if (info.tier > PICKS[state.pick].power) {
    me.dig = null;
    tooHardTimer -= dt;
    if (tooHardTimer <= 0) {
      tooHardTimer = 1.5;
      if (info.tier >= 99) say(id === "bedrock" ? "That's bedrock. Nothing can dig through it!" : "You can't dig that.", 2);
      else say(info.name + " is too hard for your " + PICKS[state.pick].name.toLowerCase() + ". You need a pickaxe with strength " + info.tier + ".", 3);
      sound(function () { playTone(0, 0.06, 220, 180, 0.04); });
    }
    return;
  }
  if (!me.dig || me.dig.x !== target.x || me.dig.y !== target.y) me.dig = { x: target.x, y: target.y, t: 0, tap: 0 };
  me.dig.t += dt;
  me.dig.tap -= dt;
  if (me.dig.tap <= 0) {
    me.dig.tap = 0.16;
    sound(function () { playNoise(0, 0.04, 2400, 900, 0.03); });
    chips(target.x + 0.5, target.y + 0.5, (ROCKS[world.back[target.y * world.w + target.x]] || info).colour || "#888", 2);
  }
  if (me.dig.t >= digTime(id)) {
    breakBlock(target.x, target.y, false);
    me.dig = null;
  }
}

function bagCount() {
  let n = 0;
  for (const id in state.ores) n += state.ores[id];
  return n;
}

// A block breaks! If it was an ore, it goes in your bag.
let fullWarning = 0;
function breakBlock(x, y, quiet) {
  const id = get(x, y);
  set(x, y, "");
  const back = ROCKS[world.back[y * world.w + x]];
  chips(x + 0.5, y + 0.5, ROCKS[id] ? ROCKS[id].colour : (back ? back.colour : "#888"), 6);
  if (!quiet) sound(function () { playNoise(0, 0.08, 900, 200, 0.07); });
  const ore = ORES[id];
  if (!ore) return;
  if (ore.chest) {
    const mineNumber = MINES.indexOf(world.mine);
    const coins = Math.round(rand(40, 120) * (1 + mineNumber * 1.6) * (1 + depthNow() / 60));
    state.coins += coins;
    state.earned += coins;
    say("A treasure chest! Inside are " + coins + " coins!", 4);
    sparkle(x + 0.5, y + 0.5, "#ffd23a");
    sound(playJingle);
    return;
  }
  if (bagCount() >= BAGS[state.bag].holds) {
    if (clock > fullWarning) {
      fullWarning = clock + 2;
      say("Your bag is full! The " + ore.name.toLowerCase() + " drops away. Go and sell your things in town.", 3);
    }
    return;
  }
  state.ores[id] = (state.ores[id] || 0) + 1;
  const first = !state.found[id];
  state.found[id] = true;
  sparkle(x + 0.5, y + 0.5, ore.dots);
  say((first ? "NEW! You found your first " : "+1 ") + ore.name + (first ? "! It sells for " + ore.value + " coins." : "  (bag " + bagCount() + "/" + BAGS[state.bag].holds + ")"), first ? 4 : 1.6);
  if (!quiet) sound(function () { playTone(0, 0.08, 880, 1320, 0.05); if (ore.gem) playTone(0.08, 0.12, 1320, 1760, 0.05); });
}

function chips(x, y, colour, n) {
  for (let i = 0; i < n; i++) {
    particles.push({ x: x, y: y, vx: rand(-3, 3), vy: rand(-5, -1), life: rand(0.3, 0.6), colour: colour, size: 4 });
  }
}
function sparkle(x, y, colour) {
  for (let i = 0; i < 12; i++) {
    particles.push({ x: x, y: y, vx: rand(-4, 4), vy: rand(-6, -2), life: rand(0.5, 0.9), colour: colour, size: 5, shiny: true });
  }
}

function hurt(amount, quiet) {
  if (state.health <= 0) return;
  state.health -= amount;
  hurtFlash = 0.3;
  if (!quiet) sound(function () { playTone(0, 0.2, 300, 120, 0.08); });
  if (state.health <= 0) faint();
}

function faint() {
  const spilled = bagCount();
  state.ores = {};
  state.health = 100;
  goTown();
  openPanel("Oh no, you fainted!", '<p>A friendly rescue miner found you and carried you all the way back to Pebbleton.</p>' +
    (spilled ? '<p class="need">The ' + spilled + ' things in your bag spilled out on the way.</p>' : '') +
    '<p>Take care down there! Watch out for long falls and lava, and keep a health potion handy (Q).</p>');
}

// ===== 6. Ladders, ropes, dynamite and potions =====
// A ladder goes up from where you stand, all the way to the top of the hole (one ladder per block)
function putLadder() {
  if (world.kind !== "mine") return say("You only need ladders in the mines.", 2);
  if (state.items.ladder <= 0) return say("You have no ladders left. Buy more at the Tool Shop.", 3);
  const x = Math.floor(me.x + me.w / 2);
  let y = Math.floor(me.y + me.h - 0.05);
  if (get(x, y) !== "" && get(x, y) !== "ladder") return;
  let used = 0;
  while (y >= SKY && state.items.ladder > 0 && (get(x, y) === "" || get(x, y) === "ladder")) {
    if (get(x, y) === "") { set(x, y, "ladder"); state.items.ladder--; used++; }
    y--;
  }
  if (!used) return say("There's already a ladder here.", 2);
  say("You put up " + used + " ladder" + (used > 1 ? "s" : "") + ". Climb with W and S. (" + state.items.ladder + " left)", 3);
  sound(function () { playTone(0, 0.06, 500, 500, 0.04); playTone(0.08, 0.06, 600, 600, 0.04); });
}

function useRope() {
  if (world.kind !== "mine") return say("You only need escape ropes in the mines.", 2);
  if (state.items.rope <= 0) return say("You have no escape ropes. Buy some at the Tool Shop.", 3);
  state.items.rope--;
  me.x = 7.5;
  me.y = SKY - me.h - 0.01;
  me.vy = 0;
  me.peak = me.y;
  me.climbing = false;
  say("Whoosh! The rope pulls you all the way back up.", 3);
  sound(function () { playTone(0, 0.5, 300, 1200, 0.06); });
}

function dropDynamite() {
  if (world.kind !== "mine") return say("Dynamite is only for the mines!", 2);
  if (state.items.dynamite <= 0) return say("You have no dynamite. Buy some at the Tool Shop.", 3);
  state.items.dynamite--;
  bombs.push({ x: me.x + me.w / 2, y: me.y + me.h - 0.3, t: 2.2 });
  say("Fizzz... RUN!", 2);
  sound(function () { playNoise(0, 0.4, 5000, 3000, 0.04); });
}
function updateBombs(dt) {
  for (const b of bombs) {
    b.t -= dt;
    // dynamite falls if there's nothing under it
    if (!solid(get(Math.floor(b.x), Math.floor(b.y + 0.3)))) b.y += 6 * dt;
    if (Math.random() < 0.5) particles.push({ x: b.x, y: b.y - 0.4, vx: rand(-1, 1), vy: rand(-3, -1), life: 0.3, colour: "#ffcc44", size: 3 });
    if (b.t <= 0) explode(b);
  }
  bombs = bombs.filter(function (b) { return b.t > 0; });
}
function explode(b) {
  const power = PICKS[state.pick].power + 1;
  for (let y = Math.floor(b.y - 2); y <= Math.floor(b.y + 2); y++) {
    for (let x = Math.floor(b.x - 2); x <= Math.floor(b.x + 2); x++) {
      const id = get(x, y);
      const info = ROCKS[id] || ORES[id];
      if (!info || info.tier > power) continue;
      if (Math.hypot(x + 0.5 - b.x, y + 0.5 - b.y) <= 1.9) breakBlock(x, y, true);
    }
  }
  for (let i = 0; i < 30; i++) particles.push({ x: b.x, y: b.y, vx: rand(-8, 8), vy: rand(-8, 4), life: rand(0.3, 0.7), colour: Math.random() < 0.5 ? "#ffcc44" : "#ff6a2a", size: 6 });
  shake = 0.4;
  const far = Math.hypot(me.x + me.w / 2 - b.x, me.y + me.h / 2 - b.y);
  if (far < 2.4) {
    hurt(30);
    say("BOOM! You were too close!", 3);
  }
  sound(function () { playNoise(0, 0.7, 1500, 60, 0.35); });
}

function drinkPotion() {
  if (state.items.potion <= 0) return say("You have no health potions. Buy some at the Tool Shop.", 3);
  if (state.health >= 100) return say("Your health is already full.", 2);
  state.items.potion--;
  state.health = 100;
  say("Glug glug! You feel much better.", 2);
  sound(function () { playTone(0, 0.3, 400, 900, 0.05); });
}

// ===== 7. Shops and other places =====
function placeHere() {
  const mid = me.x + me.w / 2;
  return world.places.find(function (p) { return mid >= p.x0 && mid <= p.x1; });
}

function useHere() {
  const place = placeHere();
  if (!place) return;
  const id = place.id;
  if (id === "train") { goTown(4); say("Choo choo! Back in Pebbleton.", 3); return; }
  if (id === "door") { goTown(55); return; }
  if (id === "home") { goHome(); return; }
  if (id === "bed" || id === "floor") {
    state.health = 100;
    sleepFade = 1.6;
    say(id === "bed" ? "Zzzz... You wake up feeling great! Your health is full." : "You curl up on the floor for a nap. Zzzz... Your health is full! (A comfy bed would be nicer.)", 4);
    sound(function () { playTone(0, 0.4, 500, 300, 0.04); playTone(0.5, 0.4, 400, 250, 0.04); });
    save();
    return;
  }
  if (id === "piano") {
    const tune = [523, 587, 659, 523, 659, 698, 784];
    sound(function () { tune.forEach(function (f, i) { playTone(i * 0.18, 0.2, f, f, 0.05); }); });
    say("Plink plonk! You play a happy miner's song.", 3);
    return;
  }
  if (id === "cat") { say("Purrrrr... Your cat is very happy you're home.", 3); sound(function () { playNoise(0, 0.6, 300, 200, 0.05); }); return; }
  if (id === "arcade") { say("Beep boop! You get a new high score on Gem Blaster!", 3); sound(function () { [880, 660, 990, 1320].forEach(function (f, i) { playTone(i * 0.1, 0.1, f, f, 0.04); }); }); return; }
  shopId = id;
  openPanel(place.name, "");
}

let shopId = null;
let sleepFade = 0;

function openPanel(title, html) {
  mode = "panel";
  for (const k in keys) keys[k] = false;
  el("panel-title").textContent = title;
  el("panel").hidden = false;
  if (html) { shopId = null; el("panel-body").innerHTML = html; }
  else fillShop();
  el("panel-coins").textContent = "You have " + state.coins + " coins";
  el("panel").scrollTop = 0;
}
function closePanel() {
  el("panel").hidden = true;
  mode = "play";
  shopId = null;
  if (document.activeElement) document.activeElement.blur();
  save();
}

// A button for something you can buy
function buyButton(what, name, cost, extra, owned, blocked) {
  const can = !owned && !blocked && state.coins >= cost;
  return '<button data-buy="' + what + '"' + (can ? "" : " disabled") + '>' + name + ' <b>' +
    (owned ? "&#10003; got it" : blocked ? blocked : cost + " coins") + '</b><br><span class="dim">' + extra + '</span></button>';
}

function fillShop() {
  let html = "";
  if (shopId === "ores") {
    // ----- Selling -----
    let total = 0, rows = "";
    for (const id in ORES) {
      const n = state.ores[id] || 0;
      if (!n) continue;
      total += n * ORES[id].value;
      rows += '<div class="row">' + swatch(id) + ORES[id].name + " x" + n + ' <span class="dim">(' + ORES[id].value + " each)</span></div>";
    }
    html += '<p>"Hello, ' + esc(state.name) + '! Let me see what you\'ve dug up today."</p>';
    html += rows ? '<div class="list">' + rows + '</div><p><button class="big" data-sell="1">Sell everything for ' + total + ' coins</button></p>'
                 : '<p class="dim">Your bag is empty. Go to the mines and dig something up!</p>';
    // ----- The collection book -----
    let got = 0, all = 0, book = "";
    for (const id in ORES) {
      if (ORES[id].chest) continue;
      all++;
      if (state.found[id]) got++;
      book += '<div class="row">' + (state.found[id] ? swatch(id) + ORES[id].name + ' <span class="dim">' + ORES[id].value + "</span>" : '<span class="dim">??? (' + whereFound(id) + ")</span>") + "</div>";
    }
    html += '<div class="list"><h3>Your collection book: ' + got + " of " + all + " found</h3>" + book + "</div>";
  } else if (shopId === "tools") {
    html += '<div class="list"><h3>Pickaxes (stronger ones dig harder rock, and dig faster)</h3>';
    PICKS.forEach(function (p, i) {
      if (i === 0) return;
      html += buyButton("pick:" + i, p.name, p.cost, "Strength " + p.power, state.pick >= i);
    });
    html += "<h3>Bags (carry more things)</h3>";
    BAGS.forEach(function (b, i) { if (i) html += buyButton("bag:" + i, b.name, b.cost, "Holds " + b.holds + " things", state.bag >= i); });
    html += "<h3>Lamps (see further in the dark)</h3>";
    LAMPS.forEach(function (l, i) { if (i) html += buyButton("lamp:" + i, l.name, l.cost, "Lights up " + l.reach + " blocks around you", state.lamp >= i); });
    html += "<h3>Clothes for the far-off mines</h3>";
    for (const id in GEAR) html += buyButton("gear:" + id, GEAR[id].name, GEAR[id].cost, GEAR[id].what, state.gear[id]);
    html += "<h3>Supplies</h3>";
    for (const id in SUPPLIES) html += buyButton("item:" + id, SUPPLIES[id].name + " (you have " + state.items[id] + ")", SUPPLIES[id].cost, SUPPLIES[id].what, false);
    html += "</div>";
  } else if (shopId === "furniture") {
    const house = HOUSES[state.house];
    const full = state.furniture.length >= house.room;
    html += "<p>Your " + house.name.toLowerCase() + " has room for " + house.room + " things. You have " + state.furniture.length + "." + (full ? ' <span class="need">It\'s full! Build a bigger home at the Builder\'s Yard.</span>' : "") + "</p>";
    html += '<div class="list">';
    for (const id in FURNITURE) {
      const f = FURNITURE[id];
      html += buyButton("furn:" + id, f.name, f.cost, f.what, state.furniture.indexOf(id) >= 0, full ? "no room" : null);
    }
    html += "</div>";
  } else if (shopId === "builder") {
    html += '<p>"I\'m Brick the builder. Want a bigger home? I can build it in no time!"</p><div class="list">';
    HOUSES.forEach(function (h, i) {
      if (i === 0) return;
      html += buyButton("house:" + i, h.name, h.cost, "Room for " + h.room + " pieces of furniture", state.house >= i);
    });
    html += "</div><p class=\"dim\">Your furniture moves into your new home with you.</p>";
  } else if (shopId === "station") {
    html += '<p>"All aboard! Where would you like to go?"</p><div class="list">';
    MINES.forEach(function (m, i) {
      const tiers = m.layers.map(function (l) { return ROCKS[l[1]].tier; });
      const rocks = "Rock strength " + Math.min.apply(null, tiers) + " to " + Math.max.apply(null, tiers) + ". " + m.about;
      if (!state.tickets[m.id]) html += buyButton("ticket:" + m.id, "Ticket to " + m.name, m.ticket, rocks, false);
      else {
        const needs = m.needs && !state.gear[m.needs];
        html += '<button data-go="' + m.id + '"' + (needs ? " disabled" : "") + ">Ride to " + m.name + ' <b>' + (needs ? "needs a " + GEAR[m.needs].name : "Go!") + '</b><br><span class="dim">' + rocks + "</span></button>";
      }
    });
    html += "</div>";
  }
  el("panel-body").innerHTML = html;
  el("panel-coins").textContent = "You have " + state.coins + " coins";
}

function whereFound(id) {
  const m = MINES.find(function (m) { return m.ores.some(function (o) { return o[0] === id; }); });
  return m ? m.name : "?";
}
function esc(text) {
  return String(text).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
}

function sellAll() {
  let total = 0, count = 0;
  for (const id in state.ores) { total += state.ores[id] * ORES[id].value; count += state.ores[id]; }
  if (!count) return;
  state.ores = {};
  state.coins += total;
  state.earned += total;
  sound(playJingle);
  fillShop();
  el("panel-body").insertAdjacentHTML("afterbegin", '<p class="got">You sold ' + count + " things for " + total + " coins!</p>");
  save();
}

function buy(what) {
  const [kind, id] = what.split(":");
  let cost = 0, name = "";
  if (kind === "pick") { cost = PICKS[id].cost; name = PICKS[id].name; }
  if (kind === "bag") { cost = BAGS[id].cost; name = BAGS[id].name; }
  if (kind === "lamp") { cost = LAMPS[id].cost; name = LAMPS[id].name; }
  if (kind === "gear") { cost = GEAR[id].cost; name = GEAR[id].name; }
  if (kind === "item") { cost = SUPPLIES[id].cost; name = SUPPLIES[id].name; }
  if (kind === "furn") { cost = FURNITURE[id].cost; name = FURNITURE[id].name; }
  if (kind === "house") { cost = HOUSES[id].cost; name = HOUSES[id].name; }
  if (kind === "ticket") { const m = MINES.find(function (m) { return m.id === id; }); cost = m.ticket; name = "a ticket to " + m.name; }
  if (state.coins < cost) return;
  if (kind === "furn" && (state.furniture.length >= HOUSES[state.house].room || state.furniture.indexOf(id) >= 0)) return;
  state.coins -= cost;
  if (kind === "pick") state.pick = Number(id);
  if (kind === "bag") state.bag = Number(id);
  if (kind === "lamp") state.lamp = Number(id);
  if (kind === "gear") state.gear[id] = true;
  if (kind === "item") state.items[id] += SUPPLIES[id].gives;
  if (kind === "furn") state.furniture.push(id);
  if (kind === "house") state.house = Number(id);
  if (kind === "ticket") state.tickets[id] = true;
  sound(function () { playTone(0, 0.08, 660, 660, 0.05); playTone(0.09, 0.12, 990, 990, 0.05); });
  fillShop();
  el("panel-body").insertAdjacentHTML("afterbegin", '<p class="got">You bought ' + name + "!" +
    (kind === "furn" ? " It's waiting for you at home." : kind === "house" ? " Go and have a look!" : "") + "</p>");
  save();
}

// ===== 8. Drawing =====
let camX = 0, camY = 0;
function draw() {
  // ----- Where the camera looks -----
  const worldW = world.w * TILE, worldH = world.h * TILE;
  const targetX = (me.x + me.w / 2) * TILE - W / 2;
  const targetY = (me.y + me.h / 2) * TILE - H / 2;
  camX = worldW <= W ? (worldW - W) / 2 : clamp(targetX, 0, worldW - W);
  camY = worldH <= H ? worldH - H : clamp(targetY, 0, worldH - H);
  let sx = 0, sy = 0;
  if (shake > 0) { sx = rand(-6, 6); sy = rand(-6, 6); }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.save();
  ctx.translate(sx, sy);

  drawBackground();
  if (world.kind === "town") drawTown();
  if (world.kind === "home") drawHomeInside();
  if (world.kind === "mine") drawMineTop();
  drawBlocks();
  drawBombs();
  drawMiner();
  if (world.kind === "mine") drawDark();
  for (const p of particles) {
    ctx.fillStyle = p.colour;
    ctx.globalAlpha = Math.min(1, p.life * 3);
    if (p.shiny) { ctx.shadowColor = p.colour; ctx.shadowBlur = 10; }
    ctx.beginPath();
    ctx.arc(p.x * TILE - camX, p.y * TILE - camY, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  if (hurtFlash > 0) {
    ctx.fillStyle = "rgba(255,0,0," + hurtFlash + ")";
    ctx.fillRect(0, 0, W, H);
  }
  if (sleepFade > 0) {
    sleepFade -= 1 / 60;
    ctx.fillStyle = "rgba(0,0,20," + Math.min(1, sleepFade) + ")";
    ctx.fillRect(0, 0, W, H);
  }
  drawHud();
}

// Words on the game screen. (Sizes are small numbers, and get turned into a nice round font.)
function font(size) { return "800 " + Math.round((size || 8) * 1.45 + 2) + "px Nunito, system-ui, sans-serif"; }
function text(str, x, y, size, colour, align) {
  ctx.font = font(size);
  ctx.textAlign = align || "left";
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillText(str, x, y + 1.5);
  ctx.fillStyle = colour || "#fff";
  ctx.fillText(str, x, y);
}

function drawBackground() {
  if (world.kind === "home") {
    ctx.fillStyle = "#1a120c";
    ctx.fillRect(0, 0, W, H);
    return;
  }
  const sky = world.kind === "mine" ? world.mine.sky : ["#8fd0ff", "#d8f0ff"];
  const groundY = (world.kind === "mine" ? SKY : GROUND) * TILE - camY;
  const g = ctx.createLinearGradient(0, groundY - 300, 0, groundY);
  g.addColorStop(0, sky[0]);
  g.addColorStop(1, sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (world.kind === "town" || (world.mine.id !== "volcano" && world.mine.id !== "caverns")) {
    // a glowing sun, and clouds drifting by
    const sun = ctx.createRadialGradient(780, groundY - 330, 10, 780, groundY - 330, 120);
    sun.addColorStop(0, "rgba(255,250,220,1)"); sun.addColorStop(0.25, "rgba(255,240,180,0.7)"); sun.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(640, groundY - 470, 280, 280);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 290 + clock * 8 - camX * 0.1) % 1200 + 1200) % 1200 - 120, cy = groundY - 300 + (i % 2) * 60;
      ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 26, cy - 10, 28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 54, cy, 20, 0, Math.PI * 2); ctx.fill();
      rounded(ctx, cx - 20, cy, 94, 20, 10); ctx.fill();
    }
  } else {
    // stars twinkle above the dark mines
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(clock * 2 + i); ctx.fillRect((i * 137) % W, ((i * 71) % 200) + groundY - 420, 2, 2); }
    ctx.globalAlpha = 1;
  }
  // Hills far away (they move slowly, so they look far)
  const hill = world.kind === "mine" ? world.mine.hillColour : "#6ab858";
  ctx.fillStyle = shade(hill, -0.08);
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= W; x += 16) {
    const wx = x + camX * 0.3;
    ctx.lineTo(x, groundY - 60 - Math.sin(wx / 90) * 30 - Math.sin(wx / 37) * 12);
  }
  ctx.lineTo(W, groundY);
  ctx.fill();
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  for (let x = 0; x <= W; x += 16) {
    const wx = x + camX * 0.55;
    ctx.lineTo(x, groundY - 24 - Math.sin(wx / 60 + 2) * 14);
  }
  ctx.lineTo(W, groundY);
  ctx.fill();
  if (world.kind === "mine" && world.mine.id === "volcano") {      // the volcano itself, smoking away
    const vx = 700 - camX * 0.3;
    ctx.fillStyle = "#2a1e1e";
    ctx.beginPath(); ctx.moveTo(vx - 260, groundY); ctx.lineTo(vx - 50, groundY - 220); ctx.lineTo(vx + 50, groundY - 220); ctx.lineTo(vx + 260, groundY); ctx.fill();
    ctx.fillStyle = "#ff6a2a";
    ctx.fillRect(vx - 45, groundY - 222, 90, 6);
    ctx.fillStyle = "rgba(80,70,70,0.5)";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(vx + Math.sin(clock + i) * 20, groundY - 250 - i * 35 - (clock * 20) % 35, 25 + i * 8, 0, Math.PI * 2); ctx.fill(); }
  }
}

// The blocks you can see on the screen
function drawBlocks() {
  const x0 = Math.max(0, Math.floor(camX / TILE)), x1 = Math.min(world.w - 1, Math.floor((camX + W) / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(world.h - 1, Math.floor((camY + H) / TILE));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const id = world.t[y * world.w + x];
      const back = world.back[y * world.w + x];
      const px = Math.round(x * TILE - camX), py = Math.round(y * TILE - camY);
      if (!solid(id)) {
        if (back) ctx.drawImage(darkPics[back], px, py, TILE, TILE);      // the dark rock wall behind a hole
        if (id === "ladder") drawLadder(px, py);
        if (id === "lava") drawLava(px, py, get(x, y - 1) !== "lava");
        continue;
      }
      if (ORES[id]) {
        ctx.drawImage(rockPics[back] || rockPics.stone, px, py, TILE, TILE);
        ctx.drawImage(orePics[id], px, py, TILE, TILE);
      } else {
        ctx.drawImage(rockPics[id], px, py, TILE, TILE);
        if (ROCKS[id].top && !solid(get(x, y - 1)) && get(x, y - 1) !== "ladder") {     // grass (or snow, or sand) on top
          ctx.fillStyle = ROCKS[id].top;      // a soft wavy edge
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + TILE, py);
          ctx.lineTo(px + TILE, py + 6);
          ctx.quadraticCurveTo(px + 24, py + 11, px + 16, py + 7);
          ctx.quadraticCurveTo(px + 8, py + 3, px, py + 8);
          ctx.fill();
        }
      }
      // Cracks in the block you are digging
      if (me.dig && me.dig.x === x && me.dig.y === y) {
        const done = me.dig.t / digTime(id);
        ctx.strokeStyle = "rgba(0,0,0,0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        const cracks = Math.ceil(done * 5);
        const lines = [[16, 16, 4, 6], [16, 16, 28, 9], [16, 16, 9, 28], [16, 16, 27, 26], [16, 16, 16, 2]];
        for (let i = 0; i < cracks; i++) { ctx.moveTo(px + lines[i][0], py + lines[i][1]); ctx.lineTo(px + lines[i][2], py + lines[i][3]); }
        ctx.stroke();
      }
    }
  }
}
function drawLadder(px, py) {
  ctx.fillStyle = "#b07a3a";
  ctx.fillRect(px + 7, py, 4, TILE);
  ctx.fillRect(px + 21, py, 4, TILE);
  ctx.fillStyle = "#d09a5a";
  for (let y = 4; y < TILE; y += 10) ctx.fillRect(px + 7, py + y, 18, 3);
}
function drawLava(px, py, top) {
  ctx.fillStyle = "#e8400a";
  ctx.fillRect(px, py + (top ? 6 : 0), TILE, TILE - (top ? 6 : 0));
  ctx.fillStyle = "#ffb02a";
  const wob = Math.sin(clock * 3 + px / 20) * 3;
  ctx.fillRect(px + 6 + wob, py + (top ? 8 : 10), 8, 4);
  ctx.fillRect(px + 18 - wob, py + 20, 6, 3);
}

function drawBombs() {
  for (const b of bombs) {
    const px = b.x * TILE - camX, py = b.y * TILE - camY;
    ctx.fillStyle = "#d82a2a";
    ctx.fillRect(px - 4, py - 10, 8, 14);
    ctx.fillStyle = "#fff";
    ctx.fillRect(px - 4, py - 6, 8, 2);
    if (Math.floor(clock * 8) % 2) { ctx.fillStyle = "#ffee66"; ctx.fillRect(px - 1, py - 15, 3, 3); }
  }
}

// Your miner: a hard hat with a headlamp, a shirt, and a pickaxe
function drawMiner() {
  const px = me.x * TILE - camX, py = me.y * TILE - camY;
  const w = me.w * TILE, h = me.h * TILE;
  const f = me.face;
  const walk = me.ground && me.vx ? Math.sin(clock * 14) * 3 : 0;
  const mid = px + w / 2;
  // a soft shadow under your feet
  if (me.ground) { ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(mid, py + h, 10, 3, 0, 0, Math.PI * 2); ctx.fill(); }
  // legs and boots
  ctx.fillStyle = "#2c3350";
  rounded(ctx, mid - 6, py + h - 9 + Math.max(0, walk), 5, 9 - Math.max(0, walk), 2); ctx.fill();
  rounded(ctx, mid + 1, py + h - 9 + Math.max(0, -walk), 5, 9 - Math.max(0, -walk), 2); ctx.fill();
  // body, with a hi-vis stripe
  const body = ctx.createLinearGradient(mid - 8, 0, mid + 8, 0);
  body.addColorStop(0, shade(state.shirt, 0.12));
  body.addColorStop(1, shade(state.shirt, -0.12));
  ctx.fillStyle = body;
  rounded(ctx, mid - 8, py + 11, 16, h - 18, 5); ctx.fill();
  if (world.kind === "mine" && world.mine.needs) {      // a coat or heat suit, if you're wearing one
    ctx.fillStyle = world.mine.needs === "coat" ? "rgba(255,255,255,0.4)" : "rgba(230,230,240,0.55)";
    rounded(ctx, mid - 8, py + 11, 16, h - 18, 5); ctx.fill();
  }
  ctx.fillStyle = "rgba(220,255,90,0.85)";
  ctx.fillRect(mid - 8, py + h - 14, 16, 2);
  // head
  ctx.fillStyle = "#f4cba4";
  ctx.beginPath(); ctx.arc(mid, py + 8, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1d2236";
  ctx.beginPath(); ctx.arc(mid + f * 2.5, py + 8, 1.2, 0, Math.PI * 2); ctx.fill();
  // hard hat with a headlamp
  ctx.fillStyle = "#ffc940";
  ctx.beginPath(); ctx.arc(mid, py + 5, 7, Math.PI, 0); ctx.fill();
  rounded(ctx, mid - 8.5, py + 4, 17, 2.5, 1); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "#fff6c0"; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(mid + f * 4, py + 2.5, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  // the pickaxe, swinging when you dig
  const swing = me.dig ? Math.sin(me.swing) * 0.9 : 0.3;
  ctx.save();
  ctx.translate(mid + f * 6, py + 15);
  let angle = f * (swing - 0.6);
  if (me.dig && me.dig.y > me.y + me.h - 0.1) angle = f * (swing + 0.9);   // swing downwards when digging down
  if (me.dig && me.dig.y < me.y - 0.1) angle = f * (swing - 1.8);          // and upwards when digging up
  ctx.rotate(angle);
  ctx.fillStyle = "#7a5030";
  rounded(ctx, -1.5, -14, 3, 17, 1.5); ctx.fill();
  ctx.fillStyle = PICKS[state.pick].head;
  ctx.beginPath();
  ctx.moveTo(-8, -13); ctx.quadraticCurveTo(0, -19, 8, -13); ctx.lineTo(8, -11.5); ctx.quadraticCurveTo(0, -15.5, -8, -11.5);
  ctx.fill();
  ctx.restore();
  // your name, in a little tag above you
  ctx.font = font(6);
  const tagW = ctx.measureText(state.name).width + 12;
  ctx.fillStyle = "rgba(10,12,24,0.6)";
  rounded(ctx, mid - tagW / 2, py - 20, tagW, 15, 7.5); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.fillText(state.name, mid, py - 8.5);
}

// Darkness underground, with a warm circle of light from your lamp
const darkCanvas = document.createElement("canvas");
darkCanvas.width = W * DPR; darkCanvas.height = H * DPR;
const dark = darkCanvas.getContext("2d");
function drawDark() {
  const depth = me.y + me.h - SKY;
  const black = clamp(depth / 18, 0, 0.88);
  if (black <= 0.01) return;
  dark.setTransform(DPR, 0, 0, DPR, 0, 0);
  dark.globalCompositeOperation = "source-over";
  dark.clearRect(0, 0, W, H);
  dark.fillStyle = "rgba(3,4,12," + black + ")";
  dark.fillRect(0, 0, W, H);
  // Light shines from the surface down into the first few rows
  dark.globalCompositeOperation = "destination-out";
  const surfaceY = SKY * TILE - camY;
  if (surfaceY > -300) {
    const g = dark.createLinearGradient(0, surfaceY, 0, surfaceY + 8 * TILE);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    dark.fillStyle = g;
    dark.fillRect(0, 0, W, surfaceY + 8 * TILE);
  }
  const lights = [];
  function light(x, y, r, colour) {
    const g = dark.createRadialGradient(x, y, r * 0.3, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    dark.fillStyle = g;
    dark.beginPath(); dark.arc(x, y, r, 0, Math.PI * 2); dark.fill();
    if (colour) lights.push([x, y, r, colour]);
  }
  const reach = LAMPS[state.lamp].reach * TILE + Math.sin(clock * 7) * 1.5;
  const lx = (me.x + me.w / 2) * TILE - camX, ly = (me.y + 0.3) * TILE - camY;
  light(lx, ly, reach, "rgba(255,170,80,0.10)");
  // Lava glows, and so do the most special gems
  const x0 = Math.max(0, Math.floor(camX / TILE)), x1 = Math.min(world.w - 1, Math.floor((camX + W) / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(world.h - 1, Math.floor((camY + H) / TILE));
  let glows = 0;
  for (let y = y0; y <= y1 && glows < 60; y++) {
    for (let x = x0; x <= x1 && glows < 60; x++) {
      const id = world.t[y * world.w + x];
      const cx = (x + 0.5) * TILE - camX, cy = (y + 0.5) * TILE - camY;
      if (id === "lava") { light(cx, cy, TILE * 1.6, glows % 3 ? null : "rgba(255,90,20,0.10)"); glows++; }
      else if (ORES[id] && ORES[id].glow) { light(cx, cy, TILE * 1.1, ORES[id].dots); glows++; }
    }
  }
  for (const b of bombs) light(b.x * TILE - camX, b.y * TILE - camY, TILE * 1.5, "rgba(255,200,80,0.25)");
  ctx.drawImage(darkCanvas, 0, 0, W, H);
  // A warm, coloured glow on top, so lamp light and lava look bright and cosy
  ctx.globalCompositeOperation = "lighter";
  for (const l of lights) {
    const g = ctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2]);
    g.addColorStop(0, l[3].startsWith("#") ? hexAlpha(l[3], 0.35) : l[3]);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(l[0], l[1], l[2], 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}
function hexAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
}

// ----- The top of a mine: trees, rocks and the little train station -----
function drawMineTop() {
  const gy = SKY * TILE - camY;
  if (gy < -40) return;
  const id = world.mine.id;
  for (let i = 0; i < 9; i++) {
    const x = (10 + i * 5 + (i * 7) % 3) * TILE - camX;
    if (id === "hills") { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(x - 4, gy - 40, 8, 40); ctx.fillStyle = "#3a9a3a"; ctx.beginPath(); ctx.arc(x, gy - 50, 22, 0, Math.PI * 2); ctx.fill(); }
    if (id === "desert" && i % 2 === 0) { ctx.fillStyle = "#4a9a4a"; ctx.fillRect(x - 5, gy - 50, 10, 50); ctx.fillRect(x - 18, gy - 34, 8, 16); ctx.fillRect(x - 18, gy - 22, 16, 6); ctx.fillRect(x + 10, gy - 42, 8, 18); ctx.fillRect(x + 4, gy - 28, 14, 6); }
    if (id === "frost") { ctx.fillStyle = "#2a5a3a"; ctx.beginPath(); ctx.moveTo(x, gy - 70); ctx.lineTo(x - 20, gy - 10); ctx.lineTo(x + 20, gy - 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x, gy - 70); ctx.lineTo(x - 9, gy - 44); ctx.lineTo(x + 9, gy - 44); ctx.fill(); ctx.fillStyle = "#5a3a20"; ctx.fillRect(x - 3, gy - 10, 6, 10); }
    if (id === "jungle") { ctx.fillStyle = "#7a5a3a"; ctx.fillRect(x - 3, gy - 70, 6, 70); ctx.fillStyle = "#2a8a3a"; for (let a = 0; a < 5; a++) { ctx.save(); ctx.translate(x, gy - 70); ctx.rotate(-1.4 + a * 0.7); ctx.fillRect(0, -4, 30, 8); ctx.restore(); } }
    if (id === "volcano" && i % 2) { ctx.fillStyle = "#2a2226"; ctx.beginPath(); ctx.moveTo(x - 16, gy); ctx.lineTo(x - 6, gy - 22); ctx.lineTo(x + 10, gy - 16); ctx.lineTo(x + 18, gy); ctx.fill(); }
    if (id === "caverns") { ctx.fillStyle = ["#c070ff", "#70e0ff", "#ff70c0"][i % 3]; ctx.beginPath(); ctx.moveTo(x - 8, gy); ctx.lineTo(x, gy - 34 - (i % 3) * 10); ctx.lineTo(x + 8, gy); ctx.fill(); }
  }
  // the station
  const sx = 1 * TILE - camX;
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(sx, gy - 12, 5 * TILE, 12);
  ctx.fillStyle = "#3a6ab8"; ctx.fillRect(sx + 10, gy - 60, 70, 40);
  ctx.fillStyle = "#2a4a88"; ctx.fillRect(sx + 80, gy - 46, 40, 26);
  ctx.fillStyle = "#cfe8ff"; ctx.fillRect(sx + 18, gy - 54, 16, 14); ctx.fillRect(sx + 42, gy - 54, 16, 14);
  ctx.fillStyle = "#222"; [sx + 24, sx + 60, sx + 100].forEach(function (wx) { ctx.beginPath(); ctx.arc(wx, gy - 18, 7, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = "#555"; ctx.fillRect(sx + 100, gy - 70, 10, 24);
  text("TRAIN", sx + 45, gy - 64, 7, "#fff", "center");
  // the sign with the mine's name
  const mx = 7 * TILE - camX;
  ctx.fillStyle = "#8a5a2a"; ctx.fillRect(mx + 40, gy - 50, 6, 50);
  ctx.fillStyle = "#c08a4a"; ctx.fillRect(mx - 10, gy - 72, 120, 26);
  text(world.mine.name, mx + 50, gy - 55, 7, "#fff", "center");
}

// ----- The town of Pebbleton -----
function drawTown() {
  const gy = GROUND * TILE - camY;
  for (const b of TOWN) {
    const x = b.x * TILE - camX, w = b.w * TILE;
    if (x > W + 40 || x + w < -40) continue;
    if (b.id === "home") { drawHouse(x, w, gy); continue; }
    const looks = {
      station:   ["#c8a070", "#7a3a2a"],
      ores:      ["#8a8aa0", "#5a3a8a"],
      tools:     ["#b07a4a", "#3a5a8a"],
      furniture: ["#e8c8a0", "#c04a5a"],
      builder:   ["#d8a040", "#6a6a6a"],
    }[b.id];
    const top = gy - 5 * TILE;
    // a soft shadow, then the walls with a gentle gradient
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    rounded(ctx, x + 12, top + 8, w - 12, 5 * TILE - 8, 10); ctx.fill();
    const wall = ctx.createLinearGradient(0, top, 0, gy);
    wall.addColorStop(0, shade(looks[0], 0.08));
    wall.addColorStop(1, shade(looks[0], -0.08));
    ctx.fillStyle = wall;
    rounded(ctx, x + 6, top, w - 12, 5 * TILE + 6, 10); ctx.fill();
    // a flat modern roof with an overhang
    ctx.fillStyle = looks[1];
    rounded(ctx, x - 2, top - 16, w + 4, 20, 8); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    rounded(ctx, x - 2, top - 16, w + 4, 6, 3); ctx.fill();
    // a glass door and big rounded windows that glow a little
    const glassy = ctx.createLinearGradient(0, top + 20, 0, gy);
    glassy.addColorStop(0, "#bfe6ff"); glassy.addColorStop(1, "#7ab8e8");
    ctx.fillStyle = "#2a3248";
    rounded(ctx, x + w / 2 - 18, gy - 58, 36, 58, 8); ctx.fill();
    ctx.fillStyle = glassy;
    rounded(ctx, x + w / 2 - 14, gy - 54, 28, 54, 6); ctx.fill();
    rounded(ctx, x + 20, top + 30, 38, 34, 8); ctx.fill();
    rounded(ctx, x + w - 58, top + 30, 38, 34, 8); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(x + 26, top + 34, 6, 26); ctx.fillRect(x + w - 52, top + 34, 6, 26);
    // the sign: a glowing pill
    ctx.font = font(7.5);
    const signW = ctx.measureText(b.name).width + 28;
    ctx.fillStyle = "rgba(14,18,34,0.85)";
    rounded(ctx, x + w / 2 - signW / 2, top - 44, signW, 24, 12); ctx.fill();
    ctx.shadowColor = looks[1]; ctx.shadowBlur = 12;
    text(b.name, x + w / 2, top - 27, 7.5, "#ffffff", "center");
    ctx.shadowBlur = 0;
    // a little picture of what each shop is for
    if (b.id === "ores") { ctx.fillStyle = "#ff2a4a"; ctx.beginPath(); ctx.moveTo(x + 39, top + 30); ctx.lineTo(x + 47, top + 41); ctx.lineTo(x + 39, top + 52); ctx.lineTo(x + 31, top + 41); ctx.fill(); }
    if (b.id === "tools") { ctx.save(); ctx.translate(x + 39, top + 42); ctx.rotate(-0.6); ctx.fillStyle = "#8a5a2a"; ctx.fillRect(-2, -12, 4, 24); ctx.fillStyle = "#ccc"; ctx.fillRect(-12, -14, 24, 5); ctx.restore(); }
    if (b.id === "station") {     // a little train waiting at the platform
      ctx.fillStyle = "#3a6ab8"; ctx.fillRect(x + w - 10, gy - 44, 70, 34);
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(x + w + 6, gy - 8, 8, 0, Math.PI * 2); ctx.arc(x + w + 44, gy - 8, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (b.id === "builder") { ctx.fillStyle = "#a83a2a"; for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) ctx.fillRect(x + w + 4 + j * 14 - i * 7 + 14, gy - 12 - (2 - i) * 10, 12, 8); }
  }
  // lamp posts along the street
  for (let i = 0; i < 7; i++) {
    const x = (12 + i * 9) * TILE - camX;
    ctx.fillStyle = "#2a3040"; rounded(ctx, x, gy - 74, 4, 74, 2); ctx.fill();
    rounded(ctx, x - 10, gy - 78, 18, 5, 2.5); ctx.fill();
    ctx.fillStyle = "rgba(255,240,190,0.9)"; rounded(ctx, x - 8, gy - 74, 14, 3, 1.5); ctx.fill();
  }
  
}

// Your home, from the outside. It looks different for each kind of house.
function drawHouse(x, w, gy) {
  const level = state.house;
  const mid = x + w / 2;
  if (level === 0) {          // a little tent
    ctx.fillStyle = "#4a8a4a";
    ctx.beginPath(); ctx.moveTo(mid - 70, gy); ctx.lineTo(mid, gy - 80); ctx.lineTo(mid + 70, gy); ctx.fill();
    ctx.fillStyle = "#2a5a2a";
    ctx.beginPath(); ctx.moveTo(mid - 18, gy); ctx.lineTo(mid, gy - 46); ctx.lineTo(mid + 18, gy); ctx.fill();
  } else {
    const looks = [null, ["#9a6a3a", "#6a3a1a", 3], ["#f0e0c0", "#a83a2a", 4], ["#b0503a", "#4a4a5a", 6], ["#a8a8b0", "#3a4a6a", 6], ["#d8c8ff", "#8a4ae0", 7]][level];
    const hw = Math.min(w + 20, 140 + level * 30), h = looks[2] * TILE;
    const left = mid - hw / 2, top = gy - h;
    ctx.fillStyle = looks[0];
    ctx.fillRect(left, top, hw, h);
    if (level === 3) { ctx.fillStyle = "rgba(0,0,0,0.12)"; for (let y = top; y < gy; y += 10) for (let i = (y / 10) % 2 ? 0 : 10; i < hw; i += 20) ctx.fillRect(left + i, y, 18, 1); }
    // roof
    ctx.fillStyle = looks[1];
    ctx.beginPath(); ctx.moveTo(left - 14, top + 4); ctx.lineTo(mid, top - 40 - level * 8); ctx.lineTo(left + hw + 14, top + 4); ctx.fill();
    if (level >= 2) { ctx.fillStyle = "#7a4a3a"; ctx.fillRect(left + hw - 40, top - 40, 16, 34); }     // chimney
    if (level >= 4) {        // towers
      ctx.fillStyle = looks[0];
      ctx.fillRect(left - 30, top - 30, 34, h + 30);
      ctx.fillRect(left + hw - 4, top - 30, 34, h + 30);
      ctx.fillStyle = looks[1];
      ctx.beginPath(); ctx.moveTo(left - 36, top - 28); ctx.lineTo(left - 13, top - 80); ctx.lineTo(left + 10, top - 28); ctx.fill();
      ctx.beginPath(); ctx.moveTo(left + hw - 10, top - 28); ctx.lineTo(left + hw + 13, top - 80); ctx.lineTo(left + hw + 36, top - 28); ctx.fill();
    }
    if (level === 5) {       // a giant gem on top of the palace
      ctx.fillStyle = "#70f0ff";
      ctx.beginPath(); ctx.moveTo(mid, top - 110); ctx.lineTo(mid + 16, top - 86); ctx.lineTo(mid, top - 62); ctx.lineTo(mid - 16, top - 86); ctx.fill();
    }
    // windows (more for bigger houses)
    ctx.fillStyle = "#ffe8a0";
    const floors = level >= 3 ? 2 : 1;
    for (let f = 0; f < floors; f++) {
      for (let i = 0; i < 2 + Math.floor(level / 2); i++) {
        const wx = left + 16 + i * ((hw - 52) / (1 + Math.floor(level / 2)));
        if (Math.abs(wx + 10 - mid) < 26 && f === 0) continue;
        rounded(ctx, wx, top + 18 + f * 70, 24, 26, 6); ctx.fill();
      }
    }
    ctx.fillStyle = "#4a2a14";
    ctx.fillRect(mid - 16, gy - 54, 32, 54);
  }
  // a mailbox and a sign with your name
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(x - 6, gy - 34, 4, 34);
  ctx.fillStyle = "#c04a3a"; ctx.fillRect(x - 14, gy - 44, 20, 12);
  ctx.font = font(7.5);
  const label = state.name + "'s home";
  const labelW = ctx.measureText(label).width + 28;
  const labelY = level === 0 ? gy - 112 : gy - 90;
  ctx.fillStyle = "rgba(14,18,34,0.85)";
  rounded(ctx, mid - labelW / 2, labelY - 17, labelW, 24, 12); ctx.fill();
  text(label, mid, labelY, 7.5, "#ffc940", "center");
}

// ----- Inside your home -----
function drawHomeInside() {
  const left = TILE - camX, right = (world.w - 1) * TILE - camX;
  const top = 6 * TILE - camY, floor = GROUND * TILE - camY;
  const wallpaper = ["#4a6a3a", "#8a6a4a", "#c8a880", "#a85a4a", "#6a7a9a", "#7a5ab0"][state.house];
  ctx.fillStyle = wallpaper;
  ctx.fillRect(left, top, right - left, floor - top);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  for (let x = left; x < right; x += 24) ctx.fillRect(x, top, 8, floor - top);
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(left, floor - 14, right - left, 14);
  // the door on the left
  ctx.fillStyle = "#4a2a14";
  ctx.fillRect(left + 12, floor - 64, 40, 64);
  ctx.fillStyle = "#ffd23a";
  ctx.fillRect(left + 42, floor - 34, 4, 4);
  text(HOUSES[state.house].name, (left + right) / 2, top + 24, 9, "#ffd23a", "center");
  state.furniture.forEach(function (f, i) {
    drawFurniture(f, furnitureSpot(i) * TILE - camX + TILE / 2, floor, top);
  });
  if (!state.furniture.length) text("It's a bit empty! Buy furniture at the Furniture Shop.", (left + right) / 2, top + 70, 7, "#fff", "center");
}

function drawFurniture(id, x, fy, top) {
  const r = function (c, a, b, w, h) { ctx.fillStyle = c; ctx.fillRect(x + a, fy + b, w, h); };
  if (id === "bed") { r("#6a3a1a", -40, -34, 8, 34); r("#6a3a1a", 32, -24, 8, 24); r("#f0f0f0", -32, -22, 64, 12); r("#4a7ae0", -14, -24, 46, 16); r("#fff", -32, -30, 16, 9); }
  if (id === "plant") { r("#b0603a", -10, -20, 20, 20); ctx.fillStyle = "#3aa04a"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(x - 12 + i * 6, fy - 30 - (i % 2) * 8, 6, 12, (i - 2) * 0.4, 0, Math.PI * 2); ctx.fill(); } }
  if (id === "rug") { for (let i = 0; i < 5; i++) r(["#e04a4a", "#f0c040", "#4a8ae0", "#f0c040", "#e04a4a"][i], -40 + i * 16, -5, 16, 5); }
  if (id === "table") { r("#8a5a2a", -26, -26, 52, 6); r("#6a3a1a", -22, -20, 5, 20); r("#6a3a1a", 17, -20, 5, 20); r("#a87a4a", -40, -30, 5, 30); r("#a87a4a", -40, -14, 12, 4); r("#a87a4a", 35, -30, 5, 30); r("#a87a4a", 28, -14, 12, 4); r("#fff", -8, -32, 14, 6); }
  if (id === "lamp") { r("#333", -2, -60, 4, 60); r("#333", -10, -3, 20, 3); r("#ffe080", -12, -76, 24, 18); ctx.fillStyle = "rgba(255,230,140,0.15)"; ctx.beginPath(); ctx.arc(x, fy - 64, 40, 0, Math.PI * 2); ctx.fill(); }
  if (id === "painting") { r("#c8902a", -28, -110, 56, 42); r("#8fd0ff", -24, -106, 48, 34); ctx.fillStyle = "#4a9a4a"; ctx.beginPath(); ctx.moveTo(x - 24, fy - 72); ctx.lineTo(x - 6, fy - 98); ctx.lineTo(x + 8, fy - 82); ctx.lineTo(x + 24, fy - 96); ctx.lineTo(x + 24, fy - 72); ctx.fill(); }
  if (id === "bookshelf") { r("#6a3a1a", -26, -90, 52, 90); for (let s = 0; s < 3; s++) for (let b = 0; b < 6; b++) r(["#c04a4a", "#4a7ae0", "#4ac06a", "#f0c040", "#a05ae0", "#e08a3a"][(b + s) % 6], -21 + b * 7, -84 + s * 28, 6, 22); }
  if (id === "sofa") { r("#c04a5a", -40, -30, 80, 18); r("#a83a4a", -44, -40, 12, 32); r("#a83a4a", 32, -40, 12, 32); r("#a83a4a", -36, -48, 72, 20); r("#3a2a1a", -40, -10, 6, 10); r("#3a2a1a", 34, -10, 6, 10); }
  if (id === "fireplace") { r("#8a8a90", -36, -70, 72, 70); r("#6a6a70", -42, -76, 84, 8); r("#1a1010", -22, -46, 44, 46); ctx.fillStyle = "#ff8a2a"; const fl = Math.sin(clock * 10) * 3; ctx.beginPath(); ctx.moveTo(x - 16, fy); ctx.lineTo(x - 4, fy - 30 - fl); ctx.lineTo(x + 4, fy - 14); ctx.lineTo(x + 12, fy - 26 + fl); ctx.lineTo(x + 16, fy); ctx.fill(); }
  if (id === "tank") { r("#4a3a2a", -30, -30, 60, 30); r("rgba(80,170,255,0.6)", -28, -72, 56, 42); for (let i = 0; i < 3; i++) { const fx = Math.sin(clock * (0.7 + i * 0.3) + i * 2) * 18; r(["#ff8a2a", "#ffd23a", "#ff5a8a"][i], fx - 4, -64 + i * 12, 9, 5); } }
  if (id === "cat") { const t = Math.sin(clock * 3) * 4; r("#e08a3a", -14, -16, 24, 14); r("#e08a3a", 6, -26, 14, 12); r("#e08a3a", 7, -30, 4, 5); r("#e08a3a", 15, -30, 4, 5); r("#222", 9, -22, 2, 2); r("#222", 15, -22, 2, 2); r("#e08a3a", -20, -26 + t, 5, 16); }
  if (id === "gems") {
    r("#6a3a1a", -34, -40, 68, 40); r("rgba(200,240,255,0.35)", -34, -86, 68, 46); r("#6a3a1a", -36, -90, 72, 5);
    const best = Object.keys(state.found).filter(function (o) { return ORES[o] && !ORES[o].chest; }).sort(function (a, b) { return ORES[b].value - ORES[a].value; }).slice(0, 6);
    best.forEach(function (o, i) {
      const gx = x - 26 + (i % 3) * 22, gy = fy - 76 + Math.floor(i / 3) * 20;
      ctx.fillStyle = ORES[o].dots;
      ctx.beginPath(); ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 12, gy + 7); ctx.lineTo(gx + 6, gy + 14); ctx.lineTo(gx, gy + 7); ctx.fill();
    });
  }
  if (id === "arcade") { r("#3a2a8a", -18, -80, 36, 80); r("#111", -13, -72, 26, 22); r(Math.floor(clock * 3) % 2 ? "#4aff6a" : "#ff4aff", -8, -66, 6, 6); r("#ff4a4a", -8, -40, 6, 6); r("#ffd23a", 4, -40, 6, 6); }
  if (id === "piano") { r("#1a1a1a", -40, -60, 80, 44); r("#1a1a1a", -36, -16, 6, 16); r("#1a1a1a", 30, -16, 6, 16); r("#f8f8f8", -36, -34, 72, 10); for (let i = 0; i < 9; i++) r("#111", -32 + i * 8, -34, 3, 6); }
  if (id === "telescope") { r("#5a3a1a", -14, -40, 4, 40); r("#5a3a1a", 10, -40, 4, 40); ctx.save(); ctx.translate(x, fy - 44); ctx.rotate(-0.6); ctx.fillStyle = "#c8a040"; ctx.fillRect(-26, -6, 52, 12); ctx.fillStyle = "#8a6a20"; ctx.fillRect(20, -8, 8, 16); ctx.restore(); }
  if (id === "chandelier") {
    ctx.fillStyle = "#c8a040"; ctx.fillRect(x - 1, top, 2, 40); ctx.fillRect(x - 30, top + 40, 60, 4);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = ["#c070ff", "#70e0ff", "#fff", "#70e0ff", "#c070ff"][i]; ctx.beginPath(); ctx.moveTo(x - 28 + i * 14, top + 44); ctx.lineTo(x - 23 + i * 14, top + 58); ctx.lineTo(x - 33 + i * 14, top + 58); ctx.fill(); }
    ctx.fillStyle = "rgba(255,240,200,0.12)"; ctx.beginPath(); ctx.arc(x, top + 52, 60, 0, Math.PI * 2); ctx.fill();
  }
  if (id === "hottub") { r("#8a6a4a", -44, -30, 88, 30); r("#5ad0ff", -40, -28, 80, 8); ctx.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x - 34 + i * 13, fy - 30 - ((clock * 20 + i * 9) % 20), 3, 0, Math.PI * 2); ctx.fill(); } }
  if (id === "statue") { r("#8a8a90", -22, -20, 44, 20); r("#ffd23a", -8, -70, 16, 32); r("#ffd23a", -6, -84, 12, 12); r("#ffd23a", -9, -88, 18, 5); r("#ffd23a", -8, -38, 6, 18); r("#ffd23a", 2, -38, 6, 18); r("#ffd23a", 8, -78, 4, 28); r("#ffd23a", 2, -82, 18, 5); }
}

// ----- The words and bars on top of the game -----
// A frosted-glass box
function glass(x, y, w, h, r) {
  ctx.fillStyle = "rgba(14,18,34,0.62)";
  rounded(ctx, x, y, w, h, r || 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  ctx.stroke();
}
// A little round coin
function coinIcon(x, y, r) {
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, "#ffe27a"); g.addColorStop(1, "#e89a10");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2); ctx.fill();
}
function drawHud() {
  // Left: your name, coins, health and bag
  glass(12, 12, 260, 82);
  text(state.name, 26, 36, 9, "#fff");
  ctx.font = font(9);
  const coinText = String(state.coins);
  const coinW = ctx.measureText(coinText).width;
  coinIcon(258 - coinW - 12, 31, 7);
  text(coinText, 258, 36, 9, "#ffc940", "right");
  // health bar
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  rounded(ctx, 26, 46, 232, 10, 5); ctx.fill();
  const hp = Math.max(0, state.health) / 100;
  if (hp > 0) {
    const g = ctx.createLinearGradient(26, 0, 258, 0);
    g.addColorStop(0, "#ff4a6a"); g.addColorStop(1, "#ff9a5a");
    ctx.fillStyle = state.health > 30 || Math.floor(clock * 4) % 2 ? g : "#ffd0c8";
    rounded(ctx, 26, 46, Math.max(10, 232 * hp), 10, 5); ctx.fill();
  }
  // bag bar
  const bagFill = bagCount() / BAGS[state.bag].holds;
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  rounded(ctx, 26, 64, 120, 6, 3); ctx.fill();
  if (bagFill > 0) {
    ctx.fillStyle = bagFill >= 1 ? "#ff6a6a" : "#3ee0c8";
    rounded(ctx, 26, 64, Math.max(6, 120 * Math.min(1, bagFill)), 6, 3); ctx.fill();
  }
  text("Bag " + bagCount() + "/" + BAGS[state.bag].holds + (bagFill >= 1 ? "  FULL" : ""), 26, 86, 6.5, bagFill >= 1 ? "#ff8a8a" : "#9aa6c8");
  if (world.kind === "mine") text(depthNow() + " m deep", 258, 86, 6.5, "#9aa6c8", "right");

  // Right: your pickaxe and supplies
  glass(W - 272, 12, 260, 64);
  ctx.fillStyle = PICKS[state.pick].head;
  ctx.beginPath(); ctx.arc(W - 252, 32, 6, 0, Math.PI * 2); ctx.fill();
  text(PICKS[state.pick].name, W - 240, 37, 8, "#fff");
  text("Strength " + PICKS[state.pick].power, W - 26, 37, 6.5, "#9aa6c8", "right");
  const pills = [["L", state.items.ladder, "#d09a5a"], ["R", state.items.rope, "#c8a070"], ["B", state.items.dynamite, "#ff5a5a"], ["Q", state.items.potion, "#ff6aa8"]];
  pills.forEach(function (pill, i) {
    const x = W - 258 + i * 61;
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    rounded(ctx, x, 46, 54, 20, 10); ctx.fill();
    ctx.fillStyle = pill[2];
    rounded(ctx, x + 3, 49, 18, 14, 7); ctx.fill();
    text(pill[0], x + 12, 60, 5.5, "#1a1020", "center");
    text(String(pill[1]), x + 44, 61, 6.5, "#fff", "center");
  });

  // Bottom: what E does here
  const place = placeHere();
  if (place) {
    const word = place.name;
    ctx.font = font(8);
    const wide = ctx.measureText(word).width + 64;
    glass(W / 2 - wide / 2, H - 58, wide, 36, 18);
    ctx.fillStyle = "#ffc940";
    rounded(ctx, W / 2 - wide / 2 + 8, H - 51, 24, 22, 8); ctx.fill();
    text("E", W / 2 - wide / 2 + 20, H - 35, 7, "#2a1600", "center");
    text(word, W / 2 + 14, H - 34, 8, "#fff", "center");
  }
  // Messages
  if (toast.time > 0) {
    ctx.font = font(7.5);
    const lines = wrap(toast.text, 540);
    ctx.globalAlpha = Math.min(1, toast.time * 2);
    glass(W / 2 - 290, 108, 580, 22 + lines.length * 20, 16);
    lines.forEach(function (line, i) { text(line, W / 2, 130 + i * 20, 7.5, "#fff", "center"); });
    ctx.globalAlpha = 1;
  }
}
function wrap(str, width) {
  const words = str.split(" "), lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width > width && line) { lines.push(line); line = w; }
    else line = test;
  }
  lines.push(line);
  return lines;
}

// ===== 9. Keys and buttons =====
function pauseGame() {
  if (mode !== "play") return;
  mode = "paused";
  for (const k in keys) keys[k] = false;
  el("paused").hidden = false;
}
function resumeGame() {
  if (mode !== "paused") return;
  mode = "play";
  el("paused").hidden = true;
  if (document.activeElement) document.activeElement.blur();
}
document.addEventListener("visibilitychange", function () { if (document.hidden) pauseGame(); });

window.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT") {
    if (e.code === "Enter") el("start").click();
    return;
  }
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (mode === "panel") {
    if (!e.repeat && (e.code === "KeyE" || e.code === "Escape")) closePanel();
    return;
  }
  if (mode === "paused") {
    if (e.code === "KeyP" || e.code === "Escape" || e.code === "Space") resumeGame();
    return;
  }
  if (mode !== "play") return;
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === "KeyE") useHere();
  else if (e.code === "KeyL") putLadder();
  else if (e.code === "KeyR") useRope();
  else if (e.code === "KeyB") dropDynamite();
  else if (e.code === "KeyQ") drinkPotion();
  else if (e.code === "KeyP") pauseGame();
});
window.addEventListener("keyup", function (e) { keys[e.code] = false; });
window.addEventListener("blur", function () { for (const k in keys) keys[k] = false; });

el("panel-body").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.buy) buy(b.dataset.buy);
  if (b.dataset.sell) sellAll();
  if (b.dataset.go) { closePanel(); goMine(b.dataset.go); }
});
el("panel-close").addEventListener("click", closePanel);
el("resume").addEventListener("click", resumeGame);

// The shirt colour buttons on the first screen
let shirt = SHIRTS[0];
SHIRTS.forEach(function (c, i) {
  const b = document.createElement("button");
  b.style.background = c;
  b.title = "Shirt colour";
  if (i === 0) b.className = "on";
  b.addEventListener("click", function () {
    shirt = c;
    for (const other of el("shirts").children) other.className = "";
    b.className = "on";
  });
  el("shirts").appendChild(b);
});

function begin(saved) {
  state = saved || newState(el("miner-name").value.trim().slice(0, 14) || "Dusty", shirt);
  el("intro").hidden = true;
  mode = "play";
  goTown();
  if (!saved) say("Hi " + state.name + "! Walk left to the Train Station and press E to ride out to the Grassy Hills mine.", 7);
  else say("Welcome back, " + state.name + "!", 3);
  if (document.activeElement) document.activeElement.blur();
}
el("start").addEventListener("click", function () { begin(null); });
el("continue").addEventListener("click", function () { begin(load()); });
const old = load();
if (old) {
  el("continue").hidden = false;
  el("continue").textContent = "Continue as " + old.name;
  el("start").textContent = "Start a new miner";
}

// ===== 10. Go! =====
makePictures();
state = newState("Dusty", SHIRTS[0]);
world = makeTown();
enter(world, 11.5);

let lastTime = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ms - lastTime) / 1000 || 0.016);
  lastTime = ms;
  if (mode === "play") tick(dt);
  else clock += dt;
  draw();
}

// For testing with a script: add ?test to the address
if (testing) {
  begin(null);
  window.MG = {
    me: me, keys: keys, state: function () { return state; }, world: function () { return world; },
    mode: function () { return mode; }, get: get, set: set, goMine: goMine, goTown: goTown, goHome: goHome,
    useHere: useHere, buy: buy, sellAll: sellAll, openPanel: openPanel, closePanel: closePanel, fillShop: fillShop,
    putLadder: putLadder, useRope: useRope, dropDynamite: dropDynamite, drinkPotion: drinkPotion, bagCount: bagCount,
    placeHere: placeHere, toast: function () { return toast.text; }, depthNow: depthNow, digTime: digTime,
    setShop: function (id) { shopId = id; },
    step: function (n) { for (let i = 0; i < n; i++) if (mode === "play") tick(0.05); },
  };
}
requestAnimationFrame(frame);
