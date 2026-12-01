// Nova Squadron: the 3D world.
// Space, stars, a planet, every ship, laser bolts and explosions.

// ===== 1. Setting up =====
const canvas = document.getElementById("game");
const testing = location.search.includes("test");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x04040c);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1.5, 0.5, 12000);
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

// Light from the star Halcyon, and a little bluish light from everywhere else
scene.add(new THREE.HemisphereLight(0x9ab8ff, 0x2a1a3a, 0.55));
const sunLight = new THREE.DirectionalLight(0xfff0d8, 1.1);
sunLight.position.set(0.6, 0.4, 0.7);
scene.add(sunLight);

// ===== 2. Little helpers =====
function paint(colour, glow) {
  return new THREE.MeshPhongMaterial({ color: colour, emissive: glow || 0x000000, shininess: 40, flatShading: true });
}
function bright(colour) {
  return new THREE.MeshBasicMaterial({ color: colour });
}
function piece(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
function box(parent, material, w, h, d, x, y, z) {
  return piece(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}
function ball(parent, material, r, x, y, z) {
  return piece(parent, new THREE.SphereGeometry(r, 12, 9), material, x, y, z);
}
// A cylinder lying along the z direction (front to back)
function pipe(parent, material, r0, r1, long, x, y, z) {
  const mesh = piece(parent, new THREE.CylinderGeometry(r0, r1, long, 10), material, x, y, z);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}
// A soft round glow, drawn once on a little canvas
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

// ===== 3. Space =====
// The sky: a huge ball painted with a purple-and-blue nebula, that always stays round the camera
const sky = (function () {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const pen = c.getContext("2d");
  pen.fillStyle = "#04040c";
  pen.fillRect(0, 0, 1024, 512);
  const clouds = [[200, 200, 260, "rgba(120,60,200,0.35)"], [700, 300, 300, "rgba(40,90,200,0.3)"], [450, 150, 180, "rgba(220,80,160,0.22)"], [900, 120, 160, "rgba(60,160,200,0.2)"], [100, 380, 200, "rgba(200,120,60,0.15)"]];
  for (const cloud of clouds) {
    const fade = pen.createRadialGradient(cloud[0], cloud[1], 0, cloud[0], cloud[1], cloud[2]);
    fade.addColorStop(0, cloud[3]);
    fade.addColorStop(1, "rgba(0,0,0,0)");
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 1024, 512);
  }
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, depthWrite: false, fog: false }));
  mesh.renderOrder = -1;
  scene.add(mesh);
  return mesh;
})();

// Thousands of stars, also following the camera
const stars = (function () {
  const count = 3000;
  const spots = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const a = Math.random() * Math.PI * 2;
    const b = Math.acos(Math.random() * 2 - 1);
    spots[n * 3] = Math.sin(b) * Math.cos(a) * 8000;
    spots[n * 3 + 1] = Math.cos(b) * 8000;
    spots[n * 3 + 2] = Math.sin(b) * Math.sin(a) * 8000;
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const dots = new THREE.Points(shape, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false }));
  scene.add(dots);
  return dots;
})();

