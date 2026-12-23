// Brick Dino Park: the world. Everything is made of toy bricks with round studs on top.

const U = 0.4;          // one stud wide
const BH = 0.48;        // one brick high

const view = document.getElementById("view");
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
// Bright cartoon sky: deep blue up high, lighter near the horizon
{
  const c = document.createElement("canvas"); c.width = 4; c.height = 256;
  const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#1c7fe0"); g.addColorStop(0.6, "#5cb8ff"); g.addColorStop(1, "#bfe6ff");
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  scene.background = new THREE.CanvasTexture(c);
}
scene.fog = new THREE.Fog(0xbfe6ff, 150, 320);
const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xdff2ff, 0x4a6a2a, 0.5);
const sun = new THREE.DirectionalLight(0xfff1d6, 0.85);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 });
sun.shadow.bias = -0.0006;
scene.add(hemi, sun, sun.target);

// Real toy-brick colours: every colour snaps to the nearest one of these
const LEGO_COLORS = [0xf4f4f4, 0xa0a5a9, 0x6c6e68, 0x1b2a34, 0xc91a09, 0x720e0f, 0xf2cd37, 0xfe8a18, 0xa95500, 0x0055bf, 0x0a3463, 0x5a93db,
  0x237841, 0x184632, 0x4b9f4a, 0xbbe90b, 0xe4cd9e, 0x958a73, 0x582a12, 0x352100, 0x7c503a, 0xa0bcac, 0x6074a1, 0x9b9a5a, 0xe4adc8, 0x81007b, 0x008f9b, 0xfff03a];
function legoColor(c) {
  const r = c >> 16, g = (c >> 8) & 255, b = c & 255;
  let best = c, bd = 1e9;
  LEGO_COLORS.forEach(k => { const d = (r - (k >> 16)) ** 2 + (g - ((k >> 8) & 255)) ** 2 + (b - (k & 255)) ** 2; if (d < bd) { bd = d; best = k; } });
  return best;
}
// Clean, bright plastic like a cartoon: a soft highlight, but no misty reflections
const plastic = c => new THREE.MeshPhongMaterial({ color: legoColor(c), shininess: 38, specular: 0x262626 });
const matCache = {};
const pmat = c => matCache[c] || (matCache[c] = plastic(c));
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  // A stud with a little rounded edge on top
  stud: (() => { const r = U * 0.3, h = U * 0.2; const g = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, h * 0.75), new THREE.Vector2(r * 0.9, h), new THREE.Vector2(0, h)], 16); g.translate(0, -h / 2, 0); return g; })(),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16),
  sph: new THREE.SphereGeometry(1, 16, 12),
  cone: new THREE.ConeGeometry(1, 1, 4),
};

