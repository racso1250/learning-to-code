// Honeybrook Farm: inside your house, and inside everybody else's.

const WALLPAPERS = ["#e9c58c", "#9cc6d8", "#e3a3ad", "#a8c88a", "#b6a0d6", "#e8dcc4"], RUGS = ["#c8483c", "#3a76b8", "#5a9a48", "#8a56b0", "#e0a030", "#d8709a"];
let home = null;

// Each thing is [kind, x, y, squares wide, squares deep]. spots: where the people who live here stand.
const ROOMS = {
  seeds: { wall: "#a8c88a", rug: "#e0a030", win: [1.6, 8.2], spots: { odette: [7, 3.7] }, till: "Buy seeds", things: [["rack", 1, 2, 2], ["rack", 3, 2, 2], ["till", 6, 4, 2], ["plant", 8, 2], ["plant", 9, 2], ["crates", 1, 6], ["plant", 1, 4], ["barrel", 9, 6]] },
  smith: { wall: "#9a94a8", rug: "#5c5870", win: [8.4], spots: { boaz: [7, 3.7] }, till: "Upgrade your tools", things: [["forge", 1, 2, 2], ["rack2", 3, 2, 2], ["anvil", 2, 5], ["till", 6, 4, 2], ["shelf", 9, 2], ["barrel", 9, 6], ["crates", 1, 6]] },
  tower: { wall: "#b6a0d6", rug: "#8a56b0", win: [5.4], spots: { quill: [7, 3.7] }, till: "Read the lantern notes", things: [["shelf", 1, 2], ["shelf", 2, 2], ["chart", 3, 2, 2], ["scope", 8, 2], ["shelf", 9, 2], ["till", 6, 4, 2], ["table", 1, 5, 2], ["globe", 9, 6]] },
  cafe: { wall: "#e3a3ad", rug: "#d8709a", win: [1.5, 5.4], spots: { nani: [7, 3.7] }, till: "Buy something tasty", things: [["sink", 1, 2], ["stove", 2, 2], ["counter", 3, 2], ["stove", 4, 2], ["cakes", 6, 4, 2], ["shelf", 8, 2], ["plant", 9, 2], ["table", 1, 5, 2], ["table", 8, 6, 2]] },
  work: { wall: "#a8c88a", rug: "#c8483c", win: [], spots: { felix: [7, 3.7] }, till: "Buy or sell food", things: [["goods", 1, 2, 2], ["goods", 3, 2, 2], ["fridge", 5, 2], ["till", 6, 4, 2], ["goods", 8, 2, 2], ["veg", 1, 4, 2], ["crates", 1, 6], ["veg", 8, 6, 2]] },
  ranch: { wall: "#e9c58c", rug: "#c8483c", win: [5.6], spots: { juniper: [7, 3.7], tansy: [3, 4.7] }, till: "Adopt an animal", things: [["hay", 1, 2, 2], ["fire", 3, 2, 2], ["till", 6, 4, 2], ["bed", 8, 2, 2, 2], ["table", 1, 6, 2], ["bugs", 1, 4], ["plant", 9, 6]] },
  hut: { wall: "#e8dcc4", rug: "#3a76b8", win: [5.6], spots: { moss: [7, 3.7] }, till: "See the fish list", things: [["tank", 1, 2, 2], ["wheel", 3, 2, 2], ["till", 6, 4, 2], ["bed", 8, 2, 2, 2], ["table", 1, 5, 2], ["barrel", 9, 6], ["crates", 9, 5]] },
};
function buildRoom(id) {
  const R = ROOMS[id], w = 11, h = 8, solidAt = {};
  const things = R.things.map(([k, x, y, tw = 1, th = 1]) => { for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) solidAt[key(x + i, y + j)] = k; return { k, x, y, tw, th }; });
  home = { id, w, h, mid: 5, things, solidAt, objs: {}, wall: R.wall, rug: R.rug }; home.land = roomLand(w, h, 5);
}
// Who is at home right now?
const atHome = () => home.big ? extraPeople() : extraPeople().concat(folk.filter(f => f.hidden && homeOf(f.id) === home.id).map(f => { const at = home.id === "house" ? [home.mid + 1.5, 4.7] : ROOMS[home.id].spots[f.id]; return { id: f.id, x: at[0], y: at[1] }; }));

