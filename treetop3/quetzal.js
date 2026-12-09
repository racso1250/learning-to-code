// Treetop Island 3: Quetzalcoatlus, the biggest flying animals that ever lived.
// Every March they come to nest in the treetops round your treehouse. Standing up, one is as tall as a
// giraffe, and its wings are 11 metres from tip to tip!
// The females sit on their nests. The males do what males did 70 million years ago: they vault off the
// treetops with their arms (like pole vaulters), soar in great circles, land in the glade to show off to
// the females (wings spread, crest up, head high), then stalk about on all fours like giant storks,
// snapping up any Compsognathus they find. Nothing on the island scares them away.

const QUETZ_PAIRS = 3;
const quetz = [];                 // { male, model, nest, mode, t, x, y, z, yaw, ... }
let quetzNests = [];              // the treetops they nest on, each with a nest model

// ----- How they look -----
function makeQuetzal(male) {
  const g = new THREE.Group();
  const skin = paint(male ? 0xe0d4c0 : 0xc8bca8), dark = paint(0x5a4a3a);
  const membrane = new THREE.MeshLambertMaterial({ color: male ? 0x8a6a5a : 0x7a6a5a, side: THREE.DoubleSide });
  const crestPaint = paint(male ? 0xe8402a : 0x8a6a5a), beakPaint = paint(0xe8dcc0);
  // The body: it tips up and down depending on what it's doing
  const body = new THREE.Group();
  g.add(body);
  ball(body, skin, 0.55, 0.55, 0.95, 0, 0, 0);
  ball(body, paint(0xf0e8d8), 0.45, 0.4, 0.8, 0, -0.15, 0);
  // The neck: very long and stiff, like a giraffe's
  const neck = new THREE.Group();
  neck.position.set(0, 0.25, -0.75);
  body.add(neck);
  piece(neck, new THREE.CylinderGeometry(0.16, 0.32, 2.8, 8), skin, 0, 1.4, 0);
  // The head: a small skull with a ENORMOUS beak, and a crest on top
  const head = new THREE.Group();
  head.position.set(0, 2.85, 0);
  neck.add(head);
  ball(head, skin, 0.26, 0.3, 0.42, 0, 0, 0);
  const beak = piece(head, new THREE.ConeGeometry(0.2, 2.3, 8), beakPaint, 0, -0.08, -1.4);
  beak.rotation.x = -Math.PI / 2;
  const tip = piece(head, new THREE.ConeGeometry(0.06, 0.4, 6), dark, 0, -0.08, -2.5);
  tip.rotation.x = -Math.PI / 2;
  const crest = new THREE.Mesh(new THREE.ConeGeometry(male ? 0.55 : 0.3, male ? 1.1 : 0.5, 3), crestPaint);
  crest.scale.x = 0.15;
  crest.position.set(0, 0.45, 0.15);
  crest.rotation.x = 0.35;
  head.add(crest);
  for (const s of [-1, 1]) ball(head, paint(0x1a1a1a), 0.05, 0.06, 0.05, s * 0.2, 0.08, -0.12);
  // Back legs
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.3, -0.3, 0.55);
    piece(leg, new THREE.CylinderGeometry(0.11, 0.07, 1.7, 6), skin, 0, -0.85, 0);
    box(leg, dark, 0.25, 0.08, 0.45, 0, -1.72, -0.1);
    body.add(leg);
    legs.push(leg);
  }
  // Front legs: really the folded wings, walked on like crutches
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    arm.position.set(s * 0.5, 0.15, -0.55);
    piece(arm, new THREE.CylinderGeometry(0.12, 0.08, 2.5, 6), skin, 0, -1.25, 0);
    box(arm, dark, 0.22, 0.08, 0.3, 0, -2.5, -0.08);
    body.add(arm);
    arms.push(arm);
  }
  // The wings: huge triangles of skin, 5.4 metres each
  const wings = [];
  for (const s of [-1, 1]) {
    const wing = new THREE.Group();
    wing.position.set(s * 0.45, 0.25, -0.35);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.2, s * 5.4, 0, 0.35, s * 1.4, 0, 1.4, 0, 0, -0.2, s * 1.4, 0, 1.4, 0, 0, 1.1], 3));
    shape.computeVertexNormals();
    wing.add(new THREE.Mesh(shape, membrane));
    const bone = piece(wing, new THREE.CylinderGeometry(0.07, 0.04, 5.4, 6), skin, s * 2.7, 0.02, 0.07);
    bone.rotation.z = Math.PI / 2;
    bone.rotation.y = s * -0.1;
    body.add(wing);
    wings.push(wing);
  }
  shade(g);
  return { group: g, body: body, neck: neck, head: head, legs: legs, arms: arms, wings: wings };
}