// ---------- Static bricks get merged together so the game stays fast ----------
const batch = {};
function addToBatch(geo, matrix, color) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(matrix);
  (batch[color] = batch[color] || []).push(g);
}
function flushBatch() {
  Object.keys(batch).forEach(color => {
    const list = batch[color];
    let n = 0;
    list.forEach(g => n += g.attributes.position.count);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    list.forEach(g => {
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      o += g.attributes.position.count;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    const mesh = new THREE.Mesh(geo, pmat(+color));
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    delete batch[color];
  });
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

// A brick: x,z = centre, y = bottom. Sizes in metres. Studs on top unless studs = false.
function brick(x, y, z, w, h, d, color, opts) {
  opts = opts || {};
  const parent = opts.parent;
  const meshes = [];
  const put = (geo, px, py, pz, sx, sy, sz) => {
    if (parent) {
      const m = new THREE.Mesh(geo, pmat(color));
      m.position.set(px, py, pz); m.scale.set(sx, sy, sz);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m); meshes.push(m);
    } else {
      _m.compose(_p.set(px, py, pz), _q.identity(), _s.set(sx, sy, sz));
      addToBatch(geo, _m, color);
    }
  };
  // A tiny gap round every brick so you can see where one ends and the next begins
  put(GEO.box, x, y + h / 2, z, Math.max(0.02, w - 0.025), Math.max(0.02, h - 0.012), Math.max(0.02, d - 0.025));
  if (opts.studs !== false) {
    const nx = Math.max(1, Math.round(w / U)), nz = Math.max(1, Math.round(d / U));
    if (nx * nz <= 64) {
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        put(GEO.stud, x - w / 2 + (i + 0.5) * (w / nx), y + h + U * 0.09, z - d / 2 + (k + 0.5) * (d / nz), 1, 1, 1);
      }
    }
  }
  return meshes;
}

// ---------- Ground: a giant green baseplate, studs and all ----------
function studTexture(base, size) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  // shadow under the stud, then the stud with a shiny top
  x.fillStyle = "rgba(0,0,0,0.22)"; x.beginPath(); x.arc(35, 36, 20, 0, 7); x.fill();
  x.fillStyle = base; x.beginPath(); x.arc(32, 32, 19, 0, 7); x.fill();
  const g = x.createRadialGradient(26, 25, 2, 32, 32, 19);
  g.addColorStop(0, "rgba(255,255,255,0.28)"); g.addColorStop(0.5, "rgba(255,255,255,0.06)"); g.addColorStop(1, "rgba(0,0,0,0.12)");
  x.fillStyle = g; x.beginPath(); x.arc(32, 32, 19, 0, 7); x.fill();
  x.strokeStyle = "rgba(255,255,255,0.2)"; x.lineWidth = 1.5; x.beginPath(); x.arc(32, 32, 17.5, Math.PI * 0.9, Math.PI * 1.6); x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(size / U, size / U);
  t.anisotropy = 8;
  return t;
}
const ISLAND = 240;
// Nature is smooth and natural; only things people built are made of bricks
function natTexture(base, marks, size, px) {
  const c = document.createElement("canvas");
  c.width = c.height = px || 256;
  const x = c.getContext("2d"), S = c.width;
  x.fillStyle = base; x.fillRect(0, 0, S, S);
  (marks || []).forEach(([col, n, r0, r1, shape]) => {
    x.fillStyle = col; x.strokeStyle = col;
    for (let i = 0; i < n; i++) {
      const px = Math.random() * S, py = Math.random() * S, r = r0 + Math.random() * (r1 - r0);
      for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
        const X = px + ox, Y = py + oy;
        if (X < -r * 3 || X > S + r * 3 || Y < -r * 3 || Y > S + r * 3) continue;
        if (shape === "blade") { x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (Math.random() - 0.5) * r, Y - r * 2); x.stroke(); }
        else if (shape === "wave") { x.lineWidth = 2; x.beginPath(); x.arc(X, Y, r, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
        else { x.beginPath(); x.ellipse(X, Y, r, r * 0.8, i, 0, 7); x.fill(); }
      }
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(size / 8, size / 8);
  t.anisotropy = 8;
  return t;
}
const GRASS_MARKS = [["#4f9a33", 260, 3, 9], ["#6cb848", 200, 2, 7], ["#3f8a2a", 400, 3, 6, "blade"], ["#7cc456", 200, 2, 5, "blade"]];
const ground = new THREE.Mesh(new THREE.PlaneGeometry(ISLAND, ISLAND), new THREE.MeshLambertMaterial({ map: natTexture("#5aa83c", GRASS_MARKS, ISLAND) }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);
const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshPhongMaterial({ map: natTexture("#2b86d6", [["#5aaaf0", 60, 8, 16, "wave"], ["#1f6fc0", 60, 10, 20, "wave"]], 900), shininess: 60, specular: 0x334455 }));
water.rotation.x = -Math.PI / 2; water.position.y = -0.15;
scene.add(water);
// Sandy edge
const sand = new THREE.Mesh(new THREE.PlaneGeometry(ISLAND + 14, ISLAND + 14), new THREE.MeshLambertMaterial({ map: natTexture("#ead7a0", [["#d8c088", 300, 2, 5], ["#f4e6b8", 200, 1, 4]], ISLAND + 10) }));
sand.rotation.x = -Math.PI / 2; sand.position.y = -0.05;
scene.add(sand);

function pathStrip(x0, z0, x1, z1, w) {
  const len = Math.hypot(x1 - x0, z1 - z0);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshLambertMaterial({ map: studTexture("#a0a5a9", Math.max(w, len)), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  p.material.map.repeat.set(w / U, len / U);
  p.rotation.x = -Math.PI / 2;
  p.rotation.z = Math.atan2(x1 - x0, z1 - z0);
  p.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2);
  p.receiveShadow = true;
  scene.add(p);
}

// ---------- Things you bump into ----------
const colliders = [];
const keepClear = [];   // spots where trees and rocks must not grow (gold bricks, eggs...)   // {x0, x1, z0, z1}
function solid(x, z, w, d) { const c = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }; colliders.push(c); return c; }
function pushOut(p, r) {
  colliders.forEach(c => {
    if (c.off) return;
    const nx = Math.max(c.x0, Math.min(c.x1, p.x)), nz = Math.max(c.z0, Math.min(c.z1, p.z));
    const dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d > 0.0001) { p.x = nx + dx / d * r; p.z = nz + dz / d * r; }
      else { const l = p.x - c.x0, ri = c.x1 - p.x, t = p.z - c.z0, b = c.z1 - p.z, m = Math.min(l, ri, t, b);
        if (m === l) p.x = c.x0 - r; else if (m === ri) p.x = c.x1 + r; else if (m === t) p.z = c.z0 - r; else p.z = c.z1 + r; }
    }
  });
  const lim = ISLAND / 2 - 1;
  p.x = Math.max(-lim, Math.min(lim, p.x)); p.z = Math.max(-lim, Math.min(lim, p.z));
}

// ---------- Building blocks for the scenery ----------
const WALL_COLORS = { tan: [0xe4cd9e, 0xe4cd9e], grey: [0xa0a5a9, 0x6c6e68], white: [0xf4f4f4, 0xf4f4f4], red: [0xc91a09, 0xc91a09], wood: [0x7c503a, 0x582a12] };
function wall(x0, z0, x1, z1, rows, kind, y0) {
  const cols = WALL_COLORS[kind] || WALL_COLORS.tan;
  const len = Math.hypot(x1 - x0, z1 - z0), along = x1 - x0 !== 0;
  const bl = U * 4;
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bl / 2 : 0;
    for (let s = -off; s < len - 0.01; s += bl) {
      const a = Math.max(0, s), b = Math.min(len, s + bl);
      if (b - a < 0.05) continue;
      const m = (a + b) / 2, w = b - a - 0.02;
      const cx = x0 + (x1 - x0) * m / len, cz = z0 + (z1 - z0) * m / len;
      const col = cols[(r + Math.round(s / bl)) % 2];
      brick(cx, (y0 || 0) + r * BH, cz, along ? w : U * 2, BH, along ? U * 2 : w, col, { studs: r === rows - 1 });
    }
  }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  solid(cx, cz, along ? len : U * 2 + 0.2, along ? U * 2 + 0.2 : len);
}
function tree(x, z, s) {
  s = s || 1;
  for (let i = 0; i < 4; i++) brick(x, i * BH * s, z, U * 2 * s, BH * s, U * 2 * s, 0x7a4e22, { studs: false });
  const greens = [0x2f8a2a, 0x3aa032, 0x268022];
  [[6, 4], [5, 5], [4, 6], [2, 7]].forEach(([n, r], k) => brick(x, (r) * BH * s, z, U * n * s, BH * s, U * n * s, greens[k % 3], { studs: k === 3 }));
  solid(x, z, U * 2 * s, U * 2 * s);
}
function palm(x, z) {
  for (let i = 0; i < 7; i++) brick(x + Math.sin(i * 0.4) * 0.15, i * BH, z, U * 1.5, BH, U * 1.5, 0x8a6a3a, { studs: false });
  [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2; brick(x + Math.cos(a) * 0.9, 7 * BH, z + Math.sin(a) * 0.9, Math.abs(Math.cos(a)) > 0.5 ? U * 5 : U * 2, BH * 0.5, Math.abs(Math.cos(a)) > 0.5 ? U * 2 : U * 5, 0x3aa032); });
  solid(x, z, 0.7, 0.7);
}
// ---------- Natural (not brick) scenery: merged by colour so it draws fast ----------
const natBatch = {};
const natMats = {};
const nmat = c => natMats[c] || (natMats[c] = c === 0xfffffe ? new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9aa4b0 }) : new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, flatShading: true }));
const NGEO = { rock: new THREE.DodecahedronGeometry(1, 0), leaf: new THREE.IcosahedronGeometry(1, 1), cone: new THREE.ConeGeometry(1, 1, 7), trunk: new THREE.CylinderGeometry(0.75, 1, 1, 7), blade: new THREE.ConeGeometry(1, 1, 3), cyl: new THREE.CylinderGeometry(1, 1, 1, 9), sph: new THREE.SphereGeometry(1, 8, 6) };
const _e = new THREE.Euler();
function nat(geo, x, y, z, sx, sy, sz, color, rx, ry, rz) {
  _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)), _s.set(sx, sy, sz));
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(_m);
  (natBatch[color] = natBatch[color] || []).push(g);
}
function flushNature() {
  Object.keys(natBatch).forEach(color => {
    const list = natBatch[color];
    let n = 0; list.forEach(g => n += g.attributes.position.count);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    let o = 0;
    list.forEach(g => { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    const mesh = new THREE.Mesh(geo, nmat(+color));
    mesh.castShadow = +color !== 0xfffffe; mesh.receiveShadow = +color !== 0xfffffe;
    scene.add(mesh);
    delete natBatch[color];
  });
}
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (a, b) => a + Math.random() * (b - a);
const LEAVES = [0x3f8f2f, 0x4a9a35, 0x357a28];
function natTree(x, z, s, col) {
  s = s || 1;
  nat(NGEO.trunk, x, 1.1 * s, z, 0.28 * s, 2.2 * s, 0.28 * s, 0x6b4a2b);
  const c = col || pick(LEAVES);
  nat(NGEO.leaf, x, 2.9 * s, z, 1.5 * s, 1.2 * s, 1.5 * s, c, 0, rnd(0, 3));
  nat(NGEO.leaf, x + 0.7 * s, 2.4 * s, z + 0.3 * s, 1.0 * s, 0.85 * s, 1.0 * s, c, 0, rnd(0, 3));
  nat(NGEO.leaf, x - 0.6 * s, 2.5 * s, z - 0.4 * s, 1.0 * s, 0.85 * s, 1.0 * s, pick(LEAVES), 0, rnd(0, 3));
}
function pine(x, z, s) {
  s = s || 1;
  nat(NGEO.trunk, x, 0.6 * s, z, 0.22 * s, 1.2 * s, 0.22 * s, 0x5a3a22);
  [[1.3, 1.6, 1.8], [2.3, 1.25, 1.5], [3.2, 0.9, 1.3]].forEach(([y, r, h]) => nat(NGEO.cone, x, y * s, z, r * s, h * s, r * s, 0x2a6a35, 0, rnd(0, 3)));
}
function redwood(x, z, s) {
  s = s || 1;
  nat(NGEO.trunk, x, 4 * s, z, 0.5 * s, 8 * s, 0.5 * s, 0x7a3a22);
  [[6.5, 2.4, 3], [8.5, 2, 2.6], [10.3, 1.5, 2.2], [11.8, 0.9, 1.8]].forEach(([y, r, h]) => nat(NGEO.cone, x, y * s, z, r * s, h * s, r * s, pick([0x24603a, 0x2a6a35]), 0, rnd(0, 3)));
}
function jungleTree(x, z, s) {
  s = s || 1;
  const lean = rnd(-0.15, 0.15);
  nat(NGEO.trunk, x, 2.2 * s, z, 0.3 * s, 4.4 * s, 0.3 * s, 0x5e4630, lean, 0, lean);
  const tx = x + Math.sin(lean) * 2.2 * s, tz = z - Math.sin(lean) * 2.2 * s;
  [[0, 4.6, 0, 2.2], [1.2, 4.0, 0.6, 1.4], [-1.1, 4.1, -0.5, 1.5], [0.3, 3.8, -1.2, 1.2]].forEach(([ox, oy, oz, r]) =>
    nat(NGEO.leaf, tx + ox * s, oy * s, tz + oz * s, r * s, r * 0.55 * s, r * s, pick([0x1f6a26, 0x2d7a2a, 0x23752f]), 0, rnd(0, 3)));
  for (let i = 0; i < 3; i++) nat(NGEO.cyl, tx + rnd(-1.4, 1.4) * s, 3 * s, tz + rnd(-1.4, 1.4) * s, 0.04, 1.8 * s, 0.04, 0x3f7a2a);
}
function palmTree(x, z, s) {
  s = s || 1;
  const lx = rnd(-0.5, 0.5), lz = rnd(-0.5, 0.5);
  for (let i = 0; i < 6; i++) { const f = i / 6; nat(NGEO.trunk, x + lx * f * f * 2, (0.5 + i * 0.8) * s, z + lz * f * f * 2, 0.22 * s, 0.85 * s, 0.22 * s, i % 2 ? 0x8a6a40 : 0x7a5a35); }
  const tx = x + lx * 2, tz = z + lz * 2, ty = 5 * s;
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; nat(NGEO.leaf, tx + Math.sin(a) * 1.3 * s, ty - 0.2 * s, tz + Math.cos(a) * 1.3 * s, 0.35 * s, 0.08 * s, 1.5 * s, pick([0x3a9a35, 0x2f8a2f]), 0.35, a, 0); }
  nat(NGEO.sph, tx, ty, tz, 0.35 * s, 0.3 * s, 0.35 * s, 0x6a4a2a);
}
function fern(x, z, s, col) {
  s = s || 1;
  const c = col || pick([0x3f9a35, 0x4aa83a, 0x358a30]);
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + rnd(0, 0.5); nat(NGEO.leaf, x + Math.sin(a) * 0.6 * s, 0.35 * s, z + Math.cos(a) * 0.6 * s, 0.18 * s, 0.05 * s, 0.75 * s, c, -0.5, a, 0); }
}
function cycad(x, z, s) { s = s || 1; nat(NGEO.trunk, x, 0.5 * s, z, 0.3 * s, 1 * s, 0.3 * s, 0x6a5a3a); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; nat(NGEO.leaf, x + Math.sin(a) * 0.7 * s, 1.15 * s, z + Math.cos(a) * 0.7 * s, 0.16 * s, 0.05 * s, 0.85 * s, 0x2f8a2f, -0.45, a, 0); } }
function acacia(x, z, s) {
  s = s || 1;
  nat(NGEO.trunk, x, 1.2 * s, z, 0.18 * s, 2.4 * s, 0.18 * s, 0x6b4a2b);
  nat(NGEO.trunk, x + 0.5 * s, 2.6 * s, z, 0.1 * s, 1.2 * s, 0.1 * s, 0x6b4a2b, 0, 0, -0.7);
  nat(NGEO.trunk, x - 0.5 * s, 2.6 * s, z, 0.1 * s, 1.2 * s, 0.1 * s, 0x6b4a2b, 0, 0, 0.7);
  nat(NGEO.leaf, x, 3.3 * s, z, 2.6 * s, 0.45 * s, 2.2 * s, pick([0x6a8a2a, 0x5a7a25]), 0, rnd(0, 3));
}
function bushN(x, z, s, col) { s = s || 1; const c = col || pick(LEAVES); nat(NGEO.leaf, x, 0.45 * s, z, 0.8 * s, 0.6 * s, 0.8 * s, c, 0, rnd(0, 3)); nat(NGEO.leaf, x + 0.5 * s, 0.35 * s, z + 0.2 * s, 0.55 * s, 0.45 * s, 0.55 * s, c); }
function tuft(x, z, col, h) { h = h || 0.6; for (let k = 0; k < 4; k++) nat(NGEO.blade, x + rnd(-0.2, 0.2), h / 2, z + rnd(-0.2, 0.2), 0.06, h * rnd(0.7, 1.2), 0.06, col, rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3)); }
function boulder(x, z, s, col, hard) {
  nat(NGEO.rock, x, 0.1 * s, z, s * rnd(1, 1.3), s * rnd(0.7, 0.9), s * rnd(0.9, 1.2), col || pick([0x8a8580, 0x7a7570, 0x9a948c]), rnd(0, 1), rnd(0, 3), 0);
  if (hard) solid(x, z, s * 1.6, s * 1.6);
}
function mesa(x, z, r, h) {
  // A tall stripy rock tower, like in a desert canyon
  const cols = [0xb8562a, 0xcc6a35, 0xa84a25, 0xd27a40];
  const n = Math.ceil(h / 1.2);
  for (let i = 0; i < n; i++) nat(NGEO.cyl, x, i * 1.2 + 0.6, z, r * (1 - i * 0.04) * rnd(0.95, 1.05), 1.25, r * (1 - i * 0.04) * rnd(0.95, 1.05), cols[i % 4], 0, rnd(0, 3), 0);
  nat(NGEO.rock, x, n * 1.2, z, r * 0.8, 0.5, r * 0.8, 0xb8562a);
}
function deadTree(x, z, s) {
  s = s || 1;
  nat(NGEO.trunk, x, 1.4 * s, z, 0.2 * s, 2.8 * s, 0.2 * s, 0x3a2e28);
  [[0.6, 2.2, 0.8], [-0.7, 2.6, -0.9], [0.2, 2.9, 0.4]].forEach(([ox, oy, rz]) => nat(NGEO.trunk, x + ox * s * 0.6, oy * s, z, 0.07 * s, 1.3 * s, 0.07 * s, 0x3a2e28, 0, rnd(0, 3), rz));
}
function reeds(x, z) { for (let k = 0; k < 6; k++) { const ox = rnd(-0.4, 0.4), oz = rnd(-0.4, 0.4), h = rnd(1, 1.8); nat(NGEO.cyl, x + ox, h / 2, z + oz, 0.03, h, 0.03, 0x6a8a35); if (k < 3) nat(NGEO.cyl, x + ox, h, z + oz, 0.07, 0.3, 0.07, 0x6a4a2a); } }
function flower(x, z) { nat(NGEO.cyl, x, 0.2, z, 0.02, 0.4, 0.02, 0x3f8a2a); nat(NGEO.sph, x, 0.42, z, 0.12, 0.08, 0.12, pick([0xe83a3a, 0xf2d037, 0xf4a0c8, 0xffffff, 0xa060e0, 0xff8a20])); }