// The room gets bigger each time you build your house bigger
function buildHome() {
  const lv = S.house, w = [10, 13, 16][lv], h = [8, 9, 10][lv], mid = Math.floor(w / 2), things = [], solidAt = {};
  const add = (k, x, y, tw = 1, th = 1, flat) => { things.push({ k, x, y, tw, th }); if (!flat) for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) solidAt[key(x + i, y + j)] = k; };
  add("sink", 1, 2); add("stove", 2, 2); add("counter", 3, 2); add("fire", mid - 1, 2, 2); add("bed", w - 3, 2, 2, 2); add("shelf", w - 4, 2);
  add("table", 2, h - 4, 2); add("paint", w - 2, h - 2); add("petbed", mid + 2, 3, 1, 1, true); add("tv", 1, 4); add("wardrobe", w - 2, 5); add("plant", 1, h - 2);
  if (lv > 0) { add("sofa", mid - 1, h - 3, 2); add("clock", 4, 2); add("plant", w - 2, 4); }
  if (lv > 1) { add("tank", 5, 2, 2); add("piano", w - 6, 2, 2); add("plant", w - 2, h - 3); }
  home = { id: "house", w, h, mid, things, solidAt, objs: {}, wall: S.room.wall, rug: S.room.rug }; home.land = roomLand(w, h, mid);
}
function roomLand(w, h, mid) {
  const c = document.createElement("canvas"); c.width = w * 16; c.height = h * 16; const x = c.getContext("2d"), W = c.width, H = c.height, wall = home.wall, rug = home.rug;
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    let col;
    if (i < 13 || i >= W - 13 || y < 4 || y >= H - 13) { const door = y >= H - 13 && Math.abs(i - mid * 16 - 8) < 9; col = door ? shade("#c08a50", y % 4 === 0 ? -0.3 : 0) : (i === 12 || i === W - 13 || y === H - 13 || y === 3) && i > 11 && i < W - 12 ? "#7a4a30" : "#1d1220"; }
    else if (y < 32) col = y < 6 ? shade("#8a5434", 0.15) : y > 28 ? shade("#8a5434", y === 29 ? 0.3 : -0.2) : shade(wall, i % 10 < 5 ? 0.12 : 0) ;
    else { const r = Math.floor(y / 5), q = (i + Math.floor(hash(r, 3) * 40)) % 40; col = shade("#b87c48", y < 35 ? -0.35 : (y % 5 === 4 || q === 0 ? -0.3 : 0) + (hash(Math.floor((i + Math.floor(hash(r, 3) * 40)) / 40), r) - 0.5) * 0.22 + (y % 5 === 0 ? 0.1 : 0)); }
    if (y > 9 && y < 27 && i > 13 && i < W - 13 && (i + 5) % 10 === 2 && y % 8 === 3) col = shade(wall, 0.45);   // little dots on the wallpaper
    dotpx(x, i, y, 1, 1, col);
  }
  // Rug
  const rx = mid * 16 + 8, ry = (h - 4) * 16 + 4; for (let y = -15; y <= 15; y++) for (let i = -30; i <= 30; i++) { const d = Math.max(Math.abs(i) / 30, Math.abs(y) / 15), fringe = Math.abs(i) > 28; if (fringe && y % 2) continue; dotpx(x, rx + i, ry + y, 1, 1, fringe ? "#f4e4c0" : d > 0.85 ? shade(rug, -0.2) : d > 0.7 ? "#f4e4c0" : (Math.abs(i) + Math.abs(y)) % 12 < 2 ? shade(rug, 0.4) : shade(rug, hash(i, y) < 0.15 ? -0.08 : 0)); }
  return c;
}
const FOODS = ["#e8303a", "#f58a1f", "#ffc93a", "#5a9a48", "#8a4ac0", "#d8a868"];
const ROOM_ART = {
  goods: [32, 36, q => { q(1, 2, 30, 32, "#7a4a30"); q(1, 2, 30, 1, "#d6a05c"); [4, 14, 24].forEach((y, r) => { q(2, y, 28, 8, "#4a2a24"); q(2, y + 8, 28, 1, "#c08850"); for (let i = 0; i < 6; i++) { const k = FOODS[(i * 5 + r * 2) % 6], x = 3 + i * 4 + (i > 2 ? 3 : 0); if (r === 1) { q(x, y + 2, 3, 6, k); q(x, y + 4, 3, 2, "#fff4e0"); q(x, y + 1, 3, 1, "#b8c2d4"); } else { q(x, y + 4, 4, 4, k); q(x + 1, y + 3, 2, 1, k); q(x + 1, y + 4, 1, 1, "#fff4e0"); } } }); }],
  fridge: [16, 36, q => { q(1, 2, 14, 32, "#dfe7f2"); q(1, 2, 14, 2, "#ffffff"); q(3, 6, 10, 23, "#8fd0e8"); [13, 21].forEach(y => q(3, y, 10, 1, "#ffffff")); q(4, 8, 2, 5, "#ffffff"); q(7, 8, 2, 5, "#ffffff"); q(10, 9, 3, 4, "#ffe04a"); q(4, 17, 5, 4, "#ffc93a"); q(4, 24, 3, 5, "#ff9ab8"); q(9, 24, 3, 5, "#ffffff"); q(13, 14, 1, 7, "#8c96b0"); }],
  veg: [32, 26, q => { q(1, 14, 30, 10, "#a5683c"); q(1, 14, 30, 1, "#e6b478"); [0, 1, 2].forEach(i => { q(2 + i * 10, 8, 8, 7, "#8a5434"); for (let j = 0; j < 6; j++) q(2 + i * 10 + j % 3 * 3, 6 + (j > 2 ? 3 : 0), 3, 3, j % 2 ? shade(FOODS[i * 2], 0.2) : FOODS[i * 2]); q(3 + i * 10, 17, 6, 4, "#fff4e0"); q(4 + i * 10, 18, 3, 1, "#5a3226"); }); [3, 26].forEach(x => q(x, 24, 3, 2, "#5a3226")); }],
  sink: [16, 28, q => { cupboard(q); q(3, 10, 10, 4, "#8fa4b8"); q(4, 11, 8, 2, "#5a9ad0"); q(7, 5, 2, 5, "#d0d8e4"); q(7, 5, 4, 1, "#d0d8e4"); }],
  counter: [16, 28, q => { cupboard(q); q(3, 6, 5, 6, "#f0ae38"); q(3, 5, 5, 1, "#8a5434"); q(4, 7, 1, 3, "#ffe08a"); q(10, 8, 4, 4, "#d8604a"); }],
  stove: [16, 30, q => { q(1, 10, 14, 18, "#5c5870"); q(1, 10, 14, 3, "#8c88a4"); q(3, 17, 10, 7, "#2a2036"); q(4, 19, 8, 4, "#e8702a"); q(5, 20, 5, 2, "#ffc93a"); q(4, 4, 8, 6, "#c8483c"); q(4, 4, 8, 1, "#ee8468"); q(12, 5, 3, 1, "#7a2c30"); [3, 7, 11].forEach(i => q(i, 14, 2, 1, "#ffd978")); }],
  shelf: [16, 36, q => { q(1, 2, 14, 32, "#7a4a30"); [4, 12, 20, 27].forEach((y, r) => { q(2, y, 12, 6, "#4a2a24"); for (let i = 0; i < 6; i++) { const t = 3 + Math.floor(hash(i, r) * 3); q(2 + i * 2, y + 6 - t, 2, t, ["#c8483c", "#3a76b8", "#5a9a48", "#e0a030", "#8a56b0"][(i * 3 + r) % 5]); } }); q(1, 2, 14, 1, "#b87c48"); }],
  bed: [32, 40, q => { q(1, 3, 30, 35, "#8a5434"); q(1, 3, 30, 2, "#c08850"); q(1, 5, 30, 5, "#a5683c"); q(3, 10, 26, 25, "#f8f0e4"); q(5, 11, 10, 6, "#ffffff"); q(17, 11, 10, 6, "#ffffff"); q(5, 16, 10, 1, "#c8c0d4"); q(17, 16, 10, 1, "#c8c0d4"); q(3, 19, 26, 16, home.rug); q(3, 19, 26, 3, shade(home.rug, 0.45)); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) q(5 + i * 6, 25 + j * 5, 3, 2, shade(home.rug, 0.25)); q(1, 35, 30, 3, "#6a3f28"); }],
  table: [32, 26, q => { q(1, 7, 30, 10, "#c08850"); q(1, 7, 30, 1, "#e6b478"); q(1, 16, 30, 2, "#7a4a30"); q(3, 18, 3, 6, "#7a4a30"); q(26, 18, 3, 6, "#7a4a30"); q(13, 3, 6, 7, "#5a9ad0"); q(12, 1, 3, 3, "#ff6f94"); q(15, 0, 3, 3, "#ffc93a"); q(18, 1, 3, 3, "#fff4e0"); q(4, 10, 6, 3, "#ffffff"); q(23, 10, 5, 3, "#e0a030"); }],
  plant: [16, 28, q => { [[7, 2, 3, 14], [3, 5, 4, 9], [10, 4, 4, 10], [1, 9, 4, 5], [12, 9, 3, 6]].forEach((r, i) => { q(...r, ["#3f8c40", "#2a6a3e", "#66ad45"][i % 3]); q(r[0], r[1], 1, r[3], "#9ccc55"); }); q(4, 17, 8, 9, "#c8643c"); q(3, 16, 10, 3, "#e08a58"); }],
  paint: [16, 20, q => { q(2, 7, 9, 10, "#b8c2d4"); q(2, 7, 9, 3, home.wall); q(4, 10, 2, 4, home.wall); q(10, 3, 2, 8, "#c08850"); q(9, 11, 4, 4, "#8a5434"); q(9, 14, 4, 2, home.rug); }],
  petbed: [18, 14, q => { q(2, 3, 14, 9, "#8a5434"); q(1, 5, 16, 5, "#8a5434"); q(4, 4, 10, 5, "#f4e4c0"); q(4, 4, 10, 1, "#c8b48c"); }],
  sofa: [32, 26, q => { const s = home.rug; q(2, 3, 28, 12, shade(s, -0.1)); q(2, 3, 28, 2, shade(s, 0.35)); q(5, 13, 22, 7, shade(s, 0.15)); q(15, 13, 1, 7, shade(s, -0.35)); [1, 27].forEach(i => { q(i, 9, 4, 13, s); q(i, 9, 4, 1, shade(s, 0.4)); }); q(4, 20, 24, 2, shade(s, -0.4)); }],
  clock: [16, 38, q => { q(4, 3, 8, 32, "#7a4a30"); q(3, 2, 10, 10, "#a5683c"); q(5, 4, 6, 6, "#fff8e0"); q(7, 5, 1, 3, "#2e1a2c"); q(8, 7, 2, 1, "#2e1a2c"); q(6, 14, 4, 14, "#3a2028"); q(7, 15, 2, 8, "#ffc93a"); q(3, 33, 10, 3, "#5a3226"); }],
  tank: [32, 32, q => { q(1, 20, 30, 10, "#7a4a30"); q(1, 20, 30, 1, "#b87c48"); q(1, 4, 30, 16, "#3a86c8"); q(1, 4, 30, 2, "#c8ecfc"); q(2, 17, 28, 3, "#e0c088"); q(6, 10, 2, 8, "#5a9a48"); q(24, 8, 2, 10, "#66ad45"); }],
  piano: [32, 34, q => { q(1, 4, 30, 27, "#5a3226"); q(1, 4, 30, 2, "#8a5434"); q(1, 17, 30, 5, "#fff8e8"); for (let i = 0; i < 9; i++) q(3 + i * 3, 17, 1, 3, "#2a1626"); q(1, 22, 30, 2, "#3a2028"); q(11, 8, 10, 6, "#fff4d8"); q(12, 10, 8, 1, "#8a7a90"); q(12, 12, 6, 1, "#8a7a90"); }],
  till: [32, 26, q => { q(1, 8, 30, 16, "#a5683c"); q(0, 6, 32, 4, "#d6a05c"); q(0, 6, 32, 1, "#f0c888"); for (let i = 0; i < 4; i++) { q(2 + i * 7, 12, 6, 10, "#8a5434"); q(3 + i * 7, 13, 4, 8, "#b87c48"); } q(4, 1, 7, 6, "#8c96b0"); q(5, 2, 5, 2, "#d8ecd8"); q(22, 4, 4, 2, "#ffc93a"); q(23, 2, 2, 2, "#ffe48a"); }],
  cakes: [32, 28, q => { q(1, 6, 30, 20, "#8a5434"); q(2, 8, 28, 10, "#c8ecfc"); q(0, 4, 32, 3, "#f4e4c0"); q(0, 4, 32, 1, "#ffffff"); [["#d8483c", "#ffd6e0"], ["#8a5230", "#fff4e0"], ["#e0a030", "#ffe48a"], ["#6a3a20", "#ff9ab8"]].forEach((k, i) => { q(4 + i * 7, 13, 5, 4, k[0]); q(4 + i * 7, 11, 5, 2, k[1]); q(6 + i * 7, 10, 1, 1, "#d8342c"); }); q(2, 20, 28, 4, "#b87c48"); }],
  rack: [32, 36, q => { q(1, 3, 30, 31, "#7a4a30"); q(1, 3, 30, 1, "#b87c48"); [5, 15, 25].forEach((y, r) => { q(2, y, 28, 8, "#4a2a24"); for (let i = 0; i < 5; i++) { q(3 + i * 5.5 | 0, y + 1, 5, 7, "#f6e8c8"); q(4 + i * 5.5 | 0, y + 3, 3, 3, ["#e8416a", "#f58a1f", "#8a4ac0", "#ffc93a", "#4fae4c"][(i + r * 2) % 5]); q(3 + i * 5.5 | 0, y + 1, 5, 1, "#8fb45e"); } }); }],
  rack2: [32, 34, q => { q(1, 4, 30, 18, "#7a4a30"); q(1, 4, 30, 1, "#b87c48"); [[5, 1], [13, 0], [21, 1], [27, 0]].forEach(([x, k]) => { q(x, 7, 2, 13, "#c08850"); q(x - 2, k ? 7 : 8, 6, k ? 3 : 4, "#b8c2d4"); q(x - 2, k ? 7 : 8, 6, 1, "#ffffff"); }); q(3, 26, 26, 6, "#8a5434"); q(3, 26, 26, 1, "#c08850"); [7, 15, 22].forEach((x, i) => q(x, 23, 4, 3, ["#e8782a", "#dfe7f2", "#ffd63a"][i])); }],
  forge: [32, 40, q => { for (let y = 3; y < 38; y++) for (let i = 2; i < 30; i++) { const r = y >> 2; q(i, y, 1, 1, shade("#6c6880", (i + r % 2 * 3) % 7 === 0 || y % 4 === 3 ? -0.4 : (hash((i + r % 2 * 3) / 7 | 0, r) - 0.5) * 0.3)); } q(7, 20, 18, 12, "#1d1220"); q(8, 26, 16, 5, "#e8602a"); q(10, 25, 12, 3, "#ffb02a"); q(13, 24, 5, 2, "#fff2a8"); q(4, 16, 24, 3, "#4a4666"); }],
  anvil: [16, 18, q => { q(4, 12, 8, 5, "#7a4a30"); q(5, 8, 6, 4, "#4a4666"); q(1, 4, 13, 4, "#6c6880"); q(1, 4, 13, 1, "#b8c2d4"); q(13, 5, 3, 2, "#6c6880"); }],
  chart: [32, 34, q => { q(1, 3, 30, 22, "#8a5434"); q(3, 5, 26, 18, "#f6e2b4"); [[8, 9], [15, 8], [22, 9], [8, 16], [15, 17], [22, 16]].forEach(([x, y], i) => { q(x, y, 4, 4, ["#ff8fc0", "#5ab8f0", "#7ac04a", "#b080ff", "#ffb01f", "#a0d8ff"][i]); q(x + 1, y, 1, 4, "#3a2028"); q(x - 1, y - 1, 2, 2, "#ffffff"); }); q(4, 27, 24, 6, "#7a4a30"); q(4, 27, 24, 1, "#c08850"); }],
  scope: [16, 34, q => { for (let i = 0; i < 11; i++) q(2 + i, 14 - i, 4, 5, i % 5 === 0 ? "#ffd63a" : "#c8903a"); q(12, 1, 3, 4, "#a8d8f4"); q(7, 15, 2, 6, "#5c5870"); [[3, 0], [7, 1], [11, 2]].forEach(([x, k]) => { for (let y = 0; y < 12; y++) q(7 + Math.round((k - 1) * y * 0.4), 20 + y, 2, 1, "#8a5434"); }); }],
  globe: [16, 24, q => { for (let y = -6; y <= 6; y++) for (let i = -6; i <= 6; i++) if (i * i + y * y < 40) q(8 + i, 9 + y, 1, 1, shade(noise(i / 3 + 4, y / 3) > 0.52 ? "#5a9a48" : "#4a90c8", -i * 0.03 - y * 0.03)); q(7, 16, 2, 4, "#c8903a"); q(3, 20, 10, 2, "#8a5434"); }],
  hay: [32, 28, q => { [[1, 14, 15], [16, 14, 15], [8, 3, 15]].forEach(([x, y, w]) => { for (let j = 0; j < 12; j++) for (let i = 0; i < w; i++) q(x + i, y + j, 1, 1, shade("#e0b040", (hash((x + i) >> 1, y + j) - 0.5) * 0.45 - j * 0.015)); q(x + 3, y, 1, 12, "#a8483c"); q(x + 11, y, 1, 12, "#a8483c"); }); }],
  bugs: [16, 26, q => { q(1, 14, 14, 11, "#8a5434"); q(1, 14, 14, 1, "#c08850"); q(2, 4, 12, 10, "#d8f0e8"); q(2, 3, 12, 1, "#8c96b0"); q(4, 9, 3, 2, "#4fae4c"); q(9, 6, 3, 3, "#d8342c"); q(10, 6, 1, 3, "#1d1220"); q(3, 12, 10, 2, "#8fb45e"); }],
  wheel: [32, 32, q => { for (let y = -13; y <= 13; y++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i, y); if ((d > 7 && d < 10) || d < 3 || ((Math.abs(i) < 1 || Math.abs(y) < 1 || Math.abs(Math.abs(i) - Math.abs(y)) < 1) && d < 13)) q(16 + i, 15 + y, 1, 1, shade("#a5683c", -i * 0.02 - y * 0.02)); } q(15, 14, 3, 3, "#ffc93a"); }],
};
function cupboard(q) { q(1, 11, 14, 17, "#a5683c"); q(1, 11, 14, 3, "#e4d4c4"); q(1, 14, 14, 1, "#6a3f28"); q(3, 17, 10, 9, "#8a5434"); q(8, 17, 1, 9, "#6a3f28"); q(6, 21, 1, 1, "#ffd23a"); q(10, 21, 1, 1, "#ffd23a"); }
function fireplace(frame) {
  return psprite("fire" + frame, 32, 40, c => {
    const q = (...a) => dotpx(c, ...a); for (let y = 2; y < 38; y++) for (let i = 1; i < 31; i++) { const r = y >> 2, e = (i + r % 2 * 3) % 7 === 0 || y % 4 === 3; q(i, y, 1, 1, shade("#9a7f88", e ? -0.4 : (hash((i + r % 2 * 3) / 7 | 0, r) - 0.5) * 0.35)); }
    q(0, 14, 32, 3, "#8a5434"); q(0, 14, 32, 1, "#c08850"); q(7, 21, 18, 17, "#1d1220"); q(9, 34, 14, 3, "#6a3f28");
    for (let i = 0; i < 12; i++) { const t = 4 + Math.floor(hash(i, frame) * 7 + 4 - Math.abs(i - 5.5) * 0.9); q(10 + i, 35 - t, 1, t, "#e8602a"); q(10 + i, 35 - Math.floor(t * 0.6), 1, Math.floor(t * 0.6), "#ffb02a"); if (i > 2 && i < 9) q(10 + i, 34 - Math.floor(t * 0.3), 1, Math.floor(t * 0.3) + 1, "#fff2a8"); }
  }, "#2e1a2c");
}
const windowArt = (night, season) => psprite("win" + night + season, 20, 18, c => { const q = (...a) => dotpx(c, ...a); q(1, 1, 18, 16, "#8a5434"); q(3, 3, 14, 12, night ? "#28305e" : "#9ad8f4"); if (night) { q(5, 5, 1, 1, "#fff"); q(13, 4, 1, 1, "#fff"); q(12, 9, 1, 1, "#fff"); } else { q(3, 11, 14, 4, PAL[season].grass); q(5, 5, 5, 2, "#ffffff"); } q(9, 3, 1, 12, "#8a5434"); q(3, 9, 14, 1, "#8a5434"); q(2, 2, 3, 12, "#f8efe0"); q(15, 2, 3, 12, "#f8efe0"); }, "#2e1a2c");

