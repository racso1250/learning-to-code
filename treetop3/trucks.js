// Treetop Island 3: the dinosaur trucks, and Dinoville on the mainland.
// From day 70, every few days a big ferry brings trucks to the Truck Depot by Treetop Dock. They take
// some of the friendly dinosaurs to the mainland, to live in Dinoville alongside people: in the Dino
// Sanctuary, in the park and even in the streets. Hop in a truck to go with them! There's always a
// truck at Dinoville Harbour to bring you back.

const TRUCK_EVERY = 3;            // days between the trucks' visits
const people = [];                // the people of Dinoville, walking about
let islandTrucks = null, harbourTruck = null, cargoFerry = null;

// ----- How things look -----

// A sign with words on it, as a picture
function signPicture(words, bg, fg, wide, high) {
  const c = document.createElement("canvas");
  c.width = wide || 256; c.height = high || 64;
  const pen = c.getContext("2d");
  pen.fillStyle = bg; pen.fillRect(0, 0, c.width, c.height);
  pen.fillStyle = fg; pen.textAlign = "center"; pen.font = "bold " + Math.round(c.height * 0.42) + "px sans-serif";
  const lines = words.split("\n");
  lines.forEach(function (line, n) { pen.fillText(line, c.width / 2, c.height * (0.5 + (n - (lines.length - 1) / 2) * 0.48) + c.height * 0.15); });
  return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide });
}

// A dinosaur truck: a cab at the front and a long trailer with a barred cage on it. (It faces -z.)
function makeTruck(colour) {
  const g = new THREE.Group();
  const body = paint(colour), dark = paint(0x2a2a2a), metal = paint(0x9a9ea2), glass = new THREE.MeshPhongMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.5 });
  box(g, dark, 2.2, 0.4, 11, 0, 0.9, 0.5);                     // the chassis
  box(g, body, 2.5, 2.2, 2.6, 0, 2.1, -3.8);                    // the cab
  box(g, glass, 2.3, 0.9, 0.05, 0, 2.6, -5.12);                 // windscreen
  for (const s of [-1, 1]) {
    box(g, glass, 0.05, 0.7, 1.2, s * 1.26, 2.6, -3.9);
    ball(g, bright(0xfff4c0), 0.16, 0.16, 0.05, s * 0.9, 1.5, -5.12);
  }
  box(g, metal, 2.4, 0.3, 0.2, 0, 1.1, -5.15);                  // bumper
  // The trailer: a floor, a roof, and bars all round
  box(g, body, 2.6, 0.25, 7.6, 0, 1.3, 1.6);
  box(g, body, 2.6, 0.2, 7.6, 0, 4.1, 1.6);
  for (let n = 0; n < 13; n++) {
    for (const s of [-1, 1]) post(g, metal, 0.05, 0.05, 2.7, s * 1.25, 2.75, -2.1 + n * 0.62);
  }
  for (const s of [-1, 1]) post(g, metal, 0.05, 0.05, 2.7, s * 0.6, 2.75, 5.35);
  const sign = signPicture("DINOSAUR TRANSPORT", "#f0f0f0", "#2a5a2a", 512, 64);
  for (const s of [-1, 1]) {
    const p = piece(g, new THREE.PlaneGeometry(7, 0.55), sign, s * 1.32, 3.75, 1.6);
    p.rotation.y = s * Math.PI / 2;
  }
  // Wheels
  for (const z of [-3.8, 0.8, 2.4, 4.2]) {
    for (const s of [-1, 1]) {
      const w = piece(g, new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12), dark, s * 1.2, 0.55, z);
      w.rotation.z = Math.PI / 2;
    }
  }
  // A hay bale and a water trough in the cage, for the comfort of the passengers
  box(g, paint(0xe0c060), 1, 0.6, 0.8, 0.5, 1.75, 4);
  box(g, paint(0x6a8ab0), 0.8, 0.4, 1.6, -0.6, 1.65, 3.6);
  shade(g);
  return g;
}