// A big untidy nest of sticks on top of a tree, with two eggs in it
function makeQuetzNest() {
  const g = new THREE.Group();
  const stick = paint(0x6a4a2a);
  for (let n = 0; n < 16; n++) {
    const a = n / 16 * Math.PI * 2;
    const s = box(g, stick, 0.12, 0.12, 1.6, Math.cos(a) * 1.2, (n % 3) * 0.1, Math.sin(a) * 1.2);
    s.rotation.y = -a + 1.2;
  }
  ball(g, paint(0x5a3a1a), 1.1, 0.2, 1.1, 0, -0.05, 0);
  for (const s of [-1, 1]) ball(g, paint(0xe8e0c8), 0.22, 0.3, 0.22, s * 0.3, 0.2, 0.1);
  shade(g);
  return g;
}

// ----- Setting up: the nest trees, the nests, and the birds... er, pterosaurs -----
(function () {
  const picks = [];
  const nearby = trees.filter(function (t) { const d = gap(t, HOME); return !t.set && d > 18 && d < 50 && t.high > 12; })
    .sort(function (a, b) { return gap(a, HOME) - gap(b, HOME); });
  for (const t of nearby) {
    if (picks.length >= QUETZ_PAIRS) break;
    if (picks.every(function (p) { return gap(p, t) > 18; })) picks.push(t);
  }
  quetzNests = picks.map(function (t) {
    const model = makeQuetzNest();
    model.position.set(t.x, t.y + t.high * 1.08, t.z);
    model.visible = false;
    scene.add(model);
    return { tree: t, model: model, x: t.x, y: t.y + t.high * 1.08, z: t.z };
  });
  quetzNests.forEach(function (nest, n) {
    for (const male of [false, true]) {
      const m = makeQuetzal(male);
      m.group.visible = false;
      scene.add(m.group);
      quetz.push({ male: male, model: m, nest: nest, mode: male ? "perch" : "sit", t: 3 + n * 7, x: nest.x, y: nest.y, z: nest.z, yaw: n * 2, id: n });
    }
  });
})();

function quetzSeason() {
  return typeof monthOf === "function" && monthOf(state.day) === 2;        // (March)
}

