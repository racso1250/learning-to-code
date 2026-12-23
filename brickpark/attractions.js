// Brick Dino Park: the resort. Monorail, tall hotels, Sea Arena, petting zoo, farm bugs and Snowy Ridge.

// ================= Places =================
Object.assign(PLACES, {
  arena: { x: 98, z: 12, name: "Sea Arena" },
  petting: { x: -46, z: 100, name: "Baby Dino Petting Zoo", r: 6 },
  farm: { x: -24, z: 64, name: "Park Farm" },
  snow: { x: 90, z: -87, name: "Snowy Ridge", x0: 74, x1: 106, z0: -104, z1: -70 },
  tower1: { x: 86, z: 64, name: "Fossil Tower Hotel" },
  tower2: { x: 102, z: 62, name: "Ocean View Hotel" },
});
const ARENA_SPOT = { x: 86, z: 12 };
const TRACK_Y = 8;
const TRACK = new THREE.CatmullRomCurve3([[0, 84], [45, 84], [85, 84], [108, 78], [115, 55], [115, 10], [114, -45], [100, -62], [66, -65], [40, -65], [18, -60], [-14, -60], [-30, -68], [-52, -69], [-61, -58], [-61, -25], [-61, 14], [-70, 32], [-80, 48], [-78, 68], [-60, 81], [-30, 84]].map(([x, z]) => V3(x, 0, z)), true, "centripetal");
TRACK.arcLengthDivisions = 800;
const TRACK_LEN = TRACK.getLength();
// Stations: track side, then where the lift stands
const STATIONS = [
  { name: "Main Gate", x: 14, z: 84, kx: 14, kz: 80 },
  { name: "Sea Arena", x: 115, z: 32, kx: 111, kz: 32 },
  { name: "Volcano View", x: 24, z: -61.5, kx: 24, kz: -57 },
  { name: "Canyon and Forest", x: -61, z: 12, kx: -57, kz: 12 },
];
STATIONS.forEach(s => { let bd = 1e9; for (let i = 0; i < 1200; i++) { const p = TRACK.getPointAt(i / 1200), d = Math.hypot(p.x - s.x, p.z - s.z); if (d < bd) { bd = d; s.u = i / 1200; s.x = p.x; s.z = p.z; } } });

// Must run before the trees grow, so that nothing grows through the track
function clearForAttractions() {
  STATIONS.forEach(s => keepClear.push([s.kx, s.kz]));
  keepClear.push([ARENA_SPOT.x, ARENA_SPOT.z], [84, 24]);
  const taken = keepClear.slice();
  for (let i = 0; i < TRACK_LEN / 4; i++) { const p = TRACK.getPointAt(i * 4 / TRACK_LEN); keepClear.push([p.x, p.z]); }
  return taken;
}

// ================= Tall hotels =================
// Every floor: a glass box, a white floor slab, corner columns and balconies
function hotelParts(x, z, w, d, floors, trim) {
  const out = [], H = 2;
  out.push([x, 0, z, w, 0.3, d, 0xa0a5a9, false]);
  for (let f = 0; f < floors; f++) {
    const y = 0.3 + f * H;
    out.push([x, y, z, w - 0.5, H - 0.3, d - 0.5, f === 0 ? 0x9fc3e9 : 0x5a93db, false]);
    for (let i = 0; i <= 4; i++) { const cx = x - w / 2 + 0.2 + i * (w - 0.4) / 4; out.push([cx, y, z, 0.35, H - 0.3, d, 0xf4f4f4, false]); }
    [-1, 0, 1].forEach(i => out.push([x, y, z + i * (d / 2 - 0.4), w, H - 0.3, 0.3, 0xf4f4f4, false]));
    out.push([x, y + H - 0.3, z, w, 0.3, d, f === floors - 1 ? trim : 0xf4f4f4, false]);
    if (f) [-1, 1].forEach(i => { out.push([x + i * w / 4, y - 0.05, z - d / 2 - 0.5, w * 0.4, 0.12, 1, 0xe4cd9e, false]); out.push([x + i * w / 4, y + 0.05, z - d / 2 - 0.95, w * 0.4, 0.55, 0.1, trim, false]); });
  }
  const top = 0.3 + floors * H;
  out.push([x, top, z, w * 0.6, 0.8, d * 0.6, trim, true], [x, top + 0.8, z, w * 0.3, 0.8, d * 0.3, 0xf4f4f4, true]);
  out.push([x, 1.9, z - d / 2 - 1.1, w * 0.35, 0.2, 2, trim, false]);
  return out;
}
function tallHotel(x, z, w, d, floors, trim, name) {
  hotelParts(x, z, w, d, floors, trim).forEach(p => brick(p[0], p[1], p[2], p[3], p[4], p[5], p[6], { studs: p[7] }));
  solid(x, z - 0.5, w, d + 1).h = floors * 2 + 2.5;
  const s = textSign(name, w * 0.8, 1.2, "#1b2a34", "#f2cd37"); s.position.set(x, floors * 2 + 0.9, z - d * 0.3 - 0.06); s.rotation.y = Math.PI; scene.add(s);
}

