// Honeybrook Farm: all the drawing. Everything is painted with shapes, no picture files.

const T = 48;   // size of one square of land
const LINE = "#4a2f27";

// Repeatable random numbers, so the grass looks the same each time
function seeded(n) { return () => { n = (n * 16807 + 11) % 2147483647; return n / 2147483647; }; }

const PAL = [
  { grass: "#69b340", dark: "#4a9438", light: "#97d150", blossom: ["#8a3a6c", "#b8568a", "#dc7fa8", "#f3a9c4", "#ffd3dc"], tree: ["#1c5a34", "#2c7a38", "#489c3a", "#7cc044", "#bce064"], tree2: ["#1d4a3c", "#2a6a3e", "#3f8c40", "#66ad45", "#9ccc55"], path: "#dcb477", water: "#3f8fd0" },
  { grass: "#4fa33a", dark: "#348334", light: "#82c546", tree: ["#174536", "#226038", "#33823a", "#57a53e", "#92c94c"], tree2: ["#143c38", "#1d5540", "#2b7244", "#45924a", "#74b456"], path: "#e0b878", water: "#2f86cc" },
  { grass: "#b9983c", dark: "#967331", light: "#dcc052", tree: ["#7a2c22", "#ab4322", "#d56a25", "#ee9834", "#fbc858"], tree2: ["#6a2230", "#92302f", "#ba4832", "#d96d3c", "#f09a50"], path: "#cfa068", water: "#3a7db4" },
  { grass: "#dfe9f4", dark: "#b7cbe2", light: "#ffffff", tree: ["#6f86a8", "#96aecb", "#bdd0e4", "#dfeaf5", "#ffffff"], tree2: ["#1f4650", "#2f6464", "#4a8278", "#a8cbd4", "#f4faff"], path: "#c3b3a8", water: "#6aa8d6" },
];

const PX = 3;   // every "pixel" of our pixel art is 3 units wide, so a square of land is 16 pixels

// Turn a smooth drawing into crisp pixel art: each chunky pixel takes the commonest colour underneath it
function pixelate(src, w, h) {
  const pw = Math.ceil(w / PX), ph = Math.ceil(h / PX), out = document.createElement("canvas"); out.width = pw; out.height = ph;
  const D = src.getContext("2d").getImageData(0, 0, pw * PX, ph * PX).data, o = out.getContext("2d"), I = o.createImageData(pw, ph), row = pw * PX * 4;
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    let best = 0, top = 0; const seen = {};
    for (let j = 0; j < PX; j++) for (let i = 0; i < PX; i++) {
      const p = (y * PX + j) * row + (x * PX + i) * 4, al = D[p + 3] < 70 ? 0 : D[p + 3] < 190 ? 1 : 2;
      const k = al === 0 ? 0 : al * 32768 + ((D[p] >> 3) << 10) + ((D[p + 1] >> 3) << 5) + (D[p + 2] >> 3), n = seen[k] = (seen[k] || 0) + 1;
      if (n > top || (n === top && k > best)) { top = n; best = k; }
    }
    const q = (y * pw + x) * 4; if (!best) continue;
    const up = v => (v << 3) + (v >> 2); I.data[q] = up((best >> 10) & 31); I.data[q + 1] = up((best >> 5) & 31); I.data[q + 2] = up(best & 31); I.data[q + 3] = best >= 65536 ? 255 : 120;
  }
  o.putImageData(I, 0, 0);
  return out;
}
const cache = {};
function sprite(key, w, h, draw) {
  if (!cache[key]) { const c = document.createElement("canvas"); c.width = w + 3; c.height = h + 3; draw(c.getContext("2d", { willReadFrequently: true })); const p = pixelate(c, w, h); p.w = p.width * PX; p.h = p.height * PX; cache[key] = p; }
  return cache[key];
}
const snap = v => Math.round(v / PX) * PX;
function put(x, s, a, b) { x.drawImage(s, snap(a), snap(b), s.w, s.h); }
// Pixel versions of little picture symbols. There's no picture symbol for a hoe, so we draw one.
// The tools are drawn by hand from little blocks: [x, y, width, height, colour] on a 14 by 14 grid
const STICK = [[2, 11, 2, 2, "#8a5230"], [3, 10, 2, 2, "#a5683c"], [4, 9, 2, 2, "#a5683c"], [5, 8, 2, 2, "#c08850"], [6, 7, 2, 2, "#a5683c"], [7, 6, 2, 2, "#c08850"], [8, 5, 2, 2, "#a5683c"], [9, 4, 2, 2, "#c08850"]];
const TOOL_ART = {
  hoe: [...STICK, [8, 1, 3, 3, "#b8c2d4"], [10, 2, 3, 3, "#dfe7f2"], [11, 5, 2, 3, "#b8c2d4"], [11, 8, 1, 1, "#7f8aa4"]],
  axe: [...STICK, [6, 2, 4, 3, "#dfe7f2"], [5, 3, 2, 4, "#ffffff"], [7, 5, 2, 2, "#b8c2d4"], [9, 2, 3, 3, "#c8483c"], [10, 4, 2, 2, "#8f2c30"]],
  pick: [...STICK, [6, 1, 3, 3, "#8c96b0"], [8, 2, 3, 3, "#aab4c8"], [10, 4, 3, 3, "#8c96b0"], [7, 1, 2, 1, "#dfe7f2"], [9, 2, 2, 1, "#dfe7f2"], [11, 7, 2, 1, "#66708c"]],
  can: [[4, 5, 7, 7, "#5a9ad0"], [4, 5, 7, 1, "#a8d8f4"], [9, 6, 2, 6, "#3a6ea8"], [5, 2, 5, 1, "#3a6ea8"], [4, 3, 1, 2, "#3a6ea8"], [10, 3, 1, 2, "#3a6ea8"], [2, 7, 2, 2, "#5a9ad0"], [1, 5, 2, 2, "#5a9ad0"], [0, 3, 3, 2, "#a8d8f4"]],
  rod: [[2, 11, 2, 2, "#6a3f28"], [3, 10, 2, 2, "#8a5230"], [4, 9, 1, 1, "#d8dce8"], [5, 8, 1, 1, "#c08850"], [6, 7, 1, 1, "#c08850"], [7, 6, 1, 1, "#c08850"], [8, 5, 1, 1, "#c08850"], [9, 4, 1, 1, "#d8a868"], [10, 3, 1, 1, "#d8a868"], [11, 2, 1, 1, "#d8a868"], [11, 3, 1, 6, "#ffffff"], [10, 9, 3, 2, "#e84a3a"], [10, 11, 3, 1, "#ffffff"]],
};
const toolArt = ch => psprite("tool" + ch, 16, 16, c => TOOL_ART[ch].forEach(q => dotpx(c, q[0] + 1, q[1] + 1, q[2], q[3], q[4])), "#2e1a2c");
function glyph(c, ch, size, a, b) { c.font = size + "px sans-serif"; c.textAlign = "center"; c.fillText(ch, a, b); }
function dot(x, cx, cy, r, c, ry) { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, r, ry || r, 0, 0, 7); x.fill(); }
function box(x, a, b, w, h, c, r) { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r || 0); x.fill(); }
function line(x, pts, c, w) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = "round"; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); }
function shadow(x, cx, cy, r) { dot(x, cx, cy, r, "rgba(50,30,60,.2)", r * 0.38); }

// ================= Pixel by pixel drawing =================
const rgb = {};
const parse = c => rgb[c] || (rgb[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// Smooth random hills between 0 and 1
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; }
// Darker colours lean purple and lighter ones lean yellow, which makes pixel art look warm
const shades = {};
function shade(c, k) {
  k = Math.max(-0.9, Math.min(0.9, Math.round(k * 20) / 20)); const id = c + k; if (shades[id]) return shades[id];
  const a = parse(c), b = k < 0 ? [38, 20, 66] : [255, 244, 190], m = Math.abs(k);
  return shades[id] = "#" + a.map((v, i) => Math.round(v + (b[i] - v) * m).toString(16).padStart(2, "0")).join("");
}
const dotpx = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
// A sprite made of real pixels. The outline is a dark version of whatever colour it touches, so it looks soft
function psprite(key, w, h, draw, edge, ground) {
  if (cache[key]) return cache[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true });
  draw(x);
  if (edge) {
    const I = x.getImageData(0, 0, w, h), D = I.data, C = D.slice(), on = new Uint8Array(w * h), e = parse(edge); for (let i = 0; i < w * h; i++) on[i] = D[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const p = y * w + i; if (!on[p] && ((i && on[p - 1]) || (i < w - 1 && on[p + 1]) || (y && on[p - w]) || (y < h - 1 && on[p + w]))) { const n = y < h - 1 && on[p + w] ? p + w : i && on[p - 1] ? p - 1 : i < w - 1 && on[p + 1] ? p + 1 : p - w, m = n === p - w ? 0.8 : n === p + w ? 0.55 : 0.65; for (let q = 0; q < 3; q++) D[p * 4 + q] = Math.round(C[n * 4 + q] * (1 - m) + e[q] * m); D[p * 4 + 3] = 255; } }
    x.putImageData(I, 0, 0);
  }
  if (ground) { x.globalCompositeOperation = "destination-over"; const [cx, cy, r] = ground; for (let j = -Math.round(r * 0.36); j <= r * 0.36; j++) { const q = Math.round(r * Math.sqrt(1 - (j / (r * 0.4)) ** 2)); dotpx(x, cx - q, cy + j, q * 2, 1, "rgba(28,14,58,.3)"); } x.globalCompositeOperation = "source-over"; }
  c.w = w * PX; c.h = h * PX;
  return cache[key] = c;
}
// Round leafy or stony lumps, lit from the top left. Later lumps sit in front.
function lumps(c, list, ramp, rough = 0.5, cell = 4) {
  const x0 = Math.floor(Math.min(...list.map(l => l[0] - l[2]))), x1 = Math.ceil(Math.max(...list.map(l => l[0] + l[2]))), y0 = Math.floor(Math.min(...list.map(l => l[1] - l[2]))), y1 = Math.ceil(Math.max(...list.map(l => l[1] + l[2])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let l = null; const wob = (hash(x >> 1, y >> 1) - 0.5) * rough * 2.4;
    for (const q of list) if (Math.hypot(x - q[0], (y - q[1]) * (q[3] || 1)) < q[2] + wob) l = q;
    if (!l) continue;
    const nx = (x - l[0]) / l[2], ny = (y - l[1]) * (l[3] || 1) / l[2], leafy = rough >= 0.3, yy = leafy ? y + (hash(x >> 1, 3) < 0.5 ? 1 : 0) : y, row = Math.floor(yy / (cell - 1)), leaf = hash(Math.floor((x + (leafy ? Math.floor(hash(row, 5) * cell) : row % 2 * 2)) / cell) + 50, row + 90);
    let v = 0.5 - ny * 0.38 - nx * 0.2 + (leaf - 0.5) * rough; if (yy % (cell - 1) === cell - 2) v -= rough * 0.16; if (Math.hypot(nx, ny) > 0.84 && ny > -0.1) v -= 0.17;
    dotpx(c, x, y, 1, 1, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]);
  }
}
const bark = (c, x, y, w, h, col = "#8a5636") => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dotpx(c, x + i, y + j, 1, 1, shade(col, (0.35 - i / w) * 0.7 - (hash(i + 3, j >> 2) < 0.28 ? 0.25 : 0))); };

