// Dino Dig Crew: the 3D dig site.
// The ground is a smooth sheet that sinks wherever you dig, and the
// skeleton is made of round 3D bones buried under it.

const PIT_W = 32, PIT_D = 20, RES = 0.25;
const NX = Math.round(PIT_W / RES) + 1, NZ = Math.round(PIT_D / RES) + 1;
const FLOOR = -2.4;
const REACH = 1.9;
const SKY = { badlands: 0x9fd0f0, dunes: 0xc4e4f6, frost: 0xd4e6f2, jungle: 0xa8dcc4, ash: 0x9a8a8c, amber: 0xf2cf98,
  fern: 0xb8e0c0, swamp: 0xa0b0a0, canyon: 0xf0c8a0, crystal: 0xd8e8ff, graveyard: 0x9e9aac };
// All the places sit side by side. The dig pit is always in the place you're standing in: OX is its middle.
let OX = 0;

const view = document.getElementById("dig");
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1.6, 0.05, 500);
const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6a4a30, 0.65);
const sun = new THREE.DirectionalLight(0xfff0d0, 0.95);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 140 });
sun.shadow.bias = -0.0006;
scene.add(hemi, sun, sun.target);

// ---------- Little helpers for building smooth shapes ----------
const G = {
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
  sph: new THREE.SphereGeometry(1, 18, 14),
  cone: new THREE.ConeGeometry(1, 1, 18),
  box: new THREE.BoxGeometry(1, 1, 1),
  rock: new THREE.IcosahedronGeometry(1, 2),
};
const mat = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.8 }, o || {}));
function part(geo, m, sx, sy, sz, x, y, z, parent) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.scale.set(sx, sy, sz);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (parent) parent.add(mesh);
  return mesh;
}
const UP = new THREE.Vector3(0, 1, 0);
function tube(a, b, r, m, parent) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length() || 0.001;
  const mesh = new THREE.Mesh(G.cyl, m);
  mesh.scale.set(r, len, r);
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = t => Math.max(0, Math.min(1, t));
const smooth = t => { t = clamp01(t); return t * t * (3 - 2 * t); };

function labelSprite(text, color) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const x = c.getContext("2d");
  x.font = "bold 34px Nunito, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.lineWidth = 7; x.strokeStyle = "#2b1d14"; x.strokeText(text, 128, 32);
  x.fillStyle = color || "#ffffff"; x.fillText(text, 128, 32);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
  s.scale.set(1.3, 0.33, 1);
  s.renderOrder = 20;
  return s;
}

// ================= The ground =================

const H = new Float32Array(NX * NZ);     // how high the ground is
const HMIN = new Float32Array(NX * NZ);  // you can't dig lower than this (bones rest on it)
const NOISE = new Float32Array(NX * NZ);
for (let i = 0; i < NOISE.length; i++) NOISE[i] = Math.random();
const tPos = new Float32Array(NX * NZ * 3), tCol = new Float32Array(NX * NZ * 3);
for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
  const i = iz * NX + ix;
  tPos[i * 3] = -PIT_W / 2 + ix * RES;
  tPos[i * 3 + 2] = -PIT_D / 2 + iz * RES;
}
const tIdx = [];
for (let iz = 0; iz < NZ - 1; iz++) for (let ix = 0; ix < NX - 1; ix++) {
  const a = iz * NX + ix, b = a + 1, c = a + NX, d = c + 1;
  tIdx.push(a, c, b, b, c, d);
}
const tGeo = new THREE.BufferGeometry();
tGeo.setAttribute("position", new THREE.BufferAttribute(tPos, 3));
tGeo.setAttribute("color", new THREE.BufferAttribute(tCol, 3));
tGeo.setIndex(tIdx);
const terrain = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
terrain.receiveShadow = true;
scene.add(terrain);
let stops = [];
let terrainDirty = false;
const tmpC = new THREE.Color();

function setStops(st) {
  stops = [[0, st.top], [0.18, st.layers[0]], [0.65, st.layers[1]], [1.35, st.layers[2]], [2.3, st.layers[3]]]
    .map(([d, c]) => [d, new THREE.Color(c)]);
}
function refreshVertex(i) {
  tPos[i * 3 + 1] = H[i];
  const depth = -H[i];
  let a = stops[stops.length - 1], b = a;
  for (let k = 0; k < stops.length; k++) if (depth <= stops[k][0]) { b = stops[k]; a = stops[Math.max(0, k - 1)]; break; }
  const t = a === b ? 0 : clamp01((depth - a[0]) / (b[0] - a[0]));
  tmpC.copy(a[1]).lerp(b[1], t);
  const n = 0.9 + NOISE[i] * 0.18;
  tCol[i * 3] = tmpC.r * n; tCol[i * 3 + 1] = tmpC.g * n; tCol[i * 3 + 2] = tmpC.b * n;
}
function flushTerrain() {
  if (!terrainDirty) return;
  tGeo.attributes.position.needsUpdate = true;
  tGeo.attributes.color.needsUpdate = true;
  tGeo.computeVertexNormals();
  tGeo.computeBoundingSphere();
  tGeo.computeBoundingBox();
  terrainDirty = false;
}

function heightAt(x, z) {
  x -= OX;
  const fx = (x + PIT_W / 2) / RES, fz = (z + PIT_D / 2) / RES;
  if (fx < 0 || fz < 0 || fx > NX - 1 || fz > NZ - 1) return 0;
  const ix = Math.min(NX - 2, Math.floor(fx)), iz = Math.min(NZ - 2, Math.floor(fz));
  const tx = fx - ix, tz = fz - iz, i = iz * NX + ix;
  return (H[i] * (1 - tx) + H[i + 1] * tx) * (1 - tz) + (H[i + NX] * (1 - tx) + H[i + NX + 1] * tx) * tz;
}

function forVerts(x, z, r, fn) {
  x -= OX;
  const ix0 = Math.max(1, Math.floor((x - r + PIT_W / 2) / RES)), ix1 = Math.min(NX - 2, Math.ceil((x + r + PIT_W / 2) / RES));
  const iz0 = Math.max(1, Math.floor((z - r + PIT_D / 2) / RES)), iz1 = Math.min(NZ - 2, Math.ceil((z + r + PIT_D / 2) / RES));
  for (let iz = iz0; iz <= iz1; iz++) for (let ix = ix0; ix <= ix1; ix++) {
    const d = Math.hypot(-PIT_W / 2 + ix * RES - x, -PIT_D / 2 + iz * RES - z);
    if (d <= r) fn(iz * NX + ix, d);
  }
}

// Scoop out a smooth bowl of dirt. Deeper rock is harder.
function digAt(x, z, r, amount) {
  const hard = SITES[state.site].hard;
  forVerts(x, z, r, (i, d) => {
    const f = 0.5 + 0.5 * Math.cos(Math.PI * d / r);
    const nh = Math.max(HMIN[i], H[i] - amount * f / (hard * (1 - H[i] * 0.35)));
    if (nh < H[i]) { H[i] = nh; refreshVertex(i); terrainDirty = true; }
  });
}

// The flat ground all round the pit (four pieces, leaving a hole for the pit)
const groundMat = mat(0xc4743f, { roughness: 1 });
const groundGroup = new THREE.Group();
const SIDE = (ZONE_W - PIT_W) / 2;
[[0, -PIT_D / 2 - 100, ZONE_W, 200], [0, PIT_D / 2 + 100, ZONE_W, 200], [-PIT_W / 2 - SIDE / 2, 0, SIDE, PIT_D], [PIT_W / 2 + SIDE / 2, 0, SIDE, PIT_D]].forEach(([x, z, w, d]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), groundMat);
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0, z); m.receiveShadow = true;
  groundGroup.add(m);
});
scene.add(groundGroup);

// ================= The bones =================

const boneMat = mat(0xf2e4c0, { roughness: 0.5 });
const crackMat = mat(0x9c855e, { roughness: 0.95 });
const socketMat = mat(0x3b2418);
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x60e8ff, transparent: true, opacity: 0.5, depthTest: false });
const boneGroup = new THREE.Group(), ghostGroup = new THREE.Group();
scene.add(boneGroup, ghostGroup);
let points = [];

function clearGroup(g) { while (g.children.length) g.remove(g.children[0]); }