function goIn() { closePanel(); place = "home"; fishing = null; me.x = home.mid + 0.5; me.y = home.h - 1.6; me.dir = 3; pet.x = me.x + 1; pet.y = me.y - 0.2; fade = 0.7; }
function enterHome() { buildHome(); goIn(); tip("home", "Your bed is on the right and your kitchen is on the left."); }
function enterRoom(id) {
  buildRoom(id); goIn(); const who = atHome();
  if (who.length) tip("visit" + id, "“Come in, come in!” says " + (who[0].name || PEOPLE[who[0].id].name) + "."); else tip("empty", "Nobody's home just now, but friends are always welcome. You can still use the counter.");
}
// Step back out of whichever front door you came in by
function leaveHome() { if (home.big) return leaveBig(); const d = doorOf(BUILDINGS[home.id]); place = "valley"; me.x = d.x + 0.5; me.y = d.y + 0.8; me.dir = 0; pet.x = me.x + 1.5; pet.y = me.y + 0.3; fade = 0.7; }
function wakeUp() { buildHome(); place = "home"; me.x = home.w - 3.5; me.y = 3.8; me.dir = 0; pet.x = home.mid + 2.5; pet.y = 4; }
const homeSolid = (x, y) => (x < 1 || y < 2 || x >= home.w - 1 || y >= home.h - 1) && !(x === home.mid && y === home.h - 1) || (home.solidAt[key(x, y)] !== undefined);