// The trucks on Treetop Island (only there on the days they come), with their cargo ferry at the dock
islandTrucks = (function () {
  const g = new THREE.Group();
  const colours = [0x2a7a3a, 0xd8a020, 0x2a6ab8];
  const face = Math.atan2(-(DOCK.x - TRUCK_DEPOT.x), -(DOCK.z - TRUCK_DEPOT.z));     // (they face the dock)
  colours.forEach(function (c, n) {
    const t = makeTruck(c);
    const side = (n - 1) * 4.5;
    const x = TRUCK_DEPOT.x + Math.cos(face) * side, z = TRUCK_DEPOT.z - Math.sin(face) * side;
    t.position.set(x, groundAt(x, z), z);
    t.rotation.y = face;
    g.add(t);
  });
  g.userData.face = face;
  g.visible = false;
  scene.add(g);
  return g;
})();
// A big flat cargo ferry, with a ramp at the front and a little bridge at the back
function makeFerry() {
  const g = new THREE.Group();
  box(g, paint(0x2a3a5a), 12, 2.4, 34, 0, 0.4, 0);
  box(g, paint(0xd8d8d8), 12.2, 0.2, 34.2, 0, 1.65, 0);
  box(g, paint(0xc83a2a), 12.3, 0.5, 34.3, 0, -0.5, 0);
  box(g, paint(0xf0f0f0), 6, 4, 5, 0, 3.7, 13);
  box(g, new THREE.MeshPhongMaterial({ color: 0x9ad8ff }), 5.6, 1, 0.1, 0, 4.6, 10.45);
  post(g, paint(0xc83a2a), 0.5, 0.5, 3, 0, 7, 14);
  const ramp = box(g, paint(0x9a9a9a), 6, 0.3, 6, 0, 0.6, -19);
  ramp.rotation.x = -0.25;
  shade(g);
  return g;
}
cargoFerry = (function () {
  const f = makeFerry();
  const spot = dockSpot(DOCK.long + 4, 16);
  f.position.set(spot.x, 0, spot.z);
  f.rotation.y = -DOCK.turn + Math.PI / 2;
  f.visible = false;
  scene.add(f);
  return f;
})();

// ----- Dinoville -----
// Its own land (the main island's land shape doesn't reach this far)
const mainLand = (function () {
  const shape = new THREE.PlaneGeometry(1400, 1400, 175, 175);
  shape.rotateX(-Math.PI / 2);
  shape.translate(MAINLAND.x, 0, MAINLAND.z);
  const spots = shape.attributes.position;
  const colours = new Float32Array(spots.count * 3);
  const colour = new THREE.Color();
  const roll = seeded(777);
  for (let i = 0; i < spots.count; i++) {
    const x = spots.getX(i), z = spots.getZ(i);
    const y = groundAt(x, z);
    spots.setY(i, y);
    if (y < -0.3) colour.setHex(0x3a7a8a);
    else if (y < 1.2) colour.setHex(0xe8d8a0);
    else colour.setHex(gap({ x: x, z: z }, SANCTUARY) < SANCTUARY.r ? 0x7ac85a : 0x6ab84a);
    colour.multiplyScalar(1 + 0.12 * roll());
    colours[i * 3] = colour.r; colours[i * 3 + 1] = colour.g; colours[i * 3 + 2] = colour.b;
  }
  shape.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  shape.computeVertexNormals();
  const land = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({ vertexColors: true, map: grassTexture }));
  land.userData.isLand = true;
  land.receiveShadow = true;
  land.visible = false;
  scene.add(land);
  return land;
})();