// ================= The land =================
// Painted one pixel at a time. "field" is 1 deep inside a path or lake and 0 far away, so edges come out rounded.
function paintLand(map, right, H, season, Z, left) {
  const W = right - left;
  const w = W * 16, h = H * 16, X0 = Z.x * 16, Y0 = Z.y * 16, X1 = X0 + Z.w * 16, Y1 = Y0 + Z.h * 16, c = document.createElement("canvas"); c.width = Z.w * 16; c.height = Z.h * 16;
  const x = c.getContext("2d"), I = x.createImageData(c.width, c.height), D = I.data, P = PAL[season], R = seeded(77), town = Z.x === 68 && Z.y === 0;
  const mask = kinds => { const m = new Float32Array((W + 2) * (H + 2)); for (let j = 0; j < H + 2; j++) for (let i = 0; i < W + 2; i++) m[j * (W + 2) + i] = kinds.includes(map[Math.max(0, Math.min(H - 1, j - 1))][left + Math.max(0, Math.min(W - 1, i - 1))]) ? 1 : 0; return m; };
  const field = (m, px, py) => { const a = px / 16 + 0.5 - left, b = py / 16 + 0.5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * (W + 2) + i; return (m[k] * (1 - u) + m[k + 1] * u) * (1 - v) + (m[k + W + 2] * (1 - u) + m[k + W + 3] * u) * v; };
  const MP = mask("pk"), MK = mask("k"), MW = mask("wd"), MS = mask("s"), sea = Y0 >= 76 * 16, sandy = X0 < 0 ? "#e6bc74" : "#f0d894";
  const set = (p, col) => { const q = parse(col); D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = 255; };
  const bankTop = season === 3 ? "#f4f8ff" : shade(P.grass, 0.25), dirt = season === 3 ? "#8d86a0" : "#9a6a42";
  for (let y = Y0; y < Y1; y++) for (let i = X0; i < X1; i++) {
    const p = ((y - Y0) * c.width + i - X0) * 4, W0 = field(MW, i, y), K0 = field(MK, i, y), P0 = field(MP, i, y), S0 = sea ? field(MS, i, y) : 0, wob = W0 || K0 || P0 || S0 ? (noise(i / 5, y / 5) - 0.5) * 0.2 : 0, wet = W0 + wob * 0.6;
    if (sea && wet > 0.5) { const rip = noise(i / 10, y / 2.6); set(p, wet < 0.57 ? "#f4fbff" : shade(X0 < 0 ? "#3f9ac0" : "#2f8fd0", (wet < 0.75 ? 0.42 : wet < 0.97 ? 0.22 : 0) + (rip > 0.8 ? 0.2 : rip < 0.18 ? -0.08 : 0))); continue; }
    if (wet > 0.5) {
      // A muddy bank along the top edge, then foam, then deeper and deeper water
      const up = n => field(MW, i, Math.max(0, y - n)) + wob * 0.6 < 0.5;
      if (up(1)) set(p, shade(dirt, 0.2)); else if (up(6)) set(p, shade(dirt, hash(i >> 1, y >> 1) < 0.3 ? -0.35 : i % 5 === 0 ? -0.25 : -0.1)); else if (up(7)) set(p, "#e4f6ff"); else if (up(9)) set(p, shade(P.water, -0.3));
      else { const deep = wet > 0.94 ? -0.12 : wet < 0.62 ? 0.28 : 0.06, rip = noise(i / 9, y / 2.4); set(p, wet < 0.545 ? "#d8f0fc" : shade(P.water, deep + (rip > 0.8 ? 0.18 : rip < 0.2 ? -0.08 : 0))); }
      continue;
    }
    const pave = K0 + (town ? 0 : wob * 0.3), path = P0 + wob;
    if (pave > 0.5) {
      const row = Math.floor(y / 7), off = row % 2 * 5 + Math.floor(hash(row, 7) * 4), col = Math.floor((i + off) / 10), fx = (i + off) % 10, fy = y % 7;
      if (fx === 0 || fy === 0 || pave < 0.54) set(p, season === 3 ? "#a9a4b8" : "#8f7d74"); else set(p, shade("#c8b49c", (hash(col, row) - 0.5) * 0.16 + (fy === 1 || fx === 1 ? 0.22 : fy === 6 ? -0.16 : 0) + (hash(i, y) < 0.015 ? -0.12 : 0)));
      continue;
    }
    if (path > 0.5) {
      const n = noise(i / 7 + 40, y / 5); set(p, shade(P.path, path < 0.56 ? -0.27 : path < 0.62 ? -0.1 : n > 0.72 ? 0.2 : n < 0.27 ? -0.1 : hash(i, y) < 0.025 ? -0.25 : 0.04));
      continue;
    }
    if (S0 + wob > 0.5 || (W0 > 0.08 && S0 > 0.08)) { const n = noise(i / 16, y / 5) * 0.7 + noise(i / 5, y / 3) * 0.3; set(p, shade(sandy, wet > 0.22 ? -0.2 : n > 0.66 ? 0.22 : n < 0.3 ? -0.09 : hash(i, y) < 0.02 ? -0.2 : 0.05)); continue; }
    // Grass: big soft patches, with a sprinkle of darker and lighter pixels where they meet
    const n = noise(i / 34, y / 26) * 0.65 + noise(i / 9 + 9, y / 7) * 0.35 + (hash(i, y) - 0.5) * 0.09;
    let col = n > 0.62 ? shade(P.grass, 0.13) : n < 0.38 ? shade(P.grass, -0.1) : P.grass; if (path > 0.4 || wet > 0.4) col = shade(P.dark, wet > 0.4 ? 0 : 0.05); if (wet > 0.46) col = bankTop;
    // Your farm has patches of bare earth
    if (i < 35 * 16 && y > 9 * 16 && y < 54 * 16) { const e = noise(i / 40 + 3, y / 30 + 9) * 0.75 + noise(i / 8, y / 7 + 5) * 0.25 + (hash(i, y) - 0.5) * 0.06; if (e > 0.58) col = shade(P.path, e < 0.6 ? -0.25 : (noise(i / 6, y / 5) > 0.7 ? 0.14 : -0.06) + (hash(i, y) < 0.03 ? -0.25 : 0)); }
    set(p, col);
  }
  x.putImageData(I, 0, 0); x.translate(-X0, -Y0);
  const free = (a, b) => { const i = a >> 4, j = b >> 4; return map[j] && map[j][i] === "g" && map[Math.min(H - 1, (b + 4) >> 4)][i] === "g"; };
  // Thousands of little tufts of grass
  for (let n = 0; n < Z.w * Z.h * (town ? 0.7 : 2.1); n++) {
    const a = X0 + Math.floor(R() * (X1 - X0)), b = Y0 + Math.floor(R() * (Y1 - Y0)); if (!free(a, b) || !free(a - 3, b) || !free(a + 3, b)) continue; const q = R();
    if (q < 0.62) { dotpx(x, a - 2, b - 2, 1, 2, P.dark); dotpx(x, a, b - 3, 1, 3, P.dark); dotpx(x, a + 2, b - 2, 1, 2, P.dark); dotpx(x, a - 1, b, 3, 1, P.dark); dotpx(x, a - 2, b - 3, 1, 1, P.light); dotpx(x, a, b - 4, 1, 1, P.light); }
    else if (q < 0.86) { dotpx(x, a, b, 1, 2, P.light); dotpx(x, a + 2, b - 1, 1, 2, P.light); }
    else if (season < 2) { const f = ["#fff6e0", "#ffd84a", "#f58ab0", "#a99bf5"][n % 4]; dotpx(x, a, b, 1, 3, P.dark); dotpx(x, a - 1, b - 2, 3, 1, f); dotpx(x, a, b - 3, 1, 3, f); dotpx(x, a, b - 2, 1, 1, "#e08a20"); }
    else if (season === 2) { dotpx(x, a, b, 2, 1, P.tree[n % 4 + 1]); dotpx(x, a + 1, b + 1, 2, 1, P.tree[n % 3 + 1]); }
    else if (q < 0.9) { dotpx(x, a, b, 3, 1, "#a7bcd8"); dotpx(x, a + 1, b - 1, 2, 1, "#ffffff"); }
  }
  // Pebbles on the paths
  for (let n = 0; n < Z.w * Z.h * 0.6; n++) { const a = X0 + Math.floor(R() * (X1 - X0)), b = Y0 + Math.floor(R() * (Y1 - Y0)); if (map[b >> 4][a >> 4] !== "p") continue; dotpx(x, a, b, 2, 2, shade(P.path, -0.3)); dotpx(x, a, b, 2, 1, shade(P.path, 0.45)); }
  // Wooden bridges and the pier
  for (let j = 0; j < H; j++) for (let i = left; i < right; i++) if (map[j][i] === "d") {
    const near = "dpk", tall = !near.includes(map[j][i - 1]) || !near.includes(map[j][i + 1]) ? !near.includes(map[j][i - 1]) && map[j][i + 1] === "d" || !near.includes(map[j][i + 1]) && map[j][i - 1] === "d" : false, a = i * 16, b = j * 16;
    for (let k = 0; k < 4; k++) { const t = shade("#b98248", (hash(tall ? j * 4 + k : i * 4 + k, 5) - 0.5) * 0.3); if (tall) { dotpx(x, a, b + k * 4, 16, 4, t); dotpx(x, a, b + k * 4, 16, 1, shade(t, 0.25)); dotpx(x, a, b + k * 4 + 3, 16, 1, "#6a4028"); } else { dotpx(x, a + k * 4, b, 4, 16, t); dotpx(x, a + k * 4, b, 1, 16, shade(t, 0.25)); dotpx(x, a + k * 4 + 3, b, 1, 16, "#6a4028"); } }
    const rail = (rx, ry, rw, rh) => { dotpx(x, rx - 1, ry - 1, rw + 2, rh + 2, "#4a2a20"); dotpx(x, rx, ry, rw, rh, "#d6a05c"); };
    if (map[j - 1] && map[j - 1][i] === "w") rail(a, b, 16, 2); if (map[j + 1] && map[j + 1][i] === "w") { rail(a, b + 13, 16, 2); dotpx(x, a, b + 16, 16, 3, "rgba(20,20,70,.4)"); } if (map[j][i - 1] === "w") rail(a, b, 2, 16); if (map[j][i + 1] === "w") rail(a + 13, b, 2, 16);
  }
  // The rocky cliff along the top, with grass hanging over it
  const rock = season === 3 ? "#8b8fb0" : "#8d6a6c", lip = season === 3 ? "#f2f7ff" : P.grass;
  if (Y0 === 0) for (let i = X0; i < X1; i++) {
    const wall = 45 + Math.round(noise(i / 6, 3) * 5), hang = 9 + Math.round(noise(i / 4, 8) * 7), water = map[3][i >> 4] === "w";
    for (let y = 0; y < wall + 5; y++) {
      if (y >= wall) { dotpx(x, i, y, 1, 1, "rgba(30,16,60,.28)"); continue; }
      if (water) { const s = noise(i / 1.6, y / 22 + 4); dotpx(x, i, y, 1, 1, y < 4 ? "#d8f0fc" : shade(P.water, s > 0.68 ? 0.6 : s > 0.45 ? 0.25 : -0.05)); continue; }
      if (y < hang) { dotpx(x, i, y, 1, 1, y > hang - 3 ? P.dark : hash(i, y) < 0.08 ? P.light : lip); continue; }
      const cx = i / 13 + noise(i / 30, y / 16) * 1.3, col = Math.floor(cx), f = cx - col, ry = (y + hash(col, 1) * 14) / 13, r = Math.floor(ry), v = ry - r;
      dotpx(x, i, y, 1, 1, shade(rock, f < 0.09 || v < 0.09 ? -0.55 : (0.42 - f) * 0.55 + (0.4 - v) * 0.35 + (hash(col, r) - 0.5) * 0.2 - y / wall * 0.18));
    }
  }
  return c;
}
function chunky(c) { const o = document.createElement("canvas"); o.width = c.width / PX; o.height = c.height / PX; const x = o.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; }
function caveLand(W, H, floor, kind) {
  // Every five floors the cave changes colour
  const w = W * 16, h = H * 16, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), n5 = kind === "ruins" ? 4 : kind === "fire" ? 5 : kind === "temple" ? 6 : Math.floor((floor - 1) / 5) % 4;
  const ground = ["#7a6680", "#5f7a92", "#8a5f6e", "#5f8474", "#c89c60", "#6a4448", "#7c948c"][n5], wall = ["#5c4668", "#3f587a", "#743f50", "#3f6858", "#a87440", "#4a2830", "#466a62"][n5], glow = ["#d59bff", "#8fe4ff", "#ffb08a", "#a4ffb4", "#ffe07a", "#ff8a3a", "#8affd8"][n5];
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const wob = noise(i / 6 + floor, y / 6) * 5, edge = Math.min(i, w - 1 - i, h - 1 - y) - 9 - wob, topWall = y < 17 + wob;
    if (edge < 0 || y < 5) { dotpx(x, i, y, 1, 1, edge > -2 ? shade(wall, -0.35) : shade(wall, -0.75 + noise(i / 9, y / 9) * 0.1)); continue; }
    if (topWall) { const cx = i / 12 + noise(i / 20, y / 9), f = cx % 1, v = (y / 9 + hash(Math.floor(cx), 2)) % 1; dotpx(x, i, y, 1, 1, shade(wall, f < 0.1 || v < 0.12 ? -0.55 : (0.45 - f) * 0.5 + (0.45 - v) * 0.4)); continue; }
    const n = noise(i / 13 + floor * 3, y / 10), crack = Math.abs(noise(i / 17 + 5, y / 17 + floor) - 0.5) < 0.012; dotpx(x, i, y, 1, 1, shade(ground, y < 23 + wob || edge < 3 ? -0.4 : crack ? -0.35 : (n > 0.66 ? 0.12 : n < 0.34 ? -0.13 : 0) + (hash(i, y) < 0.03 ? 0.2 : 0)));
  }
  const R = seeded(floor * 91 + 3);
  for (let k = 0; k < 9; k++) { const i = Math.floor(20 + R() * (w - 40)), y = 21; if (Math.abs(i - w / 2) < 20) continue; [[-4, 6], [0, 11], [4, 7]].forEach(([o, t]) => { for (let q = 0; q < t; q++) { const half = q > t - 3 ? 0 : 1; dotpx(x, i + o - half, y - q, half * 2 + 1, 1, shade(glow, -0.15)); dotpx(x, i + o - half, y - q, 1, 1, shade(glow, 0.5)); } }); }
  return c;
}

