// Treetop Island 3: Owen, his raptors, the Cyclone Bunker, and the secret tunnel to Grand Isle.
// Owen is a weather ranger who camps in the forest north-west of your tree. Talk to him (E) and he
// tells you about the Cyclone Bunker, then about a secret tunnel behind the Whispering Waterfall
// that goes all the way under the sea to Grand Isle. Then he joins your adventures, and his three
// raptors (Dash, Flicker and Scout) chase off anything that comes after you.

const OWEN_RAPTORS = ["Dash", "Flicker", "Scout"];
let owen = null;              // Owen's model and where he is: { model, legs, x, z, yaw, moving }
const owenPack = [];          // his raptors: like dinosaurs, but they belong to Owen
let packBusyUntil = 0, tooBigSaidAt = -99, owenLineAt = 0;

// ----- How things look -----

// Owen: a wide-brimmed ranger's hat, a green shirt, a red neckerchief, cargo shorts and big boots,
// a backpack, and a whistle round his neck for calling his raptors
function makeOwen() {
  const g = new THREE.Group();
  const skin = paint(0xd8a070), shirt = paint(0x4a7a4a), shorts = paint(0x8a7a5a), boot = paint(0x4a3020);
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.14, 0.85, 0);
    box(leg, shorts, 0.2, 0.4, 0.22, 0, -0.18, 0);
    box(leg, skin, 0.14, 0.32, 0.14, 0, -0.5, 0);
    box(leg, boot, 0.2, 0.18, 0.3, 0, -0.76, -0.04);
    g.add(leg);
    legs.push(leg);
  }
  box(g, shirt, 0.56, 0.62, 0.32, 0, 1.17, 0);
  box(g, paint(0x5a4a3a), 0.58, 0.07, 0.34, 0, 0.88, 0);                 // a belt
  box(g, paint(0x8a5a2a), 0.44, 0.5, 0.2, 0, 1.2, 0.25);                 // the backpack
  box(g, paint(0xd8302a), 0.3, 0.1, 0.3, 0, 1.5, -0.03);                 // the red neckerchief
  ball(g, paint(0xe8e8e8), 0.035, 0.035, 0.035, 0, 1.32, -0.18);         // the silver whistle
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.36, 1.42, 0);
    box(arm, shirt, 0.15, 0.3, 0.16, 0, -0.12, 0);
    box(arm, skin, 0.12, 0.34, 0.12, 0, -0.42, 0);
    g.add(arm);
    arms.push(arm);
  }
  ball(g, skin, 0.22, 0.25, 0.22, 0, 1.78, 0);                           // head
  ball(g, paint(0x5a3a22), 0.2, 0.09, 0.14, 0, 1.64, -0.1);              // a short brown beard
  for (const s of [-1, 1]) ball(g, paint(0x1a1a1a), 0.03, 0.03, 0.02, s * 0.08, 1.82, -0.2);
  const hat = paint(0xb89a6a);
  piece(g, new THREE.CylinderGeometry(0.46, 0.46, 0.04, 16), hat, 0, 1.96, 0);     // the wide brim
  piece(g, new THREE.CylinderGeometry(0.2, 0.24, 0.22, 12), hat, 0, 2.07, 0);
  piece(g, new THREE.CylinderGeometry(0.245, 0.245, 0.05, 12), paint(0x5a3a22), 0, 2.0, 0);
  shade(g);
  return { group: g, legs: legs, arms: arms };
}

