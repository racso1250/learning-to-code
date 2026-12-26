// Honeybrook Farm: tiny pixel pictures for every item and symbol, each on an 18 by 18 grid.
// The rest of the game writes a picture symbol like 🥕, and we swap it for our own drawing here.

const ICONS = {};
// q draws a block, B draws a shaded ball
function icon(chars, draw) { [].concat(chars).forEach(ch => ICONS[ch] = c => draw((...r) => dotpx(c, ...r), (x, y, rx, ry, col) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if ((i / (rx + 0.3)) ** 2 + (j / (ry + 0.3)) ** 2 <= 1) dotpx(c, x + i, y + j, 1, 1, shade(col, -(i / rx) * 0.2 - (j / ry) * 0.28 + 0.04)); }, c)); }
const LEAF = "#4c9a38", LEAF2 = "#8fcc50", WOOD = "#a5683c", WHITE = "#ffffff";

// ---- Fruit, vegetables and flowers ----
icon("🔴", (q, B) => { B(9, 11, 4, 4, "#e8416a"); q(9, 15, 1, 2, "#f8b0c4"); q(7, 9, 2, 1, WHITE); q(8, 3, 2, 5, LEAF); q(5, 3, 2, 4, LEAF2); q(11, 2, 2, 5, LEAF2); });
icon("🥕", (q, B) => { for (let i = 0; i < 11; i++) { const w = Math.max(1, 6 - Math.floor(i / 2)); q(9 - (w >> 1), 6 + i, w, 1, i % 4 === 2 ? "#c8620e" : "#f58a1f"); q(9 - (w >> 1), 6 + i, 1, 1, "#ffc070"); } q(8, 1, 2, 5, LEAF); q(5, 2, 2, 4, LEAF2); q(11, 2, 2, 4, LEAF2); });
icon("🍓", (q, B) => { B(9, 8, 5, 4, "#e8303a"); q(6, 12, 7, 2, "#d0222e"); q(7, 14, 5, 1, "#b81c2a"); q(8, 15, 3, 1, "#b81c2a"); [[6, 8], [9, 7], [12, 9], [8, 11], [11, 12]].forEach(p => q(p[0], p[1], 1, 1, "#ffe48a")); q(5, 3, 9, 2, LEAF); q(8, 1, 2, 2, LEAF2); });
icon("🌷", (q, B) => { q(8, 9, 2, 8, LEAF); q(4, 12, 4, 2, LEAF2); q(10, 11, 4, 2, LEAF2); q(5, 3, 8, 6, "#ff7fb0"); q(5, 1, 2, 2, "#ff7fb0"); q(8, 1, 2, 2, "#ff7fb0"); q(11, 1, 2, 2, "#ff7fb0"); q(6, 3, 1, 5, "#ffd0e0"); q(11, 3, 2, 6, "#d85088"); });
icon("🍅", (q, B) => { B(9, 10, 6, 5, "#e83a2a"); q(5, 7, 2, 2, "#ffb09a"); q(6, 4, 7, 1, LEAF); q(8, 2, 2, 4, LEAF2); q(5, 5, 2, 1, LEAF); q(12, 5, 2, 1, LEAF); });
icon("🌽", (q, B) => { for (let y = 2; y < 14; y++) for (let i = 6; i < 12; i++) if (y > 2 || (i > 6 && i < 11)) q(i, y, 1, 1, (i + y) % 2 ? "#ffd23a" : "#f0b020"); q(6, 3, 1, 8, "#fff2a0"); q(4, 9, 3, 7, LEAF); q(11, 9, 3, 7, LEAF); q(7, 13, 4, 4, LEAF2); });
icon("🍉", (q, B) => { B(9, 9, 7, 6, "#4fae4c"); [4, 9, 13].forEach(x => q(x, 5, 1, 9, "#1f5f34")); q(6, 4, 1, 11, "#1f5f34"); q(5, 5, 1, 3, "#c8f0b0"); q(8, 1, 2, 2, "#5a7a34"); });
icon("🌻", (q, B) => { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j), a = Math.atan2(j, i); if (d < 3.2) q(9 + i, 9 + j, 1, 1, (i + j) % 2 ? "#5a3018" : "#8a5230"); else if (d < 5.4 + Math.abs(Math.sin(a * 4)) * 2) q(9 + i, 9 + j, 1, 1, d < 4.2 ? "#e09a18" : i + j < -3 ? "#ffe680" : "#ffc21f"); } });
icon("🍠", (q, B) => { B(7, 11, 5, 4, "#b0506a"); B(11, 7, 4, 4, "#b0506a"); q(4, 9, 2, 1, "#e8a0b0"); q(9, 11, 2, 1, "#7a3048"); q(12, 8, 2, 1, "#7a3048"); q(14, 3, 1, 2, "#7a3048"); });
icon("🍇", (q, B) => { [[5, 6], [9, 6], [13, 6], [7, 9], [11, 9], [9, 12]].forEach(p => { B(p[0], p[1], 2, 2, "#8a4ac0"); q(p[0] - 1, p[1] - 1, 1, 1, "#e0c0ff"); }); q(9, 14, 1, 2, "#5a2a88"); q(8, 1, 2, 3, WOOD); q(10, 2, 5, 2, LEAF2); });
icon("🎃", (q, B) => { B(9, 10, 7, 5, "#f5821f"); [5, 9, 13].forEach(x => q(x, 6, 1, 9, "#c85a10")); q(4, 7, 1, 3, "#ffd0a0"); q(8, 2, 2, 4, "#5a7a34"); q(10, 2, 2, 1, "#5a7a34"); });
icon(["🌼"], (q, B) => { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i, j), a = Math.atan2(j, i); if (d < 2.6) q(9 + i, 9 + j, 1, 1, "#ffe48a"); else if (d < 5.2 + Math.abs(Math.cos(a * 3)) * 2) q(9 + i, 9 + j, 1, 1, i + j < -3 ? "#d8c4ff" : d < 3.6 ? "#7a58c8" : "#b088ff"); } });
icon("🥬", (q, B, c) => { lumps(c, [[6, 10, 4], [12, 10, 4], [9, 7, 5]], ramp("#74c0b0"), 0.3, 5); lumps(c, [[9, 10, 3.5]], ramp("#d8f4e0"), 0.3); q(9, 7, 1, 6, WHITE); });
icon("🧅", (q, B) => { q(7, 8, 4, 8, "#f4f6e4"); q(7, 8, 1, 8, WHITE); q(10, 9, 1, 7, "#c8d4b0"); q(8, 16, 2, 1, "#c8b890"); q(7, 4, 4, 4, LEAF2); q(4, 1, 3, 6, LEAF); q(11, 1, 3, 6, LEAF); q(8, 1, 2, 4, LEAF); });
icon("🪻", (q, B) => { q(9, 3, 1, 14, LEAF); q(5, 13, 4, 2, LEAF2); [[4, 4], [10, 3], [4, 9], [10, 8]].forEach(p => { q(p[0], p[1], 4, 4, "#9fc8ff"); q(p[0], p[1], 2, 2, WHITE); q(p[0] - 1, p[1] + 3, 6, 1, "#6a98e0"); }); });
icon("🌱", (q, B) => { q(8, 8, 2, 8, LEAF); q(3, 4, 5, 4, LEAF2); q(4, 7, 4, 2, LEAF); q(10, 2, 5, 4, LEAF2); q(10, 5, 4, 2, LEAF); });
// Seed packets: each crop gets its own, using secret letters that no real writing uses
Object.keys(CROPS).forEach((id, n) => { const ch = String.fromCharCode(0xe000 + n), k = CROPS[id].c; ITEMS[id + "_seed"].icon = ch; icon(ch, (q, B) => { q(3, 2, 12, 14, "#f6e8c8"); q(3, 2, 12, 3, "#8fb45e"); q(3, 5, 12, 1, "#5f8a3a"); q(13, 6, 2, 10, "#d8c49a"); q(8, 11, 1, 3, LEAF); if (CROPS[id].flower) { q(7, 7, 4, 4, k); q(6, 8, 6, 2, k); q(8, 8, 2, 2, "#ffe48a"); } else { B(8, 10, 2.4, 2.4, k); q(7, 6, 3, 2, LEAF); } }); });
// ---- Wood, stone, ore and gems ----
icon("🪵", (q, B) => { q(2, 7, 11, 7, "#8a5434"); q(2, 7, 11, 1, "#c08850"); q(3, 10, 7, 1, "#5f3a2c"); q(5, 12, 6, 1, "#5f3a2c"); B(13, 10, 3, 3, "#e0b478"); q(12, 9, 3, 3, "#a5744a"); q(13, 10, 1, 1, "#e0b478"); });
icon("🪨", (q, B, c) => lumps(c, [[7, 11, 5], [12, 11, 4.5], [10, 8, 4.5]], ["#4a4666", "#666286", "#8683a3", "#aaa8bf", "#d6d5e0"], 0.2, 5));
const ore = (ch, k) => icon(ch, (q, B, c) => { lumps(c, [[7, 11, 5], [12, 10, 5], [9, 7, 4]], ["#3a3654", "#524e70", "#6c6888", "#8a86a4", "#aaa8bf"], 0.2, 5); [[4, 9], [9, 5], [12, 9], [8, 12]].forEach(p => { q(p[0], p[1], 3, 3, k); q(p[0], p[1], 2, 1, shade(k, 0.7)); q(p[0] + 2, p[1] + 2, 1, 1, shade(k, -0.4)); }); });
ore("🟠", "#e8782a"); ore("⚪", "#e6f0fa"); ore("🌟", "#ffd63a");
const gem = (ch, k) => icon(ch, q => { for (let y = 0; y < 13; y++) { const w = y < 4 ? 8 + y * 2 : 14 - (y - 3) * 1.5; for (let i = 0; i < w; i++) q(Math.round(9 - w / 2 + i), 3 + y, 1, 1, shade(k, (i < w * 0.33 ? 0.4 : i > w * 0.66 ? -0.3 : 0.1) + (y < 3 ? 0.2 : y === 3 ? -0.2 : 0))); } q(6, 4, 2, 1, WHITE); });
gem("♦", "#ee3558"); gem("🔷", "#3a8cf0"); gem("💎", "#d87cf0");
icon("🌾", q => { [4, 8, 12].forEach((x, i) => { q(x + 1, 5 + i % 2, 1, 11, "#6aa038"); for (let k = 0; k < 4; k++) { q(x, 2 + i % 2 + k * 2, 1, 2, "#d8c050"); q(x + 2, 2 + i % 2 + k * 2, 1, 2, "#b89a30"); } }); q(4, 12, 10, 2, "#a8483c"); });
icon("🌰", (q, B) => { B(9, 11, 5, 5, "#b87038"); q(6, 9, 1, 3, "#f0c890"); q(3, 5, 12, 3, "#6a4028"); q(3, 5, 12, 1, "#9a6a40"); q(8, 2, 2, 3, "#6a4028"); });
icon("🥜", (q, B) => { B(6, 11, 4, 4, "#8a4a28"); B(12, 10, 4, 4, "#a5602e"); q(4, 9, 2, 1, "#e8b888"); q(10, 8, 2, 1, "#e8b888"); q(5, 14, 4, 1, "#e8c898"); });
icon("🍄", (q, B) => { q(6, 9, 6, 7, "#f4e4cc"); q(10, 9, 2, 7, "#d0b498"); for (let y = 0; y < 8; y++) { const h = Math.round(7.5 * Math.sqrt(1 - ((7 - y) / 8) ** 2)); q(9 - h, 2 + y, h * 2, 1, shade("#8a4ac0", (3 - y) * 0.07)); } q(4, 6, 3, 2, "#e8ccff"); q(9, 3, 3, 2, "#e8ccff"); q(12, 7, 2, 2, "#e8ccff"); });
// ---- From the farm ----
const jar = (ch, k, mark) => icon(ch, q => { q(4, 5, 10, 11, k); q(5, 6, 2, 8, shade(k, 0.55)); q(12, 6, 2, 10, shade(k, -0.25)); q(4, 2, 10, 3, "#c8483c"); q(4, 2, 10, 1, "#f08068"); q(6, 9, 6, 5, "#fff4d8"); mark(q); });
jar("🍯", "#f0a828", q => { q(7, 10, 4, 3, "#ffc93a"); q(8, 10, 1, 3, "#3a2028"); }); jar("🏵", "#f4b838", q => { q(7, 10, 4, 3, "#ff7fb0"); q(8, 11, 2, 1, "#ffe48a"); }); jar("🫙", "#7a3a98", q => q(7, 10, 4, 3, "#4a6ad0"));
icon("🥚", (q, B) => { B(9, 11, 5, 5, "#f8ead4"); B(9, 7, 4, 5, "#fbf0de"); q(6, 6, 2, 3, WHITE); });
icon("🥛", q => { q(5, 6, 8, 11, "#e8f4fc"); q(6, 7, 6, 9, WHITE); q(11, 7, 1, 9, "#c4d8ec"); q(6, 2, 6, 4, "#e8f4fc"); q(6, 1, 6, 2, "#4a90c8"); q(7, 10, 4, 4, "#8a5236"); });
icon("🧶", (q, B) => { B(9, 9, 6, 6, "#f0e8f0"); [[4, 8, 8], [6, 5, 7], [5, 11, 9]].forEach(p => q(p[0], p[1], p[2], 1, "#b8a8c0")); q(13, 13, 3, 1, "#f0e8f0"); q(15, 14, 1, 2, "#f0e8f0"); q(6, 6, 2, 1, WHITE); });
icon("💐", q => { q(8, 8, 2, 9, LEAF); q(4, 11, 4, 2, LEAF2); q(5, 2, 8, 7, "#ffe070"); q(4, 4, 10, 3, "#ffe070"); q(7, 4, 4, 4, "#f08a20"); q(8, 5, 2, 2, "#ffc070"); q(5, 2, 2, 1, WHITE); });
icon("🐚", q => { for (let y = 0; y < 11; y++) { const w = Math.min(14, 5 + y * 1.6 - Math.max(0, y - 7) * 3); for (let i = 0; i < w; i++) q(Math.round(9 - w / 2 + i), 3 + y, 1, 1, Math.floor(i / w * 7) % 2 ? "#f8d0c0" : "#e89a98"); } q(7, 14, 4, 2, "#c87a80"); });
icon("🫐", (q, B) => { [[6, 11], [12, 11], [9, 7]].forEach(p => { B(p[0], p[1], 3, 3, "#4a6ad0"); q(p[0] - 1, p[1] - 1, 2, 2, "#2a3a88"); q(p[0] - 2, p[1] - 2, 1, 1, "#c0d0ff"); }); q(11, 3, 4, 2, LEAF2); });
icon("🌿", (q, B) => { q(3, 7, 6, 4, LEAF); q(4, 6, 2, 6, LEAF2); q(10, 5, 6, 4, LEAF); q(12, 4, 2, 6, LEAF2); [[7, 12], [11, 12], [9, 9]].forEach(p => { B(p[0], p[1], 1.6, 1.6, "#e0303a"); q(p[0] - 1, p[1] - 1, 1, 1, "#ffb0a8"); }); });
icon("🐝", (q, B) => { B(8, 10, 5, 4, "#ffc83a"); q(6, 7, 2, 7, "#2e1a2c"); q(10, 7, 2, 7, "#2e1a2c"); q(14, 8, 2, 4, "#2e1a2c"); q(14, 9, 1, 1, WHITE); q(5, 2, 4, 5, "#e4f4ff"); q(9, 1, 4, 6, WHITE); });
icon("💦", q => { q(8, 7, 2, 7, "#8c96b0"); q(4, 14, 10, 2, "#66708c"); q(3, 6, 12, 2, "#5a9ad0"); [[1, 9], [2, 3], [5, 1], [12, 1], [15, 3], [16, 9]].forEach(p => q(p[0], p[1], 1, 2, "#a8e0ff")); q(8, 4, 2, 2, "#e84a3a"); });
icon("🏮", q => { q(8, 12, 2, 5, WOOD); q(4, 4, 10, 8, "#6c4a3a"); q(5, 5, 8, 6, "#ffd35a"); q(6, 6, 4, 3, "#fff6c8"); q(3, 2, 12, 2, "#c8483c"); });
icon("🚧", q => { [7, 12].forEach(y => { q(1, y, 16, 2, "#c08850"); q(1, y, 16, 1, "#e6b478"); }); [3, 8, 13].forEach(x => { q(x, 3, 2, 14, "#b07844"); q(x, 3, 1, 14, "#e6b478"); }); });
icon("🧙", (q, B) => { q(5, 13, 8, 4, "#3a76b8"); q(5, 8, 8, 3, "#f0c090"); q(6, 9, 1, 1, "#2a1626"); q(11, 9, 1, 1, "#2a1626"); q(5, 11, 8, 4, WHITE); [[4, 6, 10], [5, 4, 8], [6, 2, 5], [8, 1, 2]].forEach(r => q(r[0], r[1], r[2], 2, "#d8342c")); });
// ---- Food ----
icon("🍞", q => { q(3, 4, 12, 5, "#c8803c"); q(4, 8, 10, 8, "#c8803c"); q(4, 5, 10, 3, "#f8d898"); q(5, 8, 8, 7, "#f8d898"); q(6, 6, 6, 5, "#ffb82a"); q(7, 11, 2, 2, "#ffb82a"); q(7, 6, 2, 1, "#fff2a8"); });
icon("🍲", (q, B) => { q(2, 8, 14, 3, "#c8483c"); q(3, 11, 12, 3, "#a8342e"); q(5, 14, 8, 2, "#a8342e"); q(3, 6, 12, 3, "#e89a3a"); q(5, 6, 2, 2, "#f58a1f"); q(9, 6, 2, 2, LEAF2); q(12, 7, 2, 1, "#ffe48a"); q(6, 2, 1, 3, "#dcd4e0"); q(11, 1, 1, 4, "#dcd4e0"); });
icon("🍳", (q, B) => { B(8, 9, 6, 5, "#ffd86a"); q(5, 7, 7, 1, "#e8a830"); q(6, 10, 3, 2, "#8a4ac0"); q(10, 9, 2, 2, "#8a4ac0"); q(4, 6, 2, 1, WHITE); q(14, 12, 3, 2, "#5c5870"); });
icon("🥧", q => { q(2, 8, 14, 3, "#e0a860"); q(3, 11, 12, 4, "#b87838"); q(3, 5, 12, 3, "#e8782a"); for (let i = 0; i < 4; i++) q(4 + i * 3, 4, 1, 5, "#f0c888"); q(2, 8, 14, 1, "#fff0c8"); });
icon("🍱", (q, B) => { B(9, 11, 7, 4, "#dfe7f2"); B(8, 9, 4, 2, "#e8965a"); q(12, 8, 3, 3, "#e8965a"); q(5, 8, 1, 1, "#2a1626"); q(8, 9, 1, 2, "#a85a30"); q(12, 12, 3, 2, LEAF2); });
icon("🥐", (q, B) => { B(9, 9, 4, 4, "#d8913c"); B(5, 11, 3, 3, "#c87a2c"); B(13, 11, 3, 3, "#c87a2c"); q(7, 6, 1, 5, "#8a4e1c"); q(11, 7, 1, 5, "#8a4e1c"); q(8, 6, 2, 1, "#ffe0a0"); });
icon("☕", q => { q(3, 7, 10, 9, "#c8483c"); q(3, 7, 2, 9, "#f08068"); q(3, 6, 10, 2, "#5a3226"); q(5, 5, 3, 2, WHITE); q(9, 5, 2, 2, WHITE); q(13, 9, 3, 1, "#c8483c"); q(15, 10, 1, 3, "#c8483c"); q(13, 13, 3, 1, "#c8483c"); q(6, 1, 1, 3, "#dcd4e0"); q(10, 1, 1, 3, "#dcd4e0"); });
// ---- Fish ----
const fishIcon = (ch, k, belly, extra) => icon(ch, (q, B) => { B(8, 9, 6, 4, k); q(4, 11, 8, 2, belly); q(14, 6, 2, 3, k); q(14, 10, 2, 3, k); q(13, 8, 2, 3, k); q(4, 8, 1, 2, "#1d1220"); q(4, 7, 1, 1, WHITE); q(7, 4, 4, 2, shade(k, -0.25)); if (extra) extra(q, B); });
fishIcon("🐟", "#8ca4bc", "#e8f0f8"); fishIcon("🐠", "#f0a030", "#fff0c0", q => { q(7, 6, 1, 7, "#6a3a20"); q(10, 6, 1, 7, "#6a3a20"); }); fishIcon("🎏", "#f088a8", "#fff0f4", q => { q(7, 7, 2, 2, "#e0405a"); q(10, 9, 2, 1, "#e0405a"); }); fishIcon("🌙", "#4a58a8", "#c8d8ff", q => { q(7, 7, 2, 1, "#fff2a8"); q(10, 9, 1, 1, "#fff2a8"); q(9, 6, 1, 1, "#fff2a8"); }); fishIcon("🧊", "#8fd8f0", WHITE, q => { q(8, 2, 1, 3, WHITE); q(10, 3, 1, 2, WHITE); q(7, 8, 3, 1, WHITE); });
icon("🐡", (q, B) => { [[9, 1], [3, 3], [15, 3], [1, 9], [3, 15], [9, 16], [14, 15]].forEach(p => q(p[0], p[1], 1, 2, "#a8803a")); B(9, 9, 6, 6, "#e8c060"); q(5, 12, 8, 2, "#fff4d8"); q(4, 7, 3, 3, WHITE); q(5, 8, 1, 2, "#1d1220"); q(3, 6, 4, 1, "#7a5a28"); q(16, 8, 1, 3, "#e8c060"); });
icon("🦞", (q, B) => { B(9, 10, 3, 4, "#d8483c"); q(7, 14, 5, 3, "#b8342e"); q(2, 2, 4, 4, "#d8483c"); q(12, 2, 4, 4, "#d8483c"); q(3, 2, 1, 2, "#ffb0a0"); q(13, 2, 1, 2, "#ffb0a0"); q(5, 6, 2, 3, "#b8342e"); q(11, 6, 2, 3, "#b8342e"); q(3, 10, 3, 1, "#b8342e"); q(13, 10, 3, 1, "#b8342e"); q(7, 7, 1, 1, "#1d1220"); q(10, 7, 1, 1, "#1d1220"); });
icon("🦀", (q, B) => { B(9, 11, 5, 3, "#e8703a"); q(1, 4, 4, 4, "#e8703a"); q(13, 4, 4, 4, "#e8703a"); q(3, 8, 2, 2, "#b84a20"); q(13, 8, 2, 2, "#b84a20"); [[2, 12], [3, 14], [14, 12], [13, 14]].forEach(p => q(p[0], p[1], 2, 1, "#b84a20")); q(6, 6, 2, 3, WHITE); q(10, 6, 2, 3, WHITE); q(7, 7, 1, 2, "#1d1220"); q(10, 7, 1, 2, "#1d1220"); });
icon("👢", q => { q(5, 2, 6, 9, "#7a5a40"); q(5, 11, 10, 4, "#7a5a40"); q(5, 2, 2, 12, "#a8805c"); q(4, 15, 12, 1, "#3a2820"); q(5, 2, 6, 2, "#5a9a88"); q(12, 9, 1, 2, "#8fd8f0"); });
icon("🐋", (q, B) => { B(8, 9, 7, 5, "#5a6a8a"); q(3, 11, 9, 3, "#d8e0ec"); q(14, 4, 3, 4, "#5a6a8a"); q(14, 10, 3, 4, "#5a6a8a"); q(4, 7, 2, 2, WHITE); q(4, 8, 1, 1, "#1d1220"); q(1, 12, 4, 1, WHITE); q(2, 14, 4, 1, WHITE); q(7, 2, 4, 2, "#ffd23a"); q(7, 1, 1, 1, "#ffd23a"); q(10, 1, 1, 1, "#ffd23a"); });
// ---- Symbols ----
icon("🪙", (q, B) => { B(9, 9, 6, 6, "#ffc02a"); q(6, 5, 6, 1, "#fff2a8"); q(8, 6, 2, 7, "#b87810"); q(7, 7, 1, 5, "#ffe070"); });
const heart = (q, x, y, on) => { const k = on ? "#e8324a" : "#c89a68"; q(x + 1, y, 2, 1, k); q(x + 4, y, 2, 1, k); q(x, y + 1, 7, 2, k); q(x + 1, y + 3, 5, 1, k); q(x + 2, y + 4, 3, 1, k); q(x + 3, y + 5, 1, 1, k); if (on) q(x + 1, y + 1, 1, 1, "#ffc0c8"); };
icon(["❤", "💗", "💛"], q => { const k = "#e8324a"; q(3, 4, 5, 2, k); q(10, 4, 5, 2, k); q(2, 5, 14, 4, k); q(3, 9, 12, 2, k); q(5, 11, 8, 2, k); q(7, 13, 4, 1, k); q(8, 14, 2, 1, k); q(4, 5, 3, 2, "#ffc0c8"); q(13, 6, 2, 4, "#b01c38"); });
icon("☀", (q, B) => { B(9, 9, 4, 4, "#ffc02a"); [[8, 1, 2, 2], [8, 15, 2, 2], [1, 8, 2, 2], [15, 8, 2, 2], [3, 3, 2, 2], [13, 3, 2, 2], [3, 13, 2, 2], [13, 13, 2, 2]].forEach(r => q(...r, "#ff9a1a")); });
icon("🍂", q => { for (let y = 0; y < 11; y++) { const w = [2, 4, 8, 6, 10, 12, 10, 12, 8, 6, 2][y]; q(9 - w / 2, 2 + y, w, 1, y % 3 ? "#e8782a" : "#f09a3a"); } q(8, 4, 1, 12, "#8a3a18"); q(5, 8, 7, 1, "#8a3a18"); });
icon("❄", q => { q(8, 1, 2, 16, "#8fd0f8"); q(1, 8, 16, 2, "#8fd0f8"); for (let i = 0; i < 12; i++) { q(3 + i, 3 + i, 1, 1, "#c8ecff"); q(14 - i, 3 + i, 1, 1, "#c8ecff"); } q(8, 8, 2, 2, WHITE); });
const cloud = (ch, drop) => icon(ch, (q, B) => { B(6, 7, 4, 3, "#c0cce0"); B(11, 6, 5, 4, "#dce4f0"); drop(q); });
cloud("🌧", q => [4, 8, 12].forEach((x, i) => q(x, 12 + i % 2 * 2, 1, 3, "#4a90e8"))); cloud("🌨", q => [4, 8, 12].forEach((x, i) => q(x, 12 + i % 2 * 2, 2, 2, WHITE)));
icon("⚡", q => { q(8, 1, 5, 6, "#ffd23a"); q(5, 6, 8, 3, "#ffd23a"); q(8, 9, 4, 3, "#ffb01a"); q(7, 12, 3, 2, "#ffb01a"); q(6, 14, 2, 2, "#ffb01a"); q(8, 1, 2, 5, "#fff2a8"); });
icon("❗", q => { q(7, 1, 4, 10, "#ffc93a"); q(7, 1, 2, 9, "#fff2a8"); q(7, 13, 4, 3, "#ffc93a"); });
icon("🌸", (q, B) => { [[9, 4], [14, 8], [12, 13], [6, 13], [4, 8]].forEach(p => B(p[0], p[1], 3, 3, "#ff9ac4")); B(9, 9, 2, 2, "#ffe070"); });
icon("💧", (q, B) => { B(9, 11, 4, 4, "#4aa8f0"); q(8, 3, 2, 3, "#4aa8f0"); q(7, 5, 4, 3, "#4aa8f0"); q(7, 9, 1, 3, "#d8f4ff"); });
icon("🌳", (q, B, c) => { q(8, 11, 3, 6, WOOD); lumps(c, [[6, 8, 4], [12, 8, 4], [9, 5, 4]], ramp("#4c9a38"), 0.35); });
icon("👑", q => { q(3, 7, 12, 7, "#ffc02a"); [[3, 3], [8, 2], [13, 3]].forEach(p => { q(p[0], p[1], 2, 6, "#ffc02a"); }); q(3, 12, 12, 2, "#d08a10"); q(8, 9, 2, 2, "#e8324a"); q(4, 9, 2, 2, "#4aa8f0"); q(12, 9, 2, 2, "#4fae4c"); q(3, 3, 1, 8, "#fff2a8"); });
icon("🏆", q => { q(5, 2, 8, 7, "#ffc02a"); q(6, 9, 6, 2, "#d08a10"); q(8, 11, 2, 3, "#d08a10"); q(5, 14, 8, 2, WOOD); q(2, 3, 3, 1, "#ffc02a"); q(2, 4, 1, 3, "#ffc02a"); q(13, 3, 3, 1, "#ffc02a"); q(15, 4, 1, 3, "#ffc02a"); q(6, 3, 2, 5, "#fff2a8"); });
["🐔hen", "🐑sheep", "🐄cow", "🐶dog", "🐱cat"].forEach(s => { const k = s.slice(2); ICONS[s.slice(0, 2)] = c => { c.save(); if (k === "hen") c.translate(-8, -8); else if (k === "sheep") c.translate(-14, -7); else if (k === "cow") c.translate(-16, -2); else if (k === "dog") c.translate(-14, -5); else c.translate(-14, -5); animalArt((...r) => dotpx(c, ...r), c, k, 0, 0); c.restore(); }; });