// ================= Trees, rocks and plants =================
function treeArt(kind, season) {
  const P = PAL[season], L = kind === 2 ? P.blossom : kind ? P.tree2 : P.tree;
  return psprite("tree" + kind + season, 48, 66, c => {
    bark(c, 21, 44, 6, 17); [[19, 59, 2], [27, 59, 2], [18, 61, 2], [28, 61, 2]].forEach(r => dotpx(c, r[0], r[1], r[2], 2, "#5f3a2c")); dotpx(c, 21, 44, 6, 5, "#4a2c28");
    if (kind === 1 && season !== 2) {
      // A fir tree: four skirts of needles, each one jagged along the bottom
      [[30, 22, 21], [21, 20, 17], [12, 17, 13], [2, 15, 9]].forEach(([top, tall, wide], n) => {
        for (let y = 0; y < tall; y++) { const half = Math.round(1 + (y / tall) ** 0.85 * wide); for (let i = -half; i <= half; i++) {
          const drop = (i + 40) % 5 < 2 ? 0 : 2; if (y > tall - 1 - drop - Math.abs(i) * 0.14) continue;
          let v = 0.66 - (i / wide) * 0.26 - (y / tall) * 0.42 + (hash((i + 60) >> 1, (y + top) >> 1) - 0.5) * 0.36; if (season === 3 && y < tall * 0.48) v += 0.36; else if (season === 3) v = Math.min(v, 0.55);
          dotpx(c, 24 + i, top + y, 1, 1, L[Math.max(0, Math.min(4, Math.floor(v * 5)))]);
        } }
      });
    } else lumps(c, [[24, 14, 12], [13, 22, 11], [35, 22, 11], [24, 24, 13], [11, 33, 9], [37, 33, 9], [18, 37, 10], [30, 37, 10], [24, 32, 10]], L, 0.42);
  }, shade(L[0], -0.45), [24, 61, 17]);
}
const bushArt = season => psprite("bush" + season, 26, 22, c => { lumps(c, [[8, 13, 6], [18, 13, 6], [13, 9, 7], [13, 14, 6]], PAL[season].tree2, 0.45); if (season < 3) for (let i = 0; i < 7; i++) dotpx(c, 5 + i * 5 % 16, 7 + i * 7 % 10, 2, 2, ["#ff8fb0", "#fff0a0", "#e84a4a"][season]); }, shade(PAL[season].tree2[0], -0.45), [13, 19, 11]);
function objArt(k, o, season) {
  if (k === "lava") return lavaArt();
  const adv = advObjArt(k, o); if (adv) return adv; const odd = extraArt(k, o); if (odd) return odd;
  if (DECOR[k]) return smallArt(k, season);
  const P = PAL[season];
  if (k === "weed") return psprite("weed" + season, 18, 18, c => { [[4, 7], [6, 4], [8, 6], [10, 2], [12, 5], [14, 8]].forEach(([i, y], n) => { for (let j = y; j < 16; j++) dotpx(c, i + (j < y + 3 ? (n % 2 ? 1 : -1) : 0), j, 2, 1, j < y + 3 ? P.light : n % 2 ? P.tree2[2] : P.tree2[1]); }); }, shade(P.tree2[0], -0.3), [9, 15, 7]);
  if (k === "rock") return psprite("rock" + (o.ore || "") + season, 20, 18, c => {
    lumps(c, [[7, 10, 6], [13, 10, 6], [10, 7, 6]], ["#4a4666", "#666286", "#8683a3", "#aaa8bf", "#d6d5e0"], 0.22, 5); dotpx(c, 9, 8, 1, 4, "#5a5678"); dotpx(c, 10, 11, 3, 1, "#5a5678"); if (season === 3 && !o.ore) { dotpx(c, 5, 3, 9, 2, "#ffffff"); dotpx(c, 4, 5, 6, 1, "#e4eefa"); }
    const q = { copper: "#e8782a", silver: "#e6f0fa", star: "#ffd63a", ruby: "#ee3558", sapphire: "#3a8cf0", crystal: "#e07cf5", sunstone: "#ffb02a", emberstone: "#ff5a2a" }[o.ore]; if (q) [[4, 8], [11, 5], [13, 11], [8, 12]].forEach(([i, y]) => { dotpx(c, i - 1, y - 1, 5, 5, "#38304e"); dotpx(c, i, y, 3, 3, q); dotpx(c, i, y, 2, 1, shade(q, 0.7)); dotpx(c, i + 2, y + 2, 1, 1, shade(q, -0.4)); });
  }, "#2c2444", [10, 15, 9]);
  if (k === "log") return psprite("log" + season, 20, 16, c => { for (let i = 2; i < 15; i++) for (let y = 6; y < 13; y++) dotpx(c, i, y, 1, 1, shade("#8a5434", (8 - y) * 0.09 - (hash(i >> 2, y) < 0.3 ? 0.2 : 0))); for (let y = 0; y < 7; y++) for (let i = 0; i < 4; i++) dotpx(c, 14 + i, 6 + y, 1, 1, "#e0b478"); dotpx(c, 15, 8, 2, 3, "#a5744a"); dotpx(c, 5, 3, 2, 4, "#8a5434"); dotpx(c, 4, 2, 2, 2, P.tree2[3]); if (season === 3) dotpx(c, 3, 5, 10, 2, "#ffffff"); }, EDGE, [10, 13, 8]);
  if (k === "stump") return psprite("stump" + season, 26, 24, c => { for (let y = 8; y < 21; y++) { const h = 8 + (y > 16 ? y - 16 : 0); for (let i = -h; i < h; i++) dotpx(c, 13 + i, y, 1, 1, shade("#8a5434", -i / h * 0.25 - (hash(i + 20 >> 1, 3) < 0.35 ? 0.22 : 0))); } for (let j = -4; j <= 4; j++) for (let i = -8; i < 8; i++) { const d = Math.hypot((i + 0.5) / 8, j / 4.4); if (d <= 1) dotpx(c, 13 + i, 8 + j, 1, 1, d > 0.86 ? "#a5744a" : Math.floor(d * 7) % 2 ? "#c89458" : "#e6c088"); } lumps(c, [[5, 18, 3], [19, 19, 2.5]], P.tree2, 0.4); if (season === 3) dotpx(c, 7, 5, 11, 3, "#ffffff"); }, EDGE, [13, 21, 12]);
  if (k === "boulder") return psprite("boulder" + season, 28, 28, c => { lumps(c, [[9, 17, 8], [19, 17, 8], [14, 11, 9]], ["#4a4666", "#666286", "#8683a3", "#aaa8bf", "#d6d5e0"], 0.2, 6); [[13, 9], [14, 11], [13, 13], [15, 15], [16, 17]].forEach(p => dotpx(c, p[0], p[1], 1, 2, "#4a4666")); lumps(c, [[6, 21, 3], [9, 22, 2.4]], P.tree2, 0.4); if (season === 3) dotpx(c, 8, 4, 11, 3, "#ffffff"); }, "#2c2444", [14, 24, 13]);
  if (k === "sapling") return psprite("sap" + season, 18, 22, c => { bark(c, 8, 11, 2, 9); lumps(c, [[5, 10, 3.4], [12, 9, 3.4], [9, 5, 3.6]], P.tree2, 0.4); }, EDGE, [9, 20, 5]);
  if (k === "hive") return psprite("hive", 20, 26, c => { [[4, 21], [14, 21]].forEach(p => bark(c, p[0], p[1], 2, 4)); dotpx(c, 2, 19, 16, 2, "#a5683c"); dotpx(c, 2, 19, 16, 1, "#d6a05c"); for (let y = 2; y < 19; y++) { const half = Math.round(8 * Math.sqrt(1 - ((18 - y) / 18) ** 2.2)); for (let i = -half; i < half; i++) dotpx(c, 10 + i, y, 1, 1, shade("#e0a03c", (y % 4 === 3 ? -0.32 : y % 4 === 0 ? 0.25 : 0) - i / 8 * 0.22 + ((i + y) % 3 === 0 ? 0.08 : 0))); } dotpx(c, 8, 13, 4, 4, "#3a2028"); dotpx(c, 9, 12, 2, 1, "#3a2028"); }, EDGE, [10, 24, 9]);
  if (k === "sprinkler") return psprite("spr", 18, 16, c => { const q = (...r) => dotpx(c, ...r); q(8, 6, 3, 7, "#8c96b0"); q(8, 6, 1, 7, "#dfe7f2"); q(5, 12, 9, 2, "#66708c"); q(2, 4, 15, 2, "#5a9ad0"); q(2, 4, 15, 1, "#a8d8f4"); q(1, 3, 2, 2, "#ffd23a"); q(16, 3, 2, 2, "#ffd23a"); q(8, 2, 3, 2, "#e84a3a"); }, EDGE, [9, 13, 6]);
  if (k === "lantern") return psprite("lan", 16, 26, c => { const q = (...r) => dotpx(c, ...r); bark(c, 7, 12, 2, 12); q(4, 3, 8, 9, "#6c4a3a"); q(5, 4, 6, 7, "#ffd35a"); q(6, 5, 3, 4, "#fff6c8"); q(3, 2, 10, 2, "#c8483c"); q(5, 1, 6, 1, "#ee8468"); }, EDGE, [8, 24, 5]);
  if (k === "fence") return psprite("fence" + season, 18, 20, c => { const q = (...r) => dotpx(c, ...r); [8, 13].forEach(y => { q(0, y, 18, 3, "#c08850"); q(0, y, 18, 1, "#e6b478"); q(0, y + 2, 18, 1, "#8a5434"); }); [3, 12].forEach(x => { q(x, 4, 3, 14, "#b07844"); q(x, 4, 1, 14, "#e6b478"); q(x + 2, 5, 1, 13, "#7a4a30"); q(x, 3, 3, 1, season === 3 ? "#ffffff" : "#e6b478"); }); }, EDGE, [9, 17, 8]);
  if (k === "gnome") return psprite("gnome", 16, 24, c => { const q = (...r) => dotpx(c, ...r); q(4, 14, 8, 7, "#3a76b8"); q(4, 14, 2, 7, "#6aa4dc"); q(4, 17, 8, 1, "#3a2028"); q(7, 17, 2, 1, "#ffc93a"); q(4, 21, 3, 1, "#5a3226"); q(9, 21, 3, 1, "#5a3226"); q(4, 9, 8, 4, "#f0c090"); q(5, 10, 1, 1, "#2a1626"); q(10, 10, 1, 1, "#2a1626"); q(7, 11, 2, 1, "#e07a60"); q(4, 12, 8, 4, "#ffffff"); q(6, 16, 4, 2, "#e4dcea"); [[3, 8, 10], [4, 6, 8], [5, 4, 6], [6, 2, 4], [8, 0, 2]].forEach(r => { q(r[0], r[1], r[2], 2, "#c8342c"); q(r[0], r[1], 2, 2, "#ee6a50"); }); }, EDGE, [8, 21, 6]);
  if (k === "forage" && ITEMS[o.id].icon >= "\ue000" && ITEMS[o.id].icon < "\uf000") return iconArt(ITEMS[o.id].icon);
  if (k === "forage") return sprite("for" + o.id, 48, 48, x => { shadow(x, 24, 40, 12); x.font = "28px sans-serif"; x.textAlign = "center"; x.fillText(ITEMS[o.id].icon, 24, 36); });
  const rungs = (c, x, y, h) => { [x, x + 8].forEach(i => { dotpx(c, i, y, 2, h, "#c08850"); dotpx(c, i, y, 1, h, "#f0c888"); }); for (let j = y + 2; j < y + h - 1; j += 4) { dotpx(c, x + 1, j, 8, 2, "#a5683c"); dotpx(c, x + 1, j, 8, 1, "#e6b478"); } };
  if (k === "ladder") return psprite("ladder", 18, 18, c => { for (let y = 0; y < 14; y++) { const h = Math.round(8 * Math.sqrt(1 - ((y - 6.5) / 7.5) ** 2)); dotpx(c, 9 - h, 2 + y, h * 2, 1, "#0e0818"); } rungs(c, 4, 3, 13); }, "#6c6888");
  if (k === "exit") return psprite("exit", 18, 24, c => { dotpx(c, 2, 1, 14, 21, "#ffe9a8"); dotpx(c, 4, 1, 10, 21, "#fff8dc"); rungs(c, 4, 1, 21); }, EDGE);
}
function drawSoil(x, px, py, wet, near) { put(x, sprite("soil" + !!wet + near.map(n => n ? 1 : 0), T, T, c => soilArt(c, 0, 0, wet, near)), px, py); }
function soilArt(x, px, py, wet, near) {
  // near tells us which neighbours are soil, so squares join up
  const base = wet ? "#6a4030" : "#a06a40";
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const l = near[0] ? 9 : i, r = near[1] ? 9 : 15 - i, u = near[2] ? 9 : j, d = near[3] ? 9 : 15 - j, side = Math.min(l, r, u, d); if (Math.min(l, r) + Math.min(u, d) < 3) continue;
    const f = j % 5; dotpx(x, i * 3, j * 3, 3, 3, side === 0 ? shade(base, -0.45) : shade(base, (f === 0 ? 0.2 : f === 3 ? -0.2 : f === 4 ? -0.3 : 0) + (hash(i + (wet ? 9 : 0), j) - 0.5) * 0.18));
  }
}
// How a plant looks at each step from seed (0) to ready to pick (1)
const EDGE = "#2e1a2c";
const ramp = col => [-0.45, -0.22, 0, 0.22, 0.5].map(k => shade(col, k));
function cropArt(id, g) {
  const step = g >= 1 ? 4 : Math.min(3, Math.floor(g * 4)), C = CROPS[id], ripe = step === 4, cold = C.s === 3, GR = cold ? "#4f9a86" : "#4c9a38", V = ramp(GR);
  return psprite("crop" + id + step, 18, 32, c => {
    const q = (...r) => dotpx(c, ...r), b = 28;
    // A curved leaf: start, direction, length and how high it arches
    const leaf = (x, y, d, n, up) => { for (let i = 0; i < n; i++) { const h = Math.round(Math.sin((i + 1) / (n + 1) * Math.PI * 0.8) * up), w = i > 0 && i < n - 1 ? 2 : 1; q(x + d * i, y - h, 1, w, i % 3 === 1 ? V[3] : V[2]); q(x + d * i, y - h + w, 1, 1, V[1]); } };
    if (step === 0) { [[4, 25], [9, 27], [13, 24]].forEach(p => { q(p[0], p[1], 2, 2, "#e8d09a"); q(p[0], p[1], 1, 1, "#fff6d8"); }); return; }
    if (step === 1) { q(9, 24, 1, 4, V[1]); q(6, 22, 3, 2, V[3]); q(10, 21, 3, 2, V[3]); q(6, 24, 3, 1, V[1]); q(10, 23, 3, 1, V[1]); return; }
    if (C.form === "tall") {
      const h = [0, 0, 12, 19, 22][step]; for (let y = 0; y < h; y++) { q(8, b - y, 2, 1, y % 5 === 0 ? V[1] : V[2]); q(8, b - y, 1, 1, V[3]); }
      for (let i = 0; i < step + 1; i++) { leaf(7, b - 4 - i * 4, -1, 6, 3); leaf(10, b - 6 - i * 4, 1, 6, 3); }
      if (id !== "corn" && step > 2) q(4, 6, 1, 23, "#a5744a");
      if (ripe) (id === "corn" ? [[11, 10], [4, 14]] : [[4, 12], [11, 10], [12, 18], [3, 20], [8, 15]]).forEach(([x, y]) => {
        if (id === "corn") { q(x - 1, y - 1, 5, 9, EDGE); q(x, y, 3, 7, "#ffd23a"); for (let i = 0; i < 4; i++) q(x + i % 2, y + i * 2, 1, 1, "#fff2a0"); q(x + 2, y, 1, 7, "#d99a20"); q(x, y + 5, 3, 2, V[3]); }
        else if (id === "grape") { q(x - 1, y - 1, 6, 6, EDGE); [[0, 0], [2, 0], [1, 2], [3, 1]].forEach(p => { q(x + p[0], y + p[1], 2, 2, C.c); q(x + p[0], y + p[1], 1, 1, "#c79bee"); }); }
        else { q(x - 1, y - 1, 6, 6, EDGE); q(x, y, 4, 4, C.c); q(x, y, 2, 1, "#ff9a80"); q(x + 3, y + 1, 1, 3, shade(C.c, -0.3)); q(x + 1, y - 1, 2, 1, V[3]); }
      });
    } else if (C.form === "flower") {
      const h = [0, 0, 6, 11, 13][step], y = b - h; for (let i = 0; i < h; i++) { q(8, b - i, 2, 1, V[2]); q(8, b - i, 1, 1, V[3]); } leaf(7, b - 1, -1, 5, 4); leaf(10, b - 2, 1, 5, 4);
      if (step === 3) { q(7, y - 3, 4, 4, shade(C.c, -0.1)); q(7, y - 3, 2, 2, shade(C.c, 0.35)); q(7, y, 4, 1, V[1]); }
      if (ripe && id === "tulip") { q(5, y - 6, 8, 7, C.c); q(6, y + 1, 6, 1, shade(C.c, -0.3)); q(5, y - 8, 2, 2, C.c); q(8, y - 8, 2, 2, C.c); q(11, y - 8, 2, 2, C.c); q(6, y - 6, 2, 5, shade(C.c, 0.45)); q(11, y - 6, 2, 6, shade(C.c, -0.25)); }
      else if (ripe && id === "snowbell") [[3, y], [11, y - 1], [7, y - 6]].forEach(([i, j]) => { q(i, j, 4, 4, C.c); q(i, j, 2, 2, "#ffffff"); q(i - 1, j + 4, 6, 1, shade(C.c, 0.3)); q(i + 1, j - 1, 2, 1, V[1]); });
      else if (ripe) for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j), an = Math.atan2(j, i), pet = 4.8 + Math.abs(Math.sin(an * 4)) * 1.6; if (d < 2.6) q(9 + i, y - 3 + j, 1, 1, id === "sunflower" ? (i + j) % 2 ? "#6a3a20" : "#8a5230" : "#ffe48a"); else if (d < pet) q(9 + i, y - 3 + j, 1, 1, shade(C.c, d < 3.4 ? -0.28 : (-i - j) * 0.045)); }
    } else if (C.form === "big") {
      leaf(8, b, -1, 7, step + 1); leaf(10, b, 1, 7, step + 1); leaf(8, b - 5, -1, 6, 3); leaf(10, b - 5, 1, 6, 3); if (step > 2) { leaf(8, b - 9, -1, 5, 2); q(12, b - 8, 3, 3, "#ffd84a"); }
      if (ripe) { for (let j = 0; j < 13; j++) for (let i = 0; i < 16; i++) { const x = (i - 7.5) / 8, y = (j - 6) / 6.5; if (x * x + y * y > 1) continue; const rib = Math.abs(Math.sin(x * 5.2)); q(1 + i, b - 11 + j, 1, 1, id === "melon" ? shade(rib > 0.72 ? "#1f5f34" : "#4fae4c", -x * 0.2 - y * 0.25) : shade(C.c, (rib < 0.3 ? -0.35 : 0.05) - x * 0.22 - y * 0.25)); } q(8, b - 14, 3, 4, "#5a7a34"); q(8, b - 14, 1, 3, "#8aae4a"); q(4, b - 9, 2, 3, "#ffffff"); }
    } else if (C.form === "bush") {
      const r = [0, 0, 4, 5.4, 6][step]; lumps(c, [[9 - r * 0.6, b - r * 0.7, r * 0.8], [9 + r * 0.6, b - r * 0.7, r * 0.8], [9, b - r * 1.2, r * 0.9]], V, 0.45);
      if (step === 3) [[5, 21], [11, 23]].forEach(p => { q(p[0], p[1], 3, 3, "#ffffff"); q(p[0] + 1, p[1] + 1, 1, 1, "#ffd23a"); });
      if (ripe) [[3, 22], [8, 25], [12, 21], [7, 18]].forEach(([x, y]) => { q(x - 1, y - 1, 5, 6, EDGE); q(x, y, 3, 3, C.c); q(x + 1, y + 3, 1, 1, C.c); q(x, y, 1, 1, "#ffb0a8"); q(x, y - 1, 3, 1, V[3]); });
    } else if (C.form === "leaf") {
      const r = [0, 0, 4, 6, 7][step]; lumps(c, [[9 - r * 0.5, b - r * 0.5, r * 0.75], [9 + r * 0.5, b - r * 0.5, r * 0.75], [9, b - r * 0.75, r * 0.8]], ramp(shade(C.c, -0.25)), 0.3, 5); if (ripe) { lumps(c, [[9, b - 7, 4]], ramp("#d8f4e0"), 0.3); q(8, b - 10, 1, 6, "#ffffff"); }
    } else {
      const n = step + 1; if (ripe) { for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = (i - 4) / 4.6, y = (j - 3) / 3.7; if (x * x + y * y < 1) q(5 + i, b - 5 + j, 1, 1, shade(C.c, -x * 0.25 - y * 0.3 + 0.05)); } q(7, b - 4, 2, 1, "#ffffff"); }
      const top = ripe ? b - 5 : b; for (let k = 0; k < n; k++) { const d = k - (n - 1) / 2; for (let y = 0; y < 4 + step * 2 - Math.abs(d) * 1.4; y++) { const x = Math.round(9 + d * (0.7 + y * 0.28)); q(x, top - y, 1, 1, k % 2 ? V[2] : V[1]); if (y > 2) q(x + (d < 0 ? -1 : 1), top - y, 1, 1, y % 2 ? V[3] : V[2]); } }
    }
  }, "#24301f", step > 1 ? [9, 28, 4 + step] : null);
}