// A smooth patch of different ground for a biome
function groundPatch(a, base, marks) {
  const geo = a.x0 != null ? new THREE.PlaneGeometry(a.x1 - a.x0, a.z1 - a.z0) : new THREE.CircleGeometry(a.r, 40);
  const size = a.x0 != null ? Math.max(a.x1 - a.x0, a.z1 - a.z0) : a.r * 2;
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: natTexture(base, marks, size), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(a.x0 != null ? (a.x0 + a.x1) / 2 : a.x, 0.012, a.z0 != null ? (a.z0 + a.z1) / 2 : a.z);
  m.receiveShadow = true;
  scene.add(m);
}
// Random spots inside an area, away from the fence
function spotIn(a, edge) {
  edge = edge == null ? 2 : edge;
  if (a.x0 != null) return [rnd(a.x0 + edge, a.x1 - edge), rnd(a.z0 + edge, a.z1 - edge)];
  const ang = rnd(0, 6.283), r = Math.sqrt(Math.random()) * (a.r - edge);
  return [a.x + Math.cos(ang) * r, a.z + Math.sin(ang) * r];
}
// Moving bits of the world: lava glow, volcano smoke, rippling water
const worldFx = { smoke: [], lava: null, water: null, t: 0 };
function updateWorldFx(dt) {
  worldFx.t += dt;
  if (worldFx.lava) worldFx.lava.forEach(m => m.material.color.setHSL(0.06, 1, 0.5 + Math.sin(worldFx.t * 2) * 0.06));
  worldFx.smoke.forEach((s, i) => {
    s.userData.age += dt;
    const a = s.userData.age % 9;
    s.position.set(s.userData.x + Math.sin(a * 0.5 + i) * a * 0.4, s.userData.y + a * 2.2, s.userData.z + a * 0.6);
    s.scale.setScalar(1.5 + a * 0.6);
    s.material.opacity = 0.55 * (1 - a / 9);
  });
  if (worldFx.water) worldFx.water.offset.set(Math.sin(worldFx.t * 0.2) * 0.3, worldFx.t * 0.02);
}