// ----- What they do -----
function updateQuetz(dt) {
  const here = quetzSeason();
  for (const nest of quetzNests) nest.model.visible = here && !nest.tree.gone;
  if (!here) { for (const q of quetz) q.model.group.visible = false; return; }
  const year = Math.floor((state.day - 1) / (MONTH_DAYS * 12));
  if (state.quetzYear !== year) {
    state.quetzYear = year;
    say("Look up! Enormous shapes are gliding in over the treetops... QUETZALCOATLUS! The biggest flying animals ever! They've come to nest in the trees round your treehouse for March.", 9);
  }
  const groundHome = groundAt(HOME.x, HOME.z);
  for (const q of quetz) {
    q.model.group.visible = true;
    q.t -= dt;
    if (!q.male) {
      // A mother: sitting on her eggs, keeping an eye out
      q.x = q.nest.x; q.y = q.nest.y + 0.2; q.z = q.nest.z;
      q.yaw += Math.sin(state.time * 0.3 + q.id) * dt * 0.3;
      continue;
    }
    if (q.mode === "perch") {
      q.x = q.nest.x + 1.2; q.y = q.nest.y + 0.1; q.z = q.nest.z;
      if (q.t <= 0) { q.mode = "crouch"; q.t = 1.2; }
    } else if (q.mode === "crouch") {
      // Getting ready to vault...
      if (q.t <= 0) {
        q.mode = "vault"; q.t = 1.4;
        q.vy = 7;
        sound(function () { playNoise(0, 0.8, 300, 120, 0.25 * quetzNear(q)); });
        if (gap(q, me) < 90 && state.time > (state.quetzSaid || 0)) {
          state.quetzSaid = state.time + 60;
          say("WHOOMPH! A male Quetzalcoatlus pushes off the treetop with its arms, like a pole vaulter, and its gigantic wings snap open. That's how they took off 70 million years ago!", 6);
        }
      }
    } else if (q.mode === "vault") {
      // Up into the air, wings opening
      q.vy -= 9 * dt;
      q.y += q.vy * dt;
      q.x -= Math.sin(q.yaw) * 5 * dt; q.z -= Math.cos(q.yaw) * 5 * dt;
      if (q.t <= 0) { q.mode = "soar"; q.t = 20 + Math.random() * 20; q.turn = Math.random() * Math.PI * 2; q.ring = 45 + Math.random() * 35; q.high = groundHome + 40 + Math.random() * 25; }
    } else if (q.mode === "soar") {
      // Great slow circles high over your treehouse
      q.turn += dt * 9 / q.ring;
      const tx = HOME.x + Math.cos(q.turn) * q.ring, tz = HOME.z + Math.sin(q.turn) * q.ring;
      flyTowards(q, tx, q.high, tz, 9, dt);
      if (q.t <= 0) {
        // Time to show off: land somewhere open, not far from the nests
        q.mode = "landing";
        q.land = openSpot(q);
      }
    } else if (q.mode === "landing") {
      const far = flyTowards(q, q.land.x, groundAt(q.land.x, q.land.z) + 2.4, q.land.z, 8, dt);
      if (far < 1.5) {
        q.mode = "display"; q.t = 9;
        q.yaw = Math.atan2(-(q.nest.x - q.x), -(q.nest.z - q.z));      // (facing his mate's nest)
        sound(function () { const v = 0.12 * quetzNear(q); playTone(0, 0.7, 110, 90, v); playTone(0.9, 0.9, 100, 80, v); playTone(2, 1, 95, 75, v); });
        if (gap(q, me) < 60 && state.time > (state.quetzShow || 0)) {
          state.quetzShow = state.time + 90;
          say("The male Quetzalcoatlus is showing off to the females! He spreads his huge wings, stretches his neck up high, flashes his bright red crest, and booms. Scientists think that's just what they did, millions of years ago.", 8);
        }
      }
    } else if (q.mode === "display") {
      q.y = groundAt(q.x, q.z);
      if (q.t <= 0) { q.mode = "stalk"; q.t = 22 + Math.random() * 12; q.goal = null; }
    } else if (q.mode === "stalk") {
      // Striding about on all fours like a giant stork, looking for little animals to snap up
      q.y = groundAt(q.x, q.z);
      const prey = dinos.find(function (d) { return d.kind === "compy" && !d.gone && !d.isPet && !d.herd.town && gap(d, q) < 30; });
      if (prey) {
        if (walkQuetz(q, prey.x, prey.z, 3.2, dt) < 2.5) {
          prey.gone = true;
          prey.backAt = state.time + 200 + Math.random() * 200;
          sound(function () { playNoise(0, 0.25, 900, 300, 0.25 * quetzNear(q)); });
          if (gap(q, me) < 50) say("SNAP! The Quetzalcoatlus snatches up a Compsognathus in its huge beak and gulps it down whole, like a stork swallowing a frog!", 5);
        }
      } else {
        if (!q.goal || gap(q, q.goal) < 2) q.goal = openSpot(q);
        walkQuetz(q, q.goal.x, q.goal.z, 1.6, dt);
      }
      if (q.t <= 0) { q.mode = "launch"; q.t = 1.2; }
    } else if (q.mode === "launch") {
      // Vaulting off the ground, back to the nest
      if (q.t <= 0) { q.mode = "home"; q.vy = 8; sound(function () { playNoise(0, 0.8, 300, 120, 0.25 * quetzNear(q)); }); }
    } else if (q.mode === "home") {
      const far = flyTowards(q, q.nest.x + 1.2, q.nest.y + 0.1, q.nest.z, 9, dt);
      if (far < 1.2) { q.mode = "perch"; q.t = 12 + Math.random() * 14; }
    }
  }
}
// How close it is to you (for how loud it sounds)
function quetzNear(q) {
  return clamp(1 - gap(q, me) / 150, 0, 1);
}
// Fly towards a spot. Gives back how far away it still is.
function flyTowards(q, x, y, z, speed, dt) {
  const dx = x - q.x, dy = y - q.y, dz = z - q.z, far = Math.hypot(dx, dy, dz);
  if (far < 0.01) return 0;
  const step = Math.min(far, speed * dt);
  q.x += dx / far * step; q.y += dy / far * step; q.z += dz / far * step;
  let turn = Math.atan2(-dx, -dz) - q.yaw;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  q.yaw += clamp(turn, -1.2 * dt, 1.2 * dt);
  q.bank = clamp(turn, -0.5, 0.5);
  return far;
}
function walkQuetz(q, x, z, speed, dt) {
  const dx = x - q.x, dz = z - q.z, far = Math.hypot(dx, dz);
  if (far > 0.05) {
    const step = Math.min(far, speed * dt);
    const nx = q.x + dx / far * step, nz = q.z + dz / far * step;
    if (groundAt(nx, nz) > 0.3) { q.x = nx; q.z = nz; }
    let turn = Math.atan2(-dx, -dz) - q.yaw;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    q.yaw += clamp(turn, -2 * dt, 2 * dt);
  }
  q.walking = far > 0.3;
  return far;
}
// An open bit of ground near the nests (the glade round your tree, mostly)
function openSpot(q) {
  for (let n = 0; n < 20; n++) {
    const a = Math.random() * Math.PI * 2, r = 12 + Math.random() * 30;
    const x = HOME.x + Math.cos(a) * r, z = HOME.z + Math.sin(a) * r;
    if (groundAt(x, z) > 1 && !treesNear(x, z).some(function (t) { return Math.hypot(t.x - x, t.z - z) < t.wide + 1; }) && !blockedAt(x, z, 2)) return { x: x, z: z };
  }
  return { x: HOME.x + 20, z: HOME.z + 5 };
}