function decoArt(k, season) {
  if (k === "bush") return bushArt(season);
  const E = "#2e1a2c", P = PAL[season];
  if (k === "barrel") return psprite("barrel" + season, 16, 20, c => { for (let y = 3; y < 18; y++) { const in1 = y < 5 || y > 15 ? 1 : 0; for (let i = 2 + in1; i < 14 - in1; i++) dotpx(c, i, y, 1, 1, y === 6 || y === 13 ? "#6c6880" : shade("#a56a3c", (0.4 - i / 14) * 0.6 - (i % 3 === 0 ? 0.2 : 0))); } dotpx(c, 4, 2, 8, 2, season === 3 ? "#ffffff" : "#5a9ad0"); }, E, [8, 17, 7]);
  if (k === "crates") return psprite("crates" + season, 20, 24, c => { [[2, 11, 15], [4, 1, 11]].forEach(([i, y, s], n) => { dotpx(c, i, y, s, s - 4, "#c08a4c"); for (let q = 0; q < s - 4; q += 4) dotpx(c, i, y + q, s, 1, "#7a4c2c"); dotpx(c, i, y, 2, s - 4, "#8f5c34"); dotpx(c, i + s - 2, y, 2, s - 4, "#8f5c34"); if (n) for (let q = 0; q < 4; q++) dotpx(c, i + 1 + q * 2.5, y - 1, 2, 2, ["#e84a3a", "#f0a030"][q % 2]); }); }, E, [10, 21, 9]);
  if (k === "bench") return psprite("bench", 24, 18, c => { dotpx(c, 2, 4, 20, 3, "#c08a4c"); dotpx(c, 2, 4, 20, 1, "#e0b070"); dotpx(c, 2, 9, 20, 3, "#a87040"); dotpx(c, 2, 9, 20, 1, "#e0b070"); [3, 19].forEach(i => dotpx(c, i, 7, 2, 9, "#5c5870")); }, E, [12, 15, 10]);
  return psprite("bed" + season, 18, 18, c => { dotpx(c, 1, 9, 16, 7, "#9a92a4"); for (let i = 0; i < 4; i++) dotpx(c, 1 + i * 4, 10, 3, 5, "#b9b2c0"); dotpx(c, 2, 8, 14, 3, "#5f3a2c"); for (let i = 0; i < 5; i++) { dotpx(c, 2 + i * 3, 5 + i % 2, 2, 5, P.tree2[3]); dotpx(c, 2 + i * 3, 3 + i % 2, 3, 3, season === 3 ? "#ffffff" : ["#ff6f94", "#ffc93a", "#fff4e0", "#a98bf0"][i % 4]); if (season < 3) dotpx(c, 3 + i * 3, 4 + i % 2, 1, 1, "#d87a20"); } }, E, [9, 15, 8]);
}

