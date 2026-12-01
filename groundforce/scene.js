// Nova Squadron: Ground Force. The 3D world.
// The moon Verdant (its ground, canyon and sky), the buildings, and the models for you,
// your drone Pip, the Armada's robots, and the Iron Crawler.

// ===== 1. Setting up =====
const canvas = document.getElementById("game");
const testing = location.search.includes("test");
const shadows = !location.search.includes("plain");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = shadows;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x8ad8d0, 80, 320);
renderer.setClearColor(0x8ad8d0);
const camera = new THREE.PerspectiveCamera(68, 1.5, 0.1, 3000);
scene.add(camera);

function fit() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

scene.add(new THREE.HemisphereLight(0xd8fff4, 0x3a4a2a, 0.65));
const sunLight = new THREE.DirectionalLight(0xfff4d8, 0.85);
sunLight.castShadow = shadows;
sunLight.shadow.mapSize.set(2048, 2048);
const shadowBox = sunLight.shadow.camera;
shadowBox.left = shadowBox.bottom = -60;
shadowBox.right = shadowBox.top = 60;
shadowBox.near = 1;
shadowBox.far = 250;
scene.add(sunLight, sunLight.target);

// ===== 2. Little helpers =====
function paint(colour, glow) {
  return new THREE.MeshPhongMaterial({ color: colour, emissive: glow || 0x000000, shininess: 30, flatShading: true });
}
function bright(colour) {
  return new THREE.MeshBasicMaterial({ color: colour });
}
function piece(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function box(parent, material, w, h, d, x, y, z) {
  return piece(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}
function ball(parent, material, r, x, y, z) {
  return piece(parent, new THREE.SphereGeometry(r, 12, 9), material, x, y, z);
}
function tube(parent, material, r0, r1, high, x, y, z) {
  return piece(parent, new THREE.CylinderGeometry(r0, r1, high, 10), material, x, y, z);
}
const glowDot = (function () {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const pen = c.getContext("2d");
  const fade = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.3, "rgba(255,255,255,0.6)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
function glow(parent, colour, size, x, y, z) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: colour, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  sprite.position.set(x, y, z);
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}
function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// ===== 3. The ground =====
// How high the ground is anywhere. Whisper Canyon runs down the middle, and mountains go all round.
function canyonWidth(z) {
  return 24 + 6 * Math.sin(z * 0.05);
}
function heightAt(x, z) {
  let h = 1.2 * Math.sin(x * 0.05) * Math.cos(z * 0.04) + 0.6 * Math.sin(x * 0.13 + z * 0.07);
  // The canyon's cliffs (between the outpost and the factory)
  const inCanyon = smooth((z + 85) / 12) * smooth((118 - z) / 12);
  h += inCanyon * smooth((Math.abs(x) - canyonWidth(z)) / 7) * 26;
  // Mountains all round the edge, so you can't wander off
  h += smooth((Math.abs(x) - 95) / 18) * 45;
  h += smooth((z - 285) / 18) * 45 + smooth((-325 - z) / 18) * 45;
  // The factory yard and the Crawler's plain are flat
  h *= 1 - 0.8 * smooth((-95 - z) / 10) * smooth((Math.abs(x) - 95) / -10);
  return h;
}

(function () {
  const shape = new THREE.PlaneGeometry(300, 720, 150, 360);
  shape.rotateX(-Math.PI / 2);
  shape.translate(0, 0, -20);
  const spots = shape.attributes.position;
  const colours = new Float32Array(spots.count * 3);
  const colour = new THREE.Color();
  const cliff = new THREE.Color(0x8a7a6a);
  for (let i = 0; i < spots.count; i++) {
    const x = spots.getX(i), z = spots.getZ(i);
    const y = heightAt(x, z);
    spots.setY(i, y);
    // Mossy green low down, bare rock up the cliffs
    colour.setHex(0x5a9a4a).lerp(cliff, smooth((y - 3) / 10));
    if (z < -95 && Math.abs(x) < 90) colour.lerp(new THREE.Color(0x8a8a7a), 0.6);     // (the Armada has paved over the ground here)
    colour.multiplyScalar(0.9 + Math.random() * 0.15);
    colours[i * 3] = colour.r;
    colours[i * 3 + 1] = colour.g;
    colours[i * 3 + 2] = colour.b;
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  const land = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true }));
  land.receiveShadow = true;
  scene.add(land);
})();

// The sky: Halcyon, the great striped planet, hangs over the moon
(function () {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const pen = c.getContext("2d");
  for (let y = 0; y < 256; y += 4) {
    pen.fillStyle = "hsl(" + (190 + Math.sin(y * 0.08) * 25) + ", 55%, " + (45 + Math.sin(y * 0.21) * 12) + "%)";
    pen.fillRect(0, y, 512, 4);
  }
  const planet = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), fog: false }));
  planet.position.set(-900, 700, -1800);
  scene.add(planet);
  const ring = new THREE.Mesh(new THREE.RingGeometry(800, 1150, 60), new THREE.MeshBasicMaterial({ color: 0xe8e0c8, transparent: true, opacity: 0.4, side: THREE.DoubleSide, fog: false }));
  ring.position.copy(planet.position);
  ring.rotation.x = Math.PI / 2 - 0.4;
  scene.add(ring);
})();