// Everything built in Dinoville: roads, houses, shops, the square, the sanctuary, the park, the harbour
const townGroup = (function () {
  const g = new THREE.Group();
  const Y = TOWN_Y;
  const road = paint(0x4a4a4e), pave = paint(0xb8b4a8), line = bright(0xfff0a0), white = paint(0xf4f4f4);
  // Roads, with pavements either side and a dashed line down the middle
  for (const r of ROADS) {
    const along = r.z0 === r.z1;
    const long = along ? Math.abs(r.x1 - r.x0) : Math.abs(r.z1 - r.z0);
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    box(g, pave, along ? long + 4 : r.w + 4, 0.1, along ? r.w + 4 : long + 4, cx, Y + 0.04, cz);
    box(g, road, along ? long : r.w, 0.1, along ? r.w : long, cx, Y + 0.08, cz);
    for (let t = 4; t < long; t += 8) box(g, line, along ? 3 : 0.2, 0.02, along ? 0.2 : 3, along ? Math.min(r.x0, r.x1) + t : cx, Y + 0.14, along ? cz : Math.min(r.z0, r.z1) + t);
  }
  // Houses: all the walls are one shape drawn many times, and so are the roofs, doors and windows
  const n = HOUSES.length;
  const walls = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
  const roofShape = new THREE.ConeGeometry(0.75, 1, 4);
  roofShape.rotateY(Math.PI / 4);
  const roofs = new THREE.InstancedMesh(roofShape, new THREE.MeshLambertMaterial({ color: 0xffffff }), n);
  const doors = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paint(0x6a4a2a), n);
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhongMaterial({ color: 0x9ad0f0, shininess: 90 }), n * 2);
  const tint = new THREE.Color();
  HOUSES.forEach(function (h, i) {
    helper.rotation.set(0, 0, 0);
    helper.position.set(h.x, Y + h.high / 2, h.z); helper.scale.set(h.w, h.high, h.d); helper.updateMatrix();
    walls.setMatrixAt(i, helper.matrix); walls.setColorAt(i, tint.setHex(h.colour));
    helper.position.set(h.x, Y + h.high + 1.3, h.z); helper.scale.set(h.w * 1.42, 2.6, h.d * 1.42); helper.updateMatrix();
    roofs.setMatrixAt(i, helper.matrix); roofs.setColorAt(i, tint.setHex(h.roof));
    // The door and two windows go on the side facing the road
    const fx = h.face === "east" ? 1 : h.face === "west" ? -1 : 0, fz = h.face === "south" ? 1 : h.face === "north" ? -1 : 0;
    const out = (fx ? h.w : h.d) / 2 + 0.05;
    helper.position.set(h.x + fx * out, Y + 1, h.z + fz * out); helper.scale.set(fx ? 0.1 : 1.1, 2, fz ? 0.1 : 1.1); helper.updateMatrix();
    doors.setMatrixAt(i, helper.matrix);
    for (const s of [-1, 1]) {
      helper.position.set(h.x + fx * out + (fz ? s * 2.6 : 0), Y + 2, h.z + fz * out + (fx ? s * 2.6 : 0)); helper.scale.set(fx ? 0.1 : 1.2, 1, fz ? 0.1 : 1.2); helper.updateMatrix();
      windows.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), helper.matrix);
    }
  });
  for (const mesh of [walls, roofs, doors, windows]) { mesh.castShadow = true; g.add(mesh); }
  // The shops, each with a big sign
  for (const shop of SHOPS) {
    box(g, paint(shop.colour), 12, 5, 10, shop.x, Y + 2.5, shop.z);
    box(g, paint(0xf0f0f0), 12.4, 0.4, 10.4, shop.x, Y + 5.2, shop.z);
    const front = shop.z < 150 ? 1 : -1;            // (they face Main Street)
    box(g, new THREE.MeshPhongMaterial({ color: 0x9ad0f0 }), 8, 2.2, 0.1, shop.x, Y + 1.6, shop.z + front * 5.05);
    const sign = piece(g, new THREE.PlaneGeometry(8, 1.4), signPicture(shop.name, "#ffffff", "#" + new THREE.Color(shop.colour).multiplyScalar(0.6).getHexString()), shop.x, Y + 4.1, shop.z + front * 5.1);
    sign.rotation.y = front > 0 ? 0 : Math.PI;
    // a stripy awning
    const awning = box(g, paint(0xf04a4a), 9, 0.1, 1.6, shop.x, Y + 3, shop.z + front * 5.8);
    awning.rotation.x = front * 0.3;
  }
  // The town square: a fountain, a statue of a Parasaurolophus, and benches
  const sq = TOWN_SQUARE;
  piece(g, new THREE.CylinderGeometry(sq.r, sq.r, 0.12, 32), pave, sq.x, Y + 0.1, sq.z);
  piece(g, new THREE.CylinderGeometry(5, 5.4, 0.9, 20), paint(0xc8c4b8), sq.x, Y + 0.5, sq.z);
  piece(g, new THREE.CylinderGeometry(4.6, 4.6, 0.1, 20), new THREE.MeshPhongMaterial({ color: 0x5ac8f0, shininess: 120 }), sq.x, Y + 0.9, sq.z);
  post(g, paint(0xc8c4b8), 0.4, 0.4, 3, sq.x, Y + 2, sq.z);
  const statue = makeDino("para");
  statue.group.traverse(function (p) { if (p.isMesh) p.material = paint(0xb8b0a0); });
  statue.group.scale.setScalar(0.45);
  statue.group.position.set(sq.x, Y + 3.4, sq.z);
  g.add(statue.group);
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4;
    const bench = box(g, paint(0x8a5a3a), 3, 0.15, 0.8, sq.x + Math.cos(a) * 12, Y + 0.6, sq.z + Math.sin(a) * 12);
    bench.rotation.y = -a + Math.PI / 2;
  }
  // Street lamps along Main Street
  for (let x = -2900; x < -2220; x += 40) {
    for (const s of [-1, 1]) {
      post(g, paint(0x3a3a3a), 0.12, 0.12, 5, x, Y + 2.5, 150 + s * 7);
      ball(g, bright(0xfff4c0), 0.35, 0.3, 0.35, x, Y + 5.1, 150 + s * 7);
    }
  }
  // The Dino Sanctuary: a tall wooden fence all round, with a gate and a sign
  const fence = paint(0x8a6a4a);
  const count = Math.round(SANCTUARY.r * Math.PI * 2 / 4);
  for (let k = 0; k < count; k++) {
    const a = k / count * Math.PI * 2;
    if (Math.abs(turnGap(a, Math.PI / 2)) < 0.06) continue;      // (the gate, facing town)
    const x = SANCTUARY.x + Math.cos(a) * SANCTUARY.r, z = SANCTUARY.z + Math.sin(a) * SANCTUARY.r;
    post(g, fence, 0.15, 0.15, 3, x, Y + 1.5, z);
    const rail = box(g, fence, 0.1, 0.2, 4.1, x, Y + 2.4, z);
    rail.rotation.y = -a;
  }
  const gate = { x: SANCTUARY.x, z: SANCTUARY.z + SANCTUARY.r };
  for (const s of [-1, 1]) post(g, fence, 0.4, 0.4, 5, gate.x + s * 7, Y + 2.5, gate.z);
  piece(g, new THREE.PlaneGeometry(13, 1.6), signPicture("DINO SANCTUARY", "#2a5a2a", "#ffffff", 512, 64), gate.x, Y + 4.6, gate.z + 0.3);
  // Dinoville Park: trees, a pond, and benches
  piece(g, new THREE.CylinderGeometry(14, 14, 0.1, 24), new THREE.MeshPhongMaterial({ color: 0x4ab0d8, shininess: 120 }), TOWN_PARK.x + 20, Y + 0.06, TOWN_PARK.z - 10);
  const roll = seeded(99);
  for (let k = 0; k < 18; k++) {
    const a = roll() * Math.PI * 2, r = 25 + roll() * 40;
    const x = TOWN_PARK.x + Math.cos(a) * r, z = TOWN_PARK.z + Math.sin(a) * r;
    post(g, paint(0x6a4a30), 0.3, 0.3, 4, x, Y + 2, z);
    ball(g, paint([0x3a8a3a, 0x4a9a3a, 0x2a7a32][k % 3]), 2.6, 2.4, 2.6, x, Y + 5, z);
  }
  // The harbour: a pier out into the sea, a ferry alongside it, and a welcome sign
  const pierX = HARBOUR.x + 60;
  box(g, paint(0x8a6a4a), 50, 0.4, 6, pierX + 10, 1.2, HARBOUR.z);
  for (let k = 0; k < 10; k++) for (const s of [-1, 1]) post(g, paint(0x5a4030), 0.25, 0.25, 8, pierX - 12 + k * 5, -2.5, HARBOUR.z + s * 2.8);
  const ferry = makeFerry();
  ferry.position.set(pierX + 15, 0, HARBOUR.z - 12);
  ferry.rotation.y = Math.PI / 2;
  g.add(ferry);
  for (const s of [-1, 1]) post(g, paint(0x8a6a4a), 0.3, 0.3, 5, HARBOUR.x + 14, Y + 2.5, HARBOUR.z + s * 8);
  const welcome = piece(g, new THREE.PlaneGeometry(14, 2), signPicture("WELCOME TO DINOVILLE\nwhere people and dinosaurs live together!", "#fff4d8", "#2a5a2a", 512, 96), HARBOUR.x + 14, Y + 5.6, HARBOUR.z);
  welcome.rotation.y = -Math.PI / 2;          // (facing town, so you can read it when you arrive)
  shade(g);
  g.visible = false;
  scene.add(g);
  return g;
})();
// The truck waiting at the harbour to take you back to Treetop Island
harbourTruck = (function () {
  const t = makeTruck(0x2a7a3a);
  t.position.set(HARBOUR.x, TOWN_Y, HARBOUR.z - 10);
  t.rotation.y = -Math.PI / 2;            // (facing the sea)
  townGroup.add(t);
  return t;
})();