// ================= Buildings =================
function houseArt(id, b, season, level, style = "") {
  const up = level || 0, W = b.w * 16 + 14, base = 98, top = base - 33, ridge = top - 36 - up * 5, mid = W / 2;
  return psprite("b" + id + style + season + up, W, 102, c => {
    const wood = "#8a5434", L = 7, R = W - 7;
    if (["house", "cafe", "smith"].includes(id)) { for (let y = ridge - 5; y < ridge + 16; y++) for (let i = 0; i < 9; i++) dotpx(c, W - 28 + i, y, 1, 1, y < ridge - 2 ? "#6a4a52" : shade("#b06450", (y % 4 === 0 || (i + (y >> 2) % 2 * 2) % 5 === 0 ? -0.35 : 0.05) - i * 0.02)); }
    // Wooden walls on a stone base
    for (let y = top - 3; y < base; y++) for (let i = L; i < R; i++) {
      if (y >= base - 6) { const r = (y - base + 6) >> 1 > 1 ? 1 : 0, q = (i + r * 4) % 8; dotpx(c, i, y, 1, 1, shade("#9a92a4", q === 0 || (base - y) % 3 === 0 ? -0.4 : (hash((i + r * 4) >> 3, r) - 0.5) * 0.35 + 0.05)); continue; }
      if (b.kind && b.kind !== "boards") {
        const kind = b.kind, dark = y < top + 6 ? 0.25 : 0, r6 = Math.floor(y / 6), q6 = (i + r6 % 2 * 5) % 10; let k = 0, col = b.wall;
        if (kind === "logs") k = [0.28, 0.08, -0.08, -0.22, -0.5][y % 5] + (hash(i >> 2, Math.floor(y / 5)) < 0.12 ? -0.14 : 0);
        else if (kind === "stone") k = q6 === 0 || y % 6 === 5 ? -0.4 : (hash(Math.floor((i + r6 % 2 * 5) / 10), r6) - 0.5) * 0.4 + (y % 6 === 0 ? 0.15 : 0);
        else if (kind === "planks") k = (i - L) % 6 === 0 ? -0.28 : (i - L) % 6 === 1 ? 0.2 : (hash(Math.floor((i - L) / 6), 4) - 0.5) * 0.12;
        else if (kind === "beams") { if ((i - L) % 19 < 3 || y === top + 9 || y === top + 10 || (y - top - 11 + 40) % 60 === (i - L) % 19 - 3 + 40) { col = "#7a4a30"; k = (i - L) % 19 === 0 ? 0.2 : 0; } else k = (hash(i, y) - 0.5) * 0.06; }
        else k = -(i - mid) / mid * 0.14 + (hash(i >> 1, y >> 1) < 0.06 ? -0.08 : 0);
        dotpx(c, i, y, 1, 1, shade(col, k - dark)); continue;
      }
      const r = Math.floor(y / 5); dotpx(c, i, y, 1, 1, shade(b.wall, (y % 5 === 4 ? -0.27 : y % 5 === 0 ? 0.12 : 0) + (hash(Math.floor((i + r * 17) / 26), r) - 0.5) * 0.12 - (y < top + 6 ? 0.28 : 0)));
    }
    [L, R - 4].forEach(i => bark(c, i, top, 4, base - top, wood));
    // Shingles: every one is a slightly different shade
    for (let y = ridge; y < top + 5; y++) {
      const t = (y - ridge) / (top + 5 - ridge), x0 = b.top === "spots" ? Math.round(mid - Math.max(5, (mid - 1) * Math.sqrt(Math.min(1, t * (2 - t) + 0.02)))) : Math.round(12 - 11 * t ** 0.8);
      for (let i = x0; i < W - x0; i++) {
        const r = Math.floor((y - ridge) / 5), f = (y - ridge) % 5, q = (i + r % 2 * 3) % 7; let col = shade(b.roof, (hash(Math.floor((i + r % 2 * 3) / 7), r) - 0.5) * 0.26 + (f === 4 ? -0.38 : f === 0 ? 0.2 : 0) + (q === 0 ? -0.22 : 0) + 0.1 - t * 0.12 - (i > W - x0 - 4 ? 0.2 : 0));
        if (b.top === "straw") col = shade(b.roof, (hash(i, y >> 2) - 0.5) * 0.4 - (y - ridge) % 11 / 11 * 0.16 - t * 0.1);
        if (b.top === "spots") { col = shade(b.roof, 0.22 - t * 0.4 - (i - mid) / mid * 0.16); for (const [u, v, w] of [[-20, 12, 5], [2, 7, 6], [25, 15, 5], [-33, 28, 5], [-5, 25, 4], [14, 29, 5], [38, 30, 4]]) if (Math.hypot(i - mid - u, y - ridge - v) < w) col = "#fff6e4"; }
        if (season === 3) { const edge = 0.52 + noise(i / 5, 2) * 0.3; if (t < edge) col = t > edge - 0.09 ? "#a8bedc" : hash(i, y) < 0.06 ? "#d5e3f3" : "#f8fbff"; }
        if (y > top + 2) col = shade(wood, y === top + 4 ? -0.4 : 0.1); if (y < ridge + 2) col = season === 3 ? "#ffffff" : shade(b.top === "straw" ? "#a8783a" : b.roof, y === ridge ? 0.45 : 0.25);
        dotpx(c, i, y, 1, 1, col);
      }
    }
    const window = (wx, wy, ww, wh) => { dotpx(c, wx - 2, wy - 2, ww + 4, wh + 4, "#5a3226"); dotpx(c, wx - 1, wy - 1, ww + 2, wh + 2, "#b87a48"); dotpx(c, wx, wy, ww, wh, "#ffd978"); dotpx(c, wx, wy, ww, 3, "#fff2b8"); dotpx(c, wx + (ww >> 1) - 1, wy, 1, wh, "#7a4630"); dotpx(c, wx, wy + (wh >> 1), ww, 1, "#7a4630"); [0, ww - 2].forEach(o => dotpx(c, wx + o, wy, 2, wh - 3, shade(b.roof, 0.35))); };
    if (b.mine) {
      dotpx(c, mid - 14, base - 28, 28, 28, "#5a2a22"); for (let y = 0; y < 26; y++) for (let i = 0; i < 24; i++) { const cross = Math.abs(i % 12 - y * 11 / 25) < 1.5 || Math.abs(11 - i % 12 - y * 11 / 25) < 1.5 || y < 2 || y > 23 || i % 12 === 0 || i % 12 === 11; dotpx(c, mid - 12 + i, base - 26 + y, 1, 1, cross ? "#fbeed8" : shade("#b03c30", i % 3 ? 0 : -0.25)); }
    } else {
      // A little pointed porch over the door
      for (let y = 0; y < 17; y++) for (let i = -y - 2; i <= y + 2; i++) dotpx(c, mid + i, top - 12 + y, 1, 1, Math.abs(i) > y - 1 ? shade(b.roof, i < 0 ? 0.3 : -0.1) : Math.abs(i) > y - 3 ? wood : shade(b.wall, (top - 12 + y) % 5 === 4 ? -0.25 : -0.05));
      dotpx(c, mid - 8, base - 22, 16, 22, "#4c2a22"); for (let y = 0; y < 20; y++) for (let i = 0; i < 12; i++) if (y > 1 || (i > 1 && i < 10)) dotpx(c, mid - 6 + i, base - 20 + y, 1, 1, shade("#a5613a", (i % 4 === 0 ? -0.3 : 0.08) + (i < 2 ? 0.1 : 0)));
      dotpx(c, mid - 3, base - 16, 6, 5, "#5a3226"); dotpx(c, mid - 2, base - 15, 4, 3, "#ffe08a"); dotpx(c, mid + 3, base - 8, 2, 2, "#ffd23a"); dotpx(c, mid - 10, base - 2, 20, 3, "#b8aab4"); dotpx(c, mid - 10, base - 2, 20, 1, "#ded4dc");
      [L + 9, R - 21].forEach(i => { window(i, base - 24, 12, 11); dotpx(c, i - 3, base - 10, 18, 4, "#7a4630"); dotpx(c, i - 3, base - 10, 18, 1, "#b87a48"); for (let k = 0; k < 6; k++) { dotpx(c, i - 2 + k * 3, base - 12, 2, 2, season === 3 ? "#ffffff" : PAL[season].tree2[3]); if (season < 3) dotpx(c, i - 2 + k * 3, base - 13 - k % 2, 2, 2, ["#ff6f94", "#fff4e0", "#ffc93a"][k % 3]); } });
    }
    if (id === "house") {
      // A wooden porch with posts and a railing
      for (let i = L - 1; i < R + 1; i++) for (let y = base - 5; y < base + 2; y++) dotpx(c, i, y, 1, 1, shade("#b87c48", (y === base - 5 ? 0.3 : y > base - 1 ? -0.35 : 0) - (i % 6 === 0 ? 0.25 : 0)));
      [L, mid - 13, mid + 10, R - 3].forEach(i => { dotpx(c, i, top + 5, 3, 24, "#d6a05c"); dotpx(c, i, top + 5, 1, 24, "#f0c888"); dotpx(c, i + 2, top + 5, 1, 24, "#8a5434"); });
      [[L + 3, mid - 13], [mid + 13, R - 3]].forEach(([p, q]) => { dotpx(c, p, base - 12, q - p, 2, "#e6b478"); for (let i = p + 2; i < q - 1; i += 4) dotpx(c, i, base - 10, 1, 5, "#c08850"); });
    }
    // Your house starts out old: a mossy, patched roof and boards that need fixing. You can build it bigger
    if (id === "house" && !up) {
      for (const [i, y, w, h] of [[16, ridge + 7, 13, 8], [W - 30, ridge + 16, 12, 8]]) { dotpx(c, i, y, w, h, "#5a2a22"); for (let k = 0; k < 3; k++) { dotpx(c, i + (k % 2), y + k * 3 - 1, w, 2, shade("#b87c48", k * 0.1 - 0.1)); dotpx(c, i + 1 + k % 2, y + k * 3 - 1, 1, 1, "#3a2028"); dotpx(c, i + w - 1, y + k * 3 - 1, 1, 1, "#3a2028"); } }
      if (season < 3) for (let i = 8; i < W - 8; i++) { const n = noise(i / 4, 7); if (n > 0.5) for (let y = 0; y < (n - 0.4) * 16; y++) dotpx(c, i, top + 2 - y, 1, 1, hash(i, y) < 0.4 ? "#8fb84c" : "#5f8a3a"); }
      dotpx(c, L + 5, top + 12, 11, 2, "#8a7a60"); dotpx(c, R - 18, top + 9, 10, 2, "#8a7a60");
    }
    if (up) [mid - 24, mid + 14].forEach(i => window(i, ridge + 12, 10, 10));
    // The grocery has a stripy cover over the front
    if (id === "work") [[L + 3, mid - 9], [mid + 9, R - 3]].forEach(([p, q]) => { for (let i = p; i < q; i++) for (let y = 0; y < 8; y++) if (y < 7 || Math.floor((i - p) / 4) % 2 === 0) dotpx(c, i, base - 33 + y, 1, 1, Math.floor((i - p) / 4) % 2 ? "#fff8ec" : shade("#d8483c", y < 2 ? 0.2 : 0)); });
  houseExtra(id, style, c, L, R, mid, top, base, ridge, season);
  if (b.sign) { dotpx(c, mid - 11, top - 11, 22, 21, "#4c2a22"); dotpx(c, mid - 10, top - 10, 20, 19, "#c98d52"); dotpx(c, mid - 9, top - 9, 18, 17, "#f6e2b4"); c.drawImage(iconArt(b.sign), mid - 9, top - 10); }
  }, "#2e1a2c", [mid, base, W / 2 - 3]);
}
// The Great Tree lights up a little more with every five lanterns
function hiveTree(x, cx, by, season, n, t, door) {
  const gold = n >= 5, L = gold ? ["#8a4a1c", "#c47a20", "#eba92c", "#ffd252", "#fff3a6"] : PAL[season].tree2;
  put(x, psprite("great" + season + n + (door ? "d" : ""), 116, 124, c => {
    for (let y = 62; y < 120; y++) { const t = (y - 62) / 58, half = Math.round(13 + Math.max(0, t - 0.55) ** 2 * 85); for (let i = -half; i <= half; i++) if (y < 117 || (i + 60) % 9 < 6) dotpx(c, 58 + i, y, 1, 1, shade("#8c5a3a", -i / half * 0.28 - (y < 78 ? 0.45 : 0) - (hash(Math.round(i / 2 - i * t * 0.3) + 40, y >> 3) < 0.3 ? 0.28 : 0) + (hash(i + 90, y >> 2) > 0.86 ? 0.18 : 0))); }
    for (let y = -10; y <= 10; y++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i / 8, y / 10); if (d < 1) dotpx(c, 58 + i, 98 + y, 1, 1, d > 0.82 ? "#4a2a24" : door ? shade("#1a1430", 0.25 - d * 0.2) : n ? shade("#ffc23a", 0.5 - d * 0.7) : "#2a1822"); }
    lumps(c, [[58, 22, 21], [32, 34, 20], [84, 34, 20], [20, 50, 15], [96, 50, 15], [58, 38, 24], [38, 58, 15], [78, 58, 15], [58, 60, 16]], L, 0.42, 5);
  }, shade(L[0], -0.45), [58, 118, 40]), cx - 174, by - 354);
  if (door) for (let i = 0; i < 5; i++) { x.globalAlpha = 0.35; pdot(x, cx + Math.sin(t * 1.3 + i * 2) * 26, by - 66 - ((t * 22 + i * 22) % 90), 7, "#a8a4b8"); x.globalAlpha = 1; }
  for (let i = 0; i < 5; i++) {
    const a = cx - 100 + i * 50, y = by - 150 + Math.sin(i * 2.4) * 34, on = i < n, s = snap(Math.sin(t * 1.5 + i) * 3), K = ["#ff9ac8", "#ffd63a", "#ff9238", "#8fd8ff", "#c8a0ff"][i];
    if (on) { x.globalAlpha = 0.25; pdot(x, a + s, y + 12, 24, K); x.globalAlpha = 1; } x.fillStyle = "#3a2a34"; x.fillRect(snap(a), snap(y - 27), 3, 27); x.fillRect(snap(a + s - 12), snap(y - 3), 27, 33); x.fillRect(snap(a + s - 6), snap(y - 9), 15, 6); x.fillStyle = on ? K : "#4a4654"; x.fillRect(snap(a + s - 9), snap(y), 21, 27); if (on) { x.fillStyle = "#fffbe0"; x.fillRect(snap(a + s - 3), snap(y + 6), 9, 15); }
  }
}