// Owen's camp: a tent, a campfire with logs to sit on, a weather station, and a fenced pen for the raptors
const owenCamp = (function () {
  const g = new THREE.Group();
  const c = OWEN_CAMP, y = groundAt(c.x, c.z);
  g.position.set(c.x, y, c.z);
  // The tent: two sloping sides and a door flap
  const canvas = new THREE.MeshLambertMaterial({ color: 0x6a8a4a, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const side = box(g, canvas, 2.6, 0.06, 3.2, s * 0.95, 1.05, -3);
    side.rotation.z = s * 0.82;
  }
  box(g, paint(0x3a2a1a), 0.1, 2, 0.1, 0, 1, -1.4);
  box(g, paint(0x2a2a22), 1, 1.2, 0.05, 0, 0.6, -1.38);
  // The campfire
  for (let n = 0; n < 7; n++) ball(g, paint(0x8a8a8a), 0.2, 0.14, 0.2, Math.cos(n * 0.9) * 0.7, 0.08, 2 + Math.sin(n * 0.9) * 0.7);
  for (let n = 0; n < 3; n++) box(g, paint(0x4a2a1a), 0.12, 0.12, 0.9, 0, 0.12, 2).rotation.y = n;
  const flames = [];
  for (let n = 0; n < 3; n++) flames.push(piece(g, new THREE.ConeGeometry(0.18, 0.6, 6), new THREE.MeshBasicMaterial({ color: n % 2 ? 0xff8a1a : 0xffd23a }), Math.cos(n * 2.1) * 0.15, 0.4, 2 + Math.sin(n * 2.1) * 0.15));
  for (const s of [-1, 1]) piece(g, new THREE.CylinderGeometry(0.22, 0.22, 1.6, 8), paint(0x6a4a2a), s * 1.9, 0.22, 2).rotation.x = Math.PI / 2;
  // A weather station: a pole with a spinning wind cup, and a little white box
  post(g, paint(0xd8d8d8), 0.05, 0.05, 3.4, 3.6, 1.7, -0.5);
  box(g, paint(0xf0f0f0), 0.5, 0.4, 0.3, 3.6, 1.5, -0.5);
  const cups = new THREE.Group();
  cups.position.set(3.6, 3.45, -0.5);
  for (let n = 0; n < 3; n++) {
    const a = n * Math.PI * 2 / 3;
    box(cups, paint(0xd8d8d8), 0.5, 0.03, 0.03, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25).rotation.y = -a;
    ball(cups, paint(0xd8302a), 0.08, 0.08, 0.08, Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5);
  }
  g.add(cups);
  // The raptor pen: a ring of fence posts with rails
  const wood = paint(0x7a5a3a);
  for (let n = 0; n < 16; n++) {
    const a = n / 16 * Math.PI * 2;
    if (n === 4) continue;            // (the gate is open)
    post(g, wood, 0.07, 0.07, 1.4, -4 + Math.cos(a) * 3.2, 0.7, 1.5 + Math.sin(a) * 3.2);
    const rail = box(g, wood, 0.06, 0.08, 1.3, -4 + Math.cos(a + 0.2) * 3.2, 1.1, 1.5 + Math.sin(a + 0.2) * 3.2);
    rail.rotation.y = -a;
  }
  // A sign
  const sc = document.createElement("canvas");
  sc.width = 256; sc.height = 64;
  const pen = sc.getContext("2d");
  pen.fillStyle = "#7a5a3a"; pen.fillRect(0, 0, 256, 64);
  pen.fillStyle = "#fff4d8"; pen.font = "bold 30px sans-serif"; pen.textAlign = "center";
  pen.fillText("OWEN'S CAMP", 128, 43);
  post(g, wood, 0.06, 0.06, 1.6, 5.2, 0.8, 3.5);
  piece(g, new THREE.PlaneGeometry(1.4, 0.35), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(sc), side: THREE.DoubleSide }), 5.2, 1.5, 3.47);
  shade(g);
  scene.add(g);
  g.userData.flames = flames;
  g.userData.cups = cups;
  return g;
})();