// ----- The people of Dinoville -----
const PEOPLE_SAY = [
  "Welcome to Dinoville! Mind the Compsognathus: they LOVE sandwiches.",
  "My next-door neighbour is a Parasaurolophus. It honks me awake every single morning!",
  "Have you been to the Dino Sanctuary, up the road to the north? The Brachiosaurus are SO tall!",
  "Did you come over on the trucks from Treetop Island? I've always wanted to go there!",
  "I'm a dinosaur vet. Today I gave a Triceratops a check-up. It was very ticklish.",
  "The Gallimimus in the park are faster than my bike!",
  "Have you tried the Dino Diner? Their Bronto Burgers are made of vegetables, just like what a Brachiosaurus eats.",
  "Shh... a Pachycephalosaurus is having a nap by the pond in the park.",
  "We have Dino Crossings on every road. Stegosaurus are very slow at crossing!",
  "The best thing about living here? You never know who'll pop round for tea. Last week it was an Oviraptor!",
  "My little sister wants a pet Triceratops. Mum says it won't fit in the garden.",
  "The trucks bring new dinosaurs from Treetop Island every few days. Everyone comes to the harbour to say hello!",
];
function makePerson(shirt, trousers, hair) {
  const g = new THREE.Group();
  const skin = paint([0xf0c8a0, 0xd8a070, 0xa86a40, 0x7a4a2a][Math.floor(Math.random() * 4)]);
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.13, 0.8, 0);
    box(leg, paint(trousers), 0.18, 0.75, 0.2, 0, -0.38, 0);
    box(leg, paint(0x2a2a2a), 0.2, 0.12, 0.28, 0, -0.76, -0.04);
    g.add(leg);
    legs.push(leg);
  }
  box(g, paint(shirt), 0.5, 0.6, 0.28, 0, 1.1, 0);
  for (const s of [-1, 1]) box(g, paint(shirt), 0.13, 0.55, 0.14, s * 0.32, 1.12, 0);
  ball(g, skin, 0.2, 0.23, 0.2, 0, 1.62, 0);
  ball(g, paint(hair), 0.21, 0.13, 0.21, 0, 1.75, 0.03);
  shade(g);
  return { group: g, legs: legs };
}
(function () {
  const roll = seeded(321);
  const shirts = [0xe84a4a, 0x4a8ae8, 0x4ac86a, 0xf0c040, 0xa85ad8, 0xf08a3a, 0x3ac8c8, 0xf0f0f0];
  const trousers = [0x2a3a6a, 0x3a3a3a, 0x6a5a3a, 0x2a5a3a];
  const hairs = [0x2a1a10, 0x6a4020, 0xe8c070, 0x1a1a1a, 0xa83a20, 0xc8c8c8];
  for (let n = 0; n < 26; n++) {
    const r = ROADS[n % ROADS.length];
    const m = makePerson(shirts[Math.floor(roll() * shirts.length)], trousers[Math.floor(roll() * trousers.length)], hairs[Math.floor(roll() * hairs.length)]);
    townGroup.add(m.group);
    people.push({ model: m, road: r, t: roll(), dir: roll() < 0.5 ? 1 : -1, side: roll() < 0.5 ? 1 : -1, speed: 1 + roll() * 0.6, x: 0, z: 0, yaw: 0, line: n % PEOPLE_SAY.length, chatUntil: 0 });
  }
})();
function updatePeople(dt) {
  if (me.x > -1700) return;
  for (const p of people) {
    const r = p.road, along = r.z0 === r.z1;
    const long = along ? Math.abs(r.x1 - r.x0) : Math.abs(r.z1 - r.z0);
    const chatting = state.time < p.chatUntil;
    if (!chatting) {
      p.t += p.dir * p.speed * dt / long;
      if (p.t > 1 || p.t < 0) { p.dir = -p.dir; p.t = clamp(p.t, 0, 1); }
    }
    const off = p.side * (r.w / 2 + 1.2);
    const x = along ? Math.min(r.x0, r.x1) + p.t * long : r.x0 + off;
    const z = along ? r.z0 + off : Math.min(r.z0, r.z1) + p.t * long;
    p.x = x; p.z = z;
    // they face the way they walk (or turn to look at you while they're chatting)
    p.yaw = chatting ? Math.atan2(-(me.x - x), -(me.z - z)) : along ? (p.dir > 0 ? -Math.PI / 2 : Math.PI / 2) : (p.dir > 0 ? Math.PI : 0);
    const m = p.model;
    m.group.position.set(x, TOWN_Y + 0.1, z);
    m.group.rotation.y = p.yaw;
    const swing = chatting ? 0 : Math.sin(wall * 7 + p.line) * 0.5;
    m.legs[0].rotation.x = swing;
    m.legs[1].rotation.x = -swing;
  }
}