function buildBones(d) {
  clearGroup(boneGroup); clearGroup(ghostGroup);
  points = [];
  HMIN.fill(FLOOR);
  const sp = SPECIES[d.sp], p = planOf(sp), box = planBox(p, false);
  const s = Math.min(sp.size * 0.33, 24 / box.w, 13 / box.h);
  const r0 = Math.max(0.08, s * 0.2);
  const cxp = (box.minx + box.maxx) / 2, czp = (box.miny + box.maxy) / 2;
  const ca = Math.cos(d.ang), sa = Math.sin(d.ang);
  const W = (px, py) => {
    const lx = (px - cxp) * s, lz = (py - czp) * s;
    return [OX + d.ox + lx * ca - lz * sa, d.oz + lx * sa + lz * ca];
  };
  const y = d.cy;
  const ghosted = new Set();
  // Legendary fossils have special bones: gold, opal, ice, jade, crystal...
  const sb = sp.bone;
  const special = sb && !sb.opal ? mat(sb.color, { metalness: sb.metal || 0, roughness: sb.see ? 0.15 : 0.35, emissive: sb.glow, emissiveIntensity: 0.6, transparent: !!sb.see, opacity: sb.see ? 0.8 : 1 }) : null;
  const OPALS = [0xffd0e8, 0xc8f0ff, 0xd8ffd0, 0xfff0c0, 0xe0d0ff].map(c => mat(c, { roughness: 0.2, metalness: 0.3, emissive: c, emissiveIntensity: 0.35 }));
  const BM = () => sb && sb.opal ? OPALS[Math.floor(Math.random() * OPALS.length)] : special || boneMat;
  const stampMin = (x, z, r, h) => forVerts(x, z, r, i => { HMIN[i] = Math.max(HMIN[i], h); });
  const addPoint = (x, z, r, meshes, seg) => {
    points.push({ x, z, y, r, meshes, seg, exposed: false, cracked: false });
    meshes.forEach(m => {
      if (ghosted.has(m)) return;
      ghosted.add(m);
      const g = new THREE.Mesh(m.geometry, ghostMat);
      g.position.copy(m.position); g.quaternion.copy(m.quaternion); g.scale.copy(m.scale);
      g.renderOrder = 10;
      ghostGroup.add(g);
    });
    stampMin(x, z, r + 0.15, y - r);
  };
  const V = (x, z) => new THREE.Vector3(x, y, z);
  const line = (pts, r) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = W(pts[i - 1][0], pts[i - 1][1]), [bx, bz] = W(pts[i][0], pts[i][1]);
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.55));
      for (let j = 0; j < n; j++) {
        const A = V(ax + (bx - ax) * j / n, az + (bz - az) * j / n);
        const B = V(ax + (bx - ax) * (j + 1) / n, az + (bz - az) * (j + 1) / n);
        const meshes = [tube(A, B, r, BM(), boneGroup), part(G.sph, BM(), r * 1.3, r * 1.3, r * 1.3, A.x, y, A.z, boneGroup)];
        if (i === pts.length - 1 && j === n - 1) meshes.push(part(G.sph, BM(), r * 1.4, r * 1.4, r * 1.4, B.x, y, B.z, boneGroup));
        addPoint((A.x + B.x) / 2, (A.z + B.z) / 2, r, meshes, [A.x, A.z, B.x, B.z]);
      }
    }
  };
  line(p.spine, r0 * 1.25);
  p.legs.forEach(l => line(l, r0 * 1.1));
  p.arms.forEach(l => line(l, r0 * 0.7));
  p.ribs.forEach(x => { const ys = spineYAt(p.spine, x); line([[x, ys + 0.2], [x - 0.4, ys + p.ribLen]], r0 * 0.55); });
  p.extras.forEach(e => {
    if (e.t === "horn" || e.t === "claw" || e.t === "crest") line(e.pts, r0 * 0.7);
    if (e.t === "sail") e.pts.forEach(q => line([[q[0], q[1]], [q[0], q[1] - q[2]]], r0 * 0.5));
    if (e.t === "frill") {
      const pts = [];
      for (let a = 0.85; a <= 1.851; a += 0.1) pts.push([e.x + Math.cos(Math.PI * a) * e.r, e.y + Math.sin(Math.PI * a) * e.r]);
      line(pts, r0 * 0.8);
    }
    if (e.t === "plate") {
      const [x, z] = W(e.x, e.y - e.s * 0.3);
      const m = part(G.sph, BM(), e.s * s * 0.3, r0 * 0.6, e.s * s * 0.5, x, y, z, boneGroup);
      m.rotation.y = -d.ang;
      addPoint(x, z, r0 * 0.6, [m]);
    }
    if (e.t === "club") {
      const [x, z] = W(e.x, e.y);
      addPoint(x, z, e.r * s, [part(G.sph, BM(), e.r * s, e.r * s * 0.8, e.r * s, x, y, z, boneGroup)]);
    }
  });
  // The skull
  const sk = p.skull;
  const [kx, kz] = W(sk.x, sk.y);
  const skull = part(G.sph, BM(), sk.rx * s, sk.ry * s * 0.7, sk.ry * s, kx, y, kz, boneGroup);
  skull.rotation.y = -d.ang;
  const [ex, ez] = W(sk.x - sk.rx * 0.3, sk.y - sk.ry * 0.1);
  const eye = part(G.sph, socketMat, sk.ry * s * 0.25, sk.ry * s * 0.2, sk.ry * s * 0.25, ex, y + sk.ry * s * 0.55, ez, boneGroup);
  const step = 0.45 / s;
  for (let gx = -sk.rx; gx <= sk.rx; gx += step) for (let gy = -sk.ry; gy <= sk.ry; gy += step) {
    if ((gx / sk.rx) ** 2 + (gy / sk.ry) ** 2 > 0.8) continue;
    const [x, z] = W(sk.x + gx, sk.y + gy);
    addPoint(x, z, sk.ry * s * 0.7, [skull, eye]);
  }
  d.total = points.length;
  (d.crack || []).forEach(i => { if (points[i]) crackPoint(points[i], false); });
}

function crackPoint(pt, fresh) {
  pt.cracked = true;
  pt.meshes.forEach(m => { if (m.material !== socketMat) m.material = crackMat; });
  if (fresh) {
    const d = dig();
    d.crack.push(points.indexOf(pt));
    sfx.crack();
    const now = performance.now() / 1000;
    if (now - crackToldAt > 6) { toast("Crack! You broke a bone. Switch to the brush near bones!"); crackToldAt = now; }
  }
}

function digInfo() {
  const d = dig();
  if (!d || !points.length) return { found: 0, total: 1, cond: 100 };
  const found = points.filter(p => p.exposed).length;
  const cracked = points.filter(p => p.cracked).length;
  return { found, total: points.length, cond: Math.max(0, Math.round(100 * (1 - cracked / points.length))) };
}

// The lowest you can dig at a spot (bones rest on it)
function minAt(x, z) {
  x -= OX;
  const fx = (x + PIT_W / 2) / RES, fz = (z + PIT_D / 2) / RES;
  const ix = Math.max(0, Math.min(NX - 2, Math.floor(fx))), iz = Math.max(0, Math.min(NZ - 2, Math.floor(fz)));
  const i = iz * NX + ix;
  return Math.max(HMIN[i], HMIN[i + 1], HMIN[i + NX], HMIN[i + NX + 1]);
}
// A bone counts as found once you can clearly see it, or once the dirt round it can't go any lower
function uncovered(pt) {
  const h = heightAt(pt.x, pt.z);
  return h <= pt.y + pt.r * 0.6 || h <= minAt(pt.x, pt.z) + 0.05;
}

function checkExposure() {
  let changed = false;
  points.forEach(pt => {
    if (!pt.exposed && uncovered(pt)) { pt.exposed = true; changed = true; }
  });
  if (changed) checkDone();
}

function newDigData(siteId) {
  return {
    sp: pickSpecies(siteId),
    ox: (Math.random() - 0.5) * 6, oz: (Math.random() - 0.5) * 3,
    ang: (Math.random() - 0.5) * 0.7 + (Math.random() < 0.5 ? 0 : Math.PI),
    cy: -(0.85 + Math.random() * 0.45),
    crack: [], done: false, h: null, total: 0,
  };
}

// Copy the ground into the save
function worldSync() {
  const d = dig();
  if (!d || !worldReady) return;
  const out = new Array(H.length);
  for (let i = 0; i < H.length; i++) out[i] = Math.round(H[i] * 100);
  d.h = out;
}

// ================= The Bone Map =================
// A map of the pit seen from above: the whole skeleton, so you know where to dig.
// Bones you've uncovered are solid, bones still buried are dotted.
function drawBoneMap(cv) {
  const c = cv.getContext("2d"), W = cv.width, Hh = cv.height;
  // Zoom in on the skeleton
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  points.forEach(pt => {
    x0 = Math.min(x0, pt.x); x1 = Math.max(x1, pt.x); z0 = Math.min(z0, pt.z); z1 = Math.max(z1, pt.z);
  });
  const pad = 1.5;
  const k = Math.min(W / (x1 - x0 + pad * 2), Hh / (z1 - z0 + pad * 2));
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const X = x => W / 2 + (x - cx) * k, Z = z => Hh / 2 + (z - cz) * k;
  const edge = (x, z) => [Math.max(6, Math.min(W - 6, X(x))), Math.max(6, Math.min(Hh - 6, Z(z)))];
  const st = site();
  c.fillStyle = st.layers[2]; c.fillRect(0, 0, W, Hh);
  // Holes you've dug, blurred together so they look like smooth patches
  const hc = drawBoneMap.holes || (drawBoneMap.holes = document.createElement("canvas"));
  hc.width = W; hc.height = Hh;
  const hx = hc.getContext("2d");
  hx.fillStyle = "#1a0e06";
  for (let iz = 0; iz < NZ; iz += 2) for (let ix = 0; ix < NX; ix += 2) {
    if (H[iz * NX + ix] < -0.1) { hx.beginPath(); hx.arc(X(OX - PIT_W / 2 + ix * RES), Z(-PIT_D / 2 + iz * RES), k * RES * 1.6, 0, 7); hx.fill(); }
  }
  c.save(); c.filter = "blur(4px)"; c.globalAlpha = 0.45; c.drawImage(hc, 0, 0); c.restore();
  c.strokeStyle = "#ff8a3a"; c.lineWidth = 1.5;
  c.strokeRect(X(OX - PIT_W / 2), Z(-PIT_D / 2), PIT_W * k, PIT_D * k);
  c.lineCap = "round";
  [false, true].forEach(found => {
    points.forEach(pt => {
      if (pt.exposed !== found) return;
      c.strokeStyle = c.fillStyle = found ? (pt.cracked ? "#c8b080" : "#fff4d8") : "rgba(255,244,216,0.55)";
      c.setLineDash(found ? [] : [3, 3]);
      if (pt.seg) {
        c.lineWidth = Math.max(2, pt.r * 2.2 * k);
        c.beginPath(); c.moveTo(X(pt.seg[0]), Z(pt.seg[1])); c.lineTo(X(pt.seg[2]), Z(pt.seg[3])); c.stroke();
      } else {
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(X(pt.x), Z(pt.z), Math.max(2.5, 0.32 * k), 0, 7);
        found ? c.fill() : c.stroke();
      }
    });
  });
  c.setLineDash([]);
  // Your crew and you
  crew.forEach(w => {
    const [px, pz] = edge(w.x, w.z);
    c.fillStyle = w.kind === "raptor" ? "#ff9a7a" : "#8ad0ff";
    c.beginPath(); c.arc(px, pz, 3.5, 0, 7); c.fill();
  });
  const [mx, mz] = edge(me.x, me.z);
  c.fillStyle = "#ffd23a"; c.strokeStyle = "#2b1d14"; c.lineWidth = 2;
  c.beginPath(); c.arc(mx, mz, 5, 0, 7); c.fill(); c.stroke();
  // Which way you're looking
  c.strokeStyle = "#ffd23a";
  c.beginPath(); c.moveTo(mx, mz); c.lineTo(mx - Math.sin(camYaw) * 12, mz - Math.cos(camYaw) * 12); c.stroke();
}