// The top of the Cyclone Bunker: a low concrete hump with a slanted steel door, vent pipes and a sign
const bunkerTop = (function () {
  const g = new THREE.Group();
  const y = groundAt(BUNKER.x, BUNKER.z);
  g.position.set(BUNKER.x, y, BUNKER.z);
  const concrete = paint(0x9a9890), steel = paint(0x6a6e72), stripe = paint(0xffc81a), dark = paint(0x2a2a2a);
  piece(g, new THREE.SphereGeometry(BUNKER.r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), concrete, 0, -BUNKER.r * 0.72, 0);
  // The doorway: a concrete frame sticking out of the hump, with a slanted double door
  box(g, concrete, 3, 1.6, 2.2, 0, 0.8, BUNKER.r - 2);
  const door = box(g, steel, 2.2, 0.12, 1.9, 0, 1.25, BUNKER.r - 1.1);
  door.rotation.x = -0.45;
  box(g, dark, 0.05, 0.13, 1.9, 0, 1.26, BUNKER.r - 1.1).rotation.x = -0.45;
  for (let n = 0; n < 6; n++) {
    const s = box(g, n % 2 ? dark : stripe, 0.36, 0.14, 0.16, -0.9 + n * 0.36, 0.86, BUNKER.r - 0.25);
    s.rotation.x = -0.45;
  }
  for (const s of [-1, 1]) {
    post(g, steel, 0.12, 0.12, 1.4, s * 2.5, 2.2, -1);
    piece(g, new THREE.CylinderGeometry(0.2, 0.2, 0.15, 8), dark, s * 2.5, 2.95, -1);
  }
  const sc = document.createElement("canvas");
  sc.width = 256; sc.height = 96;
  const pen = sc.getContext("2d");
  pen.fillStyle = "#ffc81a"; pen.fillRect(0, 0, 256, 96);
  pen.fillStyle = "#1a1a1a"; pen.font = "bold 30px sans-serif"; pen.textAlign = "center";
  pen.fillText("CYCLONE", 128, 40);
  pen.fillText("BUNKER", 128, 78);
  piece(g, new THREE.PlaneGeometry(1.4, 0.52), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(sc), side: THREE.DoubleSide }), 0, 1.25, BUNKER.r - 0.88);
  shade(g);
  scene.add(g);
  return g;
})();

// Inside the bunker: bunk beds, shelves of tins and water, a radio, and a rack for the cyclone gear
(function () {
  const g = new THREE.Group();
  g.position.set(BUNKER.x, UNDER_Y, BUNKER.z);
  const metal = paint(0x7a7e82), blanket = paint(0x3a5a9a), tin = paint(0xd8d8c8), water = paint(0x6ac8f0);
  for (const s of [-1, 1]) {
    for (const h of [0.5, 1.6]) {
      box(g, metal, 0.9, 0.08, 2.2, s * 3, h, -2.6);
      box(g, blanket, 0.85, 0.15, 2.1, s * 3, h + 0.1, -2.6);
    }
    for (const dz of [-1.5, -3.7]) post(g, metal, 0.05, 0.05, 2, s * 3 + 0.42, 1, dz);
  }
  for (let h = 0; h < 3; h++) {
    box(g, metal, 2.4, 0.06, 0.6, 3.6, 0.5 + h * 0.7, 2.2);
    for (let n = 0; n < 5; n++) piece(g, new THREE.CylinderGeometry(0.1, 0.1, 0.22, 8), h % 2 ? water : tin, 2.6 + n * 0.45, 0.65 + h * 0.7, 2.2);
  }
  box(g, paint(0x3a3a3a), 0.7, 0.4, 0.4, 0, 0.9, -BUNKER.r + 1.2);        // the emergency radio
  box(g, paint(0x8a6a4a), 1.2, 0.7, 0.6, 0, 0.35, -BUNKER.r + 1.2);
  ball(g, paint(0xff2a1a), 0.05, 0.05, 0.05, 0.25, 1.05, -BUNKER.r + 1.0);
  // The gear rack (the cyclone gear hangs on it until you take it)
  post(g, metal, 0.05, 0.05, 2.2, -BUNKER.r + 1.1, 1.1, -0.8);
  post(g, metal, 0.05, 0.05, 2.2, -BUNKER.r + 1.1, 1.1, 0.8);
  box(g, metal, 0.06, 0.06, 1.7, -BUNKER.r + 1.1, 2.1, 0);
  shade(g);
  scene.add(g);
})();