// ----- The trucks' visits -----
function trucksHere() {
  return !!(state.trucks && state.trucks.here === state.day && timeOfDay() < DUSK);
}
function trucksNewDay(day) {
  if (!state.trucks) state.trucks = { next: 70, here: 0, trips: 0 };
  if (day < state.trucks.next) return;
  state.trucks.here = day;
  state.trucks.next = day + TRUCK_EVERY;
  takeDinosaurs(day);
}
// The trucks round up some of the friendly dinosaurs to take to their new homes
function takeDinosaurs(day) {
  if (!state.mainland) state.mainland = {};
  const room = {};
  for (const h of HERDS) if (h.town) room[h.kind] = (room[h.kind] || 0) + h.count;
  const list = dinos.filter(function (d) {
    return !d.isPet && !d.gone && !d.herd.town && TAKEABLE.includes(d.kind) && d.x > -1700 && isleGap(d.x, d.z) > GRAND_ISLE.r + 200 && (state.mainland[d.kind] || 0) < room[d.kind];
  });
  const taken = [];
  for (let n = 0; n < 4 && list.length; n++) {
    const d = list.splice(Math.floor(Math.random() * list.length), 1)[0];
    if ((state.mainland[d.kind] || 0) >= room[d.kind]) continue;
    state.mainland[d.kind] = (state.mainland[d.kind] || 0) + 1;
    d.gone = true;
    d.backAt = state.time + DAY * 3;            // (a new one turns up in its herd on the island, later on)
    taken.push(SPECIES[d.kind].name);
  }
  syncMainland();
  const words = taken.length ? taken.length === 1 ? "a " + taken[0] : taken.slice(0, -1).join(", ") + " and " + taken[taken.length - 1] : "no dinosaurs this time (Dinoville is full up!)";
  if (!state.trucks.seen) {
    state.trucks.seen = true;
    showCard("BEEP BEEP! A huge cargo ferry has pulled up next to Treetop Dock, and three big trucks have rolled off it onto the Truck Depot!\n\nThe drivers wave. \"We're from Dinoville, on the mainland. It's a town where people and dinosaurs live side by side! We take some of the friendly dinosaurs there, to live in our Dino Sanctuary, our park, and even our streets. They love it.\"\n\nToday they're taking " + words + ".\n\n\"Want to come and see? Hop in a truck before sunset! There's always a truck at Dinoville Harbour to bring you back.\" (The trucks come back every " + TRUCK_EVERY + " days.)", save);
  } else say("The dinosaur trucks are back at the Truck Depot by the dock! Today they're taking " + words + " to Dinoville. Hop in before sunset to go too!", 8);
}
// Which of Dinoville's dinosaurs are there? (Only the ones the trucks have brought so far.)
function syncMainland() {
  const seen = {};
  for (const d of dinos) {
    if (!d.herd.town) continue;
    const n = seen[d.kind] = (seen[d.kind] || 0) + 1;
    if (n > ((state.mainland || {})[d.kind] || 0)) { d.gone = true; d.backAt = Infinity; }
    else if (d.backAt === Infinity || !d.synced) { d.gone = true; d.backAt = 0; }     // (it appears, at a spot in its home)
    d.synced = true;
  }
}
let trucksReady = false;
function trucksBegin() {
  trucksReady = true;
  if (!state.trucks) state.trucks = { next: 70, here: 0, trips: 0 };
  for (const d of dinos) d.synced = false;
  syncMainland();
}
function updateTrucks() {
  if (!trucksReady) trucksBegin();       // (in case the game started before this file had loaded)
  islandTrucks.visible = cargoFerry.visible = trucksHere();
  if (state.trucks && state.trucks.here === state.day && timeOfDay() >= DUSK && state.trucks.left !== state.day) {
    state.trucks.left = state.day;
    if (gap(me, TRUCK_DEPOT) < 200) say("Honk honk! The trucks roll back onto the ferry, and it chugs away towards the mainland. They'll be back in " + TRUCK_EVERY + " days.", 6);
  }
}