// ================= People and animals =================
// p: { x, y (feet, in pixels), dir 0 down 1 left 2 right 3 up, walk, look }
function person(x, px, py, dir, walk, look, act) {
  // Each pose is drawn once and remembered
  const id = [look.skin, look.hair, look.style, look.top, look.legs, look.hat, look.small, look.beard, look.glasses].join();
  const f = walk ? 1 + Math.floor(walk * 7) % 4 : 0, k = act > 0 ? 1 : 0;
  put(x, psprite("p" + id + dir + f + k, 28, 36, c => { if (dir === 1) { c.translate(28, 0); c.scale(-1, 1); } personArt(c, dir === 1 ? 2 : dir, f, look, k); }, "#2e1a2c", [14, 33, 8]), px - 42, py - 99);
}
function personArt(c, dir, f, look, act) {
  const q = (x, y, w, h, col) => dotpx(c, x, y, w, h, col), up = f === 1 || f === 3 ? 1 : 0, sm = look.small ? 3 : 0, S = look.skin, H = look.hair, T1 = look.top, B = look.legs, S2 = shade(S, -0.2), H2 = shade(H, -0.3), H3 = shade(H, 0.28), T2 = shade(T1, -0.25), T3 = shade(T1, 0.25), side = dir === 2, back = dir === 3;
  const step = [0, 1, 0, -1, 0][f], hip = 26 + (sm ? 1 : 0), b = 17 + sm - up, h = b - 13;   // b: top of the shirt, h: top of the head
  const leg = (x, lift, dark) => { q(x, hip - 1, 3, 6 - lift + (sm ? -1 : 0), dark ? shade(B, -0.25) : B); q(x, 31 - lift, side ? 4 : 3, 2, dark ? "#4a2a22" : "#6b3f2a"); };
  if (side) { leg(12 - step * 2, step < 0 ? 0 : step, true); leg(13 + step * 2, step < 0 ? 1 : 0); } else { leg(11, step > 0 ? 2 : 0); leg(14, step < 0 ? 2 : 0, true); }
  if (look.style === "long" && !back) { q(8, h + 4, side ? 6 : 12, 14, H2); q(side ? 8 : 9, h + 4, 1, 13, H); }
  // Shirt, collar and belt
  const tx = side ? 11 : 10, tw = side ? 6 : 8; q(tx, b, tw, hip - b, T1); q(tx, b, tw, 1, T3); q(tx + tw - 2, b + 1, 2, hip - b - 1, T2); q(tx, hip - 1, tw, 1, shade(B, -0.45)); if (!back && !side) q(12, b, 4, 1, S2);
  // Arms
  const arm = (x, d, dark) => { const y = b + 1; q(x, y, 2, 5 + d, dark ? T2 : T1); q(x, y + 5 + d, 2, 2, dark ? S2 : S); };
  if (side) { if (act) { q(14, b + 1, 5, 2, T2); q(19, b + 1, 2, 2, S); } else { q(13 + (step ? step : 0), b + 1, 2, 5, T2); q(13 + step * 2, b + 6, 2, 2, S); } } else { arm(8, step > 0 ? 1 : 0); if (act) { q(18, b - 4, 2, 5, T2); q(18, b - 6, 2, 2, S); } else arm(18, step < 0 ? 1 : 0, true); }
  // Head
  q(9, h + 2, 10, 10, S); q(10, h + 1, 8, 12, S); q(10, h + 12, 8, 1, S2); q(17, h + 6, 2, 5, S2); if (!side && !back) { q(8, h + 7, 1, 3, S2); q(19, h + 7, 1, 3, S2); }
  if (!back) {
    const eye = x => { q(x, h + 7, 1, 3, "#2a1626"); }, e = side ? [16] : [11, 16]; e.forEach(eye); (side ? [15] : [12, 15]).forEach(x => q(x, h + 7, 1, 2, "#ffffff"));
    if (side) { q(19, h + 9, 1, 2, S); q(16, h + 11, 2, 1, "#a04a4a"); q(14, h + 10, 2, 1, shade("#f08070", 0.1)); } else { q(13, h + 11, 2, 1, "#a04a4a"); q(10, h + 10, 2, 1, "#ee9280"); q(16, h + 10, 2, 1, "#ee9280"); q(13, h + 9, 2, 1, S2); }
    if (look.beard || look.style === "beard") { q(side ? 12 : 9, h + 10, side ? 7 : 10, 3, H); q(side ? 13 : 10, h + 13, side ? 6 : 8, 2, H); q(side ? 14 : 12, h + 15, 4, 1, H2); q(side ? 16 : 12, h + 11, side ? 2 : 4, 1, "#8a3a3a"); }
    if (look.glasses) (side ? [14] : [10, 14]).forEach(x => { q(x, h + 6, 4, 1, "#33305a"); q(x, h + 10, 4, 1, "#33305a"); q(x, h + 6, 1, 5, "#33305a"); q(x + 3, h + 6, 1, 5, "#33305a"); });
  }
  // Hair
  q(9, h, 10, 3, H); q(8, h + 2, 12, 3, H); q(11, h, 5, 1, H3); q(10, h + 1, 3, 1, H3);
  if (back) { q(8, h + 3, 12, 8, H); q(9, h + 11, 10, 1, H2); q(8, h + 8, 12, 2, H2); q(11, h + 3, 2, 4, H3); if (look.style === "long") { q(8, h + 9, 12, 9, H); q(9, h + 17, 10, 1, H2); q(11, h + 9, 1, 7, H3); } }
  else if (side) { q(8, h + 3, 5, 7, H); q(9, h + 10, 3, 1, H2); q(12, h + 4, 5, 1, H); q(8, h + 7, 2, 3, H2); q(17, h + 4, 2, 1, H2); }
  else { q(8, h + 4, 2, 4, H); q(18, h + 4, 2, 4, H2); q(10, h + 4, 4, 1, H); q(10, h + 5, 2, 1, H); q(15, h + 4, 3, 1, H); q(12, h + 5, 1, 1, H2); }
  if (look.style === "bun") { q(12, h - 4, 5, 4, H); q(11, h - 3, 7, 2, H); q(12, h - 4, 2, 1, H3); }
  if (look.style === "pigtails") (side ? [6] : [5, 20]).forEach(x => { q(x, h + 6, 3, 8, H); q(x, h + 6, 3, 2, "#f0567c"); q(x + 1, h + 14, 1, 1, H2); });
  if (look.style === "wild") [[6, 3], [7, 0], [10, -2], [14, -3], [18, -1], [20, 2], [6, 7], [20, 6]].forEach(p => { q(p[0], h + p[1], 3, 3, H); q(p[0], h + p[1], 1, 1, H3); });
  if (look.style === "curly") [[7, 2], [8, -1], [11, -2], [14, -2], [17, 0], [19, 3], [7, 6], [19, 6]].forEach(p => { q(p[0], h + p[1], 3, 3, H); q(p[0] + 1, h + p[1] + 2, 2, 1, H2); });
  if (look.style === "cap") { q(8, h - 2, 12, 5, "#f8f4ee"); q(8, h + 2, 12, 2, "#24467a"); q(8, h + 4, side ? 14 : 12, 1, "#182c50"); q(13, h, 2, 2, "#ffc93a"); }
  if (HAT_ART[look.hat]) HAT_ART[look.hat](q, h, side, back);
  else if (look.hat) { q(5, h + 2, 18, 2, "#e8b850"); q(7, h + 4, 14, 1, "#b07a34"); q(5, h + 2, 18, 1, "#f8d880"); q(9, h - 3, 10, 5, "#e8b850"); q(10, h - 4, 8, 1, "#f8d880"); q(10, h - 3, 3, 2, "#fbe49a"); q(17, h - 3, 2, 5, "#c89440"); q(9, h, 10, 2, "#c8403a"); }
}
function animal(x, k, px, py, face, walk, t) {
  const f = walk ? 1 + Math.floor(walk * 8) % 4 : 0, wag = k.endsWith("dog") || k.endsWith("cat") ? Math.floor(t * (k.endsWith("dog") ? 7 : 2)) % 2 : 0;
  put(x, psprite("a" + k + face + f + wag, 34, 30, c => { if (face < 0) { c.translate(34, 0); c.scale(-1, 1); } animalArt((...r) => dotpx(c, ...r), c, k, [0, 1, 0, -1, 0][f], wag); }, EDGE, [17, 27, { hen: 6, cow: 13, sheep: 10 }[k] || (ANIMALS[k] && ANIMALS[k].r) || (k.startsWith("baby_") ? 6 : 8)]), px - 51, py - 81);
}
function animalArt(q, c, k, s, wag) {
  if (k.startsWith("baby_")) return babyArt(q, c, k.slice(5), s);
  const legs = (xs, y, col) => xs.forEach((x, i) => { const o = (i % 2 ? -1 : 1) * s; q(x + o, y, 2, 27 - y, i % 2 ? shade(col, -0.25) : col); });
  if (k === "hen") {
    q(14, 24, 1, 3 - Math.max(0, s), "#e08a20"); q(18, 24, 1, 3 - Math.max(0, -s), "#e08a20"); lumps(c, [[14, 19, 5], [18, 20, 5]], ["#b89a98", "#dcc4b4", "#f4e6d4", "#fff8ec", "#ffffff"], 0.25);
    q(8, 13, 3, 7, "#f4e6d4"); q(8, 13, 1, 6, "#ffffff"); q(19, 11, 6, 7, "#fff8ec"); q(23, 12, 2, 6, "#dcc4b4"); q(20, 8, 2, 3, "#d8342c"); q(22, 9, 2, 2, "#d8342c"); q(25, 14, 3, 2, "#f0a020"); q(24, 17, 2, 2, "#d8342c"); q(22, 13, 1, 2, "#2a1626"); q(13, 18, 5, 3, "#dcc4b4"); q(13, 18, 4, 1, "#ffffff");
  } else if (k === "sheep") {
    legs([9, 12, 20, 23], 22, "#4a3a48"); lumps(c, [[10, 16, 6], [22, 16, 6], [16, 13, 7], [13, 19, 6], [20, 19, 6]], ["#9c8ea8", "#c8bccc", "#e8e0e8", "#faf6f4", "#ffffff"], 0.35);
    q(24, 12, 7, 8, "#5a4654"); q(24, 12, 3, 7, "#745c6a"); q(25, 9, 5, 4, "#faf6f4"); q(22, 13, 2, 3, "#4a3a48"); q(28, 14, 1, 2, "#ffffff"); q(29, 14, 1, 2, "#1d1220");
  } else if (k === "cow") {
    legs([6, 10, 19, 23], 21, "#e8dcd4"); [6, 10, 19, 23].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 26, 2, 1, "#4a3a48")); for (let y = 9; y < 23; y++) for (let x = 4; x < 27; x++) if (!((y === 9 || y === 22) && (x < 6 || x > 24))) { const patch = Math.hypot((x - 10) / 4.4, (y - 13) / 3.6) < 1 || Math.hypot((x - 19) / 3.6, (y - 19) / 3.2) < 1; q(x, y, 1, 1, shade(patch ? "#8a5236" : "#fbf4ea", (14 - y) * 0.028)); }
    q(12, 22, 5, 2, "#f0a8a8"); q(3, 10, 1, 10, "#8a5236"); q(2, 19, 2, 3, "#5a3226"); q(23, 5, 9, 11, "#fbf4ea"); q(23, 5, 3, 7, "#8a5236"); q(24, 13, 9, 5, "#f0b4ac"); q(24, 13, 9, 1, "#ffd8d0"); q(26, 15, 1, 1, "#9a5a5a"); q(30, 15, 1, 1, "#9a5a5a"); q(27, 9, 1, 2, "#2a1626"); q(30, 9, 1, 2, "#2a1626"); q(24, 2, 2, 3, "#e4d4b0"); q(30, 2, 2, 3, "#e4d4b0"); q(20, 6, 3, 2, "#8a5236");
  } else if (MORE_ANIMALS[k]) MORE_ANIMALS[k](q, c, s, legs);
  else if (k === "dog") {
    // A scruffy little terrier
    const D = "#b8824c"; legs([9, 12, 19, 22], 21, D); for (let y = 14; y < 22; y++) for (let x = 8; x < 24; x++) if (!((y === 14 || y === 21) && (x < 9 || x > 22))) q(x, y, 1, 1, shade(y < 17 ? "#7a5a48" : D, (hash(x, y) - 0.5) * 0.3 + (17 - y) * 0.03));
    q(6 - wag, 8 + wag, 2, 5, D); q(7, 12, 2, 4, "#7a5a48"); q(19, 8, 9, 9, D); q(19, 8, 6, 2, shade(D, 0.3)); q(18, 7, 3, 6, "#5f4438"); q(26, 7, 2, 3, "#5f4438"); q(25, 12, 6, 5, "#d8b080"); q(25, 16, 5, 2, "#8a6448"); q(29, 12, 2, 2, "#2a1626"); q(24, 11, 1, 2, "#2a1626"); q(23, 10, 1, 1, "#e8c898"); q(19, 17, 6, 2, "#c8342c"); q(22, 19, 2, 2, "#ffc93a");
  } else if (k === "cat") {
    const D = "#e8923a"; legs([10, 12, 19, 21], 21, D); for (let y = 15; y < 22; y++) for (let x = 9; x < 23; x++) q(x, y, 1, 1, shade(D, (x % 4 === 0 && y < 19 ? -0.35 : 0.08) + (17 - y) * 0.03)); q(7, 9 - wag, 2, 9, D); q(6, 8 - wag, 2, 3, "#b8622a"); q(8, 16, 2, 3, D);
    q(18, 9, 10, 9, D); q(18, 6, 3, 3, D); q(25, 6, 3, 3, D); q(19, 7, 1, 2, "#f8b0a0"); q(26, 7, 1, 2, "#f8b0a0"); q(22, 9, 1, 3, "#b8622a"); q(24, 9, 1, 3, "#b8622a"); q(20, 12, 2, 2, "#8fe06a"); q(25, 12, 2, 2, "#8fe06a"); q(21, 12, 1, 2, "#1d1220"); q(25, 12, 1, 2, "#1d1220"); q(21, 14, 5, 3, "#fff0dc"); q(23, 14, 1, 1, "#e06a80"); q(18, 17, 9, 1, "#3a76b8");
  }
}
function bee(x, a, b, t, s) {
  const up = Math.floor(t * 12) % 2; put(x, sprite("bee" + up, 18, 15, c => { box(c, 3, 6, 12, 6, "#ffc83a"); box(c, 6, 6, 3, 6, LINE); box(c, 12, 6, 3, 6, LINE); box(c, 6, up ? 0 : 3, 6, 3, "#ffffff"); }), a - 9, b - 8 + Math.sin(t * 9) * 3);
}
const balloon = (x, a, b) => put(x, psprite("balloon", 60, 28, c => {
  const q = (...r) => dotpx(c, ...r); for (let y = 8; y < 24; y++) for (let i = 2; i < 18; i++) q(i, y, 1, 1, shade("#b87c48", ((i >> 1) + (y >> 1)) % 2 ? -0.18 : 0.12)); q(1, 7, 18, 3, "#8a5434"); q(1, 7, 18, 1, "#d6a05c"); q(4, 2, 1, 5, "#e8dcc4"); q(15, 2, 1, 5, "#e8dcc4");
  // The empty balloon, flopped over on the grass and covered in patches
  for (let i = 0; i < 36; i++) { const h = Math.round(5 + Math.sin(i / 36 * Math.PI) * 9 + Math.sin(i * 0.9) * 1.5), col = ["#d8483c", "#ffc93a", "#4a90c8"][Math.floor(i / 6) % 3]; for (let y = 0; y < h; y++) q(21 + i, 24 - y, 1, 1, shade(col, (y / h - 0.45) * 0.6 - (i % 6 === 0 ? 0.25 : 0))); } q(30, 15, 4, 4, "#8fb45e"); q(45, 17, 4, 4, "#f0a8c0");
}, EDGE, [29, 25, 27]), a - 30, b - 75);
const propArt = (k, on) => psprite("prop" + k + on, { sign: 20, mail: 16, lamp: 16, crate: 20, board: 26, stall: 34, basket: 18 }[k], { sign: 26, mail: 25, lamp: 38, crate: 20, board: 30, stall: 42, basket: 18 }[k], c => {
  const q = (...r) => dotpx(c, ...r);
  if (k === "sign") { bark(c, 9, 4, 3, 20); q(3, 4, 14, 6, "#c89458"); q(17, 5, 2, 4, "#c89458"); q(3, 4, 14, 1, "#f0c888"); q(5, 6, 9, 1, "#7a4a30"); q(4, 12, 13, 5, "#b87c48"); q(2, 13, 2, 3, "#b87c48"); q(4, 12, 13, 1, "#e6b478"); q(6, 14, 8, 1, "#7a4a30"); }
  if (k === "mail") { bark(c, 7, 11, 3, 12); q(2, 3, 12, 8, "#4a86b8"); q(2, 3, 12, 2, "#8cc0e4"); q(2, 5, 3, 6, "#2f5f8a"); q(13, 1, 1, 5, "#d8342c"); q(11, 1, 3, 2, "#d8342c"); q(7, 7, 5, 2, "#fff4d8"); }
  if (k === "lamp") { q(7, 13, 2, 22, "#4c4a68"); q(7, 13, 1, 22, "#8886ac"); q(5, 33, 6, 3, "#4c4a68"); q(6, 20, 4, 1, "#8886ac"); q(4, 4, 8, 9, "#4c4a68"); q(5, 5, 6, 7, on ? "#ffd35a" : "#b8d4e4"); q(6, 6, 2, 4, on ? "#fff8d0" : "#eef8fc"); q(3, 3, 10, 2, "#3a3856"); q(6, 1, 4, 2, "#3a3856"); }
  if (k === "crate") { q(1, 5, 18, 13, "#c08a4c"); for (let i = 0; i < 4; i++) { q(1, 5 + i * 3, 18, 1, "#7a4c2c"); q(1, 6 + i * 3, 18, 1, "#dcae6c"); } q(1, 5, 2, 13, "#8f5c34"); q(17, 5, 2, 13, "#8f5c34"); q(0, 2, 20, 4, "#a5683c"); q(0, 2, 20, 1, "#e0b070"); q(7, 9, 6, 6, "#4c2a22"); q(8, 10, 4, 4, "#ffc93a"); q(8, 10, 2, 1, "#fff2a8"); }
  if (k === "board") { bark(c, 4, 8, 3, 20); bark(c, 19, 8, 3, 20); q(1, 3, 24, 16, "#7a4a30"); q(2, 4, 22, 14, "#c89458"); q(0, 1, 26, 3, "#a5683c"); q(0, 1, 26, 1, "#e0b070"); [[4, 6, 6, 8, "#fff6df"], [11, 5, 6, 6, "#ffd6e0"], [17, 8, 5, 8, "#d6ecfa"], [11, 12, 5, 5, "#fff6df"]].forEach(r => { q(...r); q(r[0] + 1, r[1] + 3, r[2] - 2, 1, "#8a7a90"); q(r[0] + (r[2] >> 1), r[1], 1, 1, "#d8342c"); }); }
  if (k === "stall") { q(2, 12, 2, 28, "#7a4a30"); q(30, 12, 2, 28, "#7a4a30"); q(1, 26, 32, 13, "#a5683c"); q(1, 26, 32, 2, "#e0b070"); for (let i = 0; i < 8; i++) q(1 + i * 4, 29, 1, 10, "#7a4a30"); for (let i = 0; i < 8; i++) { q(1 + i * 4, 3, 4, 10, i % 2 ? "#fff6ea" : "#d8483c"); q(1 + i * 4, 13, 4, 2, i % 2 ? "#d8ccd4" : "#a02c30"); q(1 + i * 4, 3, 4, 1, i % 2 ? "#ffffff" : "#f08068"); } q(14, 18, 7, 6, "#ffc93a"); q(12, 18, 2, 3, "#e09a20"); q(21, 18, 2, 3, "#e09a20"); q(16, 24, 3, 2, "#e09a20"); q(15, 18, 2, 4, "#fff2a8"); q(5, 22, 5, 4, "#e8782a"); q(25, 22, 5, 4, "#4fae4c"); }
  if (k === "basket") { for (let y = 9; y < 16; y++) for (let i = 2; i < 16; i++) q(i, y, 1, 1, shade("#b87c48", (i + y) % 3 ? 0 : -0.25)); q(1, 8, 16, 2, "#d6a05c"); ["#ff6f94", "#ffc93a", "#fff4e0", "#a98bf0"].forEach((f, i) => { q(2 + i * 4, 4 + i % 2 * 2, 3, 4, f); q(3 + i * 4, 5 + i % 2 * 2, 1, 1, "#d87a20"); }); }
}, EDGE, { sign: [10, 23, 6], mail: [8, 22, 5], lamp: [8, 35, 5], crate: [10, 18, 9], board: [13, 27, 10], stall: [17, 39, 15], basket: [9, 16, 7] }[k]);