// The secret tunnel: a dark crack behind the waterfall (you only notice it close up), and a rocky
// cave mouth on Grand Isle's north beach
(function () {
  const rock = paint(0x6a6660), dark = new THREE.MeshBasicMaterial({ color: 0x0a0a0c });
  const crack = piece(scene, new THREE.PlaneGeometry(1.4, 3), dark, FALLS.x + 1.2, groundAt(FALLS.x, FALLS.z - 5) + 1.4, FALLS.z - 5.9);
  crack.rotation.y = 0;
  const g = new THREE.Group();
  const c = GI_CAVE;
  g.position.set(c.x, groundAt(c.x, c.z), c.z);
  for (let n = 0; n < 9; n++) {
    const a = Math.PI * (n / 8);
    ball(g, rock, 2.4, 2.2, 2.4, Math.cos(a) * 4.5, Math.sin(a) * 5, -3);
  }
  for (const s of [-1, 1]) ball(g, rock, 4, 3, 5, s * 6.5, 1.5, -5);
  ball(g, rock, 8, 4, 6, 0, 6.5, -7);
  const hole = piece(g, new THREE.CircleGeometry(3.6, 16, 0, Math.PI), dark, 0, 0.05, -2.2);
  hole.position.y = 0;
  shade(g);
  scene.add(g);
})();

// ----- Owen and his raptors -----

function freshOwen() {
  return { stage: 0, follow: false, x: OWEN_CAMP.x + 1.5, z: OWEN_CAMP.z + 3.5 };
}
// (Called when a game starts or loads)
function resetOwen() {
  if (!state.owen) state.owen = freshOwen();
  if (!owen) {
    owen = makeOwen();
    owen.x = 0; owen.z = 0; owen.yaw = 0; owen.moving = 0;
    scene.add(owen.group);
    OWEN_RAPTORS.forEach(function (name, n) {
      const m = makeDino("owenraptor");
      scene.add(m.group);
      owenPack.push({ name: name, kind: "owenraptor", id: 900 + n, herd: { walk: 2.2, run: 8.8 }, model: m, x: 0, z: 0, y: 0, yaw: 0, moving: 0, goal: null });
    });
  }
  owen.x = state.owen.x; owen.z = state.owen.z;
  owenPack.forEach(function (r, n) { r.x = owen.x - 2 + n * 2; r.z = owen.z + 2.5; r.goal = null; });
}

// Can Owen follow you where you are right now? (Not up in the trees, underground, at sea, or flying high.)
function owenCanFollow() {
  return !me.up && !me.under && !me.boat && !me.gyro && !me.gondola && !me.train && !me.zip && !me.carousel && !(me.fly && me.flyH - groundAt(me.x, me.z) > 4);
}
// A dry spot near you for Owen to pop up at (when he catches up)
function spotNearMe(back) {
  for (let n = 0; n < 12; n++) {
    const a = me.yaw + Math.PI * 0 + (n - 6) * 0.5;
    const x = me.x + Math.sin(a) * back, z = me.z + Math.cos(a) * back;
    if (groundAt(x, z) > 0.4 && !blockedAt(x, z, 0.6)) return { x: x, z: z };
  }
  return null;
}
function walkTowards(thing, x, z, speed, dt, stopAt) {
  const dx = x - thing.x, dz = z - thing.z, far = Math.hypot(dx, dz);
  thing.moving = 0;
  if (far < stopAt) return far;
  const step = Math.min(far - stopAt, speed * dt);
  const nx = thing.x + dx / far * step, nz = thing.z + dz / far * step;
  if (groundAt(nx, nz) > -1.2) {
    thing.x = nx; thing.z = nz;
    thing.moving = step / dt;
  }
  let turn = Math.atan2(-dx, -dz) - thing.yaw;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  thing.yaw += clamp(turn, -6 * dt, 6 * dt);
  return far;
}