// ---------- The biomes: every kind of dinosaur gets a home that suits it ----------
function buildBiomes() {
  const P = PLACES;
  // Gallimimus Field: grassy plains
  groundPatch(P.galli, "#8fbf4a", [["#a8cc58", 200, 3, 8], ["#7aa83a", 500, 3, 7, "blade"], ["#c8d070", 200, 2, 6, "blade"]]);
  for (let i = 0; i < 70; i++) { const [x, z] = spotIn(P.galli); tuft(x, z, pick([0x8aaa3a, 0xa8b84a]), rnd(0.5, 0.9)); }
  for (let i = 0; i < 4; i++) { const [x, z] = spotIn(P.galli, 3); natTree(x, z, rnd(0.9, 1.2)); }
  for (let i = 0; i < 4; i++) { const [x, z] = spotIn(P.galli); boulder(x, z, rnd(0.4, 0.8)); }
  // Triceratops: golden savanna with flat-topped trees
  groundPatch(P.trike, "#c8b052", [["#d8c068", 250, 3, 9], ["#a8903a", 500, 3, 7, "blade"], ["#e0cc78", 200, 2, 6, "blade"]]);
  for (let i = 0; i < 60; i++) { const [x, z] = spotIn(P.trike); tuft(x, z, pick([0xc0a040, 0xb09038]), rnd(0.5, 0.8)); }
  [[36, -7], [50, 6], [44, -2]].forEach(([x, z]) => acacia(x, z, rnd(1.1, 1.4)));
  for (let i = 0; i < 5; i++) { const [x, z] = spotIn(P.trike); boulder(x, z, rnd(0.5, 1), pick([0xa88a6a, 0x9a7a5a])); }
  // Raptors: thick dark jungle
  groundPatch(P.raptor, "#3f7a2a", [["#336a22", 300, 3, 9], ["#4f8a35", 300, 2, 6], ["#2a5a1e", 300, 3, 7, "blade"]]);
  for (let i = 0; i < 9; i++) { const [x, z] = spotIn(P.raptor, 3); jungleTree(x, z, rnd(1, 1.4)); }
  for (let i = 0; i < 28; i++) { const [x, z] = spotIn(P.raptor); fern(x, z, rnd(1, 1.6), pick([0x2f8a2f, 0x23752f])); }
  for (let i = 0; i < 6; i++) { const [x, z] = spotIn(P.raptor); bushN(x, z, rnd(0.8, 1.3), 0x23752f); }
  // Stegosaurus: fern forest
  groundPatch(P.stego, "#5a8a35", [["#4a7a2a", 300, 3, 9], ["#6a9a40", 200, 2, 6], ["#3f6f25", 300, 3, 6, "blade"]]);
  for (let i = 0; i < 24; i++) { const [x, z] = spotIn(P.stego); fern(x, z, rnd(1.2, 2)); }
  for (let i = 0; i < 8; i++) { const [x, z] = spotIn(P.stego); cycad(x, z, rnd(1, 1.6)); }
  for (let i = 0; i < 4; i++) { const [x, z] = spotIn(P.stego, 3); palmTree(x, z, rnd(0.9, 1.1)); }
  // Brachiosaurus Valley: giant redwood forest
  const valley = { x: 0, z: -40, r: 16 };
  groundPatch(valley, "#4f9a3a", [["#438a30", 300, 3, 9], ["#5aa842", 200, 2, 6], ["#3a7a28", 300, 3, 7, "blade"]]);
  [[-10, -34], [10, -46], [-7, -47], [12, -32], [-13, -42], [8, -28], [-5, -27], [14, -40]].forEach(([x, z]) => { redwood(x, z, rnd(0.9, 1.15)); solid(x, z, 1, 1); });
  for (let i = 0; i < 14; i++) { const [x, z] = spotIn(valley); if (Math.abs(x) > 3 && Math.abs(z + 50) > 3) fern(x, z, rnd(1, 1.6)); }
  // T. rex Kingdom: volcanic land, with a smoking volcano behind it
  groundPatch(P.trex, "#5a4a42", [["#4a3c36", 300, 3, 10], ["#2e2622", 200, 2, 5], ["#6a5a50", 200, 2, 6]]);
  for (let i = 0; i < 7; i++) { const [x, z] = spotIn(P.trex, 3); deadTree(x, z, rnd(1, 1.4)); }
  for (let i = 0; i < 12; i++) { const [x, z] = spotIn(P.trex); boulder(x, z, rnd(0.5, 1.3), pick([0x2e2826, 0x3a3230, 0x4a403a])); }
  worldFx.lava = [];
  const lavaMat = () => new THREE.MeshBasicMaterial({ color: 0xff6a10 });
  for (let i = 0; i < 6; i++) {
    const [x, z] = spotIn(P.trex, 4);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.25, rnd(2, 4)), lavaMat());
    l.rotation.set(-Math.PI / 2, 0, rnd(0, 3)); l.position.set(x, 0.03, z); scene.add(l); worldFx.lava.push(l);
  }
  const vx = 0, vz = -118;
  nat(new THREE.ConeGeometry(1, 1, 12, 1, true), vx, 9, vz, 18, 18, 18, 0x4a3c36);
  nat(NGEO.cyl, vx, 17.6, vz, 4.6, 0.8, 4.6, 0x3a302c);
  const crater = new THREE.Mesh(new THREE.CircleGeometry(4.2, 20), lavaMat()); crater.rotation.x = -Math.PI / 2; crater.position.set(vx, 18.05, vz); scene.add(crater); worldFx.lava.push(crater);
  [[0.4, 1], [2.2, 0.8], [4.1, 0.9]].forEach(([a, w]) => {
    const stream = new THREE.Mesh(new THREE.PlaneGeometry(w, 17), lavaMat());
    stream.position.set(vx + Math.sin(a) * 8.8, 9, vz + Math.cos(a) * 8.8);
    stream.lookAt(vx + Math.sin(a) * 30, 9 + 12, vz + Math.cos(a) * 30);
    stream.position.addScaledVector(new THREE.Vector3(Math.sin(a), 0.6, Math.cos(a)).normalize(), 0.35);
    scene.add(stream); worldFx.lava.push(stream);
  });
  solid(vx, vz, 26, 26);
  const vl = new THREE.PointLight(0xff6020, 1.2, 40); vl.position.set(vx, 21, vz); scene.add(vl);
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(NGEO.sph, new THREE.MeshLambertMaterial({ color: 0xe8e4e0, emissive: 0x555555, transparent: true, opacity: 0.4, depthWrite: false }));
    s.userData = { x: vx, y: 19, z: vz, age: i * 1.5 };
    scene.add(s); worldFx.smoke.push(s);
  }
  // Carnivore Canyon: red rock desert
  groundPatch(P.carn, "#c8783a", [["#b8682e", 300, 3, 10], ["#d88a4a", 250, 2, 7], ["#a85a28", 150, 1, 3]]);
  [[-79, -40, 2.2, 9], [-79, -26, 2.8, 12], [-78, -10, 2, 8], [-79, 1, 2.4, 10], [-66, -42, 1.6, 6]].forEach(([x, z, r, h]) => mesa(x, z, r, h));
  for (let i = 0; i < 12; i++) { const [x, z] = spotIn(P.carn); boulder(x, z, rnd(0.5, 1.2), pick([0xa84a25, 0xb8562a, 0x8a3e20])); }
  for (let i = 0; i < 8; i++) { const [x, z] = spotIn(P.carn); bushN(x, z, rnd(0.4, 0.7), 0x8a8a3a); }
  // Spinosaurus Lagoon: swamp with a big pool, reeds and lily pads
  groundPatch(P.lagoon, "#4a6a3a", [["#3f5e30", 300, 3, 10], ["#5a7a45", 200, 2, 6], ["#6a5a3a", 120, 3, 8]]);
  const lx = P.lagoon.x + 1, lz = P.lagoon.z - 2;
  [[lx - 7.5, lz - 4], [lx + 7, lz + 6], [lx - 6, lz + 8], [lx + 7.5, lz - 8], [lx, lz + 9.5], [lx - 2, lz - 9]].forEach(([x, z]) => reeds(x, z));
  for (let i = 0; i < 8; i++) { const a = rnd(0, 6.28), r = rnd(1, 5.5); nat(NGEO.cyl, lx + Math.cos(a) * r, 0.06, lz + Math.sin(a) * r, rnd(0.3, 0.5), 0.02, rnd(0.3, 0.5), 0x3a8a35); }
  [[P.lagoon.x0 + 2.5, P.lagoon.z0 + 3], [P.lagoon.x1 - 2.5, P.lagoon.z1 - 3], [P.lagoon.x1 - 3, P.lagoon.z0 + 3]].forEach(([x, z]) => jungleTree(x, z, 1.1));
  for (let i = 0; i < 6; i++) { const [x, z] = spotIn(P.lagoon); if (Math.hypot(x - lx, z - lz) > 8) fern(x, z, 1.2, 0x4a7a30); }
  // Deep Forest: giant trees, ferns, mushrooms and mossy logs
  const F = P.forest;
  groundPatch(F, "#2f5a25", [["#264d1e", 350, 3, 10], ["#3a6a2c", 250, 2, 7], ["#4a3a28", 120, 2, 6], ["#1f4218", 300, 3, 6, "blade"]]);
  for (let i = 0; i < 12; i++) { const [x, z] = spotIn(F, 3); redwood(x, z, rnd(0.8, 1.2)); }
  for (let i = 0; i < 10; i++) { const [x, z] = spotIn(F, 3); pine(x, z, rnd(1.6, 2.4)); }
  for (let i = 0; i < 8; i++) { const [x, z] = spotIn(F, 3); jungleTree(x, z, rnd(1.1, 1.5)); }
  for (let i = 0; i < 45; i++) { const [x, z] = spotIn(F); fern(x, z, rnd(1.2, 2.2), pick([0x2f7a2a, 0x23652a, 0x3a8a30])); }
  for (let i = 0; i < 14; i++) { const [x, z] = spotIn(F); const s = rnd(0.5, 1.1); nat(NGEO.cyl, x, 0.25 * s, z, 0.08 * s, 0.5 * s, 0.08 * s, 0xf4f0e0); nat(NGEO.sph, x, 0.55 * s, z, 0.32 * s, 0.18 * s, 0.32 * s, pick([0xc91a09, 0xe86a20])); }
  for (let i = 0; i < 6; i++) { const [x, z] = spotIn(F, 4); const a = rnd(0, 3); nat(NGEO.cyl, x, 0.45, z, 0.45, rnd(4, 7), 0.45, 0x5e4630, Math.PI / 2, a, 0); nat(NGEO.leaf, x, 0.85, z, 0.6, 0.2, 1.6, 0x3a7a28, 0, a, 0); }
  for (let i = 0; i < 8; i++) { const [x, z] = spotIn(F); boulder(x, z, rnd(0.6, 1.2), pick([0x5a6a50, 0x6a7560])); }
  // Aviary cliffs: rocky ground and tall stone spires for the flying reptiles
  const av = { x: P.aviary.x, z: P.aviary.z, r: 8.6 };
  groundPatch(av, "#8a857a", [["#7a756a", 300, 3, 9], ["#9a958a", 200, 2, 6], ["#6a8a45", 80, 2, 5]]);
  [[0, 0, 7], [2.5, -1.5, 4.5], [-2, 2, 3.5]].forEach(([ox, oz, h]) => {
    for (let k = 0; k < h; k++) nat(NGEO.rock, av.x + ox + rnd(-0.2, 0.2), k * 0.9 + 0.4, av.z + oz + rnd(-0.2, 0.2), (1.4 - k * 0.12) * rnd(0.9, 1.1), 0.7, (1.3 - k * 0.12) * rnd(0.9, 1.1), pick([0x8a857a, 0x7a756a, 0x9a948c]), 0, rnd(0, 3), 0);
    nat(NGEO.leaf, av.x + ox, h * 0.9 + 0.2, av.z + oz, 0.6, 0.25, 0.6, 0x5a8a35);
  });
  solid(av.x, av.z, 2.5, 2.5);
  for (let i = 0; i < 10; i++) { const [x, z] = spotIn(av, 1); boulder(x, z, rnd(0.3, 0.7)); }
  // Fluffy clouds
  for (let i = 0; i < 16; i++) {
    const cx = rnd(-200, 200), cz = rnd(-200, 200), cy = rnd(45, 65), s = rnd(3, 6);
    for (let k = 0; k < 5; k++) nat(NGEO.leaf, cx + (k - 2) * s * 0.9, cy + Math.sin(k) * s * 0.3, cz + rnd(-1, 1) * s * 0.5, s * rnd(0.9, 1.4), s * rnd(0.6, 0.9), s * rnd(0.8, 1.1), 0xfffffe);
  }
  worldFx.water = water.material.map;
  // Dino Plains: flower meadow
  groundPatch(P.plains, "#7fbf4a", [["#8fcc58", 200, 3, 8], ["#6aaa3a", 300, 3, 7, "blade"], ["#ffffff", 60, 1, 2], ["#f2d037", 60, 1, 2]]);
  for (let i = 0; i < 70; i++) { const [x, z] = spotIn(P.plains, 1); flower(x, z); }
  [[P.plains.x + 8, P.plains.z - 6], [P.plains.x - 8, P.plains.z + 7]].forEach(([x, z]) => natTree(x, z, 1.3));
}
function rockPile(x, z) {
  brick(x, 0, z, U * 5, BH, U * 4, 0x8a9098); brick(x + 0.2, BH, z, U * 3, BH, U * 3, 0x9aa0a8);
  solid(x, z, U * 5, U * 4);
}