// ================= Scenery =================

const sceneryGroup = new THREE.Group();
scene.add(sceneryGroup);
const zoneGroups = {}, zoneGrounds = {};
const fires = [];
const gateGroup = new THREE.Group();
scene.add(gateGroup);
let worldBuilt = false;

// Build every place once, side by side
function buildWorld() {
  SITE_ORDER.forEach((id, i) => {
    const g = new THREE.Group();
    g.position.x = zoneX(id);
    sceneryGroup.add(g);
    zoneGroups[id] = g;
    buildZone(id, g);
    // Plain ground for this place (hidden while its pit is the one you're in). The ends stretch further.
    const w = ZONE_W + (i === 0 || i === SITE_ORDER.length - 1 ? 300 : 0);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, 400), mat(SITES[id].top, { roughness: 1 }));
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(zoneX(id) + (i === 0 ? -150 : i === SITE_ORDER.length - 1 ? 150 : 0), 0, 0);
    plane.receiveShadow = true;
    scene.add(plane);
    zoneGrounds[id] = plane;
  });
  worldBuilt = true;
}

// Fences in front of places you haven't paid for, and a welcome arch for ones you have
function buildGates() {
  clearGroup(gateGroup);
  SITE_ORDER.forEach((id, i) => {
    if (i === 0) return;
    const st = SITES[id], x = zoneX(id) - ZONE_W / 2;
    const wood = mat(0x6a4a2a);
    if (state.owned[id]) {
      [-6, 6].forEach(z => part(G.cyl, wood, 0.18, 4.5, 0.18, x, 2.25, z, gateGroup));
      part(G.box, wood, 0.3, 0.3, 12.6, x, 4.4, 0, gateGroup);
      [1, -1].forEach(side => {
        const b = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshStandardMaterial({ map: signTexture(side > 0 ? st.name : SITES[SITE_ORDER[i - 1]].name) }));
        b.position.set(x - side * 0.17, 3.7, 0); b.rotation.y = -side * Math.PI / 2; gateGroup.add(b);
      });
    } else {
      const red = mat(0xc8282a), white = mat(0xf4f4ee);
      for (let z = -34; z <= 34; z += 3) part(G.cyl, wood, 0.1, 1.6, 0.1, x, 0.8, z, gateGroup);
      [0.6, 1.2].forEach((y, k) => tube(new THREE.Vector3(x, y, -34), new THREE.Vector3(x, y, 34), 0.05, k ? red : white, gateGroup));
      // A barrier across the path with a big sign
      for (let z = -5; z < 5; z += 1) part(G.box, z % 2 ? red : white, 0.2, 0.3, 1, x - 0.3, 1.0, z + 0.5, gateGroup);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshStandardMaterial({ map: lockTexture(st) }));
      sign.position.set(x - 0.35, 2.4, 0); sign.rotation.y = -Math.PI / 2; gateGroup.add(sign);
      [-1.6, 1.6].forEach(z => part(G.cyl, wood, 0.08, 3.4, 0.08, x - 0.3, 1.7, z, gateGroup));
    }
  });
}
function lockTexture(st) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "#fff3d0"; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = "#c8282a"; x.lineWidth = 14; x.strokeRect(7, 7, 498, 242);
  x.fillStyle = "#2b1d14"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = "bold 40px Nunito, sans-serif"; x.fillText("🔒 " + st.name, 256, 70);
  x.font = "bold 34px Nunito, sans-serif"; x.fillStyle = "#2f6a2a"; x.fillText("Truck permit: $" + st.cost.toLocaleString(), 256, 140);
  x.font = "26px Nunito, sans-serif"; x.fillStyle = "#5a3a22"; x.fillText("Walk up and press P to buy", 256, 200);
  return new THREE.CanvasTexture(c);
}

