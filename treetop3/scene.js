// Treetop Island: the scene.
// The island and the sea, the forest, the things you can pick up, the dinosaur models,
// and your treehouse, which is built from the design you chose.

// ===== 1. Setting up =====
const canvas = document.getElementById("game");
const testing = location.search.includes("test");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x9fd8f4, 60, 420);
const camera = new THREE.PerspectiveCamera(68, 1.5, 0.15, 1400);
camera.rotation.order = "YXZ";
// Add ?plain to the address to switch shadows off (if the game runs slowly)
const shadows = !location.search.includes("plain");
renderer.shadowMap.enabled = shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const dice = seeded(2718);
const helper = new THREE.Object3D();

function fit() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== w || size.y !== h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

const skyLight = new THREE.HemisphereLight(0xd8ecff, 0x4a6a3a, 0.62);
scene.add(skyLight);
const sunLight = new THREE.DirectionalLight(0xfff0d0, 0.75);
sunLight.castShadow = shadows;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = sunLight.shadow.camera.bottom = -70;
sunLight.shadow.camera.right = sunLight.shadow.camera.top = 70;
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 400;
sunLight.shadow.bias = -0.0008;
scene.add(sunLight, sunLight.target);

// ===== 2. Little helpers =====
function paint(colour, glowColour) {
  return new THREE.MeshPhongMaterial({ color: colour, emissive: glowColour || 0x000000, shininess: 10, flatShading: true });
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

// A box, in one line
function box(parent, material, w, h, d, x, y, z) {
  return piece(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}

// A ball squashed into an egg shape: rx wide, ry tall, rz long
const ballShape = new THREE.SphereGeometry(1, 18, 13);          // (lots of little faces, so dinosaurs look smooth)
function ball(parent, material, rx, ry, rz, x, y, z) {
  const mesh = piece(parent, ballShape, material, x, y, z);
  mesh.scale.set(rx, ry, rz);
  return mesh;
}

// Everything that should throw a shadow goes through here
function shade(thing) {
  thing.traverse(function (part) {
    if (part.isMesh && !part.material.transparent) part.castShadow = true;
  });
  return thing;
}

// A soft round glow (a picture of a fuzzy dot)
const glowDot = (function () {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const pen = c.getContext("2d");
  const fade = pen.createRadialGradient(32, 32, 2, 32, 32, 32);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.4, "rgba(255,255,255,0.4)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
// A standing cylinder: radius at the top, radius at the bottom, and how tall it is
function post(parent, material, top, bottom, high, x, y, z) {
  return piece(parent, new THREE.CylinderGeometry(top, bottom, high, 10), material, x, y, z);
}

// A soft round glow (a picture that always faces you)
function glow(parent, colour, size, x, y, z) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: colour, depthWrite: false, transparent: true }));
  sprite.position.set(x, y, z);
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}

// ===== 3. The island and the sea =====
// How thick the forest is at a spot: 0 = no trees at all, 1 = a tree on every patch
function forestAt(x, z) {
  const here = { x: x, z: z };
  if (biomeAt(x, z) || Math.max(biomeWeight("tundra", x, z), biomeWeight("desert", x, z), biomeWeight("volcano", x, z)) > 0.3) return 0;     // (the new lands have plants of their own)
  for (const spot of NEW_PLACES) {
    if (gap(here, spot) < spot.r + 4) return 0;
  }
  if (gap(here, RADIO) < 14) return 0;
  if (gap(here, OVI_PEN) < OVI_PEN.r + 6) return 0;      // (a clearing for the Oviraptor Pen)
  if (MONORAIL.some(function (st) { return gap(here, st) < MONO_R + 5; }) || nearMonorail(x, z, 4)) return 0;      // (the old monorail)
  if (ZIP_STATIONS.some(function (st) { return gap(here, st) < 6; })) return 0;      // (room for zip line stations)
  // Lost Park: no trees in the stadium, near the aviary's glass, or in the gateway; a few inside the dome
  if (stadiumE(x, z) < 2.3) return 0;
  const inDome = Math.hypot(x - AVIARY.x, z - AVIARY.z);
  if (inDome < AVIARY.r + 5) return inDome < AVIARY.r * 0.6 && Math.hypot(x - AVIARY.pond.x, z - AVIARY.pond.z) > 11 ? 0.35 : 0;
  if (gap(here, parkSpot(262, 0)) < 12) return 0;
  if (gap(here, dockSpot(-6, 0)) < 12) return 0;      // (the start of the dock)
  if (gap(here, GENLAB) < 16 || gap(here, GYRO) < 13 || gap(here, GONDOLA.a) < 11 || gap(here, GONDOLA.b) < 11) return 0;
  for (const p of GONDOLA.path) if (gap(here, p) < 5) return 0;
  if (tunnelGap(x, z, GONDOLA.a, GONDOLA.b) < 4 && Math.hypot(x, z) > 250) return 0;      // (under the gondola cable)
  if (gap(here, VISITOR) < 18 || gap(here, ZOO) < ZOO.half + 5 || gap(here, CAROUSEL) < CAROUSEL.r + 6 || gap(here, ICECREAM) < 5) return 0;      // (the Visitor Centre, the Petting Zoo, the carousel and the ice cream stand)
  if (gap(here, { x: HOME.x + LODGE.x, z: HOME.z + LODGE.z }) < LODGE.r + 3) return 0;      // (the Sky Lodge's giant tree needs room)
  if (nearZipLine(x, z)) return 0;
  if (gap(here, { x: HOME.x + CASTLE.x, z: HOME.z + CASTLE.z }) < CASTLE.r + 4) return 0;      // (the Treetop Castle is HUGE)                  // (and so does its zip line, so you don't crash into the leaves!)
  if (groundAt(x, z) < 1.3 || gap(here, HOME) < 17 || gap(here, YARD) < YARD.r + 3 || gap(here, BARN) < 8) return 0;
  for (const ruin of RUINS) {
    if (gap(here, ruin) < ruin.r + 3) return 0;
  }
  for (const nest of NESTS.concat(PET_NESTS)) {
    if (gap(here, nest) < 6) return 0;
  }
  if (gap(here, MEADOW) < MEADOW.r * 0.85) return 0.05;
  if (bump(x, z, RIDGE, RIDGE.r) > 0.5) return 0.07;
  if (gap(here, LAKE) < LAKE.r + 10) return 0.25;
  return 0.5 + 0.2 * Math.sin(x * 0.04) * Math.cos(z * 0.05);
}

let landMesh = null;
(function () {
  const shape = new THREE.PlaneGeometry(1000, 1000, 200, 200);
  shape.rotateX(-Math.PI / 2);
  const spots = shape.attributes.position;
  const colours = new Float32Array(spots.count * 3);
  const colour = new THREE.Color();
  const other = new THREE.Color();
  for (let i = 0; i < spots.count; i++) {
    const x = spots.getX(i);
    const z = spots.getZ(i);
    const y = groundAt(x, z);
    spots.setY(i, y);
    const thick = forestAt(x, z);
    const bowl = stadiumE(x, z);
    if (bowl < 1.8 && bowl > 0.97) colour.setHex(bowl < 1.13 ? 0xd8d4ca : 0xb8b4aa);   // the stadium's concrete
    else if (y < -0.3) colour.setHex(bowl < 1 ? 0x2a7aa8 : 0x3a7a8a);                 // under the water (the lagoon is extra blue)
    else if (y < 1.2) colour.setHex(0xe8d8a0);                                     // sand
    else if (bump(x, z, RIDGE, RIDGE.r) > 0.5) colour.setHex(0x8a8478);            // bare rock
    else colour.setHex(0x6ab84a).lerp(other.setHex(0x2f6a34), clamp(thick * 1.8, 0, 1));   // grass, darker under the trees
    // The new lands: snow, sand, and dark volcanic rock (blending in at their edges)
    if (y > -0.3) {
      const snow = biomeWeight("tundra", x, z);
      const sand = biomeWeight("desert", x, z);
      const ash = biomeWeight("volcano", x, z);
      if (snow > 0.05) colour.lerp(other.setHex(bump(x, z, ICE_CAVE, 20) > 0.5 ? 0xa8b8c8 : 0xf0f6ff), smooth(snow * 1.6));
      if (sand > 0.05) colour.lerp(other.setHex(0xe8c878), smooth(sand * 1.6));
      if (ash > 0.05) colour.lerp(other.setHex(gap({ x: x, z: z }, VOLCANO) < 30 ? 0x2a2224 : 0x4a3a36), smooth(ash * 1.6));
    }
    colour.multiplyScalar(1.0 + 0.16 * dice());             // (a little brighter, because the grass texture darkens it a bit)
    colours[i * 3] = colour.r;
    colours[i * 3 + 1] = colour.g;
    colours[i * 3 + 2] = colour.b;
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  const land = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true }));
  land.userData.isLand = true;
  landMesh = land;
  land.receiveShadow = true;
  scene.add(land);
})();

const monoSparks = [];       // sparks fizzing on the old monorail's broken wires
const monoGroup = new THREE.Group();       // everything of the monorail (drawMonorail builds it)
scene.add(monoGroup);
let monoCar = null, monoBlocked = false, carBlock = null;
const sea = piece(scene, new THREE.PlaneGeometry(5000, 5000), new THREE.MeshPhongMaterial({ color: 0x2f9ac8, transparent: true, opacity: 0.8, shininess: 120, specular: 0xfff4d8, side: THREE.DoubleSide }), 0, 0, 0);     // (double-sided, so you see the surface from underneath too)
sea.rotation.x = -Math.PI / 2;

// The sun, the moon and the stars (game.js moves them round the sky)
const sunBall = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xfff0b0, fog: false, depthWrite: false }));
sunBall.scale.set(160, 160, 1);
const moonBall = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xd8e8ff, fog: false, depthWrite: false }));
moonBall.scale.set(90, 90, 1);
scene.add(sunBall, moonBall);
const stars = (function () {
  const spots = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) {
    const around = dice() * Math.PI * 2;
    const up = 0.1 + dice() * 1.4;
    spots[i * 3] = Math.cos(around) * Math.cos(up) * 1100;
    spots[i * 3 + 1] = Math.sin(up) * 1100;
    spots[i * 3 + 2] = Math.sin(around) * Math.cos(up) * 1100;
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const points = new THREE.Points(shape, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
  points.frustumCulled = false;
  scene.add(points);
  return points;
})();

// ===== 4. The forest =====
// Every tree: { x, z, y, r (how fat its trunk is), high, wide, tint, slot, gone }
const trees = [];
// To find the trees near a spot quickly, the island is cut into 8 metre squares,
// and each square keeps a list of the trees that stand in it.
const treeGrid = {};

function cellOf(x, z) {
  return Math.floor(x / 8) + "," + Math.floor(z / 8);
}

function treesNear(x, z) {
  const list = [];
  for (let dx = -8; dx <= 8; dx += 8) {
    for (let dz = -8; dz <= 8; dz += 8) {
      const cell = treeGrid[cellOf(x + dx, z + dz)];
      if (cell) {
        for (const tree of cell) {
          if (!tree.gone) list.push(tree);
        }
      }
    }
  }
  return list;
}

armOn = false;          // (plant the old forest exactly where it always was)
for (let x = -300; x < 300; x += 6.5) {
  for (let z = -300; z < 300; z += 6.5) {
    const tx = x + dice() * 5;
    const tz = z + dice() * 5;
    if (dice() > forestAt(tx, tz)) continue;
    const tree = { x: tx, z: tz, y: groundAt(tx, tz), r: 0.35 + dice() * 0.4, high: 9 + dice() * 9, wide: 2.6 + dice() * 1.8, slot: trees.length, gone: false, tint: [0x2a7a32, 0x35883a, 0x1f6a2a, 0x3f8a32, 0x2a6a3a][Math.floor(dice() * 5)] };
    trees.push(tree);
    const cell = cellOf(tx, tz);
    (treeGrid[cell] = treeGrid[cell] || []).push(tree);
  }
}

armOn = true;
for (const tree of trees) tree.y = groundAt(tree.x, tree.z);
// All the trunks are one shape drawn many times, and so are the leaves. (That is what makes a big forest fast.)
const trunkShape = new THREE.CylinderGeometry(0.7, 1, 1, 7);
trunkShape.translate(0, 0.5, 0);
const trunkMesh = new THREE.InstancedMesh(trunkShape, paint(0x5a4030), trees.length);
const leafMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), trees.length * 3);
for (const mesh of [trunkMesh, leafMesh]) {
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  scene.add(mesh);
}

const treeTint = new THREE.Color();
function drawTree(tree) {
  if (tree.set) return drawSetTree(tree);
  const big = tree.gone ? 0.0001 : 1;
  helper.rotation.set(0, tree.x, 0);
  helper.position.set(tree.x, tree.y - 0.3, tree.z);
  helper.scale.set(tree.r * big, tree.high * big, tree.r * big);
  helper.updateMatrix();
  trunkMesh.setMatrixAt(tree.slot, helper.matrix);
  // Three leafy blobs: a big one on top, and two smaller ones lower down. (The top one catches the sun, so it's a little lighter.)
  const blobs = [[0, 1, 0, 1, 0.8, 1.08], [0.35, 0.82, 0.2, 0.75, 0.6, 0.86], [-0.32, 0.88, -0.25, 0.7, 0.55, 0.95]];
  blobs.forEach(function (b, n) {
    helper.rotation.set(0, tree.x + n, 0);
    helper.position.set(tree.x + tree.wide * b[0], tree.y + tree.high * b[1], tree.z + tree.wide * b[2]);
    helper.scale.set(tree.wide * b[3] * big, tree.wide * b[4] * big, tree.wide * b[3] * big);
    helper.updateMatrix();
    leafMesh.setMatrixAt(tree.slot * 3 + n, helper.matrix);
    leafMesh.setColorAt(tree.slot * 3 + n, treeTint.setHex(tree.tint).multiplyScalar(b[5]));
  });
  trunkMesh.instanceMatrix.needsUpdate = leafMesh.instanceMatrix.needsUpdate = true;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
}
for (const tree of trees) drawTree(tree);

// ===== Grand Isle: its land and its forest =====
// (It has its own dice, so adding it didn't move a single tree or berry bush on Treetop Island.)
const isleDice = seeded(1902);
let isleLand = null;
(function () {
  const size = 1300;
  const shape = new THREE.PlaneGeometry(size, size, 220, 220);
  shape.rotateX(-Math.PI / 2);
  shape.translate(GRAND_ISLE.x, 0, GRAND_ISLE.z);
  const spots = shape.attributes.position;
  const colours = new Float32Array(spots.count * 3);
  const colour = new THREE.Color(), other = new THREE.Color();
  for (let i = 0; i < spots.count; i++) {
    const x = spots.getX(i), z = spots.getZ(i);
    const y = groundAt(x, z);
    spots.setY(i, y);
    if (y < -0.3) colour.setHex(0x3a7a8a);
    else if (y < 1.2) colour.setHex(0xe8d8a0);
    else if (y > 45) colour.setHex(y > 70 ? 0xf0f4f8 : 0x8a8478);              // (bare rock, and snow on the very top of Giant's Peak)
    else colour.setHex(0x6ab84a).lerp(other.setHex(0x2f6a34), clamp(isleForest(x, z) * 1.8, 0, 1));
    colour.multiplyScalar(1.0 + 0.16 * isleDice());
    colours[i * 3] = colour.r; colours[i * 3 + 1] = colour.g; colours[i * 3 + 2] = colour.b;
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  isleLand = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true }));
  isleLand.userData.isLand = true;
  isleLand.receiveShadow = true;
  scene.add(isleLand);
})();
// How thick the forest is on Grand Isle (0 = open ground, 1 = thick jungle)
function isleForest(x, z) {
  const y = groundAt(x, z), here = { x: x, z: z };
  if (y < 1.5 || y > 40) return 0;
  if (gap(here, GI_CAVE) < GI_CAVE.r + 10 || gap(here, GI_LAKE) < GI_LAKE.r + 8) return 0;
  if (gap(here, GI_VALLEY) < GI_VALLEY.r - 15) return 0.04;
  if (gap(here, GI_JUNGLE) < GI_JUNGLE.r) return 0.8;
  return 0.42 + 0.2 * Math.sin(x * 0.03) * Math.cos(z * 0.04);
}
const isleTrees = [];
for (let x = -560; x < 560; x += 7.5) {
  for (let z = -560; z < 560; z += 7.5) {
    const tx = GRAND_ISLE.x + x + isleDice() * 5, tz = GRAND_ISLE.z + z + isleDice() * 5;
    if (isleDice() > isleForest(tx, tz)) continue;
    const tree = { x: tx, z: tz, y: groundAt(tx, tz), r: 0.4 + isleDice() * 0.5, high: 11 + isleDice() * 12, wide: 3 + isleDice() * 2.2, slot: trees.length, idx: isleTrees.length, isle: true, gone: false, tint: [0x2a7a32, 0x35883a, 0x1f6a2a, 0x3f8a32, 0x2a6a3a, 0x4a8a2a][Math.floor(isleDice() * 6)] };
    trees.push(tree);
    isleTrees.push(tree);
    const cell = cellOf(tx, tz);
    (treeGrid[cell] = treeGrid[cell] || []).push(tree);
  }
}
// A forest of its own (Grand Isle, Redwood Valley): its own trunk and leaf shapes, drawn many times
function makeForestSet(list, trunkColour) {
  const set = {
    trunks: new THREE.InstancedMesh(trunkShape, trunkColour ? paint(trunkColour) : trunkMesh.material, Math.max(1, list.length)),
    leaves: new THREE.InstancedMesh(leafMesh.geometry, leafMesh.material, Math.max(1, list.length * 3)),
  };
  for (const mesh of [set.trunks, set.leaves]) {
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    scene.add(mesh);
  }
  list.forEach(function (tree, n) { tree.set = set; tree.idx = n; drawSetTree(tree); });
  return set;
}
function drawSetTree(tree) {
  const big = tree.gone ? 0.0001 : 1, set = tree.set;
  helper.rotation.set(0, tree.x, 0);
  helper.position.set(tree.x, tree.y - 0.3, tree.z);
  helper.scale.set(tree.r * big, tree.high * big, tree.r * big);
  helper.updateMatrix();
  set.trunks.setMatrixAt(tree.idx, helper.matrix);
  // (redwoods have tall, thin, pointy tops; other trees have three round leafy blobs)
  const blobs = tree.redwood ? [[0, 1.02, 0, 0.7, 1.6, 1.0], [0, 0.85, 0, 1, 1.3, 0.9], [0, 0.68, 0, 1.2, 1.0, 0.82]] : [[0, 1, 0, 1, 0.8, 1.08], [0.35, 0.82, 0.2, 0.75, 0.6, 0.86], [-0.32, 0.88, -0.25, 0.7, 0.55, 0.95]];
  blobs.forEach(function (b, n) {
    helper.rotation.set(0, tree.x + n, 0);
    helper.position.set(tree.x + tree.wide * b[0], tree.y + tree.high * b[1], tree.z + tree.wide * b[2]);
    helper.scale.set(tree.wide * b[3] * big, tree.wide * b[4] * big, tree.wide * b[3] * big);
    helper.updateMatrix();
    set.leaves.setMatrixAt(tree.idx * 3 + n, helper.matrix);
    set.leaves.setColorAt(tree.idx * 3 + n, treeTint.setHex(tree.tint).multiplyScalar(b[5]));
  });
  set.trunks.instanceMatrix.needsUpdate = set.leaves.instanceMatrix.needsUpdate = true;
  if (set.leaves.instanceColor) set.leaves.instanceColor.needsUpdate = true;
}
const isleSet = makeForestSet(isleTrees);

// ===== Redwood Valley: the new arm of land to the north =====
// The tip of it reaches past the edge of the main land shape, so it gets a strip of land of its own
const armDice = seeded(5150);
const armLand = (function () {
  const shape = new THREE.PlaneGeometry(250, 125, 50, 25);
  shape.rotateX(-Math.PI / 2);
  shape.translate(150, 0, -562.5);
  const spots = shape.attributes.position;
  const colours = new Float32Array(spots.count * 3);
  const colour = new THREE.Color();
  for (let i = 0; i < spots.count; i++) {
    const y = groundAt(spots.getX(i), spots.getZ(i));
    spots.setY(i, y);
    colour.setHex(y < -0.3 ? 0x3a7a8a : y < 1.2 ? 0xe8d8a0 : 0x3f7a3a).multiplyScalar(1 + 0.16 * armDice());
    colours[i * 3] = colour.r; colours[i * 3 + 1] = colour.g; colours[i * 3 + 2] = colour.b;
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  const land = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true }));
  land.userData.isLand = true;
  land.receiveShadow = true;
  scene.add(land);
  return land;
})();
// Giant redwoods: enormously tall, with reddish trunks (and the main island's ordinary trees never moved)
const redwoodTrees = [];
for (let x = -60; x < 320; x += 9) {
  for (let z = -640; z < -280; z += 9) {
    const tx = x + armDice() * 6, tz = z + armDice() * 6;
    const roll = armDice();
    const far = Math.hypot(tx, tz), turn = Math.abs(turnGap(Math.atan2(tz, tx), REDWOOD_ARM.a));
    if (far < 320 || turn > 0.32 || groundAt(tx, tz) < 1.5 || gap({ x: tx, z: tz }, GIANT_STUMP) < GIANT_STUMP.r + 4) continue;
    if (roll > 0.55) continue;
    const tree = { x: tx, z: tz, y: groundAt(tx, tz), r: 0.9 + armDice() * 0.6, high: 30 + armDice() * 14, wide: 3.4 + armDice() * 1.4, slot: trees.length, redwood: true, gone: false, tint: [0x1f5a2a, 0x2a6a32, 0x24602e][Math.floor(armDice() * 3)] };
    trees.push(tree);
    redwoodTrees.push(tree);
    const cell = cellOf(tx, tz);
    (treeGrid[cell] = treeGrid[cell] || []).push(tree);
  }
}
const redwoodSet = makeForestSet(redwoodTrees, 0x8a4a2e);
// The Giant Stump: what's left of the biggest redwood that ever grew. You can stand on top of it!
(function () {
  const g = new THREE.Group();
  g.position.set(GIANT_STUMP.x, groundAt(GIANT_STUMP.x, GIANT_STUMP.z) - 0.5, GIANT_STUMP.z);
  piece(g, new THREE.CylinderGeometry(GIANT_STUMP.r, GIANT_STUMP.r + 1.2, 4, 20), paint(0x8a4a2e), 0, 2, 0);
  piece(g, new THREE.CylinderGeometry(GIANT_STUMP.r - 0.3, GIANT_STUMP.r - 0.3, 0.1, 20), paint(0xc8905a), 0, 4.02, 0);
  for (let n = 1; n < 6; n++) {
    const ring = piece(g, new THREE.TorusGeometry(n * 1.3, 0.06, 4, 24), paint(0x8a5a3a), 0, 4.06, 0);
    ring.rotation.x = Math.PI / 2;
  }
  for (let n = 0; n < 6; n++) {
    const root = piece(g, new THREE.CylinderGeometry(0.6, 1.2, 7, 7), paint(0x7a4028), Math.cos(n) * (GIANT_STUMP.r + 1.5), 0.6, Math.sin(n) * (GIANT_STUMP.r + 1.5));
    root.rotation.set(Math.sin(n) * 1.2, 0, -Math.cos(n) * 1.2);
  }
  shade(g);
  scene.add(g);
})();
// Only draw the land you're near (so the game doesn't slow down drawing two forests at once)
function showNearLand(x, z) {
  const onIsle = isleGap(x, z) < GRAND_ISLE.r + 450;
  const home = Math.hypot(x, z) < 1100;
  const town = x < -1700;
  isleLand.visible = isleSet.trunks.visible = isleSet.leaves.visible = onIsle;
  landMesh.visible = trunkMesh.visible = leafMesh.visible = armLand.visible = redwoodSet.trunks.visible = redwoodSet.leaves.visible = home;
  if (typeof townGroup !== "undefined") townGroup.visible = mainLand.visible = town;
}

// Ferns on the forest floor (just for looks)
(function () {
  const list = [];
  for (let n = 0; n < 1500; n++) {
    const x = (dice() - 0.5) * 560;
    const z = (dice() - 0.5) * 560;
    if (forestAt(x, z) < 0.2) continue;
    list.push({ x: x, z: z, big: 0.5 + dice() * 0.7 });
  }
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x3f9a3a }), list.length);
  list.forEach(function (fern, n) {
    helper.rotation.set(0, fern.x, 0);
    helper.position.set(fern.x, groundAt(fern.x, fern.z) + fern.big * 0.2, fern.z);
    helper.scale.set(fern.big * 1.2, fern.big * 0.5, fern.big * 1.2);       // low and wide
    helper.updateMatrix();
    mesh.setMatrixAt(n, helper.matrix);
  });
  mesh.frustumCulled = false;
  scene.add(mesh);
})();

// Lava pools round the foot of the volcano, and the lava in its crater. (Walking in lava hurts!)
const LAVA = [{ x: VOLCANO.x, z: VOLCANO.z, r: 8 }];
(function () {
  const roll = seeded(555);
  for (let n = 0; n < 7; n++) {
    const a = n * 0.9 + roll();
    const far = 48 + roll() * 25;
    const x = VOLCANO.x + Math.cos(a) * far, z = VOLCANO.z + Math.sin(a) * far;
    if (biomeAt(x, z) === "volcano") LAVA.push({ x: x, z: z, r: 3 + roll() * 3 });
  }
})();
function lavaAt(x, z) {
  return LAVA.find(function (pool) { return Math.hypot(x - pool.x, z - pool.z) < pool.r; }) || null;
}
// The Ice Cave's way in faces the middle of the island
function caveMouth() {
  const a = Math.atan2(-ICE_CAVE.z, -ICE_CAVE.x);
  return { x: ICE_CAVE.x + Math.cos(a) * 3, z: ICE_CAVE.z + Math.sin(a) * 3, a: a };
}
// ===== 5. Things to pick up =====
// finds.berry, finds.stick and so on: lists of { x, z, y, back }. "back" is the time it grows back
// (0 means it is there now).
const finds = {};

// How far from the middle of the lake you can wade, in each direction (the fish swim just inside that)
function wadeLine(angle) {
  for (let far = LAKE.r + 6; far > 4; far -= 0.5) {
    if (groundAt(LAKE.x + Math.cos(angle) * far, LAKE.z + Math.sin(angle) * far) < -1.3) return far;
  }
  return 4;
}

(function () {
  // Try random spots until one passes the test
  function scatter(type, test, nearHome) {
    finds[type] = [];
    let tries = 0;
    while (finds[type].length < FINDS[type].count && tries++ < 60000) {
      const close = finds[type].length < nearHome;      // the first few are always near your tree
      const x = close ? (dice() - 0.5) * 100 : (dice() - 0.5) * 520;
      const z = close ? (dice() - 0.5) * 100 : (dice() - 0.5) * 520;
      if (gap({ x: x, z: z }, HOME) < 19 || gap({ x: x, z: z }, YARD) < YARD.r + 2 || blockedAt(x, z, 0.8) || !test(x, z)) continue;
      if (treesNear(x, z).some(function (tree) { return Math.hypot(tree.x - x, tree.z - z) < tree.r + 1.2; })) continue;
      finds[type].push({ x: x, z: z, y: groundAt(x, z), back: 0 });
    }
  }
  scatter("berry", function (x, z) { return forestAt(x, z) > 0.2; }, 6);
  scatter("stick", function (x, z) { return forestAt(x, z) > 0.2; }, 7);
  scatter("stone", function (x, z) { const y = groundAt(x, z); return y > 0.4 && (dice() < 0.25 || y < 2.2 || bump(x, z, RIDGE, RIDGE.r) > 0.3); }, 6);
  // Vines hang from tree trunks
  finds.vine = [];
  const close = trees.filter(function (tree) { return gap(tree, HOME) < 50; });
  while (finds.vine.length < FINDS.vine.count) {
    const tree = finds.vine.length < 7 ? close[Math.floor(dice() * close.length)] : trees[Math.floor(dice() * trees.length)];
    const angle = dice() * 6.28;
    finds.vine.push({ x: tree.x + Math.cos(angle) * (tree.r + 0.3), z: tree.z + Math.sin(angle) * (tree.r + 0.3), y: tree.y, back: 0 });
  }
  // Fish swim round and round the lake
  finds.fish = [];
  for (let n = 0; n < FINDS.fish.count; n++) finds.fish.push({ x: 0, z: 0, y: -0.35, back: 0, angle: n * 0.7, speed: (n % 2 ? 1 : -1) * (0.05 + dice() * 0.05) });
  finds.egg = NESTS.map(function (nest) { return { x: nest.x, z: nest.z, y: groundAt(nest.x, nest.z) + 0.25, back: 0 }; });
  for (const nest of PET_NESTS) finds[nest.egg] = [{ x: nest.x, z: nest.z, y: groundAt(nest.x, nest.z) + 0.25, back: 0 }];
  // Coils of electrical wire in the old monorail stations
  finds.wire = [];
  for (const st of MONORAIL) {
    for (const [ax, az] of [[-4, 1.5], [5.5, -0.8], [6.5, 2.4]]) {
      const x = st.x + Math.cos(st.turn) * ax - Math.sin(st.turn) * az, z = st.z + Math.sin(st.turn) * ax + Math.cos(st.turn) * az;
      finds.wire.push({ x: x, z: z, y: groundAt(st.x, st.z) + 0.6, back: 0 });
    }
  }
  // The Turbo fins on a shelf in the Visitor Centre's gift shop, seashells on the sea floor,
  // the ferry's treasure chest, and glow crystals in the grotto
  const fin = visitorSpot(VISITOR.w / 2 - 4, VISITOR.d / 2 - 4);
  finds.fins = [{ x: fin.x, z: fin.z, y: groundAt(VISITOR.x, VISITOR.z) + 1.2, back: 0 }];
  finds.shell = SHELL_SPOTS.map(function (p) { return { x: p.x, z: p.z, y: groundAt(p.x, p.z) + 0.15, back: 0 }; });
  finds.ferrychest = [{ x: FERRY.x + 6, z: FERRY.z, y: groundAt(FERRY.x, FERRY.z) + 0.8, back: 0 }];
  finds.crystal = [0, 1.6, 3.2, 4.8].map(function (a) { const x = GROTTO.x + Math.cos(a) * 5, z = GROTTO.z + Math.sin(a) * 5; return { x: x, z: z, y: groundAt(GROTTO.x, GROTTO.z) + 0.5, back: 0 }; });
  // Down in the tunnels: the lab keycard, the hybrid egg, supply crates, and more wire by the generators
  const ctl = UNDER_NODES.control, labRoom = UNDER_NODES.lab, cold = UNDER_NODES.cold, gen = UNDER_NODES.generator;
  finds.keycard = [{ x: ctl.x + 2, z: ctl.z, y: UNDER_Y + 1.05, back: 0, under: true }];
  finds.titanEgg = [{ x: labRoom.x, z: labRoom.z, y: UNDER_Y + 1.25, back: 0, under: true }];
  finds.supply = [0, 1, 2].map(function (n) { return { x: cold.x - 3 + n * 3, z: cold.z + 3, y: UNDER_Y + 0.4, back: 0, under: true }; });
  finds.jetwings = [{ x: AVIARY.secret.x, z: AVIARY.secret.z, y: groundAt(AVIARY.secret.x, AVIARY.secret.z) + 0.2, back: 0 }];
  for (const a of [1.5, 3.6, 5.6]) finds.wire.push({ x: gen.x + Math.cos(a) * 6.5, z: gen.z + Math.sin(a) * 6.5, y: UNDER_Y + 0.3, back: 0, under: true });
  finds.oviEgg = OVI_NESTS.map(function (nest) { return { x: nest.x, z: nest.z, y: groundAt(nest.x, nest.z) + 0.25, back: 0 }; });
  finds.tooth = [{ x: RIDGE.x + 6, z: RIDGE.z + 4, y: groundAt(RIDGE.x + 6, RIDGE.z + 4), back: 0 }];
  // Old crates in the ruins, and the training whistle on the ranger's desk
  finds.crate = [];
  for (const ruin of RUINS) {
    for (const spot of ruin.crates) finds.crate.push({ x: ruin.x + spot[0], z: ruin.z + spot[1], y: groundAt(ruin.x + spot[0], ruin.z + spot[1]), back: 0 });
  }
  const desk = RUINS[0];
  // Things in the new lands: scattered about inside each one
  function scatterIn(type, land, test) {
    finds[type] = [];
    let tries = 0;
    while (finds[type].length < FINDS[type].count && tries++ < 20000) {
      const x = BIOMES[land].x + (dice() - 0.5) * 260;
      const z = BIOMES[land].z + (dice() - 0.5) * 260;
      if (biomeAt(x, z) !== land || groundAt(x, z) < 0.4 || (test && !test(x, z))) continue;
      finds[type].push({ x: x, z: z, y: groundAt(x, z), back: 0 });
    }
  }
  scatter("feather", function (x, z) { return gap({ x: x, z: z }, MEADOW) < MEADOW.r || gap({ x: x, z: z }, WOODS) < WOODS.r; }, 0);
  scatterIn("ice", "tundra");
  scatterIn("frostberry", "tundra");
  scatterIn("sandstone", "desert");
  scatterIn("flamefeather", "desert", function (x, z) { return gap({ x: x, z: z }, OASIS) > OASIS.r + 10 && Math.hypot(x, z) > 300; });
  scatterIn("cactus", "desert");
  scatterIn("dig", "desert", function (x, z) { return gap({ x: x, z: z }, OASIS) > OASIS.r + 8; });
  scatterIn("obsidian", "volcano", function (x, z) { return gap({ x: x, z: z }, VOLCANO) > 22 && !lavaAt(x, z); });
  const rim = { x: VOLCANO.x + 13, z: VOLCANO.z };
  finds.firecrystal = [{ x: rim.x, z: rim.z, y: groundAt(rim.x, rim.z) + 0.6, back: 0 }];
  const mouth = caveMouth();
  finds.frostcrystal = [{ x: mouth.x, z: mouth.z, y: groundAt(mouth.x, mouth.z) + 0.6, back: 0 }];
  // The jeep battery and the fuel cans, in the Science Lab
  const lab = RUINS.find(function (r) { return r.id === "lab"; });
  finds.battery = [{ x: lab.x + lab.battery[0], z: lab.z + lab.battery[1], y: groundAt(lab.x + lab.battery[0], lab.z + lab.battery[1]) + 0.98, back: 0 }];
  finds.fuel = lab.fuel.map(function (spot) { return { x: lab.x + spot[0], z: lab.z + spot[1], y: groundAt(lab.x + spot[0], lab.z + spot[1]), back: 0 }; });
  const outpost = RUINS.find(function (r) { return r.id === "outpost"; });
  finds.plans = [{ x: outpost.x + outpost.plans[0], z: outpost.z + outpost.plans[1], y: groundAt(outpost.x + outpost.plans[0], outpost.z + outpost.plans[1]) + 1.45, back: 0 }];
  // Treasures in the new places
  finds.pearl = [{ x: FALLS.x + 4.5, z: FALLS.z + 4, y: groundAt(FALLS.x + 4.5, FALLS.z + 4) + 0.2, back: 0 }];
  finds.glowcap = [];
  for (let n = 0; n < FINDS.glowcap.count; n++) {
    const a = n * 0.8 + 0.3, far = 4 + (n % 3) * 3.5;
    const x = GROVE.x + Math.cos(a) * far, z = GROVE.z + Math.sin(a) * far;
    finds.glowcap.push({ x: x, z: z, y: groundAt(x, z), back: 0 });
  }
  finds.idol = [{ x: TEMPLE.x, z: TEMPLE.z - 1, y: groundAt(TEMPLE.x, TEMPLE.z - 1) + 0.9, back: 0 }];
  // Banana plants: most of them in Monkey Woods, and a few round the edge of your glade
  finds.banana = [];
  for (let n = 0; n < FINDS.banana.count; n++) {
    const home = n >= 12;
    const a = n * 2.4 + 0.5, far = home ? 20 + (n % 2) * 2 : 5 + (n % 4) * 4.5;
    const x = (home ? HOME.x : MONKEY_WOOD.x) + Math.cos(a) * far, z = (home ? HOME.z : MONKEY_WOOD.z) + Math.sin(a) * far;
    finds.banana.push({ x: x, z: z, y: groundAt(x, z), back: 0 });
  }
  finds.treasure = [{ x: WRECK.x + 7, z: WRECK.z - 5, y: groundAt(WRECK.x + 7, WRECK.z - 5), back: 0 }];
  finds.whistle = [{ x: desk.x + desk.whistle[0], z: desk.z + desk.whistle[1], y: groundAt(desk.x + desk.whistle[0], desk.z + desk.whistle[1]) + 0.86, back: 0 }];
})();

// What each kind of find looks like: its shape, its colour, how big it is, and how it is turned
const FIND_LOOKS = {
  berry: { shape: new THREE.SphereGeometry(0.16, 6, 5), colour: 0xe8243a, each: 5 },
  stick: { shape: new THREE.CylinderGeometry(0.06, 0.08, 1.3, 5), colour: 0x8a6238, each: 1 },
  stone: { shape: new THREE.DodecahedronGeometry(0.3, 0), colour: 0x9a9a9e, each: 1 },
  vine:  { shape: new THREE.CylinderGeometry(0.07, 0.05, 3.6, 5), colour: 0xa8e03a, each: 1 },
  fish:  { shape: new THREE.SphereGeometry(1, 8, 6), colour: 0xff8a3a, each: 1 },
  egg:   { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xf4ecd0, each: 1 },
  compyEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xc8e8a0, each: 1, size: 0.6 },
  galliEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xa8e0f0, each: 1, size: 1.1 },
  paraEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xffc8e0, each: 1, size: 1.25 },
  triEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xc8c0b0, each: 1, size: 1.4 },
  rexEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xd8b890, each: 1, size: 1.5 },
  pteroEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xb8d8f0, each: 1, size: 1 },
  brachEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xe8f0d0, each: 1, size: 1.7 },
  stegEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xe8d8a0, each: 1, size: 1.3 },
  diloEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xa8f0c8, each: 1, size: 0.9 },
  pyroEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xff8a5a, each: 1, size: 0.8 },
  atrociEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xc8a878, each: 1, size: 0.75 },
  utahEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xf0f0ff, each: 1, size: 1.3 },
  deinonEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0x8ab8e8, each: 1, size: 0.9 },
  dromaeoEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0xc8e87a, each: 1, size: 0.7 },
  oviEgg: { shape: new THREE.SphereGeometry(1, 9, 7), colour: 0x8ad0e8, each: 1, size: 0.8 },
  wire: { shape: new THREE.TorusGeometry(0.22, 0.07, 6, 12), colour: 0xff6a2a, each: 1, glow: 0x3a1000 },
  jetwings: { shape: new THREE.BoxGeometry(0.8, 0.08, 0.3), colour: 0xc8d0d8, each: 1 },
  fins: { shape: new THREE.BoxGeometry(0.35, 0.08, 0.7), colour: 0xff8a1a, each: 1 },
  shell: { shape: new THREE.ConeGeometry(0.2, 0.25, 7), colour: 0xffd8e8, each: 1 },
  ferrychest: { shape: new THREE.BoxGeometry(1.2, 0.8, 0.8), colour: 0x8a5a2a, each: 1 },
  crystal: { shape: new THREE.OctahedronGeometry(0.3, 0), colour: 0x6ae8ff, each: 1, glow: 0x2a8aaa },
  keycard: { shape: new THREE.BoxGeometry(0.3, 0.02, 0.2), colour: 0xd8e8ff, each: 1, glow: 0x2a3a5a },
  cyclonegear: { shape: new THREE.BoxGeometry(0.7, 1.1, 0.25), colour: 0xff7a1a, each: 1, glow: 0x3a1a00 },
  titanEgg: { shape: new THREE.SphereGeometry(1, 12, 9), colour: 0x6a2a8a, each: 1, size: 2.2, glow: 0x5a0a1a },
  supply: { shape: new THREE.BoxGeometry(1, 0.8, 0.8), colour: 0x6a7a4a, each: 1 },
  feather: { shape: new THREE.BoxGeometry(0.12, 0.02, 0.6), colour: 0xf4ecd8, each: 1 },
  ice: { shape: new THREE.OctahedronGeometry(0.3, 0), colour: 0x9ae8ff, each: 1, glow: 0x2a6a8a },
  frostberry: { shape: new THREE.SphereGeometry(0.14, 6, 5), colour: 0x5a7aff, each: 4 },
  sandstone: { shape: new THREE.BoxGeometry(0.5, 0.3, 0.4), colour: 0xd8904a, each: 1 },
  cactus: { shape: new THREE.SphereGeometry(0.2, 7, 5), colour: 0xff5a8a, each: 1 },
  dig: { shape: new THREE.BoxGeometry(1.4, 0.05, 0.25), colour: 0x8a3a1a, each: 2 },
  obsidian: { shape: new THREE.DodecahedronGeometry(0.3, 0), colour: 0x1a1a24, each: 1, glow: 0x14142a },
  firecrystal: { shape: new THREE.OctahedronGeometry(0.6, 0), colour: 0xff7a1a, each: 1, glow: 0xaa3a00 },
  frostcrystal: { shape: new THREE.OctahedronGeometry(0.6, 0), colour: 0x7af0ff, each: 1, glow: 0x2a8aaa },
  battery: { shape: new THREE.BoxGeometry(0.45, 0.3, 0.3), colour: 0x2a2a30, each: 1, glow: 0x1a2a1a },
  pearl: { shape: new THREE.SphereGeometry(0.22, 12, 9), colour: 0xf4f8ff, each: 1, glow: 0x5a6a7a },
  glowcap: { shape: new THREE.SphereGeometry(0.2, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), colour: 0x6af0d8, each: 3, glow: 0x2a8a7a },
  banana: { shape: new THREE.TorusGeometry(0.2, 0.05, 5, 8, Math.PI * 0.65), colour: 0xffe03a, each: 5, glow: 0x3a3000 },
  idol: { shape: new THREE.ConeGeometry(0.3, 0.9, 6), colour: 0xffd23a, each: 1, glow: 0x6a4a00 },
  treasure: { shape: new THREE.BoxGeometry(1.1, 0.7, 0.75), colour: 0x8a5a2e, each: 1 },
  plans: { shape: new THREE.BoxGeometry(0.5, 0.06, 0.36), colour: 0xe8dca0, each: 1, glow: 0x3a3420 },
  flamefeather: { shape: new THREE.ConeGeometry(0.16, 0.9, 5), colour: 0xff6a1a, each: 1, glow: 0xcc3a00 },
  fuel: { shape: new THREE.BoxGeometry(0.4, 0.55, 0.2), colour: 0xd82e1e, each: 1, glow: 0x3a0a00 },
  tooth: { shape: new THREE.ConeGeometry(0.28, 1.1, 6), colour: 0xfffbe8, each: 1 },
  crate: { shape: new THREE.BoxGeometry(0.9, 0.7, 0.7), colour: 0x9a7040, each: 1 },
  whistle: { shape: new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), colour: 0xd8e0e8, each: 1 },
};
// Things to pick up on Grand Isle (added on the end of each list, with Grand Isle's own dice)
(function () {
  const more = { berry: 30, stick: 30, stone: 20, fossil: 6 };
  for (const type in more) {
    if (!finds[type]) continue;
    let made = 0, tries = 0;
    while (made < more[type] && tries++ < 20000) {
      const x = GRAND_ISLE.x + (isleDice() - 0.5) * 1000, z = GRAND_ISLE.z + (isleDice() - 0.5) * 1000;
      const y = groundAt(x, z);
      if (y < 1.5 || y > 40 || gap({ x: x, z: z }, GI_CAVE) < 15) continue;
      if ((type === "berry" || type === "stick") && isleForest(x, z) < 0.2) continue;
      if (treesNear(x, z).some(function (tree) { return Math.hypot(tree.x - x, tree.z - z) < tree.r + 1.2; })) continue;
      finds[type].push({ x: x, z: z, y: y, back: 0 });
      made++;
    }
  }
  // ...and in Redwood Valley
  for (const type of ["berry", "stick", "stone"]) {
    let made = 0, tries = 0;
    while (made < 10 && tries++ < 5000) {
      const p = redwoodSpot(340 + isleDice() * 200, (isleDice() - 0.5) * 140);
      const y = groundAt(p.x, p.z);
      if (y < 1.5 || treesNear(p.x, p.z).some(function (tree) { return Math.hypot(tree.x - p.x, tree.z - p.z) < tree.r + 1.2; })) continue;
      finds[type].push({ x: p.x, z: p.z, y: y, back: 0 });
      made++;
    }
  }
  // The cyclone gear, on a hook in the Cyclone Bunker
  finds.cyclonegear = [{ x: BUNKER.x - BUNKER.r + 1.4, z: BUNKER.z, y: UNDER_Y + 1.3, back: 0, under: true }];
})();
const findMeshes = {};
// Flame feathers glow like little fires, so you can spot them across the sand
const featherGlows = finds.flamefeather.map(function (find) {
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xff7a2a, depthWrite: false, transparent: true }));
  glow.position.set(find.x, find.y + 0.8, find.z);
  glow.scale.setScalar(3.2);
  scene.add(glow);
  return glow;
});
for (const type in FIND_LOOKS) {
  const look = FIND_LOOKS[type];
  const mesh = new THREE.InstancedMesh(look.shape, paint(look.colour, look.glow || (type === "tooth" || type === "whistle" ? 0x555540 : 0x000000)), finds[type].length * look.each);
  mesh.frustumCulled = false;
  scene.add(mesh);
  findMeshes[type] = mesh;
}

// Put every find of one kind where it belongs (or shrink it to nothing if it has been taken)
function drawFinds(type, now) {
  const mesh = findMeshes[type];
  const each = FIND_LOOKS[type].each;
  finds[type].forEach(function (find, n) {
    let here = find.back <= now ? 1 : 0.0001;
    if ((type === "crate" || type === "treasure") && here < 1) here = 1;          // (a crate you have searched stays, broken open)
    for (let m = 0; m < each; m++) {
      helper.rotation.set(0, 0, 0);
      helper.scale.set(here, here, here);
      helper.position.set(find.x, find.y, find.z);
      if (type === "berry") helper.position.set(find.x + Math.cos(m * 1.3 + n) * 0.75, find.y + 0.55 + (m % 3) * 0.3, find.z + Math.sin(m * 1.3 + n) * 0.75);
      else if (type === "stick") helper.rotation.set(0, n * 1.7, Math.PI / 2 - 0.05), helper.position.y += 0.1;
      else if (type === "stone") helper.rotation.set(n, n * 2, 0), helper.position.y += 0.15;
      else if (type === "vine") helper.position.y += 2.2;
      else if (type === "fish") helper.rotation.set(0, -find.angle + (find.speed > 0 ? 0 : Math.PI), 0), helper.scale.set(0.16 * here, 0.2 * here, 0.55 * here);
      else if (type === "egg" || FIND_LOOKS[type].size) {
        const s = FIND_LOOKS[type].size || 1;
        helper.scale.set(0.24 * s * here, 0.32 * s * here, 0.24 * s * here);
      }
      else if (type === "tooth") helper.rotation.set(0.3, 0, 0.4), helper.position.y += 0.5;
      else if (type === "crate") helper.rotation.set(0, n * 0.7, 0), helper.scale.set(1, find.back <= now ? 1 : 0.35, 1), helper.position.y += find.back <= now ? 0.35 : 0.12;
      else if (type === "whistle") helper.rotation.set(0, 0, Math.PI / 2);
      else if (type === "feather") helper.rotation.set(0, n * 1.3, 0.1), helper.position.y += 0.05;
      else if (type === "ice") helper.rotation.set(0, n, 0), helper.position.y += 0.3, helper.scale.set(here * 0.8, here * 1.4, here * 0.8);
      else if (type === "frostberry") helper.position.set(find.x + Math.cos(m * 1.6 + n) * 0.3, find.y + 0.15, find.z + Math.sin(m * 1.6 + n) * 0.3);
      else if (type === "sandstone") helper.rotation.set(0, n, 0), helper.position.y += 0.15;
      else if (type === "cactus") helper.position.y += 1.5;
      else if (type === "dig") helper.rotation.set(0, m ? 0.785 : -0.785, 0), helper.position.y += 0.03;
      else if (type === "obsidian") helper.rotation.set(n, n * 2, 0), helper.position.y += 0.2;
      else if (type === "fuel") helper.rotation.set(0, n, 0), helper.position.y += 0.28;
      else if (type === "banana") helper.rotation.set(0, m * 1.25, 2.2), helper.position.set(find.x + Math.cos(m * 1.25) * 0.12 + 0.35, find.y + 1.95 - (m % 2) * 0.12, find.z + Math.sin(m * 1.25) * 0.12);
      else if (type === "glowcap") helper.position.set(find.x + Math.cos(m * 2.1 + n) * 0.4, find.y + 0.25, find.z + Math.sin(m * 2.1 + n) * 0.4);
      else if (type === "treasure") helper.rotation.set(0, 0.4, 0), helper.position.y += find.back <= now ? 0.35 : 0.2, helper.scale.set(1, find.back <= now ? 1 : 0.6, 1);
      else if (type === "flamefeather") helper.rotation.set(0.25, n, 0.15), helper.position.y += 0.6, helper.scale.set(here * 0.9, here, here * 0.25);
      else if (type === "firecrystal" || type === "frostcrystal") helper.rotation.set(0, n, 0), helper.scale.set(here * 0.8, here * 1.5, here * 0.8);
      helper.updateMatrix();
      mesh.setMatrixAt(n * each + m, helper.matrix);
    }
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (type === "flamefeather") finds[type].forEach(function (find, n) { featherGlows[n].visible = find.back <= now; });
}

// The banana plants themselves never go away (only the bunches of bananas do)
(function () {
  const stem = paint(0x7a8a3a);
  const leafy = new THREE.MeshLambertMaterial({ color: 0x4aa83a, side: THREE.DoubleSide });
  for (const find of finds.banana) {
    const plant = new THREE.Group();
    plant.position.set(find.x, find.y, find.z);
    post(plant, stem, 0.11, 0.18, 2.3, 0, 1.15, 0);
    for (let n = 0; n < 6; n++) {
      const a = n * 1.05;
      const leaf = new THREE.Group();
      leaf.position.set(0, 2.2, 0);
      leaf.rotation.set(0, a, 0);
      const blade = box(leaf, leafy, 0.5, 0.02, 1.7, 0, 0, 0.85);
      blade.rotation.x = 0.45;
      plant.add(leaf);
    }
    post(plant, paint(0x6a5a2a), 0.03, 0.03, 0.4, 0.35, 2.1, 0);
    scene.add(shade(plant));
  }
})();

// The berry bushes themselves, and the raptors' nests, never go away
(function () {
  const bushes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x2f8a3a }), finds.berry.length);
  finds.berry.forEach(function (find, n) {
    helper.rotation.set(0, n, 0);
    helper.position.set(find.x, find.y + 0.6, find.z);
    helper.scale.set(0.95, 0.85, 0.95);
    helper.updateMatrix();
    bushes.setMatrixAt(n, helper.matrix);
  });
  bushes.frustumCulled = false;
  bushes.castShadow = true;
  scene.add(bushes);
  for (const nest of NESTS.concat(PET_NESTS, OVI_NESTS)) {
    const g = new THREE.Group();
    g.position.set(nest.x, groundAt(nest.x, nest.z), nest.z);
    for (let n = 0; n < 12; n++) {
      const twig = piece(g, new THREE.CylinderGeometry(0.09, 0.09, 1.3, 5), paint(n % 2 ? 0x7a5a32 : 0x9a7a4a), Math.cos(n * 0.52) * 1, 0.18, Math.sin(n * 0.52) * 1);
      twig.rotation.set(Math.PI / 2, 0, n * 0.52 + 0.3);
    }
    piece(g, new THREE.CylinderGeometry(0.95, 0.95, 0.1, 10), paint(0xc8b070), 0, 0.06, 0);
    scene.add(g);
  }
  drawMonorail(false);
  // The Oviraptor Pen: a wooden fence with a gate, a straw floor, a water trough and a sign
  (function () {
    const P = OVI_PEN, h = P.half;
    const wood = paint(0x9a6a3a), darkWood = paint(0x6a4a2a);
    const y0 = groundAt(P.x, P.z);
    // Posts every 2 metres, with two rails between them
    const sides = [[[-h, -h], [h, -h]], [[-h, h], [h, h]], [[-h, -h], [-h, h]], [[h, -h], [h, -1.5]], [[h, 1.5], [h, h]]];
    for (const [[ax, az], [bx, bz]] of sides) {
      const long = Math.hypot(bx - ax, bz - az);
      const count = Math.round(long / 2);
      for (let n = 0; n <= count; n++) {
        const x = P.x + ax + (bx - ax) * n / count, z = P.z + az + (bz - az) * n / count;
        const g = groundAt(x, z);
        piece(scene, new THREE.CylinderGeometry(0.12, 0.14, 1.8, 6), darkWood, x, g + 0.6, z);
      }
      for (const high of [0.55, 1.15]) {
        const mx = P.x + (ax + bx) / 2, mz = P.z + (az + bz) / 2;
        const rail = box(scene, wood, Math.abs(bx - ax) + 0.15, 0.12, Math.abs(bz - az) + 0.15, mx, groundAt(mx, mz) + high, mz);
        rail.castShadow = true;
      }
    }
    // The gate, left open
    const gate = new THREE.Group();
    gate.position.set(P.x + h, groundAt(P.x + h, P.z + 1.5), P.z + 1.5);
    for (const high of [0.45, 0.85, 1.25]) box(gate, wood, 0.1, 0.12, 2.8, 0.9, high, -1.2).rotation.y = 0;
    gate.rotation.y = -1.1;
    scene.add(gate);
    // Straw on the floor, a water trough, and a sign
    const straw = piece(scene, new THREE.CylinderGeometry(h * 1.2, h * 1.2, 0.06, 20), paint(0xd8c070), P.x, y0 + 0.03, P.z);
    straw.scale.z = 0.95;
    box(scene, darkWood, 2.4, 0.5, 0.8, P.x - 6, groundAt(P.x - 6, P.z + 7.5) + 0.25, P.z + 7.5);
    box(scene, paint(0x5ab8e8), 2.1, 0.06, 0.55, P.x - 6, groundAt(P.x - 6, P.z + 7.5) + 0.5, P.z + 7.5);
    const sx = P.x + h + 1.2, sz = P.z + 3;
    piece(scene, new THREE.CylinderGeometry(0.08, 0.08, 2.2, 5), darkWood, sx, groundAt(sx, sz) + 1.1, sz);
    const c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    const pen = c.getContext("2d");
    pen.fillStyle = "#c89a5a"; pen.fillRect(0, 0, 256, 96);
    pen.strokeStyle = "#6a4a2a"; pen.lineWidth = 8; pen.strokeRect(4, 4, 248, 88);
    pen.fillStyle = "#3a2a1a"; pen.font = "bold 30px sans-serif"; pen.textAlign = "center";
    pen.fillText("OVIRAPTOR", 128, 42); pen.fillText("PEN", 128, 78);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.08), [wood, wood, wood, wood, new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }), wood]);
    sign.position.set(sx, groundAt(sx, sz) + 2, sz);
    sign.rotation.y = Math.PI / 2;
    scene.add(sign);
  })();
  // A few bones on Rex Ridge, so you know whose home it is
  for (let n = 0; n < 7; n++) {
    const x = RIDGE.x + Math.cos(n * 0.9) * (5 + n * 1.5);
    const z = RIDGE.z + Math.sin(n * 0.9) * (5 + n * 1.5);
    const bone = piece(scene, new THREE.CylinderGeometry(0.14, 0.14, 2 + n * 0.2, 6), paint(0xf0e8d0), x, groundAt(x, z) + 0.2, z);
    bone.rotation.set(Math.PI / 2, 0, n * 1.3);
  }
})();

// ===== 5c. The new lands: snowy pines, cacti, dead trees, rocks, the Ice Cave, the Oasis and the Volcano =====
// These plants and rocks are solid (you walk round them) but you can't chop them.
const props = [];
(function () {
  const roll = seeded(808);
  function addProp(kind, x, z, r, big) {
    const prop = { x: x, z: z, y: groundAt(x, z), r: r, kind: kind, big: big, gone: false };
    props.push(prop);
    const cell = cellOf(x, z);
    (treeGrid[cell] = treeGrid[cell] || []).push(prop);
  }
  for (let n = 0; n < 16000; n++) {
    const x = (roll() - 0.5) * 980;
    const z = (roll() - 0.5) * 980;
    const land = biomeAt(x, z);
    if (!land || groundAt(x, z) < 0.6) continue;
    const here = { x: x, z: z };
    if (RUINS.some(function (r) { return gap(here, r) < r.r + 3; })) continue;
    if (gap(here, ICE_CAVE) < ICE_CAVE.r + 4 || gap(here, OASIS) < OASIS.r + 3 || gap(here, VOLCANO) < 40 || lavaAt(x, z)) continue;
    const pick = roll();
    if (land === "tundra" && pick < 0.32) addProp("pine", x, z, 0.5, 0.8 + roll() * 0.7);
    else if (land === "desert" && pick < 0.05) addProp("cactus", x, z, 0.45, 0.8 + roll() * 0.6);
    else if (land === "volcano" && pick < 0.06) addProp("dead", x, z, 0.4, 0.8 + roll() * 0.6);
    else if (pick > 0.985) addProp("rock" + land, x, z, 1.2, 0.8 + roll() * 1.4);
  }
  // Big rocks heaped up round the Ice Cave
  const mouth = caveMouth();
  for (let n = 0; n < 22; n++) {
    const a = mouth.a + 0.5 + n / 22 * (Math.PI * 2 - 1);
    const far = 6 + (n % 3) * 1.5;
    addProp("rocktundra", ICE_CAVE.x + Math.cos(a) * far, ICE_CAVE.z + Math.sin(a) * far, 2.2, 2.4 + (n % 4) * 0.5);
  }
  // Palm trees round the oasis
  for (let n = 0; n < 9; n++) {
    const a = n * 0.7;
    const x = OASIS.x + Math.cos(a) * (OASIS.r + 2), z = OASIS.z + Math.sin(a) * (OASIS.r + 2);
    if (groundAt(x, z) > 0.4) addProp("palm", x, z, 0.4, 1 + roll() * 0.3);
  }
})();
(function () {
  // Draw all the props with a few shapes, each used many times
  const count = function (kind) { return props.filter(function (p) { return p.kind === kind; }).length; };
  const meshes = {};
  function many(name, geometry, colour, number) {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color: colour, flatShading: true }), Math.max(1, number));
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    meshes[name] = mesh;
  }
  const cone = new THREE.ConeGeometry(1, 1, 7);
  cone.translate(0, 0.5, 0);
  const tube = new THREE.CylinderGeometry(1, 1, 1, 7);
  tube.translate(0, 0.5, 0);
  many("pineTrunk", tube, 0x5a4030, count("pine"));
  many("pineGreen", cone, 0x2a5a3a, count("pine") * 3);
  many("pineSnow", cone, 0xf4f8ff, count("pine") * 3);
  many("cactus", tube, 0x4a9a4a, count("cactus") * 3);
  many("dead", tube, 0x2a2420, count("dead") * 3);
  many("palmTrunk", tube, 0x8a6a42, count("palm"));
  many("palmLeaf", cone, 0x3fa84a, count("palm") * 5);
  many("rocktundra", new THREE.DodecahedronGeometry(1, 0), 0x9aa8b8, count("rocktundra"));
  many("rockdesert", new THREE.DodecahedronGeometry(1, 0), 0xc8985a, count("rockdesert"));
  many("rockvolcano", new THREE.DodecahedronGeometry(1, 0), 0x1e1a1c, count("rockvolcano"));
  function put(name, x, y, z, sx, sy, sz, rx, ry, rz) {
    const mesh = meshes[name];
    helper.position.set(x, y, z);
    helper.rotation.set(rx || 0, ry || 0, rz || 0);
    helper.scale.set(sx, sy, sz);
    helper.updateMatrix();
    mesh.setMatrixAt(mesh.count++, helper.matrix);
  }
  for (const p of props) {
    const s = p.big, x = p.x, y = p.y, z = p.z;
    if (p.kind === "pine") {
      put("pineTrunk", x, y - 0.2, z, 0.3 * s, 2.5 * s, 0.3 * s);
      for (let n = 0; n < 3; n++) {
        put("pineGreen", x, y + (1.6 + n * 1.7) * s, z, (2.4 - n * 0.6) * s, 2.6 * s, (2.4 - n * 0.6) * s, 0, x + n, 0);
        put("pineSnow", x, y + (2.6 + n * 1.7) * s, z, (1.5 - n * 0.4) * s, 1.6 * s, (1.5 - n * 0.4) * s, 0, x + n, 0);
      }
    } else if (p.kind === "cactus") {
      put("cactus", x, y - 0.2, z, 0.35 * s, 3.4 * s, 0.35 * s);
      put("cactus", x + 0.5 * s, y + 1.4 * s, z, 0.2 * s, 1.3 * s, 0.2 * s);
      put("cactus", x - 0.5 * s, y + 1.8 * s, z, 0.2 * s, 1 * s, 0.2 * s);
    } else if (p.kind === "dead") {
      put("dead", x, y - 0.2, z, 0.25 * s, 4 * s, 0.25 * s);
      put("dead", x, y + 2.4 * s, z, 0.1 * s, 1.8 * s, 0.1 * s, 0, 0, 0.9);
      put("dead", x, y + 2.9 * s, z, 0.1 * s, 1.5 * s, 0.1 * s, 0.8, 0, -0.6);
    } else if (p.kind === "palm") {
      put("palmTrunk", x, y - 0.2, z, 0.25 * s, 6 * s, 0.25 * s, 0, 0, 0.12);
      for (let n = 0; n < 5; n++) put("palmLeaf", x + 0.7 * s, y + 5.6 * s, z, 0.5 * s, 3 * s, 0.12 * s, 0, n * 1.26, 1.9);
    } else {
      put(p.kind, x, y + 0.3 * s, z, 1.3 * s, 0.9 * s, 1.1 * s, s, x, 0);
    }
  }
  for (const name in meshes) meshes[name].instanceMatrix.needsUpdate = true;
  // The Ice Cave: a dark way in, and a cold blue glow inside
  const mouth = caveMouth();
  const hx = ICE_CAVE.x + Math.cos(mouth.a) * 1.2, hz = ICE_CAVE.z + Math.sin(mouth.a) * 1.2;
  const hole = box(scene, new THREE.MeshBasicMaterial({ color: 0x0a1420 }), 3.4, 3.2, 0.4, hx, groundAt(hx, hz) + 1.3, hz);
  hole.rotation.y = Math.PI / 2 - mouth.a;
  const icy = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0x7af0ff, depthWrite: false, transparent: true }));
  icy.position.set(mouth.x, groundAt(mouth.x, mouth.z) + 1.2, mouth.z);
  icy.scale.setScalar(4);
  scene.add(icy);
  // The Oasis: palm trees round a pool (the pool is the sea showing through a dip in the sand)
  // The Volcano: glowing lava in the crater and in the pools, and smoke pouring out of the top
  const lavaGlow = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
  for (const pool of LAVA) {
    const disc = piece(scene, new THREE.CircleGeometry(pool.r, 16), lavaGlow, pool.x, groundAt(pool.x, pool.z) + 0.25, pool.z);
    disc.rotation.x = -Math.PI / 2;
    disc.castShadow = false;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xff5a1a, depthWrite: false, transparent: true }));
    glow.position.set(pool.x, groundAt(pool.x, pool.z) + 1.5, pool.z);
    glow.scale.setScalar(pool.r * 3);
    scene.add(glow);
  }
})();
// Smoke puffs rising from the volcano (game.js moves them)
const smoke = [];
for (let n = 0; n < 14; n++) {
  const puff = piece(scene, new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0x5a5254, transparent: true, opacity: 0.6, flatShading: true }), VOLCANO.x, 50, VOLCANO.z);
  puff.castShadow = false;
  puff.userData.t = n / 14;
  puff.userData.n = n;
  smoke.push(puff);
}
// Falling snow (in the Tundra) and ash (in the Volcano Lands): little dots that drift down round you
const weather = (function () {
  const many = 700;
  const spots = new Float32Array(many * 3);
  for (let n = 0; n < many; n++) {
    spots[n * 3] = (dice() - 0.5) * 60;
    spots[n * 3 + 1] = dice() * 30;
    spots[n * 3 + 2] = (dice() - 0.5) * 60;
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const dots = new THREE.Points(shape, new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.9, depthWrite: false }));
  dots.frustumCulled = false;
  dots.visible = false;
  scene.add(dots);
  return dots;
})();

// ===== 5d. The new places (Treetop Island 3) =====
// Whispering Waterfall: water pouring over a cliff into a pool. Its texture slides down to make it move.
const fallWater = (function () {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const pen = c.getContext("2d");
  pen.fillStyle = "#8ad8ff";
  pen.fillRect(0, 0, 64, 256);
  for (let n = 0; n < 60; n++) {
    pen.fillStyle = "rgba(255,255,255," + (0.3 + Math.random() * 0.5) + ")";
    pen.fillRect(Math.random() * 64, Math.random() * 256, 2 + Math.random() * 4, 20 + Math.random() * 50);
  }
  const texture = new THREE.CanvasTexture(c);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  const top = groundAt(FALLS.x, FALLS.z - 7.5) + 0.3, bottom = groundAt(FALLS.x, FALLS.z + 1) + 0.2;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(6, top - bottom), new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  sheet.position.set(FALLS.x, (top + bottom) / 2, FALLS.z - 5.6);
  scene.add(sheet);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(5.5, 24), new THREE.MeshPhongMaterial({ color: 0x3a9ad8, transparent: true, opacity: 0.8, shininess: 120 }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(FALLS.x, bottom - 0.05, FALLS.z + 1);
  scene.add(pool);
  for (let n = 0; n < 4; n++) glow(scene, 0xffffff, 3 + n, FALLS.x + (n - 1.5) * 1.5, bottom + 0.8, FALLS.z - 4.5);
  // Mossy rocks round the pool
  for (let n = 0; n < 10; n++) {
    const a = n * 0.63 + 0.2;
    if (Math.sin(a) < -0.6) continue;
    const x = FALLS.x + Math.cos(a) * 6.5, z = FALLS.z + 1 + Math.sin(a) * 6.5;
    const r = piece(scene, new THREE.DodecahedronGeometry(1 + (n % 3) * 0.4, 0), paint(n % 2 ? 0x6a7a5a : 0x7a7a72), x, groundAt(x, z) + 0.4, z);
    r.rotation.set(n, n * 2, 0);
  }
  return texture;
})();

// Glowcap Grove: giant mushrooms that glow at night
const glowcaps = [];
(function () {
  const caps = [0x6af0d8, 0xc87aff, 0x7ab8ff, 0xff8ad8];
  for (let n = 0; n < 11; n++) {
    const a = n * 0.57, far = n === 0 ? 0 : 5 + (n % 4) * 3;
    const x = GROVE.x + Math.cos(a) * far, z = GROVE.z + Math.sin(a) * far;
    const big = 1.2 + (n % 3) * 0.7;
    const y = groundAt(x, z);
    piece(scene, new THREE.CylinderGeometry(0.35 * big, 0.5 * big, 3 * big, 8), paint(0xf0ecd8), x, y + 1.5 * big, z);
    const cap = piece(scene, new THREE.SphereGeometry(1.8 * big, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: caps[n % 4], emissive: caps[n % 4], emissiveIntensity: 0.1, flatShading: true }), x, y + 3 * big, z);
    for (let k = 0; k < 5; k++) ball(scene, bright(0xffffff), 0.15 * big, x + Math.cos(k * 1.3) * big, y + 3 * big + 0.9 * big, z + Math.sin(k * 1.3) * big).scale.y = 0.4;
    glowcaps.push(cap);
    const cell = cellOf(x, z);
    (treeGrid[cell] = treeGrid[cell] || []).push({ x: x, z: z, y: y, r: 0.5 * big, kind: "mushroom", gone: false });
  }
})();

// The Old Stone Temple: a stepped pyramid of mossy stone, with stairs up the front, two dinosaur statues,
// and fire bowls. The golden idol sits on top.
(function () {
  const stone = paint(0x9a9282);
  const moss = paint(0x5a8a4a);
  const base = groundAt(TEMPLE.x + 13, TEMPLE.z);        // (the ground just outside the temple)
  for (let n = 0; n < 4; n++) {
    const half = 12 - n * 3;
    const top = base + 2 + n * 2;
    box(scene, n % 2 ? stone : paint(0x8a8272), half * 2, top - base + 0.6, half * 2, TEMPLE.x, (top + base - 0.6) / 2, TEMPLE.z);
    box(scene, moss, half * 2 + 0.1, 0.12, half * 2 + 0.1, TEMPLE.x, top + 0.02, TEMPLE.z);
  }
  // The stairs up the south side
  for (let n = 0; n < 12; n++) {
    const z = TEMPLE.z + 11.5 - n * 0.75;
    box(scene, paint(0xb0a898), 3.2, 0.3, 0.8, TEMPLE.x, groundAt(TEMPLE.x, z) - 0.15, z);
  }
  // Fire bowls at the top corners, and stone dinosaur statues guarding the stairs
  for (const s of [-1, 1]) {
    const x = TEMPLE.x + s * 2.4, z = TEMPLE.z - 2.4;
    post(scene, stone, 0.5, 0.3, 0.6, x, groundAt(x, z) + 0.3, z);
    glow(scene, 0xffa03a, 2.4, x, groundAt(x, z) + 1, z);
    box(scene, stone, 2.2, 0.6, 3, TEMPLE.x + s * 3.4, groundAt(TEMPLE.x + s * 3.4, TEMPLE.z + 14) + 0.3, TEMPLE.z + 14);
  }
})();
// The stone dinosaur statues are made at the end of this file, once the dinosaur builder is ready
function placeTempleStatues() {
  for (const s of [-1, 1]) {
    const statue = makeDino("raptor");
    statue.group.traverse(function (part) { if (part.isMesh) part.material = paint(0xa8a090); });
    statue.group.scale.setScalar(1.6);
    statue.group.position.set(TEMPLE.x + s * 3.4, groundAt(TEMPLE.x + s * 3.4, TEMPLE.z + 14) + 0.6, TEMPLE.z + 14);
    statue.group.rotation.y = Math.PI;
    scene.add(statue.group);
  }
}

// Shipwreck Cove: an old wooden sailing ship, broken and tipped over on the beach
(function () {
  const wood = paint(0x6a4a2e);
  const dark = paint(0x4a3220);
  const ship = new THREE.Group();
  ship.position.set(WRECK.x, groundAt(WRECK.x, WRECK.z) - 0.6, WRECK.z);
  ship.rotation.set(0, 0.6, 0.35);
  const hull = new THREE.Shape();
  hull.moveTo(-9, 0);
  hull.quadraticCurveTo(-6, -3, 0, -3.2);
  hull.quadraticCurveTo(7, -3, 10, 1);
  hull.lineTo(9, 2.5);
  hull.lineTo(-9, 2.5);
  hull.lineTo(-9, 0);
  const body = piece(ship, new THREE.ExtrudeGeometry(hull, { depth: 5, bevelEnabled: false }), wood, 0, 2.5, -2.5);
  body.rotation.y = 0;
  for (let n = 0; n < 6; n++) box(ship, dark, 0.3, 0.3, 5.1, -7 + n * 3, 4.6, 0);
  box(ship, new THREE.MeshBasicMaterial({ color: 0x1a1008 }), 2.4, 1.8, 0.2, 2, 3.5, 2.6);          // a hole in its side
  const mast = box(ship, dark, 0.45, 9, 0.45, -1, 8.5, 0);
  mast.rotation.z = 0.2;
  const sail = box(ship, paint(0xe8dcc0), 0.05, 4, 5, -1.5, 9.5, 0);
  sail.rotation.set(0, 0, 0.25);
  const broken = box(ship, dark, 0.4, 5, 0.4, 6, 1, 4.5);
  broken.rotation.set(1.3, 0, 0.3);
  scene.add(ship);
  // (solid: you walk round it)
  for (const dx of [-6, -2, 2, 6]) {
    const p = new THREE.Vector3(dx, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.6).add(ship.position);
    const cell = cellOf(p.x, p.z);
    (treeGrid[cell] = treeGrid[cell] || []).push({ x: p.x, z: p.z, y: p.y, r: 2.6, kind: "wreck", gone: false });
  }
  // A few barrels washed up beside it
  for (let n = 0; n < 4; n++) {
    const x = WRECK.x + 9 + n * 1.6, z = WRECK.z + 3 + (n % 2) * 1.5;
    const barrel = post(scene, paint(0x8a5a2e), 0.4, 0.4, 1, x, groundAt(x, z) + 0.4, z);
    barrel.rotation.z = n % 2 ? Math.PI / 2 : 0;
  }
})();

// The radio tower on top of Rex Ridge: a tall metal mast with a blinking red light, and a little radio hut
const radioLight = (function () {
  const y = groundAt(RADIO.x, RADIO.z);
  const metal = paint(0x9a9aa2);
  const tower = new THREE.Group();
  tower.position.set(RADIO.x, y, RADIO.z);
  for (let n = 0; n < 4; n++) {
    const a = n * Math.PI / 2 + Math.PI / 4;
    const leg = box(tower, metal, 0.25, 22, 0.25, Math.cos(a) * 1.4, 11, Math.sin(a) * 1.4);
    leg.rotation.set(Math.sin(a) * 0.06, 0, -Math.cos(a) * 0.06);
  }
  for (let h = 2; h < 21; h += 2.5) {
    const w = 2.8 * (1 - h / 26);
    for (const t of [0, Math.PI / 2]) {
      const bar = box(tower, metal, w * 1.4, 0.1, 0.1, 0, h, 0);
      bar.rotation.set(0, t, 0.6);
    }
  }
  post(tower, metal, 0.06, 0.08, 6, 0, 25, 0);
  const dish = piece(tower, new THREE.SphereGeometry(1.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 3), paint(0xe8e8ec), 0.8, 15, 0.8);
  dish.rotation.set(-1.2, 0.8, 0);
  const light = glow(tower, 0xff2a1a, 3, 0, 28.2, 0);
  ball(tower, bright(0xff2a1a), 0.25, 0, 28.2, 0);
  // The radio hut, with its door facing south
  const hut = new THREE.Group();
  hut.position.set(5, 0, 2);
  box(hut, paint(0xc8c0a8), 3.6, 2.6, 3, 0, 1.3, 0);
  box(hut, paint(0xd8442e), 4, 0.25, 3.4, 0, 2.7, 0);
  box(hut, new THREE.MeshBasicMaterial({ color: 0x2a2a30 }), 1, 1.9, 0.1, -0.8, 0.95, 1.51);
  box(hut, paint(0x5a5a64), 1.2, 0.9, 0.6, 1.1, 0.9, 1.75);          // the radio set, outside by the door
  box(hut, bright(0x6aff8a), 0.4, 0.15, 0.05, 1.1, 1.15, 2.06);
  tower.add(hut);
  scene.add(tower);
  const cell = cellOf(RADIO.x, RADIO.z);
  (treeGrid[cell] = treeGrid[cell] || []).push({ x: RADIO.x, z: RADIO.z, y: y, r: 1.8, kind: "tower", gone: false });
  return light;
})();
// Where you stand to use the radio
const RADIO_SET = { x: RADIO.x + 6.1, z: RADIO.z + 4.6 };

// ----- Builder Bea and her crew -----
// A builder: overalls, a hard hat, and a hammer
function makeBuilder(hat, shirt) {
  const g = new THREE.Group();
  box(g, paint(0x3a5a9a), 0.5, 0.8, 0.3, 0, 0.4, 0);
  box(g, paint(shirt), 0.6, 0.7, 0.35, 0, 1.15, 0);
  ball(g, paint(0xe8b890), 0.26, 0, 1.75, 0);
  piece(g, new THREE.SphereGeometry(0.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), paint(hat), 0, 1.86, 0);
  box(g, paint(hat), 0.66, 0.05, 0.66, 0, 1.86, 0);
  const arm = new THREE.Group();
  arm.position.set(0.38, 1.4, 0);
  box(arm, paint(shirt), 0.16, 0.6, 0.16, 0, -0.28, 0);
  box(arm, paint(0x6a4a2a), 0.06, 0.06, 0.5, 0, -0.55, -0.2);
  box(arm, paint(0x8a8a90), 0.12, 0.12, 0.25, 0, -0.55, -0.45);
  g.add(arm);
  g.userData.arm = arm;
  return g;
}
// Bea's helicopter: a bright yellow body, a tail, skids, and a big spinning rotor
function makeHelicopter() {
  const g = new THREE.Group();
  const yellow = paint(0xffc82a);
  ball(g, yellow, 1.6, 0, 1.8, 0).scale.set(1, 0.9, 1.5);
  ball(g, new THREE.MeshPhongMaterial({ color: 0x8ad8ff, shininess: 120, transparent: true, opacity: 0.8 }), 1.1, 0, 2, -1.3).scale.set(1, 0.8, 0.8);
  box(g, yellow, 0.4, 0.4, 4.5, 0, 2, 3.4);
  box(g, yellow, 0.1, 1.2, 0.6, 0, 2.5, 5.5);
  for (const s of [-1, 1]) box(g, paint(0x3a3a48), 0.12, 0.12, 3.6, s * 1.1, 0.15, 0);
  const rotor = new THREE.Group();
  rotor.position.y = 3.6;
  box(rotor, paint(0x3a3a48), 9, 0.08, 0.35, 0, 0, 0);
  box(rotor, paint(0x3a3a48), 0.35, 0.08, 9, 0, 0, 0);
  g.add(rotor);
  post(g, paint(0x3a3a48), 0.1, 0.1, 0.6, 0, 3.3, 0);
  g.userData.rotor = rotor;
  // "BEA'S BIG BUILDS" painted on the side
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const pen = c.getContext("2d");
  pen.fillStyle = "#ffc82a";
  pen.fillRect(0, 0, 256, 64);
  pen.fillStyle = "#3a3a48";
  pen.font = "bold 30px sans-serif";
  pen.textAlign = "center";
  pen.fillText("BEA'S BIG BUILDS", 128, 42);
  for (const s of [-1, 1]) {
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    sign.position.set(s * 1.62, 1.7, 0.3);
    sign.rotation.y = s * Math.PI / 2;
    g.add(sign);
  }
  return g;
}
const HELIPAD = { x: -13, z: 15 };

// ===== 5b. The old buildings =====
// Crumbling walls with broken tops, moss and vines, and a few old things left behind.
(function () {
  const roll = seeded(4242);
  const moss = paint(0x4a8a3a);
  const vine = paint(0x6ab83a);
  for (const ruin of RUINS) {
    const y0 = groundAt(ruin.x, ruin.z);
    const wooden = ruin.id === "boat" || ruin.id === "mine" || ruin.id === "weather";
    const stuff = wooden ? paint(ruin.id === "weather" ? 0x9a8a7a : 0x7a6650) : ruin.id === "lab" ? paint(0xd8dcd8) : paint(0x9a968a);
    const dark = wooden ? paint(0x5a4a3a) : ruin.id === "lab" ? paint(0xa8b0b0) : paint(0x7a776c);
    // The walls are cut into short pieces, each broken off at a different height
    for (const w of ruin.walls) {
      const longX = w.x1 - w.x0 > w.z1 - w.z0;
      const long = longX ? w.x1 - w.x0 : w.z1 - w.z0;
      const count = Math.max(1, Math.round(long / 1.4));
      for (let n = 0; n < count; n++) {
        const a = (n + 0.5) / count;
        const cx = ruin.x + (longX ? w.x0 + long * a : (w.x0 + w.x1) / 2);
        const cz = ruin.z + (longX ? (w.z0 + w.z1) / 2 : w.z0 + long * a);
        const high = w.h * (0.45 + 0.55 * roll());
        const bottom = groundAt(cx, cz) - 0.6;
        const top = y0 + high;
        box(scene, n % 3 === 1 ? dark : stuff, longX ? long / count + 0.02 : w.x1 - w.x0, top - bottom, longX ? w.z1 - w.z0 : long / count + 0.02, cx, (top + bottom) / 2, cz);
        if (roll() < 0.5) box(scene, moss, longX ? long / count : 0.45, 0.1, longX ? 0.45 : long / count, cx, top + 0.04, cz);
        if (roll() < 0.3) piece(scene, new THREE.CylinderGeometry(0.05, 0.04, high * 0.8, 4), vine, cx + (longX ? 0 : 0.25), top - high * 0.4, cz + (longX ? 0.25 : 0));
      }
    }
    // Rubble on the ground
    for (let n = 0; n < 14; n++) {
      const x = ruin.x + (roll() - 0.5) * ruin.r * 1.4;
      const z = ruin.z + (roll() - 0.5) * ruin.r * 1.4;
      if (blockedAt(x, z, 0.3)) continue;
      const lump = piece(scene, new THREE.DodecahedronGeometry(0.2 + roll() * 0.3, 0), dark, x, groundAt(x, z) + 0.1, z);
      lump.rotation.set(roll() * 3, roll() * 3, 0);
    }
    if (ruin.id === "ranger") {
      // A caved-in roof, leaning against the back wall
      const slab = box(scene, dark, 4.5, 0.2, 3.2, ruin.x - 2.6, y0 + 1.1, ruin.z - 1.6);
      slab.rotation.set(0.55, 0.2, 0.1);
      // The ranger's desk, at the back of the room (the whistle lies on it)
      box(scene, paint(0x6a5038), 1.8, 0.08, 0.8, ruin.x + 0.5, y0 + 0.78, ruin.z - 2.6);
      for (const s of [-1, 1]) box(scene, paint(0x5a4030), 0.08, 0.76, 0.7, ruin.x + 0.5 + s * 0.8, y0 + 0.38, ruin.z - 2.6);
      // (The old jeep, broken down outside, is made by makeJeep, further down)
      // The old sign, on two posts by the door
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      const pen = c.getContext("2d");
      pen.fillStyle = "#3a5a3a";
      pen.fillRect(0, 0, 512, 128);
      pen.fillStyle = "#e8e0c0";
      pen.font = "bold 50px Georgia, serif";
      pen.textAlign = "center";
      pen.fillText("RANGER STATION", 256, 70);
      pen.font = "26px Georgia, serif";
      pen.fillText("closed", 256, 110);
      const sx = ruin.x + 3.5, sz = ruin.z + 6;
      const sy = groundAt(sx, sz);
      for (const s of [-1, 1]) box(scene, paint(0x5a4030), 0.12, 1.9, 0.12, sx + s * 1.1, sy + 0.95, sz);
      const sign = piece(scene, new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), sx, sy + 1.6, sz + 0.07);
      sign.rotation.z = -0.12;
    } else if (ruin.id === "tower") {
      // Four legs: two still tall, two snapped off. The cabin that sat on top lies on the ground.
      for (const b of ruin.blocks.slice(1)) {
        const cx = ruin.x + (b.x0 + b.x1) / 2, cz = ruin.z + (b.z0 + b.z1) / 2;
        box(scene, paint(0x6a5038), 0.4, b.h, 0.4, cx, groundAt(cx, cz) + b.h / 2, cz);
      }
      const brace = box(scene, paint(0x6a5038), 3.2, 0.16, 0.16, ruin.x + 4, y0 + 4.5, ruin.z - 3.4);
      brace.rotation.z = 0.3;
      const cabin = new THREE.Group();
      cabin.position.set(ruin.x + 5.5, groundAt(ruin.x + 5.5, ruin.z + 4) + 1.1, ruin.z + 4);
      cabin.rotation.set(0.15, 0.4, 0.55);
      box(cabin, paint(0x7a5a3a), 3.2, 2.4, 3.2, 0, 0, 0);
      box(cabin, paint(0x2a2a2a), 1.4, 0.7, 0.05, 0, 0.3, 1.62);
      piece(cabin, new THREE.ConeGeometry(2.6, 1.3, 4), paint(0x8a3a2a), 0, 1.8, 0).rotation.y = Math.PI / 4;
      scene.add(cabin);
      // Its ladder, lying in the grass
      const ladder = new THREE.Group();
      ladder.position.set(ruin.x + 0.8, groundAt(ruin.x + 0.8, ruin.z + 5) + 0.06, ruin.z + 5);
      ladder.rotation.y = 0.7;
      for (const s of [-1, 1]) box(ladder, paint(0x6a5038), 0.1, 0.1, 5, s * 0.3, 0, 0);
      for (let n = 0; n < 9; n++) box(ladder, paint(0x6a5038), 0.6, 0.06, 0.08, 0, 0, -2.2 + n * 0.55);
      scene.add(ladder);
    } else if (ruin.id === "lab") {
      // The Science Lab: white walls, broken lab benches, smashed computers, glass tubes, and a fence
      const bench = paint(0x8a9298);
      const glass = new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.45, shininess: 120 });
      for (const b of [[-4, -1.5], [3, 1.5], [-2, 2.8], [10.5, -1.2]]) {
        const bx = ruin.x + b[0], bz = ruin.z + b[1];
        box(scene, bench, 2.2, 0.08, 0.8, bx, y0 + 0.85, bz).rotation.y = b[0] * 0.1;
        for (const s of [-1, 1]) box(scene, bench, 0.08, 0.85, 0.7, bx + s * 1, y0 + 0.42, bz);
        box(scene, paint(0x2a2a30), 0.5, 0.38, 0.06, bx - 0.5, y0 + 1.1, bz - 0.2);
        piece(scene, new THREE.CylinderGeometry(0.1, 0.1, 0.45, 8), glass, bx + 0.6, y0 + 1.1, bz);
      }
      // A big glass tank, cracked and empty, in the middle of the main room
      piece(scene, new THREE.CylinderGeometry(0.9, 0.9, 2.2, 14, 1, true), glass, ruin.x + 1, y0 + 1.1, ruin.z - 2.6);
      piece(scene, new THREE.CylinderGeometry(1, 1, 0.3, 14), paint(0x6a7278), ruin.x + 1, y0 + 0.15, ruin.z - 2.6);
      // The fence round it, with a fallen gate, and a sign
      for (let n = 0; n < 26; n++) {
        const a = n / 26 * Math.PI * 2;
        if (Math.abs(turnGap(a, Math.PI / 2)) < 0.25 || n % 5 === 3) continue;       // (gaps where it fell down)
        const fx = ruin.x + 3 + Math.cos(a) * 14, fz = ruin.z + Math.sin(a) * 9.5;
        box(scene, paint(0x6a6a70), 0.1, 2, 0.1, fx, groundAt(fx, fz) + 1, fz);
      }
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      const pen = c.getContext("2d");
      pen.fillStyle = "#e8ecec";
      pen.fillRect(0, 0, 512, 128);
      pen.fillStyle = "#2a5a8a";
      pen.font = "bold 46px sans-serif";
      pen.textAlign = "center";
      pen.fillText("SCIENCE LAB", 256, 62);
      pen.font = "24px sans-serif";
      pen.fillText("KEEP OUT", 256, 104);
      const sx = ruin.x - 3, sz = ruin.z + 7;
      for (const s of [-1, 1]) box(scene, paint(0x6a6a70), 0.12, 2, 0.12, sx + s * 1.1, groundAt(sx, sz) + 1, sz);
      const sign = piece(scene, new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), sx, groundAt(sx, sz) + 1.7, sz + 0.07);
      sign.rotation.z = 0.08;
    } else if (ruin.id === "weather") {
      // A tall mast with a spinning wind gauge on top, beside a little hut
      const mx = ruin.x + 5, mz = ruin.z;
      box(scene, paint(0x8a8a90), 0.3, 8, 0.3, mx, y0 + 4, mz);
      for (let n = 0; n < 3; n++) {
        const cup = piece(scene, new THREE.SphereGeometry(0.2, 8, 6, 0, Math.PI), paint(0xd8442e), mx + Math.cos(n * 2.1) * 0.6, y0 + 8.1, mz + Math.sin(n * 2.1) * 0.6);
        cup.rotation.y = n * 2.1;
      }
      box(scene, paint(0x8a8a90), 1.3, 0.06, 0.06, mx, y0 + 8.1, mz);
      box(scene, paint(0xf4f8ff), 5.4, 0.3, 4.4, ruin.x, y0 + 2.1, ruin.z).rotation.z = 0.1;     // (snow on the roof)
    } else if (ruin.id === "mine") {
      // A wooden frame round the way into the mine, with rails and a tipped-over cart
      const ex = ruin.x + 4.5, ez = ruin.z - 4.3;
      for (const s of [-1, 1]) box(scene, paint(0x6a4a2a), 0.3, 3, 0.3, ex + s * 1.8, y0 + 1.5, ez);
      box(scene, paint(0x6a4a2a), 4, 0.3, 0.3, ex, y0 + 3, ez);
      box(scene, new THREE.MeshBasicMaterial({ color: 0x140c08 }), 3.3, 2.8, 0.2, ex, y0 + 1.4, ez - 0.2);
      for (let n = 0; n < 7; n++) box(scene, paint(0x5a4a3a), 1.4, 0.08, 0.2, ex, groundAt(ex, ez + 1 + n * 0.8) + 0.05, ez + 1 + n * 0.8);
      for (const s of [-0.5, 0.5]) box(scene, paint(0x6a6a70), 0.06, 0.06, 5.6, ex + s, groundAt(ex, ez + 3.5) + 0.12, ez + 3.6);
      const cart = box(scene, paint(0x6a6a70), 1.2, 0.8, 1.5, ex + 1.8, y0 + 0.5, ez + 5);
      cart.rotation.set(0.2, 0.5, 1.2);
    } else if (ruin.id === "outpost") {
      // A grey filing cabinet in the corner (the plans are in it), a fallen roof, and a broken radio mast
      box(scene, paint(0x7a8088), 0.8, 1.4, 1.2, ruin.x - 3, y0 + 0.7, ruin.z - 2);
      for (let n = 0; n < 3; n++) box(scene, paint(0x5a6068), 0.6, 0.05, 0.05, ruin.x - 2.58, y0 + 0.3 + n * 0.42, ruin.z - 2);
      const roof = box(scene, dark, 6, 0.18, 4, ruin.x + 1, y0 + 1.2, ruin.z + 1);
      roof.rotation.set(-0.4, 0.1, 0.25);
      const mast = box(scene, paint(0x8a8a90), 0.2, 9, 0.2, ruin.x + 9, y0 + 2, ruin.z + 5);
      mast.rotation.z = 1.25;
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 128;
      const pen = c.getContext("2d");
      pen.fillStyle = "#3a5a3a";
      pen.fillRect(0, 0, 512, 128);
      pen.fillStyle = "#e8e0c0";
      pen.font = "bold 46px Georgia, serif";
      pen.textAlign = "center";
      pen.fillText("RANGER OUTPOST 2", 256, 78);
      const sx = ruin.x - 6, sz = ruin.z + 3;
      for (const s of [-1, 1]) box(scene, paint(0x5a4030), 0.12, 1.6, 0.12, sx, groundAt(sx, sz) + 0.8, sz + s * 1.1);
      const sign = piece(scene, new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), sx - 0.07, groundAt(sx, sz) + 1.4, sz);
      sign.rotation.set(0, -Math.PI / 2, 0.3);
    } else if (ruin.id === "observatory") {
      // A cracked dome on top, half fallen in
      const dome = piece(scene, new THREE.SphereGeometry(4.3, 14, 8, 0, Math.PI * 1.4, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xc8c8c0, flatShading: true, side: THREE.DoubleSide }), ruin.x, y0 + 2.6, ruin.z);
      dome.rotation.y = 0.6;
      const scope = piece(scene, new THREE.CylinderGeometry(0.4, 0.6, 3.6, 10), paint(0x5a5a62), ruin.x + 0.5, y0 + 2.6, ruin.z);
      scope.rotation.set(0.7, 0, 0.3);
    } else {
      // A half-fallen roof, an upside-down boat in the shallows, and a broken pier
      const roof = box(scene, dark, 9.4, 0.15, 3.6, ruin.x, y0 + 2.2, ruin.z - 1.4);
      roof.rotation.x = -0.25;
      const roof2 = box(scene, dark, 5, 0.15, 3.4, ruin.x + 2, y0 + 1.2, ruin.z + 1.6);
      roof2.rotation.set(0.5, 0, 0.3);
      const hull = piece(scene, new THREE.CylinderGeometry(1.5, 1.5, 4.8, 12, 1, false, 0, Math.PI), paint(0x3a6a8a), ruin.x, groundAt(ruin.x, ruin.z + 7.7) + 0.1, ruin.z + 7.7);
      hull.rotation.set(Math.PI / 2, 0, Math.PI / 2 + 0.15);
      for (let n = 0; n < 9; n++) {
        const pz = ruin.z + 3.5 + n * 1.3;
        if (n === 5 || n === 6) continue;       // (a gap where the planks fell in)
        box(scene, paint(0x7a6650), 1.6, 0.1, 1.15, ruin.x - 4, 1.1, pz).rotation.z = (n % 3 - 1) * 0.05;
        if (n % 2 === 0) for (const s of [-1, 1]) box(scene, paint(0x5a4a3a), 0.16, 3, 0.16, ruin.x - 4 + s * 0.7, -0.4, pz);
      }
    }
  }
})();

// ===== 6. Dinosaurs =====
// There is ONE builder for every kind of dinosaur. It reads each kind's "body plan", size,
// colours and list of features from data.js. A horn here, a row of plates there...
// Every dinosaur is built with its nose pointing along "minus z" and its feet on the ground.

// Smooth skin for living things. (paint() makes flat, chunky sides, which suits buildings better.)
// Scaly dinosaur skin: little bumpy scales with darker blotches. It's used as a colour pattern
// and as a "bump map", so the light catches every scale.
const scaleSkin = (function () {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const pen = c.getContext("2d");
  pen.fillStyle = "#e8e8e8";
  pen.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 7) {
    for (let x = (y / 7) % 2 ? 3.5 : 0; x < 132; x += 7) {
      const g = pen.createRadialGradient(x - 1, y - 1, 0.5, x, y, 4.2);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#b8b8b8");
      pen.fillStyle = g;
      pen.beginPath(); pen.arc(x, y, 3.4, 0, Math.PI * 2); pen.fill();
    }
  }
  pen.fillStyle = "rgba(60, 60, 60, 0.18)";
  for (let n = 0; n < 14; n++) { pen.beginPath(); pen.ellipse(Math.random() * 128, Math.random() * 128, 6 + Math.random() * 10, 4 + Math.random() * 6, Math.random() * 3, 0, Math.PI * 2); pen.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  return t;
})();
function hide(colour) {
  return new THREE.MeshPhongMaterial({ color: colour, shininess: 14, specular: 0x222222, map: scaleSkin, bumpMap: scaleSkin, bumpScale: 0.04 });
}

// A tapering tube from one point to another. (y is up and z is front-to-back, measured from the hip.)
function tube(parent, material, y0, z0, y1, z1, r0, r1) {
  const mesh = piece(parent, new THREE.CylinderGeometry(r0, r1, Math.hypot(y1 - y0, z1 - z0), 12), material, 0, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.rotation.x = Math.atan2(z0 - z1, y0 - y1);
  return mesh;
}

// A leg: it swings from the hip. It has a fat thigh, a thinner shin, and a foot with claws.
// "bent" legs are for dinosaurs that walk on two legs: the knee points forward and the ankle
// points back, like a bird's.
function makeLeg(parent, material, long, thick, x, y, z, claws, bent) {
  const hip = new THREE.Group();
  hip.position.set(x, y, z);
  // The knee is a joint of its own, so the leg can bend as the dinosaur walks.
  // ("low" holds everything below the knee, in the hip's own measurements.)
  const kneeAt = bent ? [-long * 0.43, -long * 0.17] : [-long * 0.55, thick * 0.1];
  const knee = new THREE.Group();
  knee.position.set(0, kneeAt[0], kneeAt[1]);
  hip.add(knee);
  const low = new THREE.Group();
  low.position.set(0, -kneeAt[0], -kneeAt[1]);
  knee.add(low);
  if (bent) {
    // A bird-like leg: a big muscly thigh, a shin that goes back, and a long foot bone
    ball(hip, material, thick * 1.5, thick * 1.6, thick * 1.8, 0, -long * 0.08, -long * 0.03);
    tube(hip, material, 0, 0, kneeAt[0], kneeAt[1], thick * 1.35, thick * 0.85);
    ball(low, material, thick * 0.85, thick * 0.85, thick * 0.85, 0, kneeAt[0], kneeAt[1]);
    tube(low, material, kneeAt[0], kneeAt[1], -long * 0.8, long * 0.1, thick * 0.85, thick * 0.45);
    tube(low, material, -long * 0.78, long * 0.1, -long + thick * 0.3, -thick * 0.2, thick * 0.45, thick * 0.5);
  } else {
    // A four-legged dinosaur's leg: a strong upper leg, a knee, and a straight lower leg like a pillar
    ball(hip, material, thick * 1.15, long * 0.3, thick * 1.3, 0, -long * 0.2, 0);
    tube(hip, material, -long * 0.25, 0, kneeAt[0], kneeAt[1], thick * 1.05, thick * 0.85);
    ball(low, material, thick * 0.9, thick * 0.9, thick * 0.9, 0, kneeAt[0], kneeAt[1]);
    tube(low, material, kneeAt[0], kneeAt[1], -long + thick * 0.5, 0, thick * 0.85, thick * 0.75);
  }
  if (bent) {
    // A bird-like foot: three long toes, each with a claw
    for (const s of [-1, 0, 1]) {
      const toe = tube(low, material, -long + thick * 0.3, -thick * 0.2, -long + thick * 0.18, -thick * (s ? 1.6 : 2), thick * 0.28, thick * 0.18);
      toe.position.x = s * thick * 0.45;
      toe.rotation.z = -s * 0.25;
      if (claws) {
        const claw = piece(low, new THREE.ConeGeometry(thick * 0.14, thick * 0.5, 5), claws, s * thick * 0.6, -long + thick * 0.15, -thick * (s ? 1.95 : 2.35));
        claw.rotation.x = -Math.PI / 2 - 0.4;
      }
    }
  } else {
    // A big round foot with blunt toenails
    piece(low, new THREE.CylinderGeometry(thick * 0.85, thick * 1.0, thick * 0.6, 12), material, 0, -long + thick * 0.3, 0);
    if (claws) for (const s of [-1, 0, 1]) ball(low, claws, thick * 0.22, thick * 0.18, thick * 0.2, s * thick * 0.5, -long + thick * 0.2, -thick * 0.85);
  }
  hip.userData.knee = knee;
  parent.add(hip);
  return hip;
}

// A tail: thick where it joins the body, thinning to a point. It sways from the root.
function makeTail(parent, material, long, thick, x, y, z) {
  const root = new THREE.Group();
  root.position.set(x, y, z);
  ball(root, material, thick, thick, thick, 0, 0, 0);
  const steps = 9;
  const at = function (t) {
    // it droops a little, then lifts up towards the tip
    return { y: -thick * 0.6 * Math.sin(t * Math.PI) + long * 0.04 * t * t, z: long * t, r: Math.max(thick * 0.06, thick * Math.pow(1 - t, 1.25)) };
  };
  for (let n = 0; n < steps; n++) {
    const a = at(n / steps), b = at((n + 1) / steps);
    tube(root, material, a.y, a.z, b.y, b.z, a.r, b.r);
    if (n > 0) ball(root, material, a.r, a.r, a.r, 0, a.y, a.z);
  }
  parent.add(root);
  return root;
}

// The nine body plans. Every number is a fraction of the dinosaur's length.
//   quad = walks on four legs. body = half its width, height and length. hip = how high its hips are.
//   neck = how long its neck is, and "up" = how steeply it rises. head = half its width, height and length.
const PLANS = {
  T: { quad: false, body: [0.105, 0.125, 0.24], hip: 0.31, neck: 0.1,  up: 0.5,   head: [0.075, 0.075, 0.13], jaw: true, tail: 0.5,  leg: 0.045, arm: 0.07 },
  R: { quad: false, body: [0.075, 0.085, 0.2],  hip: 0.34, neck: 0.15, up: 0.8,   head: [0.05, 0.05, 0.11],   jaw: true, tail: 0.5,  leg: 0.03,  arm: 0.13 },
  O: { quad: false, body: [0.075, 0.085, 0.19], hip: 0.38, neck: 0.24, up: 1.05,  head: [0.035, 0.03, 0.065],            tail: 0.42, leg: 0.028, arm: 0.12 },
  H: { quad: false, body: [0.11, 0.125, 0.25],  hip: 0.3,  neck: 0.15, up: 0.65,  head: [0.055, 0.055, 0.11],            tail: 0.45, leg: 0.045, arm: 0.17 },
  P: { quad: false, body: [0.095, 0.105, 0.22], hip: 0.33, neck: 0.11, up: 0.75,  head: [0.07, 0.065, 0.09],             tail: 0.48, leg: 0.04,  arm: 0.1 },
  S: { quad: true,  body: [0.085, 0.095, 0.16], hip: 0.2,  neck: 0.34, up: 0.35,  head: [0.03, 0.027, 0.048],            tail: 0.4,  leg: 0.03 },
  C: { quad: true,  body: [0.17, 0.16, 0.3],    hip: 0.25, neck: 0.03, up: 0,     head: [0.11, 0.1, 0.16],               tail: 0.24, leg: 0.05 },
  G: { quad: true,  body: [0.15, 0.185, 0.3],   hip: 0.27, neck: 0.1,  up: -0.45, head: [0.045, 0.042, 0.09],            tail: 0.36, leg: 0.045 },
  A: { quad: true,  body: [0.22, 0.12, 0.33],   hip: 0.17, neck: 0.03, up: 0,     head: [0.085, 0.065, 0.1],             tail: 0.3,  leg: 0.05 },
};

// ----- Feathers -----
// One feather picture (a shaft down the middle, with fine strands either side), coloured to suit each dinosaur
const featherPicture = (function () {
  const c = document.createElement("canvas");
  c.width = 32; c.height = 128;
  const pen = c.getContext("2d");
  // the soft vane: a long leaf shape
  pen.fillStyle = "#ffffff";
  pen.beginPath();
  pen.moveTo(16, 4);
  pen.bezierCurveTo(31, 30, 30, 90, 16, 126);
  pen.bezierCurveTo(2, 90, 1, 30, 16, 4);
  pen.fill();
  // little strands (barbs), slanting out from the shaft
  pen.strokeStyle = "rgba(150,150,150,0.55)";
  pen.lineWidth = 1;
  for (let y = 10; y < 122; y += 4) {
    for (const sd of [-1, 1]) {
      pen.beginPath();
      pen.moveTo(16, y + 6);
      pen.lineTo(16 + sd * 13, y);
      pen.stroke();
    }
  }
  // a couple of gaps where the strands have split, like a real feather
  pen.globalCompositeOperation = "destination-out";
  pen.lineWidth = 2;
  pen.beginPath(); pen.moveTo(16, 70); pen.lineTo(30, 62); pen.stroke();
  pen.beginPath(); pen.moveTo(16, 44); pen.lineTo(2, 37); pen.stroke();
  pen.globalCompositeOperation = "source-over";
  // the shaft
  pen.strokeStyle = "rgba(255,255,255,0.95)";
  pen.lineWidth = 2;
  pen.beginPath(); pen.moveTo(16, 2); pen.lineTo(16, 126); pen.stroke();
  const tex = new THREE.CanvasTexture(c);
  return tex;
})();
const featherGeo = new THREE.PlaneGeometry(1, 1);
featherGeo.translate(0, 0.5, 0);           // (so a feather grows out from its base)
const featherMats = {};
function featherMat(colour) {
  if (!featherMats[colour]) featherMats[colour] = new THREE.MeshLambertMaterial({ map: featherPicture, color: colour, alphaTest: 0.45, side: THREE.DoubleSide });
  return featherMats[colour];
}
// One feather: "up" tips it from pointing straight up towards the back, "turn" turns it round.
// (flat = a feather lying flat, like on a tail fan; otherwise it stands up, like on a wing)
function feather(parent, mat, long, wide, x, y, z, up, turn, roll, flat) {
  const f = new THREE.Mesh(featherGeo, mat);
  f.position.set(x, y, z);
  f.scale.set(wide, long, 1);
  if (flat) { f.rotation.order = "YXZ"; f.rotation.set(up, turn, roll); }
  else f.rotation.set(up, turn, roll);
  f.castShadow = true;
  parent.add(f);
  return f;
}

function makeDino(kind) {
  const sp = SPECIES[kind];
  const plan = PLANS[sp.plan];
  const L = sp.size * BIG;
  const has = function (feat) { return sp.feats.includes(feat); };
  const g = new THREE.Group();
  const skin = hide(sp.a);
  const belly = hide(sp.b);
  const trim = hide(sp.c);
  const dark = hide(new THREE.Color(sp.a).multiplyScalar(0.62).getHex());
  const horn = paint(0xf4ecd8);
  const eye = bright(0xfff4a0);
  const legs = [];
  let jaw = null;
  const cone = function (parent, material, wide, long, x, y, z) {
    return piece(parent, new THREE.ConeGeometry(wide, long, 5), material, x, y, z);
  };

  // ----- The body and the tail -----
  const rx = plan.body[0] * L;
  const ry = plan.body[1] * L;
  const rz = plan.body[2] * L;
  const hipH = plan.hip * L;
  const topAt = function (z) { return hipH + ry * Math.sqrt(Math.max(0, 1 - z * z / (rz * rz))); };
  ball(g, skin, rx, ry, rz, 0, hipH, 0);
  ball(g, belly, rx * 0.85, ry * 0.8, rz * 0.85, 0, hipH - ry * 0.25, 0);
  // A darker back, big shoulders at the front, and big hips at the back
  ball(g, dark, rx * 0.9, ry * 0.6, rz * 0.93, 0, hipH + ry * 0.5, 0);
  ball(g, skin, rx * 0.97, ry * 0.9, rz * 0.45, 0, hipH + ry * 0.04, -rz * 0.5);
  ball(g, skin, rx * 1.04, ry * 0.98, rz * 0.45, 0, hipH, rz * (plan.quad ? 0.5 : 0.25));
  const tailLong = plan.tail * L * (has("whip") ? 1.35 : 1);
  const tail = makeTail(g, skin, tailLong, ry * 0.7, 0, hipH, rz * 0.8);

  // ----- The neck and the head (they nod together, from where the neck joins the body) -----
  const head = new THREE.Group();
  head.position.set(0, hipH + ry * 0.4, -rz * 0.8);
  const up = has("tall") ? 1.1 : has("low") ? 0.3 : plan.up;
  const nl = (plan.neck + (has("longneck") ? 0.1 : 0)) * L;
  const little = has("smallhead") ? 0.6 : 1;
  let hx = plan.head[0] * L * little;
  let hy = plan.head[1] * L * little;
  let hz = plan.head[2] * L * little;
  if (has("snout")) {
    // A long thin snout, like a crocodile's
    hz *= 1.55;
    hy *= 0.8;
    hx *= 0.8;
  }
  const neck = piece(head, new THREE.CylinderGeometry(Math.max(hy * 0.75, 0.02 * L), ry * 0.5, nl, 7), skin, 0, Math.sin(up) * nl / 2, -Math.cos(up) * nl / 2);
  neck.rotation.x = up - Math.PI / 2;
  const hy0 = Math.sin(up) * nl + hy * 0.3;      // the middle of the head: how high...
  const hz0 = -Math.cos(up) * nl - hz * 0.55;    // ...and how far forward
  ball(head, skin, hx, hy, hz, 0, hy0, hz0);
  // Eyes, each with a dark pupil, a tiny white shine, and a brow above it. And two nostrils.
  // Eyes: smaller and more natural, golden-brown, with slit pupils for the meat-eaters
  const iris = has("redeyes") ? bright(0xff2a1a) : bright(sp.diet === "meat" ? 0xe0a020 : 0x8a6a2a);
  const pupil = bright(0x1a1a1a);
  for (const s of [-1, 1]) {
    piece(head, ballShape, iris, s * hx * 0.84, hy0 + hy * 0.3, hz0 - hz * 0.2).scale.setScalar(hx * 0.16);
    const p = piece(head, ballShape, pupil, s * hx * 0.97, hy0 + hy * 0.3, hz0 - hz * 0.24);
    if (sp.diet === "meat") p.scale.set(hx * 0.04, hx * 0.12, hx * 0.06);
    else p.scale.setScalar(hx * 0.08);
    piece(head, ballShape, bright(0xffffff), s * hx * 1.0, hy0 + hy * 0.36, hz0 - hz * 0.28).scale.setScalar(hx * 0.03);
    ball(head, dark, hx * 0.2, hy * 0.14, hz * 0.3, s * hx * 0.72, hy0 + hy * 0.6, hz0 - hz * 0.2);
    piece(head, ballShape, pupil, s * hx * 0.3, hy0 + hy * 0.42, hz0 - hz * 0.9).scale.setScalar(hx * 0.07);
  }
  if (plan.jaw) {
    // Hunters get a long strong snout, and the inside of the mouth is dark red
    ball(head, skin, hx * 0.82, hy * 0.72, hz * 0.7, 0, hy0 - hy * 0.04, hz0 - hz * 0.5);
    ball(head, bright(0x6a1418), hx * 0.66, hy * 0.2, hz * 0.75, 0, hy0 - hy * 0.42, hz0 - hz * 0.25);
  }
  ball(head, skin, Math.max(hy * 0.9, 0.028 * L), ry * 0.5, ry * 0.5, 0, 0, 0);       // a smooth join where the neck meets the body
  // Stripes across the back. (Not on the ones with armour or plates, which have enough going on.)
  if (has("stripes") || "TR".includes(sp.plan)) {
    const band = has("stripes") ? trim : dark;
    for (let n = 0; n < 5; n++) {
      const sz = -rz * 0.6 + n * rz * 0.3;
      const top = topAt(sz);
      ball(g, band, rx * 0.55, ry * 0.12, rz * 0.045, 0, top - ry * 0.06, sz);
    }
  }
  if (has("hump")) ball(g, trim, 0.03 * L, 0.11 * L, 0.06 * L, 0, hipH + ry + 0.04 * L, rz * 0.3);
  if (plan.jaw && sp.diet !== "plants") {
    // Meat-eaters get a jaw that opens, and teeth
    jaw = new THREE.Group();
    jaw.position.set(0, hy0 - hy * 0.3, hz0 + hz * 0.35);
    ball(jaw, belly, hx * 0.85, hy * 0.3, hz * 0.8, 0, -hy * 0.12, -hz * 0.6);
    head.add(jaw);
    for (let n = 0; n < 5; n++) {
      for (const s of [-1, 1]) cone(head, paint(0xffffff), hx * 0.1, hy * 0.4, s * hx * 0.62, hy0 - hy * 0.6, hz0 - hz * 0.1 - n * hz * 0.17).rotation.x = Math.PI;
    }
  } else if (sp.plan !== "S") {
    ball(head, belly, hx * 0.6, hy * 0.45, hz * 0.4, 0, hy0 - hy * 0.25, hz0 - hz * 0.8);   // a beak
  }
  g.add(head);

  // ----- Legs (and arms) -----
  const thick = plan.leg * L;
  if (plan.quad) {
    const front = hipH + (has("tall") ? ry * 0.5 : 0);
    for (const s of [-1, 1]) {
      legs.push(makeLeg(g, skin, front, thick, s * rx * 0.62, front, -rz * 0.55, horn));
      legs.push(makeLeg(g, skin, hipH, thick * 1.05, s * rx * 0.62, hipH, rz * 0.55, horn));
    }
  } else {
    const armLong = plan.arm * L * (has("longarms") ? 2.2 : 1);
    for (const s of [-1, 1]) {
      legs.push(makeLeg(g, skin, hipH, thick, s * rx * 0.75, hipH, rz * 0.25, horn, true));
      const arm = makeLeg(g, skin, armLong, thick * 0.4, s * rx * 0.8, hipH + ry * 0.05, -rz * 0.6, horn);
      legs.push(arm);
      if (has("longarms")) cone(arm, horn, thick * 0.3, armLong * 0.5, 0, -armLong * 1.1, -thick).rotation.x = Math.PI;
      if (has("thumbs")) cone(arm, horn, thick * 0.25, armLong * 0.3, 0, -armLong * 0.9, -thick * 0.8).rotation.x = -1.2;
      if (has("wings")) piece(arm, new THREE.BoxGeometry(0.012 * L, armLong * 1.1, 0.16 * L), trim, s * thick * 0.5, -armLong * 0.5, 0.05 * L);
      if (has("feathers")) {
        // Wing feathers: a row of long feathers along the arm, sweeping back
        const quill = featherMat(sp.c);
        for (let f = 0; f < 6; f++) feather(arm, quill, (0.1 + f * 0.018) * L, 0.035 * L, s * thick * 0.55, -armLong * (0.2 + f * 0.15), 0.01 * L, Math.PI / 2 + 0.25 + f * 0.08, Math.PI / 2, 0);
      }
      if (has("batwings")) {
        // Big leathery bat wings, stretched between the long arm and the body, with finger bones in them
        const web = new THREE.MeshPhongMaterial({ color: sp.c, flatShading: true, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
        piece(arm, new THREE.BoxGeometry(0.008 * L, armLong * 0.95, 0.24 * L), web, s * thick * 0.4, -armLong * 0.5, 0.1 * L);
        for (let f = 0; f < 3; f++) piece(arm, new THREE.CylinderGeometry(0.006 * L, 0.006 * L, armLong, 4), dark, s * thick * 0.5, -armLong * 0.5, 0.02 * L + f * 0.08 * L).rotation.x = -0.15 + f * 0.12;
      }
    }
    if (has("fourarms")) {
      // A second pair of arms, lower down on its chest. (Weird, and very scary.)
      for (const s of [-1, 1]) legs.push(makeLeg(g, skin, armLong * 0.8, thick * 0.32, s * rx * 0.9, hipH - ry * 0.35, -rz * 0.35, horn));
    }
  }

  // ----- Features on the back -----
  if (has("sail")) {
    const k = sp.plan === "R" ? 0.38 : 1;          // (a smaller sail on a raptor-sized body)
    ball(g, trim, 0.025 * L * k, 0.17 * L * k, rz * 0.9, 0, hipH + ry + 0.09 * L * k, 0);
    for (let n = 0; n < 6; n++) piece(g, new THREE.BoxGeometry(0.035 * L * k, 0.3 * L * k * (1 - Math.abs(n - 2.5) * 0.2), 0.012 * L), dark, 0, hipH + ry + 0.08 * L * k, -rz * 0.6 + n * rz * 0.24);
  }
  if (has("ridge")) ball(g, trim, 0.02 * L, 0.06 * L, rz * 0.9, 0, hipH + ry + 0.025 * L, 0);
  if (has("plates") || has("smallplates")) {
    const count = has("plates") ? 9 : 5;
    for (let n = 0; n < count; n++) {
      const t = has("plates") ? n / 8 * 2 - 1 : n / 4 - 1;
      const big = (has("plates") ? 1 : 0.6) * (1 - Math.abs(t) * 0.45);
      const plate = piece(g, new THREE.ConeGeometry(0.055 * L * big, 0.14 * L * big, 4), trim, (n % 2 ? 0.012 : -0.012) * L, topAt(t * rz * 0.8) + 0.05 * L * big, t * rz * 0.8);
      plate.scale.x = 0.25;
    }
    for (let n = 0; n < 3; n++) piece(tail, new THREE.ConeGeometry(0.03 * L, 0.07 * L, 4), trim, 0, 0.06 * L, tailLong * (0.15 + n * 0.15)).scale.x = 0.25;
  }
  if (has("spines") || has("backspikes")) {
    const from = has("backspikes") ? -0.7 : 0;
    for (let n = 0; n < 6; n++) {
      const z = rz * (from + n * (0.8 - from) / 5);
      for (const s of [-1, 1]) cone(g, horn, 0.016 * L, (has("spines") ? 0.15 : 0.09) * L, s * rx * 0.4, topAt(z) + 0.04 * L, z).rotation.z = s * -0.5;
    }
  }
  if (has("neckspines")) {
    for (let n = 1; n < 7; n++) {
      for (const s of [-1, 1]) cone(head, trim, 0.01 * L, 0.17 * L * (1 - n * 0.06), s * hy * 0.3, Math.sin(up) * nl * n / 7 + 0.09 * L, -Math.cos(up) * nl * n / 7);
    }
  }
  if (has("armour")) {
    ball(g, dark, rx * 0.96, ry * 0.6, rz * 0.93, 0, hipH + ry * 0.45, 0);
    for (let n = 0; n < 6; n++) {
      for (const s of [-1, 1]) ball(g, trim, 0.022 * L, 0.016 * L, 0.022 * L, s * rx * 0.4, topAt(-rz * 0.6 + n * rz * 0.24) + 0.01 * L, -rz * 0.6 + n * rz * 0.24);
    }
  }
  if (has("sidespikes")) {
    for (let n = 0; n < 6; n++) {
      for (const s of [-1, 1]) cone(g, horn, 0.018 * L, 0.09 * L, s * rx, hipH + ry * 0.15, -rz * 0.65 + n * rz * 0.26).rotation.z = s * -1.3;
    }
  }
  if (has("shoulder")) {
    for (const s of [-1, 1]) cone(g, horn, 0.02 * L, 0.17 * L, s * rx * 0.95, hipH + ry * 0.35, -rz * 0.55).rotation.z = s * -1;
  }
  if (has("fluff")) {
    const fuzz = paint(0xf8faff);
    for (let n = 0; n < 7; n++) ball(g, fuzz, rx * 0.6, 0.03 * L, rz * 0.2, 0, topAt(-rz * 0.7 + n * rz * 0.23) + 0.005 * L, -rz * 0.7 + n * rz * 0.23);
    ball(head, fuzz, hx * 0.75, hy * 0.5, hz * 0.6, 0, hy0 + hy * 0.6, hz0 + hz * 0.3);
  }
  if (has("feathers")) {
    const quill = featherMat(sp.c), plume = featherMat(new THREE.Color(sp.a).lerp(new THREE.Color(sp.c), 0.3).getHex());
    // A fan of feathers at the end of the tail, and more along it
    for (let n = 0; n < 7; n++) feather(tail, quill, 0.2 * L * (1 - Math.abs(n - 3) * 0.08), 0.05 * L, 0, 0.005 * L, tailLong * 0.82, Math.PI / 2, (n - 3) * 0.22, 0, true);
    for (let n = 0; n < 5; n++) for (const sd of [-1, 1]) feather(tail, plume, 0.1 * L, 0.03 * L, sd * 0.015 * L, 0.01 * L, tailLong * (0.2 + n * 0.13), Math.PI / 2 + 0.15, sd * 0.5, 0, true);
    // A crest of plumes on the head
    for (let n = 0; n < 4; n++) feather(head, quill, (0.07 - n * 0.008) * L, 0.022 * L, 0, hy0 + hy * 0.85, hz0 + hz * (0.1 + n * 0.22), 0.7 + n * 0.15, Math.PI / 2, 0);
    // Plumes down the back
    for (let n = 0; n < 7; n++) {
      const z = -rz * 0.7 + n * rz * 0.22;
      for (const sd of [-1, 1]) feather(g, plume, 0.085 * L, 0.03 * L, sd * rx * 0.25, topAt(z) - 0.01 * L, z, Math.PI / 2 - 0.35, Math.PI / 2 + sd * 0.35, 0);
    }
  }
  if (has("quillback")) {
    // Rows of glowing green quills, all down its back and tail
    const glow = bright(0x7aff5a);
    for (let n = 0; n < 9; n++) {
      const z = -rz * 0.75 + n * rz * 0.19;
      for (const s of [-1, 0, 1]) cone(g, glow, 0.012 * L, (s ? 0.08 : 0.12) * L, s * rx * 0.35, topAt(z) + 0.04 * L, z).rotation.z = s * -0.6;
    }
    for (let n = 0; n < 6; n++) cone(tail, glow, 0.009 * L, 0.08 * L, 0, 0.06 * L * (1 - n * 0.13), tailLong * (0.06 + n * 0.12));
  }
  if (has("goldline")) {
    // A shining gold stripe down each side, from the neck to the tail
    for (const s of [-1, 1]) {
      ball(g, trim, rx * 0.1, ry * 0.09, rz * 0.9, s * rx * 0.93, hipH + ry * 0.2, 0);
      ball(tail, trim, ry * 0.06, ry * 0.06, tailLong * 0.25, s * ry * 0.45, 0, tailLong * 0.22);
    }
  }
  if (has("lumps")) {
    // Lumpy bumps all over: something went a bit wrong when it was made
    for (let n = 0; n < 10; n++) {
      const a = n * 2.4, z = -rz * 0.7 + (n % 5) * rz * 0.33;
      ball(g, dark, 0.025 * L, 0.02 * L, 0.03 * L, Math.cos(a) * rx * 0.8, hipH + Math.abs(Math.sin(a)) * ry * 0.85, z);
    }
    for (const s of [-1, 1]) ball(head, dark, hx * 0.3, hy * 0.25, hz * 0.3, s * hx * 0.7, hy0 + hy * 0.4, hz0 + hz * 0.2);
  }
  if (has("quills")) {
    for (let n = 0; n < 6; n++) cone(tail, trim, 0.008 * L, 0.12 * L, 0, 0.07 * L, tailLong * (0.08 + n * 0.08));
  }

  // ----- Features on the head -----
  if (has("frill") || has("bigfrill")) {
    const wide = hx * (has("bigfrill") ? 2 : 1.5);
    const fy = hy0 + hy * (has("bigfrill") ? 1.3 : 0.95);
    const fz = hz0 + hz * 0.8;
    const disc = piece(head, new THREE.CylinderGeometry(wide, wide, 0.014 * L, 12), has("bigfrill") ? trim : belly, 0, fy, fz);
    disc.rotation.x = Math.PI / 2 - 0.5;
    if (has("frillspikes")) {
      for (let n = 0; n < 6; n++) {
        const a = (n - 2.5) * 0.42;
        cone(head, horn, hx * 0.1, hz * 0.6, Math.sin(a) * wide, fy + Math.cos(a) * wide * 0.85, fz + 0.03 * L).rotation.z = -a;
      }
    }
    if (has("frillhooks")) {
      for (let n = 0; n < 7; n++) ball(head, trim, hx * 0.13, hx * 0.2, hx * 0.2, (n - 3) * wide * 0.28, fy + wide * 0.8 - Math.abs(n - 3) * wide * 0.08, fz - 0.01 * L);
    }
    if (has("devilhorns")) {
      for (const s of [-1, 1]) cone(head, trim, hx * 0.12, hz * 1.2, s * wide * 0.5, fy + wide * 1.1, fz + 0.02 * L).rotation.z = s * -0.45;
    }
  }
  if (has("horns3")) {
    for (const s of [-1, 1]) cone(head, horn, hx * 0.17, hz * 1.3, s * hx * 0.5, hy0 + hy * 0.9, hz0 - hz * 0.55).rotation.x = -1.1;
    cone(head, horn, hx * 0.15, hz * 0.5, 0, hy0 + hy * 0.5, hz0 - hz * 0.95).rotation.x = -0.8;
  }
  if (has("nosehorn")) cone(head, horn, hx * 0.17, hz * 0.8, 0, hy0 + hy * 0.75, hz0 - hz * 0.7).rotation.x = -0.4;
  if (has("hook")) cone(head, horn, hx * 0.16, hz * 0.75, 0, hy0 + hy * 0.5, hz0 - hz * 0.95).rotation.x = -1.9;
  if (has("boss")) ball(head, horn, hx * 0.45, hy * 0.35, hz * 0.4, 0, hy0 + hy * 0.6, hz0 - hz * 0.6);
  if (has("browhorns")) {
    for (const s of [-1, 1]) cone(head, horn, hx * 0.2, hy * 0.95, s * hx * 0.55, hy0 + hy * 1.05, hz0 - hz * 0.05).rotation.z = s * -0.5;
  }
  if (has("browhornsbig")) {
    for (const s of [-1, 1]) cone(head, horn, hx * 0.14, hz * 0.95, s * hx * 0.5, hy0 + hy * 0.7, hz0 - hz * 0.55).rotation.x = -1.4;
  }
  if (has("brows")) {
    for (const s of [-1, 1]) cone(head, trim, hx * 0.16, hy * 0.5, s * hx * 0.6, hy0 + hy * 0.95, hz0 - hz * 0.2);
  }
  if (has("crest1")) ball(head, trim, 0.012 * L, hy * 0.6, hz * 0.7, 0, hy0 + hy * 0.95, hz0 - hz * 0.1);
  if (has("crest2")) {
    for (const s of [-1, 1]) ball(head, trim, 0.008 * L, hy * 0.65, hz * 0.6, s * hx * 0.4, hy0 + hy * 0.95, hz0 - hz * 0.1);
  }
  if (has("fan")) ball(head, trim, hx * 1.05, hy * 0.75, 0.012 * L, 0, hy0 + hy * 1.1, hz0 + hz * 0.15);
  if (has("tube")) piece(head, new THREE.CylinderGeometry(hy * 0.2, hy * 0.3, hz * 2, 6), trim, 0, hy0 + hy * 1.1, hz0 + hz * 0.8).rotation.x = 1.05;
  if (has("helmet")) ball(head, trim, 0.012 * L, hy * 0.85, hz * 0.6, 0, hy0 + hy * 1.0, hz0 + hz * 0.05);
  if (has("hatchet")) {
    ball(head, trim, 0.012 * L, hy * 0.8, hz * 0.4, 0, hy0 + hy * 1.05, hz0 - hz * 0.2);
    cone(head, trim, hy * 0.15, hz * 0.9, 0, hy0 + hy * 0.9, hz0 + hz * 0.6).rotation.x = 1.3;
  }
  if (has("unicorn")) cone(head, trim, hx * 0.15, hz * 1.2, 0, hy0 + hy * 1.3, hz0 - hz * 0.3).rotation.x = -0.5;
  if (has("nosebump")) ball(head, skin, hx * 0.6, hy * 0.5, hz * 0.35, 0, hy0 + hy * 0.55, hz0 - hz * 0.6);
  if (has("bump")) ball(head, skin, hx * 0.65, hy * 0.6, hx * 0.65, 0, hy0 + hy * 0.8, hz0);
  if (has("dome")) ball(head, trim, hx * 0.95, hy * 0.75, hz * 0.7, 0, hy0 + hy * 0.6, hz0 + hz * 0.1);
  if (has("knobs") || has("spiky")) {
    for (let n = 0; n < 6; n++) {
      const a = (n - 2.5) * 0.5;
      cone(head, horn, hx * 0.12, hy * (has("spiky") ? 1.3 : 0.45), Math.sin(a) * hx, hy0 + hy * 0.5 + Math.cos(a) * hy * 0.4, hz0 + hz * 0.85).rotation.x = 1.1;
    }
  }

  // ----- Features on the tail -----
  if (has("club")) ball(tail, dark, 0.045 * L, 0.034 * L, 0.055 * L, 0, 0, tailLong * 0.97);
  if (has("thagomizer")) {
    for (const s of [-1, 1]) {
      for (const far of [0.8, 0.92]) cone(tail, horn, 0.013 * L, 0.11 * L, s * 0.03 * L, 0.02 * L, tailLong * far).rotation.z = s * -1.1;
    }
  }

  shade(g);
  return { group: g, legs: legs, tail: tail, head: head, jaw: jaw };
}

// The jeep: a khaki body, a roll bar, a spare wheel, and four big wheels.
// A broken one has a flat tyre, its bonnet up, and rust all over.
function makeJeep(broken) {
  const g = new THREE.Group();
  const body = paint(broken ? 0x7a6a3a : 0x6a7a3a);
  const dark = paint(0x2a2a2a);
  box(g, body, 2, 0.8, 4, 0, 0.95, 0);
  box(g, body, 2, 0.5, 1.4, 0, 1.55, -1.25);                      // the bonnet, at the front
  box(g, paint(0x8a9a5a), 2.04, 0.1, 4.04, 0, 1.36, 0);
  for (const s of [-1, 1]) box(g, dark, 0.1, 1, 0.1, s * 0.92, 1.85, -0.45);   // the windscreen frame
  box(g, dark, 1.94, 0.1, 0.1, 0, 2.35, -0.45);
  box(g, new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35 }), 1.8, 0.85, 0.04, 0, 1.9, -0.45);
  for (const s of [-1, 1]) box(g, dark, 0.1, 1.1, 0.1, s * 0.92, 1.9, 1.2);     // the roll bar
  box(g, dark, 1.94, 0.1, 0.1, 0, 2.45, 1.2);
  for (const s of [-1, 1]) box(g, paint(0x5a3a2a), 0.7, 0.6, 0.6, s * 0.45, 1.65, 0.5);   // seats
  for (const s of [-1, 1]) ball(g, bright(broken ? 0x6a6a5a : 0xfff4c0), 0.14, 0.14, 0.06, s * 0.7, 1.55, -1.97);
  const wheels = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1.3, 1.3]) {
      const wheel = new THREE.Group();
      wheel.position.set(sx * 1.05, 0.5, sz);
      const tyre = piece(wheel, new THREE.CylinderGeometry(0.5, 0.5, 0.4, 12), dark, 0, 0, 0);
      tyre.rotation.z = Math.PI / 2;
      piece(wheel, new THREE.CylinderGeometry(0.22, 0.22, 0.42, 8), paint(0x9a9a9a), 0, 0, 0).rotation.z = Math.PI / 2;
      if (broken && sx < 0 && sz > 0) {
        wheel.scale.y = 0.6;              // (a flat tyre)
        wheel.position.y = 0.32;
      }
      g.add(wheel);
      wheels.push(wheel);
    }
  }
  const spare = piece(g, new THREE.CylinderGeometry(0.45, 0.45, 0.3, 12), dark, 0, 1.2, 2.15);
  spare.rotation.x = Math.PI / 2;
  if (broken) {
    g.rotation.z = 0.05;
    for (let n = 0; n < 5; n++) box(g, paint(0xa85a32), 0.5, 0.3, 0.05, -0.5 + n * 0.3, 0.9 + (n % 2) * 0.3, 2.03);
    const bonnet = box(g, body, 1.9, 0.08, 1.3, 0, 2.1, -1.4);       // propped open
    bonnet.rotation.x = -0.9;
  }
  shade(g);
  return { group: g, wheels: wheels };
}

// A bird scarer: a pole with shiny blades that spin in the wind
function makeScarer() {
  const g = new THREE.Group();
  piece(g, new THREE.CylinderGeometry(0.06, 0.09, 3.4, 6), paint(0x6a4a2a), 0, 1.7, 0);
  const blades = new THREE.Group();
  blades.position.y = 3.5;
  const shiny = new THREE.MeshPhongMaterial({ color: 0xe8eef4, emissive: 0x334455, shininess: 140, specular: 0xffffff, flatShading: true });
  for (let n = 0; n < 4; n++) {
    const blade = box(blades, shiny, 1.4, 0.04, 0.35, Math.cos(n * Math.PI / 2) * 0.75, 0, Math.sin(n * Math.PI / 2) * 0.75);
    blade.rotation.set(0.4, -n * Math.PI / 2, 0);
  }
  ball(blades, paint(0xd8442e), 0.14, 0.14, 0.14, 0, 0, 0);
  for (let n = 0; n < 4; n++) box(g, paint(0xff4a3a), 0.5, 0.04, 0.3, 0, 2.6 - n * 0.35, 0.1).rotation.y = n * 1.3;     // (red streamers)
  g.add(blades);
  shade(g);
  return { group: g, blades: blades };
}

// A pterosaur: a body, a long beak with a crest behind it, and two big flapping wings
function makeFlyer(kind) {
  const sp = SPECIES[kind || "ptero"];
  const g = new THREE.Group();
  const skin = paint(sp.a);
  const belly = paint(sp.b);
  const wingSkin = new THREE.MeshPhongMaterial({ color: new THREE.Color(sp.a).lerp(new THREE.Color(0xffffff), 0.15).getHex(), flatShading: true, side: THREE.DoubleSide });
  ball(g, skin, 0.32, 0.3, 0.85, 0, 0, 0);
  ball(g, belly, 0.26, 0.2, 0.6, 0, -0.1, 0.05);
  const head = new THREE.Group();
  head.position.set(0, 0.22, -0.95);
  ball(head, skin, 0.2, 0.2, 0.3, 0, 0, 0);
  piece(head, new THREE.ConeGeometry(0.11, 1.3, 6), paint(0xe8d8a0), 0, -0.05, -0.85).rotation.x = -Math.PI / 2;
  piece(head, new THREE.ConeGeometry(0.1, 1, 4), paint(sp.c), 0, 0.2, 0.6).rotation.x = Math.PI / 2 - 0.35;
  ball(head, bright(0xfff4a0), 0.05, 0.05, 0.05, 0.15, 0.07, -0.12);
  ball(head, bright(0xfff4a0), 0.05, 0.05, 0.05, -0.15, 0.07, -0.12);
  g.add(head);
  piece(g, new THREE.ConeGeometry(0.1, 0.6, 5), skin, 0, 0, 1).rotation.x = Math.PI / 2;
  const wings = [];
  const tips = [];
  // A flat wing shape, drawn as a list of corners (x along the wing, z from front to back)
  const flat = function (corners, s) {
    const shape = new THREE.Shape();
    corners.forEach(function (c, n) {
      if (n === 0) shape.moveTo(s * c[0], c[1]);
      else shape.lineTo(s * c[0], c[1]);
    });
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(Math.PI / 2);
    return geometry;
  };
  for (const s of [-1, 1]) {
    // Each wing swings at the shoulder, and its outer half bends at the wrist
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.22, 0.08, -0.25);
    piece(shoulder, flat([[0, -0.3], [1.9, -0.28], [1.9, 0.35], [1, 0.75], [0, 1.15]], s), wingSkin, 0, 0, 0);
    piece(shoulder, new THREE.CylinderGeometry(0.06, 0.05, 1.9, 5), skin, s * 0.95, 0.02, -0.3).rotation.z = Math.PI / 2;
    const tip = new THREE.Group();
    tip.position.set(s * 1.9, 0, 0);
    piece(tip, flat([[0, -0.28], [1.9, 0.05], [0.9, 0.2], [0, 0.35]], s), wingSkin, 0, 0, 0);
    piece(tip, new THREE.CylinderGeometry(0.05, 0.02, 1.9, 5), skin, s * 0.95, 0.02, -0.12).rotation.set(0, s * 0.17, Math.PI / 2);
    shoulder.add(tip);
    g.add(shoulder);
    wings.push(shoulder);
    tips.push(tip);
  }
  // Little legs tucked up behind
  for (const s of [-1, 1]) box(g, skin, 0.06, 0.06, 0.5, s * 0.15, -0.15, 0.75);
  g.rotation.order = "YXZ";
  shade(g);
  return { group: g, wings: wings, tips: tips, head: head };
}

// A little sign that floats over a dinosaur's head
function makeSign(text, colour) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const pen = c.getContext("2d");
  pen.font = "bold 46px sans-serif";
  pen.textAlign = "center";
  pen.lineWidth = 7;
  pen.strokeStyle = "#000";
  pen.strokeText(text, 32, 48);
  pen.fillStyle = colour;
  pen.fillText(text, 32, 48);
  return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true });
}
const SIGNS = { hunt: makeSign("!", "#ff4a3a"), look: makeSign("?", "#ffd76a"), love: makeSign("♥", "#ff7ab8"), zzz: makeSign("z", "#bfe8ff") };

// ===== 7. Your treehouse =====
// These sizes are used here (to build it) and in game.js (to stop you walking through its walls).
const DECK_R = 6.2;                                   // how far the round floor reaches from the middle of the tree
const TRUNK_R = 1.7;                                  // how fat the tree trunk is where it comes up through the floor
const HUT = { round: 3.6, square: 3.3, tall: 3.3 };   // how far the walls are from the middle
// Where things are, measured from the middle of the tree (x is east, z is south)
const SPOTS = {
  climb: { x: 0, z: 2.4 },                            // the foot of the ladder up the trunk to the lookout
  lookoutTop: { x: 0, z: 2.35 },                      // where you come out on the lookout
  scope: { x: 1.75, z: -1.6 },                        // the telescope, up on the lookout
  top: { x: DECK_R - 0.9, z: 0 },                     // the top of the way up
  foot: { x: DECK_R + 1.3, z: 0 },                    // the bottom of it
  slideTop: { x: -DECK_R + 0.9, z: 0 },
  slideFoot: { x: -16, z: 0 },
  hammock: { x: -1.87, z: -1.87 },
  bench: { x: 1.87, z: -1.87 },
  fire: { x: 4.5, z: 2.45 },
  nest: { x: -4.5, z: 2.45 },
  horn: { x: 0, z: -5.1 },
};

// Where the three hatchery nest boxes stand (measured from the middle of your tree)
function hatchSpot(n) {
  const a = ANNEX.a + Math.PI + 1.6 + n * 1.05;
  return { x: ANNEX.x + Math.cos(a) * (ANNEX.r - 0.9), z: ANNEX.z + Math.sin(a) * (ANNEX.r - 0.9) };
}
// The training yard: the circle the raptors run round, the logs they jump, and the post you use
const YARD_RUN = 3.3;
const YARD_LOGS = [YARD.gate + 1.4, YARD.gate + 2.6, YARD.gate - 1.9];
function yardPost() {
  return { x: YARD.x + Math.cos(YARD.gate + 0.42) * (YARD.r - 0.9), z: YARD.z + Math.sin(YARD.gate + 0.42) * (YARD.r - 0.9) };
}

function makeTreehouse(design, built, egg, hatch, extra) {
  extra = extra || { jobs: 0, locked: false, fossils: 0, scaffold: false };
  const g = new THREE.Group();
  const moving = { flag: null, flames: [], swing: null, lamp: null, fireLight: null, scarer: null, zzz: [] };
  g.userData = moving;
  const bark = paint(0x5a4030);
  const wood = paint(0x9a6a3a);
  const darkWood = paint(0x6a4a2a);
  const wall = paint(PAINTS[design.walls].hex);
  const top = paint(PAINTS[design.top].hex);
  const glass = new THREE.MeshPhongMaterial({ color: 0xbfe8ff, emissive: 0x2a4a5a, shininess: 100 });
  const shape = design.shape;
  const R = HUT[shape];
  const extras = design.extras || {};

  // ----- The giant tree -----
  piece(g, new THREE.CylinderGeometry(1.1, 1.9, 34, 12), bark, 0, 17, 0);
  for (let n = 0; n < 6; n++) {
    const root = piece(g, new THREE.ConeGeometry(0.8, 4.5, 6), bark, Math.cos(n * 1.05 + 0.5) * 2, 1, Math.sin(n * 1.05 + 0.5) * 2);
    root.rotation.set(Math.sin(n * 1.05 + 0.5) * 0.9, 0, -Math.cos(n * 1.05 + 0.5) * 0.9);
  }
  const leaf = [new THREE.MeshLambertMaterial({ color: 0x2f8a3a }), new THREE.MeshLambertMaterial({ color: 0x3f9a42 }), new THREE.MeshLambertMaterial({ color: 0x267a30 })];
  for (let n = 0; n < 9; n++) {
    const far = n ? 7.5 : 0;
    const blob = piece(g, new THREE.IcosahedronGeometry(1, 1), leaf[n % 3], Math.cos(n * 0.79) * far, n ? 27 + (n % 3) * 2.5 : 34, Math.sin(n * 0.79) * far);
    blob.scale.set(7.5, 5, 7.5);
    if (n) {
      const branch = piece(g, new THREE.CylinderGeometry(0.3, 0.55, 8, 6), bark, Math.cos(n * 0.79) * 3.4, 24.5, Math.sin(n * 0.79) * 3.4);
      branch.rotation.set(Math.sin(n * 0.79) * 1, 0, -Math.cos(n * 0.79) * 1);
    }
  }

  // ----- The floor, held up by beams, with a railing round it -----
  piece(g, new THREE.CylinderGeometry(DECK_R, DECK_R, 0.3, 24), wood, 0, DECK - 0.15, 0);
  piece(g, new THREE.CylinderGeometry(DECK_R + 0.08, DECK_R + 0.08, 0.16, 24), darkWood, 0, DECK - 0.32, 0);
  for (let n = 0; n < 6; n++) {
    const a = n * 1.047 + 0.52;
    const beam = piece(g, new THREE.CylinderGeometry(0.16, 0.16, 5.6, 6), darkWood, Math.cos(a) * 3, DECK - 2.4, Math.sin(a) * 3);
    beam.rotation.set(Math.sin(a) * 0.82, 0, -Math.cos(a) * 0.82);
  }
  // Is this direction a gap in the railing? (East is the way up. West is the slide, if you have one.)
  function open(a) {
    const turn = Math.atan2(Math.sin(a), Math.cos(a));
    let toBridge = a - ANNEX.a;
    toBridge = Math.atan2(Math.sin(toBridge), Math.cos(toBridge));
    const toRoom = ROOMS_UP.some(function (room) {
      const t = Math.atan2(Math.sin(a - room.a), Math.cos(a - room.a));
      return built[room.id] && Math.abs(t) < 0.22;
    });
    return Math.abs(turn) < 0.2 || (extras.slide && Math.abs(Math.abs(turn) - Math.PI) < 0.2) || (built.bridge && Math.abs(toBridge) < 0.22) || toRoom;
  }
  const bunting = [0xd8442e, 0xffd23a, 0x4a9ad8, 0x4aa84a, 0x8a5ac8];
  for (let n = 0; n < 24; n++) {
    const a = n * Math.PI / 12 + Math.PI / 24;
    if (open(a)) continue;
    box(g, darkWood, 0.14, 1.05, 0.14, Math.cos(a) * (DECK_R - 0.15), DECK + 0.52, Math.sin(a) * (DECK_R - 0.15));
    const next = a + Math.PI / 12;
    if (open(next)) continue;
    const mid = a + Math.PI / 24;
    box(g, wood, 1.62, 0.1, 0.1, Math.cos(mid) * (DECK_R - 0.17), DECK + 1.02, Math.sin(mid) * (DECK_R - 0.17)).rotation.y = Math.PI / 2 - mid;
    if (extras.bunting) {
      for (const side of [-0.25, 0.25]) {
        const pennant = piece(g, new THREE.ConeGeometry(0.2, 0.42, 3), paint(bunting[(n * 2 + (side > 0 ? 1 : 0)) % 5]), Math.cos(mid + side * 0.26) * (DECK_R - 0.1), DECK + 0.76, Math.sin(mid + side * 0.26) * (DECK_R - 0.1));
        pennant.rotation.set(Math.PI, Math.PI / 2 - mid, 0);
        pennant.scale.z = 0.2;
      }
    }
  }

  // ----- The walls -----
  const high = 2.6;
  const panes = [];          // where the windows are: { x, z, turn }
  if (shape === "square") {
    box(g, wall, R * 2, high, 0.16, 0, DECK + high / 2, -R);
    for (const s of [-1, 1]) {
      box(g, wall, 0.16, high, R * 2, s * R, DECK + high / 2, 0);
      box(g, wall, R - 0.8, high, 0.16, s * (R + 0.8) / 2, DECK + high / 2, R);
      box(g, darkWood, 0.2, high + 0.1, 0.2, s * R, DECK + high / 2, R);
      box(g, darkWood, 0.2, high + 0.1, 0.2, s * R, DECK + high / 2, -R);
      panes.push({ x: s * R, z: 0.4, turn: Math.PI / 2 });
    }
    box(g, wall, 1.6, 0.5, 0.16, 0, DECK + high - 0.25, R);
    panes.push({ x: 0, z: -R, turn: 0 });
  } else {
    // A round wall is made of 14 flat planks. The one that faces south is left out: that is the doorway.
    for (let n = 1; n < 14; n++) {
      const a = Math.PI / 2 + n * Math.PI / 7;
      box(g, n % 2 ? wall : paint(new THREE.Color(PAINTS[design.walls].hex).multiplyScalar(0.9).getHex()), 2 * R * Math.tan(Math.PI / 14) + 0.04, high, 0.16, Math.cos(a) * R, DECK + high / 2, Math.sin(a) * R).rotation.y = Math.PI / 2 - a;
      if (n === 4 || n === 7 || n === 10) panes.push({ x: Math.cos(a) * R, z: Math.sin(a) * R, turn: Math.PI / 2 - a });
    }
    box(g, wall, 1.7, 0.5, 0.16, 0, DECK + high - 0.25, R - 0.05);
  }
  // The door frame, and the name of your treehouse on a sign above it
  for (const s of [-1, 1]) box(g, darkWood, 0.16, high - 0.45, 0.22, s * 0.86, DECK + (high - 0.45) / 2, R - 0.03);
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const pen = c.getContext("2d");
  pen.fillStyle = "#4a3018";
  pen.fillRect(0, 0, 512, 96);
  pen.fillStyle = "#ffe9a0";
  pen.font = "bold 46px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText(design.name || "My Treehouse", 256, 64, 490);
  piece(g, new THREE.PlaneGeometry(2.7, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }), 0, DECK + high - 0.22, R + 0.1);
  // Windows, with flower boxes under them if you chose those
  const blooms = [0xff5a8a, 0xffd23a, 0xffffff, 0xc87aff];
  for (const pane of panes) {
    const win = new THREE.Group();
    win.position.set(pane.x, DECK + 1.55, pane.z);
    win.rotation.y = pane.turn;
    box(win, glass, 0.9, 0.8, 0.22, 0, 0, 0);
    box(win, darkWood, 1.06, 0.1, 0.26, 0, 0.45, 0);
    box(win, darkWood, 1.06, 0.1, 0.26, 0, -0.45, 0);
    box(win, darkWood, 0.08, 0.8, 0.26, 0, 0, 0);
    if (extras.flowers) {
      for (const side of [-1, 1]) {
        box(win, darkWood, 1, 0.22, 0.3, 0, -0.62, side * 0.26);
        for (let n = 0; n < 4; n++) ball(win, paint(blooms[n]), 0.13, 0.13, 0.13, -0.36 + n * 0.24, -0.44, side * 0.26);
      }
    }
    g.add(win);
  }
  // A tall tower has a second room on top of the first
  let roofY = DECK + high;
  let roofR = shape === "square" ? R * 1.42 : R;
  if (shape === "tall") {
    piece(g, new THREE.CylinderGeometry(R + 0.5, R + 0.5, 0.2, 14), wood, 0, roofY + 0.1, 0);
    const upper = piece(g, new THREE.CylinderGeometry(2.7, 2.7, 2.2, 14, 1, true), new THREE.MeshPhongMaterial({ color: PAINTS[design.walls].hex, flatShading: true, side: THREE.DoubleSide }), 0, roofY + 1.3, 0);
    upper.castShadow = true;
    for (let n = 0; n < 4; n++) box(g, glass, 0.8, 0.8, 0.2, Math.cos(n * 1.57 + 0.78) * 2.66, roofY + 1.4, Math.sin(n * 1.57 + 0.78) * 2.66).rotation.y = Math.PI / 2 - (n * 1.57 + 0.78);
    roofY += 2.4;
    roofR = 2.7;
  }

  // ----- The roof -----
  const sides = shape === "square" ? 4 : 14;
  const turn = shape === "square" ? Math.PI / 4 : 0;
  let tip = roofY + 2.6;
  if (design.roof === "cone") {
    piece(g, new THREE.ConeGeometry(roofR + 0.9, 3, sides), top, 0, roofY + 1.5, 0).rotation.y = turn;
  } else if (design.roof === "thatch") {
    const under = paint(new THREE.Color(PAINTS[design.top].hex).multiplyScalar(0.78).getHex());
    piece(g, new THREE.ConeGeometry(roofR + 1.3, 1.7, sides), under, 0, roofY + 0.85, 0).rotation.y = turn;
    piece(g, new THREE.ConeGeometry(roofR + 0.5, 2.2, sides), top, 0, roofY + 1.8, 0).rotation.y = turn;
    piece(g, new THREE.ConeGeometry(roofR * 0.45, 1.6, sides), under, 0, roofY + 2.5, 0).rotation.y = turn;
  } else {
    piece(g, new THREE.CylinderGeometry(roofR + 0.7, roofR + 0.7, 0.3, sides), top, 0, roofY + 0.15, 0).rotation.y = turn;
    for (let n = 0; n < 14; n++) {
      const a = n * Math.PI / 7;
      const far = shape === "square" ? (R + 0.3) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) : roofR + 0.5;
      box(g, darkWood, 0.12, 0.9, 0.12, Math.cos(a) * far, roofY + 0.75, Math.sin(a) * far);
    }
    tip = roofY + 0.3;
  }

  // ----- The way up, on the east side -----
  const rope = paint(0xd8c890);
  if (design.way === "stairs") {
    const post = SPOTS.foot.x + 0.75;
    piece(g, new THREE.CylinderGeometry(0.22, 0.26, DECK + 1.2, 8), darkWood, post, (DECK + 1.2) / 2, 0);
    for (let n = 0; n < 20; n++) {
      const a = Math.PI + (n - 19) * 0.5;
      box(g, wood, 1.6, 0.12, 0.55, post + Math.cos(a) * 0.85, (n + 1) * DECK / 20 - 0.06, Math.sin(a) * 0.85).rotation.y = -a;
    }
  } else {
    const thin = design.way === "rope";
    for (let y = 0.3; y < DECK + 1; y += 0.42) {
      const x = SPOTS.foot.x - 0.2 - 1 * (y / DECK);
      if (y < DECK) box(g, wood, 0.1, thin ? 0.09 : 0.07, 0.95, x, y, 0).rotation.x = thin ? Math.sin(y * 9) * 0.08 : 0;
      for (const s of [-1, 1]) box(g, thin ? rope : darkWood, thin ? 0.06 : 0.1, 0.5, thin ? 0.06 : 0.1, x, y, s * 0.46).rotation.z = 0.125;
    }
  }

  // ----- Inside: your hammock and your workbench -----
  const bed = new THREE.Group();
  bed.position.set(SPOTS.hammock.x, DECK, SPOTS.hammock.z);
  bed.rotation.y = Math.PI / 4;
  box(bed, top, 2.1, 0.08, 0.85, 0, 0.62, 0);
  box(bed, paint(0xf4ecd8), 0.5, 0.14, 0.6, -0.7, 0.72, 0);
  for (const s of [-1, 1]) piece(bed, new THREE.CylinderGeometry(0.03, 0.03, 1.5, 4), rope, s * 1.25, 1.1, 0).rotation.z = s * 0.5;
  g.add(bed);
  const bench = new THREE.Group();
  bench.position.set(SPOTS.bench.x, DECK, SPOTS.bench.z);
  bench.rotation.y = -Math.PI / 4;
  box(bench, wood, 1.5, 0.1, 0.7, 0, 0.85, 0);
  box(bench, darkWood, 1.3, 0.8, 0.5, 0, 0.4, 0);
  ball(bench, paint(0x9a9a9e), 0.16, 0.12, 0.16, -0.4, 0.98, 0);
  box(bench, paint(0x8a6238), 0.7, 0.06, 0.06, 0.25, 0.94, 0.1).rotation.y = 0.4;
  g.add(bench);

  // ----- The extras you chose -----
  if (extras.flag) {
    // A tall flagpole at the edge of the floor, on the north-east side
    const fx = Math.cos(-0.9) * (DECK_R - 0.2);
    const fz = Math.sin(-0.9) * (DECK_R - 0.2);
    piece(g, new THREE.CylinderGeometry(0.06, 0.08, 7, 6), darkWood, fx, DECK + 3.5, fz);
    moving.flag = new THREE.Group();
    moving.flag.position.set(fx, DECK + 6.4, fz);
    box(moving.flag, paint(PAINTS[(design.top + 3) % PAINTS.length].hex), 1.9, 1.1, 0.05, 0.98, 0, 0);
    g.add(moving.flag);
  }
  if (extras.lanterns) {
    for (let n = 0; n < 4; n++) {
      const a = n * Math.PI / 2 + Math.PI / 4;
      box(g, darkWood, 0.1, 2.1, 0.1, Math.cos(a) * (DECK_R - 0.2), DECK + 1.05, Math.sin(a) * (DECK_R - 0.2));
      ball(g, bright(0xffe9a0), 0.2, 0.26, 0.2, Math.cos(a) * (DECK_R - 0.2), DECK + 2.25, Math.sin(a) * (DECK_R - 0.2));
    }
    moving.lamp = new THREE.PointLight(0xffd890, 0, 26);
    moving.lamp.position.set(0, DECK + 2.4, R + 1.6);
    g.add(moving.lamp);
  }
  if (extras.slide) {
    const dx = -SPOTS.slideFoot.x - DECK_R;
    const long = Math.hypot(dx, DECK - 0.3);
    const slope = Math.atan2(DECK - 0.3, dx);
    const chute = new THREE.Group();
    chute.position.set(-DECK_R - dx / 2, DECK / 2 + 0.15, 0);
    chute.rotation.z = slope;
    box(chute, paint(0xffd23a), long, 0.12, 1.2, 0, 0, 0);
    for (const s of [-1, 1]) box(chute, paint(0xd8442e), long, 0.4, 0.1, 0, 0.2, s * 0.62);
    g.add(chute);
    box(g, darkWood, 0.2, DECK / 2, 0.2, -DECK_R - dx / 2, DECK / 4, 0.5);
    box(g, darkWood, 0.2, DECK / 2, 0.2, -DECK_R - dx / 2, DECK / 4, -0.5);
  }
  if (extras.swing) {
    moving.swing = new THREE.Group();
    moving.swing.position.set(-3.9, DECK - 0.3, 4.3);
    for (const s of [-1, 1]) piece(moving.swing, new THREE.CylinderGeometry(0.03, 0.03, DECK - 1.3, 4), rope, s * 0.4, -(DECK - 1.3) / 2, 0);
    box(moving.swing, wood, 1, 0.08, 0.4, 0, -(DECK - 1.3), 0);
    g.add(moving.swing);
  }

  // ----- The parts you have built since -----
  if (built.fire) {
    const fire = new THREE.Group();
    fire.position.set(SPOTS.fire.x, DECK, SPOTS.fire.z);
    piece(fire, new THREE.CylinderGeometry(0.75, 0.8, 0.1, 10), paint(0x6a6a70), 0, 0.05, 0);
    for (let n = 0; n < 7; n++) ball(fire, paint(0x8a8a90), 0.2, 0.16, 0.2, Math.cos(n * 0.9) * 0.6, 0.18, Math.sin(n * 0.9) * 0.6);
    for (let n = 0; n < 3; n++) moving.flames.push(piece(fire, new THREE.ConeGeometry(0.22 - n * 0.04, 0.8 - n * 0.15, 6), bright([0xff7a1a, 0xffb02a, 0xffe14a][n]), Math.cos(n * 2.1) * 0.12, 0.5, Math.sin(n * 2.1) * 0.12));
    moving.fireLight = new THREE.PointLight(0xff9a3a, 0, 18);
    moving.fireLight.position.y = 1;
    fire.add(moving.fireLight);
    g.add(fire);
  }
  if (built.lookout) {
    // A round platform high up the trunk, with a railing and a telescope.
    // A ladder runs up the trunk from inside your hut, through the roof, to the lookout.
    const up = DECK + LOOK_UP;
    piece(g, new THREE.CylinderGeometry(LOOK_R, 2.3, 0.3, 16), wood, 0, up - 0.15, 0);
    for (let n = 0; n < 16; n++) {
      const a = n * Math.PI / 8;
      if (Math.abs(a - Math.PI / 2) < 0.2) continue;     // (the gap where the ladder comes up)
      box(g, darkWood, 0.1, 1.05, 0.1, Math.cos(a) * (LOOK_R - 0.12), up + 0.52, Math.sin(a) * (LOOK_R - 0.12));
    }
    piece(g, new THREE.TorusGeometry(LOOK_R - 0.12, 0.06, 5, 24), wood, 0, up + 1.05, 0).rotation.x = Math.PI / 2;
    // The very top of the trunk is too thin, so a mast carries the lookout above the leaves
    piece(g, new THREE.CylinderGeometry(0.45, 0.6, up - 33, 8), bark, 0, 33 + (up - 33) / 2, 0);
    for (let y = DECK + 0.35; y < up; y += 0.42) {
      const z = (y < 34 ? 1.9 - 0.8 * y / 34 : 0.5) + 0.13;        // (the ladder hugs the trunk as it gets thinner)
      box(g, wood, 0.75, 0.07, 0.1, 0, y, z);
      for (const s of [-1, 1]) box(g, darkWood, 0.07, 0.44, 0.07, s * 0.38, y + 0.21, z - 0.04);
    }
    const far = Math.hypot(SPOTS.scope.x, SPOTS.scope.z);
    const sx = SPOTS.scope.x / far * (LOOK_R - 0.35);
    const sz = SPOTS.scope.z / far * (LOOK_R - 0.35);
    box(g, darkWood, 0.12, 1.1, 0.12, sx, up + 0.55, sz);
    const scope = piece(g, new THREE.CylinderGeometry(0.09, 0.14, 1.1, 8), paint(0xd8b03a), sx, up + 1.2, sz);
    scope.rotation.order = "YXZ";
    scope.rotation.set(Math.PI / 2 - 0.15, Math.atan2(sx, sz), 0);
    // A little flag of its own
    piece(g, new THREE.CylinderGeometry(0.04, 0.05, 2.4, 5), darkWood, -LOOK_R + 0.2, up + 1.2, 0);
    box(g, paint(0xd8442e), 0.05, 0.6, 0.9, -LOOK_R + 0.2, up + 2.1, 0.45);
  }
  if (built.bridge) {
    // The next tree, with a little round deck, joined to yours by a rope bridge
    const ax = ANNEX.x, az = ANNEX.z;
    piece(g, new THREE.CylinderGeometry(0.6, 1, DECK + 9, 9), bark, ax, (DECK + 9) / 2, az);
    for (let n = 0; n < 4; n++) {
      const blob = piece(g, new THREE.IcosahedronGeometry(1, 1), leaf[n % 3], ax + Math.cos(n * 1.6) * 2.5, DECK + 9 + (n % 2) * 1.5, az + Math.sin(n * 1.6) * 2.5);
      blob.scale.set(4, 3, 4);
    }
    piece(g, new THREE.CylinderGeometry(ANNEX.r, ANNEX.r, 0.3, 18), wood, ax, DECK - 0.15, az);
    for (let n = 0; n < 4; n++) {
      const a = n * Math.PI / 2 + 0.4;
      const beam = piece(g, new THREE.CylinderGeometry(0.12, 0.12, 3.6, 6), darkWood, ax + Math.cos(a) * 1.6, DECK - 1.5, az + Math.sin(a) * 1.6);
      beam.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8);
    }
    const back = ANNEX.a + Math.PI;      // the way back to your tree
    for (let n = 0; n < 16; n++) {
      const a = n * Math.PI / 8;
      let turn = a - back;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      if (Math.abs(turn) < 0.3) continue;
      box(g, darkWood, 0.1, 1, 0.1, ax + Math.cos(a) * (ANNEX.r - 0.12), DECK + 0.5, az + Math.sin(a) * (ANNEX.r - 0.12));
    }
    // The bridge: planks hanging between two ropes, sagging a little in the middle
    const ux = Math.cos(ANNEX.a), uz = Math.sin(ANNEX.a);
    const start = DECK_R - 0.3, end = ANNEX.far - ANNEX.r + 0.3;
    for (let t = start; t <= end; t += 0.42) {
      const sag = Math.sin((t - start) / (end - start) * Math.PI) * 0.35;
      const plank = box(g, wood, 1.15, 0.07, 0.3, ux * t, DECK - 0.04 - sag, uz * t);
      plank.rotation.y = -ANNEX.a + Math.PI / 2;
    }
    for (const s of [-1, 1]) {
      for (let t = start; t <= end; t += 1.2) {
        const sag = Math.sin((t - start) / (end - start) * Math.PI) * 0.35;
        piece(g, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 4), rope, ux * t - uz * s * 0.6, DECK + 0.45 - sag, uz * t + ux * s * 0.6);
      }
      const railLong = end - start;
      const rail = piece(g, new THREE.CylinderGeometry(0.035, 0.035, railLong, 4), rope, ux * (start + end) / 2 - uz * s * 0.6, DECK + 0.85, uz * (start + end) / 2 + ux * s * 0.6);
      rail.rotation.order = "YXZ";
      rail.rotation.set(Math.PI / 2, Math.atan2(ux, uz), 0);
    }
    // Three nest boxes on the hatchery deck
    for (let n = 0; n < 3; n++) {
      const spot = hatchSpot(n);
      const nest = new THREE.Group();
      nest.position.set(spot.x, DECK, spot.z);
      box(nest, wood, 1, 0.45, 1, 0, 0.22, 0);
      piece(nest, new THREE.CylinderGeometry(0.42, 0.42, 0.1, 10), paint(0xe8d070), 0, 0.47, 0);
      if (hatch > n) ball(nest, paint(0xf4ecd0), 0.22, 0.3, 0.22, 0, 0.74, 0);
      g.add(nest);
    }
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const pen = c.getContext("2d");
    pen.fillStyle = "#4a3018";
    pen.fillRect(0, 0, 256, 64);
    pen.fillStyle = "#ffe9a0";
    pen.font = "bold 34px Georgia, serif";
    pen.textAlign = "center";
    pen.fillText("HATCHERY", 128, 45);
    const board = piece(g, new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), ax + Math.cos(back) * 0.95, DECK + 1.6, az + Math.sin(back) * 0.95);
    board.rotation.y = Math.atan2(Math.cos(back), Math.sin(back));
  }
  // ----- Rooms in the trees round yours -----
  for (const room of ROOMS_UP) {
    if (!built[room.id]) continue;
    const rx = room.x, rz = room.z;
    const door = room.a + Math.PI;               // the doorway faces back towards your tree
    const RR = roomR(room), RH = roomHut(room);
    const isDome = room.id === "dome";
    piece(g, new THREE.CylinderGeometry(isDome ? 1.1 : 0.6, isDome ? 1.6 : 1, isDome ? DECK : DECK + 10, 9), bark, rx, (isDome ? DECK : DECK + 10) / 2, rz);
    if (!isDome) {
      for (let n = 0; n < 4; n++) {
        const blob = piece(g, new THREE.IcosahedronGeometry(1, 1), leaf[n % 3], rx + Math.cos(n * 1.6) * 2.4, DECK + 10 + (n % 2) * 1.5, rz + Math.sin(n * 1.6) * 2.4);
        blob.scale.set(4, 3, 4);
      }
    }
    piece(g, new THREE.CylinderGeometry(RR, RR, 0.3, isDome ? 32 : 18), isDome ? paint(0x5a626a) : wood, rx, DECK - 0.15, rz);
    for (let n = 0; n < (isDome ? 8 : 4); n++) {
      const a = n * Math.PI * 2 / (isDome ? 8 : 4) + 0.4, spread = isDome ? 3.6 : 1.6;
      const beam = piece(g, new THREE.CylinderGeometry(0.12, 0.12, isDome ? 6 : 3.6, 6), isDome ? paint(0x6a7078) : darkWood, rx + Math.cos(a) * spread, DECK - (isDome ? 2.6 : 1.5), rz + Math.sin(a) * spread);
      beam.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8);
    }
    for (let n = 0; n < (isDome ? 36 : 18); n++) {
      const a = n * Math.PI * 2 / (isDome ? 36 : 18);
      if (Math.abs(Math.atan2(Math.sin(a - door), Math.cos(a - door))) < 0.3 * (isDome ? 0.55 : 1)) continue;
      box(g, isDome ? paint(0x8a929a) : darkWood, 0.1, 1, 0.1, rx + Math.cos(a) * (RR - 0.12), DECK + 0.5, rz + Math.sin(a) * (RR - 0.12));
    }
    if (isDome) {
      // ===== The Metal Dome =====
      const steel = new THREE.MeshPhongMaterial({ color: 0xc8d0d8, shininess: 160, specular: 0xffffff, side: THREE.DoubleSide });
      const seam = paint(0x7a828a);
      const glow = new THREE.MeshBasicMaterial({ color: 0x4af0ff });
      const gapW = 0.42, phiDoor = Math.PI - door;           // (a gap in the dome for the doorway, facing your tree)
      piece(g, new THREE.SphereGeometry(RH, 40, 16, phiDoor + gapW / 2, Math.PI * 2 - gapW, 0.4, Math.PI / 2 - 0.4), steel, rx, DECK, rz);
      // A glass skylight in the very top
      piece(g, new THREE.SphereGeometry(RH, 32, 6, 0, Math.PI * 2, 0, 0.4), new THREE.MeshPhongMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0.4, shininess: 150, side: THREE.DoubleSide, depthWrite: false }), rx, DECK, rz);
      // Panel seams running up the dome, and two glowing light bands round it
      for (let n = 0; n < 16; n++) {
        const a = n * Math.PI / 8;
        if (Math.abs(Math.atan2(Math.sin(a - door), Math.cos(a - door))) < gapW) continue;
        const arc = piece(g, new THREE.TorusGeometry(RH + 0.02, 0.045, 4, 16, Math.PI / 2), seam, rx, DECK, rz);
        arc.rotation.y = -a;
      }
      for (const t of [0.6, 0.85]) {
        const band = piece(g, new THREE.TorusGeometry(RH * Math.sin(t) + 0.04, 0.07, 6, 48), glow, rx, DECK + RH * Math.cos(t), rz);
        band.rotation.x = Math.PI / 2;
      }
      // Round glowing portholes all the way round
      for (let n = 0; n < 12; n++) {
        const a = door + 0.55 + n * (Math.PI * 2 - 1.1) / 11;
        const port = piece(g, new THREE.CircleGeometry(0.42, 16), new THREE.MeshBasicMaterial({ color: 0x8ae8ff, side: THREE.DoubleSide }), rx + Math.cos(a) * (RH + 0.03), DECK + 1.9, rz + Math.sin(a) * (RH + 0.03));
        port.rotation.y = Math.PI / 2 - a;
        const rim = piece(g, new THREE.TorusGeometry(0.45, 0.06, 4, 16), seam, rx + Math.cos(a) * (RH + 0.05), DECK + 1.9, rz + Math.sin(a) * (RH + 0.05));
        rim.rotation.y = Math.PI / 2 - a;
      }
      // The doorway: a frame with a glowing strip, and a sign
      for (const s2 of [-1, 1]) {
        const a = door + s2 * gapW / 2;
        post(g, seam, 0.18, 0.18, 3.2, rx + Math.cos(a) * RH, DECK + 1.6, rz + Math.sin(a) * RH);
        post(g, glow, 0.05, 0.05, 3, rx + Math.cos(a) * (RH + 0.12), DECK + 1.5, rz + Math.sin(a) * (RH + 0.12));
      }
      // On top: a spinning radar dish and a blinking beacon
      const radar = new THREE.Group();
      radar.position.set(rx + 1.6, DECK + RH * 0.93, rz);
      piece(radar, new THREE.CylinderGeometry(0.12, 0.2, 1, 8), seam, 0, 0.5, 0);
      const dish = piece(radar, new THREE.SphereGeometry(0.9, 16, 6, 0, Math.PI * 2, 0, 0.9), new THREE.MeshPhongMaterial({ color: 0xe8ecf0, shininess: 100, side: THREE.DoubleSide }), 0, 1.6, 0.3);
      dish.rotation.x = -1.2;
      piece(radar, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 4), seam, 0, 1.5, -0.1).rotation.x = 1.2;
      g.add(radar);
      g.userData.radar = radar;
      post(g, seam, 0.05, 0.05, 2.4, rx - 1.4, DECK + RH * 0.95 + 1, rz);
      const beacon = ball(g, bright(0xff3a3a), 0.16, 0.16, 0.16, rx - 1.4, DECK + RH * 0.95 + 2.3, rz);
      g.userData.beacon = beacon;
      // ----- Inside -----
      // A glowing ring of light in the floor
      const floorRing = piece(g, new THREE.TorusGeometry(3.4, 0.06, 4, 48), glow, rx, DECK + 0.03, rz);
      floorRing.rotation.x = Math.PI / 2;
      // The hologram table, with a hologram T. rex turning slowly above it
      piece(g, new THREE.CylinderGeometry(1.1, 1.3, 1, 24), paint(0x3a424a), rx, DECK + 0.5, rz);
      piece(g, new THREE.CylinderGeometry(1.0, 1.0, 0.04, 24), glow, rx, DECK + 1.02, rz);
      const holo = new THREE.Group();
      holo.position.set(rx, DECK + 1.1, rz);
      const holoDino = makeDino("rex");
      const holoLook = new THREE.MeshBasicMaterial({ color: 0x4af0ff, transparent: true, opacity: 0.55, wireframe: true });
      holoDino.group.traverse(function (p) { if (p.isMesh) { p.material = holoLook; p.castShadow = false; } });
      holoDino.group.scale.setScalar(0.11);
      holo.add(holoDino.group);
      g.add(holo);
      g.userData.holo = holo;
      // Control consoles round the wall, each with a glowing screen
      const screens = ["#4aff8a", "#4ac8ff", "#ffd23a", "#ff6a8a", "#4aff8a", "#b88aff"];
      for (let n = 0; n < 6; n++) {
        const a = door + 0.9 + n * (Math.PI * 2 - 1.8) / 5;
        if (Math.abs(Math.atan2(Math.sin(a - door - Math.PI), Math.cos(a - door - Math.PI))) < 0.35) continue;      // (room for the teleporter)
        const cx = rx + Math.cos(a) * (RH - 0.8), cz = rz + Math.sin(a) * (RH - 0.8);
        const desk = box(g, paint(0x4a525a), 1.6, 1.1, 0.8, cx, DECK + 0.55, cz);
        desk.rotation.y = Math.PI / 2 - a;
        const c = document.createElement("canvas");
        c.width = 64; c.height = 40;
        const pen = c.getContext("2d");
        pen.fillStyle = "#08141a"; pen.fillRect(0, 0, 64, 40);
        pen.strokeStyle = screens[n]; pen.lineWidth = 2;
        pen.beginPath(); for (let k = 0; k < 64; k += 4) pen.lineTo(k, 20 + Math.sin(k * 0.3 + n) * 10); pen.stroke();
        const scr = piece(g, new THREE.PlaneGeometry(1.3, 0.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), rx + Math.cos(a) * (RH - 1.25), DECK + 1.6, rz + Math.sin(a) * (RH - 1.25));
        scr.rotation.y = Math.PI / 2 - a;
        scr.rotation.x = 0;
      }
      // The teleporter pad (at the back, opposite the door), and its partner on the ground below
      const pad = roomSpot(room, 0, RH - 2);
      piece(g, new THREE.CylinderGeometry(1, 1.1, 0.15, 24), paint(0x5a626a), pad.x, DECK + 0.08, pad.z);
      piece(g, new THREE.CylinderGeometry(0.85, 0.85, 0.02, 24), glow, pad.x, DECK + 0.17, pad.z);
      const ground = domeGroundPad();
      piece(g, new THREE.CylinderGeometry(1, 1.1, 0.25, 24), paint(0x5a626a), ground.x - HOME.x, 0.12, ground.z - HOME.z);
      piece(g, new THREE.CylinderGeometry(0.85, 0.85, 0.02, 24), glow, ground.x - HOME.x, 0.26, ground.z - HOME.z);
      for (const s2 of [-1, 1]) post(g, seam, 0.08, 0.08, 2.4, ground.x - HOME.x + s2 * 1.1, 1.2, ground.z - HOME.z);
    } else {
    // The hut: twelve planks in a ring, with one left out for the doorway, and a pointed roof
    const hutWall = paint(room.wall);
    for (let n = 1; n < 12; n++) {
      const a = door + n * Math.PI / 6;
      box(g, n % 2 ? hutWall : paint(new THREE.Color(room.wall).multiplyScalar(0.9).getHex()), 2 * ROOM_HUT * Math.tan(Math.PI / 12) + 0.04, 2.3, 0.14, rx + Math.cos(a) * ROOM_HUT, DECK + 1.15, rz + Math.sin(a) * ROOM_HUT).rotation.y = Math.PI / 2 - a;
    }
    box(g, hutWall, 1.4, 0.4, 0.14, rx + Math.cos(door) * ROOM_HUT, DECK + 2.1, rz + Math.sin(door) * ROOM_HUT).rotation.y = Math.PI / 2 - door;
    piece(g, new THREE.ConeGeometry(ROOM_HUT + 0.7, 2, 12), top, rx, DECK + 3.3, rz);
    }
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const pen = c.getContext("2d");
    pen.fillStyle = "#4a3018";
    pen.fillRect(0, 0, 256, 64);
    pen.fillStyle = "#ffe9a0";
    pen.font = "bold 32px Georgia, serif";
    pen.textAlign = "center";
    pen.fillText(room.name.toUpperCase(), 128, 44, 240);
    const sign = piece(g, new THREE.PlaneGeometry(isDome ? 2.4 : 1.5, isDome ? 0.6 : 0.38), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), rx + Math.cos(door) * (RH + 0.15), DECK + (isDome ? 3.5 : 2.1), rz + Math.sin(door) * (RH + 0.15));
    sign.rotation.y = Math.atan2(Math.cos(door), Math.sin(door));
    // The rope bridge
    const ux = Math.cos(room.a), uz = Math.sin(room.a);
    const start = DECK_R - 0.3, end = roomFar(room) - RR + 0.3;
    for (let t = start; t <= end; t += 0.42) {
      const sag = Math.sin((t - start) / (end - start) * Math.PI) * 0.35;
      box(g, wood, 1.15, 0.07, 0.3, ux * t, DECK - 0.04 - sag, uz * t).rotation.y = Math.atan2(ux, uz);
    }
    for (const s of [-1, 1]) {
      for (let t = start; t <= end; t += 1.2) {
        const sag = Math.sin((t - start) / (end - start) * Math.PI) * 0.35;
        piece(g, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 4), rope, ux * t - uz * s * 0.6, DECK + 0.45 - sag, uz * t + ux * s * 0.6);
      }
      const rail = piece(g, new THREE.CylinderGeometry(0.035, 0.035, end - start, 4), rope, ux * (start + end) / 2 - uz * s * 0.6, DECK + 0.85, uz * (start + end) / 2 + ux * s * 0.6);
      rail.rotation.order = "YXZ";
      rail.rotation.set(Math.PI / 2, Math.atan2(ux, uz), 0);
    }
    // What is inside
    const at = function (turn, far) { return roomSpot(room, turn, far); };
    const facing = function (turn) { return Math.atan2(-Math.cos(room.a + Math.PI + turn), -Math.sin(room.a + Math.PI + turn)); };
    if (room.id === "kitchen") {
      const o = at(Math.PI, 1.85);
      const oven = box(g, paint(0x8a8a90), 1.1, 1, 0.8, o.x, DECK + 0.5, o.z);
      oven.rotation.y = facing(Math.PI);
      const glow = box(g, bright(0xff8a2a), 0.6, 0.35, 0.82, o.x, DECK + 0.45, o.z);
      glow.rotation.y = facing(Math.PI);
      piece(g, new THREE.CylinderGeometry(0.15, 0.15, 3, 6), paint(0x6a6a70), o.x, DECK + 2.4, o.z);
      const t = at(Math.PI / 2, 1.6);
      piece(g, new THREE.CylinderGeometry(0.5, 0.5, 0.06, 10), wood, t.x, DECK + 0.8, t.z);
      piece(g, new THREE.CylinderGeometry(0.06, 0.15, 0.78, 6), darkWood, t.x, DECK + 0.39, t.z);
      for (let n = 0; n < 3; n++) piece(g, new THREE.CylinderGeometry(0.1, 0.1, 0.22, 8), paint([0xd8442e, 0xffd23a, 0x8a5ac8][n]), t.x + Math.cos(n * 2.1) * 0.25, DECK + 0.94, t.z + Math.sin(n * 2.1) * 0.25);
    } else if (room.id === "store") {
      const o = at(Math.PI, 1.8);
      const chest = new THREE.Group();
      chest.position.set(o.x, DECK, o.z);
      chest.rotation.y = facing(Math.PI);
      box(chest, paint(0x8a5a2e), 1.2, 0.7, 0.7, 0, 0.35, 0);
      box(chest, paint(0xd8a83a), 1.24, 0.08, 0.74, 0, 0.6, 0);
      box(chest, paint(0xd8a83a), 0.16, 0.2, 0.06, 0, 0.45, 0.36);
      g.add(chest);
      const s = at(Math.PI / 2, 1.85);
      const shelf = box(g, darkWood, 1.3, 1.8, 0.4, s.x, DECK + 0.9, s.z);
      shelf.rotation.y = facing(Math.PI / 2);
      for (let n = 0; n < 4; n++) box(g, paint([0xc8a870, 0x9a7a52, 0xb89a6a, 0x8a6a42][n]), 0.4, 0.35, 0.35, s.x + (n % 2 - 0.5) * 0.3, DECK + 0.6 + Math.floor(n / 2) * 0.7, s.z);
      const k = at(-Math.PI / 2, 1.7);
      for (let n = 0; n < 3; n++) ball(g, paint(0xd8c890), 0.3, 0.4, 0.3, k.x + (n - 1) * 0.4, DECK + 0.4, k.z);
    } else if (room.id === "den") {
      for (const turn of [Math.PI / 2, -Math.PI / 2, Math.PI * 0.72, -Math.PI * 0.72]) {
        const b = at(turn, 1.7);
        piece(g, new THREE.CylinderGeometry(0.55, 0.6, 0.25, 12), paint([0x4a8ad8, 0xff8ab8, 0x4aa84a, 0xffd23a][Math.round(turn * 3) & 3]), b.x, DECK + 0.13, b.z);
        piece(g, new THREE.TorusGeometry(0.5, 0.12, 6, 14), paint(0xf4ecd8), b.x, DECK + 0.28, b.z).rotation.x = Math.PI / 2;
      }
      const o = at(Math.PI, 1.95);
      box(g, darkWood, 0.1, 1.1, 0.1, o.x, DECK + 0.55, o.z);
      const board = box(g, paint(0xf4ecd8), 1.1, 0.7, 0.06, o.x, DECK + 1.3, o.z);
      board.rotation.y = facing(Math.PI);
    } else if (room.id === "museum") {
      // Stands round the room, with a fossil on each one you have dug up
      const bone = paint(0xe8dcc0);
      for (let n = 0; n < 10; n++) {
        const turn = Math.PI * 0.45 + n * 0.123 * Math.PI;
        const p = at(turn, 1.75);
        box(g, paint(0x8a7a6a), 0.45, 0.7, 0.45, p.x, DECK + 0.35, p.z);
        if (n < extra.fossils) {
          if (n % 3 === 0) ball(g, bone, 0.2, 0.16, 0.26, p.x, DECK + 0.86, p.z);
          else if (n % 3 === 1) piece(g, new THREE.ConeGeometry(0.08, 0.4, 5), bone, p.x, DECK + 0.9, p.z).rotation.z = 0.5;
          else piece(g, new THREE.CylinderGeometry(0.05, 0.07, 0.5, 5), bone, p.x, DECK + 0.8, p.z).rotation.x = 1.2;
        }
      }
    } else if (room.id === "trophy") {
      // A shelf round the back wall, with a golden cup for every job done
      const gold = new THREE.MeshPhongMaterial({ color: 0xffd23a, emissive: 0x4a3a00, shininess: 120 });
      for (let row = 0; row < 2; row++) {
        for (let n = 0; n < 9; n++) {
          const turn = Math.PI * 0.62 + n * 0.11 * Math.PI;
          const p = at(turn, ROOM_HUT - 0.3);
          box(g, darkWood, 0.5, 0.06, 0.32, p.x, DECK + 0.9 + row * 0.7, p.z).rotation.y = facing(turn);
          if (row * 9 + n < extra.jobs) {
            piece(g, new THREE.CylinderGeometry(0.11, 0.05, 0.2, 8), gold, p.x, DECK + 1.06 + row * 0.7, p.z);
            piece(g, new THREE.CylinderGeometry(0.07, 0.07, 0.04, 8), gold, p.x, DECK + 0.95 + row * 0.7, p.z);
          }
        }
      }
      const o = at(Math.PI / 2, 1.95);
      box(g, darkWood, 0.1, 1.1, 0.1, o.x, DECK + 0.55, o.z);
      const board = box(g, paint(0xd8a83a), 1.1, 0.7, 0.06, o.x, DECK + 1.3, o.z);
      board.rotation.y = facing(Math.PI / 2);
    }
  }
  if (built.lamp) {
    // The Crystal lamp: the fire and frost crystals together on a stand on top of your roof
    piece(g, new THREE.CylinderGeometry(0.08, 0.12, 1.4, 6), darkWood, 0, tip + 0.5, 0);
    const fire = piece(g, new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0xff8a2a }), -0.35, tip + 1.5, 0);
    const frost = piece(g, new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0x7af0ff }), 0.35, tip + 1.5, 0);
    fire.castShadow = frost.castShadow = false;
    fire.userData.y0 = frost.userData.y0 = tip + 1.5;
    moving.crystals = [fire, frost];
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xd8a8ff, depthWrite: false, transparent: true }));
    halo.position.set(0, tip + 1.5, 0);
    halo.scale.setScalar(6);
    g.add(halo);
    moving.halo = halo;
  }
  if (built.barn) {
    // The dino barn: red walls, a white-trimmed roof, and big double doors that shut when your dinosaurs are inside
    const bx = BARN.x, bz = BARN.z, hw = BARN.w / 2, hd = BARN.d / 2, high = 3.4;
    const red = paint(0xb83a2e);
    const white = paint(0xf4ecd8);
    box(g, red, BARN.w, high, 0.2, bx, high / 2, bz - hd);
    box(g, red, BARN.w, high, 0.2, bx, high / 2, bz + hd);
    box(g, red, 0.2, high, BARN.d, bx + hw, high / 2, bz);
    for (const s of [-1, 1]) box(g, red, 0.2, high, hd - 1.6, bx - hw, high / 2, bz + s * (1.6 + (hd - 1.6) / 2));
    box(g, red, 0.2, high - 2.8, 3.2, bx - hw, 2.8 + (high - 2.8) / 2, bz);
    // The pointed ends of the roof, and the two sloping halves
    const gable = new THREE.Shape();
    gable.moveTo(-hd, 0);
    gable.lineTo(hd, 0);
    gable.lineTo(0, 2);
    gable.lineTo(-hd, 0);
    for (const s of [-1, 1]) {
      const end = piece(g, new THREE.ShapeGeometry(gable), new THREE.MeshPhongMaterial({ color: 0xb83a2e, flatShading: true, side: THREE.DoubleSide }), bx + s * hw, high, bz);
      end.rotation.y = Math.PI / 2;
    }
    for (const s of [-1, 1]) {
      const half = box(g, paint(0x5a3a2a), BARN.w + 0.6, 0.15, Math.hypot(hd, 2) + 0.4, bx, high + 1, bz + s * hd / 2);
      half.rotation.x = s * Math.atan2(2, hd);
    }
    for (const s of [-1, 1]) box(g, white, 0.14, high, 0.14, bx - hw - 0.05, high / 2, bz + s * 1.65);
    box(g, white, 0.14, 0.14, 3.4, bx - hw - 0.05, 2.85, bz);
    // The doors swing on hinges at their outer edges
    moving.barnDoors = [];
    for (const s of [-1, 1]) {
      const hinge = new THREE.Group();
      hinge.position.set(bx - hw - 0.12, 0, bz + s * 1.6);
      box(hinge, red, 0.12, 2.75, 1.58, 0, 1.38, -s * 0.79);
      box(hinge, white, 0.14, 0.12, 1.5, 0, 1.38, -s * 0.79).rotation.x = s * 0.9;
      box(hinge, white, 0.14, 0.12, 1.5, 0, 1.38, -s * 0.79).rotation.x = -s * 0.9;
      hinge.rotation.y = extra.locked ? 0 : s * 1.7;
      hinge.userData.side = s;
      g.add(hinge);
      moving.barnDoors.push(hinge);
    }
    box(g, paint(0xd8c070), BARN.w - 0.4, 0.06, BARN.d - 0.4, bx, 0.03, bz);       // (a straw floor)
    // Hay bales inside and out
    for (let n = 0; n < 4; n++) box(g, paint(0xe8c860), 1, 0.6, 0.6, bx + (n < 2 ? 1.5 : -hw - 1.6), 0.3 + (n % 2) * 0.6, bz + (n < 2 ? -1.5 : 2.9));
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const pen = c.getContext("2d");
    pen.fillStyle = "#f4ecd8";
    pen.fillRect(0, 0, 256, 64);
    pen.fillStyle = "#8a2a1e";
    pen.font = "bold 34px Georgia, serif";
    pen.textAlign = "center";
    pen.fillText("DINO BARN", 128, 45);
    const sign = piece(g, new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), bx - hw - 0.12, high + 0.5, bz);
    sign.rotation.y = -Math.PI / 2;
    // Sleepy Zzz's float up from the roof while your dinosaurs are asleep inside
    if (extra.locked) {
      for (let n = 0; n < 3; n++) {
        const z = new THREE.Sprite(SIGNS.zzz.clone());
        z.position.set(bx + (n - 1) * 1.2, high + 3 + n * 0.6, bz);
        z.scale.setScalar(1.1 - n * 0.2);
        g.add(z);
        moving.zzz.push(z);
      }
    }
  }
  if (built.yard) {
    // The training yard, on the ground: a ring of fence, three logs to jump, a hoop, a dummy and a post
    const yx = YARD.x, yz = YARD.z;
    for (let n = 0; n < 28; n++) {
      const a = n * Math.PI / 14;
      let turn = a - YARD.gate;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      if (Math.abs(turn) < 0.3) continue;
      box(g, darkWood, 0.16, 1.2, 0.16, yx + Math.cos(a) * YARD.r, 0.6, yz + Math.sin(a) * YARD.r);
      let next = a + Math.PI / 14 - YARD.gate;
      next = Math.atan2(Math.sin(next), Math.cos(next));
      if (Math.abs(next) < 0.3) continue;
      const mid = a + Math.PI / 28;
      for (const h of [0.45, 1.05]) box(g, wood, 1.18, 0.1, 0.08, yx + Math.cos(mid) * YARD.r, h, yz + Math.sin(mid) * YARD.r).rotation.y = Math.PI / 2 - mid;
    }
    for (const a of YARD_LOGS) {
      const log = piece(g, new THREE.CylinderGeometry(0.22, 0.22, 1.7, 8), paint(0x7a5232), yx + Math.cos(a) * YARD_RUN, 0.22, yz + Math.sin(a) * YARD_RUN);
      log.rotation.set(0, -a, Math.PI / 2);
    }
    const hoop = piece(g, new THREE.TorusGeometry(0.9, 0.07, 6, 16), paint(0xd8442e), yx + Math.cos(YARD.gate + Math.PI) * YARD_RUN, 1, yz + Math.sin(YARD.gate + Math.PI) * YARD_RUN);
    hoop.rotation.y = -(YARD.gate + Math.PI);
    piece(g, new THREE.CylinderGeometry(0.25, 0.3, 1.3, 8), paint(0xe8c870), yx, 0.65, yz);
    ball(g, paint(0xe8c870), 0.3, 0.3, 0.3, yx, 1.55, yz);
    const post = yardPost();
    box(g, darkWood, 0.18, 1.5, 0.18, post.x, 0.75, post.z);
    ball(g, paint(0xd8e0e8, 0x333333), 0.07, 0.07, 0.07, post.x, 1.4, post.z + 0.12);
    box(g, paint(0xffd23a), 0.6, 0.35, 0.05, post.x, 1.15, post.z - 0.12);
  }
  if (built.scarer) {
    // On top of the roof: a pole with shiny spinning blades
    piece(g, new THREE.CylinderGeometry(0.05, 0.07, 2, 6), darkWood, 0, tip + 0.8, 0);
    moving.scarer = new THREE.Group();
    moving.scarer.position.set(0, tip + 1.9, 0);
    const shiny = new THREE.MeshPhongMaterial({ color: 0xe8eef4, emissive: 0x334455, shininess: 140, specular: 0xffffff, flatShading: true });
    for (let n = 0; n < 4; n++) {
      const blade = box(moving.scarer, shiny, 1.4, 0.04, 0.35, Math.cos(n * Math.PI / 2) * 0.75, 0, Math.sin(n * Math.PI / 2) * 0.75);
      blade.rotation.set(0.4, -n * Math.PI / 2, 0);
    }
    ball(moving.scarer, paint(0xd8442e), 0.14, 0.14, 0.14, 0, 0, 0);
    g.add(moving.scarer);
  }
  if (built.nest) {
    const nest = new THREE.Group();
    nest.position.set(SPOTS.nest.x, DECK, SPOTS.nest.z);
    box(nest, wood, 1.2, 0.5, 1.2, 0, 0.25, 0);
    piece(nest, new THREE.CylinderGeometry(0.5, 0.5, 0.12, 10), paint(0xe8d070), 0, 0.52, 0);
    if (egg) ball(nest, paint(0xf4ecd0), 0.24, 0.32, 0.24, 0, 0.8, 0);
    g.add(nest);
  }
  if (built.horn) {
    const horn = new THREE.Group();
    horn.position.set(SPOTS.horn.x, DECK, SPOTS.horn.z);
    box(horn, darkWood, 0.2, 1, 0.2, 0, 0.5, 0.5);
    box(horn, darkWood, 0.2, 0.6, 0.2, 0, 0.3, -0.5);
    const cone = piece(horn, new THREE.ConeGeometry(0.75, 2.6, 12, 1, true), new THREE.MeshPhongMaterial({ color: 0xf4ecd8, flatShading: true, side: THREE.DoubleSide }), 0, 1.15, -0.1);
    cone.rotation.x = Math.PI / 2 + 0.3;
    g.add(horn);
  }
  // ----- Builder Bea's scaffolding, while the Grand Treehouse is being built -----
  if (extra.scaffold) {
    const pole = paint(0x8a8a90);
    const plank = paint(0xc8a060);
    for (let n = 0; n < 10; n++) {
      const a = n * Math.PI / 5;
      box(g, pole, 0.15, DECK + GRAND.up + 2, 0.15, Math.cos(a) * 9.6, (DECK + GRAND.up + 2) / 2, Math.sin(a) * 9.6);
    }
    for (const h of [DECK + 3, DECK + 7, DECK + GRAND.up - 0.3]) {
      for (let n = 0; n < 10; n++) {
        const a = n * Math.PI / 5 + Math.PI / 10;
        box(g, plank, 6, 0.12, 0.7, Math.cos(a) * 9.4, h, Math.sin(a) * 9.4).rotation.y = Math.PI / 2 - a;
      }
    }
    // Half-built floor beams up where the Grand Treehouse will be
    for (let n = 0; n < 8; n++) {
      const a = n * Math.PI / 4;
      box(g, wood, 7.5, 0.3, 0.4, Math.cos(a) * 5, DECK + GRAND.up - 0.2, Math.sin(a) * 5).rotation.y = -a;
    }
  }

  // ----- The Grand Treehouse -----
  if (built.grand) {
    const up = DECK + GRAND.up;
    const gw = paint(PAINTS[design.walls].hex);
    const gw2 = paint(new THREE.Color(PAINTS[design.walls].hex).multiplyScalar(0.88).getHex());
    piece(g, new THREE.CylinderGeometry(GRAND.r, GRAND.r - 0.5, 0.4, 32), wood, 0, up - 0.2, 0);
    piece(g, new THREE.CylinderGeometry(GRAND.r + 0.1, GRAND.r + 0.1, 0.16, 32), darkWood, 0, up - 0.45, 0);
    for (let n = 0; n < 8; n++) {
      const a = n * Math.PI / 4 + 0.2;
      const beam = piece(g, new THREE.CylinderGeometry(0.22, 0.22, 8.5, 6), darkWood, Math.cos(a) * 4, up - 3, Math.sin(a) * 4);
      beam.rotation.set(Math.sin(a) * 0.95, 0, -Math.cos(a) * 0.95);
    }
    // A railing all the way round the balcony
    // (with a gap where the bridge to the Sky Lodge goes, once it's built)
    const gaps = [];
    if (extra.lodge >= 3) gaps.push([LODGE.a, 0.09]);
    if (extra.castle >= 3) gaps.push([CASTLE.a, 0.09]);
    for (let n = 0; n < 40; n++) {
      const a = n * Math.PI / 20;
      if (gaps.some(function (gp) { return Math.abs(turnGap(a, gp[0])) < gp[1] + 0.03; })) continue;
      box(g, darkWood, 0.12, 1.05, 0.12, Math.cos(a) * (GRAND.r - 0.15), up + 0.52, Math.sin(a) * (GRAND.r - 0.15));
    }
    railArc(g, wood, GRAND.r - 0.15, up + 1.05, gaps);
    // The big round house, with a doorway facing south, big windows, and a tall roof with a chimney
    const H = GRAND.house;
    const planks = 22;
    for (let n = 1; n < planks; n++) {
      const a = Math.PI / 2 + n * Math.PI * 2 / planks;
      const w = 2 * H * Math.tan(Math.PI / planks) + 0.05;
      box(g, n % 2 ? gw : gw2, w, 3.4, 0.18, Math.cos(a) * H, up + 1.7, Math.sin(a) * H).rotation.y = Math.PI / 2 - a;
      if (n % 3 === 0 && n !== 0) {
        const win = box(g, glass, w * 0.7, 1.2, 0.22, Math.cos(a) * H, up + 2, Math.sin(a) * H);
        win.rotation.y = Math.PI / 2 - a;
      }
    }
    box(g, gw, 2, 0.8, 0.18, 0, up + 3, H - 0.05);
    for (const s of [-1, 1]) box(g, darkWood, 0.18, 2.7, 0.24, s * 0.95, up + 1.35, H - 0.03);
    piece(g, new THREE.ConeGeometry(H + 1.2, 4, 22), top, 0, up + 5.4, 0);
    box(g, paint(0x8a7a6a), 0.9, 2.4, 0.9, -4.6, up + 5.6, 1.2);
    // Inside: a big bed, a kitchen, a big workbench, a storage chest, a sofa by a fireplace, a bookshelf, a table
    const at = function (name) { return GRAND_SPOTS[name]; };
    const turnIn = function (spot) { return Math.atan2(spot.x, spot.z); };       // (so things face the middle)
    const bedSpot = at("bed");
    const bed = new THREE.Group();
    bed.position.set(bedSpot.x, up, bedSpot.z);
    bed.rotation.y = turnIn(bedSpot);
    box(bed, darkWood, 2.2, 0.5, 3, 0, 0.25, 0);
    box(bed, paint(0xf4f4f4), 2.1, 0.25, 2.9, 0, 0.6, 0);
    box(bed, top, 2.15, 0.15, 1.9, 0, 0.78, 0.5);
    for (const s of [-0.5, 0.5]) box(bed, paint(0xffffff), 0.8, 0.22, 0.5, s, 0.82, -1.1);
    box(bed, darkWood, 2.2, 1.2, 0.15, 0, 0.6, -1.55);
    g.add(bed);
    const k = at("kitchen");
    const kitchen = new THREE.Group();
    kitchen.position.set(k.x, up, k.z);
    kitchen.rotation.y = turnIn(k);
    box(kitchen, paint(0xf0ece4), 3, 0.95, 0.8, 0, 0.47, 0);
    box(kitchen, paint(0x3a3a44), 1, 0.05, 0.7, -0.8, 0.97, 0);
    for (let n = 0; n < 2; n++) post(kitchen, paint(0xd8442e), 0.18, 0.16, 0.2, -1 + n * 0.45, 1.08, 0);
    box(kitchen, paint(0x8ac8e8), 0.7, 0.05, 0.5, 0.8, 0.97, 0);
    g.add(kitchen);
    const b = at("bench");
    const bigBench = new THREE.Group();
    bigBench.position.set(b.x, up, b.z);
    bigBench.rotation.y = turnIn(b);
    box(bigBench, wood, 2.4, 0.12, 1, 0, 0.9, 0);
    box(bigBench, darkWood, 2.2, 0.85, 0.8, 0, 0.43, 0);
    box(bigBench, darkWood, 2.4, 1.4, 0.1, 0, 1.6, 0.5);           // a board of neatly hung tools
    for (let n = 0; n < 5; n++) box(bigBench, paint([0x9a9a9e, 0x8a6238, 0xd8442e, 0x9a9a9e, 0xffd23a][n]), 0.12, 0.6, 0.06, -0.9 + n * 0.45, 1.6, 0.44);
    g.add(bigBench);
    const c = at("chest");
    const chest = new THREE.Group();
    chest.position.set(c.x, up, c.z);
    chest.rotation.y = turnIn(c);
    box(chest, paint(0x8a5a2e), 1.6, 0.8, 0.9, 0, 0.4, 0);
    box(chest, paint(0xd8a83a), 1.64, 0.1, 0.94, 0, 0.7, 0);
    g.add(chest);
    const s = at("sofa");
    const sofa = new THREE.Group();
    sofa.position.set(s.x, up, s.z);
    sofa.rotation.y = turnIn(s);
    box(sofa, paint(0x4a7ad8), 2.6, 0.45, 1, 0, 0.35, 0);
    box(sofa, paint(0x4a7ad8), 2.6, 0.8, 0.3, 0, 0.75, -0.4);
    for (const side of [-1, 1]) box(sofa, paint(0x3a6ac8), 0.3, 0.7, 1, side * 1.3, 0.45, 0);
    g.add(sofa);
    // The fireplace, against the wall behind the sofa
    const fx = s.x * 1.27, fz = s.z * 1.27;
    box(g, paint(0x8a7a6a), 1.8, 1.6, 0.6, fx, up + 0.8, fz).rotation.y = turnIn(s);
    moving.hearth = glow(g, 0xff8a3a, 1.6, fx * 0.95, up + 0.5, fz * 0.95);
    const sh = at("shelf");
    const shelf = new THREE.Group();
    shelf.position.set(sh.x, up, sh.z);
    shelf.rotation.y = turnIn(sh);
    box(shelf, darkWood, 3, 2.6, 0.4, 0, 1.3, 0);
    for (let row = 0; row < 4; row++) for (let n = 0; n < 12; n++) box(shelf, paint([0xd8442e, 0x4a8ad8, 0x4aa84a, 0xffd23a, 0x8a5ac8, 0xff8a3a][(n + row) % 6]), 0.18, 0.42, 0.28, -1.25 + n * 0.22, 0.4 + row * 0.6, 0.06);
    g.add(shelf);
    const t = at("table");
    piece(g, new THREE.CylinderGeometry(0.9, 0.9, 0.08, 14), wood, t.x, up + 0.8, t.z);
    piece(g, new THREE.CylinderGeometry(0.1, 0.3, 0.8, 8), darkWood, t.x, up + 0.4, t.z);
    for (let n = 0; n < 3; n++) box(g, paint(0xd8442e), 0.45, 0.45, 0.45, t.x + Math.cos(n * 2.1) * 1.3, up + 0.23, t.z + Math.sin(n * 2.1) * 1.3);
    const rug = piece(g, new THREE.RingGeometry(2.2, 4.6, 32, 1), new THREE.MeshLambertMaterial({ color: 0x8a5ac8, side: THREE.DoubleSide }), 0, up + 0.03, 0);
    rug.rotation.x = -Math.PI / 2;
    rug.castShadow = false;
    // The spiral staircase, from your deck all the way up
    const st = GRAND.stairs;
    post(g, darkWood, 0.18, 0.2, GRAND.up + 0.2, st.x, DECK + GRAND.up / 2, st.z);
    for (let n = 0; n < 26; n++) {
      const a = n * 0.55;
      box(g, wood, 0.9, 0.1, 0.4, st.x + Math.cos(a) * 0.5, DECK + (n + 1) * GRAND.up / 27, st.z + Math.sin(a) * 0.5).rotation.y = -a;
    }
    // Tidier: a neat board of tools over your old workbench, too
    const bx = Math.cos(-Math.PI / 4) * (R - 0.35), bz = Math.sin(-Math.PI / 4) * (R - 0.35);
    const board = box(g, darkWood, 1.4, 0.9, 0.06, bx, DECK + 1.55, bz);
    board.rotation.y = Math.PI / 4;
    for (let n = 0; n < 4; n++) {
      const tool = box(g, paint([0x9a9a9e, 0x8a6238, 0xd8442e, 0xffd23a][n]), 0.1, 0.55, 0.05, bx - 0.4 * Math.cos(Math.PI / 4) + n * 0.27 * Math.cos(Math.PI / 4), DECK + 1.55, bz - 0.4 * Math.sin(Math.PI / 4) * -1 - n * 0.27 * Math.sin(Math.PI / 4));
      tool.rotation.y = Math.PI / 4;
    }
  }

  // ----- Decorations you have made -----
  if (built.pots) {
    for (const a of [0.95, 2.35, -1.0, -2.35, 1.45]) {
      const px = Math.cos(a) * (DECK_R - 0.45), pz = Math.sin(a) * (DECK_R - 0.45);
      piece(g, new THREE.CylinderGeometry(0.22, 0.16, 0.32, 8), paint(0xc8743a), px, DECK + 0.16, pz);
      ball(g, paint(0x3f9a3a), 0.2, 0.16, 0.2, px, DECK + 0.38, pz);
      for (let n = 0; n < 3; n++) ball(g, paint([0xff5a8a, 0xffd23a, 0xc87aff][n]), 0.07, 0.07, 0.07, px + Math.cos(n * 2.1 + a) * 0.12, DECK + 0.5, pz + Math.sin(n * 2.1 + a) * 0.12);
    }
  }
  if (built.rug) {
    const rug = piece(g, new THREE.RingGeometry(2.05, 3.0, 24, 1), new THREE.MeshLambertMaterial({ color: 0xd8442e, side: THREE.DoubleSide }), 0, DECK + 0.02, 0);
    rug.rotation.x = -Math.PI / 2;
    rug.castShadow = false;
    const stripe = piece(g, new THREE.RingGeometry(2.4, 2.6, 24, 1), new THREE.MeshLambertMaterial({ color: 0xffd23a, side: THREE.DoubleSide }), 0, DECK + 0.03, 0);
    stripe.rotation.x = -Math.PI / 2;
    stripe.castShadow = false;
  }
  if (built.shelf) {
    const shelf = new THREE.Group();
    shelf.position.set(-R + 0.55, DECK, 0.3);
    shelf.rotation.y = Math.PI / 2;
    box(shelf, darkWood, 1.3, 1.8, 0.35, 0, 0.9, 0);
    for (let row = 0; row < 3; row++) {
      for (let n = 0; n < 6; n++) box(shelf, paint([0xd8442e, 0x4a8ad8, 0x4aa84a, 0xffd23a, 0x8a5ac8, 0xff8a3a][(n + row * 2) % 6]), 0.13, 0.36, 0.25, -0.45 + n * 0.18, 0.35 + row * 0.55, 0.04);
    }
    g.add(shelf);
  }
  if (built.chimes) {
    moving.chimes = [];
    const cx = Math.cos(Math.PI / 2 + 0.55) * (R + 0.4), cz = Math.sin(Math.PI / 2 + 0.55) * (R + 0.4);
    piece(g, new THREE.CylinderGeometry(0.15, 0.15, 0.04, 8), wood, cx, DECK + 2.35, cz);
    for (let n = 0; n < 5; n++) {
      const bar = new THREE.Group();
      bar.position.set(cx + Math.cos(n * 1.26) * 0.11, DECK + 2.33, cz + Math.sin(n * 1.26) * 0.11);
      piece(bar, new THREE.CylinderGeometry(0.02, 0.02, 0.35 + n * 0.08, 6), new THREE.MeshPhongMaterial({ color: 0xd8e0e8, shininess: 120 }), 0, -0.2 - n * 0.04, 0);
      g.add(bar);
      moving.chimes.push(bar);
    }
  }
  if (built.lights) {
    moving.bulbs = [];
    const ring = shape === "square" ? R * 1.12 : R + 0.25;
    for (let n = 0; n < 28; n++) {
      const a = n / 28 * Math.PI * 2;
      const bulb = ball(g, bright([0xff5a8a, 0xffd23a, 0x5ad8ff, 0x7aff7a][n % 4]), 0.07, 0.09, 0.07, Math.cos(a) * ring, DECK + high + 0.05 - (n % 2) * 0.08, Math.sin(a) * ring);
      bulb.castShadow = false;
      moving.bulbs.push(bulb);
    }
  }
  if (built.icedino || built.obsdino || built.cactuspot) {
    // Statues and a cactus on the deck, out of the way of the doorway and the ladders
    const ice = new THREE.MeshPhongMaterial({ color: 0xbff0ff, emissive: 0x2a5a6a, transparent: true, opacity: 0.8, shininess: 140 });
    const glassy = new THREE.MeshPhongMaterial({ color: 0x1a1a24, specular: 0x8a8aff, shininess: 160 });
    const statue = function (material, x, z, turn) {
      const s = new THREE.Group();
      s.position.set(x, DECK, z);
      s.rotation.y = turn;
      box(s, paint(0x8a8a90), 0.7, 0.3, 0.7, 0, 0.15, 0);
      ball(s, material, 0.25, 0.28, 0.42, 0, 0.75, 0.05);
      ball(s, material, 0.16, 0.16, 0.25, 0, 1.08, -0.38);
      piece(s, new THREE.ConeGeometry(0.12, 0.6, 6), material, 0, 0.7, 0.55).rotation.x = Math.PI / 2 + 0.3;
      for (const side of [-1, 1]) piece(s, new THREE.CylinderGeometry(0.07, 0.05, 0.45, 6), material, side * 0.14, 0.45, 0.12);
      g.add(s);
    };
    if (built.icedino) statue(ice, Math.cos(-0.65) * 4.5, Math.sin(-0.65) * 4.5, 0.8);
    if (built.obsdino) statue(glassy, Math.cos(2.95) * 4.6, Math.sin(2.95) * 4.6, -1.2);
    if (built.cactuspot) {
      const cx = Math.cos(1.15) * 4.4, cz = Math.sin(1.15) * 4.4;
      piece(g, new THREE.CylinderGeometry(0.28, 0.2, 0.4, 8), paint(0xc8743a), cx, DECK + 0.2, cz);
      piece(g, new THREE.CylinderGeometry(0.12, 0.13, 0.9, 7), paint(0x4a9a4a), cx, DECK + 0.85, cz);
      piece(g, new THREE.CylinderGeometry(0.06, 0.06, 0.35, 6), paint(0x4a9a4a), cx + 0.18, DECK + 0.95, cz);
      ball(g, paint(0xff5a8a), 0.07, 0.07, 0.07, cx, DECK + 1.33, cz);
    }
  }
  if (built.lavalamp) {
    const lx = R - 0.75, lz = 0.5;
    piece(g, new THREE.CylinderGeometry(0.16, 0.2, 0.18, 10), paint(0xd8a83a), lx, DECK + 0.09, lz);
    piece(g, new THREE.CylinderGeometry(0.11, 0.17, 0.55, 10), new THREE.MeshPhongMaterial({ color: 0xff8a3a, emissive: 0x8a2a00, transparent: true, opacity: 0.6 }), lx, DECK + 0.46, lz);
    piece(g, new THREE.ConeGeometry(0.12, 0.15, 10), paint(0xd8a83a), lx, DECK + 0.8, lz);
    moving.blobs = [];
    for (let n = 0; n < 3; n++) {
      const blob = ball(g, bright(0xffd23a), 0.06, 0.08, 0.06, lx + (n - 1) * 0.03, DECK + 0.25, lz);
      blob.userData.y0 = DECK + 0.25;
      moving.blobs.push(blob);
    }
  }
  if (built.pearllamp) {
    const a = Math.PI / 2 - 0.55;
    const lx = Math.cos(a) * (R + 0.4), lz = Math.sin(a) * (R + 0.4);
    piece(g, new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4), rope, lx, DECK + 2.4, lz);
    piece(g, new THREE.CylinderGeometry(0.16, 0.22, 0.12, 8), paint(0xd8a83a), lx, DECK + 2.2, lz);
    ball(g, bright(0xf4f8ff), 0.15, lx, DECK + 2.05, lz).castShadow = false;
    moving.pearlGlow = glow(g, 0xd8e8ff, 1.2, lx, DECK + 2.05, lz);
  }
  if (built.shells) {
    // seashells strung all the way round the railing
    const tones = [0xffd8e8, 0xfff0c8, 0xd8f0ff, 0xffe0c0];
    for (let n = 0; n < 28; n++) {
      const a = n / 28 * Math.PI * 2;
      const sh = piece(g, new THREE.ConeGeometry(0.07, 0.12, 6), paint(tones[n % 4]), Math.cos(a) * (DECK_R - 0.05), DECK + 0.85 - Math.abs(Math.sin(n * 1.7)) * 0.1, Math.sin(a) * (DECK_R - 0.05));
      sh.rotation.x = Math.PI;
    }
  }
  if (built.glowjar) {
    const a = Math.PI / 2 + 0.5;
    const jx = Math.cos(a) * (R + 0.5), jz = Math.sin(a) * (R + 0.5);
    piece(g, new THREE.CylinderGeometry(0.18, 0.18, 0.4, 10), new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.45 }), jx, DECK + 0.2, jz);
    ball(g, bright(0x6ae8ff), 0.1, 0.12, 0.1, jx, DECK + 0.18, jz);
    glow(g, 0x6ae8ff, 1.3, jx, DECK + 0.25, jz);
  }
  if (built.idolstand) {
    const ix = Math.cos(0.25) * 4.3, iz = Math.sin(0.25) * 4.3;
    box(g, paint(0x9a9282), 0.6, 0.8, 0.6, ix, DECK + 0.4, iz);
    piece(g, new THREE.ConeGeometry(0.22, 0.7, 6), new THREE.MeshPhongMaterial({ color: 0xffd23a, emissive: 0x4a3400, shininess: 120 }), ix, DECK + 1.15, iz);
    ball(g, paint(0xffd23a), 0.12, 0.12, 0.12, ix, DECK + 1.55, iz);
  }
  if (built.wheel) {
    const a = 1.9;
    const wx = Math.cos(a) * (DECK_R - 0.2), wz = Math.sin(a) * (DECK_R - 0.2);
    const wheel = new THREE.Group();
    wheel.position.set(wx, DECK + 1.2, wz);
    wheel.rotation.y = Math.PI / 2 - a;
    piece(wheel, new THREE.TorusGeometry(0.5, 0.06, 6, 16), paint(0x6a4a2a), 0, 0, 0);
    for (let n = 0; n < 8; n++) {
      const spoke = box(wheel, paint(0x8a6238), 0.06, 1.3, 0.06, 0, 0, 0);
      spoke.rotation.z = n * Math.PI / 8;
    }
    ball(wheel, paint(0xd8a83a), 0.12, 0.12, 0.12, 0, 0, 0);
    g.add(wheel);
  }
  if (built.fossilwall) {
    // A wooden plaque on the inside of the north-west wall, with a fossil skull on it
    const z = shape === "square" ? -R + 0.12 : -Math.sqrt(R * R - 2.25) + 0.15;
    const plaque = new THREE.Group();
    plaque.position.set(-1.5, DECK + 1.6, z);
    plaque.rotation.y = shape === "square" ? 0 : Math.atan2(1.5, -z) * 0.6;
    box(plaque, darkWood, 0.8, 0.6, 0.06, 0, 0, 0);
    ball(plaque, paint(0xe8dcc0), 0.24, 0.17, 0.14, 0, 0.02, 0.08);
    for (const s of [-1, 1]) ball(plaque, paint(0x3a3020), 0.05, 0.05, 0.03, s * 0.09, 0.05, 0.2);
    piece(plaque, new THREE.ConeGeometry(0.04, 0.12, 5), paint(0xf4ecd8), -0.12, -0.12, 0.12);
    piece(plaque, new THREE.ConeGeometry(0.04, 0.12, 5), paint(0xf4ecd8), 0.12, -0.12, 0.12);
    g.add(plaque);
  }
  makeSkyLodge(g, extra.lodge || 0, { bark: bark, wood: wood, darkWood: darkWood, leaf: leaf, top: top });
  makeCastle(g, extra.castle || 0, { bark: bark, wood: wood, darkWood: darkWood, top: top, wall: wall, glass: glass });
  return shade(g);
}

// A round rail at height y, with gaps in it. Each gap is [which way, how wide each side].
function railArc(g, material, radius, y, gaps) {
  if (!gaps.length) {
    piece(g, new THREE.TorusGeometry(radius, 0.07, 5, 48), material, 0, y, 0).rotation.x = Math.PI / 2;
    return;
  }
  const list = gaps.map(function (gp) { return [gp[0] - gp[1], gp[0] + gp[1]]; }).sort(function (p, q) { return p[0] - q[0]; });
  for (let n = 0; n < list.length; n++) {
    const from = list[n][1];
    let to = n + 1 < list.length ? list[n + 1][0] : list[0][0] + Math.PI * 2;
    const shape = new THREE.TorusGeometry(radius, 0.07, 5, 40, to - from);
    shape.rotateZ(from);
    piece(g, shape, material, 0, y, 0).rotation.x = Math.PI / 2;
  }
}



// ----- The monorail: broken down, or (once you fix it) as good as new -----
function drawMonorail(fixed) {
  while (monoGroup.children.length) monoGroup.remove(monoGroup.children[0]);
  monoSparks.length = 0;
  monoCar = null;
  const roll = seeded(777);
  const concrete = paint(0xc0bcb2), dark = paint(0x8a867c), white = paint(0xf2f2ee), red = paint(0xd8442e);
  const glass = paint(0x2a3a4a), roofPaint = fixed ? paint(0x3a8ab8) : paint(0x5a7a8a), stripe = paint(0xffd23a);
  const lamp = paint(0xfff2b0, 0xffd860);
  const tops = MONO_SPOTS.map(function (p) { return new THREE.Vector3(p.x, p.top, p.z); });
  const standing = MONO_SPOTS.map(function (p, n) { return fixed || n % 7 !== 4; });
  MONO_SPOTS.forEach(function (p, n) {
    const y0 = groundAt(p.x, p.z);
    const lean = roll();
    if (!monoBlocked) BLOCKS.push({ x0: p.x - 0.7, z0: p.z - 0.7, x1: p.x + 0.7, z1: p.z + 0.7 });
    if (!standing[n]) {
      // A pillar that has fallen over
      const fallen = piece(monoGroup, new THREE.CylinderGeometry(0.55, 0.6, MONO_UP, 8), concrete, p.x + 3, y0 + 0.5, p.z + 1);
      fallen.rotation.set(Math.PI / 2, 0, n);
      return;
    }
    const pillar = piece(monoGroup, new THREE.CylinderGeometry(0.55, 0.65, MONO_UP + 0.6, 8), n % 3 ? concrete : dark, p.x, y0 + MONO_UP / 2 - 0.3, p.z);
    if (!fixed && lean < 0.2) pillar.rotation.z = (lean - 0.1) * 0.75;      // (leaning a bit)
    box(monoGroup, concrete, 1.6, 0.5, 1.6, p.x, p.top - 0.2, p.z);
  });
  // The track beams between the pillars. Broken: some hang down, some are missing.
  for (let n = 0; n < tops.length - 1; n++) {
    const a = tops[n], b = tops[n + 1];
    const luck = roll();
    if (!standing[n] || !standing[n + 1]) continue;
    if (!fixed && luck < 0.12) continue;                         // gone completely
    const beam = new THREE.Group();
    beam.position.copy(a);
    beam.lookAt(b);
    const long = a.distanceTo(b);
    if (!fixed && luck < 0.3) {
      // snapped in the middle: half of it hangs down
      const half = box(beam, concrete, 1.3, 0.7, long * 0.5, 0, 0, long * 0.25);
      half.position.set(0, -long * 0.12, long * 0.22);
      half.rotation.x = 0.5;
    } else {
      box(beam, concrete, 1.3, 0.7, long, 0, 0.15, long / 2);
      box(beam, fixed ? paint(0x6a7078) : dark, 0.5, 0.25, long, 0, 0.6, long / 2);      // the rail on top
    }
    monoGroup.add(beam);
  }
  // The stations
  for (const st of MONORAIL) {
    const g = new THREE.Group();
    const y0 = groundAt(st.x, st.z);
    g.position.set(st.x, y0, st.z);
    g.rotation.y = -st.turn;                                    // (so "x" runs along the track)
    box(g, concrete, 18, 0.35, 7, 0, 0.17, 0);
    box(g, stripe, 18, 0.05, 0.3, 0, 0.37, 3.3);
    box(g, stripe, 18, 0.05, 0.3, 0, 0.37, -3.3);
    const columns = [[-7, -2.8], [7, -2.8], [-7, 2.8], [7, 2.8], [0, -2.8]];
    columns.forEach(function (c, n) {
      const high = n === 1 && !fixed ? MONO_UP * 0.55 : MONO_UP - 1.2;   // (one has crumbled)
      box(g, n % 2 ? dark : concrete, 0.6, high, 0.6, c[0], high / 2, c[1]);
      if (fixed) ball(g, lamp, 0.25, 0.25, 0.25, c[0], 3, c[1] + (c[1] > 0 ? -0.4 : 0.4));     // lamps, lit up
      if (!monoBlocked) {
        const wx = st.x + Math.cos(st.turn) * c[0] - Math.sin(st.turn) * c[1], wz = st.z + Math.sin(st.turn) * c[0] + Math.cos(st.turn) * c[1];
        BLOCKS.push({ x0: wx - 0.45, z0: wz - 0.45, x1: wx + 0.45, z1: wz + 0.45 });
      }
    });
    // The roof: broken, one half is tilted and the other has fallen down. Fixed, both halves are up.
    const roofA = box(g, roofPaint, 9, 0.3, 7.6, -3.5, MONO_UP - 1.3, 0);
    if (!fixed) roofA.rotation.z = 0.05;
    if (fixed) box(g, roofPaint, 9, 0.3, 7.6, 4.5, MONO_UP - 1.3, 0);
    else box(g, roofPaint, 8, 0.3, 7.2, 4.6, MONO_UP * 0.42, 0.4).rotation.set(0.12, 0, -0.75);
    // Benches, and the control panel (a red box with a screen)
    for (const bx of [-5, -1.5]) {
      box(g, paint(0x7a5a3a), 2.2, 0.12, 0.6, bx, 0.85, -2.2);
      box(g, dark, 0.15, 0.5, 0.5, bx - 0.9, 0.6, -2.2);
      box(g, dark, 0.15, 0.5, 0.5, bx + 0.9, 0.6, -2.2);
    }
    box(g, red, 0.9, 1.7, 0.6, 2.5, 1.2, -2.6);
    box(g, fixed ? paint(0x4ae86a, 0x1a8a2a) : glass, 0.6, 0.4, 0.05, 2.5, 1.55, -2.28);
    for (let n = 0; n < 7; n++) {
      const sx = roll(), sy = roll(), sz = roll(), px = roll(), pz = roll();
      if (fixed) continue;
      const lump = box(g, n % 2 ? concrete : dark, 0.5 + sx * 0.8, 0.3 + sy * 0.5, 0.5 + sz * 0.8, (px - 0.5) * 16, 0.45, (pz - 0.5) * 6);
      lump.rotation.set(sx, sy * 3, sz);
    }
    if (!fixed) {
      // Wires dangling from the roof, with sparks fizzing at their ends (game.js makes them flicker)
      for (let n = 0; n < 4; n++) {
        const wx = -7 + n * 1.6, long = 2 + roll() * 2.5;
        piece(g, new THREE.CylinderGeometry(0.03, 0.03, long, 4), n % 2 ? paint(0xff6a2a) : paint(0x2a2a2a), wx, MONO_UP - 1.4 - long / 2, 0);
        const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xfff0a0, transparent: true, depthWrite: false }));
        spark.position.set(wx, MONO_UP - 1.4 - long, 0);
        spark.scale.setScalar(0.8);
        g.add(spark);
        monoSparks.push(spark);
      }
    }
    // The station sign
    const c = document.createElement("canvas");
    c.width = 512; c.height = 128;
    const pen = c.getContext("2d");
    pen.fillStyle = "#2a4a6a"; pen.fillRect(0, 0, 512, 128);
    pen.fillStyle = "#ffffff"; pen.font = "bold 52px sans-serif"; pen.textAlign = "center";
    pen.fillText("MONORAIL", 256, 58);
    pen.font = "bold 34px sans-serif"; pen.fillStyle = "#ffd23a";
    pen.fillText(st.name.split(": ")[1].toUpperCase(), 256, 106);
    if (!fixed) {
      pen.fillStyle = "rgba(90, 60, 30, 0.45)";            // rusty streaks
      for (let n = 0; n < 9; n++) pen.fillRect(30 + n * 55, 0, 6, 40 + (n * 37) % 80);
    }
    const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 0.12), [dark, dark, dark, dark, face, face]);
    sign.position.set(-3, 3.2, 3.6);
    if (!fixed) sign.rotation.z = 0.06;
    g.add(sign);
    box(g, dark, 0.15, 3.2, 0.15, -4.6, 1.6, 3.6);
    box(g, dark, 0.15, 3.2, 0.15, -1.4, 1.6, 3.6);
    if (st.id === "middle" && !fixed) {
      // The old monorail car, fallen off the track and lying on its side
      const car = makeMonoCar(white, red, glass);
      car.position.set(1, 1.4, 7.2);
      car.rotation.x = 1.35;
      g.add(car);
    }
    if (st.id === "middle" && !monoBlocked) {
      const cx = st.x + Math.cos(st.turn) * 1 - Math.sin(st.turn) * 7.2, cz = st.z + Math.sin(st.turn) * 1 + Math.cos(st.turn) * 7.2;
      carBlock = { x0: cx - 4, z0: cz - 2, x1: cx + 4, z1: cz + 2 };
      BLOCKS.push(carBlock);
    }
    monoGroup.add(g);
  }
  if (fixed) {
    // The car is back up on the track! (game.js moves it about)
    if (carBlock) carBlock.x0 = carBlock.x1 = 99999;
    monoCar = makeMonoCar(white, red, glass);
    for (const s of [-1, 1]) ball(monoCar, lamp, 0.22, 0.22, 0.22, s * 5.9, -0.3, 0);       // headlights at both ends
    monoGroup.add(monoCar);
  }
  monoBlocked = true;
  shade(monoGroup);
}
// The monorail car: a long white body, round ends, a red stripe and a row of windows ("x" is along its length)
function makeMonoCar(white, red, glass) {
  const car = new THREE.Group();
  box(car, white, 9, 2.6, 2.8, 0, 0, 0);
  ball(car, white, 1.6, 1.3, 1.4, 4.5, 0, 0);
  ball(car, white, 1.6, 1.3, 1.4, -4.5, 0, 0);
  box(car, red, 9.2, 0.35, 2.9, 0, -0.4, 0);
  for (let n = 0; n < 5; n++) box(car, glass, 1.1, 0.8, 2.9, -3.6 + n * 1.8, 0.5, 0);
  return car;
}
// Put the car on the track at a spot, pointing along the track (dx, dz)
function placeMonoCar(x, y, z, dx, dz) {
  if (!monoCar) return;
  monoCar.position.set(x, y + 1.45, z);
  monoCar.rotation.set(0, -Math.atan2(dz, dx), 0);
}

// ----- Zip line stations (game.js says which ones you have built) -----
const zipGroup = new THREE.Group();
scene.add(zipGroup);
// The top of the post at the front of a station, where the cable starts
function zipStationTop(st) {
  const turn = Math.atan2(HOME.x + LODGE.x - st.x, HOME.z + LODGE.z - st.z);
  return { x: st.x + Math.sin(turn) * 1.9, y: groundAt(st.x, st.z) + ZIP_HIGH + 2.6, z: st.z + Math.cos(turn) * 1.9 };
}
// The top of the zip line post on the Sky Lodge
function lodgeZipTop() {
  const t = zipTop();
  return { x: HOME.x + t.x, y: groundAt(HOME.x, HOME.z) + t.y, z: HOME.z + t.z };
}
function drawZipStations(built, lodgeDone) {
  while (zipGroup.children.length) zipGroup.remove(zipGroup.children[0]);
  const wood = paint(0x9a6a3a), dark = paint(0x6a4a2a), roofPaint = paint(0x3a8a5a), metal = paint(0x8a9098);
  for (const st of ZIP_STATIONS) {
    const g = new THREE.Group();
    g.position.set(st.x, groundAt(st.x, st.z), st.z);
    g.rotation.y = Math.atan2(HOME.x + LODGE.x - st.x, HOME.z + LODGE.z - st.z);     // (the front faces the Sky Lodge)
    if (!built[st.id]) {
      if (!lodgeDone) continue;
      // A wooden stake with an orange flag, and a pile of planks: a station could go here!
      post(g, dark, 0.05, 0.07, 2.4, 0, 1.2, 0);
      box(g, paint(0xff8a1a), 0.7, 0.45, 0.03, 0.36, 2.1, 0);
      for (let n = 0; n < 4; n++) box(g, wood, 2.4, 0.15, 0.3, 1.4, 0.08 + n * 0.15, -0.8 + (n % 2) * 0.35).rotation.y = n * 0.1;
    } else {
      const H = ZIP_HIGH;
      // Four tall stilts with cross braces
      for (const [x, z] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) post(g, dark, 0.16, 0.2, H, x, H / 2, z);
      for (const z of [-1.8, 1.8]) {
        const brace = box(g, wood, 0.12, Math.hypot(3.6, H * 0.6), 0.12, 0, H * 0.45, z);
        brace.rotation.z = Math.atan2(3.6, H * 0.6);
      }
      // The platform, a railing round three sides, and a pointy roof
      box(g, wood, 4.4, 0.25, 4.4, 0, H, 0);
      for (const [x, z, w, d] of [[0, -2.15, 4.4, 0.1], [-2.15, 0, 0.1, 4.4], [2.15, 0, 0.1, 4.4]]) box(g, wood, w, 0.1, d, x, H + 0.95, z);
      for (const [x, z] of [[-2.1, -2.1], [2.1, -2.1], [-2.1, 2.1], [2.1, 2.1]]) post(g, dark, 0.07, 0.07, 3, x, H + 1.5, z);
      const roof = piece(g, new THREE.ConeGeometry(3.6, 1.8, 4), roofPaint, 0, H + 3.9, 0);
      roof.rotation.y = Math.PI / 4;
      // A ladder up the back
      post(g, dark, 0.05, 0.05, H + 1, -0.45, (H + 1) / 2, -2.3);
      post(g, dark, 0.05, 0.05, H + 1, 0.45, (H + 1) / 2, -2.3);
      for (let y = 0.4; y < H + 0.8; y += 0.45) box(g, wood, 0.9, 0.06, 0.06, 0, y, -2.3);
      // The zip line post at the front, with its pulley wheel and the motor that pulls you back up
      post(g, dark, 0.1, 0.12, 2.8, 0, H + 1.4, 1.9);
      const wheel = piece(g, new THREE.TorusGeometry(0.3, 0.06, 6, 12), metal, 0, H + 2.6, 2.05);
      wheel.rotation.y = Math.PI / 2;
      box(g, paint(0x3a5a7a), 0.6, 0.5, 0.5, 0.6, H + 0.45, 1.6);
      piece(g, new THREE.TorusGeometry(0.18, 0.05, 6, 10), paint(0xff6a2a), 0.6, H + 0.8, 1.6).rotation.x = Math.PI / 2;
      // A name board at the bottom of the ladder
      const c = document.createElement("canvas");
      c.width = 256; c.height = 96;
      const pen = c.getContext("2d");
      pen.fillStyle = "#3a8a5a"; pen.fillRect(0, 0, 256, 96);
      pen.fillStyle = "#ffffff"; pen.font = "bold 22px sans-serif"; pen.textAlign = "center";
      pen.fillText("ZIP LINE", 128, 34);
      pen.font = "bold 20px sans-serif"; pen.fillStyle = "#ffd23a";
      pen.fillText(st.name.toUpperCase(), 128, 70);
      const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.7, 0.06), [wood, wood, wood, wood, face, face]);
      board.position.set(1.4, 1.7, -2.6);
      g.add(board);
      post(g, dark, 0.05, 0.05, 1.6, 1.4, 0.8, -2.6);
      // The cable, all the way to the Sky Lodge
      const a = zipStationTop(st), b = lodgeZipTop();
      const va = new THREE.Vector3(a.x, a.y, a.z), vb = new THREE.Vector3(b.x, b.y, b.z);
      const cable = piece(zipGroup, new THREE.CylinderGeometry(0.035, 0.035, va.distanceTo(vb), 4), paint(0x3a3a3a), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      cable.castShadow = false;
    }
    shade(g);
    zipGroup.add(g);
  }
}

// ===== Making the island look nicer =====
// A fine speckly texture on the ground, so the grass looks grassy close up
const grassTexture = (function () {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const pen = c.getContext("2d");
  pen.fillStyle = "#f0f0f0";
  pen.fillRect(0, 0, 256, 256);
  for (let n = 0; n < 2600; n++) {
    const x = Math.random() * 256, y = Math.random() * 256, v = 190 + Math.floor(Math.random() * 65);
    pen.strokeStyle = "rgb(" + v + "," + v + "," + v + ")";
    pen.lineWidth = 1 + Math.random();
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x + (Math.random() - 0.5) * 3, y - 2 - Math.random() * 4);
    pen.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(170, 170);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
})();
// Shining ripples on the water, which slowly drift (game.js moves them)
const rippleTexture = (function () {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const pen = c.getContext("2d");
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, 256, 256);
  pen.strokeStyle = "rgba(255, 255, 255, 0.55)";
  for (let n = 0; n < 70; n++) {
    const x = Math.random() * 256, y = Math.random() * 256, w = 8 + Math.random() * 22;
    pen.lineWidth = 1 + Math.random() * 1.5;
    pen.beginPath();
    pen.arc(x, y, w, Math.PI * 1.15, Math.PI * 1.85);
    pen.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(420, 420);
  return t;
})();
landMesh.material.map = grassTexture;
landMesh.material.needsUpdate = true;
sea.material.emissive = new THREE.Color(0x6ac8f0);
sea.material.emissiveMap = rippleTexture;
sea.material.needsUpdate = true;

// Butterflies flutter about in the daytime, and fireflies glow at night, round wherever you are
const critterDot = (function () {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const pen = c.getContext("2d");
  pen.fillStyle = "#fff";
  for (const s of [-1, 1]) {
    pen.beginPath(); pen.ellipse(16 + s * 7, 12, 7, 8, s * 0.4, 0, Math.PI * 2); pen.fill();
    pen.beginPath(); pen.ellipse(16 + s * 5, 22, 4.5, 5, -s * 0.3, 0, Math.PI * 2); pen.fill();
  }
  pen.fillStyle = "#222";
  pen.fillRect(15, 8, 2, 18);
  return new THREE.CanvasTexture(c);
})();
function makeCritters(many, material) {
  const spots = new Float32Array(many * 3);
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const colours = new Float32Array(many * 3);
  const palette = [0xffd23a, 0xff8ac8, 0x6ac8ff, 0xffffff, 0xff8a3a];
  const tint = new THREE.Color();
  for (let n = 0; n < many; n++) {
    tint.setHex(palette[n % palette.length]);
    colours.set([tint.r, tint.g, tint.b], n * 3);
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  const points = new THREE.Points(shape, material);
  points.frustumCulled = false;
  points.userData.bugs = Array.from({ length: many }, function () { return { x: 0, z: 0, h: 0, ph: Math.random() * 6, set: false }; });
  scene.add(points);
  return points;
}
const butterflies = makeCritters(50, new THREE.PointsMaterial({ map: critterDot, size: 0.55, vertexColors: true, transparent: true, alphaTest: 0.4 }));
const fireflies = makeCritters(90, new THREE.PointsMaterial({ map: glowDot, size: 0.6, color: 0xfff27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
function moveCritters(points, dt, wall, far, high) {
  const spots = points.geometry.attributes.position;
  const cx = camera.position.x, cz = camera.position.z;
  points.userData.bugs.forEach(function (b, n) {
    // Ones that drift too far away come back on the other side of you
    if (!b.set || Math.abs(b.x - cx) > far || Math.abs(b.z - cz) > far) {
      b.x = cx + (Math.random() - 0.5) * far * 2;
      b.z = cz + (Math.random() - 0.5) * far * 2;
      b.h = 0.5 + Math.random() * high;
      b.set = true;
    }
    b.x += Math.sin(wall * 0.7 + b.ph) * dt * 1.2;
    b.z += Math.cos(wall * 0.5 + b.ph * 1.3) * dt * 1.2;
    const ground = groundAt(b.x, b.z);
    const away = ground < 0.5 || biomeAt(b.x, b.z);            // (none over the water, the snow, the sand or the lava)
    spots.setXYZ(n, b.x, away ? -50 : ground + b.h + Math.abs(Math.sin(wall * 6 + b.ph)) * 0.25, b.z);
  });
  spots.needsUpdate = true;
}
function updateCritters(dt, wall, dark, storm) {
  butterflies.visible = dark < 0.5 && storm < 0.3;
  fireflies.visible = dark > 0.3;
  if (butterflies.visible) moveCritters(butterflies, dt, wall, 30, 2.5);
  if (fireflies.visible) {
    fireflies.material.opacity = (dark - 0.3) / 0.7 * (0.6 + 0.4 * Math.sin(wall * 3));
    moveCritters(fireflies, dt * 0.6, wall, 35, 4);
  }
}


// ===== Lost Park: the Great Aviary and the Mosasaur Stadium =====
let jetGlint = null;
// The Great Aviary: a geodesic dome of steel struts and glass, with a big crack high up on one side
const aviary = (function () {
  const R = AVIARY.r, H = AVIARY.high, y0 = groundAt(AVIARY.x, AVIARY.z);
  const g = new THREE.Group();
  g.position.set(AVIARY.x, y0, AVIARY.z);
  const sphere = new THREE.IcosahedronGeometry(1, 5).attributes.position;
  const crackDir = new THREE.Vector3(Math.cos(AVIARY.crack) * Math.cos(0.75), Math.sin(0.75), Math.sin(AVIARY.crack) * Math.cos(0.75));
  // Is this point (on a dome of size 1) in the crack, or in the doorway?
  const broken = function (v) {
    const wobble = 0.07 * Math.sin(v.x * 31 + v.z * 17) + 0.05 * Math.sin(v.y * 23);
    return v.angleTo(crackDir) < 0.36 + wobble;
  };
  const doorway = function (v) {
    let turn = Math.atan2(v.z, v.x) - AVIARY.door;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    return Math.abs(turn) < 0.13 && v.y < 0.2;
  };
  const glass = [], edges = new Map(), stubs = [];
  const p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < sphere.count; i += 3) {
    for (let k = 0; k < 3; k++) p[k].fromBufferAttribute(sphere, i + k);
    if ((p[0].y + p[1].y + p[2].y) / 3 < -0.04) continue;          // (only the top half)
    const flat = p.map(function (v) { return new THREE.Vector3(v.x, Math.max(0, v.y), v.z); });
    const holes = flat.map(function (v) { return broken(v); });
    const door = flat.some(doorway);
    if (!holes.some(Boolean) && !door) for (const v of flat) glass.push(v.x * R, v.y * H, v.z * R);
    for (let k = 0; k < 3; k++) {
      const a = flat[k], b = flat[(k + 1) % 3];
      if ((doorway(a) || doorway(b)) && (a.y + b.y) / 2 < 0.15) continue;
      const key = [a, b].map(function (v) { return v.x.toFixed(3) + "," + v.y.toFixed(3) + "," + v.z.toFixed(3); }).sort().join("|");
      if (edges.has(key)) continue;
      const ha = broken(a), hb = broken(b);
      if (ha && hb) continue;                                       // (gone, in the crack)
      edges.set(key, true);
      if (ha || hb) stubs.push([hb ? a : b, ha ? a : b]);          // a strut snapped off half way
      else stubs.push([a, b, true]);
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(glass, 3));
  shape.computeVertexNormals();
  const pane = new THREE.Mesh(shape, new THREE.MeshPhongMaterial({ color: 0xc8ecff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, shininess: 100, specular: 0xffffff }));
  pane.renderOrder = 2;
  g.add(pane);
  // The struts: one instanced mesh, so thousands of them draw quickly
  const strut = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 5), paint(0xe8ecf0), stubs.length);
  const up = new THREE.Vector3(0, 1, 0), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  stubs.forEach(function (s, n) {
    a3.set(s[0].x * R, s[0].y * H, s[0].z * R);
    b3.set(s[1].x * R, s[1].y * H, s[1].z * R);
    if (!s[2]) b3.lerp(a3, 0.45 + 0.2 * Math.sin(n));               // (snapped part of the way along)
    helper.position.copy(a3).add(b3).multiplyScalar(0.5);
    helper.quaternion.setFromUnitVectors(up, b3.clone().sub(a3).normalize());
    helper.scale.set(1, a3.distanceTo(b3), 1);
    helper.updateMatrix();
    strut.setMatrixAt(n, helper.matrix);
  });
  helper.quaternion.identity();
  strut.castShadow = true;
  g.add(strut);
  // A ring of concrete round the bottom, and big doors (left open) with a sign over them
  const concrete = paint(0xc0bcb2), dark = paint(0x6a7078);
  piece(g, new THREE.CylinderGeometry(R + 0.4, R + 0.6, 1.2, 48, 1, true), concrete, 0, 0.4, 0).material.side = THREE.DoubleSide;
  const door = new THREE.Group();
  door.position.set(Math.cos(AVIARY.door) * R, 0, Math.sin(AVIARY.door) * R);
  door.rotation.y = -AVIARY.door + Math.PI / 2;
  for (const s of [-1, 1]) {
    box(door, concrete, 1.4, 9, 1.4, s * 5, 4.5, 0);
    box(door, dark, 3.6, 7.5, 0.2, s * 7.4, 3.75, 1.6).rotation.y = s * 0.9;       // the doors, swung open
  }
  box(door, concrete, 12, 1.6, 1.6, 0, 9.4, 0);
  const c = document.createElement("canvas");
  c.width = 512; c.height = 96;
  const pen = c.getContext("2d");
  pen.fillStyle = "#2a5a3a"; pen.fillRect(0, 0, 512, 96);
  pen.fillStyle = "#ffffff"; pen.font = "bold 48px sans-serif"; pen.textAlign = "center";
  pen.fillText("THE GREAT AVIARY", 256, 64);
  const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(10, 1.9, 0.15), [concrete, concrete, concrete, concrete, face, face]);
  sign.position.set(0, 11.2, 0.4);
  door.add(sign);
  g.add(door);
  // Tall rock perches with pterosaur nests on top, inside the dome
  const rock = paint(0x8a8478), twig = paint(0x8a6a3a);
  for (const p of AVIARY.perches) {
    const x = p.x - AVIARY.x, z = p.z - AVIARY.z;
    piece(g, new THREE.CylinderGeometry(1.4, 2.6, p.high, 7), rock, x, p.high / 2, z);
    piece(g, new THREE.CylinderGeometry(1.8, 1.2, 0.5, 8), twig, x, p.high + 0.2, z);
  }
  // A dark little gap at the bottom of one perch (the Jet wings are hidden in there...)
  const s = AVIARY.secret, back = 0.55;
  const hole = ball(g, paint(0x1a1612), 0.3, 0.42, 0.7, s.x - AVIARY.x - Math.cos(s.turn) * back, 0.3, s.z - AVIARY.z - Math.sin(s.turn) * back);
  hole.rotation.y = -s.turn;
  // ...and every now and then, something in there glints (game.js makes it flash)
  jetGlint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xffffff, transparent: true, depthWrite: false }));
  jetGlint.position.set(s.x - AVIARY.x, 0.35, s.z - AVIARY.z);
  jetGlint.scale.setScalar(0.7);
  g.add(jetGlint);
  // Bits of broken glass on the ground under the crack
  const shard = paint(0xc8ecff);
  for (let n = 0; n < 30; n++) {
    const a = AVIARY.crack + (Math.sin(n * 7.1) * 0.3), far = R * 0.62 + Math.sin(n * 3.3) * 6;
    box(g, shard, 0.6 + (n % 3) * 0.3, 0.04, 0.5, Math.cos(a) * far, 0.05, Math.sin(a) * far).rotation.y = n;
  }
  scene.add(g);
  return g;
})();

// The Mosasaur Stadium: a concrete rim round the lagoon, rows of seats, floodlights, a big screen,
// and a crane that dangles a fish over the water at feeding time
const stadium = (function () {
  const g = new THREE.Group();
  const concrete = paint(0xc8c4ba), dark = paint(0x5a6068), white = paint(0xf4f4f0);
  // The rim at the water's edge, and a railing
  for (let n = 0; n < 72; n++) {
    const t0 = n / 72 * Math.PI * 2, t1 = (n + 1) / 72 * Math.PI * 2;
    const a = stadiumSpot(t0, 1.01), b = stadiumSpot(t1, 1.01);
    const long = Math.hypot(b.x - a.x, b.z - a.z);
    const rim = box(g, concrete, long + 0.1, 1, 0.6, (a.x + b.x) / 2, 2.8, (a.z + b.z) / 2);
    rim.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    const r1 = stadiumSpot(t0, 1.035), r2 = stadiumSpot(t1, 1.035);
    const rail = box(g, dark, long + 0.1, 0.08, 0.08, (r1.x + r2.x) / 2, 4.3, (r1.z + r2.z) / 2);
    rail.rotation.y = rim.rotation.y;
    if (n % 2 === 0) post(g, dark, 0.05, 0.05, 1.1, r1.x, 3.75, r1.z);
  }
  // Rows of seats going up the stands: blue and white, all the way round
  const rows = 9, perRow = 150;
  const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.45, 0.7), paint(0xffffff), rows * perRow);
  const tint = new THREE.Color();
  let n = 0;
  for (let row = 0; row < rows; row++) {
    const e = 1.18 + row * 0.064;
    for (let k = 0; k < perRow; k++) {
      const t = k / perRow * Math.PI * 2;
      let gapTurn = t - STADIUM.feedTurn;
      gapTurn = Math.atan2(Math.sin(gapTurn), Math.cos(gapTurn));
      const s = stadiumSpot(t, e), s2 = stadiumSpot(t + 0.01, e);
      const ok = Math.abs(gapTurn) > 0.16;                       // (a gap for the steps down to the feeding platform)
      helper.position.set(s.x, groundAt(s.x, s.z) + 0.25, s.z);
      helper.rotation.set(0, -Math.atan2(s2.z - s.z, s2.x - s.x), 0);
      helper.scale.setScalar(ok ? 1 : 0.0001);
      helper.updateMatrix();
      seats.setMatrixAt(n, helper.matrix);
      seats.setColorAt(n, tint.setHex(row % 3 === 2 ? 0xffffff : (k % 12 < 6 ? 0x2a7ad8 : 0x3a8ae8)));
      n++;
    }
  }
  helper.rotation.set(0, 0, 0);
  helper.scale.setScalar(1);
  seats.castShadow = true;
  g.add(seats);
  // Four floodlight towers
  for (const t of [0.6, 2.5, 3.8, 5.7]) {
    const s = stadiumSpot(t, 1.85);
    const y = groundAt(s.x, s.z);
    post(g, dark, 0.3, 0.45, 22, s.x, y + 11, s.z);
    box(g, dark, 4, 2, 0.6, s.x, y + 22.5, s.z).rotation.y = -t;
    ball(g, paint(0xfff8d8, 0xfff0b0), 1.6, 0.8, 0.5, s.x, y + 22.5, s.z);
  }
  // A big screen at the far end
  const far = stadiumSpot(STADIUM.feedTurn + Math.PI, 1.95);
  const fy = groundAt(far.x, far.z);
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const pen = c.getContext("2d");
  pen.fillStyle = "#0a1a2a"; pen.fillRect(0, 0, 512, 256);
  pen.fillStyle = "#3ac8ff"; pen.font = "bold 54px sans-serif"; pen.textAlign = "center";
  pen.fillText("MOSASAUR", 256, 100);
  pen.fillText("STADIUM", 256, 165);
  pen.fillStyle = "#ffd23a"; pen.font = "bold 28px sans-serif";
  pen.fillText("FEEDING TIME! SPLASH ZONE!", 256, 220);
  const face = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  const screen = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 0.4), [dark, dark, dark, dark, face, face]);
  screen.position.set(far.x, fy + 12, far.z);
  screen.rotation.y = Math.atan2(STADIUM.x - far.x, STADIUM.z - far.z);
  g.add(screen);
  post(g, dark, 0.4, 0.5, 8, far.x - 4, fy + 4, far.z);
  post(g, dark, 0.4, 0.5, 8, far.x + 4, fy + 4, far.z);
  // The feeding platform: it sticks out over the water, with a crane and a fish on a hook
  const feed = stadiumSpot(STADIUM.feedTurn, 1.0), water = stadiumSpot(STADIUM.feedTurn, 0.82);
  const fg = new THREE.Group();
  fg.position.set(feed.x, 3.2, feed.z);
  fg.rotation.y = Math.atan2(water.x - feed.x, water.z - feed.z);
  box(fg, concrete, 4, 0.4, 5, 0, -0.2, 1.5);
  box(fg, paint(0xffd23a), 4, 0.06, 0.3, 0, 0.02, 3.8);
  post(fg, dark, 0.2, 0.25, 9, -1.6, 4.5, 0);
  const arm = box(fg, paint(0xffd23a), 0.4, 0.4, 9, -1.6, 9, 4);
  arm.rotation.x = 0.08;
  piece(fg, new THREE.CylinderGeometry(0.02, 0.02, 3, 4), dark, -1.6, 7.3, 8.2);
  const fish = ball(fg, paint(0xff8a3a), 0.25, 0.45, 0.15, -1.6, 5.6, 8.2);
  g.add(fg);
  shade(g);
  scene.add(g);
  return { group: g, fish: fish, fishAt: fg.localToWorld(new THREE.Vector3(-1.6, 5.6, 8.2)) };
})();

// The mosasaur: a giant sea reptile with long toothy jaws, four flippers and a fin on its tail.
// Its front points along "z". (game.js makes it swim, and leap out of the water at feeding time.)
function makeMosasaur() {
  const g = new THREE.Group();
  const back = paint(0x3a5a7a), belly = paint(0xd8e0e8), dark = paint(0x2a3a4a), tooth = paint(0xffffff);
  const body = new THREE.Group();
  g.add(body);
  [[5, 1.9], [2, 2.3], [-1.5, 2.1], [-4.5, 1.6]].forEach(function (seg) {
    ball(body, back, seg[1], seg[1] * 0.8, 2.4, 0, 0, seg[0]);
    ball(body, belly, seg[1] * 0.85, seg[1] * 0.55, 2.2, 0, -seg[1] * 0.3, seg[0]);
  });
  // The head and its snapping jaws
  const head = new THREE.Group();
  head.position.set(0, 0.3, 7);
  ball(head, back, 1.3, 0.9, 2.6, 0, 0.2, 1.6);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.3, 0);
  ball(jaw, belly, 1.1, 0.45, 2.4, 0, -0.2, 1.6);
  for (let n = 0; n < 6; n++) for (const s of [-1, 1]) piece(jaw, new THREE.ConeGeometry(0.1, 0.4, 4), tooth, s * 0.75, 0.15, 0.6 + n * 0.55);
  head.add(jaw);
  for (let n = 0; n < 6; n++) for (const s of [-1, 1]) piece(head, new THREE.ConeGeometry(0.1, 0.4, 4), tooth, s * 0.85, -0.25, 0.7 + n * 0.55).rotation.x = Math.PI;
  for (const s of [-1, 1]) {
    piece(head, ballShape, paint(0xffe23a), s * 1.05, 0.55, 0.9).scale.setScalar(0.22);
    piece(head, ballShape, dark, s * 1.15, 0.58, 0.85).scale.setScalar(0.11);
  }
  body.add(head);
  // Four flippers
  const flippers = [];
  for (const [z, size] of [[3.5, 1.4], [-2.5, 1.1]]) {
    for (const s of [-1, 1]) {
      const f = new THREE.Group();
      f.position.set(s * 1.9, -0.8, z);
      ball(f, dark, size * 1.6, 0.18, size * 0.7, s * size * 1.3, 0, 0);
      body.add(f);
      flippers.push(f);
    }
  }
  // The tail, which swishes, with its fin
  const tail = new THREE.Group();
  tail.position.set(0, 0, -6);
  ball(tail, back, 1.1, 0.9, 3.5, 0, 0, -3);
  ball(tail, back, 0.6, 0.5, 2.5, 0, 0, -7);
  const fin = box(tail, dark, 0.15, 3.6, 2.2, 0, 0.6, -9.2);
  fin.rotation.x = -0.4;
  body.add(tail);
  ball(body, dark, 0.2, 0.9, 1.6, 0, 1.9, 1);          // a little ridge on its back
  shade(g);
  return { group: g, body: body, head: head, jaw: jaw, tail: tail, flippers: flippers };
}
const mosasaur = makeMosasaur();
scene.add(mosasaur.group);

// The gateway into Lost Park, where the arm of land begins
(function () {
  const gate = parkSpot(262, 0);
  const g = new THREE.Group();
  g.position.set(gate.x, groundAt(gate.x, gate.z), gate.z);
  g.rotation.y = -PARK_ARM.a - Math.PI / 2;
  const stone = paint(0x9a8a6a), wood = paint(0x7a5a3a);
  for (const s of [-1, 1]) {
    box(g, stone, 2.4, 15, 2.4, s * 8, 7.5, 0);
    piece(g, new THREE.ConeGeometry(1.6, 2, 4), stone, s * 8, 16, 0).rotation.y = Math.PI / 4;
  }
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const pen = c.getContext("2d");
  pen.fillStyle = "#6a4a2a"; pen.fillRect(0, 0, 512, 128);
  pen.fillStyle = "#ffd23a"; pen.font = "bold 74px serif"; pen.textAlign = "center";
  pen.fillText("LOST PARK", 256, 92);
  pen.fillStyle = "rgba(40, 30, 20, 0.5)";
  for (let n = 0; n < 12; n++) pen.fillRect(n * 44, 0, 5, 30 + (n * 29) % 90);
  const face = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(14, 3.4, 0.4), [wood, wood, wood, wood, face, face]);
  sign.position.set(0, 13, 0);         // (high up, so the monorail can go underneath)
  sign.rotation.z = 0.04;
  g.add(sign);
  shade(g);
  scene.add(g);
})();


// ===== More of Lost Park =====
// A canvas sign with words on it
function signFace(lines, back, front, big) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 128;
  const pen = c.getContext("2d");
  pen.fillStyle = back; pen.fillRect(0, 0, 512, 128);
  pen.fillStyle = front; pen.textAlign = "center";
  pen.font = "bold " + (big || 54) + "px sans-serif";
  if (lines.length === 1) pen.fillText(lines[0], 256, 84);
  else { pen.fillText(lines[0], 256, 58); pen.font = "bold 34px sans-serif"; pen.fillText(lines[1], 256, 106); }
  return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) });
}
// The Visitor Centre: a big building with a glass front, a rotunda with a cracked dome, a giant
// skeleton, and a gift shop where the Turbo fins sit on a shelf
(function () {
  const V = VISITOR, hw = V.w / 2, hd = V.d / 2;
  const g = new THREE.Group();
  g.position.set(V.x, groundAt(V.x, V.z), V.z);
  g.rotation.y = -V.turn;
  const wallPaint = paint(0xe0d8c8), trim = paint(0x7a6a52), glassPaint = new THREE.MeshPhongMaterial({ color: 0x9ad0e8, transparent: true, opacity: 0.35, shininess: 90 });
  box(g, paint(0xb8b0a0), V.w, 0.3, V.d, 0, 0.15, 0);
  box(g, wallPaint, V.w, 6, 0.4, 0, 3, -hd);
  box(g, wallPaint, 0.4, 6, V.d, -hw, 3, 0);
  box(g, wallPaint, 0.4, 6, V.d, hw, 3, 0);
  // The front: big windows, and a doorway in the middle
  box(g, glassPaint, hw - 2, 5, 0.15, -(hw + 2) / 2, 2.8, hd);
  box(g, glassPaint, hw - 2, 5, 0.15, (hw + 2) / 2, 2.8, hd);
  box(g, trim, V.w, 1, 0.5, 0, 5.8, hd);
  box(g, trim, 0.4, 5.5, 0.5, -2, 2.75, hd);
  box(g, trim, 0.4, 5.5, 0.5, 2, 2.75, hd);
  // The roof, with a big hole fallen in (so light gets in)
  box(g, paint(0x8a7a62), V.w + 0.6, 0.4, V.d * 0.45, 0, 6.2, -V.d * 0.28);
  box(g, paint(0x8a7a62), V.w * 0.4, 0.4, V.d * 0.55, -V.w * 0.3, 6.2, V.d * 0.22);
  const fallen = box(g, paint(0x8a7a62), V.w * 0.35, 0.4, V.d * 0.4, V.w * 0.25, 1.5, V.d * 0.15);
  fallen.rotation.set(0.5, 0.2, 0.3);
  // The rotunda in the middle, with a cracked glass dome on top
  // (a ring of tall pillars, so you can see the skeleton inside)
  for (let n = 0; n < 10; n++) {
    const a = n / 10 * Math.PI * 2;
    post(g, wallPaint, 0.35, 0.4, 8, Math.cos(a) * 5, 4, -2 + Math.sin(a) * 5);
  }
  piece(g, new THREE.TorusGeometry(5, 0.4, 6, 24), trim, 0, 8, -2).rotation.x = Math.PI / 2;
  const dome = piece(g, new THREE.SphereGeometry(5.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), glassPaint, 0, 8, -2);
  dome.material = glassPaint.clone();
  dome.material.side = THREE.DoubleSide;
  // The big sign over the door
  const face = signFace(["LOST PARK", "VISITOR CENTRE"], "#2a5a3a", "#ffd23a");
  const sign = new THREE.Mesh(new THREE.BoxGeometry(10, 2.4, 0.2), [trim, trim, trim, trim, face, face]);
  sign.position.set(0, 7.6, hd + 0.3);
  sign.rotation.z = -0.05;
  g.add(sign);
  // A giant skeleton in the rotunda: a T. rex made of bones
  const bone = paint(0xf0e8d4), sk = new THREE.Group();
  sk.position.set(0, 0.3, -2);
  sk.rotation.y = 0.6;
  for (const s of [-1, 1]) {
    post(sk, bone, 0.15, 0.18, 2.6, s * 0.7, 1.3, 0.6);
    post(sk, bone, 0.15, 0.18, 2.4, s * 0.7, 3.4, 0.4).rotation.x = 0.4;
  }
  for (let n = 0; n < 10; n++) ball(sk, bone, 0.3, 0.3, 0.3, 0, 4.6 + Math.sin(n * 0.3) * 0.3, 1.8 - n * 0.55);       // the backbone
  for (let n = 0; n < 6; n++) {
    const rib = piece(sk, new THREE.TorusGeometry(0.75, 0.06, 4, 10, Math.PI), bone, 0, 4.4, 0.6 - n * 0.35);
    rib.rotation.set(0, Math.PI / 2, Math.PI);
  }
  for (let n = 0; n < 8; n++) ball(sk, bone, 0.22 - n * 0.02, 0.22 - n * 0.02, 0.3, 0, 4.3 - n * 0.35, 2.2 + n * 0.55);  // the tail
  const skull = new THREE.Group();
  skull.position.set(0, 4.9, -3.6);
  ball(skull, bone, 0.6, 0.55, 1.1, 0, 0, 0);
  ball(skull, paint(0x2a2620), 0.15, 0.15, 0.15, 0.45, 0.2, -0.2);
  ball(skull, paint(0x2a2620), 0.15, 0.15, 0.15, -0.45, 0.2, -0.2);
  for (let n = 0; n < 6; n++) piece(skull, new THREE.ConeGeometry(0.06, 0.25, 4), bone, (n % 2 ? 0.4 : -0.4), -0.5, -0.9 + n * 0.25).rotation.x = Math.PI;
  sk.add(skull);
  g.add(sk);
  // The gift shop corner: a counter, shelves of toy dinosaurs, and a rack of old snorkels and fins
  box(g, trim, 5, 1.1, 1.2, hw - 4, 0.55, hd - 4);
  box(g, trim, 0.3, 3.5, 4, hw - 0.6, 1.75, -hd + 3.5);
  for (let n = 0; n < 3; n++) {
    box(g, trim, 0.9, 0.08, 4, hw - 0.9, 0.8 + n * 1.1, -hd + 3.5);
    for (let k = 0; k < 5; k++) ball(g, paint([0x4ab84a, 0xff8a3a, 0x3a8ad8, 0xd84a8a, 0xffd23a][(n + k) % 5]), 0.18, 0.15, 0.25, hw - 0.9, 1.0 + n * 1.1, -hd + 1.9 + k * 0.8);
  }
  shade(g);
  scene.add(g);
})();

// The Petting Zoo: a low fence, some hay, a trough and a sign (game.js makes the babies walk about)
(function () {
  const Z = ZOO, h = Z.half;
  const wood = paint(0xc8843a), dark = paint(0x8a5a2a);
  const y0 = groundAt(Z.x, Z.z);
  const sides = [[[-h, -h], [h, -h]], [[-h, h], [h, h]], [[-h, -h], [-h, h]], [[h, -h], [h, -1.5]], [[h, 1.5], [h, h]]];
  for (const [[ax, az], [bx, bz]] of sides) {
    const long = Math.hypot(bx - ax, bz - az), count = Math.round(long / 1.5);
    for (let n = 0; n <= count; n++) post(scene, dark, 0.08, 0.1, 1.2, Z.x + ax + (bx - ax) * n / count, y0 + 0.6, Z.z + az + (bz - az) * n / count);
    for (const high of [0.4, 0.9]) box(scene, wood, Math.abs(bx - ax) + 0.1, 0.1, Math.abs(bz - az) + 0.1, Z.x + (ax + bx) / 2, y0 + high, Z.z + (az + bz) / 2);
  }
  piece(scene, new THREE.CylinderGeometry(h * 1.15, h * 1.15, 0.05, 16), paint(0xe0c878), Z.x, y0 + 0.03, Z.z);
  for (let n = 0; n < 3; n++) box(scene, paint(0xd8b85a), 1.2, 0.8, 0.8, Z.x - 5 + n * 1.3, y0 + 0.4, Z.z - 6.5);
  box(scene, dark, 2.4, 0.5, 0.8, Z.x - 5, y0 + 0.25, Z.z + 6);
  box(scene, paint(0x5ab8e8), 2.1, 0.05, 0.55, Z.x - 5, y0 + 0.5, Z.z + 6);
  const face = signFace(["PETTING ZOO", "BE GENTLE!"], "#ffd23a", "#6a3a1a");
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3, 0.75, 0.1), [dark, dark, dark, dark, face, face]);
  sign.position.set(Z.x + h + 0.8, y0 + 2.1, Z.z + 2.6);
  sign.rotation.y = Math.PI / 2;
  scene.add(sign);
  post(scene, dark, 0.06, 0.06, 2, Z.x + h + 0.8, y0 + 1, Z.z + 2.6);
})();

// The Dino Carousel: a spinning roundabout with dinosaurs to ride, under a stripy roof
const carousel = (function () {
  const C = CAROUSEL;
  const g = new THREE.Group();
  g.position.set(C.x, groundAt(C.x, C.z), C.z);
  piece(g, new THREE.CylinderGeometry(C.r + 0.5, C.r + 0.7, 0.5, 24), paint(0xd8d0c0), 0, 0.25, 0);
  const spin = new THREE.Group();
  spin.position.y = 0.5;
  g.add(spin);
  piece(spin, new THREE.CylinderGeometry(C.r, C.r, 0.3, 24), paint(0xc84a5a), 0, 0.15, 0);
  piece(spin, new THREE.CylinderGeometry(0.5, 0.5, 5, 10), paint(0xffd23a), 0, 2.8, 0);
  // the stripy roof
  const stripes = [0xff5a5a, 0xffffff];
  for (let n = 0; n < 12; n++) {
    const wedge = piece(spin, new THREE.ConeGeometry(C.r + 0.8, 2.2, 3, 1, true, n / 12 * Math.PI * 2, Math.PI * 2 / 12), paint(stripes[n % 2]), 0, 6.4, 0);
    wedge.material.side = THREE.DoubleSide;
  }
  const riders = [];
  const colours = [0x4ab84a, 0xff8a3a, 0x3a8ad8, 0xd84a8a, 0xffd23a, 0x8a5ac8];
  for (let n = 0; n < 6; n++) {
    const a = n / 6 * Math.PI * 2;
    const seat = new THREE.Group();
    seat.position.set(Math.cos(a) * (C.r - 1.4), 1.4, Math.sin(a) * (C.r - 1.4));
    seat.rotation.y = -a;
    post(seat, paint(0xf0e0a0), 0.05, 0.05, 4.4, 0, 1.6, 0);
    // a chunky little toy dinosaur
    const col = paint(colours[n]);
    ball(seat, col, 0.45, 0.4, 0.8, 0, 0, 0);
    ball(seat, col, 0.25, 0.25, 0.35, 0, 0.55, -0.85);
    post(seat, col, 0.12, 0.18, 0.6, 0, 0.3, -0.55).rotation.x = 0.7;
    ball(seat, col, 0.12, 0.12, 0.6, 0, 0.1, 0.9);
    for (const s of [-1, 1]) post(seat, col, 0.08, 0.1, 0.6, s * 0.25, -0.4, 0);
    spin.add(seat);
    riders.push(seat);
  }
  const face = signFace(["DINO CAROUSEL"], "#c84a5a", "#ffffff", 50);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 0.1), [paint(0xffd23a), paint(0xffd23a), paint(0xffd23a), paint(0xffd23a), face, face]);
  const front = Math.atan2(parkSpot(285, 0).z - C.z, parkSpot(285, 0).x - C.x);
  sign.position.set(Math.cos(front) * (C.r + 2), 2.8, Math.sin(front) * (C.r + 2));
  sign.rotation.y = Math.PI / 2 - front;
  g.add(sign);
  post(g, paint(0x8a5a2a), 0.07, 0.07, 2.4, Math.cos(front) * (C.r + 2), 1.2, Math.sin(front) * (C.r + 2));
  shade(g);
  scene.add(g);
  return { group: g, spin: spin, riders: riders };
})();

// The ice cream stand: a little cart with a stripy umbrella
(function () {
  const I = ICECREAM, y0 = groundAt(I.x, I.z);
  const g = new THREE.Group();
  g.position.set(I.x, y0, I.z);
  box(g, paint(0xffc8e0), 2.4, 1.2, 1.2, 0, 0.9, 0);
  box(g, paint(0xffffff), 2.5, 0.12, 1.3, 0, 1.55, 0);
  for (const s of [-1, 1]) piece(g, new THREE.TorusGeometry(0.35, 0.08, 6, 12), paint(0x3a3a3a), s * 0.9, 0.35, 0.65);
  post(g, paint(0xd8d8d8), 0.05, 0.05, 2.4, 0, 2.6, 0);
  for (let n = 0; n < 8; n++) {
    const w = piece(g, new THREE.ConeGeometry(1.8, 0.7, 3, 1, true, n / 8 * Math.PI * 2, Math.PI / 4), paint(n % 2 ? 0xff8ac8 : 0xffffff), 0, 3.9, 0);
    w.material.side = THREE.DoubleSide;
  }
  for (let n = 0; n < 3; n++) {
    piece(g, new THREE.ConeGeometry(0.12, 0.35, 6), paint(0xd8a060), -0.6 + n * 0.6, 1.8, 0).rotation.x = Math.PI;
    ball(g, paint([0xff8ac8, 0xfff0c8, 0x8a5a3a][n]), 0.15, 0.15, 0.15, -0.6 + n * 0.6, 2.0, 0);
  }
  shade(g);
  scene.add(g);
})();

// ===== Under the sea =====
// Rainbow Reef: corals of every colour, swaying kelp, and a giant clam
(function () {
  const roll = seeded(321);
  const colours = [0xff6a8a, 0xffa03a, 0xffd23a, 0x9a5ae8, 0x3ac8d8, 0xff4a4a, 0x6ae86a];
  for (let n = 0; n < 70; n++) {
    const a = roll() * Math.PI * 2, far = Math.sqrt(roll()) * REEF.r;
    const x = REEF.x + Math.cos(a) * far, z = REEF.z + Math.sin(a) * far, y = groundAt(x, z);
    const col = paint(colours[n % colours.length], new THREE.Color(colours[n % colours.length]).multiplyScalar(0.25).getHex());
    const kind = n % 4;
    if (kind === 0) {
      // branchy coral
      for (let k = 0; k < 4; k++) post(scene, col, 0.08, 0.14, 1 + roll() * 1.5, x + (roll() - 0.5) * 0.6, y + 0.6, z + (roll() - 0.5) * 0.6).rotation.set((roll() - 0.5) * 0.8, 0, (roll() - 0.5) * 0.8);
    } else if (kind === 1) {
      ball(scene, col, 0.6 + roll() * 0.6, 0.4 + roll() * 0.4, 0.6 + roll() * 0.6, x, y + 0.2, z);          // brain coral
    } else if (kind === 2) {
      // tall kelp
      piece(scene, new THREE.CylinderGeometry(0.06, 0.1, 3 + roll() * 3, 4), paint(0x3a8a3a), x, y + 2, z).rotation.z = (roll() - 0.5) * 0.3;
    } else {
      piece(scene, new THREE.ConeGeometry(0.4, 1.2, 6, 1, true), col, x, y + 0.6, z).material.side = THREE.DoubleSide;    // tube coral
    }
  }
  // A giant clam
  const cy = groundAt(REEF.x, REEF.z);
  ball(scene, paint(0x9a8ab8), 1.4, 0.4, 1.1, REEF.x, cy + 0.3, REEF.z);
  const lid = ball(scene, paint(0xb8a8d8), 1.4, 0.35, 1.1, REEF.x, cy + 0.8, REEF.z - 0.6);
  lid.rotation.x = -0.6;
})();
// The Sunken Ferry: the old park ferry, lying on the sea floor, with a hole in its side
(function () {
  const F = FERRY, y0 = groundAt(F.x, F.z);
  const hull = paint(0xe8e8e0), red = paint(0xb83a2a), rust = paint(0x8a5a3a), dark = paint(0x3a4a4a);
  const g = new THREE.Group();
  g.position.set(F.x, y0, F.z);
  g.rotation.z = 0.08;
  box(g, red, F.long, 0.4, F.wide, 0, 0.2, 0);                                   // the bottom
  box(g, hull, F.long, 3.2, 0.3, 0, 1.8, -F.wide / 2);
  box(g, hull, F.long / 2 - 2.5, 3.2, 0.3, -F.long / 4 - 1.25, 1.8, F.wide / 2);  // (the side with the hole)
  box(g, hull, F.long / 2 - 2.5, 3.2, 0.3, F.long / 4 + 1.25, 1.8, F.wide / 2);
  box(g, hull, 0.3, 3.2, F.wide, -F.long / 2, 1.8, 0);
  box(g, hull, 0.3, 3.2, F.wide, F.long / 2, 1.8, 0);
  box(g, red, F.long, 0.4, 0.4, 0, 3.4, F.wide / 2);
  box(g, red, F.long, 0.4, 0.4, 0, 3.4, -F.wide / 2);
  // The cabin on top, tipped over a bit, and a funnel
  const cabin = box(g, hull, 9, 2.4, 5, -3, 4.6, 0);
  cabin.rotation.z = -0.1;
  for (let n = 0; n < 4; n++) box(g, dark, 1.2, 0.8, 5.05, -6 + n * 2, 4.9, 0);
  piece(g, new THREE.CylinderGeometry(0.8, 0.9, 2.2, 10), red, 4, 5, 0).rotation.z = 0.3;
  for (let n = 0; n < 6; n++) box(g, rust, 0.6 + n * 0.2, 0.3, 0.05, -12 + n * 4, 1 + (n % 2), -F.wide / 2 - 0.17);
  const face = signFace(["LOST PARK FERRY"], "#e8e8e0", "#2a5a8a", 46);
  const name = new THREE.Mesh(new THREE.BoxGeometry(8, 1.2, 0.05), [hull, hull, hull, hull, face, face]);
  name.position.set(-8, 2.6, -F.wide / 2 - 0.2);
  name.rotation.y = Math.PI;
  g.add(name);
  shade(g);
  scene.add(g);
})();
// The Glowing Grotto: a rocky islet with a cave underneath, full of glowing blue crystals
const grottoGlows = [];
(function () {
  const G = GROTTO, y0 = groundAt(G.x, G.z);
  const rock = paint(0x5a5a62);
  const g = new THREE.Group();
  g.position.set(G.x, y0, G.z);
  // a ring of big rocks, with a gap for the way in, and a rocky roof that pokes out of the water
  for (let n = 0; n < 16; n++) {
    const a = n / 16 * Math.PI * 2;
    let off = a - G.door;
    off = Math.atan2(Math.sin(off), Math.cos(off));
    if (Math.abs(off) < 0.32) continue;
    const r = piece(g, new THREE.DodecahedronGeometry(2.4 + (n % 3) * 0.5, 0), rock, Math.cos(a) * G.r, 3.5, Math.sin(a) * G.r);
    r.scale.set(1, 2, 1);
    r.rotation.set(n, n * 2, 0);
  }
  const roof = piece(g, new THREE.SphereGeometry(G.r + 2, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), rock, 0, 6, 0);
  roof.scale.y = 0.45;
  roof.material = rock.clone();
  roof.material.side = THREE.DoubleSide;
  // glowing crystals inside
  for (let n = 0; n < 9; n++) {
    const a = n * 0.7, far = 3 + (n % 3) * 2;
    const c = piece(g, new THREE.OctahedronGeometry(0.5 + (n % 2) * 0.3, 0), new THREE.MeshPhongMaterial({ color: 0x6ae8ff, emissive: 0x2a8aaa, shininess: 120 }), Math.cos(a) * far, 0.6, Math.sin(a) * far);
    c.scale.y = 2;
    grottoGlows.push(c);
  }
  shade(g);
  scene.add(g);
})();
// Little fish that swim round and round the reef (game.js moves them)
const reefFish = (function () {
  const many = 60;
  const mesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.5, 5), new THREE.MeshLambertMaterial({ color: 0xffffff }), many);
  const tint = new THREE.Color();
  const palette = [0xffd23a, 0xff6a3a, 0x3ac8ff, 0xff8ac8, 0x8aff6a];
  for (let n = 0; n < many; n++) mesh.setColorAt(n, tint.setHex(palette[n % palette.length]));
  mesh.frustumCulled = false;
  scene.add(mesh);
  return mesh;
})();


// ===== The underground maintenance tunnels =====
// Concrete tunnels with pipes along the walls and lamps in the ceiling, round rooms where they
// meet, ladders up to the four secret hatches, and some special rooms.
const under = (function () {
  const Y = UNDER_Y, W = TUNNEL_W, H = TUNNEL_H;
  const g = new THREE.Group();
  const concrete = paint(0x8a8880), floorPaint = paint(0x5a5a58), dark = paint(0x4a4a4c), stripe = paint(0xffc81a);
  const pipe = paint(0x6a8a6a), pipe2 = paint(0xa8603a);
  const lampSpots = [];
  // Which way each tunnel leaves each room
  const exits = {};
  for (const [a, b] of UNDER_LINKS) {
    const na = UNDER_NODES[a], nb = UNDER_NODES[b];
    (exits[a] = exits[a] || []).push(Math.atan2(nb.z - na.z, nb.x - na.x));
    (exits[b] = exits[b] || []).push(Math.atan2(na.z - nb.z, na.x - nb.x));
  }
  // The tunnels
  for (const [a, b] of UNDER_LINKS) {
    const na = UNDER_NODES[a], nb = UNDER_NODES[b];
    const dx = nb.x - na.x, dz = nb.z - na.z, long = Math.hypot(dx, dz);
    const start = na.r - 0.4, end = long - nb.r + 0.4, len = end - start;
    const t = new THREE.Group();
    t.position.set(na.x + dx / long * (start + len / 2), Y, na.z + dz / long * (start + len / 2));
    t.rotation.y = -Math.atan2(dz, dx);
    box(t, floorPaint, len, 0.2, W, 0, -0.1, 0);
    box(t, concrete, len, 0.3, W + 0.6, 0, H + 0.15, 0);
    for (const s of [-1, 1]) {
      box(t, concrete, len, H, 0.3, 0, H / 2, s * (W / 2 + 0.15));
      box(t, stripe, len, 0.02, 0.12, 0, 0.01, s * (W / 2 - 0.25));
      const p = piece(t, new THREE.CylinderGeometry(0.12, 0.12, len, 6), s > 0 ? pipe : pipe2, 0, H - 0.5, s * (W / 2 - 0.2));
      p.rotation.z = Math.PI / 2;
    }
    t.updateMatrixWorld();
    for (let d = 4; d < len; d += 9) lampSpots.push(t.localToWorld(new THREE.Vector3(d - len / 2, H - 0.05, 0)));
    g.add(t);
  }
  // The rooms where tunnels meet: a floor, a ceiling, and a ring of wall with gaps for the tunnels
  for (const id in UNDER_NODES) {
    const n = UNDER_NODES[id];
    const wallPaint = id === "cold" ? paint(0xb8d0e0) : id === "lab" ? paint(0xd8e0d8) : concrete;
    piece(g, new THREE.CylinderGeometry(n.r, n.r, 0.2, 24), floorPaint, n.x, Y - 0.1, n.z);
    piece(g, new THREE.CylinderGeometry(n.r + 0.3, n.r + 0.3, 0.3, 24), concrete, n.x, Y + H + 0.15, n.z);
    const count = Math.ceil(n.r * Math.PI * 2 / 1.1);
    const gapTurn = Math.asin(Math.min(1, (W / 2 + 0.15) / n.r));
    for (let k = 0; k < count; k++) {
      const a = (k + 0.5) / count * Math.PI * 2;
      if ((exits[id] || []).some(function (e) { return Math.abs(Math.atan2(Math.sin(a - e), Math.cos(a - e))) < gapTurn + Math.PI / count; })) continue;
      const panel = box(g, wallPaint, 0.3, H, n.r * Math.PI * 2 / count + 0.05, n.x + Math.cos(a) * (n.r + 0.15), Y + H / 2, n.z + Math.sin(a) * (n.r + 0.15));
      panel.rotation.y = -a;
    }
    lampSpots.push(new THREE.Vector3(n.x, Y + H - 0.05, n.z));
    if (n.hatch || n.bunker || n.secret) {
      // A ladder going up into a dark shaft
      for (const s of [-0.3, 0.3]) post(g, dark, 0.04, 0.04, H + 4, n.x + s, Y + (H + 4) / 2, n.z + n.r - 0.6);
      for (let y = 0.3; y < H + 4; y += 0.35) box(g, dark, 0.6, 0.04, 0.04, n.x, Y + y, n.z + n.r - 0.6);
      const shaft = piece(g, new THREE.CylinderGeometry(0.8, 0.8, 6, 10, 1, true), paint(0x1a1a1c), n.x, Y + H + 3, n.z + n.r - 0.6);
      shaft.material = shaft.material.clone();
      shaft.material.side = THREE.BackSide;
    }
  }
  // Lamps along the ceilings (all in one instanced mesh)
  const lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: 0xfff2c8 }), lampSpots.length);
  lampSpots.forEach(function (p, n) {
    helper.position.copy(p);
    helper.rotation.set(0, 0, 0);
    helper.scale.setScalar(1);
    helper.updateMatrix();
    lamps.setMatrixAt(n, helper.matrix);
  });
  g.add(lamps);

  // ----- The special rooms -----
  const room = function (id) { const n = UNDER_NODES[id]; const r = new THREE.Group(); r.position.set(n.x, Y, n.z); g.add(r); return r; };
  const screen = function (lines, colour) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 160;
    const pen = c.getContext("2d");
    pen.fillStyle = "#0a141a"; pen.fillRect(0, 0, 256, 160);
    pen.fillStyle = colour || "#4aff8a"; pen.font = "bold 22px monospace";
    lines.forEach(function (l, n) { pen.fillText(l, 12, 36 + n * 30); });
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
  };
  // The Central Hub: a big map of the tunnels, and benches
  (function () {
    const r = room("hub");
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const pen = c.getContext("2d");
    pen.fillStyle = "#1a2a3a"; pen.fillRect(0, 0, 256, 256);
    pen.fillStyle = "#ffd23a"; pen.font = "bold 18px sans-serif"; pen.fillText("TUNNEL MAP", 74, 24);
    pen.strokeStyle = "#ff8a3a"; pen.lineWidth = 3;
    const m = function (n) { return [128 + n.x / 3.6, 140 + n.z / 3.6]; };
    for (const [a, b] of UNDER_LINKS) { const p = m(UNDER_NODES[a]), q = m(UNDER_NODES[b]); pen.beginPath(); pen.moveTo(p[0], p[1]); pen.lineTo(q[0], q[1]); pen.stroke(); }
    pen.fillStyle = "#ffffff";
    for (const id in UNDER_NODES) { if (UNDER_NODES[id].secret || UNDER_NODES[id].bunker) continue; const p = m(UNDER_NODES[id]); pen.fillRect(p[0] - 3, p[1] - 3, 6, 6); }
    pen.fillStyle = "#ff4a4a"; pen.font = "bold 12px sans-serif";
    const lab = m(UNDER_NODES.lab); pen.fillText("RESTRICTED", lab[0] - 30, lab[1] - 8);
    const face = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) });
    const board = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 0.1), [dark, dark, dark, dark, face, face]);
    board.position.set(0, 2, -UNDER_NODES.hub.r + 0.5);
    r.add(board);
    for (const a of [0.6, 2.5, 4.0]) box(r, paint(0x7a5a3a), 2.4, 0.12, 0.6, Math.cos(a) * 6, 0.5, Math.sin(a) * 6).rotation.y = -a + Math.PI / 2;
  })();
  // The Generator Room: three huge humming generators with spinning wheels
  const wheels = [];
  (function () {
    const r = room("generator");
    for (let n = 0; n < 3; n++) {
      const a = n * 2.1 + 0.4, x = Math.cos(a) * 5, z = Math.sin(a) * 5;
      piece(r, new THREE.CylinderGeometry(1.4, 1.6, 2.8, 14), paint(0x3a6a8a), x, 1.4, z);
      box(r, stripe, 3.4, 0.2, 3.4, x, 0.1, z);
      const wheel = piece(r, new THREE.TorusGeometry(0.9, 0.18, 6, 16), paint(0xd8d8d8), x, 3.1, z);
      wheel.rotation.x = Math.PI / 2;
      wheels.push(wheel);
      ball(r, new THREE.MeshBasicMaterial({ color: n === 1 ? 0xff4a3a : 0x4aff6a }), 0.12, 0.12, 0.12, x + 1.5, 2, z);
    }
  })();
  // Cold Storage: frosty crates and icicles
  (function () {
    const r = room("cold");
    for (let n = 0; n < 9; n++) {
      const a = n * 0.7, far = 3 + (n % 3) * 1.5;
      piece(r, new THREE.ConeGeometry(0.15, 0.8, 5), paint(0xd8f4ff), Math.cos(a) * far, H - 0.4, Math.sin(a) * far).rotation.x = Math.PI;
    }
    for (let n = 0; n < 5; n++) box(r, paint(0x6a7a5a), 1, 0.9, 1, -4 + n * 2, 0.45, -5.5 + (n % 2) * 0.6);
  })();
  // The Control Room: desks of old computer screens (the keycard is on one desk)
  (function () {
    const r = room("control");
    const lines = [["SECURITY: OFF", "CAMERAS: 0/48", "POWER: LOW"], ["HYBRID LAB", "TITAN PROJECT", "KEYCARD ONLY"], ["MONORAIL: ???", "AVIARY: CRACKED", "MOSASAUR: FED?"]];
    for (let n = 0; n < 3; n++) {
      const a = Math.PI + (n - 1) * 0.7;
      const desk = new THREE.Group();
      desk.position.set(Math.cos(a) * 4, 0, Math.sin(a) * 4);
      desk.rotation.y = -a - Math.PI / 2;
      box(desk, dark, 2.4, 0.1, 1, 0, 0.95, 0);
      box(desk, dark, 0.1, 0.9, 0.9, -1.1, 0.45, 0);
      box(desk, dark, 0.1, 0.9, 0.9, 1.1, 0.45, 0);
      const mon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.08), [dark, dark, dark, dark, screen(lines[n], n === 1 ? "#ff6a4a" : "#4aff8a"), dark]);
      mon.position.set(0, 1.5, -0.3);
      desk.add(mon);
      r.add(desk);
    }
    box(r, dark, 2, 0.1, 1, 2, 0.95, 0);                  // (the desk the keycard is on)
    box(r, dark, 0.1, 0.9, 0.9, 1.1, 0.45, 0);
    box(r, dark, 0.1, 0.9, 0.9, 2.9, 0.45, 0);
  })();
  // The Hybrid Lab: tanks of glowing green liquid, warning signs, and the incubator with the egg
  const labGlow = [];
  (function () {
    const r = room("lab");
    for (let n = 0; n < 5; n++) {
      const a = n / 5 * Math.PI * 2 + 0.3;
      const x = Math.cos(a) * 6.5, z = Math.sin(a) * 6.5;
      piece(r, new THREE.CylinderGeometry(0.9, 0.9, 0.4, 12), dark, x, 0.2, z);
      const tank = piece(r, new THREE.CylinderGeometry(0.85, 0.85, 2.6, 12), new THREE.MeshPhongMaterial({ color: 0x4aff8a, emissive: 0x1a6a2a, transparent: true, opacity: 0.55, shininess: 100 }), x, 1.7, z);
      labGlow.push(tank);
      ball(r, paint(0x2a3a2a), 0.4, 0.6, 0.3, x, 1.6, z);         // a shadowy shape floating inside...
      piece(r, new THREE.CylinderGeometry(0.9, 0.9, 0.3, 12), dark, x, 3.1, z);
    }
    // The incubator in the middle
    piece(r, new THREE.CylinderGeometry(1, 1.2, 0.9, 14), paint(0xc8ccd0), 0, 0.45, 0);
    const dome = piece(r, new THREE.SphereGeometry(0.9, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xffd8d8, transparent: true, opacity: 0.25 }), 0, 0.9, 0);
    dome.renderOrder = 3;
    const eggLight = new THREE.PointLight(0xff4a2a, 1.2, 9);
    eggLight.position.set(0, 1.6, 0);
    r.add(eggLight);
    labGlow.push(eggLight);
    // Warning signs
    const sign = screen(["!! DANGER !!", "HYBRID", "TITAN PROJECT"], "#ffd23a");
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 0.08), [dark, dark, dark, dark, sign, sign]);
    s.position.set(0, 2.4, -UNDER_NODES.lab.r + 0.4);
    r.add(s);
  })();
  // The Hybrid Lab's locked door (it slides away when you swipe the keycard)
  const door = new THREE.Group();
  door.position.set(LAB_DOOR.x, Y, LAB_DOOR.z);
  door.rotation.y = -LAB_DOOR.turn;
  box(door, paint(0xb8bcc0), 0.3, H, W + 0.4, 0, H / 2, 0);
  for (let n = 0; n < 5; n++) box(door, n % 2 ? stripe : dark, 0.32, 0.3, W + 0.42, 0, 0.4 + n * 0.3, 0);
  box(door, new THREE.MeshBasicMaterial({ color: 0xff3a2a }), 0.34, 0.25, 0.25, 0, 1.5, W / 2 - 0.3);
  g.add(door);
  shade(g);
  scene.add(g);
  return { group: g, wheels: wheels, labGlow: labGlow, door: door };
})();
// The four secret hatches up on the surface: small, rusty, and half hidden in the grass
(function () {
  for (const id in UNDER_NODES) {
    const n = UNDER_NODES[id];
    if (!n.hatch) continue;
    const y = groundAt(n.x, n.z) + (id === "visitor" ? 0.31 : 0.02);
    box(scene, paint(0x5a4a3a), 0.9, 0.05, 0.9, n.x, y, n.z);
    box(scene, paint(0x3a2e24), 0.7, 0.06, 0.08, n.x, y + 0.01, n.z);
    piece(scene, new THREE.TorusGeometry(0.1, 0.025, 4, 8), paint(0x3a3a3a), n.x + 0.25, y + 0.04, n.z).rotation.x = Math.PI / 2;
  }
})();


// ===== Treetop Dock and its motorboat =====
(function () {
  const plank = paint(0xa87a4a), dark = paint(0x6a4a2a), rope = paint(0xd8c890);
  const g = new THREE.Group();
  g.position.set(DOCK.x, 0, DOCK.z);
  g.rotation.y = -DOCK.turn;                          // (so "x" runs out along the dock)
  const Y = DOCK.y;
  // The walkway and the wide end, plank by plank
  for (let u = -7; u < DOCK.long; u += 0.55) {
    const wide = u > DOCK.long - 5 ? 12 : DOCK.wide;
    box(g, (Math.round(u / 0.55) % 3) ? plank : paint(0x9a6e42), 0.5, 0.12, wide, u + 0.25, Y - 0.06, 0);
  }
  // Posts going down into the water
  for (let u = -4; u < DOCK.long; u += 3.5) {
    for (const v of [-1, 1]) post(g, dark, 0.14, 0.16, 9, u, Y - 4.5, v * (DOCK.wide / 2 + 0.1));
  }
  for (const v of [-6, -3, 3, 6]) post(g, dark, 0.14, 0.16, 9, DOCK.long - 0.3, Y - 4.5, v);
  // Bollards with ropes, tyres hanging off the side, and lamp posts at the end
  for (const v of [-5.5, 5.5]) {
    post(g, dark, 0.18, 0.2, 0.6, DOCK.long - 4.5, Y + 0.3, v);
    piece(g, new THREE.TorusGeometry(0.22, 0.05, 5, 10), rope, DOCK.long - 4.5, Y + 0.45, v).rotation.x = Math.PI / 2;
    post(g, paint(0x3a3a3a), 0.06, 0.06, 3, DOCK.long - 0.5, Y + 1.5, v);
    ball(g, paint(0xfff2b0, 0xffd860), 0.22, 0.22, 0.22, DOCK.long - 0.5, Y + 3.1, v);
  }
  for (let u = 2; u < DOCK.long - 6; u += 6) {
    const tyre = piece(g, new THREE.TorusGeometry(0.35, 0.12, 6, 12), paint(0x1a1a1a), u, Y - 0.6, DOCK.wide / 2 + 0.25);
    tyre.rotation.y = Math.PI / 2;
  }
  // The sign where the dock starts
  const face = signFace(["TREETOP DOCK"], "#2a6a9a", "#ffffff", 56);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.1), [dark, dark, dark, dark, face, face]);
  sign.position.set(-6.5, Y + 2.2, 2.4);
  sign.rotation.y = Math.PI / 2;
  g.add(sign);
  post(g, dark, 0.07, 0.07, 2.4, -6.5, Y + 1, 2.4);
  // A bench to sit and watch the sea, and a box of fishing rods
  box(g, plank, 2, 0.1, 0.5, DOCK.long - 2, Y + 0.45, -4.6);
  box(g, dark, 1, 0.5, 0.6, DOCK.long - 2.5, Y + 0.25, 4.6);
  for (let n = 0; n < 3; n++) post(g, paint(0x8a6a3a), 0.02, 0.02, 2.2, DOCK.long - 2.8 + n * 0.3, Y + 1.3, 4.6).rotation.z = 0.25;
  shade(g);
  scene.add(g);
})();
// Buoys bobbing in the water round the dock (game.js bobs them)
const buoys = [];
for (let n = 0; n < 5; n++) {
  const p = dockSpot(DOCK.long + 8 + n * 9, (n % 2 ? 1 : -1) * (8 + n * 3));
  const b = new THREE.Group();
  b.position.set(p.x, 0, p.z);
  ball(b, paint(n % 2 ? 0xff4a3a : 0xffffff), 0.5, 0.5, 0.5, 0, 0.1, 0);
  post(b, paint(0xff4a3a), 0.05, 0.05, 1, 0, 0.8, 0);
  scene.add(b);
  buoys.push(b);
}
// The motorboat: a white hull with a red stripe, a windscreen, seats and an outboard motor at the back.
// Its front points along -z (the way you look when you sit in it).
const boatModel = (function () {
  const g = new THREE.Group();
  const white = paint(0xf4f4f0), red = paint(0xd8442e);
  box(g, white, 2.2, 0.9, 5, 0, 0.25, 0.3);
  const nose = piece(g, new THREE.ConeGeometry(1.15, 2, 4), white, 0, 0.25, -3.1);
  nose.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
  nose.scale.set(1, 1, 0.6);
  box(g, red, 2.25, 0.18, 5, 0, 0.45, 0.3);
  box(g, paint(0x8a6a4a), 1.9, 0.08, 4.4, 0, 0.62, 0.4);                // the floor inside
  box(g, new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.4 }), 1.8, 0.6, 0.06, 0, 1.0, -1.2).rotation.x = -0.4;
  box(g, paint(0x3a5a8a), 1.6, 0.4, 0.6, 0, 0.85, 0.6);                  // the seat
  box(g, paint(0x2a2a2a), 0.5, 0.9, 0.6, 0, 0.7, 3);                     // the outboard motor
  box(g, paint(0x2a2a2a), 0.12, 0.8, 0.12, 0, 0.0, 3.1);
  shade(g);
  scene.add(g);
  return g;
})();


// ===== The Genetics Lab, the Gondola, and the Gyrosphere Station =====
let genlabDNA = null;
// The Genetics Lab: a white building with big windows, a giant DNA spiral, and the egg-making machine
(function () {
  const L = GENLAB;
  const g = new THREE.Group();
  g.position.set(L.x, groundAt(L.x, L.z), L.z);
  g.rotation.y = -PARK_ARM.a;
  const white = paint(0xf0f2f4), glassy = new THREE.MeshPhongMaterial({ color: 0x9ad8f0, transparent: true, opacity: 0.4, shininess: 100 }), dark = paint(0x3a4048);
  box(g, paint(0xc8ccd0), L.w, 0.3, L.d, 0, 0.15, 0);
  box(g, white, L.w, 5, 0.4, 0, 2.5, L.d / 2);                 // (the back wall)
  box(g, white, 0.4, 5, L.d, -L.w / 2, 2.5, 0);
  box(g, white, 0.4, 5, L.d, L.w / 2, 2.5, 0);
  box(g, glassy, L.w / 2 - 2, 4.4, 0.12, -(L.w / 2 + 2) / 2, 2.5, -L.d / 2);     // the glass front, with a doorway
  box(g, glassy, L.w / 2 - 2, 4.4, 0.12, (L.w / 2 + 2) / 2, 2.5, -L.d / 2);
  box(g, white, L.w + 0.4, 0.5, L.d + 0.4, 0, 5.2, 0);          // the roof
  const face = signFace(["GENETICS LAB"], "#1a3a5a", "#7ae8ff", 58);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 0.15), [dark, dark, dark, dark, face, face]);
  sign.position.set(0, 6.3, -L.d / 2);
  sign.rotation.y = Math.PI;
  g.add(sign);
  // A giant spinning DNA spiral outside (game.js turns it)
  const dna = new THREE.Group();
  dna.position.set(-L.w / 2 - 3, 0, -L.d / 2 - 2);
  for (let n = 0; n < 24; n++) {
    const a = n * 0.5, y = 0.6 + n * 0.32;
    ball(dna, paint(0x4ab8ff, 0x1a3a6a), 0.22, 0.22, 0.22, Math.cos(a) * 0.9, y, Math.sin(a) * 0.9);
    ball(dna, paint(0xff6a8a, 0x5a1a2a), 0.22, 0.22, 0.22, -Math.cos(a) * 0.9, y, -Math.sin(a) * 0.9);
    const rung = box(dna, paint(0xe8e8e8), 1.8, 0.06, 0.06, 0, y, 0);
    rung.rotation.y = -a;
  }
  g.add(dna);
  genlabDNA = dna;
  // Inside: lab benches with microscopes, glowing incubators full of eggs, and the DNA machine
  for (const x of [-5, -1]) {
    box(g, white, 3, 0.9, 1.2, x, 0.6, 2.5);
    piece(g, new THREE.CylinderGeometry(0.1, 0.15, 0.5, 8), dark, x - 0.6, 1.3, 2.5);
  }
  for (let n = 0; n < 3; n++) {
    const x = 3 + n * 1.8;
    box(g, dark, 1.4, 1, 1.2, x, 0.65, 3.6);
    piece(g, new THREE.SphereGeometry(0.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xffe0a0, emissive: 0x5a3a10, transparent: true, opacity: 0.5 }), x, 1.15, 3.6);
    ball(g, paint([0xd8f0c8, 0xffd8e8, 0xd8e8ff][n]), 0.18, 0.24, 0.18, x, 1.35, 3.6);
  }
  const machine = new THREE.Group();
  machine.position.set(0, 0, -1);
  box(machine, dark, 2.2, 2.2, 1.4, 0, 1.25, 0);
  box(machine, new THREE.MeshBasicMaterial({ color: 0x4aff8a }), 1.2, 0.6, 0.05, 0, 1.8, -0.72);
  piece(machine, new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12), glassy, -0.7, 2.75, 0);
  piece(machine, new THREE.CylinderGeometry(0.35, 0.35, 0.8, 12), glassy, 0.7, 2.75, 0);
  g.add(machine);
  shade(g);
  scene.add(g);
})();

// The Gondola: two stations, two tall towers, cables, and little cabins going round and round
const gondola = (function () {
  const dark = paint(0x4a5058), steel = paint(0x8a9098);
  const path = GONDOLA.path;
  // stations
  for (const s of [GONDOLA.a, GONDOLA.b]) {
    const y0 = groundAt(s.x, s.z);
    const g = new THREE.Group();
    g.position.set(s.x, y0, s.z);
    g.rotation.y = -Math.atan2(GONDOLA.b.z - GONDOLA.a.z, GONDOLA.b.x - GONDOLA.a.x);
    for (const [x, z] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) post(g, dark, 0.3, 0.35, 8, x, 4, z);
    box(g, paint(0xd8d4c8), 10, 0.4, 8, 0, 7.8, 0);
    const roof = box(g, paint(0xc84a3a), 11, 0.4, 9, 0, 11, 0);
    for (const [x, z] of [[-4.5, -3.5], [4.5, -3.5], [-4.5, 3.5], [4.5, 3.5]]) post(g, dark, 0.12, 0.12, 3, x, 9.4, z);
    piece(g, new THREE.TorusGeometry(2.2, 0.2, 6, 16), steel, 0, 9, 0).rotation.x = Math.PI / 2;      // the big wheel the cable goes round
    // stairs up to the platform
    for (let n = 0; n < 16; n++) box(g, paint(0x9a9a92), 1.6, 0.25, 0.5, -5.5, 0.25 + n * 0.48, 4.5 - n * 0.55);
    const face = signFace([s.name.toUpperCase()], "#c84a3a", "#ffffff", 40);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(6, 1, 0.1), [dark, dark, dark, dark, face, face]);
    sign.position.set(0, 12, -4.6);
    g.add(sign);
    shade(g);
    scene.add(g);
  }
  // the two towers
  for (const p of [path[1], path[2]]) {
    const y0 = groundAt(p.x, p.z);
    post(scene, steel, 0.5, 0.9, p.y - y0 + 1, p.x, (p.y + y0) / 2, p.z);
    box(scene, dark, 1, 0.6, 6, p.x, p.y + 0.6, p.z).rotation.y = -Math.atan2(GONDOLA.b.z - GONDOLA.a.z, GONDOLA.b.x - GONDOLA.a.x) + Math.PI / 2;
  }
  // the cables (one going up, one coming back, a little to each side)
  const side = { x: -(GONDOLA.b.z - GONDOLA.a.z), z: GONDOLA.b.x - GONDOLA.a.x };
  const sl = Math.hypot(side.x, side.z);
  side.x /= sl; side.z /= sl;
  for (const s of [-2.2, 2.2]) {
    for (let n = 0; n < path.length - 1; n++) {
      const a = new THREE.Vector3(path[n].x + side.x * s, path[n].y + 0.5, path[n].z + side.z * s), b = new THREE.Vector3(path[n + 1].x + side.x * s, path[n + 1].y + 0.5, path[n + 1].z + side.z * s);
      const c = piece(scene, new THREE.CylinderGeometry(0.05, 0.05, a.distanceTo(b), 4), dark, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    }
  }
  // the cabins
  const cabins = [];
  const colours = [0xff5a5a, 0x4ab8ff, 0xffd23a, 0x4ae86a, 0xb87aff, 0xff8a3a];
  for (let n = 0; n < 6; n++) {
    const c = new THREE.Group();
    post(c, dark, 0.05, 0.05, 1.6, 0, -0.8, 0);
    box(c, paint(colours[n]), 2, 1.6, 2, 0, -2.4, 0);
    box(c, new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.45 }), 2.05, 0.8, 2.05, 0, -2.2, 0);
    box(c, paint(0xf4f4f4), 2.1, 0.15, 2.1, 0, -1.55, 0);
    scene.add(c);
    cabins.push(c);
  }
  return { cabins: cabins, side: side };
})();

// The Gyrosphere Station: a little building, and a glass ball that you can drive about in
(function () {
  const G = GYRO, y0 = groundAt(G.x, G.z);
  const g = new THREE.Group();
  g.position.set(G.x, y0, G.z);
  g.rotation.y = -PARK_ARM.a;
  const white = paint(0xf0f2f4), dark = paint(0x3a4048);
  box(g, paint(0xc8ccd0), 14, 0.25, 8, 0, 0.12, 0);
  box(g, white, 14, 3.5, 0.3, 0, 1.75, 4);
  box(g, white, 0.3, 3.5, 8, -7, 1.75, 0);
  box(g, white, 0.3, 3.5, 8, 7, 1.75, 0);
  box(g, paint(0x3a8ad8), 15, 0.3, 9, 0, 3.6, 0);
  for (let n = 0; n < 3; n++) {
    // spare gyrospheres parked in their bays
    piece(g, new THREE.SphereGeometry(1.4, 16, 12), new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35, shininess: 120 }), -4 + n * 4, 1.6, 1.5);
    piece(g, new THREE.TorusGeometry(1.4, 0.1, 6, 20), dark, -4 + n * 4, 1.6, 1.5);
  }
  const face = signFace(["GYROSPHERE STATION"], "#3a8ad8", "#ffffff", 40);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(7, 1, 0.1), [dark, dark, dark, dark, face, face]);
  sign.position.set(0, 4.4, -4.2);
  sign.rotation.y = Math.PI;
  g.add(sign);
  shade(g);
  scene.add(g);
})();
// Your gyrosphere: a big glass ball with a ring round its middle and a seat inside
const gyroModel = (function () {
  const g = new THREE.Group();
  const shell = piece(g, new THREE.SphereGeometry(1.5, 20, 14), new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.3, shininess: 120, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0);
  shell.renderOrder = 4;
  const roll = new THREE.Group();
  g.add(roll);
  piece(roll, new THREE.TorusGeometry(1.5, 0.08, 6, 24), paint(0x3a4048), 0, 0, 0);
  const ring2 = piece(roll, new THREE.TorusGeometry(1.5, 0.05, 6, 24), paint(0x3a8ad8), 0, 0, 0);
  ring2.rotation.y = Math.PI / 2;
  box(g, paint(0x3a3a3a), 0.9, 0.15, 0.9, 0, -0.6, 0);         // the seat (it stays upright while the ball rolls)
  box(g, paint(0x3a3a3a), 0.9, 0.8, 0.12, 0, -0.2, 0.45);
  g.userData.roll = roll;
  scene.add(g);
  return g;
})();

// ----- The Sky Lodge -----
function zipTop() {
  const s = lodgeSpot(LODGE_SPOTS.zip[0], LODGE.r + 0.6);
  return { x: s.x, z: s.z, y: DECK + GRAND.up + 2.7 };
}

// stage: 0 = just the giant tree, 1 and 2 = Bea's crew is building it (day 1, day 2), 3 = finished!
function makeSkyLodge(g, stage, m) {
  const up = DECK + GRAND.up;
  const L = LODGE;
  const floorY = groundAt(HOME.x + L.x, HOME.z + L.z) - groundAt(HOME.x, HOME.z);     // (the ground there, measured from your tree's foot)
  // The giant tree is always there, next door to yours
  const trunkHigh = up + 9 - floorY;
  piece(g, new THREE.CylinderGeometry(0.9, 1.5, trunkHigh, 10), m.bark, L.x, floorY + trunkHigh / 2, L.z);
  for (let n = 0; n < 5; n++) {
    const a = n * 1.26;
    const root = piece(g, new THREE.ConeGeometry(0.6, 3.5, 6), m.bark, L.x + Math.cos(a) * 1.5, floorY + 0.8, L.z + Math.sin(a) * 1.5);
    root.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
  }
  for (let n = 0; n < 7; n++) {
    const far = n ? 5 : 0;
    const blob = piece(g, new THREE.IcosahedronGeometry(1, 1), m.leaf[n % 3], L.x + Math.cos(n * 1.05) * far, up + (n ? 7 + (n % 2) * 1.5 : 10), L.z + Math.sin(n * 1.05) * far);
    blob.scale.set(5.5, 3.2, 5.5);
  }
  if (!stage) return;

  const at = function (name, far) { const sp = LODGE_SPOTS[name]; return lodgeSpot(sp[0], far === undefined ? sp[1] : far); };
  if (stage < 3) {
    // Scaffolding going up: more of it on day 2, with half the floor laid
    const pole = paint(0x8a8a90), plank = paint(0xc8a060);
    for (let n = 0; n < 8; n++) {
      const s = lodgeSpot(n * Math.PI / 4, L.r + 0.4);
      box(g, pole, 0.15, up + 2 - floorY, 0.15, s.x, floorY + (up + 2 - floorY) / 2, s.z);
    }
    for (let n = 0; n < 8; n++) {
      const s = lodgeSpot(n * Math.PI / 4, 5);
      box(g, m.wood, 7.5, 0.3, 0.4, s.x - Math.cos(s.a) * 2.5, up - 0.2, s.z - Math.sin(s.a) * 2.5).rotation.y = -s.a;
    }
    if (stage >= 2) {
      piece(g, new THREE.CylinderGeometry(L.r, L.r - 0.4, 0.4, 32, 1, false, 0, Math.PI), m.wood, L.x, up - 0.2, L.z).rotation.y = -L.a;
      for (let n = 0; n < 4; n++) box(g, plank, 1, 0.6, 1, L.x + Math.cos(n) * 3, up + 0.3, L.z + Math.sin(n) * 3);
    }
    return;
  }

  // ----- The finished Sky Lodge -----
  const wood = m.wood, darkWood = m.darkWood;
  piece(g, new THREE.CylinderGeometry(L.r, L.r - 0.5, 0.4, 32), wood, L.x, up - 0.2, L.z);
  piece(g, new THREE.CylinderGeometry(L.r + 0.1, L.r + 0.1, 0.16, 32), darkWood, L.x, up - 0.45, L.z);
  for (let n = 0; n < 6; n++) {
    const s = lodgeSpot(n * 1.05 + 0.3, 3.2);
    const beam = piece(g, new THREE.CylinderGeometry(0.2, 0.2, 7, 6), darkWood, s.x, up - 2.6, s.z);
    beam.rotation.set(Math.sin(s.a) * 0.9, 0, -Math.cos(s.a) * 0.9);
  }
  // A railing, with gaps for the bridge and the zip line
  const lodgeGroup = new THREE.Group();
  lodgeGroup.position.set(L.x, 0, L.z);
  g.add(lodgeGroup);
  const bridgeWay = L.a + Math.PI, zipWay = L.a + LODGE_SPOTS.zip[0];
  for (let n = 0; n < 36; n++) {
    const a = n * Math.PI / 18;
    if (Math.abs(turnGap(a, bridgeWay)) < 0.12 || Math.abs(turnGap(a, zipWay)) < 0.14) continue;
    box(lodgeGroup, darkWood, 0.12, 1.05, 0.12, Math.cos(a) * (L.r - 0.15), up + 0.52, Math.sin(a) * (L.r - 0.15));
  }
  railArc(lodgeGroup, wood, L.r - 0.15, up + 1.05, [[bridgeWay, 0.1], [zipWay, 0.12]]);

  // The long rope bridge from the Grand Treehouse's balcony
  const from = GRAND.r - 0.3, to = L.far - L.r + 0.3, cos = Math.cos(L.a), sin = Math.sin(L.a);
  const rope = paint(0xc8a878);
  for (let d = from; d <= to; d += 0.45) {
    const sag = Math.sin((d - from) / (to - from) * Math.PI) * 0.35;
    box(g, wood, 0.32, 0.08, 1.1, cos * d, up - 0.05 - sag, sin * d).rotation.y = -L.a;
  }
  for (const side of [-0.6, 0.6]) {
    const sx = -sin * side, sz = cos * side;
    const length = to - from;
    const line = box(g, rope, length, 0.05, 0.05, cos * (from + length / 2) + sx, up + 0.85, sin * (from + length / 2) + sz);
    line.rotation.y = -L.a;
    for (let d = from; d <= to; d += 1.5) box(g, rope, 0.04, 0.9, 0.04, cos * d + sx, up + 0.4, sin * d + sz);
  }

  // A round swimming pool
  const pool = at("pool");
  post(g, paint(0xf0ece4), 1.9, 1.9, 0.5, pool.x, up + 0.25, pool.z);
  piece(g, new THREE.CylinderGeometry(1.65, 1.65, 0.06, 24), new THREE.MeshPhongMaterial({ color: 0x3ab8f0, emissive: 0x0a3a5a, shininess: 120, transparent: true, opacity: 0.85 }), pool.x, up + 0.48, pool.z);
  const ring = piece(g, new THREE.TorusGeometry(0.4, 0.12, 6, 12), paint(0xff5a5a), pool.x + 0.6, up + 0.55, pool.z - 0.3);
  ring.rotation.x = Math.PI / 2;
  // The smoothie bar: a counter with fruit, and stools
  const bar = at("bar");
  const counter = new THREE.Group();
  counter.position.set(bar.x, up, bar.z);
  counter.rotation.y = Math.atan2(L.x - bar.x, L.z - bar.z);
  box(counter, paint(0xffd23a), 2.4, 1, 0.7, 0, 0.5, 0);
  box(counter, wood, 2.6, 0.08, 0.9, 0, 1.04, 0);
  for (let n = 0; n < 3; n++) {
    ball(counter, paint([0xff5a3a, 0xffd23a, 0x7ad84a][n]), 0.14, 0.14, 0.14, -0.6 + n * 0.5, 1.2, 0);
    post(counter, darkWood, 0.22, 0.12, 0.7, -0.8 + n * 0.8, 0.35, 0.9);
  }
  box(counter, paint(0xff7ab8), 2.6, 0.5, 0.06, 0, 2.2, -0.3);      // a little pink roof sign
  for (const s of [-1.2, 1.2]) post(counter, darkWood, 0.05, 0.05, 1.2, s, 1.6, -0.3);
  g.add(counter);
  // Two hammocks between posts
  const ham = at("hammocks");
  for (let n = 0; n < 2; n++) {
    const s = lodgeSpot(LODGE_SPOTS.hammocks[0] + (n - 0.5) * 0.55, 4.7);
    const hold = new THREE.Group();
    hold.position.set(s.x, up, s.z);
    hold.rotation.y = -s.a;
    for (const e of [-1.1, 1.1]) post(hold, darkWood, 0.07, 0.07, 1.4, 0, 0.7, e);
    const net = ball(hold, paint([0x4ab8a8, 0xff8a5a][n]), 0.35, 0.12, 1, 0, 0.6, 0);
    net.material.side = THREE.DoubleSide;
    g.add(hold);
  }
  // The zip line: a little platform sticking out, and a cable all the way down to the ground
  const zip = at("zip", L.r + 0.4);
  box(g, wood, 1.3, 0.2, 1.3, zip.x, up - 0.1, zip.z).rotation.y = -zip.a;
  const topPost = zipTop();
  post(g, darkWood, 0.1, 0.1, 3, zip.x, up + 1.5, zip.z);
  const landY = groundAt(HOME.x + ZIP_LAND.x, HOME.z + ZIP_LAND.z) - groundAt(HOME.x, HOME.z);
  post(g, darkWood, 0.15, 0.2, 3.2, ZIP_LAND.x, landY + 1.6, ZIP_LAND.z);
  const a = new THREE.Vector3(topPost.x, topPost.y, topPost.z), b = new THREE.Vector3(ZIP_LAND.x, landY + 3, ZIP_LAND.z);
  const cable = piece(g, new THREE.CylinderGeometry(0.03, 0.03, a.distanceTo(b), 4), paint(0x3a3a3a), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  // A sign by the bridge, and lanterns round the edge
  const sign = at("sign");
  const board = new THREE.Group();
  board.position.set(sign.x, up, sign.z);
  board.rotation.y = Math.atan2(sign.x - L.x, sign.z - L.z) + Math.PI;
  post(board, darkWood, 0.06, 0.06, 1.6, 0, 0.8, 0);
  box(board, paint(0x3a8a5a), 1.6, 0.6, 0.08, 0, 1.6, 0);
  box(board, paint(0xffd23a), 1.3, 0.12, 0.1, 0, 1.6, 0);
  g.add(board);
  for (let n = 0; n < 8; n++) {
    const s = lodgeSpot(n * Math.PI / 4 + 0.2, L.r - 0.15);
    glow(g, 0xffd890, 0.9, s.x, up + 1.4, s.z);
    ball(g, paint(0xffe0a0, 0x8a6a20), 0.12, 0.16, 0.12, s.x, up + 1.25, s.z);
  }
}

// ----- The Treetop Castle -----
// A rope bridge with plank steps, from "from" to "to" metres out from your tree, in direction a
function ropeBridge(g, a, from, to, up, wood) {
  const cos = Math.cos(a), sin = Math.sin(a);
  const rope = paint(0xc8a878);
  for (let d = from; d <= to; d += 0.45) {
    const sag = Math.sin((d - from) / (to - from) * Math.PI) * 0.3;
    box(g, wood, 0.32, 0.08, 1.4, cos * d, up - 0.05 - sag, sin * d).rotation.y = -a;
  }
  for (const side of [-0.75, 0.75]) {
    const sx = -sin * side, sz = cos * side, length = to - from;
    box(g, rope, length, 0.05, 0.05, cos * (from + length / 2) + sx, up + 0.85, sin * (from + length / 2) + sz).rotation.y = -a;
    for (let d = from; d <= to; d += 1.5) box(g, rope, 0.04, 0.9, 0.04, cos * d + sx, up + 0.4, sin * d + sz);
  }
}

// stage: 0 = nothing yet, 1 and 2 = Bea's crew is building it, 3 = finished!
function makeCastle(g, stage, m) {
  if (!stage) return;
  const up = DECK + GRAND.up, C = CASTLE;
  const ground = function (x, z) { return groundAt(HOME.x + x, HOME.z + z) - groundAt(HOME.x, HOME.z); };
  const stone = paint(0xd2cabb), stoneDark = paint(0xb0a796), roof = m.top;
  const banner = paint(0xd83a3a);
  // Four giant trees hold the castle up
  for (let k = 0; k < 4; k++) {
    const t = castleSpot(Math.PI / 4 + k * Math.PI / 2, 8.5);
    const foot = ground(t.x, t.z);
    const high = up - 0.4 - foot;
    piece(g, new THREE.CylinderGeometry(1.5, 2.3, high, 12), m.bark, t.x, foot + high / 2, t.z);
    for (let n = 0; n < 5; n++) {
      const a = n * 1.26 + k;
      const root = piece(g, new THREE.ConeGeometry(0.8, 4.5, 6), m.bark, t.x + Math.cos(a) * 2.2, foot + 1, t.z + Math.sin(a) * 2.2);
      root.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
    }
    for (let n = 0; n < 3; n++) {         // big branches spreading out under the platform
      const a = t.a + (n - 1) * 0.9;
      const branch = piece(g, new THREE.CylinderGeometry(0.4, 0.8, 9, 7), m.bark, t.x + Math.cos(a) * 3, up - 3.5, t.z + Math.sin(a) * 3);
      branch.rotation.set(Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05);
    }
  }
  if (stage < 3) {
    // Building: scaffolding everywhere, the floor going down, and (on day 2) the walls going up
    const pole = paint(0x8a8a90), plank = paint(0xc8a060);
    for (let n = 0; n < 16; n++) {
      const s = castleSpot(n * Math.PI / 8, C.r + 0.5);
      const foot = ground(s.x, s.z);
      box(g, pole, 0.18, up + (stage >= 2 ? 8 : 2) - foot, 0.18, s.x, (up + (stage >= 2 ? 8 : 2) + foot) / 2, s.z);
    }
    for (let n = 0; n < 12; n++) {
      const s = castleSpot(n * Math.PI / 6, C.r / 2);
      box(g, m.wood, C.r * 2, 0.4, 0.5, C.x, up - 0.3, C.z).rotation.y = -s.a;
    }
    if (stage >= 2) {
      piece(g, new THREE.CylinderGeometry(C.r, C.r - 0.6, 0.6, 40), m.wood, C.x, up - 0.3, C.z);
      for (let n = 0; n < 24; n += 2) {
        const s = castleSpot(0.3 + n * Math.PI / 12, C.wall);
        box(g, stone, 3, 3 + (n % 4), 0.9, s.x, up + (3 + (n % 4)) / 2, s.z).rotation.y = Math.PI / 2 - s.a;
      }
      for (const h of [3, 6]) {
        for (let n = 0; n < 16; n++) {
          const s = castleSpot(n * Math.PI / 8 + 0.2, C.r + 0.3);
          box(g, plank, 5.5, 0.12, 0.8, s.x, up + h, s.z).rotation.y = Math.PI / 2 - s.a;
        }
      }
      for (let n = 0; n < 6; n++) box(g, plank, 1, 0.8, 1, C.x + Math.cos(n) * 6, up + 0.4, C.z + Math.sin(n) * 6);
    }
    return;
  }

  // ----- The finished castle -----
  piece(g, new THREE.CylinderGeometry(C.r, C.r - 0.6, 0.6, 48), m.wood, C.x, up - 0.3, C.z);
  piece(g, new THREE.CylinderGeometry(C.r + 0.1, C.r + 0.1, 0.2, 48), m.darkWood, C.x, up - 0.65, C.z);
  const paving = piece(g, new THREE.CylinderGeometry(C.wall, C.wall, 0.06, 40), paint(0xbab2a2), C.x, up + 0.03, C.z);
  paving.receiveShadow = true;
  // A railing round the edge, with a gap where the bridge comes in
  const ring = new THREE.Group();
  ring.position.set(C.x, 0, C.z);
  g.add(ring);
  for (let n = 0; n < 60; n++) {
    const a = n * Math.PI / 30;
    if (Math.abs(turnGap(a, C.gate)) < 0.08) continue;
    box(ring, m.darkWood, 0.14, 1.05, 0.14, Math.cos(a) * (C.r - 0.15), up + 0.52, Math.sin(a) * (C.r - 0.15));
  }
  railArc(ring, m.wood, C.r - 0.15, up + 1.05, [[C.gate, 0.07]]);
  // The bridge from the Grand Treehouse
  ropeBridge(g, C.a, GRAND.r - 0.3, C.far - C.r + 0.3, up, m.wood);

  // ----- The castle walls, with battlements on top and a big gate -----
  const WALL_H = 6.5, GATE = 0.16;
  const pieces = 44;
  for (let n = 0; n < pieces; n++) {
    const a = C.gate + (n + 0.5) * Math.PI * 2 / pieces;
    if (Math.abs(turnGap(a, C.gate)) < GATE + 0.04) continue;
    const w = 2 * C.wall * Math.tan(Math.PI / pieces) + 0.06;
    const x = C.x + Math.cos(a) * C.wall, z = C.z + Math.sin(a) * C.wall;
    box(g, n % 2 ? stone : stoneDark, w, WALL_H, 0.9, x, up + WALL_H / 2, z).rotation.y = Math.PI / 2 - a;
    box(g, stone, w * 0.5, 0.7, 0.95, x, up + WALL_H + 0.35, z).rotation.y = Math.PI / 2 - a;          // a battlement
  }
  // The gatehouse: two tall pillars, an arch over the top, and the portcullis pulled up
  for (const side of [-1, 1]) {
    const s = castleSpot(side * (GATE + 0.06), C.wall);
    box(g, stoneDark, 1.4, WALL_H + 2.5, 1.4, s.x, up + (WALL_H + 2.5) / 2, s.z).rotation.y = Math.PI / 2 - s.a;
    piece(g, new THREE.ConeGeometry(1.1, 1.6, 4), roof, s.x, up + WALL_H + 3.3, s.z).rotation.y = Math.PI / 4 - s.a;
  }
  const gate = castleSpot(0, C.wall);
  box(g, stone, 4.2, 1.6, 1, gate.x, up + 5.7, gate.z).rotation.y = Math.PI / 2 - gate.a;
  for (let n = 0; n < 7; n++) {
    const along = (n - 3) * 0.5;
    box(g, paint(0x3a3a40), 0.08, 1.4, 0.08, gate.x - Math.sin(gate.a) * along, up + 4.3, gate.z + Math.cos(gate.a) * along);
  }
  // Four round turrets with pointy roofs and flags
  for (const turn of CASTLE_TURRETS) {
    const s = castleSpot(turn, C.wall);
    post(g, stone, 2.1, 2.3, 10, s.x, up + 5, s.z);
    for (let n = 0; n < 10; n++) {
      const a = n * Math.PI / 5;
      box(g, stoneDark, 0.6, 0.6, 0.6, s.x + Math.cos(a) * 2, up + 10.2, s.z + Math.sin(a) * 2);
    }
    piece(g, new THREE.ConeGeometry(2.6, 4.2, 12), roof, s.x, up + 12.6, s.z);
    post(g, m.darkWood, 0.05, 0.05, 2.4, s.x, up + 15.6, s.z);
    box(g, banner, 1.3, 0.7, 0.04, s.x + 0.65, up + 16.3, s.z);
    for (let k = 0; k < 2; k++) {                // narrow windows
      const w = castleSpot(turn + (k ? 0.12 : -0.12), C.wall + 2.15);
      box(g, paint(0x2a2a3a), 0.3, 1.1, 0.12, w.x, up + 6 + k * 1.6, w.z).rotation.y = Math.PI / 2 - w.a;
    }
  }
  // Banners hanging on the walls, inside and out
  for (let n = 0; n < 8; n++) {
    const s = castleSpot(n * Math.PI / 4 + Math.PI / 8, C.wall + 0.5);
    const flag = box(g, banner, 1.1, 2.4, 0.05, s.x, up + WALL_H - 1.6, s.z);
    flag.rotation.y = Math.PI / 2 - s.a;
    const badge = box(g, paint(0xffd23a), 0.5, 0.5, 0.07, s.x, up + WALL_H - 1.4, s.z);
    badge.rotation.set(0, Math.PI / 2 - s.a, Math.PI / 4);
  }

  // ----- The Great Hall, and the tall tower on top of it -----
  const HALL_H = 8, H = C.hall;
  const halls = 30;
  for (let n = 0; n < halls; n++) {
    const a = C.gate + (n + 0.5) * Math.PI * 2 / halls;
    if (Math.abs(turnGap(a, C.gate)) < 0.2) continue;               // the doorway
    const w = 2 * H * Math.tan(Math.PI / halls) + 0.05;
    const x = C.x + Math.cos(a) * H, z = C.z + Math.sin(a) * H;
    box(g, n % 2 ? stone : stoneDark, w, HALL_H, 0.6, x, up + HALL_H / 2, z).rotation.y = Math.PI / 2 - a;
    if (n % 3 === 1) box(g, m.glass, w * 0.55, 2.2, 0.65, x, up + 3.4, z).rotation.y = Math.PI / 2 - a;
  }
  const door = castleSpot(0, H);
  box(g, stone, 2.4, HALL_H - 3.6, 0.6, door.x, up + 3.6 + (HALL_H - 3.6) / 2, door.z).rotation.y = Math.PI / 2 - door.a;
  for (const side of [-1, 1]) {
    const d = castleSpot(side * 0.21, H + 0.15);
    box(g, paint(0x6a3a1a), 0.12, 3.6, 1.1, d.x, up + 1.8, d.z).rotation.y = Math.PI / 2 - d.a + side * 1.2;    // big doors, swung open
  }
  // The hall's flat roof (with battlements), and the tower going up from the middle
  piece(g, new THREE.RingGeometry(3.6, H + 0.35, 32), new THREE.MeshPhongMaterial({ color: 0x9a927f, side: THREE.DoubleSide, flatShading: true }), C.x, up + HALL_H, C.z).rotation.x = -Math.PI / 2;
  for (let n = 0; n < 24; n++) {
    const a = n * Math.PI / 12;
    box(g, stoneDark, 0.7, 0.7, 0.5, C.x + Math.cos(a) * (H + 0.1), up + HALL_H + 0.35, C.z + Math.sin(a) * (H + 0.1)).rotation.y = Math.PI / 2 - a;
  }
  const towerH = C.tower - HALL_H;
  const towerWall = new THREE.CylinderGeometry(3.6, 3.8, towerH, 20, 1, true);
  piece(g, towerWall, new THREE.MeshPhongMaterial({ color: 0xd2cabb, side: THREE.DoubleSide, flatShading: true }), C.x, up + HALL_H + towerH / 2, C.z);
  piece(g, new THREE.CylinderGeometry(3.6, 3.6, 0.3, 20), stoneDark, C.x, up + C.tower - 0.15, C.z);         // the floor at the top
  piece(g, new THREE.CylinderGeometry(3.6, 3.6, 0.3, 20), stoneDark, C.x, up + HALL_H + 0.1, C.z);           // (the hall's ceiling)
  for (let n = 0; n < 16; n++) {
    const a = n * Math.PI / 8;
    if (n % 2) box(g, stone, 0.9, 1.1, 0.5, C.x + Math.cos(a) * 3.7, up + C.tower + 0.55, C.z + Math.sin(a) * 3.7).rotation.y = Math.PI / 2 - a;
    else box(g, stone, 0.9, 0.5, 0.5, C.x + Math.cos(a) * 3.7, up + C.tower + 0.25, C.z + Math.sin(a) * 3.7).rotation.y = Math.PI / 2 - a;
    if (n % 4 === 2) box(g, paint(0x2a2a3a), 0.4, 1.4, 0.1, C.x + Math.cos(a) * 3.82, up + HALL_H + 5, C.z + Math.sin(a) * 3.82).rotation.y = Math.PI / 2 - a;
  }
  // A giant flag on top of the tower (in your treehouse's colours)
  post(g, m.darkWood, 0.08, 0.1, 6, C.x - 2.4, up + C.tower + 3, C.z);
  const bigFlag = box(g, m.wall, 2.6, 1.5, 0.05, C.x - 1.1, up + C.tower + 5.1, C.z);
  g.userData.castleFlag = bigFlag;
  box(g, paint(0xffd23a), 0.7, 0.7, 0.07, C.x - 1.1, up + C.tower + 5.1, C.z).rotation.z = Math.PI / 4;
  // A telescope at the top of the tower
  const top = castleSpot(Math.PI * 0.75, 2.4);
  post(g, m.darkWood, 0.04, 0.06, 1.1, top.x, up + C.tower + 0.55, top.z);
  const scope = post(g, paint(0xc8a040), 0.1, 0.14, 1.2, top.x, up + C.tower + 1.2, top.z);
  scope.rotation.set(0.5, 0, 1.2);

  // ----- Inside the Great Hall -----
  const at = function (name) { const sp = CASTLE_SPOTS[name]; return castleSpot(sp[0], sp[1]); };
  const facing = function (s) { return Math.atan2(C.x - s.x, C.z - s.z); };
  // A red carpet from the door to the throne
  const carpet = box(g, paint(0xc82a3a), 1.4, 0.04, H * 2 - 1.2, C.x, up + 0.07, C.z);
  carpet.rotation.y = -C.gate + Math.PI / 2;
  carpet.receiveShadow = true;
  // The throne
  const th = at("throne");
  const throne = new THREE.Group();
  throne.position.set(th.x, up, th.z);
  throne.rotation.y = facing(th);
  const gold = new THREE.MeshPhongMaterial({ color: 0xffd23a, emissive: 0x4a3400, shininess: 90 });
  box(throne, gold, 1.5, 0.6, 1.2, 0, 0.5, 0);
  box(throne, paint(0xc82a3a), 1.2, 0.15, 1, 0, 0.85, 0.05);
  box(throne, gold, 1.5, 2.4, 0.25, 0, 1.4, -0.5);
  for (const sx of [-0.75, 0.75]) box(throne, gold, 0.2, 0.6, 1.2, sx, 1.1, 0);
  for (let n = 0; n < 3; n++) piece(throne, new THREE.ConeGeometry(0.12, 0.35, 5), gold, -0.5 + n * 0.5, 2.8, -0.5);
  box(throne, gold, 1.5, 0.3, 2, 0, 0.15, 0.5);
  g.add(throne);
  // The long banquet table, covered in food
  const tb = at("table");
  const table = new THREE.Group();
  table.position.set(tb.x, up, tb.z);
  table.rotation.y = -C.gate + Math.PI / 2;
  box(table, m.wood, 1.4, 0.12, 4.4, 0, 0.9, 0);
  box(table, paint(0xf4f0e8), 1.5, 0.03, 4.5, 0, 0.97, 0);
  for (const [lx, lz] of [[-0.55, -2], [0.55, -2], [-0.55, 2], [0.55, 2]]) box(table, m.darkWood, 0.12, 0.9, 0.12, lx, 0.45, lz);
  for (let n = 0; n < 4; n++) {
    for (const side of [-1, 1]) {
      box(table, m.darkWood, 0.5, 0.08, 0.5, side * 1.1, 0.5, -1.5 + n);
      box(table, m.darkWood, 0.08, 0.7, 0.5, side * 1.4, 0.85, -1.5 + n);
    }
    ball(table, paint([0xc8743a, 0xff5a3a, 0x7ad84a, 0xffd23a][n]), 0.2, 0.14, 0.2, 0, 1.1, -1.5 + n);
  }
  piece(table, new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12), gold, 0, 1.0, 0);
  g.add(table);
  // The royal four-poster bed
  const bd = at("bed");
  const bed = new THREE.Group();
  bed.position.set(bd.x, up, bd.z);
  bed.rotation.y = facing(bd);
  box(bed, m.darkWood, 2.4, 0.5, 3, 0, 0.25, 0);
  box(bed, paint(0xffffff), 2.3, 0.25, 2.9, 0, 0.62, 0);
  box(bed, paint(0x6a3ac8), 2.35, 0.15, 2, 0, 0.8, 0.45);
  for (const sx of [-0.55, 0.55]) box(bed, paint(0xffffff), 0.8, 0.22, 0.5, sx, 0.85, -1.1);
  for (const [px, pz] of [[-1.15, -1.45], [1.15, -1.45], [-1.15, 1.45], [1.15, 1.45]]) post(bed, gold, 0.07, 0.07, 3, px, 1.5, pz);
  box(bed, paint(0x6a3ac8), 2.4, 0.3, 3, 0, 3, 0);
  g.add(bed);
  // A huge fireplace
  const fp = at("fire");
  const fire = new THREE.Group();
  fire.position.set(fp.x, up, fp.z);
  fire.rotation.y = facing(fp);
  box(fire, stoneDark, 3, 2.6, 0.8, 0, 1.3, -0.2);
  box(fire, paint(0x1a1210), 1.8, 1.4, 0.3, 0, 0.7, 0.22);
  box(fire, stone, 3.4, 0.3, 1, 0, 2.7, -0.1);
  g.add(fire);
  g.userData.castleFire = glow(g, 0xff8a3a, 2, fp.x + (C.x - fp.x) * 0.06, up + 0.7, fp.z + (C.z - fp.z) * 0.06);
  // The spiral stairs up the tower
  const st = at("stairs");
  post(g, m.darkWood, 0.15, 0.15, HALL_H, st.x, up + HALL_H / 2, st.z);
  for (let n = 0; n < 16; n++) {
    const a = n * 0.6;
    box(g, m.wood, 1, 0.1, 0.45, st.x + Math.cos(a) * 0.55, up + (n + 1) * HALL_H / 17, st.z + Math.sin(a) * 0.55).rotation.y = -a;
  }
  // A crystal chandelier, glowing over the table
  piece(g, new THREE.TorusGeometry(1.2, 0.06, 6, 20), gold, C.x, up + 6, C.z).rotation.x = Math.PI / 2;
  post(g, gold, 0.03, 0.03, 2, C.x, up + 7, C.z);
  for (let n = 0; n < 8; n++) {
    const a = n * Math.PI / 4;
    glow(g, 0xfff0c0, 0.9, C.x + Math.cos(a) * 1.2, up + 6.2, C.z + Math.sin(a) * 1.2);
  }

  // ----- The courtyard: a fountain, a golden T. rex, flowers and lanterns -----
  const fo = at("fountain");
  post(g, stone, 1.6, 1.7, 0.6, fo.x, up + 0.3, fo.z);
  piece(g, new THREE.CylinderGeometry(1.4, 1.4, 0.05, 20), new THREE.MeshPhongMaterial({ color: 0x5ac8f0, emissive: 0x0a3a5a, shininess: 120, transparent: true, opacity: 0.85 }), fo.x, up + 0.58, fo.z);
  post(g, stone, 0.2, 0.3, 1.8, fo.x, up + 1.2, fo.z);
  post(g, stone, 0.6, 0.4, 0.2, fo.x, up + 2.1, fo.z);
  g.userData.fountain = glow(g, 0xbfeaff, 1.4, fo.x, up + 2.4, fo.z);
  const sa = at("statue");
  const statue = new THREE.Group();
  statue.position.set(sa.x, up, sa.z);
  statue.rotation.y = facing(sa) + Math.PI / 2;
  box(statue, stone, 2.4, 1, 1.4, 0, 0.5, 0);
  ball(statue, gold, 0.9, 0.6, 0.5, 0, 2, 0);
  ball(statue, gold, 0.45, 0.35, 0.3, 0.95, 2.6, 0);
  piece(statue, new THREE.ConeGeometry(0.35, 1.6, 6), gold, -1.2, 1.9, 0).rotation.z = Math.PI / 2 + 0.3;
  for (const sz of [-0.25, 0.25]) box(statue, gold, 0.25, 0.9, 0.25, 0.1, 1.3, sz);
  g.add(statue);
  for (let n = 0; n < 6; n++) {
    const s = castleSpot(0.75 + n * 0.95, 10.6);
    if (Math.abs(turnGap(s.a, castleSpot(Math.PI / 2, 1).a)) < 0.3 || Math.abs(turnGap(s.a, castleSpot(-Math.PI / 2, 1).a)) < 0.3) continue;
    box(g, paint(0x6a4a2a), 2, 0.35, 0.9, s.x, up + 0.18, s.z).rotation.y = Math.PI / 2 - s.a;
    for (let k = 0; k < 5; k++) ball(g, paint([0xff5a8a, 0xffd23a, 0xc87aff, 0xff8a3a, 0xffffff][k]), 0.14, 0.14, 0.14, s.x - Math.sin(s.a) * (k - 2) * 0.36, up + 0.48, s.z + Math.cos(s.a) * (k - 2) * 0.36);
  }
  for (let n = 0; n < 8; n++) {
    const s = castleSpot(n * Math.PI / 4 + 0.39, 11.4);
    post(g, paint(0x2a2a30), 0.05, 0.07, 2.2, s.x, up + 1.1, s.z);
    glow(g, 0xffd890, 1, s.x, up + 2.3, s.z);
  }
}

// ----- Monkeys -----
// A monkey: a round furry body, a big-eared head, long arms, short legs and a curly tail
function makeMonkey(fur) {
  const g = new THREE.Group();
  const furry = paint(fur), face = paint(0xe8c49a), dark = paint(0x24160c);
  const body = new THREE.Group();
  body.position.y = 0.55;
  g.add(body);
  ball(body, furry, 0.27, 0.32, 0.24, 0, 0, 0);
  ball(body, face, 0.17, 0.21, 0.1, 0, -0.03, 0.17);
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0.04);
  body.add(head);
  ball(head, furry, 0.22, 0.2, 0.2, 0, 0, 0);
  ball(head, face, 0.16, 0.13, 0.1, 0, -0.03, 0.14);
  for (const s of [-1, 1]) {
    ball(head, dark, 0.035, 0.04, 0.03, s * 0.07, 0.05, 0.18);
    ball(head, face, 0.075, 0.085, 0.04, s * 0.21, 0.03, 0);
  }
  ball(head, dark, 0.05, 0.015, 0.02, 0, -0.07, 0.235);         // a little smile
  const limb = function (x, y, long, thick) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    body.add(pivot);
    post(pivot, furry, thick, thick * 0.8, long, 0, -long / 2, 0);
    ball(pivot, face, thick * 1.2, thick * 1.1, thick * 1.2, 0, -long, 0);
    return pivot;
  };
  const arms = [limb(-0.25, 0.15, 0.5, 0.065), limb(0.25, 0.15, 0.5, 0.065)];
  const legs = [limb(-0.13, -0.26, 0.3, 0.075), limb(0.13, -0.26, 0.3, 0.075)];
  const tail = piece(body, new THREE.TorusGeometry(0.2, 0.035, 5, 10, Math.PI * 1.4), furry, 0, -0.05, -0.38);
  tail.rotation.set(0, Math.PI / 2, 0);
  g.userData = { body: body, head: head, arms: arms, legs: legs, tail: tail };
  return shade(g);
}

// ===== Making everything look nicer =====
// A sky that fades from pale at the horizon to deep blue overhead (instead of one flat colour)
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x3d7fd8) }, bottom: { value: new THREE.Color(0x9fd8f4) } },
  vertexShader: "varying float h; void main() { h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform vec3 top; uniform vec3 bottom; varying float h; void main() { float t = pow(clamp(h, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(bottom, top, t), 1.0);\n#include <tonemapping_fragment>\n}",
}));
skyDome.renderOrder = -10;
skyDome.frustumCulled = false;
scene.add(skyDome);

// Fluffy clouds drifting high over the island
const clouds = (function () {
  const group = new THREE.Group();
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a96a8, fog: false });
  for (let n = 0; n < 22; n++) {
    const cloud = new THREE.Group();
    const a = dice() * Math.PI * 2, far = 180 + dice() * 420;
    cloud.position.set(Math.cos(a) * far, 140 + dice() * 70, Math.sin(a) * far);
    const puffs = 4 + Math.floor(dice() * 4);
    for (let k = 0; k < puffs; k++) {
      const puff = piece(cloud, ballShape, white, (k - puffs / 2) * 9 + dice() * 4, dice() * 4, dice() * 8 - 4);
      const size = 8 + dice() * 7;
      puff.scale.set(size * 1.3, size * 0.6, size);
    }
    group.add(cloud);
  }
  scene.add(group);
  group.userData.white = white;
  return group;
})();

// Grass tufts and wildflowers all over the green parts of the island
(function () {
  const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.55, 3), new THREE.MeshLambertMaterial({ color: 0xffffff }), 9000);
  const flowers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 5, 4), new THREE.MeshLambertMaterial({ color: 0xffffff }), 2600);
  const colour = new THREE.Color();
  const petals = [0xff5a8a, 0xffd23a, 0xffffff, 0xc87aff, 0xff8a3a, 0x7ab8ff];
  let b = 0, f = 0, tries = 0;
  while ((b < 9000 || f < 2600) && tries++ < 60000) {
    const x = (dice() - 0.5) * 560, z = (dice() - 0.5) * 560;
    const y = groundAt(x, z);
    if (y < 1.4 || bump(x, z, RIDGE, RIDGE.r) > 0.5 || Math.max(biomeWeight("tundra", x, z), biomeWeight("desert", x, z), biomeWeight("volcano", x, z)) > 0.15) continue;
    if (gap({ x: x, z: z }, HOME) < 3) continue;
    const meadow = gap({ x: x, z: z }, MEADOW) < MEADOW.r || gap({ x: x, z: z }, HOME) < 22;
    if (f < 2600 && dice() < (meadow ? 0.45 : 0.08)) {
      helper.rotation.set(0, 0, 0);
      helper.position.set(x, y + 0.2, z);
      helper.scale.setScalar(0.8 + dice() * 0.6);
      helper.updateMatrix();
      flowers.setMatrixAt(f, helper.matrix);
      flowers.setColorAt(f, colour.setHex(petals[Math.floor(dice() * petals.length)]));
      f++;
    } else if (b < 9000) {
      helper.rotation.set((dice() - 0.5) * 0.4, dice() * 3, (dice() - 0.5) * 0.4);
      helper.position.set(x, y + 0.2, z);
      helper.scale.set(1, 0.6 + dice() * 0.9, 1);
      helper.updateMatrix();
      blades.setMatrixAt(b, helper.matrix);
      blades.setColorAt(b, colour.setHex(0x5aa83a).multiplyScalar(0.75 + dice() * 0.5));
      b++;
    }
  }
  blades.count = b;
  flowers.count = f;
  for (const mesh of [blades, flowers]) {
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
})();

placeTempleStatues();