// Electric fence round a paddock, with an opening (gap) on one side
const fenceGlow = [];
function fence(x0, z0, x1, z1, gap, tall) {
  const h = tall ? 6 : 3;
  const sides = [[x0, z0, x1, z0, "n"], [x1, z0, x1, z1, "e"], [x1, z1, x0, z1, "s"], [x0, z1, x0, z0, "w"]];
  sides.forEach(([ax, az, bx, bz, name]) => {
    const len = Math.hypot(bx - ax, bz - az);
    const segs = [];
    if (gap && gap.side === name) {
      const g0 = gap.at - gap.w / 2, g1 = gap.at + gap.w / 2;
      segs.push([0, g0], [g1, len]);
    } else segs.push([0, len]);
    segs.forEach(([a, b]) => {
      if (b - a < 0.3) return;
      for (let s = a; s <= b + 0.01; s += 3) {
        const t = Math.min(s, b) / len;
        const px = ax + (bx - ax) * t, pz = az + (bz - az) * t;
        for (let k = 0; k < h / BH; k++) brick(px, k * BH, pz, U * 2, BH, U * 2, k % 3 === 2 ? 0xf0c020 : 0x6a7078, { studs: false });
        brick(px, h, pz, U * 2, BH * 0.5, U * 2, 0xf0c020);
      }
      // wires
      const t0 = a / len, t1 = b / len;
      const cx = ax + (bx - ax) * (t0 + t1) / 2, cz = az + (bz - az) * (t0 + t1) / 2, wl = b - a;
      const horiz = Math.abs(bx - ax) > Math.abs(bz - az);
      for (let k = 1; k <= (tall ? 5 : 3); k++) {
        const wire = new THREE.Mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0x000000 }));
        wire.scale.set(horiz ? wl : 0.05, 0.05, horiz ? 0.05 : wl);
        wire.position.set(cx, k * h / ((tall ? 5 : 3) + 1), cz);
        scene.add(wire);
        fenceGlow.push(wire);
      }
      solid(cx, cz, horiz ? wl : 0.5, horiz ? 0.5 : wl);
    });
  });
}

function textSign(text, w, h, bg, fg) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext("2d");
  x.fillStyle = bg || "#1e2a44"; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = fg || "#ffd23a"; x.textAlign = "center"; x.textBaseline = "middle";
  let size = Math.min(c.height * 0.6, 900 / Math.max(6, text.length));
  x.font = "bold " + size + "px 'Lilita One', Arial Black, sans-serif";
  x.fillText(text, c.width / 2, c.height / 2 + 4);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.5 }));
  return m;
}