// Build one place's scenery into group S (in the place's own coordinates: its pit is at x = 0)
function buildZone(id, S) {
  const st = SITES[id];
  const rnd = (a, b) => a + Math.random() * (b - a);
  // Somewhere inside this place, away from the pit, the camp and the path between places
  const spot = (minR, maxR) => {
    for (;;) {
      const x = rnd(-ZONE_W / 2 + 3, ZONE_W / 2 - 3);
      const z = (Math.random() < 0.5 ? -1 : 1) * rnd(Math.max(14, minR * 0.5), Math.max(20, maxR));
      if (z > 10 && z < 36) continue;
      if (Math.abs(z) < PIT_D / 2 + 3 && Math.abs(x) < PIT_W / 2 + 3) continue;
      return [x, z];
    }
  };
  const rock = (x, z, s, color) => {
    const m = part(G.rock, mat(color, { roughness: 1 }), s * rnd(0.8, 1.4), s * rnd(0.5, 0.9), s * rnd(0.8, 1.3), x, s * 0.2, z, S);
    m.rotation.y = Math.random() * 6;
  };
  for (let i = 0; i < 26; i++) { const [x, z] = spot(20, 70); rock(x, z, rnd(0.4, 1.6), st.boulder); }

  if (id === "badlands") {
    for (let i = 0; i < 9; i++) {
      const [x, z] = spot(45, 110), h = rnd(8, 20), r = rnd(5, 12);
      part(G.cyl, mat(st.layers[1], { roughness: 1 }), r, h, r * 0.9, x, h / 2, z, S);
      part(G.cyl, mat(st.layers[0], { roughness: 1 }), r * 1.02, h * 0.25, r * 0.92, x, h * 0.87, z, S);
    }
  }
  if (id === "dunes") {
    for (let i = 0; i < 14; i++) { const [x, z] = spot(35, 120); part(G.sph, mat(st.layers[0], { roughness: 1 }), rnd(8, 18), rnd(2, 5), rnd(6, 12), x, 0, z, S); }
    for (let i = 0; i < 12; i++) {
      const [x, z] = spot(20, 60), c = mat(0x5a8a3a), h = rnd(1.5, 3);
      part(G.cyl, c, 0.25, h, 0.25, x, h / 2, z, S); part(G.sph, c, 0.25, 0.25, 0.25, x, h, z, S);
      part(G.cyl, c, 0.15, 0.8, 0.15, x + 0.45, h * 0.6, z, S); part(G.cyl, c, 0.15, 0.5, 0.15, x + 0.25, h * 0.45, z, S).rotation.z = Math.PI / 2;
    }
  }
  if (id === "frost") {
    for (let i = 0; i < 30; i++) {
      const [x, z] = spot(22, 80), h = rnd(4, 9);
      part(G.cyl, mat(0x5a3a22), 0.25, 1.5, 0.25, x, 0.75, z, S);
      for (let k = 0; k < 3; k++) {
        part(G.cone, mat(0x2f5a44), h * (0.32 - k * 0.07), h * 0.45, h * (0.32 - k * 0.07), x, 1.5 + k * h * 0.25 + h * 0.2, z, S);
        part(G.cone, mat(0xffffff), h * (0.18 - k * 0.04), h * 0.15, h * (0.18 - k * 0.04), x, 1.5 + k * h * 0.25 + h * 0.38, z, S);
      }
    }
  }
  if (id === "jungle") {
    for (let i = 0; i < 34; i++) {
      const [x, z] = spot(22, 75), h = rnd(5, 11);
      part(G.cyl, mat(0x6a4a2a), 0.3, h, 0.3, x, h / 2, z, S);
      const leaf = mat(i % 2 ? 0x3f8a3a : 0x2f7a40);
      for (let k = 0; k < 4; k++) part(G.sph, leaf, rnd(1.8, 3), rnd(1.2, 2), rnd(1.8, 3), x + rnd(-1.5, 1.5), h + rnd(-0.5, 1), z + rnd(-1.5, 1.5), S);
    }
    const river = new THREE.Mesh(new THREE.PlaneGeometry(ZONE_W, 14), mat(0x4a9ac0, { roughness: 0.2, metalness: 0.1 }));
    river.rotation.x = -Math.PI / 2; river.position.set(0, 0.02, -42); S.add(river);
  }
  if (id === "ash") {
    part(G.cone, mat(0x3a3030, { roughness: 1 }), 60, 45, 60, 20, 22, -150, S);
    part(G.sph, mat(0xff6a2a, { emissive: 0xff4a10, emissiveIntensity: 1 }), 8, 3, 8, 20, 44, -150, S);
    for (let i = 0; i < 14; i++) {
      const [x, z] = spot(22, 70);
      const m = part(G.box, mat(0xff6a2a, { emissive: 0xff5010, emissiveIntensity: 0.9 }), rnd(2, 5), 0.05, 0.25, x, 0.02, z, S);
      m.rotation.y = Math.random() * 3;
    }
  }
  if (id === "amber") {
    for (let i = 0; i < 22; i++) {
      const [x, z] = spot(20, 60), h = rnd(1, 3.5);
      const m = part(new THREE.OctahedronGeometry(1, 0), mat(0xffb030, { emissive: 0xc06a00, emissiveIntensity: 0.6, roughness: 0.2, transparent: true, opacity: 0.85 }), h * 0.35, h, h * 0.35, x, h * 0.6, z, S);
      m.rotation.z = rnd(-0.4, 0.4);
    }
    for (let i = 0; i < 8; i++) { const [x, z] = spot(40, 90); part(G.rock, mat(0x6a4a2a, { roughness: 1 }), rnd(8, 14), rnd(10, 22), rnd(8, 14), x, 4, z, S); }
  }

  if (id === "fern") {
    for (let i = 0; i < 26; i++) {
      const [x, z] = spot(18, 60), h = rnd(2, 5);
      part(G.cyl, mat(0x5a4a2a), 0.18, h, 0.18, x, h / 2, z, S);
      for (let k = 0; k < 7; k++) {
        const f = part(G.sph, mat(k % 2 ? 0x4a9a3a : 0x3a8a40), 1.6, 0.08, 0.35, x, h, z, S);
        f.rotation.y = k * 0.9; f.rotation.z = -0.35; f.position.x += Math.cos(k * 0.9) * 1.2; f.position.z -= Math.sin(k * 0.9) * 1.2;
      }
    }
    for (let i = 0; i < 40; i++) { const [x, z] = spot(14, 50); part(G.cone, mat(0x4aa040), rnd(0.4, 0.9), rnd(0.6, 1.3), rnd(0.4, 0.9), x, 0.4, z, S); }
  }
  if (id === "swamp") {
    for (let i = 0; i < 12; i++) {
      const [x, z] = spot(16, 55);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(rnd(2, 5), 24), mat(0x3a5a4a, { roughness: 0.15, metalness: 0.2 }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.03, z); S.add(pool);
      for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.CircleGeometry(0.35, 12), mat(0x5a9a3a)); p.rotation.x = -Math.PI / 2; p.position.set(x + rnd(-1.5, 1.5), 0.05, z + rnd(-1.5, 1.5)); S.add(p); }
    }
    for (let i = 0; i < 18; i++) {
      const [x, z] = spot(16, 60), h = rnd(4, 8), wood = mat(0x4a3a2a);
      part(G.cyl, wood, 0.25, h, 0.25, x, h / 2, z, S);
      for (let k = 0; k < 3; k++) {
        const y0 = h * (0.5 + k * 0.15), a = rnd(0, 6);
        tube(new THREE.Vector3(x, y0, z), new THREE.Vector3(x + Math.cos(a) * 1.8, y0 + 1.2, z + Math.sin(a) * 1.8), 0.08, wood, S);
      }
    }
  }
  if (id === "canyon") {
    [-1, 1].forEach(side => {
      for (let i = 0; i < 6; i++) {
        const h = rnd(18, 30), x = -ZONE_W / 2 + 5 + i * 10;
        part(G.cyl, mat(i % 2 ? st.layers[0] : st.layers[1], { roughness: 1 }), rnd(6, 9), h, rnd(5, 8), x, h / 2, side * rnd(48, 60), S);
        part(G.cyl, mat(st.layers[2], { roughness: 1 }), 7, h * 0.15, 6, x, h * 0.3, side * rnd(48, 60), S);
      }
    });
  }
  if (id === "crystal") {
    for (let i = 0; i < 30; i++) {
      const [x, z] = spot(15, 60), h = rnd(0.8, 3.5);
      const col = [0x80c0ff, 0xb090ff, 0xa0f0ff][i % 3];
      const m = part(new THREE.OctahedronGeometry(1, 0), mat(col, { emissive: col, emissiveIntensity: 0.35, roughness: 0.15, transparent: true, opacity: 0.85 }), h * 0.3, h, h * 0.3, x, h * 0.55, z, S);
      m.rotation.z = rnd(-0.5, 0.5);
    }
    for (let i = 0; i < 5; i++) {
      const x = -ZONE_W / 2 + 6 + i * 12, h = rnd(25, 40);
      part(G.cone, mat(0x8a9ab8, { roughness: 1 }), rnd(10, 15), h, rnd(10, 15), x, h / 2, -rnd(70, 90), S);
      part(G.cone, mat(0xffffff, { roughness: 0.8 }), 5, h * 0.3, 5, x, h * 0.86, -rnd(70, 90), S);
    }
  }
  if (id === "graveyard") {
    const bone = mat(0xe8dcc0, { roughness: 0.6 });
    for (let i = 0; i < 10; i++) {
      const [x, z] = spot(18, 55), r = rnd(2, 4);
      for (let k = 0; k < 4; k++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.18, 8, 20, Math.PI), bone);
        rib.position.set(x + k * 0.9, 0, z); rib.rotation.y = Math.PI / 2; rib.castShadow = true; S.add(rib);
      }
    }
    for (let i = 0; i < 6; i++) { const [x, z] = spot(20, 50); part(G.sph, bone, rnd(1.5, 2.5), rnd(1, 1.5), rnd(1, 1.6), x, 0.6, z, S); }
  }

  // Your camp, just south of the pit
  [[-8, 27, 0xd0603a], [8, 28, 0x3a8ac0]].forEach(([x, z, col]) => {
    part(G.sph, mat(col, { roughness: 0.7 }), 1.8, 1.5, 1.6, x, 0, z, S);
    part(G.sph, mat(0x2b1d14), 0.5, 0.8, 0.3, x, 0, z - 1.45, S);
  });
  part(G.cyl, mat(0x5a3a22), 0.6, 0.2, 0.6, 0, 0.1, 29, S);
  const fire = part(G.cone, mat(0xffa030, { emissive: 0xff6010, emissiveIntensity: 1 }), 0.35, 0.8, 0.35, 0, 0.55, 29, S);
  fires.push(fire);
  part(G.cyl, mat(0x8a5a2a), 0.45, 0.8, 0.45, 3.2, 0.4, 25, S);
  part(G.cyl, mat(0x8a5a2a), 0.45, 0.8, 0.45, 4.1, 0.4, 25.4, S);
  const sign = new THREE.Group(); sign.position.set(-4, 0, 11.2); S.add(sign);
  part(G.cyl, mat(0x6a4a2a), 0.07, 1.6, 0.07, 0, 0.8, 0, sign);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.7), new THREE.MeshStandardMaterial({ map: signTexture(st.name) }));
  board.position.set(0, 1.5, 0.08); sign.add(board);

  // Stakes and string round the pit, like real paleontologists use
  const stake = mat(0xd8b070), string = mat(0xff8a3a);
  const corners = [];
  for (let x = -PIT_W / 2; x <= PIT_W / 2; x += 4) corners.push([x, -PIT_D / 2], [x, PIT_D / 2]);
  for (let z = -PIT_D / 2 + 4; z < PIT_D / 2; z += 4) corners.push([-PIT_W / 2, z], [PIT_W / 2, z]);
  corners.forEach(([x, z]) => part(G.cyl, stake, 0.05, 0.7, 0.05, x, 0.35, z, S));
  const e = 0.6;
  [[-PIT_W / 2, -PIT_D / 2, PIT_W / 2, -PIT_D / 2], [-PIT_W / 2, PIT_D / 2, PIT_W / 2, PIT_D / 2], [-PIT_W / 2, -PIT_D / 2, -PIT_W / 2, PIT_D / 2], [PIT_W / 2, -PIT_D / 2, PIT_W / 2, PIT_D / 2]]
    .forEach(([a, b, c, d]) => tube(new THREE.Vector3(a, e, b), new THREE.Vector3(c, e, d), 0.012, string, S));
}

function signTexture(text) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 160;
  const x = c.getContext("2d");
  x.fillStyle = "#8a5a2a"; x.fillRect(0, 0, 512, 160);
  x.strokeStyle = "#5a3a1a"; x.lineWidth = 10; x.strokeRect(5, 5, 502, 150);
  x.fillStyle = "#fff3d0"; x.font = "bold 46px Nunito, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(text, 256, 80);
  return new THREE.CanvasTexture(c);
}

// ================= People and raptors =================