// ================= Building it all =================
let mosa = null, fishT = 0, sky = null, train = null, bugs = [], cheerers = [];
function buildAttractions(taken) {
  tallHotel(PLACES.tower1.x, PLACES.tower1.z, 12, 9, 11, 0xc91a09, "FOSSIL TOWER");
  tallHotel(PLACES.tower2.x, PLACES.tower2.z, 11, 9, 14, 0x008f9b, "OCEAN VIEW");
  // A holiday pool in front of the hotels
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), pmat(0x5a93db)); pool.rotation.x = -Math.PI / 2; pool.position.set(94, 0.06, 50); scene.add(pool);
  [[94, 47.3, 13, 0.5], [94, 52.7, 13, 0.5], [87.8, 50, 0.5, 5.8], [100.2, 50, 0.5, 5.8]].forEach(([x, z, w, d]) => brick(x, 0, z, w, 0.2, d, 0xf4f4f4, { studs: false }));
  solid(94, 50, 13, 6);
  for (let i = 0; i < 5; i++) { brick(89 + i * 2.5, 0, 45.6, 0.8, 0.35, 2, [0xc91a09, 0xf2cd37, 0x0055bf, 0xfe8a18, 0x237841][i], { studs: false }); }

  // Sea Arena: a giant round tank with seats behind it
  const A = PLACES.arena;
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; for (let k = 0; k < 2; k++) brick(A.x + Math.cos(a) * 9.4, k * BH, A.z + Math.sin(a) * 9.4, 1.3, BH, 1.3, k ? 0x5a93db : 0xf4f4f4, { studs: k === 1 }); }
  const tank = new THREE.Mesh(new THREE.CircleGeometry(9.2, 40), new THREE.MeshPhongMaterial({ map: natTexture("#1f78c8", [["#5aaaf0", 40, 6, 14, "wave"]], 18), shininess: 60, specular: 0x334455 }));
  tank.rotation.x = -Math.PI / 2; tank.position.set(A.x, 0.8, A.z); scene.add(tank);
  solid(A.x, A.z, 20, 14); solid(A.x, A.z, 14, 20);
  for (let r = 0; r < 4; r++) brick(A.x, 0, A.z + 11 + r * 1.1, 14, BH * (r + 1), 1.1, r % 2 ? 0x0055bf : 0xf4f4f4, { studs: false });
  solid(A.x, A.z + 12.7, 14, 4.5);
  for (let i = 0; i < 9; i++) {
    const f = makeFigure({ female: i % 2 === 1, hair: [0x582a12, 0x352100, 0xa95500, 0xf2cd37][i % 4] });
    dressFigure(f, { shirt: [0xc91a09, 0x0055bf, 0xf2cd37, 0x237841, 0xfe8a18][i % 5], legs: 0x1b2a34, print: "tee", hat: i % 4 === 0 ? "cap" : null });
    f.position.set(A.x - 6 + i * 1.5, BH * (i % 3 + 2) - 0.55, A.z + 12.1 + (i % 3) * 1.1); f.rotation.y = Math.PI; scene.add(f); cheerers.push(f);
    animateFigure(f, { sit: true });
  }
  const as = textSign("SEA ARENA", 5, 1, "#0055bf", "#ffffff"); as.position.set(ARENA_SPOT.x + 1.4, 3, A.z); as.rotation.y = -Math.PI / 2; scene.add(as);
  [-2.2, 2.2].forEach(o => { for (let k = 0; k < 7; k++) brick(ARENA_SPOT.x + 1.6, k * BH, A.z + o, U, BH, U, 0xf4f4f4, { studs: k === 6 }); });
  brick(ARENA_SPOT.x + 1.6, 0, A.z, 0.8, BH * 1.6, 1.6, 0xa0a5a9);
  mosa = makeMosa();

  // Petting zoo: a little ring of colourful bricks with babies inside
  const Z = PLACES.petting;
  groundPatch({ x: Z.x, z: Z.z, r: 7 }, "#e0c890", [["#f0dca8", 200, 2, 6], ["#c8a868", 150, 1, 4]]);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; if (Math.abs(a - Math.PI * 1.5) > 0.35) brick(Z.x + Math.cos(a) * 7.2, 0, Z.z + Math.sin(a) * 7.2, 1, BH, 1, [0xc91a09, 0xf2cd37, 0x0055bf, 0x237841][i % 4]); }
  const zs = textSign("BABY DINOS", 4, 0.8, "#81007b", "#ffffff"); zs.position.set(Z.x, 2.2, Z.z - 7.6); zs.rotation.y = Math.PI; scene.add(zs);
  [-2.2, 2.2].forEach(o => { for (let k = 0; k < 5; k++) brick(Z.x + o, k * BH, Z.z - 7.5, U, BH, U, 0xf2cd37, { studs: k === 4 }); });
  ["trike", "stego", "brachio", "parasaur", "ankylo"].forEach((k, i) => { const d = dinoActor(k, Z.x + Math.cos(i * 1.25) * 3, Z.z + Math.sin(i * 1.25) * 3, { x: Z.x, z: Z.z, r: 5 }, k === "brachio" ? 0.24 : 0.32); d.baby = true; d.id = i; dinos.push(d); });

  // Farm: rows of giant vegetables for the plant eaters
  const F = PLACES.farm;
  groundPatch({ x0: F.x - 7, x1: F.x + 7, z0: F.z - 5, z1: F.z + 5 }, "#7a5230", [["#68452a", 300, 2, 7], ["#8a6038", 200, 2, 5]]);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) {
    const x = F.x - 6 + i * 1.7, z = F.z - 4 + r * 2;
    if (r % 2) { nat(NGEO.leaf, x, 0.3, z, 0.45, 0.35, 0.45, 0x6ab84a); nat(NGEO.leaf, x, 0.45, z, 0.28, 0.25, 0.28, 0x8fd068); }
    else { nat(NGEO.sph, x, 0.3, z, 0.42, 0.32, 0.42, 0xf08a20); nat(NGEO.cyl, x, 0.65, z, 0.05, 0.2, 0.05, 0x3f8a2a); }
  }
  const fs = textSign("PARK FARM", 4, 0.8, "#7c503a", "#ffffff"); fs.position.set(F.x, 1.6, F.z - 5.6); fs.rotation.y = Math.PI; scene.add(fs);

  // Snowy Ridge: feathered raptors in the snow
  const S = PLACES.snow;
  groundPatch(S, "#eef4fa", [["#ffffff", 300, 3, 10], ["#d4e2f0", 200, 3, 8]]);
  fence(S.x0, S.z0, S.x1, S.z1, null, true);
  const ss = textSign("SNOWY RIDGE", 4.4, 0.8); ss.position.set(S.x0 - 0.6, 2.2, S.z); ss.rotation.y = Math.PI / 2 * 3; scene.add(ss);
  [[98, -97, 7, 11], [88, -99, 5.5, 8], [102, -86, 4.5, 7]].forEach(([x, z, r, h]) => { nat(NGEO.cone, x, h / 2, z, r * 0.8, h, r * 0.8, 0x7a8590, 0, 0.4); nat(NGEO.cone, x, h * 0.79, z, r * 0.37, h * 0.48, r * 0.37, 0xffffff, 0, 0.4); });
  for (let i = 0; i < 14; i++) {
    const [x, z] = spotIn(S, 3), s = rnd(1.1, 1.8);
    pine(x, z, s);
    [[1.95, 0.8, 0.9], [2.85, 0.6, 0.8], [3.7, 0.4, 0.6]].forEach(([y, r, h]) => nat(NGEO.cone, x, (y - 0.02) * s, z, r * s, h * s, r * s, 0xffffff));
  }
  for (let i = 0; i < 10; i++) { const [x, z] = spotIn(S); boulder(x, z, rnd(0.5, 1), 0xb8c8d8); }
  const ice = new THREE.Mesh(new THREE.CircleGeometry(4, 24), new THREE.MeshPhongMaterial({ color: 0xa8d8f0, shininess: 90, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); ice.rotation.x = -Math.PI / 2; ice.position.set(82, 0.03, -78); scene.add(ice);
  for (let i = 0; i < 3; i++) dinos.push(dinoActor("pyro", 82 + i * 3, -84, S));
  // The biggest flyer of all circles over the island
  sky = makeDino("quetz"); sky.userData.t = 0;

  buildMonorail(taken);
  flushBatch(); flushNature();
}

// ================= Monorail =================
const _q2 = new THREE.Quaternion();
function buildMonorail(taken) {
  const seg = Math.round(TRACK_LEN / 2.2);
  for (let i = 0; i < seg; i++) {
    const p = TRACK.getPointAt((i + 0.5) / seg), T = TRACK.getTangentAt((i + 0.5) / seg);
    _q2.setFromAxisAngle(V3(0, 1, 0), Math.atan2(T.x, T.z));
    const L = TRACK_LEN / seg + 0.25;
    addToBatch(GEO.box, new THREE.Matrix4().compose(V3(p.x, TRACK_Y - 0.3, p.z), _q2, V3(0.9, 0.6, L)), 0xf4f4f4);
    addToBatch(GEO.box, new THREE.Matrix4().compose(V3(p.x, TRACK_Y - 0.55, p.z), _q2, V3(1.05, 0.14, L)), 0x0055bf);
  }
  // Pillars, but never on a road or in the way of something
  const road = (x, z) => Math.abs(x) < 4 || Math.abs(Math.abs(x) - 28) < 4 || [30, -10, -50, -70, 104].some(r => Math.abs(z - r) < 4);
  for (let i = 0; i < TRACK_LEN / 11; i++) {
    const p = TRACK.getPointAt(i * 11 / TRACK_LEN), q = { x: p.x, z: p.z };
    pushOut(q, 1.2);
    if (road(p.x, p.z) || Math.hypot(q.x - p.x, q.z - p.z) > 0.01 || taken.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < 5)) continue;
    brick(p.x, 0, p.z, 1.6, BH, 1.6, 0x6c6e68, {});
    brick(p.x, BH, p.z, U * 2, TRACK_Y - 1.1, U * 2, 0xa0a5a9, { studs: false });
    solid(p.x, p.z, 1.6, 1.6);
  }
  STATIONS.forEach(s => {
    const dx = s.kx - s.x, dz = s.kz - s.z, alongX = Math.abs(dz) > Math.abs(dx);
    const mx = s.x + Math.sign(alongX ? 0 : dx) * 2.4, mz = s.z + Math.sign(alongX ? dz : 0) * 2.4;
    const size = (a, b) => alongX ? [a, b] : [b, a];
    const [w, d] = size(10, 3);
    brick(mx, TRACK_Y - 0.6, mz, w, 0.4, d, 0xe4cd9e, {});
    brick(mx, TRACK_Y + 3, mz, w + 0.6, 0.35, d + 1, 0xc91a09, {});
    [-4.5, 4.5].forEach(o => brick(mx + (alongX ? o : 0), TRACK_Y - 0.2, mz + (alongX ? 0 : o), 0.35, 3.2, 0.35, 0xf4f4f4, { studs: false }));
    // The lift up to the platform
    [-0.8, 0.8].forEach(a => [-0.8, 0.8].forEach(b => brick(s.kx + a, 0, s.kz + b, 0.2, TRACK_Y + 0.5, 0.2, 0xf2cd37, { studs: false })));
    const glass = new THREE.Mesh(GEO.box, new THREE.MeshPhongMaterial({ color: 0x9fc3e9, transparent: true, opacity: 0.35 })); glass.scale.set(1.5, TRACK_Y, 1.5); glass.position.set(s.kx, TRACK_Y / 2, s.kz); scene.add(glass);
    solid(s.kx, s.kz, 1.8, 1.8);
    s.ox = s.kx + Math.sign(alongX ? 0 : dx) * 2.4; s.oz = s.kz + Math.sign(alongX ? dz : 0) * 2.4;
    [0, Math.PI].forEach(r => {
      const t = textSign("MONORAIL: " + s.name.toUpperCase(), 5, 0.7, "#0055bf", "#ffffff");
      const ry = r + (alongX ? 0 : Math.PI / 2);
      t.position.set(s.kx + Math.sin(ry) * 1.02, 3, s.kz + Math.cos(ry) * 1.02); t.rotation.y = ry; scene.add(t);
    });
  });
  // The train: four carriages
  train = { u: STATIONS[0].u, stop: 5, at: STATIONS[0], cars: [], rush: null, off: false, speed: 0 };
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(), P = { parent: g, studs: false };
    brick(0, 0, 0, 1.7, 0.75, 4.3, 0xf4f4f4, P);
    brick(0, 0.2, 0, 1.76, 0.2, 4.34, 0xc91a09, P);
    brick(0, 0.75, 0, 1.55, 0.85, 4.1, 0x5a93db, P);
    [-1.7, -0.55, 0.55, 1.7].forEach(z => brick(0, 0.75, z, 1.7, 0.85, 0.18, 0xf4f4f4, P));
    brick(0, 1.6, 0, 1.7, 0.2, 4.3, 0xf4f4f4, { parent: g });
    if (i === 0 || i === 3) { const n = blob(g, 0xc91a09, 0.84, 0.75, 1.2, 0, 0.8, i ? -2.1 : 2.1); n.castShadow = true; }
    mergeGroup(g);
    scene.add(g);
    train.cars.push(g);
  }
  moveTrain(0);
}
const wrap01 = u => ((u % 1) + 1) % 1;
function moveTrain(dt) {
  const T = train;
  if (T.stop > 0) {
    T.stop -= dt; T.speed = 0;
    if (T.stop <= 0) T.at = null;
  } else {
    // When somebody is waiting the train hurries along to fetch them
    let next = null, best = 2;
    (T.rush ? [T.rush] : STATIONS).forEach(s => { const g = wrap01(s.u - T.u); const gap = g < 1e-6 || (g > 0.9995) ? 1 : g; if (gap < best) { best = gap; next = s; } });
    const left = best * TRACK_LEN, max = T.rush ? 70 : 13;
    T.speed = Math.min(max, T.speed + dt * (T.rush ? 40 : 5), Math.max(1.5, left * 0.9));
    const step = T.speed * dt;
    if (step >= left) {
      T.u = next.u; T.at = next; T.stop = 5; T.speed = 0;
      if (T.rush) { T.rush = null; boardTrain(); }
      else if (me.train) arriveTrain();
    } else T.u = wrap01(T.u + step / TRACK_LEN);
  }
  T.cars.forEach((g, i) => {
    const u = wrap01(T.u - (i - 1.5) * 4.6 / TRACK_LEN), p = TRACK.getPointAt(u), t = TRACK.getTangentAt(u);
    g.position.set(p.x, TRACK_Y, p.z); g.rotation.y = Math.atan2(t.x, t.z);
  });
  if (me.train) { const p = TRACK.getPointAt(T.u), t = TRACK.getTangentAt(T.u); me.x = p.x; me.z = p.z; me.yaw = Math.atan2(t.x, t.z); }
}
function callTrain(s) {
  me.waitAt = s;
  if (train.at === s && train.stop > 0) { boardTrain(); return; }
  train.stop = 0; train.at = null; train.rush = s;
  toast("🚝 The monorail is on its way!");
}
function boardTrain() {
  const s = me.waitAt; me.waitAt = null;
  if (!s || me.veh || Math.hypot(me.x - s.kx, me.z - s.kz) > 6) return;
  if (me.carry) setCarry(null);
  me.train = s; me.jeep = true; me.fig.visible = false; me.y = 0; me.vy = 0;
  train.at = s; train.stop = 1.5; train.off = false;
  playTone(0, 0.25, 660, 660, 0.1); playTone(0.25, 0.4, 520, 520, 0.1);
  toast("🚝 All aboard! Drag to look around.");
}
function arriveTrain() {
  playTone(0, 0.25, 660, 660, 0.1); playTone(0.25, 0.4, 520, 520, 0.1);
  toast("🚝 " + train.at.name + " station");
  if (train.off) leaveTrain();
}
function leaveTrain() {
  const s = train.at, from = me.train;
  me.train = null; me.jeep = false; me.fig.visible = true;
  me.x = s.ox; me.z = s.oz; pushOut(me, 0.4);
  if (s !== from && missionActive("monorail")) completeMission("monorail");
}
function trainAction() {
  if (train.at && train.stop > 0 && train.at !== me.train) return { text: "E: Get off at " + train.at.name, fn: leaveTrain };
  if (train.off) return { text: "Getting off at the next station…" };
  return { text: "E: Get off at the next station", fn: () => { train.off = true; } };
}