// ================= Big portraits for talking =================
function bust(look, sky = "#8fcdf0") {
  const id = "bust" + [look.skin, look.hair, look.style, look.top, look.hat, look.beard, look.glasses, look.small, sky].join();
  const front = psprite(id, 52, 52, c => {
    const q = (...r) => dotpx(c, ...r), S = look.skin, H = look.hair, HR = ramp(H), cx = 26, cy = look.small ? 27 : 25;
    const oval = (x, y, rx, ry, f, y0 = -99, y1 = 99) => { for (let j = Math.ceil(-ry); j <= ry; j++) for (let i = Math.ceil(-rx); i <= rx; i++) if (y + j >= y0 && y + j <= y1 && (i / rx) ** 2 + (j / ry) ** 2 <= 1) { const col = f(i / rx, j / ry, x + i, y + j); if (col) q(x + i, y + j, 1, 1, col); } };
    const strand = (i, j, x, y) => HR[Math.max(0, Math.min(4, Math.floor(2.7 - i * 1.1 - j * 1.4 + (hash(x >> 1, 4) - 0.5) * 2)))];
    // Hair behind the head
    if (look.style === "long") for (let y = 14; y < 48; y++) for (let x = cx - 14; x <= cx + 14; x++) if (y < 45 + hash(x, 1) * 4 - Math.max(0, Math.abs(x - cx) - 11) * 2 && y > 13 + Math.max(0, Math.abs(x - cx) - 8) ** 1.5) q(x, y, 1, 1, HR[Math.max(0, Math.min(3, Math.floor(1.4 - (x - cx) / 14 + hash(x >> 1, 2) * 1.4)))]);
    if (look.style === "bun") lumps(c, [[cx, 6, 6.5]], HR, 0.25); if (look.style === "pigtails") { lumps(c, [[cx - 16, 27, 4.5], [cx - 17, 33, 4], [cx + 16, 27, 4.5], [cx + 17, 33, 4]], HR, 0.25); }
    if (look.style === "wild" || look.style === "curly") lumps(c, [[-13, 2], [-14, -5], [-10, -12], [-3, -15], [5, -15], [11, -11], [14, -4], [13, 3], [-12, 8], [12, 8]].slice(0, look.style === "wild" ? 8 : 10).map(p => [cx + p[0], cy + p[1], look.style === "wild" ? 6 : 5]), HR, 0.35);
    // Shoulders, shirt and neck
    oval(cx, 53, look.small ? 15 : 19, 14, (i, j, x) => shade(look.top, -i * 0.28 - j * 0.1 + (hash(x >> 2, 9) < 0.15 ? -0.12 : 0))); q(cx - 4, cy + 9, 8, 8, shade(S, -0.28)); q(cx - 7, 41, 14, 2, shade(look.top, 0.35)); q(cx - 3, 41, 6, 3, shade(S, -0.15));
    // Ears, then the face with a soft shadow down one side
    [[-11, 0.05], [10, -0.25]].forEach(p => { q(cx + p[0], cy, 2, 5, shade(S, p[1])); }); oval(cx, cy, 10.5, 12.5, (i, j) => shade(S, i > 0.62 || j > 0.8 ? -0.22 : i < -0.45 && j < 0.2 ? 0.16 : 0));
    [-6, 3].forEach(o => { q(cx + o - 1, cy - 1, 5, 1, "#2a1626"); q(cx + o, cy, 4, 4, "#ffffff"); q(cx + o + 1, cy, 2, 4, look.style === "bun" ? "#5a3a20" : "#2f5f8a"); q(cx + o + 1, cy + 1, 2, 2, "#1d1220"); q(cx + o + 1, cy, 1, 1, "#ffffff"); q(cx + o - 1, cy - 4, 5, 1, shade(H, -0.35)); });
    q(cx - 9, cy + 5, 4, 2, shade("#f08878", S < "#a" ? -0.1 : 0.15)); q(cx + 5, cy + 5, 4, 2, shade("#f08878", S < "#a" ? -0.1 : 0.1)); q(cx, cy + 4, 2, 1, shade(S, -0.32)); q(cx - 1, cy + 3, 1, 1, shade(S, 0.25));
    if (look.beard || look.style === "beard") oval(cx, cy + 7, 11, 11, (i, j, x, y) => Math.abs(x - cx) < 4 && y < cy + 10 && y > cy + 6 ? null : strand(i, j * 0.4, x, y), cy + 5);
    q(cx - 3, cy + 7, 6, 1, "#8a3438"); q(cx - 4, cy + 6, 1, 1, "#8a3438"); q(cx + 3, cy + 6, 1, 1, "#8a3438"); q(cx - 2, cy + 8, 4, 1, "#e0787a");
    if (look.glasses) { [-8, 1].forEach(o => { q(cx + o, cy - 2, 7, 1, "#33305a"); q(cx + o, cy + 5, 7, 1, "#33305a"); q(cx + o, cy - 2, 1, 8, "#33305a"); q(cx + o + 6, cy - 2, 1, 8, "#33305a"); q(cx + o + 1, cy - 1, 1, 2, "#ffffff"); }); q(cx - 1, cy + 1, 2, 1, "#33305a"); }
    // Fringe
    const part = look.style === "short" || look.style === "beard" ? -5 : look.style === "bun" ? 0 : 4; oval(cx, cy - 3, 12.5, 12.5, (i, j, x, y) => { const line = cy - 9 + Math.abs(x - cx - part) * 0.42 + hash(x >> 1, 6) * 2.4; return y < line || (Math.abs(i) > 0.82 && y < cy + 4) ? strand(i, j, x, y) : null; });
    if (look.style === "pigtails") [-14, 12].forEach(o => { q(cx + o, 23, 3, 4, "#f0567c"); q(cx + o, 23, 3, 1, "#ffb0c4"); });
    if (look.style === "cap") { oval(cx, cy - 8, 14, 11, (i, j) => shade("#f8f4ee", -i * 0.15 - j * 0.1 - 0.05), 0, cy - 8); q(cx - 14, cy - 9, 28, 3, "#24467a"); q(cx - 15, cy - 6, 30, 2, "#182c50"); q(cx - 2, cy - 14, 4, 4, "#ffc93a"); q(cx - 2, cy - 14, 2, 1, "#fff2a8"); }
    if (look.hat) { oval(cx, cy - 10, 12, 11, (i, j, x, y) => shade("#e8b850", -i * 0.25 - j * 0.12 + ((x + y) % 3 === 0 ? -0.1 : 0.05)), 0, cy - 10); q(cx - 12, cy - 11, 24, 3, "#c8403a"); q(cx - 12, cy - 11, 24, 1, "#ee7a60"); oval(cx, cy - 7, 21, 3.4, (i, j, x, y) => shade("#e8b850", (x + y) % 3 === 0 ? -0.12 : j < -0.2 ? 0.25 : j > 0.5 ? -0.28 : 0)); }
  }, EDGE);
  // Scenery behind them
  return psprite(id + "bg", 52, 52, c => { for (let y = 0; y < 52; y++) dotpx(c, 0, y, 52, 1, shade(sky, y < 34 ? y / 90 : 0)); for (let x = 0; x < 52; x++) { const y = 36 + Math.round(noise(x / 9, 3) * 6); dotpx(c, x, y, 1, 52 - y, "#6cb048"); dotpx(c, x, y, 1, 1, "#a8d860"); } c.drawImage(front, 0, 0); });
}