// ===== 4. Solid things =====
// Boxes and pillars you can't walk (or shoot) through: { x0, z0, x1, z1, top } and { x, z, r, top }
const solidBoxes = [];
const solidPosts = [];
function solidBox(x, z, w, d, high, y0) {
  const base = y0 === undefined ? heightAt(x, z) : y0;
  solidBoxes.push({ x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2, top: base + high });
}
function wallAt(material, x, z, w, d, high) {
  const y = heightAt(x, z) - 0.5;
  box(scene, material, w, high + 0.5, d, x, y + (high + 0.5) / 2, z);
  solidBox(x, z, w, d, high, y);
}

// Rocks and mossy boulders scattered about (they make good cover!)
const rockPaint = [paint(0x8a7e72), paint(0x6a6a62), paint(0x7a8a6a)];
function rock(x, z, size) {
  const y = heightAt(x, z);
  const r = piece(scene, new THREE.DodecahedronGeometry(size, 0), rockPaint[Math.floor(Math.abs(x * 7 + z)) % 3], x, y + size * 0.4, z);
  r.rotation.set(x, z, 0);
  r.scale.y = 0.75;
  solidPosts.push({ x: x, z: z, r: size * 0.85, top: y + size });
}
(function () {
  const spots = [[-12, 200, 2.2], [14, 190, 1.8], [-20, 170, 2.6], [22, 120, 2.4], [-8, 95, 2], [10, 60, 2.4], [-16, 40, 2], [6, 10, 2.8], [-6, -15, 2.2], [14, -45, 2], [-22, -60, 2.6],
    [-30, -220, 3], [28, -240, 3.4], [-10, -275, 2.6], [36, -290, 3], [-40, -255, 2.8], [12, -300, 2.4], [-55, 230, 3], [50, 210, 3]];
  for (const s of spots) rock(s[0], s[1], s[2]);
  // Trees with round puffy tops, in the open meadow by the landing zone
  const trunk = paint(0x6a4a32);
  const leaf = [paint(0x3f9a5a), paint(0x4aa86a), paint(0x2f8a4a)];
  for (const [x, z] of [[-40, 260], [-60, 200], [45, 255], [62, 175], [-48, 140], [55, 130], [-70, 250], [75, 240]]) {
    const y = heightAt(x, z);
    tube(scene, trunk, 0.4, 0.6, 7, x, y + 3.5, z);
    for (let n = 0; n < 3; n++) ball(scene, leaf[n], 2.6 - n * 0.4, x + (n - 1) * 1.2, y + 7.5 + n * 1.3, z);
    solidPosts.push({ x: x, z: z, r: 0.7, top: y + 10 });
  }
})();