// ================= Mosasaurus =================
function makeMosa() {
  const g = new THREE.Group(), body = 0x0a3463, belly = 0xa0bcac;
  chain(g, [V3(0, 0, -4.6), V3(0, 0, -2.6), V3(0, 0.1, 0), V3(0, 0, 2)], [0.12, 0.55, 1.0, 0.7], body);
  blob(g, belly, 0.8, 0.6, 2.4, 0, -0.4, 0.2);
  blob(g, body, 0.65, 0.5, 1.3, 0, 0.12, 3);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.15, 2.1); g.add(jaw);
  blob(jaw, belly, 0.55, 0.2, 1.3, 0, -0.1, 0.95);
  for (let i = 0; i < 7; i++) [1, -1].forEach(s => { spike(g, 0xf4f4f4, 0.07, 0.3, s * 0.42 * (1 - i * 0.07), -0.25, 2.7 + i * 0.2, Math.PI); spike(jaw, 0xf4f4f4, 0.06, 0.25, s * 0.38 * (1 - i * 0.07), 0.1, 0.7 + i * 0.2); });
  dinoEyes(g, 0.5, 0.35, 2.6, 0.16, body);
  [[1.3, 1.3], [-1.7, 0.95]].forEach(([z, l]) => [1, -1].forEach(s => blob(g, body, l, 0.1, 0.45, s * (0.6 + l * 0.6), -0.3, z, 0, s * 0.5, -s * 0.25)));
  blob(g, body, 0.08, 1.0, 0.6, 0, 0.35, -4.7, -0.5);
  for (let i = 0; i < 6; i++) blob(g, 0x5a93db, 0.7 - Math.abs(i - 2) * 0.08, 0.3, 0.1, 0, 0.72 - Math.abs(i - 3) * 0.1, -2 + i * 0.7);
  mergeGroup(g); mergeGroup(jaw);
  scene.add(g);
  g.userData.jaw = jaw;
  const fish = new THREE.Group(); blob(fish, 0xfe8a18, 0.18, 0.28, 0.6, 0, 0, 0); blob(fish, 0xfe8a18, 0.05, 0.3, 0.2, 0, 0, -0.7); fish.visible = false; scene.add(fish);
  return { g, fish, a: 0, jump: 0 };
}
function feedMosa() {
  if (mosa.jump > 0) return;
  mosa.jump = 4; mosa.eaten = mosa.splashed = false; sfx.pop();
  toast("🐟 Here comes the fish. Stand back!");
}
function splash(x, z) { burst(x, 1.4, z, [0x5a93db, 0xf4f4f4, 0x9fc3e9], 26); playNoise(0, 1.1, 1800, 200, 0.4); shake = 0.1; }
function updateMosa(dt) {
  const A = PLACES.arena, g = mosa.g;
  if (mosa.jump > 0) {
    mosa.jump -= dt;
    const k = 4 - mosa.jump;
    mosa.fish.visible = !mosa.eaten; mosa.fish.position.set(A.x, 8 + Math.sin(k * 6) * 0.2, A.z);
    if (k < 1.2) { g.position.set(A.x, -6, A.z - 5); g.rotation.set(0, 0, 0); return; }
    // Up, over and back into the water
    const u = Math.min(1, (k - 1.2) / 1.9);
    if (!mosa.splashed) { mosa.splashed = true; splash(A.x, A.z - 4); sfx.roar(); }
    g.position.set(A.x, -3 + Math.sin(u * Math.PI) * 10, A.z - 5 + u * 9);
    g.rotation.set(-Math.cos(u * Math.PI) * 1.15, 0, 0);
    g.userData.jaw.rotation.x = u < 0.5 ? 0.6 : 0.05;
    if (u > 0.42 && !mosa.eaten) { mosa.eaten = true; playNoise(0, 0.15, 900, 300, 0.3); }
    cheerers.forEach((f, i) => animateFigure(f, { sit: true, cheer: Math.sin(t * 8 + i) > -0.3 }));
    if (mosa.jump <= 0) {
      mosa.fish.visible = false; splash(A.x, A.z + 4);
      cheerers.forEach(f => animateFigure(f, { sit: true }));
      if (missionActive("feedshow")) { say("SPLASH! The crowd loves it!"); completeMission("feedshow"); }
    }
    return;
  }
  // Swimming round with just its back out of the water
  mosa.a += dt * 0.45;
  g.position.set(A.x + Math.cos(mosa.a) * 4.6, 0.45 + Math.sin(t * 1.1) * 0.15, A.z + Math.sin(mosa.a) * 4.6);
  g.rotation.set(0, Math.atan2(-Math.sin(mosa.a), Math.cos(mosa.a)), 0);
  g.userData.jaw.rotation.x = 0.05;
}