// ----- Going to Dinoville and back -----
function toMainland() {
  const first = !state.trucks.trips;
  state.trucks.trips++;
  me.riding = null;
  me.x = HARBOUR.x - 12; me.z = HARBOUR.z + 6; me.yaw = Math.PI / 2;
  syncMainland();
  if (window.bringOwenAlong) bringOwenAlong();
  sound(function () { playNoise(0, 2, 120, 80, 0.3); playTone(2.2, 0.3, 440, 440, 0.15); playTone(2.6, 0.5, 440, 440, 0.15); });
  if (first) showCard("You climb up into the cab. The driver grins, the engine roars, and the truck rumbles onto the ferry.\n\nThe ferry chugs across the sea for a long, long time. Treetop Island gets smaller and smaller behind you...\n\nAt last you arrive at a busy harbour. A big sign says WELCOME TO DINOVILLE. People are walking along the streets, shops have colourful awnings, and right there, in the middle of the road, a Compsognathus is pinching someone's sandwich!\n\nExplore the town, the park, and the Dino Sanctuary up the road to the north. When you want to go home, come back to the truck at the harbour.", save);
  else say("The truck rumbles onto the ferry and carries you across the sea to Dinoville!", 5);
  save();
}
function toIsland() {
  me.riding = null;
  me.x = TRUCK_DEPOT.x - 6; me.z = TRUCK_DEPOT.z + 8; me.yaw = 0;
  if (window.bringOwenAlong) bringOwenAlong();
  sound(function () { playNoise(0, 2, 120, 80, 0.3); });
  say("The truck carries you onto the ferry, across the sea, and back to the Truck Depot on Treetop Island. Home sweet home!", 5);
  save();
}

