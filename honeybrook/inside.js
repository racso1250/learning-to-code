// ================= Going inside the buildings you've made =================
// [walls, floor, main thing, everything in the room]. Things are [kind, x, y, squares wide, squares deep]
const HAY = ["hay", 8, 2, 2], FEED = ["trough", 4, 2, 3];
const INSIDE = {
  barn: ["planks:#b8584a", "straw", "trough", [["hay", 1, 2, 2], FEED, HAY, ["barrel", 9, 6]]],
  coop: ["planks:#e0b050", "straw", "trough", [["nests", 1, 2, 3], ["trough", 5, 2, 3], HAY]],
  duckhouse: ["planks:#9cc6d8", "straw", "trough", [["pool", 1, 2, 3], ["trough", 5, 2, 3], HAY]],
  birdpen: ["planks:#8a6a54", "straw", "trough", [["perch", 1, 2, 2], FEED, HAY, ["perch", 8, 5, 2]]],
  goatshed: ["planks:#b8865a", "straw", "trough", [["hay", 1, 2, 2], FEED, ["crates", 8, 2], ["barrel", 9, 2]]],
  pigsty: ["stone:#9a96aa", "dirt", "trough", [["mud", 1, 4, 3, 2], FEED, HAY, ["barrel", 1, 2]]],
  hutch: ["planks:#c8935c", "straw", "trough", [["veg", 1, 2, 2], FEED, HAY]],
  stable: ["planks:#a85a3c", "straw", "trough", [["saddles", 1, 2, 2], FEED, HAY, ["barrel", 9, 6]]],
  haybarn: ["planks:#a8483c", "straw", "hay", [["hay", 1, 2, 2], ["hay", 3, 2, 2], ["hay", 6, 2, 2], HAY, ["hay", 1, 5, 2], ["hay", 8, 5, 2]]],
  parlour: ["stone:#e4e8f0", "tile", "milker", [["churns", 1, 2, 2], ["milker", 4, 2, 3], ["churns", 8, 2, 2]]],
  woolshed: ["planks:#e0c8a0", "wood", "loom", [["woolbin", 1, 2, 2], ["loom", 4, 2, 3], ["woolbin", 8, 2, 2]]],
  greenhouse: ["glass:#8cd0d0", "stone", "planter", [2, 4, 6, 8].map(x => ["planter", x, 2]).concat([2, 4, 6, 8].map(x => ["planter", x, 5]))],
  windmill: ["stone:#e8dcc4", "wood", "millstone", [["sacks", 1, 2, 2], ["millstone", 4, 2, 3], ["sacks", 8, 2, 2]]],
  well: ["stone:#7a7890", "stone", "pool", [["pool", 4, 2, 3], ["barrel", 1, 2], ["crates", 9, 2]]],
  silo: ["planks:#c8483c", "straw", "grain", [["sacks", 1, 2, 2], ["grain", 4, 2, 3], ["sacks", 8, 2, 2]]],
  shed: ["planks:#6a5470", "dirt", "shrooms", [["shrooms", 1, 2, 3], ["shrooms", 4, 2, 3], ["shrooms", 7, 2, 3]]],
  stand: ["planks:#7ab060", "wood", "till", [["goods", 1, 2, 2], ["till", 5, 4, 2], ["veg", 4, 2, 2], ["goods", 8, 2, 2]]],
  sawmill: ["planks:#b8865a", "wood", "saw", [["logs", 1, 2, 2], ["saw", 4, 2, 3], ["logs", 8, 2, 2]]],
  quarry: ["stone:#8a86a0", "dirt", "rocks", [["barrel", 1, 2], ["rocks", 4, 2, 3], ["crates", 9, 2]]],
  mine: ["stone:#6a5264", "dirt", "oreface", [["crates", 1, 2], ["oreface", 4, 2, 3], ["barrel", 9, 2]]],
  orchard: ["hedge:#3f8c40", "grass", "appletree", [["appletree", 1, 2, 3], ["appletree", 4, 2, 3], ["appletree", 7, 2, 3]]],
  dairy: ["stone:#f0ece4", "tile", "cheesevat", [["cheeses", 1, 2, 2], ["cheesevat", 4, 2, 3], ["churns", 8, 2, 2]]],
  jamhut: ["planks:#f0b0c0", "wood", "jampot", [["jars", 1, 2, 2], ["jampot", 4, 2, 3], ["jars", 8, 2, 2]]],
  honeyhouse: ["planks:#f0b848", "wood", "honeyvat", [["jars", 1, 2, 2], ["honeyvat", 4, 2, 3], ["jars", 8, 2, 2]]],
  lemons: ["planks:#ffe88a", "wood", "press", [["crates", 1, 2], ["crates", 2, 2], ["press", 4, 2, 3], ["barrel", 9, 2]]],
  pizza: ["stone:#c87058", "tile", "oven", [["counter", 1, 2], ["counter", 2, 2], ["oven", 4, 2, 3], ["table", 8, 2, 2]]],
  library: ["planks:#7a9a70", "wood", "books", [["shelf", 1, 2], ["shelf", 2, 2], ["shelf", 3, 2], ["books", 4, 2, 3], ["shelf", 7, 2], ["shelf", 8, 2], ["shelf", 9, 2], ["sofa", 1, 5, 2], ["plant", 9, 6]]],
  observatory: ["planks:#5a5aa0", "wood", "bigscope", [["chart", 1, 2, 2], ["bigscope", 4, 2, 3], ["shelf", 8, 2], ["globe", 9, 2]]],
  spring: ["stone:#8a7a80", "tile", "pool", [["pool", 4, 2, 3], ["plant", 1, 2], ["plant", 9, 2], ["plant", 1, 6], ["plant", 9, 6]]],
  toolshed: ["planks:#8aa07a", "wood", "workbench", [["rack2", 1, 2, 2], ["workbench", 4, 2, 3], ["rack2", 8, 2, 2]]],
  watertower: ["planks:#b87c48", "wood", "watertank", [["barrel", 1, 2], ["watertank", 4, 2, 3], ["barrel", 9, 2]]],
  cellar: ["stone:#8a86a0", "dirt", "carrotbox", [["jars", 1, 2, 2], ["carrotbox", 4, 2, 3], ["sacks", 8, 2, 2]]],
  corncrib: ["planks:#c89050", "wood", "cornpile", [["sacks", 1, 2, 2], ["cornpile", 4, 2, 3], ["sacks", 8, 2, 2]]],
  vineyard: ["hedge:#4a9440", "grass", "vines", [["vines", 1, 2, 3], ["vines", 4, 2, 3], ["vines", 7, 2, 3]]],
  berrypatch: ["hedge:#3f8c40", "grass", "berrybush", [["berrybush", 1, 2, 3], ["berrybush", 4, 2, 3], ["berrybush", 7, 2, 3]]],
};
const FLAT = ["mud"];
// What you see when you look at things
const LOOKS = {
  hay: ["Poke the hay", "🌾 It smells like sunshine."], nests: ["Look in the nests", "🥚 Cosy, warm and full of straw."], pool: ["Splash the water", "💧 Splish, splosh!"], perch: ["Look at the perch", "🐔 A very good place for a nap."], crates: ["Peek in the crates", "📦 Useful bits and bobs."], barrel: ["Look in the barrel", "🪣 Fresh rainwater."], veg: ["Look at the veg", "🥕 Somebody has nibbled the corner."], saddles: ["Look at the saddles", "🐴 Polished until they shine."],
  churns: ["Look at the milk churns", "🥛 Clink! They're lovely and cold."], milker: ["Look at the milking stool", "🥛 Cows and goats give twice as much, now they're so comfy."], woolbin: ["Squeeze the wool", "🧶 So soft! It's like hugging a cloud."], loom: ["Look at the loom", "🧶 Sheep, alpacas and rabbits give twice as much now."], sacks: ["Look at the sacks", "🌾 Full to the top."], goods: ["Look at the shelves", "🍎 All in neat rows, ready to sell."], logs: ["Look at the logs", "🪵 They smell like a forest."],
  cheeses: ["Sniff the cheese", "🧀 Phwoar! That's a strong one."], jars: ["Look at the jars", "🍯 Every label has a little drawing on it."], counter: ["Look at the counter", "🍕 There's flour everywhere."], table: ["Look at the table", "🍽️ Set for two."], shelf: ["Look at the books", "📚 So many stories!"], sofa: ["Sit down for a moment", "📖 The perfect reading spot."], plant: ["Look at the plant", "🪴 It's very happy here."], chart: ["Look at the chart", "⭐ A map of the night sky."], globe: ["Spin the globe", "🌍 Where shall we stop?"], rack2: ["Look at the tools", "🔨 Everything has its own hook."],
  workbench: ["Look at the workbench", "🔨 Your tools are so sharp that some jobs use no energy at all."], watertank: ["Knock on the water tank", "💧 Bong! It waters 20 dry plants every night."], mud: ["Look at the mud", "🐷 Squelch."],
};
function enterBig(b) {
  const [wall, floor, main, list] = INSIDE[b.k], w = 11, h = 8, solidAt = {}, back = { x: me.x, y: me.y }; let n = 0;
  const things = list.map(([k, x, y, tw = 1, th = 1]) => { if (!FLAT.includes(k)) for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) solidAt[key(x + i, y + j)] = k; return { k, x, y, tw, th, i: k === "planter" ? n++ : 0 }; });
  home = { id: "big", big: b.k, b, main, w, h, mid: 5, things, solidAt, objs: {}, wall, rug: "#c8483c", back, animals: [] }; home.land = insideLand(w, h, 5, wall, floor);
  goIn(); if (HOMES[b.k]) S.animals.filter(a => livesIn(a) === b.k).forEach(a => { const p = roomSpot(); home.animals.push({ a, x: p.x, y: p.y, tx: p.x, ty: p.y, face: 1, walk: 0, wait: rnd(0, 4) }); });
}
function roomSpot() { for (let i = 0; i < 30; i++) { const x = rnd(1.5, home.w - 1.5), y = rnd(3.5, home.h - 1.5); if (!blocked(x, y)) return { x, y }; } return { x: home.mid + 0.5, y: home.h - 2.5 }; }
function leaveBig() { place = "valley"; me.x = home.back.x; me.y = home.back.y; me.dir = 0; pet.x = me.x + 0.6; pet.y = me.y + 0.3; fade = 0.7; }
// The animals potter about indoors too
function roomAnimals(dt) {
  for (const p of home.animals) {
    p.wait -= dt; if (p.wait <= 0) { const s = roomSpot(); p.tx = s.x; p.ty = s.y; p.wait = rnd(3, 9); }
    const run = stayClose(p, home.animals), dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy); if (d > 0.15) { moveThing(p, dx / d * dt * run, dy / d * dt * run); p.walk += dt; p.face = dx < 0 ? -1 : 1; } else p.walk = 0;
  }
}
function bigRoomAction(f) {
  const at = home.solidAt[key(f.x, f.y)], who = home.animals.find(p => Math.hypot(me.x - p.x, me.y - p.y) < 1.2);
  if (at === "trough") return S.animals.some(a => livesIn(a) === home.big && !a.fed) ? ["Fill the trough", () => feedAll(home.big)] : ["See who lives here", () => DOORS.barn(home.big)];
  if (at && home.big === "coop" && at === "nests") return useBig(home.b) || null;
  if (who) return tendTo(who);
  const p = extraPeople().find(p => Math.hypot(me.x - p.x, me.y - p.y) < 1.4); if (p) return ["Talk to " + p.name, () => meetKeeper(p)];
  if (at === home.main) { const u = useBig(home.b); if (u) return u; }
  return LOOKS[at] ? [LOOKS[at][0], () => toast(LOOKS[at][1])] : null;
}