// ===== 5. Models =====
// You: armour, a helmet with a glowing visor, a little backpack, a blaster, and a plasma blade
function makeHero(look, bladeColour) {
  const g = new THREE.Group();
  const main = paint(look.main);
  const trim = paint(look.trim);
  const dark = paint(0x2a2a34);
  const body = new THREE.Group();
  body.position.y = 1;
  g.add(body);
  box(body, main, 0.7, 0.75, 0.42, 0, 0.35, 0);
  box(body, trim, 0.72, 0.12, 0.44, 0, 0.1, 0);
  box(body, dark, 0.5, 0.55, 0.25, 0, 0.4, 0.3);            // backpack
  const head = new THREE.Group();
  head.position.y = 1.05;
  ball(head, main, 0.3, 0, 0, 0);
  box(head, bright(0x6af0ff), 0.44, 0.12, 0.1, 0, 0.02, -0.25);
  box(head, trim, 0.06, 0.25, 0.2, 0, 0.25, 0.05);
  body.add(head);
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(s * 0.18, 0, 0);
    box(hip, dark, 0.22, 0.85, 0.24, 0, -0.45, 0);
    box(hip, main, 0.26, 0.2, 0.34, 0, -0.9, -0.05);
    body.add(hip);
    legs.push(hip);
  }
  // Right arm holds the blaster; left arm holds the plasma blade
  const gunArm = new THREE.Group();
  gunArm.position.set(0.45, 0.6, 0);
  box(gunArm, main, 0.18, 0.6, 0.18, 0, -0.2, -0.1).rotation.x = -1.2;
  const gun = new THREE.Group();
  gun.position.set(0, -0.15, -0.5);
  box(gun, dark, 0.12, 0.18, 0.6, 0, 0, 0);
  box(gun, trim, 0.13, 0.06, 0.3, 0, 0.1, -0.05);
  gunArm.add(gun);
  body.add(gunArm);
  const bladeArm = new THREE.Group();
  bladeArm.position.set(-0.45, 0.6, 0);
  box(bladeArm, main, 0.18, 0.6, 0.18, 0, -0.28, 0);
  const blade = new THREE.Group();
  blade.position.set(0, -0.55, -0.05);
  tube(blade, dark, 0.05, 0.05, 0.28, 0, 0, 0);
  const beam = tube(blade, bright(bladeColour), 0.045, 0.045, 1.2, 0, 0.75, 0);
  beam.castShadow = false;
  const beamGlow = glow(blade, bladeColour, 1.4, 0, 0.75, 0);
  blade.userData.beam = beam;
  blade.userData.glow = beamGlow;
  bladeArm.add(blade);
  body.add(bladeArm);
  return { group: g, body: body, legs: legs, gunArm: gunArm, bladeArm: bladeArm, blade: blade, muzzle: gun };
}

// Pip, your little helper drone: a white ball with a blue eye and spinning rotors
function makePip() {
  const g = new THREE.Group();
  ball(g, paint(0xf0f0f4), 0.28, 0, 0, 0);
  ball(g, bright(0x6af0ff), 0.1, 0, 0.02, -0.24);
  piece(g, new THREE.TorusGeometry(0.34, 0.04, 6, 16), paint(0xffb02a), 0, 0, 0).rotation.x = Math.PI / 2;
  const rotor = box(g, paint(0x3a3a48), 0.7, 0.02, 0.08, 0, 0.32, 0);
  tube(g, paint(0x3a3a48), 0.02, 0.02, 0.15, 0, 0.25, 0);
  g.userData.rotor = rotor;
  return g;
}

// An Iron Trooper: a grey robot with a single red eye-slit (a Heavy Trooper is bigger, with shoulder armour)
function makeRobot(kind) {
  const heavy = kind === "heavy";
  const s = heavy ? 1.3 : 1;
  const g = new THREE.Group();
  const metal = paint(heavy ? 0x5a5a64 : 0x8a8a94);
  const dark = paint(0x2a2a30);
  const red = bright(0xff3a2a);
  const body = new THREE.Group();
  body.position.y = 1.05 * s;
  g.add(body);
  box(body, metal, 0.6 * s, 0.8 * s, 0.35 * s, 0, 0.4 * s, 0);
  box(body, paint(0xd8442e), 0.62 * s, 0.1 * s, 0.37 * s, 0, 0.55 * s, 0);
  if (heavy) for (const side of [-1, 1]) box(body, dark, 0.35, 0.25, 0.5, side * 0.5, 0.85, 0);
  const head = new THREE.Group();
  head.position.y = 1.0 * s;
  box(head, metal, 0.36 * s, 0.32 * s, 0.34 * s, 0, 0, 0);
  box(head, red, 0.3 * s, 0.06 * s, 0.05, 0, 0.02, -0.18 * s);
  tube(head, dark, 0.015, 0.015, 0.3, 0.12 * s, 0.3 * s, 0);
  body.add(head);
  const legs = [];
  for (const side of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.17 * s, 0, 0);
    box(hip, dark, 0.14 * s, 0.95 * s, 0.14 * s, 0, -0.5 * s, 0);
    box(hip, metal, 0.22 * s, 0.1 * s, 0.32 * s, 0, -1.0 * s, -0.06);
    body.add(hip);
    legs.push(hip);
  }
  const arm = new THREE.Group();
  arm.position.set(0.4 * s, 0.65 * s, 0);
  box(arm, dark, 0.12 * s, 0.55 * s, 0.12 * s, 0, -0.2, -0.1).rotation.x = -1.2;
  box(arm, dark, 0.1 * s, 0.15 * s, (heavy ? 0.9 : 0.6) * s, 0, -0.15, -0.55 * s);
  body.add(arm);
  box(body, dark, 0.12 * s, 0.6 * s, 0.12 * s, -0.4 * s, 0.35 * s, 0);
  return { group: g, body: body, legs: legs, head: head, height: 2.2 * s };
}