// ----- What E does near the trucks and in Dinoville -----
function trucksOffers(offer) {
  if (me.up) return;
  if (trucksHere()) {
    for (const t of islandTrucks.children) {
      const cab = { x: t.position.x - Math.sin(t.rotation.y) * 3.8, z: t.position.z - Math.cos(t.rotation.y) * 3.8 };
      offer(gap(me, cab) - 1, 2.6, "Hop in a truck to the mainland (Dinoville)", toMainland);
    }
  }
  if (me.x < -1700) {
    offer(gap(me, { x: HARBOUR.x, z: HARBOUR.z - 10 }) - 4, 3, "Ride the truck back to Treetop Island", toIsland);
    for (const p of people) {
      offer(gap(me, p) - 0.3, 2, "Say hello", function () {
        p.chatUntil = state.time + 6;
        sound(function () { playTone(0, 0.1, 500, 600, 0.05); playTone(0.12, 0.12, 600, 500, 0.05); });
        say("\"" + PEOPLE_SAY[p.line] + "\"", 6);
        p.line = (p.line + 5) % PEOPLE_SAY.length;
      });
    }
  }
}

// ----- The map of Dinoville (painted once, the first time you look at it) -----
let townMap = null;
const TOWN_SCALE = 8.5;
function drawTownMap(pen) {
  const at = function (thing) { return [(thing.x - MAINLAND.x) / TOWN_SCALE + 75, (thing.z - MAINLAND.z) / TOWN_SCALE + 75]; };
  if (!townMap) {
    townMap = document.createElement("canvas");
    townMap.width = townMap.height = 150;
    const p = townMap.getContext("2d");
    for (let i = 0; i < 150; i++) {
      for (let k = 0; k < 150; k++) {
        const x = MAINLAND.x + (i - 75) * TOWN_SCALE, z = MAINLAND.z + (k - 75) * TOWN_SCALE;
        const y = groundAt(x, z);
        p.fillStyle = y < 0 ? "#2f8ab8" : y < 1.2 ? "#e8d8a0" : gap({ x: x, z: z }, SANCTUARY) < SANCTUARY.r ? "#8ad86a" : onRoad(x, z, 0) ? "#5a5a5e" : "#6ab84a";
        p.fillRect(i, k, 1, 1);
      }
    }
    p.fillStyle = "#c86a4a";
    for (const h of HOUSES) { const q = at(h); p.fillRect(q[0] - 0.5, q[1] - 0.5, 1.5, 1.5); }
    p.font = "8px sans-serif"; p.textAlign = "center"; p.fillStyle = "#1a1a1a";
    for (const spot of [SANCTUARY, TOWN_PARK, TOWN_SQUARE, HARBOUR]) { const q = at(spot); p.fillText(spot.name.replace("Dinoville ", ""), q[0], q[1]); }
  }
  pen.drawImage(townMap, 0, 0);
  const dot = function (thing, colour, size) { const q = at(thing); pen.fillStyle = colour; pen.fillRect(q[0] - size / 2, q[1] - size / 2, size, size); };
  if (typeof owen !== "undefined" && owen && state.owen && state.owen.follow) dot(owen, "#ff8a2a", 4);
  dot(me, "#000", 5);
  dot(me, "#fff", 3);
  const q = at(me);
  pen.strokeStyle = "#fff";
  pen.beginPath();
  pen.moveTo(q[0], q[1]);
  pen.lineTo(q[0] - Math.sin(me.yaw) * 7, q[1] - Math.cos(me.yaw) * 7);
  pen.stroke();
}

if (window.TT) {
  Object.assign(window.TT, {
    trucksNewDay: trucksNewDay, trucksHere: trucksHere, toMainland: toMainland, toIsland: toIsland, syncMainland: syncMainland, people: people,
  });
}