function updateOwen(dt) {
  if (!owen || !state.owen) resetOwen();
  const o = state.owen;
  // ----- Owen walks -----
  if (o.follow) {
    if (owenCanFollow()) {
      const far = gap(owen, me);
      if (far > 70) {
        // You got too far ahead: he catches up (with a "Phew! Wait for me!")
        const spot = spotNearMe(4);
        if (spot) {
          owen.x = spot.x; owen.z = spot.z;
          owenPack.forEach(function (r, n) { r.x = spot.x - 2 + n * 2; r.z = spot.z + 2; r.goal = null; });
        }
      } else walkTowards(owen, me.x, me.z, far > 12 ? 9 : far > 6 ? 5 : 3, dt, 3.5);
    } else if (me.up && gap(me, HOME) < 30) {
      walkTowards(owen, HOME.x + 5, HOME.z + 5, 4, dt, 0.5);          // (waits at the bottom of your tree)
    } else owen.moving = 0;
    o.x = owen.x; o.z = owen.z;
  } else {
    owen.moving = 0;
    // Waiting: he turns to look at you when you come close
    if (gap(owen, me) < 12) walkTowards(owen, me.x, me.z, 0.001, dt, 99);
  }
  // ----- His raptors: they trot along next to him, unless they're chasing something off -----
  const target = o.follow && state.time < packBusyUntil ? packTarget : null;
  owenPack.forEach(function (r, n) {
    if (target && !target.gone) {
      const reach = walkTowards(r, target.x + Math.cos(n * 2.1) * 2, target.z + Math.sin(n * 2.1) * 2, 12, dt, 0.5);
      if (reach < 3 + (target.kind ? SPECIES[target.kind].size * 0.15 : 0) && !target.hitByPack) packHit(target);
      return;
    }
    const side = (n - 1) * 2.2, back = 2.5 + (n % 2) * 1.2;
    const x = owen.x + Math.cos(owen.yaw) * side + Math.sin(owen.yaw) * back;
    const z = owen.z - Math.sin(owen.yaw) * side + Math.cos(owen.yaw) * back;
    const far = Math.hypot(x - r.x, z - r.z);
    if (far > 60) { r.x = x; r.z = z; }
    walkTowards(r, x, z, far > 6 ? 10 : 4, dt, 0.6);
    if (!r.moving && gap(owen, me) < 30) {
      // standing still: look at what Owen is looking at
      let turn = owen.yaw - r.yaw;
      r.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * dt * 2;
    }
  });
  if (o.follow) packGuard();
}

// ----- The raptors chase off anything that comes after you -----
let packTarget = null;
function packGuard() {
  if (state.time < packBusyUntil || !owenCanFollow() || gap(owen, me) > 40) return;
  // A hunter chasing you?
  for (const d of dinos) {
    if (d.isPet || d.gone || d.mood !== "chase" || gap(d, me) > 45) continue;
    if (SPECIES[d.kind].size >= 14) {
      if (state.time - tooBigSaidAt > 20) {
        tooBigSaidAt = state.time;
        say("Owen shouts: \"That " + SPECIES[d.kind].name + " is WAY too big for my raptors! RUN!\"", 4);
      }
      return;
    }
    return owenSendPack(d, "Owen blows his whistle! " + OWEN_RAPTORS.join(", ").replace(/, ([^,]*)$/, " and $1") + " leap at the " + SPECIES[d.kind].name + "!");
  }
  // Dinosaur hunters after your Titan Rex?
  for (const h of raiders) {
    if (h.mode === "flee" || h.mode === "gone" || gap(h, owen) > 40) continue;
    return owenSendPack(h, "Owen whistles, and his raptors race at the dinosaur hunters!");
  }
  // A swarm of locusts nibbling you?
  for (const w of swarms) {
    if (Math.hypot(w.x - me.x, w.z - me.z) < 10 && state.time > w.scatterUntil) {
      scatterLocusts(w, "Owen's raptors leap and snap at the giant locusts, and the whole swarm scatters!");
      packBusyUntil = state.time + 6;
      return;
    }
  }
}
function owenSendPack(target, words) {
  packTarget = target;
  target.hitByPack = false;
  packBusyUntil = state.time + 8;
  sound(function () { playTone(0, 0.15, 1800, 2200, 0.1); playTone(0.18, 0.3, 2200, 1700, 0.1); });
  say(words, 4);
}
function packHit(target) {
  target.hitByPack = true;
  soundGrowl();
  if (raiders.includes(target)) {
    // A dinosaur hunter: he drops everything and runs back to the helicopter
    target.mode = "flee";
    say("\"AAARGH! RAPTORS!\" The hunter drops his dart gun and runs for the helicopter!", 4);
  } else {
    scare(target, owenPack[0], 35);
    target.stun = 0.8;
    say("Dash, Flicker and Scout snap and screech at the " + SPECIES[target.kind].name + ". It turns and runs away!", 4);
  }
  packBusyUntil = state.time + 2.5;                // (then they come back to Owen)
}