// ---- The room itself: walls and floor ----
function insideLand(w, h, mid, wallKind, floor) {
  const c = document.createElement("canvas"); c.width = w * 16; c.height = h * 16; const x = c.getContext("2d"), W0 = c.width, H0 = c.height, [kind, wall] = wallKind.split(":");
  const F = { wood: "#b87c48", straw: "#d8b050", stone: "#9a96aa", tile: "#e0e4ec", dirt: "#8a5f44", grass: "#69b340" }[floor];
  for (let y = 0; y < H0; y++) for (let i = 0; i < W0; i++) {
    let col;
    if (i < 13 || i >= W0 - 13 || y < 4 || y >= H0 - 13) { const door = y >= H0 - 13 && Math.abs(i - mid * 16 - 8) < 9; col = door ? shade("#c08a50", y % 4 === 0 ? -0.3 : 0) : (i === 12 || i === W0 - 13 || y === H0 - 13 || y === 3) && i > 11 && i < W0 - 12 ? "#7a4a30" : "#1d1220"; }
    else if (y < 32) {
      const r = y >> 2, n = (i + r % 2 * 4) >> 3;
      col = kind === "stone" ? shade(wall, y % 4 === 3 || (i + r % 2 * 4) % 8 === 0 ? -0.3 : (hash(n, r) - 0.5) * 0.22) : kind === "hedge" ? shade(wall, noise(i / 3, y / 3) * 0.7 - 0.35 + (hash(i >> 1, y >> 1) < 0.12 ? 0.35 : 0)) : kind === "glass" ? i % 14 === 6 || y === 16 ? "#f4f8f4" : shade(wall, (i + y) % 24 < 5 ? 0.45 : 0) : shade(wall, i % 6 === 0 ? -0.32 : (hash((i / 6) | 0, 7) - 0.5) * 0.14 + (y < 8 ? -0.2 : 0));
      if (y > 29) col = shade(col, -0.35);
    } else {
      const s = y < 35 ? -0.28 : 0;
      if (floor === "tile") col = shade(F, s + (i % 12 === 0 || y % 12 === 0 ? -0.2 : (Math.floor(i / 12) + Math.floor(y / 12)) % 2 ? -0.12 : 0.05));
      else if (floor === "stone") { const r = y >> 3; col = shade(F, s + (y % 8 === 7 || (i + r % 2 * 7) % 14 === 0 ? -0.3 : (hash((i + r % 2 * 7) / 14 | 0, r) - 0.5) * 0.24)); }
      else if (floor === "wood") { const r = Math.floor(y / 5); col = shade(F, s + (y % 5 === 4 ? -0.3 : (hash((i + r * 17) / 40 | 0, r) - 0.5) * 0.22)); }
      else if (floor === "straw") col = shade(F, s + (hash(i >> 2, y) - 0.5) * 0.34 + (hash(i, y >> 1) < 0.06 ? 0.4 : 0));
      else col = shade(F, s + (noise(i / 7, y / 7) - 0.5) * 0.4 + (hash(i, y) < 0.05 ? 0.25 : 0));
    }
    dotpx(x, i, y, 1, 1, col);
  }
  return c;
}