// ================= The places in the park =================
const PLACES = {
  visitor: { x: 0, z: 28, name: "Visitor Centre" },
  ranger: { x: -36, z: 34, name: "Ranger Station" },
  lab: { x: 38, z: 38, name: "Hatchery Lab" },
  galli: { x: -45, z: -10, name: "Gallimimus Field", x0: -60, x1: -30, z0: -24, z1: 4 },
  trike: { x: 42, z: 0, name: "Triceratops Paddock", x0: 30, x1: 56, z0: -12, z1: 12 },
  raptor: { x: -42, z: -50, name: "Raptor Paddock", x0: -56, x1: -30, z0: -64, z1: -38 },
  brachio: { x: 0, z: -40, name: "Brachiosaurus Valley" },
  stego: { x: 44, z: -46, name: "Stegosaurus Meadow", x0: 32, x1: 58, z0: -60, z1: -34 },
  trex: { x: 0, z: -80, name: "T. rex Paddock", x0: -18, x1: 18, z0: -96, z1: -68 },
  power: { x: 58, z: -78, name: "Power Station" },
  gate: { x: 0, z: 70, name: "Main Gate" },
  carn: { x: -72, z: -20, name: "Carnivore Canyon", x0: -82, x1: -62, z0: -45, z1: 5 },
  lagoon: { x: 72, z: -10, name: "Spinosaurus Lagoon", x0: 62, x1: 82, z0: -28, z1: 8 },
  plains: { x: 70, z: 30, name: "Dino Plains", r: 9 },
  aviary: { x: -62, z: 52, name: "Aviary" },
  garage: { x: -50, z: 30, name: "Jeep Garage" },
  hotel: { x: 58, z: 62, name: "Brick Hotel" },
  forest: { x: -83, z: -80, name: "Deep Forest", x0: -100, x1: -66, z0: -100, z1: -60 },
  dock: { x: 38, z: 106, name: "Dino Dock" },
};
const inside = (p, a) => p.x > a.x0 && p.x < a.x1 && p.z > a.z0 && p.z < a.z1;

// A dinosaur skeleton on a stand, for the Visitor Centre
function skeletonDisplay(x, z) {
  brick(x, 0, z, 6.4, BH, 2.4, 0x1b2a34);
  solid(x, z, 6.4, 2.4);
  const s = new THREE.Group(), B = 0xf4f4f4;
  chain(s, [V3(-3, 1.5, 0), V3(-1.4, 1.75, 0), V3(0, 1.7, 0), V3(1.1, 2.0, 0), V3(1.8, 2.5, 0)], [0.04, 0.1, 0.13, 0.12, 0.1], B);
  for (let i = 0; i < 14; i++) { const t = i / 13; spike(s, B, 0.05, 0.28, -2.6 + t * 3.8, 1.75 + t * 0.25, 0); }
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42 - Math.abs(i - 3) * 0.04, 0.035, 6, 18), pmat(B)); r.rotation.y = Math.PI / 2; r.position.set(-0.3 + i * 0.24, 1.42, 0); s.add(r); }
  blob(s, B, 0.42, 0.26, 0.26, 2.15, 2.62, 0); blob(s, B, 0.4, 0.16, 0.2, 2.5, 2.54, 0);
  blob(s, B, 0.42, 0.07, 0.18, 2.4, 2.2, 0, 0, 0, -0.15);
  [1, -1].forEach(k => {
    blob(s, 0x1b2a34, 0.1, 0.1, 0.04, 2.1, 2.68, k * 0.25);
    for (let i = 0; i < 5; i++) spike(s, B, 0.03, 0.14, 2.3 + i * 0.12, 2.37, k * 0.14, Math.PI);
    chain(s, [V3(-0.4, 1.6, k * 0.25), V3(0, 1.1, k * 0.35), V3(-0.3, 0.75, k * 0.35), V3(0.1, 0.52, k * 0.35)], [0.12, 0.09, 0.07, 0.07], B);
    chain(s, [V3(0.95, 1.6, k * 0.3), V3(1.2, 1.4, k * 0.32), V3(1.4, 1.45, k * 0.3)], [0.05, 0.04, 0.03], B);
  });
  mergeGroup(s);
  const bone = new THREE.MeshPhongMaterial({ color: 0xf4ecd8, emissive: 0x6a6458, shininess: 20 });
  s.children.forEach(m => { if (m.material === pmat(B)) m.material = bone; });
  s.position.set(x, 0, z);
  scene.add(s);
}