function makePerson(c) {
  const g = new THREE.Group(), u = {};
  const shirt = mat(c.shirt), pants = mat(c.pants || 0x7a5a3a), skin = mat(0xe8b890), boot = mat(0x4a3020), hat = mat(c.hat), dark = mat(0x1a1008), band = mat(0x5a3a22);
  [["L", 0.1], ["R", -0.1]].forEach(([s, x]) => {
    const leg = new THREE.Group(); leg.position.set(x, 0.9, 0); g.add(leg);
    part(G.cyl, pants, 0.085, 0.82, 0.085, 0, -0.41, 0, leg);
    part(G.sph, boot, 0.1, 0.075, 0.16, 0, -0.85, 0.04, leg);
    u["leg" + s] = leg;
  });
  part(G.sph, pants, 0.2, 0.13, 0.16, 0, 0.93, 0, g);
  part(G.cyl, shirt, 0.21, 0.58, 0.17, 0, 1.2, 0, g);
  part(G.sph, shirt, 0.21, 0.11, 0.17, 0, 1.49, 0, g);
  part(G.cyl, band, 0.214, 0.05, 0.174, 0, 0.95, 0, g);
  // The shirt pocket where the Fossil Book lives
  part(G.box, mat(new THREE.Color(c.shirt).multiplyScalar(0.8)), 0.12, 0.13, 0.03, -0.1, 1.33, 0.165, g);
  part(G.box, mat(new THREE.Color(c.shirt).multiplyScalar(0.7)), 0.13, 0.035, 0.035, -0.1, 1.4, 0.17, g);
  part(G.sph, mat(c.pack || 0x8a5a2a), 0.17, 0.22, 0.1, 0, 1.25, -0.2, g);
  part(G.cyl, skin, 0.06, 0.1, 0.06, 0, 1.56, 0, g);
  part(G.sph, skin, 0.16, 0.17, 0.16, 0, 1.71, 0, g);
  part(G.sph, dark, 0.024, 0.03, 0.02, 0.06, 1.73, 0.146, g);
  part(G.sph, dark, 0.024, 0.03, 0.02, -0.06, 1.73, 0.146, g);
  part(G.sph, skin, 0.03, 0.03, 0.03, 0, 1.69, 0.165, g);
  part(G.cyl, hat, 0.31, 0.025, 0.31, 0, 1.83, 0, g);
  part(G.cyl, hat, 0.17, 0.15, 0.17, 0, 1.91, 0, g);
  part(G.cyl, band, 0.173, 0.035, 0.173, 0, 1.86, 0, g);
  [["L", 0.27], ["R", -0.27]].forEach(([s, x]) => {
    const arm = new THREE.Group(); arm.position.set(x, 1.47, 0); g.add(arm);
    part(G.sph, shirt, 0.07, 0.07, 0.07, 0, 0, 0, arm);
    part(G.cyl, shirt, 0.06, 0.3, 0.06, 0, -0.15, 0, arm);
    const fore = new THREE.Group(); fore.position.y = -0.3; arm.add(fore);
    part(G.cyl, skin, 0.05, 0.28, 0.05, 0, -0.14, 0, fore);
    part(G.sph, skin, 0.055, 0.055, 0.055, 0, -0.3, 0, fore);
    const hand = new THREE.Group(); hand.position.y = -0.3; fore.add(hand);
    u["arm" + s] = arm; u["fore" + s] = fore; u["hand" + s] = hand;
  });
  // Tools in the right hand
  const wood = mat(0x8a5a2a), metal = mat(0x9aa0a8, { metalness: 0.6, roughness: 0.35 });
  const pick = new THREE.Group(); u.handR.add(pick);
  part(G.cyl, wood, 0.025, 0.7, 0.025, 0, 0, 0.28, pick).rotation.x = Math.PI / 2;
  const h1 = part(G.cone, metal, 0.04, 0.26, 0.04, 0, 0.13, 0.6, pick);
  const h2 = part(G.cone, metal, 0.04, 0.26, 0.04, 0, -0.13, 0.6, pick); h2.rotation.x = Math.PI;
  const brush = new THREE.Group(); u.handR.add(brush);
  part(G.cyl, wood, 0.02, 0.3, 0.02, 0, 0, 0.12, brush).rotation.x = Math.PI / 2;
  part(G.cyl, mat(0xd8b878), 0.06, 0.12, 0.025, 0, 0, 0.32, brush).rotation.x = Math.PI / 2;
  const dyn = new THREE.Group(); u.handR.add(dyn);
  part(G.cyl, mat(0xc8282a), 0.045, 0.24, 0.045, 0, 0, 0.08, dyn).rotation.x = Math.PI / 2;
  u.tools = { pick, brush, dynamite: dyn };
  g.userData = u;
  return g;
}

function setTool3d(m, t) {
  const u = m.userData;
  Object.keys(u.tools).forEach(k => u.tools[k].visible = k === t);
}

function posePerson(m, o) {
  const u = m.userData;
  const w = o.moving ? Math.sin(o.phase) * 0.6 : 0;
  u.legL.rotation.x = w; u.legR.rotation.x = -w;
  u.armL.rotation.set(-w * 0.8, 0, -0.08); u.foreL.rotation.x = -0.2;
  if (o.swing >= 0) {
    const s = o.swing;
    const ang = s < 0.4 ? lerp(-0.5, -2.9, s / 0.4) : lerp(-2.9, -0.7, (s - 0.4) / 0.6);
    u.armR.rotation.set(ang, 0, 0.1); u.foreR.rotation.x = -0.25;
  } else if (o.brush) {
    u.armR.rotation.set(-0.8 + Math.sin(o.t * 14) * 0.25, 0, 0.12); u.foreR.rotation.x = -0.5;
  } else {
    u.armR.rotation.set(w * 0.8, 0, 0.08); u.foreR.rotation.x = -0.35;
  }
}

function makeAlive(sp, len) {
  const p = planOf(sp), box = planBox(p, true);
  const s = len / box.w;
  const g = new THREE.Group(), inner = new THREE.Group();
  inner.rotation.y = -Math.PI / 2;
  g.add(inner);
  const skinM = mat(sp.color), darkM = mat(new THREE.Color(sp.color).multiplyScalar(0.7)), backM = mat(sp.color2, { side: THREE.DoubleSide }), ivory = mat(0xefe4c8);
  const cx = (box.minx + box.maxx) / 2;
  const P = (x, y, z) => new THREE.Vector3((x - cx) * s, (box.maxy - y) * s, z);
  const maxW = Math.max(...p.spine.map(q => q[2]));
  const zoff = maxW * s * 0.28;
  const chain = (pts, m, z, thin) => {
    for (let i = 1; i < pts.length; i++) {
      const a = P(pts[i - 1][0], pts[i - 1][1], z), b = P(pts[i][0], pts[i][1], z);
      const ra = Math.max(0.01, pts[i - 1][2] * s / 2) * (thin || 1), rb = Math.max(0.01, pts[i][2] * s / 2) * (thin || 1);
      tube(a, b, (ra + rb) / 2, m, inner);
      part(G.sph, m, ra, ra, ra, a.x, a.y, a.z, inner);
      if (i === pts.length - 1) part(G.sph, m, rb, rb, rb, b.x, b.y, b.z, inner);
    }
  };
  const flat = pts => {
    const shape = new THREE.Shape();
    pts.forEach((q, i) => { const v = P(q[0], q[1], 0); i ? shape.lineTo(v.x, v.y) : shape.moveTo(v.x, v.y); });
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), backM);
    m.castShadow = true; inner.add(m);
  };
  chain(p.spine, skinM, 0);
  const half = p.legs.length >= 2 ? p.legs.length / 2 : 0;
  p.legs.forEach((l, i) => chain(l, i < half ? darkM : skinM, i < half ? -zoff : zoff));
  p.arms.forEach(a => { chain(a, skinM, zoff * 0.8); chain(a, darkM, -zoff * 0.8); });
  const sk = p.skull, kp = P(sk.x, sk.y, 0);
  part(G.sph, skinM, sk.rx * s, sk.ry * s, sk.ry * s * 0.8, kp.x, kp.y, 0, inner);
  const ep = P(sk.x - sk.rx * 0.3, sk.y - sk.ry * 0.25, 0), er = Math.max(0.015, sk.ry * s * 0.2);
  [1, -1].forEach(side => part(G.sph, mat(0x1a1008), er, er, er, ep.x, ep.y, side * sk.ry * s * 0.62, inner));
  p.extras.forEach(e => {
    if (e.t === "horn" || e.t === "claw") chain(e.pts.map(q => [q[0], q[1], e.w]), ivory, 0, 0.8);
    if (e.t === "crest") chain(e.pts.map(q => [q[0], q[1], e.w]), backM, 0);
    if (e.t === "club") { const c = P(e.x, e.y, 0); part(G.sph, darkM, e.r * s, e.r * s, e.r * s, c.x, c.y, 0, inner); }
    if (e.t === "sail") flat([[e.pts[0][0], e.pts[0][1]]].concat(e.pts.map(q => [q[0], q[1] - q[2]]), [[e.pts[e.pts.length - 1][0], e.pts[e.pts.length - 1][1]]]));
    if (e.t === "wing") flat(e.pts);
    if (e.t === "plate") flat([[e.x - e.s / 2, e.y + 0.4], [e.x, e.y - e.s], [e.x + e.s / 2, e.y + 0.4]]);
    if (e.t === "frill") {
      const pts = [[e.x, e.y]];
      for (let a = 0.85; a <= 1.851; a += 0.1) pts.push([e.x + Math.cos(Math.PI * a) * e.r, e.y + Math.sin(Math.PI * a) * e.r]);
      flat(pts);
    }
  });
  return g;
}