ICONS["🔨"] = c => TOOL_ART.pick.forEach(r => dotpx(c, r[0] + 2, r[1] + 2, r[2], r[3], r[4]));
icon("🪚", q => { for (let i = 0; i < 11; i++) q(1 + i, 8 + (i >> 2), 1, 5 - (i >> 2) + i % 2, i % 2 ? "#dfe7f2" : "#b8c2d4"); q(11, 5, 5, 9, WOOD); q(13, 8, 2, 3, "#5a3226"); q(11, 5, 5, 1, "#d6a05c"); });
icon("⚓", q => { const k = "#5c6a90"; q(8, 2, 3, 3, k); q(9, 3, 1, 1, "#f6e2b4"); q(8, 5, 3, 11, k); q(5, 6, 9, 2, k); q(2, 10, 2, 3, k); q(15, 10, 2, 3, k); q(3, 13, 3, 2, k); q(13, 13, 3, 2, k); q(5, 14, 9, 2, k); q(8, 5, 1, 9, "#98a8cc"); });
icon("💌", q => { q(2, 4, 14, 11, "#fff4d8"); for (let i = 0; i < 7; i++) { q(2 + i, 4 + i, 1, 1, "#c8a878"); q(15 - i, 4 + i, 1, 1, "#c8a878"); } q(6, 7, 3, 2, "#e8324a"); q(10, 7, 3, 2, "#e8324a"); q(6, 9, 7, 1, "#e8324a"); q(7, 10, 5, 1, "#e8324a"); q(9, 11, 1, 1, "#e8324a"); q(2, 14, 14, 1, "#d8c49a"); });
icon("🎈", (q, B) => { B(9, 6, 5, 5, "#d8483c"); q(7, 1, 1, 10, "#ffc93a"); q(11, 2, 1, 9, "#ffc93a"); q(6, 12, 1, 2, "#e8dcc4"); q(12, 12, 1, 2, "#e8dcc4"); q(6, 13, 7, 4, "#b87c48"); q(6, 13, 7, 1, "#e6b478"); });
icon("🏙", q => { [[1, 7, 5, 10, "#6c7090"], [6, 2, 6, 15, "#8488a8"], [12, 5, 5, 12, "#5c6080"]].forEach(r => { q(...r); for (let y = r[1] + 2; y < 15; y += 3) for (let x = r[0] + 1; x < r[0] + r[2] - 1; x += 2) q(x, y, 1, 1, hash(x, y) < 0.6 ? "#ffe48a" : "#3a3e5c"); }); });
icon("📮", q => { q(4, 3, 10, 13, "#d8483c"); q(4, 3, 10, 1, "#f08068"); q(6, 6, 6, 1, "#3a2028"); q(6, 8, 6, 4, "#fff4d8"); q(12, 4, 2, 12, "#a83430"); });
icon("📦", q => { q(2, 5, 14, 11, "#c8965a"); q(2, 5, 14, 3, "#e0b478"); q(7, 5, 4, 11, "#f0d8a8"); q(2, 15, 14, 1, "#8f6438"); });
icon("🔒", q => { q(5, 2, 8, 2, "#8c96b0"); q(4, 3, 2, 6, "#8c96b0"); q(12, 3, 2, 6, "#8c96b0"); q(3, 8, 12, 8, "#ffc02a"); q(3, 8, 12, 1, "#fff2a8"); q(8, 10, 2, 4, "#5a3226"); });
icon("⭐", q => { q(8, 1, 2, 5, "#ffc93a"); q(2, 6, 14, 3, "#ffc93a"); q(4, 9, 10, 3, "#ffc93a"); q(3, 12, 4, 4, "#ffc93a"); q(11, 12, 4, 4, "#ffc93a"); q(7, 4, 4, 6, "#ffe48a"); });