function buildWorld() {
  // Paths
  pathStrip(0, 74, 0, -66, 4);
  pathStrip(-38, 30, 38, 30, 3.5);
  pathStrip(-28, -10, 28, -10, 3);
  pathStrip(-28, -50, 30, -50, 3);
  pathStrip(-28, 30, -28, -50, 3);
  pathStrip(28, 30, 28, -70, 3);
  pathStrip(28, -70, 58, -70, 3);
  pathStrip(0, 74, 0, 104, 4);
  pathStrip(-2, 104, 46, 104, 4);

  // Visitor Centre: big building with columns and a red roof
  const v = PLACES.visitor;
  wall(v.x - 9, v.z + 6, v.x + 9, v.z + 6, 8, "white");
  wall(v.x - 9, v.z - 4, v.x - 2.2, v.z - 4, 8, "white");
  wall(v.x + 2.2, v.z - 4, v.x + 9, v.z - 4, 8, "white");
  wall(v.x - 9, v.z - 4, v.x - 9, v.z + 6, 8, "white");
  wall(v.x + 9, v.z - 4, v.x + 9, v.z + 6, 8, "white");
  for (let i = 0; i < 4; i++) brick(v.x, 8 * BH + i * BH, v.z + 1, 19 - i * 3, BH, 11 - i * 2, i % 2 ? 0xb82820 : 0xc8302a, { studs: i === 3 });
  [-6, -3.5, 3.5, 6].forEach(x => { for (let k = 0; k < 8; k++) brick(v.x + x, k * BH, v.z - 5.2, U * 2, BH, U * 2, 0xf2f2ee, { studs: false }); solid(v.x + x, v.z - 5.2, 0.8, 0.8); });
  brick(v.x, 8 * BH, v.z - 5.2, 14, BH * 0.6, 1.2, 0xc8302a);
  const vs = textSign("VISITOR CENTRE", 8, 1.2); vs.position.set(v.x, 3.2, v.z - 4.25); scene.add(vs);
  // Inside: a big dinosaur skeleton display and a gift shop counter
  brick(v.x + 5, 0, v.z + 3, 4, BH * 2, 1.2, 0x8a5a2a); solid(v.x + 5, v.z + 3, 4, 1.2);
  const gs = textSign("GIFT SHOP", 3, 0.6, "#c8302a", "#fff"); gs.position.set(v.x + 5, 2.2, v.z + 2.3); scene.add(gs);

  skeletonDisplay(v.x - 4.6, v.z + 2.6);

  // Ranger Station: wooden hut
  const r = PLACES.ranger;
  wall(r.x - 4, r.z + 3, r.x + 4, r.z + 3, 6, "wood");
  wall(r.x - 4, r.z - 3, r.x - 1.2, r.z - 3, 6, "wood");
  wall(r.x + 1.2, r.z - 3, r.x + 4, r.z - 3, 6, "wood");
  wall(r.x - 4, r.z - 3, r.x - 4, r.z + 3, 6, "wood");
  wall(r.x + 4, r.z - 3, r.x + 4, r.z + 3, 6, "wood");
  for (let i = 0; i < 3; i++) brick(r.x, 6 * BH + i * BH, r.z, 9.5 - i * 2.5, BH, 7.5 - i * 2, 0x2f6a2a, { studs: i === 2 });
  const rs = textSign("RANGER STATION", 4.6, 0.7, "#2f6a2a", "#fff"); rs.position.set(r.x, 2.5, r.z - 3.25); scene.add(rs);
  // Hay barn
  wall(r.x + 9, r.z + 5, r.x + 15, r.z + 5, 5, "red"); wall(r.x + 9, r.z + 5, r.x + 9, r.z + 10, 5, "red"); wall(r.x + 15, r.z + 5, r.x + 15, r.z + 10, 5, "red");
  for (let i = 0; i < 2; i++) brick(r.x + 12, 5 * BH + i * BH, r.z + 7.5, 7 - i * 2.5, BH, 6 - i * 2, 0x7a4e22, { studs: i === 1 });

  // Hatchery Lab: white and blue
  const l = PLACES.lab;
  wall(l.x - 6, l.z + 5, l.x + 6, l.z + 5, 7, "white");
  wall(l.x - 6, l.z - 5, l.x - 1.5, l.z - 5, 7, "white");
  wall(l.x + 1.5, l.z - 5, l.x + 6, l.z - 5, 7, "white");
  wall(l.x - 6, l.z - 5, l.x - 6, l.z + 5, 7, "white");
  wall(l.x + 6, l.z - 5, l.x + 6, l.z + 5, 7, "white");
  for (let i = 0; i < 2; i++) brick(l.x, 7 * BH + i * BH, l.z, 13 - i * 3, BH, 11 - i * 3, 0x2a6ad0, { studs: i === 1 });
  const ls = textSign("HATCHERY", 4, 0.8, "#2a6ad0", "#fff"); ls.position.set(l.x, 2.8, l.z - 5.25); scene.add(ls);

  // Paddocks
  const P = PLACES;
  fence(P.galli.x0, P.galli.z0, P.galli.x1, P.galli.z1, { side: "s", at: 26, w: 4 });
  fence(P.trike.x0, P.trike.z0, P.trike.x1, P.trike.z1, null);
  fence(P.raptor.x0, P.raptor.z0, P.raptor.x1, P.raptor.z1, null, true);
  fence(P.stego.x0, P.stego.z0, P.stego.x1, P.stego.z1, null);
  fence(P.trex.x0, P.trex.z0, P.trex.x1, P.trex.z1, { side: "s", at: 18, w: 7 }, true);
  fence(P.carn.x0, P.carn.z0, P.carn.x1, P.carn.z1, null, true);
  fence(P.lagoon.x0, P.lagoon.z0, P.lagoon.x1, P.lagoon.z1, null);
  fence(P.forest.x0, P.forest.z0, P.forest.x1, P.forest.z1, null, true);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshPhongMaterial({ map: natTexture("#2b7ac0", [["#5aaaf0", 40, 6, 12, "wave"]], 14), shininess: 60, specular: 0x334455, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(P.lagoon.x + 1, 0.04, P.lagoon.z - 2); scene.add(pool);
  [["GALLIMIMUS FIELD", P.galli.x1 + 0.6, -14, Math.PI / 2], ["TRICERATOPS", P.trike.x0 - 0.6, 6, -Math.PI / 2], ["RAPTORS - DANGER!", P.raptor.x1 + 0.6, -44, Math.PI / 2],
   ["STEGOSAURUS", P.stego.x0 - 0.6, -40, -Math.PI / 2], ["T. REX KINGDOM", 7, P.trex.z1 + 0.7, Math.PI], ["CARNIVORE CANYON", P.carn.x1 + 0.6, -20, Math.PI / 2], ["SPINO LAGOON", P.lagoon.x0 - 0.6, -10, -Math.PI / 2], ["DEEP FOREST", P.forest.x1 + 0.6, -80, Math.PI / 2]].forEach(([t, x, z, ry]) => {
    const s = textSign(t, 4.4, 0.8); s.position.set(x, 2.2, z); s.rotation.y = ry + Math.PI; scene.add(s);
  });

  // Power station
  const pw = PLACES.power;
  wall(pw.x - 5, pw.z - 4, pw.x + 5, pw.z - 4, 5, "grey");
  wall(pw.x - 5, pw.z - 4, pw.x - 5, pw.z + 3, 5, "grey");
  wall(pw.x + 5, pw.z - 4, pw.x + 5, pw.z + 3, 5, "grey");
  const ps = textSign("POWER STATION", 4.4, 0.7, "#333", "#ffd23a"); ps.position.set(pw.x, 2.8, pw.z - 3.75); scene.add(ps);

  // Dino Dock: a wooden pier, a crane and shipping containers
  const dk = PLACES.dock;
  for (let z = 108; z < 132; z += 1.6) brick(dk.x + 8, 0, z, 4, BH * 0.5, 1.5, z % 3.2 < 1.6 ? 0x7c503a : 0x582a12, { studs: false });
  [[dk.x + 6.2, 112], [dk.x + 9.8, 112], [dk.x + 6.2, 122], [dk.x + 9.8, 122], [dk.x + 6.2, 130], [dk.x + 9.8, 130]].forEach(([x, z]) => brick(x, -1, z, 0.5, 1.4, 0.5, 0x582a12, { studs: false }));
  [[dk.x - 10, 98.4, 0xc91a09], [dk.x - 10, 95.6, 0x0055bf], [dk.x - 10, 97, 0x237841]].forEach(([x, z, c], i) => { brick(x, i === 2 ? BH * 5 : 0, z, 6, BH * 5, 2.6, c, {}); if (i < 2) solid(x, z, 6, 2.6); });
  for (let k = 0; k < 16; k++) brick(dk.x + 14, k * BH, 102, U * 3, BH, U * 3, k % 2 ? 0xf2cd37 : 0x1b2a34, { studs: false });
  for (let k = 0; k < 9; k++) brick(dk.x + 14 - k * 0.9 + 3, 16 * BH, 102, 0.9, BH, U * 2, k % 2 ? 0xf2cd37 : 0x1b2a34, { studs: k === 0 });
  solid(dk.x + 14, 102, 1.3, 1.3);
  const dsg = textSign("DINO DOCK", 4, 0.8, "#0055bf", "#ffffff"); dsg.position.set(dk.x, 2.4, 97.5); dsg.rotation.y = Math.PI; scene.add(dsg);
  for (let k = 0; k < 5; k++) [dk.x - 2.2, dk.x + 2.2].forEach(x => brick(x, k * BH, 97.6, U * 2, BH, U * 2, 0x7c503a, { studs: k === 4 }));

  // Trees, palms and rocks everywhere (but not on paths or in buildings)
  const busy = (x, z) => (Math.abs(z - 104) < 4.5 && x > -5 && x < 58) || keepClear.some(([kx, kz]) => Math.hypot(x - kx, z - kz) < 4) || Math.abs(x) < 4 || Math.abs(z - 30) < 4 || Math.abs(z + 10) < 3 || Math.abs(z + 50) < 3 || Math.abs(Math.abs(x) - 28) < 3 ||
    Object.values(PLACES).some(p => Math.hypot(x - p.x, z - p.z) < 13) || Object.values(PLACES).some(p => p.x0 != null && x > p.x0 - 2 && x < p.x1 + 2 && z > p.z0 - 2 && z < p.z1 + 2);
  let placed = 0, tries = 0;
  while (placed < 200 && tries < 5000) {
    tries++;
    const x = (Math.random() - 0.5) * (ISLAND - 8), z = (Math.random() - 0.5) * (ISLAND - 8);
    if (busy(x, z)) continue;
    const kind = Math.random();
    if (Math.abs(x) > ISLAND / 2 - 18 || Math.abs(z) > ISLAND / 2 - 18) { palmTree(x, z, rnd(0.9, 1.2)); solid(x, z, 0.6, 0.6); }
    else if (kind < 0.4) { natTree(x, z, rnd(0.9, 1.4)); solid(x, z, 0.7, 0.7); }
    else if (kind < 0.6) { pine(x, z, rnd(1, 1.6)); solid(x, z, 0.6, 0.6); }
    else if (kind < 0.8) bushN(x, z, rnd(0.7, 1.2));
    else boulder(x, z, rnd(0.6, 1.3), null, true);
    placed++;
  }
  // Big trees in Brachiosaurus Valley for the long necks
  buildBiomes();
  // A sprinkle of grass tufts and flowers all over the island
  for (let i = 0; i < 400; i++) { const x = rnd(-ISLAND / 2 + 4, ISLAND / 2 - 4), z = rnd(-ISLAND / 2 + 4, ISLAND / 2 - 4); if (!busy(x, z)) (i % 5 ? tuft(x, z, pick([0x4f9a33, 0x3f8a2a]), rnd(0.3, 0.6)) : flower(x, z)); }
  flushBatch();
  flushNature();
}

// ================= Smashable things =================
const breakables = [];
function addBreakable(x, z, kind) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  if (kind === "crate") {
    brick(0, 0, 0, U * 3, BH * 2, U * 3, 0x9a6a32, { parent: g });
    brick(0, BH * 0.9, 0, U * 3.1, BH * 0.25, U * 3.1, 0x6a4a22, { parent: g, studs: false });
  } else if (kind === "bush") {
    brick(0, 0, 0, U * 4, BH, U * 3, 0x2f9a2a, { parent: g });
    brick(0.1, BH, 0, U * 3, BH, U * 2, 0x3aa032, { parent: g });
    brick(-0.3, BH * 2, 0.1, U * 1, BH * 0.5, U * 1, 0xe03a3a, { parent: g });
  } else if (kind === "barrel") {
    const b = new THREE.Mesh(GEO.cyl, pmat(0x3a6ad0)); b.scale.set(0.5, 1.1, 0.5); b.position.y = 0.55; b.castShadow = true; g.add(b);
    const t = new THREE.Mesh(GEO.cyl, pmat(0xf0c020)); t.scale.set(0.52, 0.12, 0.52); t.position.y = 0.8; g.add(t);
  } else if (kind === "lamp") {
    for (let k = 0; k < 6; k++) brick(0, k * BH, 0, U, BH, U, 0x333a44, { parent: g, studs: false });
    const lamp = new THREE.Mesh(GEO.sph, new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0x000000 }));
    lamp.scale.set(0.3, 0.3, 0.3); lamp.position.y = 6 * BH + 0.2; g.add(lamp);
    g.userData.lamp = lamp;
  }
  scene.add(g);
  breakables.push({ g, kind, x, z, alive: true });
}