// ----- Talking to Owen -----
function talkToOwen() {
  const o = state.owen;
  sound(function () { playTone(0, 0.12, 300, 340, 0.06); playTone(0.15, 0.15, 340, 300, 0.06); });
  if (o.stage === 0) {
    o.stage = 1;
    showCard("\"Oh, hello there! I'm Owen. I watch the weather on this island. And these are my raptors: Dash, Flicker and Scout. Don't worry, they only bite baddies.\"\n\n\"Here's something important. If a CYCLONE ever comes, get to the Cyclone Bunker at the edge of Sunny Meadow. It's safe down there, and there's cyclone gear inside: a storm suit, goggles and boots. With those on, the wind can't push you about, and flying branches just bounce off!\"\n\n(The bunker is on your map now. Talk to Owen again!)", save);
  } else if (o.stage === 1) {
    o.stage = 2;
    showCard("Owen looks around, then leans in and whispers. \"Can you keep a secret?\"\n\n\"Behind the Whispering Waterfall there's a hidden tunnel. It goes down under the sea, a LONG way, all the way to GRAND ISLE: an island much, much bigger than this one. The biggest dinosaurs in the world live there. Titanosaurus! 34 metres long!\"\n\n(Walk right round to the back of the waterfall and press E.)", save);
  } else if (o.stage === 2) {
    o.stage = 3;
    o.follow = true;
    showCard("\"You know what? Exploring is more fun with a friend. How about me and my raptors come along on your adventures? If any hunter comes after you, they'll chase it off!\"\n\nOwen grabs his hat. \"Dash, Flicker, Scout: come!\"\n\n(Owen follows you now. Talk to him to ask him to wait somewhere, and again to bring him back along.)", save);
  } else {
    o.follow = !o.follow;
    say(o.follow ? "\"Let's go!\" Owen and his raptors come with you." : "\"Righto, I'll wait here.\" Owen and his raptors stay put.", 3);
    save();
  }
}

// ----- Going through the secret tunnel -----
function goToIsle() {
  const first = !state.owen.isle;
  state.owen.isle = true;
  me.x = GI_CAVE.x; me.z = GI_CAVE.z + 10; me.yaw = Math.PI;
  bringOwenAlong();
  sound(function () { for (let k = 0; k < 10; k++) playNoise(k * 0.3, 0.08, 900, 400, 0.05); });
  if (first) showCard("You squeeze in behind the roaring water... and there it is: a dark crack in the rock, just like Owen said!\n\nInside, a tunnel slopes down, down, DOWN, under the sea floor. You can hear the waves rumbling over your head. You walk for a long, long time...\n\nAt last you see daylight. You step out of a cave onto a wide white beach. In front of you is an enormous island, with a huge mountain in the middle... and in the distance, something with a neck as tall as a building is eating the treetops.\n\nWelcome to GRAND ISLE! (Come back to this cave to go home.)", save);
  else say("You walk through the long tunnel under the sea, and come out on Grand Isle!", 4);
  save();
}
function leaveIsle() {
  me.x = FALLS.x + 9; me.z = FALLS.z + 5; me.yaw = 0;
  bringOwenAlong();
  sound(function () { for (let k = 0; k < 10; k++) playNoise(k * 0.3, 0.08, 900, 400, 0.05); });
  say("You walk all the way back through the tunnel, and squeeze out from behind the Whispering Waterfall. Home again!", 5);
  save();
}
function bringOwenAlong() {
  if (!owen || !state.owen.follow) return;
  const spot = spotNearMe(4) || { x: me.x + 3, z: me.z };
  owen.x = state.owen.x = spot.x; owen.z = state.owen.z = spot.z;
  owenPack.forEach(function (r, n) { r.x = spot.x - 2 + n * 2; r.z = spot.z + 2; r.goal = null; });
}