// The planet Halcyon, with rings, and its star
const planet = new THREE.Group();
(function () {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const pen = c.getContext("2d");
  for (let y = 0; y < 256; y += 4) {
    pen.fillStyle = "hsl(" + (190 + Math.sin(y * 0.08) * 25) + ", 55%, " + (38 + Math.sin(y * 0.21) * 12) + "%)";
    pen.fillRect(0, y, 512, 4);
  }
  for (let n = 0; n < 30; n++) {
    pen.fillStyle = "rgba(255,255,255,0.25)";
    pen.beginPath();
    pen.ellipse(Math.random() * 512, Math.random() * 256, 30 + Math.random() * 40, 6, 0, 0, Math.PI * 2);
    pen.fill();
  }
  piece(planet, new THREE.SphereGeometry(1400, 48, 32), new THREE.MeshPhongMaterial({ map: new THREE.CanvasTexture(c), shininess: 5 }), 0, 0, 0);
  const ring = piece(planet, new THREE.RingGeometry(1800, 2600, 64), new THREE.MeshBasicMaterial({ color: 0xc8b898, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, 0, 0);
  ring.rotation.x = Math.PI / 2 - 0.35;
  planet.position.set(-4000, -1500, -6000);
  scene.add(planet);
  glow(scene, 0xfff0c0, 1800, 6000, 3500, 5500);
})();

// ===== 4. Ships =====
// Every ship is built pointing along "minus z" (forwards), with "plus y" up.

// Your fighter (and your wingmen's): swept-forward wings, twin engines, a glass cockpit
function makeFighter(main, trim) {
  const g = new THREE.Group();
  const body = paint(main);
  const stripe = paint(trim);
  const dark = paint(0x2a2a34);
  pipe(g, body, 0.6, 0.9, 6, 0, 0, 0);
  piece(g, new THREE.ConeGeometry(0.6, 2.2, 10), body, 0, 0, -4.1).rotation.x = -Math.PI / 2;
  const glass = ball(g, new THREE.MeshPhongMaterial({ color: 0x6ac8ff, emissive: 0x0a2a4a, shininess: 120, transparent: true, opacity: 0.85 }), 0.55, 0, 0.45, -1.4);
  glass.scale.set(1, 0.7, 1.8);
  for (const s of [-1, 1]) {
    // Wings sweep forward a little, with a stripe and a laser cannon at each tip
    const wing = box(g, body, 4.2, 0.15, 1.8, s * 2.4, 0, 0.6);
    wing.rotation.y = s * 0.25;
    box(g, stripe, 3, 0.17, 0.35, s * 2.2, 0, 0.15).rotation.y = s * 0.25;
    pipe(g, dark, 0.12, 0.12, 2.2, s * 4.45, 0, -0.6);
    pipe(g, dark, 0.45, 0.55, 2.4, s * 1.1, -0.2, 2.2);
    glow(g, 0x6ad8ff, 2.2, s * 1.1, -0.2, 3.5);
    const fin = box(g, stripe, 0.12, 1.2, 1.2, s * 1.1, 0.7, 2.4);
    fin.rotation.x = -0.3;
  }
  return g;
}

// Iron Armada fighters: a dark ball-shaped cockpit between two jagged blade wings
function makeRaider(kind) {
  const look = ENEMIES[kind];
  const g = new THREE.Group();
  const body = paint(look.colour);
  const trim = paint(look.trim, look.trim === 0xd8442e ? 0x3a0a0a : 0x3a2000);
  if (kind === "drone") {
    // A target drone: a yellow ball with stripes
    ball(g, body, 1.6, 0, 0, 0);
    for (const y of [-0.6, 0.6]) piece(g, new THREE.TorusGeometry(1.5, 0.12, 6, 18), trim, 0, y, 0).rotation.x = Math.PI / 2;
    return g;
  }
  ball(g, body, 1.3, 0, 0, 0);
  ball(g, trim, 0.5, 0, 0.2, -1.1);
  for (const s of [-1, 1]) {
    const arm = box(g, body, 2, 0.3, 0.4, s * 1.6, 0, 0);
    const blade = new THREE.Shape();
    blade.moveTo(0, -2.2);
    blade.lineTo(0.6, -0.6);
    blade.lineTo(0.6, 1.4);
    blade.lineTo(0, 2.4);
    blade.lineTo(-0.3, 0.4);
    blade.lineTo(0, -2.2);
    const wing = piece(g, new THREE.ExtrudeGeometry(blade, { depth: 0.15, bevelEnabled: false }), body, s * 2.7, 0, 0);
    wing.rotation.set(Math.PI / 2, s * 0.15, 0);
    box(g, trim, 0.2, 0.2, 3.4, s * 2.95, 0.12, 0);
    if (kind === "hunter") pipe(g, trim, 0.1, 0.1, 2.5, s * 1, -0.6, -1.2);
  }
  glow(g, look.trim, 2, 0, 0, 1.4);
  return g;
}

// Your carrier, the Bright Harbour: a long white ship with a landing deck and a tall bridge
function makeCarrier() {
  const g = new THREE.Group();
  const white = paint(0xe0e4ea);
  const grey = paint(0x8a929e);
  const blue = paint(0x3a7ad8, 0x0a1a3a);
  box(g, white, 40, 14, 220, 0, 0, 0);
  box(g, grey, 60, 3, 160, 0, 8, 10);                        // the flight deck on top
  box(g, white, 16, 22, 30, 22, 20, 40);                     // the bridge tower
  for (let n = 0; n < 5; n++) box(g, bright(0xaee8ff), 16.2, 1.5, 2, 22, 26, 28 + n * 6);
  for (const s of [-1, 1]) {
    pipe(g, grey, 9, 11, 30, s * 14, -2, 120);
    glow(g, 0x6ad8ff, 40, s * 14, -2, 138);
  }
  piece(g, new THREE.ConeGeometry(20, 50, 4), white, 0, 0, -135).rotation.set(-Math.PI / 2, 0, Math.PI / 4);
  for (let n = 0; n < 8; n++) box(g, blue, 1, 1, 6, -30.5, 8.6, -60 + n * 18);
  return g;
}

// A freighter: a cockpit at the front, then a row of big cargo boxes
function makeFreighter() {
  const g = new THREE.Group();
  const hull = paint(0xb89a6a);
  const crate = [paint(0x8a6a4a), paint(0x6a8a6a), paint(0x6a7a9a)];
  pipe(g, hull, 3, 4, 50, 0, 0, 0);
  ball(g, hull, 5, 0, 1, -26).scale.set(1, 0.8, 1.2);
  for (let n = 0; n < 4; n++) for (const s of [-1, 1]) box(g, crate[(n + (s > 0 ? 1 : 0)) % 3], 6, 6, 8, s * 6, 0, -14 + n * 10);
  glow(g, 0xffb06a, 14, 0, 0, 27);
  return g;
}

// The jump gate: a giant ring with lights round it
function makeGate() {
  const g = new THREE.Group();
  piece(g, new THREE.TorusGeometry(70, 6, 10, 40), paint(0x6a6a7a), 0, 0, 0);
  for (let n = 0; n < 12; n++) glow(g, 0x6af0ff, 22, Math.cos(n * Math.PI / 6) * 70, Math.sin(n * Math.PI / 6) * 70, 0);
  const swirl = piece(g, new THREE.CircleGeometry(64, 40), new THREE.MeshBasicMaterial({ color: 0x3a8aff, transparent: true, opacity: 0.25, side: THREE.DoubleSide }), 0, 0, 0);
  g.userData.swirl = swirl;
  return g;
}

// A training ring: a glowing hoop to fly through
function makeRing() {
  const g = new THREE.Group();
  piece(g, new THREE.TorusGeometry(14, 1, 8, 32), new THREE.MeshBasicMaterial({ color: 0x6af0ff }), 0, 0, 0);
  return g;
}

// The Iron Dreadnought: a long dark spine with blocks and rings along it, shield domes on its
// back, gun turrets all over, and three huge engines at the back.
// Gives back the model, and the parts you can shoot: { domes, engines, turrets }
function makeDreadnought() {
  const g = new THREE.Group();
  const iron = paint(0x3a3a44);
  const darker = paint(0x24242c);
  const red = paint(0xd8442e, 0x4a0a0a);
  box(g, iron, 60, 40, 560, 0, 0, 0);
  for (let n = 0; n < 6; n++) {
    piece(g, new THREE.TorusGeometry(48, 6, 6, 20), darker, 0, 0, -220 + n * 85);
    box(g, iron, 90, 18, 40, 0, -8, -200 + n * 85);
  }
  box(g, darker, 30, 50, 60, 0, 40, 150);                    // the command tower near the back
  for (let n = 0; n < 6; n++) box(g, bright(0xff6a3a), 30.4, 2, 3, 0, 52, 125 + n * 9);
  piece(g, new THREE.ConeGeometry(30, 80, 6), iron, 0, 0, -320).rotation.x = -Math.PI / 2;
  for (let n = 0; n < 20; n++) box(g, red, 1.5, 1.5, 8, (n % 2 ? -1 : 1) * 30.8, 6, -260 + n * 26);
  const domes = [];
  for (let n = 0; n < 4; n++) {
    const dome = new THREE.Group();
    dome.position.set((n % 2 ? -1 : 1) * 16, 20, -180 + n * 70);
    piece(dome, new THREE.SphereGeometry(12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x5ad8ff, emissive: 0x1a5a8a, transparent: true, opacity: 0.85, shininess: 120 }), 0, 0, 0);
    glow(dome, 0x5ad8ff, 40, 0, 6, 0);
    g.add(dome);
    domes.push({ model: dome, hp: 12, r: 13, dead: false });
  }
  const engines = [];
  for (const [x, y] of [[0, 0], [-34, -6], [34, -6]]) {
    const engine = new THREE.Group();
    engine.position.set(x, y, 285);
    pipe(engine, darker, 16, 20, 30, 0, 0, 0);
    const fire = glow(engine, 0xff8a3a, 70, 0, 0, 20);
    g.add(engine);
    engines.push({ model: engine, fire: fire, hp: 20, r: 20, dead: false });
  }
  const turrets = [];
  for (let n = 0; n < 8; n++) {
    const t = new THREE.Group();
    t.position.set((n % 2 ? -1 : 1) * 30, 21, -240 + n * 62);
    piece(t, new THREE.CylinderGeometry(4, 5, 4, 10), darker, 0, 0, 0);
    const gun = new THREE.Group();
    gun.position.y = 3;
    pipe(gun, iron, 0.8, 0.8, 9, 0, 0, -4.5);
    t.add(gun);
    g.add(t);
    turrets.push({ model: t, gun: gun, hp: 4, r: 6, dead: false, shotAt: Math.random() * 3 });
  }
  return { group: g, domes: domes, engines: engines, turrets: turrets };
}

// An asteroid: a lumpy grey rock
const rockShapes = [0, 1, 2].map(function (n) {
  const shape = new THREE.DodecahedronGeometry(1, 1);
  const spots = shape.attributes.position;
  for (let i = 0; i < spots.count; i++) {
    const wobble = 0.8 + 0.4 * Math.abs(Math.sin(i * 1.7 + n * 3));
    spots.setXYZ(i, spots.getX(i) * wobble, spots.getY(i) * wobble, spots.getZ(i) * wobble);
  }
  shape.computeVertexNormals();
  return shape;
});
const rockPaint = [paint(0x8a827a), paint(0x6a645e), paint(0x9a8a7a)];

// ===== 5. Laser bolts and explosions =====
// Bolts are drawn as many copies of one glowing stick (that is what makes lots of them fast)
const boltMeshes = {
  mine: new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.25, 6), bright(0x6af0ff), 200),
  theirs: new THREE.InstancedMesh(new THREE.BoxGeometry(0.35, 0.35, 6), bright(0xff7a2a), 200),
};
for (const k in boltMeshes) {
  boltMeshes[k].frustumCulled = false;
  boltMeshes[k].count = 0;
  scene.add(boltMeshes[k]);
}

// A pool of explosion flashes, used again and again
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
    b.sprite.position.set(x + (Math.random() - 0.5) * size, y + (Math.random() - 0.5) * size, z + (Math.random() - 0.5) * size);
    b.sprite.material.color.setHex(k === 0 ? 0xffffff : colour || 0xffa040);
    b.size = size * (1 + k * 0.6);
    b.t = -k * 0.08;
    b.sprite.visible = true;
  }
}
function updateBooms(dt) {
  for (const b of booms) {
    if (!b.sprite.visible) continue;
    b.t += dt * 1.6;
    if (b.t < 0) continue;
    if (b.t >= 1) {
      b.sprite.visible = false;
      continue;
    }
    b.sprite.scale.setScalar(b.size * (0.4 + b.t * 1.8));
    b.sprite.material.opacity = 1 - b.t;
  }
}