// Flying bricks when you smash something, and coins
const debris = [];
const coins = [];
const coinMat = { 1: new THREE.MeshPhongMaterial({ color: 0xc0c4cc, shininess: 90, specular: 0x8a7a50 }), 10: new THREE.MeshPhongMaterial({ color: 0xf0c030, shininess: 90, specular: 0x8a7a50 }), 100: new THREE.MeshPhongMaterial({ color: 0x3a8aff, shininess: 90, specular: 0x8a7a50 }) };
const coinGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16);
function spawnCoin(x, y, z, value) {
  const m = new THREE.Mesh(coinGeo, coinMat[value] || coinMat[1]);
  m.rotation.x = Math.PI / 2;
  m.position.set(x, y, z);
  scene.add(m);
  coins.push({ m, value, vx: (Math.random() - 0.5) * 4, vy: 4 + Math.random() * 3, vz: (Math.random() - 0.5) * 4, age: 0 });
}
function burst(x, y, z, colors, n) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(GEO.box, pmat(colors[i % colors.length]));
    m.scale.set(U * (1 + (i % 2)), BH * 0.6, U);
    m.position.set(x + (Math.random() - 0.5) * 0.6, y + Math.random() * 0.6, z + (Math.random() - 0.5) * 0.6);
    m.castShadow = true;
    scene.add(m);
    debris.push({ m, vx: (Math.random() - 0.5) * 6, vy: 3 + Math.random() * 5, vz: (Math.random() - 0.5) * 6, rx: Math.random() * 10, rz: Math.random() * 10, life: 2.2 });
  }
}
function updateDebris(dt) {
  debris.forEach(d => {
    d.life -= dt; d.vy -= 14 * dt;
    d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt;
    if (d.m.position.y < 0.1) { d.m.position.y = 0.1; d.vy *= -0.35; d.vx *= 0.6; d.vz *= 0.6; }
    d.m.rotation.x += d.rx * dt; d.m.rotation.z += d.rz * dt;
    if (d.life < 0.5) d.m.scale.multiplyScalar(0.93);
    if (d.life <= 0) scene.remove(d.m);
  });
  for (let i = debris.length - 1; i >= 0; i--) if (debris[i].life <= 0) debris.splice(i, 1);
}

// ================= Build piles: hold E and the bricks fly into place =================
const builds = {};
function makeBuild(id, x, z, parts, onDone) {
  const pile = new THREE.Group();
  pile.position.set(x, 0, z);
  const cols = [...new Set(parts.map(p => p[6]))];
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(GEO.box, pmat(cols[i % cols.length]));
    b.scale.set(U * 2, BH * 0.8, U * 2);
    b.position.set((Math.random() - 0.5) * 1.6, 0.2 + Math.random() * 0.3, (Math.random() - 0.5) * 1.6);
    b.rotation.set(Math.random(), Math.random() * 3, Math.random());
    b.castShadow = true;
    pile.add(b);
  }
  pile.visible = false;
  scene.add(pile);
  const target = new THREE.Group();
  scene.add(target);
  const pieces = parts.map(p => {
    const meshes = brick(p[0], p[1], p[2], p[3], p[4], p[5], p[6], { parent: target, studs: p[7] !== false });
    meshes.forEach(m => { m.userData.home = m.position.clone(); m.visible = false; });
    return meshes;
  });
  builds[id] = { id, x, z, pile, target, pieces, progress: 0, active: false, done: false, onDone, anims: [] };
  return builds[id];
}
function showBuild(id, on) {
  const b = builds[id];
  if (!b || b.done) return;
  b.active = on;
  b.pile.visible = on;
}
function finishBuild(b, instant) {
  b.done = true; b.active = false; b.pile.visible = false;
  b.pieces.forEach(ms => ms.forEach(m => { m.visible = true; m.position.copy(m.userData.home); }));
  if (b.onDone) b.onDone(instant);
}
// progress 0..1: each piece appears when its turn comes and flies from the pile
function stepBuild(b, amount) {
  const before = Math.floor(b.progress * b.pieces.length);
  b.progress = Math.min(1, b.progress + amount);
  const after = Math.floor(b.progress * b.pieces.length);
  for (let i = before; i < after; i++) {
    b.pieces[i].forEach(m => {
      m.visible = true;
      b.anims.push({ m, t: 0, from: new THREE.Vector3(b.x + (Math.random() - 0.5), 0.5, b.z + (Math.random() - 0.5)) });
    });
  }
  return b.progress >= 1;
}
function updateBuildAnims(dt) {
  Object.values(builds).forEach(b => {
    b.anims.forEach(a => {
      a.t = Math.min(1, a.t + dt * 4);
      const h = a.m.userData.home;
      a.m.position.set(a.from.x + (h.x - a.from.x) * a.t, a.from.y + (h.y - a.from.y) * a.t + Math.sin(a.t * Math.PI) * 2, a.from.z + (h.z - a.from.z) * a.t);
    });
    b.anims = b.anims.filter(a => a.t < 1);
    if (b.active) b.pile.children.forEach((c, i) => c.position.y = 0.25 + Math.abs(Math.sin(performance.now() / 200 + i)) * 0.15);
  });
}

// ---------- Glowing things to pick up, and beacons over objectives ----------
function glowItem(kind) {
  const g = new THREE.Group();
  if (kind === "egg") {
    const e = new THREE.Mesh(GEO.sph, plastic(0xf4ecd8)); e.scale.set(0.32, 0.42, 0.32); e.position.y = 0.45; g.add(e);
    [0x6a9a3a, 0x9a6a3a].forEach((c, i) => { const s = new THREE.Mesh(GEO.sph, plastic(c)); s.scale.setScalar(0.07); s.position.set(0.2 - i * 0.3, 0.5 + i * 0.1, 0.24); g.add(s); });
  } else if (kind === "berry") {
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(GEO.sph, plastic(0x8a2ad0)); s.scale.setScalar(0.18); s.position.set((i - 1) * 0.22, 0.35 + (i % 2) * 0.15, 0); g.add(s); }
  } else if (kind === "hay") {
    brick(0, 0, 0, U * 3, BH * 1.4, U * 2, 0xe8c050, { parent: g, studs: true });
  } else if (kind === "flare") {
    const s = new THREE.Mesh(GEO.cyl, plastic(0xd02a2a)); s.scale.set(0.08, 0.5, 0.08); s.position.y = 0.25; g.add(s);
  } else if (kind === "amber") {
    // Golden see-through amber with a tiny mosquito inside
    const m = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0xffa020, emissive: 0x7a3a00, shininess: 90, transparent: true, opacity: 0.72 })); m.scale.set(0.34, 0.44, 0.3); m.position.y = 0.55; g.add(m);
    const bug = new THREE.Mesh(GEO.sph, pmat(0x1b2a34)); bug.scale.set(0.05, 0.14, 0.05); bug.position.y = 0.55; bug.rotation.z = 0.5; g.add(bug);
    [-1, 1].forEach(s => { const wing = new THREE.Mesh(GEO.sph, pmat(0xf4f4f4)); wing.scale.set(0.12, 0.02, 0.05); wing.position.set(s * 0.1, 0.6, 0); g.add(wing); });
  } else if (kind === "gold") {
    brick(0, 0.2, 0, U * 2, BH, U * 2, 0xf0c030, { parent: g });
    g.children.forEach(m => { m.material = new THREE.MeshPhongMaterial({ color: 0xf0c030, shininess: 90, specular: 0x8a7a50, emissive: 0x6a4a00 }); });
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 24), new THREE.MeshBasicMaterial({ color: 0xffe060, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring);
  scene.add(g);
  return g;
}

const beacon = new THREE.Group();
{
  const c = new THREE.Mesh(GEO.cone, new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0x806000 }));
  c.scale.set(0.5, 0.9, 0.5); c.rotation.x = Math.PI; c.position.y = 0;
  beacon.add(c);
  scene.add(beacon);
}

function resize() {
  const w = view.clientWidth || 960, h = view.clientHeight || 540;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