// ----- The Cyclone Bunker -----
function enterBunker() {
  const n = UNDER_NODES.bunker;
  me.under = true;
  me.up = false; me.grand = false; me.high = false; me.tower = false;
  me.x = n.x; me.z = n.z + n.r - 1.6; me.yaw = 0;
  sound(function () { playNoise(0, 0.5, 400, 150, 0.25); for (let k = 0; k < 5; k++) playNoise(0.5 + k * 0.25, 0.06, 1200, 600, 0.08); });
  say(state.bag.cyclonegear || state.got.cyclonegear ? "You climb down into the Cyclone Bunker. Safe and sound!" : "You heave the steel door open and climb down into the Cyclone Bunker. Bunk beds, tins of food, an emergency radio... and the cyclone gear, hanging on a rack!", 5);
  save();
}
function leaveBunker() {
  me.under = false;
  me.x = BUNKER.x; me.z = BUNKER.z + BUNKER.r + 1.5; me.yaw = Math.PI;
  sound(function () { for (let k = 0; k < 5; k++) playNoise(k * 0.25, 0.06, 1200, 600, 0.08); playNoise(1.3, 0.5, 400, 150, 0.25); });
  say(cycloneWind() > 0.3 ? "You push the bunker door open... WHOOOSH! The cyclone is still raging!" : "You climb up the ladder and out of the bunker.", 3);
  save();
}
// Have you got the cyclone gear? (Then the wind can't push you, and branches bounce off.)
function cycloneGear() {
  return !!(state.bag.cyclonegear || state.got.cyclonegear);
}

// ----- What E does near Owen, the bunker and the tunnel -----
function owenOffers(offer) {
  if (owen && !me.up) {
    const o = state.owen;
    const words = o.stage === 0 ? "Talk to the man with the big hat" : o.stage < 3 ? "Talk to Owen" : o.follow ? "Ask Owen to wait here" : "Ask Owen to come with you";
    offer(gap(me, owen), 2.6, words, talkToOwen);
  }
  if (me.up) return;
  offer(gap(me, { x: BUNKER.x, z: BUNKER.z + BUNKER.r }), 2.2, "Go down into the Cyclone Bunker", enterBunker);
  if (state.owen && state.owen.stage >= 2) offer(gap(me, { x: FALLS.x + 1.2, z: FALLS.z - 5 }), 3.2, "Squeeze behind the waterfall, into Owen's secret tunnel", goToIsle);
  offer(gap(me, { x: GI_CAVE.x, z: GI_CAVE.z + 1 }), 5, "Go back through the tunnel to Treetop Island", leaveIsle);
}
function bunkerUnderOffers(offer) {
  const n = UNDER_NODES.bunker;
  offer(gap(me, { x: n.x, z: n.z + n.r - 0.6 }), 1.8, "Climb up the ladder, out of the bunker", leaveBunker);
}

// ----- Drawing Owen, his raptors and his camp (every frame) -----
function drawOwen() {
  if (!owen) return;
  owenCamp.userData.flames.forEach(function (f, n) { f.scale.y = 0.7 + Math.abs(Math.sin(wall * (7 + n * 3))) * 0.6; });
  owenCamp.userData.cups.rotation.y += 0.05 + cycloneWind() * 0.5;
  const far = Math.hypot(owen.x - camera.position.x, owen.z - camera.position.z);
  owen.group.visible = far < 260;
  owen.group.position.set(owen.x, groundAt(owen.x, owen.z), owen.z);
  owen.group.rotation.y = owen.yaw;
  const swing = owen.moving ? Math.sin(wall * (owen.moving > 5 ? 13 : 8)) * (owen.moving > 5 ? 0.8 : 0.5) : 0;
  owen.legs[0].rotation.x = swing; owen.legs[1].rotation.x = -swing;
  owen.arms[0].rotation.x = -swing * 0.8; owen.arms[1].rotation.x = swing * 0.8;
  owenPack.forEach(function (r) {
    const m = r.model;
    m.group.visible = Math.hypot(r.x - camera.position.x, r.z - camera.position.z) < 230;
    if (!m.group.visible) return;
    r.y = groundAt(r.x, r.z);
    m.group.position.set(r.x, Math.max(r.y, -0.6), r.z);
    m.group.rotation.set(0, r.yaw, 0);
    m.group.scale.setScalar(1);
    walkCycle(r, m, wall, 1);
    if (m.jaw) m.jaw.rotation.x = state.time < packBusyUntil ? -0.4 - Math.sin(wall * 9) * 0.15 : -0.05;
  });
}