function homeAction(f) {
  if (home.big) return bigRoomAction(f);
  if (home.id === "house" && S.mate) { const m = atHome().find(p => Math.hypot(me.x - p.x, me.y - p.y) < 1.4); if (m) return ["Talk to " + PEOPLE[m.id].name, () => talk(m.id)]; }
  const by = (k, r = 1.5) => home.things.some(o => o.k === k && Math.hypot(Math.max(o.x, Math.min(o.x + o.tw, me.x)) - me.x, Math.max(o.y, Math.min(o.y + o.th, me.y)) - me.y) < r), at = home.solidAt[key(f.x, f.y)];
  const what = { wardrobe: ["Change your clothes", openWardrobe], tv: ["Watch TV", openTV], bed: ["Go to bed", openBed], stove: ["Cook something", openHome], sink: ["Fill your watering can", () => { S.water = canSize(); sfx.splash(); toast("🚿 Your watering can is full!"); drawBar(); }], counter: ["Cook something", openHome], shelf: ["Read your journal", openJournal], paint: ["Change the colours", openPaint], fire: ["Warm your hands", () => toast("🔥 Lovely and toasty.")], plant: ["Look at the plant", () => toast("🪴 It's doing its best.")], sofa: ["Sit down for a moment", () => toast("🛋️ Ahh. That's better.")], table: ["Smell the flowers", () => toast("💐 They smell like sunshine.")], clock: ["Look at the clock", () => toast("🕰️ Tick, tock.")], tank: ["Look at your fish", () => toast("🐠 You've caught " + Object.keys(S.stats.fish).length + " kinds of fish so far.")], piano: ["Play the piano", () => { [523, 659, 784, 659, 880, 784].forEach((n, i) => playTone(i * 0.2, 0.3, n, n, 0.1)); }] };
  if (home.id !== "house") {
    const owner = keeperOf(home.id) ? keeperOf(home.id).name : PEOPLE[Object.keys(ROOMS[home.id].spots)[0]].name, look = (label, text) => [label, () => toast(text)];
    if (at === "till" || at === "cakes") return [ROOMS[home.id].till, DOORS[home.id]];
    const p = atHome().sort((a, b) => Math.hypot(me.x - a.x, me.y - a.y) - Math.hypot(me.x - b.x, me.y - b.y)).find(p => Math.hypot(me.x - p.x, me.y - p.y) < 1.5); if (p) return p.keeper ? ["Talk to " + p.name, () => meetKeeper(p)] : ["Talk to " + PEOPLE[p.id].name, () => talk(p.id)];
    const L = {
      bed: ["Look at the bed", "🛏️ That's " + owner + "'s bed. Yours is much comfier."], stove: ["Look in the oven", "🍞 Something smells amazing in there."], sink: ["Look at the sink", "🫧 So many cake tins to wash."], counter: ["Look at the jars", "🍯 A tiny jar labelled “last of the good honey”."], shelf: ["Look at the books", { tower: "📚 “Bees: A Love Story”, by Professor Quill. There are nine of them.", smith: "📚 “1001 Things to Hit With a Hammer”.", cafe: "📚 “Bread Jokes for All Occasions”. They're a bit crumby.", school: "📚 Every book has a name written inside the cover. One just says “Quill, age 7”.", post: "📮 Letters for all over the valley, in very neat piles.", rosecot: "📚 Forty years of recipes, and one book about pirates.", ferncot: "📚 “Bugs You Can Keep in Your Pocket”. Oh dear." }[home.id] || "📚 So many books, so little time."],
      rack: ["Look at the seeds", "🌱 Hundreds of little packets, all sorted by season."], plant: ["Look at the plant", "🪴 It's very well looked after."], crates: ["Peek in the crates", "📦 Full of useful bits and bobs."], barrel: ["Look in the barrel", "🪣 Fresh rainwater."], forge: ["Look at the forge", "🔥 Phew, that's hot! Better not touch."], anvil: ["Tap the anvil", "🔨 Ting!"], rack2: ["Look at the tools", "⚒️ Boaz has given every hammer a name."],
      chart: ["Look at the chart", "🏮 A map of all 25 lanterns. Next to it, someone has written: “What if they go out?”"], scope: ["Look through the telescope", "🔭 You can see all the way to your farm!"], globe: ["Spin the globe", "🌍 There's a pin for every postcard from Great-Aunt Hattie."], table: ["Look at the table", { cafe: "🥐 There are crumbs shaped like a heart.", tower: "📝 It's covered in drawings of bees.", hut: "🐟 A half-finished model boat.", ranch: "🥕 Carrot tops everywhere. The goat's been in.", inn: "🥣 Somebody has left you the comfiest chair.", ferncot: "📝 A treasure map, drawn in crayon." }[home.id] || "🙂 It's been polished until it shines."],
wishboard: ["Read the wish lists", "📌 Eight lists, all in Marigold's best handwriting."], screen: ["Look at the screen", "🍿 The film starts when you buy a ticket."], popcorn: ["Smell the popcorn", "🍿 Mmm, buttery."], seats: ["Try a seat", "🍿 Boing! Very bouncy."], medicine: ["Look at the bottles", "❤️ One of them just says “for hiccups”."], trophies: ["Look at the trophies", "⭐ “Bravest Explorer”, eleven years in a row. They're all Rocky's."], sofa: ["Sit down for a moment", "🙂 Very comfy."], piano: ["Play a tune", "🙂 Plink, plonk! Marigold does a little twirl."], cakes: ["Look at the cakes", "🥧 Help yourself, says the sign."], goods: ["Look at the shelves", "🍎 Jars, tins, apples and very neat rows."], fridge: ["Look in the fridge", "🧀 Brr! Milk, cheese and lemonade."], veg: ["Look at the veg", "🥕 The carrots have been polished."], fire: ["Warm your hands", "🔥 Lovely and toasty."], hay: ["Poke the hay", "🐐 “Meh-eh-eh!” Something in there is asleep."], bugs: ["Look in Tansy's bug tank", "🐞 The seventeen-spot beetle waves a leg at you."], tank: ["Look at the fish", "🐠 The Captain has named them all Steve."], wheel: ["Turn the ship's wheel", "⚓ “Hard to port!” The hut doesn't move."],
    };
    return L[at] ? look(...L[at]) : null;
  }
  if (at) return what[at];
  const hug = pupAction(); if (hug) return hug;
  if (!S.petted && Math.hypot(me.x - pet.x, me.y - pet.y) < 1.1) return ["Pet " + safe(S.petName), cuddle];
  if (by("bed", 0.7)) return what.bed; if (by("stove", 0.6)) return what.stove;
  return null;
}
function openBed() { panel("<h2>🛏️ Your bed</h2><p>Go to sleep and start a new day? Your game saves while you dream.</p>" + btn("Go to sleep", () => { closePanel(); sleep(); }) + btn("Not yet", closePanel, "alt")); }
function openPaint() {
  const sw = (k, list) => list.map(c => { const id = "a" + actN++; acts[id] = () => { S.room[k] = c; buildHome(); openPaint(); }; return '<button class="swatch' + (S.room[k] === c ? " on" : "") + '" style="background:' + c + '" data-act="' + id + '" aria-label="colour ' + c + '"></button>'; }).join("");
  panel("<h2>🎨 Change the colours</h2><h3>Wallpaper</h3>" + sw("wall", WALLPAPERS) + "<h3>Rug and blankets</h3>" + sw("rug", RUGS) + "<p></p>" + closeBtn("Looks great!") + btn("🏠 Change your house", openHouses, "alt"));
}
function drawHome(x, add) {
  const night = S.time > 1140 || S.time < 370 ? 1 : 0, w = windowArt(night, S.season);
  if (home.big) home.animals.forEach(p => add(p.y * T, () => { animal(x, looksLike(p.a), p.x * T, p.y * T, p.face, p.walk, t); petSign(x, p); }));
  else if (home.id !== "house") ROOMS[home.id].win.forEach(i => put(x, w, i * T, 15));
  else { put(x, w, T * 1.1, 9); put(x, w, (home.w - 3) * T + 18, 15); if (home.w > 10) put(x, w, (home.mid + 1) * T + (home.w > 13 ? -6 : 18), 21); }
  for (const o of home.things) {
    const a = o.k === "fire" ? fireplace(Math.floor(t * 7) % 4) : ["barrel", "crates"].includes(o.k) ? decoArt(o.k, 1) : psprite("room" + o.k + home.rug + home.wall + (home.big ? S.season : ""), ROOM_ART[o.k][0], ROOM_ART[o.k][1], c => ROOM_ART[o.k][2]((...r) => dotpx(c, ...r), c), o.k === "appletree" ? null : "#2e1a2c"), foot = (o.y + o.th) * T;
    add(o.k === "petbed" || o.k === "mud" ? 0 : foot - 6, () => { put(x, a, o.x * T + (o.tw * T - a.w) / 2, foot - a.h); if (o.k === "planter" && S.green[o.i]) { const p = S.green[o.i]; put(x, cropArt(p.id, p.age / CROPS[p.id].d), o.x * T - 3, foot - 80); } if (o.k === "tank") Object.keys(S.stats.fish).slice(0, 4).forEach((id, i) => symbol(x, ITEMS[id].icon, o.x * T + 48 + Math.sin(t * 0.7 + i * 1.7) * 28, foot - 46 + i % 2 * 12, 14)); });
  }
  atHome().forEach(p => add(p.y * T, () => person(x, p.x * T, p.y * T, Math.hypot(me.x - p.x, me.y - p.y) < 3 && Math.abs(me.x - p.x) > Math.abs(me.y - p.y) ? me.x < p.x ? 1 : 2 : 0, 0, p.look || PEOPLE[p.id].look, 0)));
}