// A sentry turret: a pillar with a turning head and two barrels
function makeTurret() {
  const g = new THREE.Group();
  const metal = paint(0x5a5a64);
  tube(g, metal, 0.6, 0.9, 2.2, 0, 1.1, 0);
  const head = new THREE.Group();
  head.position.y = 2.6;
  box(head, metal, 1.2, 0.8, 1.2, 0, 0, 0);
  box(head, bright(0xff3a2a), 0.9, 0.12, 0.05, 0, 0.15, -0.62);
  for (const s of [-1, 1]) {
    const barrel = tube(head, paint(0x2a2a30), 0.08, 0.08, 1.2, s * 0.3, -0.1, -0.9);
    barrel.rotation.x = Math.PI / 2;
  }
  g.add(head);
  return { group: g, head: head, height: 3.2 };
}

// A colonist in an energy cage
function makeColonist() {
  const g = new THREE.Group();
  const shirt = paint([0xd8a03a, 0x4a9ad8, 0xc84a8a][Math.floor(Math.random() * 3)]);
  box(g, paint(0x3a3a48), 0.4, 0.8, 0.25, 0, 0.4, 0);
  box(g, shirt, 0.5, 0.65, 0.3, 0, 1.15, 0);
  ball(g, paint(0xe8b890), 0.22, 0, 1.7, 0);
  box(g, paint(0x5a3a1a), 0.42, 0.12, 0.42, 0, 1.86, 0);
  return g;
}
function makeCage() {
  const g = new THREE.Group();
  const metal = paint(0x4a4a54);
  box(g, metal, 2.8, 0.3, 2.8, 0, 0.15, 0);
  box(g, metal, 2.8, 0.3, 2.8, 0, 3.1, 0);
  for (const [x, z] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) box(g, metal, 0.2, 3, 0.2, x, 1.6, z);
  const field = piece(g, new THREE.BoxGeometry(2.5, 2.7, 2.5), new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }), 0, 1.6, 0);
  field.castShadow = false;
  const panel = new THREE.Group();
  panel.position.set(2.1, 0, 0);
  box(panel, metal, 0.3, 1.2, 0.5, 0, 0.6, 0);
  box(panel, bright(0xff3a2a), 0.32, 0.25, 0.3, 0, 1.15, 0);
  g.add(panel);
  g.userData.field = field;
  g.userData.light = panel.children[1];
  return g;
}

// A power core: a tall glowing cylinder in a metal frame
function makeCore() {
  const g = new THREE.Group();
  const metal = paint(0x4a4a54);
  box(g, metal, 2.6, 0.5, 2.6, 0, 0.25, 0);
  box(g, metal, 2.6, 0.4, 2.6, 0, 5, 0);
  const core = tube(g, new THREE.MeshPhongMaterial({ color: 0x7af0ff, emissive: 0x2a8aaa, transparent: true, opacity: 0.9 }), 0.8, 0.8, 4.3, 0, 2.6, 0);
  core.castShadow = false;
  for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) box(g, metal, 0.2, 4.6, 0.2, x, 2.6, z);
  const shine = glow(g, 0x7af0ff, 7, 0, 2.6, 0);
  g.userData.core = core;
  g.userData.shine = shine;
  return g;
}