// ================= Petting zoo and farm bugs =================
function petBaby(d) {
  d.sleep = 0; d.jumpT = 0.6;
  burst(d.x, 1.2, d.z, [0xe4adc8, 0xc91a09, 0xffffff], 8);
  playTone(0, 0.12, 900, 1300, 0.1); playTone(0.14, 0.15, 1100, 1600, 0.1);
  if (missionActive("petting")) {
    save.prog.petted = save.prog.petted || {}; save.prog.petted[d.id] = true;
    save.prog.petting = Object.keys(save.prog.petted).length;
    store(); updateHud();
    if (save.prog.petting >= 3) { completeMission("petting"); return; }
  }
  toast("💗 The baby " + DINOS[d.kind].name + " loves that!");
}
function spawnBugs() {
  for (let i = save.prog.bugs || 0; i < 6; i++) {
    const g = new THREE.Group(), c = 0x4b9f4a;
    blob(g, c, 0.28, 0.28, 0.75, 0, 0.5, 0); blob(g, 0x237841, 0.26, 0.28, 0.28, 0, 0.6, 0.75); blob(g, 0xbbe90b, 0.3, 0.1, 0.7, 0, 0.72, -0.15);
    [1, -1].forEach(s => {
      blob(g, 0x1b2a34, 0.08, 0.1, 0.08, s * 0.2, 0.72, 0.88);
      chain(g, [V3(s * 0.2, 0.45, -0.1), V3(s * 0.5, 1.0, -0.5), V3(s * 0.55, 0.05, -0.8)], [0.08, 0.06, 0.03], c);
      [0.2, 0.5].forEach(z => chain(g, [V3(s * 0.2, 0.4, z), V3(s * 0.5, 0.05, z + 0.1)], [0.04, 0.03], c));
      chain(g, [V3(s * 0.08, 0.8, 0.9), V3(s * 0.3, 1.2, 1.4)], [0.025, 0.015], 0x1b2a34);
    });
    mergeGroup(g); scene.add(g);
    const F = PLACES.farm;
    bugs.push({ g, x: F.x + rnd(-6, 6), z: F.z + rnd(-4, 4), y: 0, vx: 0, vz: 0, vy: 0, wait: rnd(0.5, 3) });
  }
}
function updateBugs(dt) {
  const F = PLACES.farm;
  bugs.forEach(b => {
    if (b.y <= 0) {
      b.wait -= dt;
      if (b.wait <= 0) {
        const tx = F.x + rnd(-6.5, 6.5), tz = F.z + rnd(-4.5, 4.5);
        b.vx = (tx - b.x) / 0.9; b.vz = (tz - b.z) / 0.9; b.vy = 9.9; b.y = 0.01; b.wait = rnd(2, 4); b.g.rotation.y = Math.atan2(b.vx, b.vz);
        if (Math.hypot(me.x - b.x, me.z - b.z) < 14) playTone(0, 0.08, 2200, 2600, 0.03);
      }
    } else { b.vy -= 22 * dt; b.y = Math.max(0, b.y + b.vy * dt); b.x += b.vx * dt; b.z += b.vz * dt; }
    b.g.position.set(b.x, b.y, b.z);
  });
}
function catchBug(b) {
  scene.remove(b.g); bugs = bugs.filter(o => o !== b);
  burst(b.x, 0.8, b.z, [0x4b9f4a, 0xbbe90b], 8); sfx.pop();
  save.prog.bugs = (save.prog.bugs || 0) + 1;
  toast("🦗 Caught a giant bug! (" + save.prog.bugs + "/6)");
  store(); updateHud();
  if (save.prog.bugs >= 6) completeMission("bugs");
}