// ---- Things that go in the rooms ----
const crateOf = (n, h, draw) => [n * 16, h, (q, c) => { const w = n * 16; draw(q, w, c); q(1, h - 11, w - 2, 10, WOOD1); q(1, h - 11, w - 2, 1, WOOD2); q(1, h - 6, w - 2, 1, WOOD3); [1, w - 4].forEach(x => q(x, h - 11, 3, 10, WOOD3)); }];
const heap = (k, bits) => (q, w) => { for (let j = 0; j < 16; j++) { const n = Math.round((w / 2 - 4) * Math.sqrt((j + 1) / 16)); for (let i = -n; i < n; i++) q((w >> 1) + i, 6 + j, 1, 1, shade(k, (hash(i + 40, j) - 0.5) * (bits || 0.4) - j * 0.01)); } };
const tub = (k, top) => [48, 38, (q, c) => { for (let y = 12; y < 36; y++) for (let i = -20; i < 20; i++) q(24 + i, y, 1, 1, y === 18 || y === 30 ? "#6c6880" : shade("#b87c48", (i + 20) % 5 === 0 ? -0.3 : -i / 20 * 0.2)); for (let y = -5; y <= 5; y++) for (let i = -20; i < 20; i++) { const d = Math.hypot(i / 20, y / 5.5); if (d <= 1) q(24 + i, 12 + y, 1, 1, d > 0.86 ? WOOD2 : shade(k, noise(i / 5 + 9, y / 2 + 4) > 0.58 ? 0.3 : 0)); } if (top) top(q, c); }];
Object.assign(ROOM_ART, {
  trough: [48, 24, q => { for (let i = 0; i < 40; i++) { const n = 3 + Math.floor(hash(i, 3) * 4); q(4 + i, 10 - n, 1, n + 2, i % 3 ? "#e8c860" : "#b8902c"); } q(1, 9, 46, 9, WOOD1); q(1, 9, 46, 1, WOOD2); q(1, 13, 46, 1, WOOD3); [4, 40].forEach(x => q(x, 18, 4, 5, WOOD3)); }],
  nests: [48, 36, q => { q(1, 3, 46, 31, WOOD3); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const x = 3 + i * 15, y = 5 + r * 15; q(x, y, 13, 12, "#3a2428"); q(x, y + 7, 13, 5, "#e0bc50"); q(x, y + 7, 13, 1, "#f8e08a"); if ((i + r) % 2) { q(x + 3, y + 5, 3, 4, "#fff4e0"); q(x + 7, y + 5, 3, 4, "#f0d0a8"); } else { ball(q, x + 6, y + 6, 4, "#fff8ec", 3); q(x + 8, y + 1, 3, 4, "#fff8ec"); q(x + 9, y, 1, 1, "#e0303a"); q(x + 11, y + 3, 1, 1, "#ffb01f"); } } }],
  pool: [48, 32, q => { for (let y = 2; y < 31; y++) for (let i = 1; i < 47; i++) { const d = Math.hypot((i - 24) / 23, (y - 16) / 14.5); if (d <= 1) q(i, y, 1, 1, d > 0.82 ? shade("#a8a4b4", (hash(i >> 2, y >> 2) - 0.5) * 0.4) : d > 0.76 ? "#e8fffa" : shade("#58b8d8", noise(i / 6, y / 3) > 0.6 ? 0.35 : 0)); } }],
  perch: [32, 32, q => { [4, 25].forEach(x => q(x, 6, 3, 25, WOOD3)); [8, 17].forEach(y => { q(1, y, 30, 3, WOOD1); q(1, y, 30, 1, WOOD2); }); q(10, 25, 12, 5, "#e0bc50"); q(12, 22, 7, 5, "#fff0d8"); }],
  mud: [48, 30, q => { for (let y = 1; y < 29; y++) for (let i = 1; i < 47; i++) { const d = Math.hypot((i - 24) / 23, (y - 15) / 14) + (noise(i / 5, y / 5) - 0.5) * 0.2; if (d <= 1) q(i, y, 1, 1, shade("#6a4230", noise(i / 6 + 3, y / 3) > 0.6 ? 0.3 : 0)); } }],
  saddles: [32, 34, q => { q(1, 6, 30, 3, WOOD1); [[4, "#a84a30"], [18, "#3a6aa8"]].forEach(([x, k]) => { q(x, 4, 10, 5, k); q(x - 1, 7, 12, 8, shade(k, -0.15)); q(x + 1, 4, 8, 1, shade(k, 0.5)); q(x + 3, 15, 2, 7, "#5a3226"); q(x + 2, 22, 4, 3, "#c8ccd8"); }); q(4, 27, 24, 5, WOOD3); }],
  churns: [32, 32, q => { [3, 18].forEach(x => { q(x, 10, 11, 20, "#b8c2d4"); q(x, 10, 3, 20, "#eef2f8"); q(x + 9, 10, 2, 20, "#8c96b0"); q(x + 2, 5, 7, 5, "#a8b0c8"); q(x + 1, 3, 9, 3, "#d8dce8"); q(x, 17, 11, 1, "#8c96b0"); }); }],
  milker: [48, 34, q => { q(2, 4, 44, 4, "#a8b0c8"); q(2, 4, 44, 1, "#eef2f8"); [8, 22, 36].forEach(x => { q(x, 8, 2, 12, "#e8a0b0"); q(x + 3, 8, 2, 12, "#e8a0b0"); q(x - 2, 18, 9, 14, "#c0c8d8"); q(x - 2, 18, 2, 14, "#ffffff"); q(x - 1, 17, 7, 3, "#ffffff"); }); }],
  woolbin: crateOf(2, 32, (q, w) => { [[8, 14, "#ffffff"], [18, 11, "#5a4e70"], [25, 15, "#ecd0a4"], [14, 18, "#ff9ab8"]].forEach(([x, y, k]) => ball(q, x, y, 6, k)); }),
  loom: [48, 38, q => { [3, 41].forEach(x => { q(x, 2, 4, 34, WOOD1); q(x, 2, 1, 34, WOOD2); }); [3, 24].forEach(y => q(3, y, 42, 3, WOOD3)); for (let i = 8; i < 40; i += 2) q(i, 6, 1, 18, "#fff4e0"); ["#ff9ab8", "#8a56b0", "#5ab0e8", "#ffc93a"].forEach((k, j) => q(8, 14 + j * 3, 32, 2, k)); q(8, 27, 32, 7, "#d8688c"); q(8, 29, 32, 1, "#fff4e0"); }],
  planter: [16, 16, q => { q(1, 6, 14, 9, "#c8643c"); q(1, 6, 14, 2, "#e08a58"); q(2, 4, 12, 3, "#5f3a2c"); }],
  millstone: [48, 36, q => { ball(q, 24, 22, 20, "#a09cb0", 11); ball(q, 24, 17, 17, "#c0bccc", 9); for (let i = 0; i < 8; i++) { const a = i * 0.785; for (let r = 5; r < 15; r++) q(Math.round(24 + Math.cos(a) * r), Math.round(17 + Math.sin(a) * r * 0.5), 1, 1, "#8a86a0"); } q(22, 2, 4, 15, WOOD1); q(22, 2, 1, 15, WOOD2); q(6, 29, 36, 4, "#fff8e8"); }],
  sacks: [32, 32, q => { [[3, 12], [16, 14], [10, 4]].forEach(([x, y]) => { q(x, y, 13, 16, "#d8bc88"); q(x, y, 3, 16, "#f0dcb0"); q(x + 11, y, 2, 16, "#a88858"); q(x + 3, y - 2, 7, 3, "#d8bc88"); q(x + 2, y + 1, 9, 1, "#8a5434"); q(x + 4, y + 7, 5, 4, "#c8483c"); }); }],
  grain: crateOf(3, 34, heap("#e4c050")), carrotbox: crateOf(3, 34, (q, w) => { heap("#8a5f44", 0.2)(q, w); for (let i = 0; i < 9; i++) { const x = 5 + i * 4, y = 12 + (i * 5) % 7; q(x, y, 4, 8, i % 2 ? "#f58a1f" : "#e8761a"); q(x, y, 1, 8, "#ffc070"); q(x + 1, y - 4, 2, 4, "#5ab048"); } }),
  cornpile: crateOf(3, 34, (q, w) => { for (let i = 0; i < 10; i++) { const x = 4 + i * 4, y = 7 + (i * 7) % 9; q(x, y, 4, 13, "#ffc93a"); q(x, y, 1, 13, "#fff0a0"); for (let j = 1; j < 9; j += 2) q(x + 2, y + j, 1, 1, "#d89a18"); q(x - 1, y + 8, 2, 6, "#6ab040"); q(x + 3, y + 8, 2, 6, "#6ab040"); } }),
  shrooms: [48, 30, q => { q(2, 18, 44, 10, "#5a3e34"); q(2, 18, 44, 1, "#8a6858"); [[5, 12, 5], [15, 8, 6], [27, 13, 4], [36, 9, 6]].forEach(([x, y, r]) => { q(x + r - 2, y, 4, 19 - y, "#f4e4cc"); for (let j = 0; j < r; j++) { const n = Math.round((r + 1) * Math.sqrt(1 - ((r - j) / (r + 0.5)) ** 2)); q(x + r - n, y - r + j + 1, n * 2, 1, shade("#9a58d0", 0.2 - j * 0.05)); } q(x + r - 2, y - r + 3, 2, 2, "#f4e4ff"); }); }],
  saw: [48, 38, q => { ball(q, 24, 18, 14, "#c8d0dc"); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; q(Math.round(23 + Math.cos(a) * 15), Math.round(17 + Math.sin(a) * 15), 2, 2, "#8c96b0"); } ball(q, 24, 18, 3, "#5c5870"); q(1, 20, 46, 5, WOOD1); q(1, 20, 46, 1, WOOD2); [4, 40].forEach(x => q(x, 25, 4, 11, WOOD3)); q(3, 13, 19, 7, "#8a5434"); q(3, 13, 19, 1, "#c08850"); q(26, 31, 14, 5, "#e8c890"); }],
  logs: [32, 32, q => { [[7, 26], [16, 26], [25, 26], [11, 18], [20, 18], [16, 10]].forEach(([x, y], n) => { const K = TREES[KINDS[n]]; ball(q, x, y, 4, K.bark); ball(q, x, y, 3, K.in); ball(q, x, y, 1, shade(K.in, -0.25)); }); }],
  rocks: [48, 36, (q, c) => lumps(c, [[12, 24, 10], [36, 24, 10], [24, 17, 13], [24, 28, 9]], ["#4a4666", "#666286", "#8683a3", "#aaa8bf", "#d6d5e0"], 0.22, 6)],
  oreface: [48, 36, (q, c) => { lumps(c, [[12, 22, 11], [36, 22, 11], [24, 16, 14], [24, 27, 9]], ["#4a3a4e", "#6a5264", "#8d6a6c", "#a88684", "#c8a89c"], 0.22, 6); [[10, 18], [19, 11], [28, 20], [37, 17], [22, 27], [32, 9]].forEach(([x, y], i) => { q(x - 1, y - 1, 6, 5, "#38304e"); q(x, y, 4, 3, i % 2 ? "#e8782a" : "#f09a4a"); q(x, y, 2, 1, "#ffd0a0"); }); }],
  appletree: [48, 66, (q, c) => { c.drawImage(speciesArt("apple", S.season), 0, 0); }],
  cheesevat: tub("#fff4c8", q => { q(30, 1, 3, 14, WOOD2); q(28, 10, 7, 4, WOOD1); }), jampot: tub("#c8284a", q => { q(16, 9, 3, 3, "#ff8aa0"); q(27, 12, 3, 3, "#ff8aa0"); q(33, 0, 2, 13, "#c8ccd8"); }), honeyvat: tub("#f0a828", q => { q(20, 1, 4, 11, WOOD1); q(18, 6, 8, 1, WOOD3); q(18, 9, 8, 1, WOOD3); }), press: tub("#ffe860", q => { q(8, 1, 3, 20, WOOD1); q(37, 1, 3, 20, WOOD1); q(8, 1, 32, 3, WOOD2); q(23, 3, 2, 6, "#8c96b0"); [14, 21, 29].forEach(x => ball(q, x + 2, 10, 3, "#ffe03a", 2)); }), watertank: tub("#5ab0e8", q => { q(36, 0, 3, 14, "#a8b0c8"); q(29, 0, 9, 3, "#a8b0c8"); }),
  cheeses: [32, 34, q => { q(1, 3, 30, 30, WOOD3); [5, 15, 25].forEach((y, r) => { q(2, y, 28, 7, "#4a2a24"); [4, 13, 22].forEach((x, i) => { const k = ["#ffc93a", "#e8703a", "#fff0c0"][(i + r) % 3]; q(x, y + 1, 7, 6, k); q(x, y + 1, 7, 1, shade(k, 0.4)); q(x + 2, y + 3, 1, 1, shade(k, -0.3)); q(x + 4, y + 4, 2, 1, shade(k, -0.3)); }); }); }],
  jars: [32, 34, q => { q(1, 3, 30, 30, WOOD3); [5, 15, 25].forEach((y, r) => { q(2, y, 28, 7, "#4a2a24"); for (let i = 0; i < 5; i++) { const k = home.big === "honeyhouse" ? "#f0a828" : ["#d8304a", "#8a4ac0", "#f58a1f", "#4a6ad0"][(i + r) % 4]; q(3 + i * 5 + (i > 2 ? 1 : 0), y + 2, 4, 5, k); q(3 + i * 5 + (i > 2 ? 1 : 0), y + 1, 4, 1, "#fff4e0"); q(3 + i * 5 + (i > 2 ? 1 : 0), y + 3, 1, 3, shade(k, 0.5)); } }); }],
  oven: [48, 44, q => { for (let y = 4; y < 42; y++) { const n = y > 26 ? 22 : Math.round(22 * Math.sqrt(1 - ((26 - y) / 23) ** 2)); for (let i = -n; i < n; i++) { const r = y >> 2; q(24 + i, y, 1, 1, shade("#c86850", (i + 60 + r % 2 * 4) % 8 === 0 || y % 4 === 3 ? -0.3 : (hash((i + 60 + r % 2 * 4) >> 3, r) - 0.5) * 0.25)); } } ball(q, 24, 24, 12, "#2a1420", 9); q(12, 24, 25, 9, "#2a1420"); q(14, 28, 21, 5, "#e8602a"); q(18, 25, 4, 8, "#ffb02a"); q(26, 26, 4, 7, "#ffd35a"); q(11, 33, 27, 2, "#d8d4e0"); }],
  books: [48, 30, q => { q(1, 10, 46, 7, WOOD1); q(1, 10, 46, 1, WOOD2); [4, 40].forEach(x => q(x, 17, 4, 12, WOOD3)); q(13, 4, 11, 8, "#fff8ec"); q(24, 4, 11, 8, "#e8dcc8"); q(23, 3, 2, 9, "#c8483c"); [6, 8, 10].forEach(y => { q(15, y, 7, 1, "#8a7a90"); q(26, y, 7, 1, "#8a7a90"); }); q(4, 5, 6, 5, "#3a86c8"); q(4, 3, 6, 2, "#ffc93a"); q(38, 4, 5, 6, "#ffe48a"); q(39, 2, 3, 2, "#5a3226"); }],
  bigscope: [48, 46, q => { for (let i = 0; i < 28; i++) q(8 + i, 26 - Math.round(i * 0.75), 9, 9, i % 9 === 0 ? "#ffe48a" : shade("#c8903a", (i % 9) * -0.02)); q(36, 2, 8, 10, "#a8d8f4"); q(38, 3, 3, 4, "#ffffff"); q(21, 26, 6, 7, "#5c5870"); for (let y = 0; y < 13; y++) [-1, 0, 1].forEach(s => q(23 + Math.round(s * y * 0.7), 32 + y, 2, 1, WOOD3)); q(5, 30, 5, 3, "#5c5870"); }],
  workbench: [48, 34, q => { [[8, "#b8c2d4"], [20, "#ffc93a"], [32, "#b8c2d4"]].forEach(([x, k]) => { q(x + 2, 2, 2, 11, WOOD2); q(x, 2, 7, 4, k); q(x, 2, 7, 1, "#ffffff"); }); q(1, 15, 46, 6, WOOD1); q(1, 15, 46, 1, WOOD2); [4, 40].forEach(x => q(x, 21, 4, 12, WOOD3)); q(10, 23, 28, 5, WOOD3); q(34, 11, 8, 4, "#5c5870"); }],
  vines: [48, 44, (q, c) => { [3, 41].forEach(x => bark(c, x, 6, 4, 36)); [10, 20].forEach(y => q(3, y, 42, 1, "#c8c4d4")); if (S.season === 3) { q(3, 9, 42, 1, "#ffffff"); return; } lumps(c, [[10, 11, 7], [22, 9, 7], [34, 11, 7]], ramp("#4c9a38"), 0.4); [[8, 18], [19, 16], [31, 18]].forEach(([x, y]) => [[0, 0], [3, 0], [6, 0], [1, 3], [4, 3], [3, 6]].forEach(([i, j]) => { q(x + i, y + j, 3, 3, "#7a3ab0"); q(x + i, y + j, 1, 1, "#c89af0"); })); }],
  berrybush: [48, 32, (q, c) => { lumps(c, [[12, 20, 9], [36, 20, 9], [24, 15, 11], [24, 24, 8]], PAL[S.season].tree, 0.4); if (S.season < 3) [[9, 17], [18, 11], [27, 9], [34, 17], [24, 20], [15, 24], [38, 23], [30, 26]].forEach(([x, y], n) => { q(x, y, 3, 3, n % 3 ? "#4a5ac8" : "#e0406a"); q(x, y, 1, 1, "#d8e0ff"); }); }],
});