// The Iron Crawler: a giant tank on two sets of treads, with a big cannon on top and
// three glowing vents (its weak spots) on its sides and back
function makeCrawler() {
  const g = new THREE.Group();
  const iron = paint(0x4a4a54);
  const dark = paint(0x24242c);
  const red = paint(0xd8442e, 0x3a0a0a);
  for (const s of [-1, 1]) {
    box(g, dark, 3.4, 3.6, 18, s * 6.2, 1.8, 0);
    for (let n = 0; n < 9; n++) box(g, iron, 3.5, 0.5, 0.7, s * 6.2, 3.6, -8 + n * 2);
  }
  box(g, iron, 9, 4.5, 16, 0, 4.6, 0);
  box(g, red, 9.2, 0.6, 16.2, 0, 5.4, 0);
  box(g, iron, 7, 2.5, 7, 0, 7.6, -1);
  const turret = new THREE.Group();
  turret.position.set(0, 9.2, -1);
  box(turret, iron, 5, 2, 5, 0, 0, 0);
  const barrel = tube(turret, dark, 0.6, 0.7, 9, 0, 0.2, -6);
  barrel.rotation.x = Math.PI / 2;
  box(turret, bright(0xff3a2a), 3, 0.3, 0.1, 0, 0.5, -2.55);
  g.add(turret);
  // The three vents: one on each side, and one at the back
  const vents = [];
  for (const [x, z, turn] of [[-4.55, 2, Math.PI / 2], [4.55, 2, -Math.PI / 2], [0, 8.05, Math.PI]]) {
    const v = new THREE.Group();
    v.position.set(x, 4.6, z);
    v.rotation.y = turn;
    box(v, dark, 2.6, 2.2, 0.2, 0, 0, 0);
    for (let n = 0; n < 4; n++) box(v, bright(0xffa03a), 2.2, 0.25, 0.25, 0, -0.75 + n * 0.5, -0.05);
    const shine = glow(v, 0xff8a2a, 5, 0, 0, -0.5);
    g.add(v);
    vents.push({ model: v, shine: shine, hp: 12, dead: false });
  }
  return { group: g, turret: turret, vents: vents };
}

// Your fighter, landed in the meadow (the same design as in Nova Squadron)
function makeFighter(main, trim) {
  const g = new THREE.Group();
  const body = paint(main);
  const stripe = paint(trim);
  const dark = paint(0x2a2a34);
  const pipe = function (r0, r1, long, x, y, z) {
    const m = tube(g, dark === undefined ? body : body, r0, r1, long, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  pipe(0.6, 0.9, 6, 0, 0, 0);
  piece(g, new THREE.ConeGeometry(0.6, 2.2, 10), body, 0, 0, -4.1).rotation.x = -Math.PI / 2;
  const glass = ball(g, new THREE.MeshPhongMaterial({ color: 0x6ac8ff, emissive: 0x0a2a4a, shininess: 120, transparent: true, opacity: 0.85 }), 0.55, 0, 0.45, -1.4);
  glass.scale.set(1, 0.7, 1.8);
  for (const s of [-1, 1]) {
    box(g, body, 4.2, 0.15, 1.8, s * 2.4, 0, 0.6).rotation.y = s * 0.25;
    box(g, stripe, 3, 0.17, 0.35, s * 2.2, 0, 0.15).rotation.y = s * 0.25;
    pipe(0.45, 0.55, 2.4, s * 1.1, -0.2, 2.2);
    box(g, dark, 0.12, 1.2, 0.12, s * 1.6, -0.9, 0.6);       // landing legs
    box(g, stripe, 0.12, 1.2, 1.2, s * 1.1, 0.7, 2.4).rotation.x = -0.3;
  }
  return g;
}

// ===== 6. Laser bolts and explosions =====
const boltMeshes = {
  mine: new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 2.2), bright(0x6af0ff), 120),
  theirs: new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 2.2), bright(0xff6a2a), 160),
};
for (const k in boltMeshes) {
  boltMeshes[k].frustumCulled = false;
  boltMeshes[k].count = 0;
  boltMeshes[k].castShadow = false;
  scene.add(boltMeshes[k]);
}
const booms = [];
for (let n = 0; n < 24; n++) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xffa040, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  sprite.visible = false;
  scene.add(sprite);
  booms.push({ sprite: sprite, t: 1, size: 1 });
}
let boomNext = 0;
function boom(x, y, z, size, colour) {
  for (let k = 0; k < 3; k++) {
    const b = booms[boomNext];
    boomNext = (boomNext + 1) % booms.length;
    b.sprite.position.set(x + (Math.random() - 0.5) * size * 0.5, y + (Math.random() - 0.5) * size * 0.5, z + (Math.random() - 0.5) * size * 0.5);
    b.sprite.material.color.setHex(k === 0 ? 0xffffff : colour || 0xffa040);
    b.size = size * (1 + k * 0.5);
    b.t = -k * 0.07;
    b.sprite.visible = true;
  }
}
function updateBooms(dt) {
  for (const b of booms) {
    if (!b.sprite.visible) continue;
    b.t += dt * 1.8;
    if (b.t < 0) continue;
    if (b.t >= 1) {
      b.sprite.visible = false;
      continue;
    }
    b.sprite.scale.setScalar(b.size * (0.4 + b.t * 1.6));
    b.sprite.material.opacity = 1 - b.t;
  }
}