// ----- The map of Grand Isle (painted once, the first time you look at it) -----
let isleMap = null;
const ISLE_SCALE = 7.6;
function drawIsleMap(pen) {
  if (!isleMap) {
    isleMap = document.createElement("canvas");
    isleMap.width = isleMap.height = 150;
    const p = isleMap.getContext("2d");
    for (let i = 0; i < 150; i++) {
      for (let k = 0; k < 150; k++) {
        const x = GRAND_ISLE.x + (i - 75) * ISLE_SCALE, z = GRAND_ISLE.z + (k - 75) * ISLE_SCALE;
        const y = groundAt(x, z);
        p.fillStyle = y < 0 ? "#2f8ab8" : y < 1.2 ? "#e8d8a0" : y > 70 ? "#f0f4f8" : y > 40 ? "#8a8478" : isleForest(x, z) > 0.2 ? "#2f7a38" : "#6ab84a";
        p.fillRect(i, k, 1, 1);
      }
    }
    p.font = "8px sans-serif";
    p.textAlign = "center";
    p.fillStyle = "#1a1a1a";
    for (const spot of [GI_PEAK, GI_LAKE, GI_VALLEY, GI_JUNGLE, GI_CAVE]) p.fillText(spot.name, (spot.x - GRAND_ISLE.x) / ISLE_SCALE + 75, (spot.z - GRAND_ISLE.z) / ISLE_SCALE + 75 + (spot === GI_CAVE ? -6 : 0));
  }
  pen.drawImage(isleMap, 0, 0);
  const dot = function (thing, colour, size) {
    pen.fillStyle = colour;
    pen.fillRect((thing.x - GRAND_ISLE.x) / ISLE_SCALE + 75 - size / 2, (thing.z - GRAND_ISLE.z) / ISLE_SCALE + 75 - size / 2, size, size);
  };
  dot(GI_CAVE, "#000", 5);
  if (owen && state.owen.follow) dot(owen, "#ff8a2a", 4);
  dot(me, "#000", 5);
  dot(me, "#fff", 3);
  pen.strokeStyle = "#fff";
  pen.beginPath();
  pen.moveTo((me.x - GRAND_ISLE.x) / ISLE_SCALE + 75, (me.z - GRAND_ISLE.z) / ISLE_SCALE + 75);
  pen.lineTo((me.x - GRAND_ISLE.x) / ISLE_SCALE + 75 - Math.sin(me.yaw) * 7, (me.z - GRAND_ISLE.z) / ISLE_SCALE + 75 - Math.cos(me.yaw) * 7);
  pen.stroke();
}
// On the Treetop Island map: the bunker (once Owen has told you about it) and Owen himself
function owenMapDots(dot) {
  if (!state.owen) return;
  if (state.owen.stage >= 1) { dot(BUNKER, "#000", 6); dot(BUNKER, "#ffc81a", 4); }
  if (owen) dot(owen, "#ff8a2a", 4);
}

if (window.TT) {
  Object.assign(window.TT, {
    owen: function () { return owen; }, owenPack: owenPack, talkToOwen: talkToOwen, goToIsle: goToIsle, leaveIsle: leaveIsle,
    enterBunker: enterBunker, leaveBunker: leaveBunker, cycloneGear: cycloneGear, packTarget: function () { return packTarget; },
  });
}