// ================= You, your crew, and everything moving =================

const me = { x: 0, z: 13, y: 0, yaw: Math.PI, phase: 0, moving: false, swing: -1, brushT: 0, model: makePerson({ shirt: 0x5f8a46, hat: 0xc8a060, pants: 0x7a5a3a, pack: 0xa0522d }) };
scene.add(me.model);
const youLabel = labelSprite("You", "#ffd23a");
youLabel.position.y = 2.3;
me.model.add(youLabel);

let crew = [];
function rebuildWorkers() {
  crew.forEach(w => scene.remove(w.model));
  const old = crew;
  crew = [];
  state.team.forEach(t => {
    const c = CREW.find(c => c.id === t.id);
    const o = old.find(w => w.id === t.id);
    const model = makePerson({ shirt: c.shirt, hat: c.hat });
    setTool3d(model, "brush");
    const lab = labelSprite(c.name); lab.position.y = 2.3; model.add(lab);
    crew.push({ id: t.id, kind: "person", model, x: o ? o.x : OX + lerp(-6, 6, Math.random()), z: o ? o.z : 12, phase: Math.random() * 6, target: null, speed: c.id === "lena" ? 4 : 2.6 });
  });
  state.pack.forEach(r => {
    const id = "raptor" + r.id;
    const o = old.find(w => w.id === id);
    const model = makeAlive(SPECIES[r.sp], 2.2);
    const lab = labelSprite(r.name, "#ffb0a0"); lab.position.y = 1.6; model.add(lab);
    crew.push({ id, kind: "raptor", model, x: o ? o.x : OX + lerp(-6, 6, Math.random()), z: o ? o.z : 12, phase: 0, target: null, speed: 6 });
  });
  crew.forEach(w => scene.add(w.model));
}
const workers = () => crew;

function workerPower(w) {
  if (w.kind === "raptor") return roarBoost > 0 ? 8 : 3;
  const t = state.team.find(t => t.id === w.id);
  return (w.id === "ravi" ? 3.5 : 2.5) * (1 + 0.45 * ((t ? t.lvl : 1) - 1));
}

function crewTarget(w) {
  let best = null, bs = 1e9;
  points.forEach(pt => {
    if (pt.exposed || crew.some(o => o !== w && o.target === pt)) return;
    const sc = Math.hypot(pt.x - w.x, pt.z - w.z) * 0.4 + Math.random() * 4;
    if (sc < bs) { bs = sc; best = pt; }
  });
  return best;
}

function updateCrew(dt) {
  const d = dig();
  crew.forEach(w => {
    w.phase += dt * 9;
    let moving = false, digging = false;
    if (d && !d.done) {
      if (!w.target || w.target.exposed) w.target = crewTarget(w);
      const pt = w.target;
      if (pt) {
        const dx = w.x - pt.x, dz = w.z - pt.z, dl = Math.hypot(dx, dz) || 1;
        const sd = w.kind === "raptor" ? 0.8 : 1.0;
        const sx = pt.x + dx / dl * sd, sz = pt.z + dz / dl * sd;
        const mx = sx - w.x, mz = sz - w.z, md = Math.hypot(mx, mz);
        if (md > 0.12) {
          const step = Math.min(md, w.speed * dt);
          w.x += mx / md * step; w.z += mz / md * step;
          w.model.rotation.y = Math.atan2(mx, mz);
          moving = true;
        } else {
          w.model.rotation.y = Math.atan2(pt.x - w.x, pt.z - w.z);
          digAt(pt.x, pt.z, 0.6, workerPower(w) * 0.05 * dt);
          digging = true;
          if (Math.random() < dt * 5) dirt(pt.x, heightAt(pt.x, pt.z), pt.z, 1);
        }
      }
    }
    const gy = heightAt(w.x, w.z);
    if (w.kind === "raptor") {
      w.model.position.set(w.x, gy + (moving ? Math.abs(Math.sin(w.phase)) * 0.15 : digging ? Math.abs(Math.sin(w.phase * 1.6)) * 0.08 : 0), w.z);
      w.model.rotation.z = digging ? Math.sin(w.phase * 1.6) * 0.06 : 0;
    } else {
      w.model.position.set(w.x, gy, w.z);
      posePerson(w.model, { moving, phase: w.phase, swing: -1, brush: digging, t: performance.now() / 1000 + w.phase });
    }
  });
}

// ---------- Flying dirt ----------
const dirtPool = [];
const dirtMat = mat(0x8a5a3a, { roughness: 1 });
for (let i = 0; i < 90; i++) {
  const m = new THREE.Mesh(G.sph, dirtMat);
  m.visible = false; scene.add(m);
  dirtPool.push({ m, life: 0, vx: 0, vy: 0, vz: 0 });
}
function dirt(x, y, z, n) {
  for (let k = 0; k < n; k++) {
    const p = dirtPool.find(p => p.life <= 0);
    if (!p) return;
    const s = 0.03 + Math.random() * 0.05;
    p.m.scale.set(s, s, s); p.m.position.set(x, y + 0.05, z); p.m.visible = true;
    p.vx = (Math.random() - 0.5) * 3; p.vz = (Math.random() - 0.5) * 3; p.vy = 1.5 + Math.random() * 2.5;
    p.life = 0.8 + Math.random() * 0.4;
  }
}

// ---------- Dynamite ----------
let booms = [];
const flashMat = new THREE.MeshBasicMaterial({ color: 0xffc050, transparent: true, opacity: 0.8 });
function placeDynamite(x, z) {
  if (state.dynamite <= 0) { toast("No dynamite left. Buy more in the shop!"); return; }
  state.dynamite--;
  const g = new THREE.Group();
  part(G.cyl, mat(0xc8282a), 0.07, 0.4, 0.07, 0, 0.2, 0, g);
  const spark = part(G.sph, new THREE.MeshBasicMaterial({ color: 0xffd23a }), 0.06, 0.06, 0.06, 0, 0.45, 0, g);
  g.position.set(x, heightAt(x, z), z);
  scene.add(g);
  booms.push({ x, z, t: 1.4, g, spark, flash: null, ft: 0 });
}
function explode(b) {
  scene.remove(b.g);
  digAt(b.x, b.z, 3, 1.7);
  points.forEach(pt => {
    if (!pt.cracked && Math.hypot(pt.x - b.x, pt.z - b.z) < 3 && heightAt(pt.x, pt.z) < pt.y + pt.r && Math.random() < 0.5) crackPoint(pt, true);
  });
  b.flash = new THREE.Mesh(G.sph, flashMat.clone());
  b.flash.position.set(b.x, heightAt(b.x, b.z), b.z);
  scene.add(b.flash);
  dirt(b.x, heightAt(b.x, b.z), b.z, 40);
  shake = 0.5;
  sfx.boom();
}

// ================= Controls =================

const keys = {};
const aimRay = new THREE.Raycaster();
const ndc = new THREE.Vector2();
let aim = null, mouseOver = false, rightDrag = null, aimLock = false;
let camYaw = 0, camPitch = 0.5, camDist = 11;
const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthTest: false }));
ring.rotation.x = -Math.PI / 2; ring.renderOrder = 15; scene.add(ring);

document.addEventListener("keydown", e => { keys[e.code] = true; });
document.addEventListener("keyup", e => { keys[e.code] = false; });
window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; mouse.down = false; });
view.addEventListener("contextmenu", e => e.preventDefault());
view.addEventListener("pointerdown", e => {
  setNdc(e); mouseOver = true;
  view.setPointerCapture(e.pointerId);
  if (e.button === 2) { rightDrag = { x: e.clientX, y: e.clientY }; return; }
  if (paused) return;
  getAudio();
  mouse.down = true;
  updateAim();
  if (!aim) return;
  if (tool === "dynamite") placeDynamite(aim.x, aim.z);
  else if (Math.hypot(aim.x - me.x, aim.z - me.z) <= REACH) { pickCool = 0; brushCool = 0; }
});
view.addEventListener("pointermove", e => {
  setNdc(e); mouseOver = true;
  if (rightDrag) {
    camYaw -= (e.clientX - rightDrag.x) * 0.008;
    camPitch = Math.max(0.2, Math.min(1.35, camPitch + (e.clientY - rightDrag.y) * 0.005));
    rightDrag = { x: e.clientX, y: e.clientY };
  }
});
view.addEventListener("pointerup", e => { if (e.button === 2) rightDrag = null; else mouse.down = false; });
view.addEventListener("pointercancel", () => { mouse.down = false; rightDrag = null; });
view.addEventListener("pointerleave", () => { mouseOver = false; });
view.addEventListener("wheel", e => { e.preventDefault(); camDist = Math.max(4, Math.min(22, camDist + e.deltaY * 0.01)); }, { passive: false });

function setNdc(e) {
  const r = view.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
}
function updateAim() {
  if (aimLock) return;
  if (!mouseOver) { aim = null; return; }
  aimRay.setFromCamera(ndc, camera);
  const hit = aimRay.intersectObject(terrain)[0];
  aim = hit ? { x: hit.point.x, y: hit.point.y, z: hit.point.z } : null;
}