// ----- Drawing them (every frame) -----
function drawQuetz() {
  if (!quetzSeason()) return;
  for (const q of quetz) {
    const m = q.model;
    if (!m.group.visible) continue;
    const flying = ["vault", "soar", "landing", "home"].includes(q.mode);
    const standing = !flying && q.mode !== "sit";
    m.group.position.set(q.x, q.y + (standing ? 2.5 : flying ? 0 : 0.4), q.z);
    m.group.rotation.set(0, q.yaw, flying ? -(q.bank || 0) : 0);
    // the body tips up when it stands on all fours (its arms are longer than its legs)
    m.body.rotation.x = flying ? 0.05 : q.mode === "sit" ? 0.05 : q.mode === "crouch" || q.mode === "launch" ? 0.5 : -0.35;
    if (q.mode === "crouch" || q.mode === "launch") m.group.position.y -= 0.8;
    // Wings: wide open in the air (slow, mighty flaps), half open when he shows off, folded away otherwise
    const open = flying ? 1 : q.mode === "display" ? 0.8 : 0.02;
    const flap = flying ? Math.sin(wall * (q.mode === "vault" ? 5 : 1.8) + q.id) * (q.mode === "soar" ? 0.18 : 0.4) : q.mode === "display" ? 0.5 + Math.sin(wall * 2) * 0.1 : 0;
    m.wings.forEach(function (w, n) { w.scale.set(open, 1, open); w.rotation.z = (n ? -1 : 1) * flap; });
    m.arms.forEach(function (a) { a.visible = !flying; });
    m.legs.forEach(function (l, n) { l.rotation.x = flying ? 1.2 : q.mode === "sit" ? 1.3 : q.walking && q.mode === "stalk" ? Math.sin(wall * 4 + n * Math.PI) * 0.4 : 0; });
    if (!flying && q.mode === "stalk" && q.walking) m.arms.forEach(function (a, n) { a.rotation.x = Math.sin(wall * 4 + n * Math.PI + 1.5) * 0.35; });
    // The neck and head: high and proud when showing off, pecking at the ground while stalking
    m.neck.rotation.x = q.mode === "display" ? 0.15 + Math.sin(wall * 3) * 0.05 : flying ? -1.35 : q.mode === "stalk" ? -0.3 - Math.max(0, Math.sin(wall * 1.3 + q.id)) * 0.9 : 0;
    m.head.rotation.x = flying ? 1.3 : q.mode === "display" ? -0.5 : 0.35;
  }
}

if (window.TT) Object.assign(window.TT, { quetz: quetz, quetzNests: quetzNests, quetzSeason: quetzSeason });