// ================= What can I do here? =================
function attractionAction(near) {
  for (const s of STATIONS) if (near(s.kx, s.kz, 3)) return train.rush === s ? { text: "The monorail is coming…" } : { text: "E: Ride the monorail", fn: () => callTrain(s) };
  if (near(ARENA_SPOT.x, ARENA_SPOT.z, 3)) return mosa.jump > 0 ? { text: "Watch the water!" } : { text: "E: Throw a fish to the Mosasaurus", fn: feedMosa };
  for (const b of bugs) if (near(b.x, b.z, 2.6)) return { text: "E: Catch the giant bug!", fn: () => catchBug(b) };
  for (const d of dinos) if (d.baby && near(d.x, d.z, 2)) return { text: "E: Pet the baby " + DINOS[d.kind].name, fn: () => petBaby(d) };
  return null;
}
function updateAttractions(dt) {
  moveTrain(dt);
  updateMosa(dt);
  updateBugs(dt);
  const u = sky.userData; u.t += dt;
  const a = u.t * 0.09;
  sky.position.set(Math.cos(a) * 75, 27 + Math.sin(u.t * 0.4) * 2, Math.sin(a) * 75);
  sky.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0);
  animateDino(sky, true, u.t * 0.5);
}
// Flying into a tall hotel just bumps you round it
function pushTall(p, alt, r) {
  colliders.filter(c => c.h > alt).forEach(c => {
    if (p.x > c.x0 - r && p.x < c.x1 + r && p.z > c.z0 - r && p.z < c.z1 + r) {
      const e = [[p.x - c.x0 + r, () => p.x = c.x0 - r], [c.x1 + r - p.x, () => p.x = c.x1 + r], [p.z - c.z0 + r, () => p.z = c.z0 - r], [c.z1 + r - p.z, () => p.z = c.z1 + r]].sort((a, b) => a[0] - b[0]);
      e[0][1]();
    }
  });
}