function placeCamera() {
  const tx = me.x, ty = me.y + 1.1, tz = me.z;
  camera.position.set(tx + Math.sin(camYaw) * Math.cos(camPitch) * camDist, ty + Math.sin(camPitch) * camDist, tz + Math.cos(camYaw) * Math.cos(camPitch) * camDist);
  camera.lookAt(tx, ty, tz);
}

function useRadar() {
  if (state.radar === 0) { toast("Buy the Ground Radar in the shop to see bones through the ground."); return; }
  if (state.radarLeft <= 0) { toast("The radar needs to recharge. It's ready again tomorrow."); return; }
  state.radarLeft--;
  radarT = state.radar === 1 ? 4 : 7;
  sfx.radar();
}

function callRaptors() {
  if (!state.chamber || state.pack.length === 0) return;
  if (chamberCool > 0) { toast("Your raptors are still excited. Wait " + Math.ceil(chamberCool) + " seconds."); return; }
  sfx.chamber();
  setTimeout(sfx.screech, 1300);
  roarBoost = 15; chamberCool = 45;
  toast("HOOOOO! Your raptors dig like crazy for 15 seconds!");
}

function swingPick() {
  const pk = PICKS[state.pick];
  if (!useEnergy(0.5)) return;
  const r = pk.r ? 1.1 : 0.7;
  me.swing = 0;
  digAt(aim.x, aim.z, r, pk.power * 0.06);
  let near = null, nd = 1e9;
  points.forEach(pt => {
    const dd = Math.hypot(pt.x - aim.x, pt.z - aim.z);
    if (dd < r && dd < nd && !pt.cracked && heightAt(pt.x, pt.z) < pt.y + pt.r) { nd = dd; near = pt; }
  });
  if (near && Math.random() < pk.crack) crackPoint(near, true);
  dirt(aim.x, heightAt(aim.x, aim.z), aim.z, 6);
  sfx.pick();
}

function brushStroke() {
  const br = BRUSHES[state.brush];
  if (!useEnergy(0.04)) return;
  me.brushT = 0.25;
  digAt(aim.x, aim.z, br.r ? 0.8 : 0.45, br.power * 0.05);
  if (Math.random() < 0.5) dirt(aim.x, heightAt(aim.x, aim.z), aim.z, 1);
  if (brushSoundCool <= 0) { sfx.brush(); brushSoundCool = 0.12; }
}

function updateMe(dt, active) {
  let mx = 0, mz = 0;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  if (active) {
    if (keys.KeyW || keys.ArrowUp) { mx += fx; mz += fz; }
    if (keys.KeyS || keys.ArrowDown) { mx -= fx; mz -= fz; }
    if (keys.KeyD || keys.ArrowRight) { mx += rx; mz += rz; }
    if (keys.KeyA || keys.ArrowLeft) { mx -= rx; mz -= rz; }
    if (keys.KeyQ) camYaw += dt * 1.8;
    if (keys.KeyE) camYaw -= dt * 1.8;
  }
  me.moving = false;
  const inReach = aim && Math.hypot(aim.x - me.x, aim.z - me.z) <= REACH;
  if (mx || mz) {
    const l = Math.hypot(mx, mz);
    me.x += mx / l * 4.5 * dt; me.z += mz / l * 4.5 * dt;
    me.yaw = Math.atan2(mx, mz);
    me.moving = true;
  } else if (active && mouse.down && aim && !inReach && tool !== "dynamite") {
    // Walk over to where you're digging
    const dx = aim.x - me.x, dz = aim.z - me.z, l = Math.hypot(dx, dz);
    me.x += dx / l * 4.5 * dt; me.z += dz / l * 4.5 * dt;
    me.yaw = Math.atan2(dx, dz);
    me.moving = true;
  }
  me.x = Math.max(-ZONE_W / 2 + 1, Math.min(zoneX(SITE_ORDER[SITE_ORDER.length - 1]) + ZONE_W / 2 - 1, me.x));
  me.z = Math.max(-32, Math.min(32, me.z));
  const zid = zoneAt(me.x);
  if (!state.owned[zid]) me.x = zoneX(zid) - ZONE_W / 2 - 0.6;
  else if (zid !== state.site && active) switchZone(zid);
  me.y = heightAt(me.x, me.z);
  if (me.moving) me.phase += dt * 10;

  if (active && mouse.down && aim && inReach && !me.moving) {
    me.yaw = Math.atan2(aim.x - me.x, aim.z - me.z);
    if (tool === "pick") { pickCool -= dt; if (pickCool <= 0) { swingPick(); pickCool = PICKS[state.pick].every; } }
    if (tool === "brush") { brushCool -= dt; if (brushCool <= 0) { brushStroke(); brushCool = 0.15; } }
  }
  if (me.swing >= 0) { me.swing += dt / Math.max(0.2, PICKS[state.pick].every); if (me.swing >= 1) me.swing = -1; }
  me.brushT = Math.max(0, me.brushT - dt);
  me.model.position.set(me.x, me.y, me.z);
  me.model.rotation.y = me.yaw;
  setTool3d(me.model, tool);
  posePerson(me.model, { moving: me.moving, phase: me.phase, swing: me.swing, brush: me.brushT > 0, t: performance.now() / 1000 });
}

// ================= Walking between places =================
const zoneAt = x => SITE_ORDER[Math.max(0, Math.min(SITE_ORDER.length - 1, Math.floor((x + ZONE_W / 2) / ZONE_W)))];

function switchZone(id) {
  worldSync();
  state.site = id;
  if (!state.digs[id]) state.digs[id] = newDigData(id);
  worldEnter();
  crew.forEach(w => { w.x = me.x + lerp(-2, 2, Math.random()); w.z = me.z + 1.5 + Math.random(); w.target = null; });
  toast("Welcome to " + SITES[id].name + "!");
  updateTabs();
  save();
}

// The locked place just ahead of you (if you're standing by its fence)
let gateNear = null;
function updateGatePrompt() {
  const el = document.getElementById("gate");
  gateNear = null;
  const i = SITE_ORDER.indexOf(state.site);
  const next = SITE_ORDER[i + 1];
  if (next && !state.owned[next] && me.x > zoneX(next) - ZONE_W / 2 - 4) gateNear = next;
  if (!gateNear) { el.hidden = true; return; }
  const st = SITES[gateNear];
  if (el.hidden || el.dataset.id !== gateNear) {
    el.dataset.id = gateNear;
    el.innerHTML = "🔒 <b>" + st.name + "</b><br>Truck permit: " + money(st.cost) + '<br><button id="gate-buy">Buy permit (P)</button>';
    document.getElementById("gate-buy").onclick = buyGate;
    el.hidden = false;
  }
  document.getElementById("gate-buy").disabled = state.money < st.cost;
}
function buyGate() {
  if (!gateNear) return;
  const st = SITES[gateNear];
  if (state.money < st.cost) { toast("You need " + money(st.cost) + " for this permit. Dig up more fossils!"); return; }
  state.money -= st.cost;
  state.owned[gateNear] = true;
  sfx.cash();
  buildGates();
  toast("🔓 " + st.name + " is open! Walk on in.");
  document.getElementById("gate").hidden = true;
  save();
}
document.addEventListener("keydown", e => { if (e.code === "KeyP" && gateNear && !paused) buyGate(); });

// ================= The Fossil Book animation =================

let bookA = null;
let book3d = null;
const fadeEl = document.getElementById("book-fade");

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

function makeBook() {
  const g = new THREE.Group();
  const brown = mat(0x7a4a22, { roughness: 0.7 });
  const found = Object.keys(SPECIES).filter(s => bookOf(s).found).length;
  const cover = canvasTex(270, 350, (x, w, h) => {
    x.fillStyle = "#7a4a22"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#e0b860"; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28);
    x.fillStyle = "#f0dcaa";
    x.save(); x.translate(w / 2, h * 0.42); x.rotate(-0.5);
    x.fillRect(-55, -9, 110, 18);
    [[-55, -10], [-55, 10], [55, -10], [55, 10]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 14, 0, 7); x.fill(); });
    x.restore();
    x.fillStyle = "#f6e2b0"; x.font = "bold 34px Lilita One, sans-serif"; x.textAlign = "center";
    x.fillText("FOSSIL", w / 2, h * 0.72); x.fillText("BOOK", w / 2, h * 0.84);
  });
  const pageR = canvasTex(250, 330, (x, w, h) => {
    x.fillStyle = "#fbf1da"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#e6d3ad"; x.lineWidth = 2;
    for (let yy = 200; yy < h - 20; yy += 18) { x.beginPath(); x.moveTo(20, yy); x.lineTo(w - 20, yy); x.stroke(); }
    drawCreature(x, SPECIES.trex, 15, 40, w - 30, 140, "solid");
    x.fillStyle = "#5a3a22"; x.font = "bold 22px Lilita One, sans-serif"; x.textAlign = "center";
    x.fillText("Dinosaurs", w / 2, 30);
  });
  const pageL = canvasTex(250, 330, (x, w, h) => {
    x.fillStyle = "#fbf1da"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#5a3a22"; x.font = "bold 24px Lilita One, sans-serif"; x.textAlign = "center";
    x.fillText("My Fossil Book", w / 2, 50);
    x.font = "18px Nunito, sans-serif";
    x.fillText("Found " + found + " of " + Object.keys(SPECIES).length, w / 2, 85);
    drawCreature(x, SPECIES.triceratops, 30, 120, w - 60, 90, "solid");
    drawCreature(x, SPECIES.pteranodon, 30, 220, w - 60, 80, "solid");
  });
  part(G.box, brown, 0.27, 0.35, 0.012, 0, 0, -0.018, g);
  part(G.box, mat(0xf3e6c8), 0.25, 0.33, 0.03, 0, 0, 0, g);
  const pr = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.33), new THREE.MeshStandardMaterial({ map: pageR, roughness: 0.9 }));
  pr.position.z = 0.0155; g.add(pr);
  const hinge = new THREE.Group(); hinge.position.set(-0.135, 0, 0.022); g.add(hinge);
  part(G.box, brown, 0.27, 0.35, 0.01, 0.135, 0, 0, hinge);
  const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.35), new THREE.MeshStandardMaterial({ map: cover, roughness: 0.7 }));
  cf.position.set(0.135, 0, 0.0055); hinge.add(cf);
  const cb = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.33), new THREE.MeshStandardMaterial({ map: pageL, roughness: 0.9 }));
  cb.rotation.y = Math.PI; cb.position.set(0.135, 0, -0.0055); hinge.add(cb);
  g.userData.hinge = hinge;
  return g;
}