// ================= Swapping symbols for pictures =================
function iconArt(ch) {
  if (TOOL_ART[ch]) return toolArt(ch);
  ch = ch.replace(/\ufe0f/g, "");
  if (ICONS[ch]) return psprite("ic" + ch, 18, 18, ICONS[ch], EDGE);
  // Anything we haven't drawn gets squashed down to 16 chunky pixels
  const s = sprite("gen" + ch, 48, 48, c => glyph(c, ch + "\ufe0f", 38, 24, 38)); return psprite("ic" + ch, 18, 18, c => c.drawImage(s, 1, 1), EDGE);
}
const urls = {}, urlOf = ch => urls[ch] || (urls[ch] = iconArt(ch).toDataURL());
function ico(ch) { return '<img class="ico" alt="" src="' + urlOf(ch) + '">'; }
function symbol(x, ch, a, b, size = 24) { const s = iconArt(ch); put(x, s, a - s.w / 2, b - size * 0.35 - s.h / 2); }
// Numbers get a clearer font, so 3, 8 and 9 are easy to tell apart.
// Find every picture symbol in some writing (but not inside <tags>) and use our pixel art instead
const PICTURE = /<[^>]*>|&#?\w+;|\d[\d,]*|[\ue000-\uf8ff]|\p{Extended_Pictographic}\ufe0f?/gu;
const pix = html => String(html).replace(PICTURE, m => /^\d/.test(m) ? '<i class="n">' + m + "</i>" : m[0] === "<" || m[0] === "&" || "←→▶©®™".includes(m) ? m : '<img class="em" alt="" src="' + urlOf(m) + '">');
function heartRow(id) { const n = hearts(id), k = "hearts" + n; if (!urls[k]) urls[k] = psprite(k, 74, 9, c => { for (let i = 0; i < 8; i++) heart((...r) => dotpx(c, ...r), 2 + i * 9, 1, i < n); }, EDGE).toDataURL(); return '<img class="hearts" alt="' + n + ' of 8 hearts" src="' + urls[k] + '">'; }

// ================= Chunky shapes for the world =================
// A round blob made of whole pixels
function pdot(x, cx, cy, r, col, ry = r) { x.fillStyle = col; const a = Math.max(1, Math.round(r / PX)), b = Math.max(1, Math.round(ry / PX)), i = Math.round(cx / PX), j = Math.round(cy / PX); for (let y = -b; y < b; y++) { const w = Math.round(a * Math.sqrt(1 - ((y + 0.5) / b) ** 2)); if (w) x.fillRect((i - w) * PX, (j + y) * PX, w * 2 * PX, PX); } }
function pline(x, x0, y0, x1, y1, bend, col) { x.fillStyle = col; const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / PX) + 4; for (let i = 0; i <= n; i++) { const u = i / n; x.fillRect(snap(x0 + (x1 - x0) * u), snap(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * bend), PX, PX); } }
// Light that fades in chunky steps instead of a smooth blur
function steps(g, n, f) { for (let i = 0; i < n; i++) { const v = f(1 - (i + 0.5) / n); g.addColorStop(i / n, v); g.addColorStop((i + 0.999) / n, v); } g.addColorStop(1, f(0)); return g; }