// open = true takes the book out and opens it; false closes it and puts it away
function bookAnim(open, done) {
  if (book3d) me.model.remove(book3d);
  book3d = makeBook();
  me.model.add(book3d);
  bookA = { t: 0, open, done, dur: open ? 2.8 : 1.7 };
  paused = true;
  mouse.down = false;
}

const camFrom = new THREE.Vector3(), lookFrom = new THREE.Vector3();
function updateBookAnim(dt) {
  const A = bookA;
  A.t += dt;
  const k = clamp01(A.t / A.dur);
  const p = A.open ? k : 1 - k;
  const u = me.model.userData;
  const a = smooth((p - 0.08) / 0.2), b = smooth((p - 0.3) / 0.22), o = smooth((p - 0.52) / 0.2), z = smooth((p - 0.74) / 0.26);

  // Arms: reach into the pocket, pull the book out, hold it up with both hands
  setTool3d(me.model, "none");
  u.legL.rotation.x = 0; u.legR.rotation.x = 0;
  u.armR.rotation.set(lerp(lerp(0, -0.35, a), -0.85, b), 0, lerp(lerp(0.08, 0.5, a), 0.3, b));
  u.foreR.rotation.x = lerp(lerp(-0.3, -2.1, a), -1.0, b);
  u.armL.rotation.set(lerp(0, -0.85, b), 0, lerp(-0.08, -0.3, b));
  u.foreL.rotation.x = lerp(-0.2, -1.0, b);

  // The book: tiny in the pocket, then big and in front
  book3d.visible = p > 0.24;
  const bs = lerp(0.35, 1, b);
  book3d.scale.set(bs, bs, bs);
  book3d.position.set(lerp(-0.1, 0, b), lerp(1.38, 1.3, b), lerp(0.2, 0.46, b));
  book3d.rotation.set(lerp(0, -0.25, b), 0, 0);
  book3d.userData.hinge.rotation.y = -Math.PI * o * 0.98;

  // Camera: swing round in front of you, then zoom into the pages
  me.model.updateMatrixWorld(true);
  placeCamera();
  camFrom.copy(camera.position);
  lookFrom.set(me.x, me.y + 1.1, me.z);
  const front = me.model.localToWorld(new THREE.Vector3(0.15, 1.6, 1.7));
  const frontLook = me.model.localToWorld(new THREE.Vector3(0, 1.35, 0));
  const bookPos = book3d.localToWorld(new THREE.Vector3(0, 0, 0.0));
  const zoomPos = book3d.localToWorld(new THREE.Vector3(0, 0, 0.5));
  const c1 = smooth(p / 0.22);
  camera.position.copy(camFrom).lerp(front, c1).lerp(zoomPos, z);
  const look = lookFrom.clone().lerp(frontLook, c1).lerp(bookPos, z);
  camera.lookAt(look);
  fadeEl.style.opacity = clamp01((z - 0.55) / 0.45);
  fadeEl.hidden = z <= 0.55;

  if (A.t >= A.dur) {
    bookA = null;
    if (!open) {
      me.model.remove(book3d); book3d = null;
      fadeEl.hidden = true;
    }
    A.done();
  }
}
function hideBookFade() { fadeEl.hidden = true; fadeEl.style.opacity = 0; }

// ================= Each frame =================

let worldReady = false;
let fireT = 0;

function worldEnter() {
  const d = dig();
  const st = site();
  if (!worldBuilt) buildWorld();
  buildGates();
  OX = zoneX(state.site);
  terrain.position.x = OX;
  groundGroup.position.x = OX;
  groundMat.color.set(st.top);
  SITE_ORDER.forEach(id => zoneGrounds[id].visible = id !== state.site);
  scene.background = new THREE.Color(SKY[state.site]);
  scene.fog = new THREE.Fog(SKY[state.site], 55, 140);
  setStops(st);
  for (let i = 0; i < H.length; i++) H[i] = d.h ? d.h[i] / 100 : 0;
  buildBones(d);
  for (let i = 0; i < H.length; i++) refreshVertex(i);
  terrainDirty = true;
  flushTerrain();
  points.forEach(pt => { pt.exposed = uncovered(pt); });
  crew.forEach(w => { w.target = null; });
  worldReady = true;
}

function worldNewDig() {
  state.digs[state.site] = newDigData(state.site);
  worldEnter();
  crew.forEach(w => { w.x = OX + lerp(-6, 6, Math.random()); w.z = 12; });
}

function worldResize() {
  const w = view.clientWidth || 900;
  const h = Math.round(w * 0.6);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", worldResize);

function worldUpdate(dt, active) {
  if (!worldReady) return;
  if (bookA) { updateBookAnim(dt); flushTerrain(); renderer.render(scene, camera); return; }
  if (active) updateAim();
  updateMe(dt, active);
  if (active) {
    updateCrew(dt);
    booms.forEach(b => {
      if (b.t > 0) {
        b.t -= dt;
        b.spark.scale.setScalar(0.04 + Math.random() * 0.05);
        if (b.t <= 0) explode(b);
      } else if (b.flash) {
        b.ft += dt;
        b.flash.scale.setScalar(0.5 + b.ft * 9);
        b.flash.material.opacity = Math.max(0, 0.8 - b.ft * 2);
      }
    });
    booms = booms.filter(b => b.t > 0 || b.ft < 0.45 || (b.flash && scene.remove(b.flash) && false));
    checkExposure();
  }
  dirtPool.forEach(p => {
    if (p.life <= 0) return;
    p.life -= dt;
    p.vy -= 9 * dt;
    p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt;
    if (p.life <= 0) p.m.visible = false;
  });
  ghostGroup.visible = radarT > 0;
  ghostMat.opacity = 0.35 + 0.2 * Math.sin(performance.now() / 120);

  // The tool ring on the ground
  ring.visible = !!(aim && active);
  if (aim) {
    const r = tool === "dynamite" ? 3 : tool === "brush" ? (BRUSHES[state.brush].r ? 0.8 : 0.45) : (PICKS[state.pick].r ? 1.1 : 0.7);
    ring.scale.set(r, r, r);
    ring.position.set(aim.x, aim.y + 0.04, aim.z);
    const far = tool !== "dynamite" && Math.hypot(aim.x - me.x, aim.z - me.z) > REACH;
    ring.material.color.set(tool === "dynamite" ? 0xff5a3a : tool === "brush" ? 0x7fe0ff : 0xffffff);
    ring.material.opacity = far ? 0.4 : 0.9;
  }

  // The sun moves across the sky and gets redder at sunset
  const day = clamp01(state.daylight / dayLen());
  const ang = lerp(0.15, Math.PI - 0.15, 1 - day);
  sun.position.set(me.x + Math.cos(ang) * 40, Math.sin(ang) * 45 + 6, me.z - 20);
  sun.target.position.set(me.x, 0, me.z);
  const dusk = day < 0.25 ? (0.25 - day) / 0.25 : 0;
  sun.color.setRGB(1, 0.94 - dusk * 0.4, 0.82 - dusk * 0.55);
  sun.intensity = 0.95 - dusk * 0.4;
  hemi.intensity = 0.65 - dusk * 0.25;
  fireT += dt;
  fires.forEach(f => f.scale.y = 0.8 + Math.sin(fireT * 12) * 0.1 + Math.random() * 0.08);
  // Only show places near you, so the game stays fast
  const zi = SITE_ORDER.indexOf(state.site);
  SITE_ORDER.forEach((id, i) => zoneGroups[id].visible = Math.abs(i - zi) <= 2);
  updateGatePrompt();

  flushTerrain();
  placeCamera();
  if (shake > 0) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0));
  renderer.render(scene, camera);
}

// For testing
window.DC = { renderer, camera, scene, mouse, bookAnimNow: (o, f) => bookAnim(o, f), updateBookAnim, get state() { return state; }, tick, show, goTo, labAction, shopAction, checkDone, dig, start, freshState, digInfo, worldNewDig, me, workers, points: () => points, heightAt, digAt, get aim() { return aim; }, set aim(v) { aim = v; aimLock = !!v; }, keys, bookA: () => bookA };
