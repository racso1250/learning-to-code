// Treetop Island 3: the jet.
// A little jet crashed at the edge of Sunny Meadow long ago. Bring 10 scrap metal, 5 electrical wire
// and 2 old ropes to fix it, and you can fly it anywhere! It can hover (it's a jump jet), and under its
// nose is a dart launcher: press Z to fire a sleepy dart at whatever you're aiming at.
//   W / S: faster / slower    A / D (or the mouse): turn    Space / C: up / down    Shift: full power
//   E: land and climb out (you have to be down near the ground)

const jetDarts = [];
let jetSpeed = 0, jetLift = 0;

// ----- How it looks -----
function makeJetModel(broken) {
  const g = new THREE.Group();
  const white = paint(broken ? 0x9a9a92 : 0xf0f2f4), blue = paint(broken ? 0x4a5a6a : 0x2a6ad8), dark = paint(0x2a2e34);
  const glass = new THREE.MeshPhongMaterial({ color: 0x8ad0ff, transparent: true, opacity: broken ? 0.25 : 0.45, shininess: 140, depthWrite: false });
  // The body: a long tube with a pointed nose (it faces -z)
  const body = piece(g, new THREE.CylinderGeometry(0.85, 0.75, 8, 16), white, 0, 1.6, 0.4);
  body.rotation.x = Math.PI / 2;
  const nose = piece(g, new THREE.ConeGeometry(0.85, 2.6, 16), white, 0, 1.6, -4.9);
  nose.rotation.x = -Math.PI / 2;
  box(g, blue, 0.2, 0.25, 9, 0.84, 1.6, 0);              // a blue stripe down each side
  box(g, blue, 0.2, 0.25, 9, -0.84, 1.6, 0);
  // The cockpit bubble
  const canopy = piece(g, new THREE.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, 2.2, -2.2);
  canopy.scale.set(0.9, 0.8, 1.8);
  // Wings, swept back, and the tail fins
  for (const s of [-1, 1]) {
    const wing = new THREE.Shape();
    wing.moveTo(0, 0); wing.lineTo(s * 4.6, 1.8); wing.lineTo(s * 4.6, 2.8); wing.lineTo(0, 3.2); wing.lineTo(0, 0);
    if (!(broken && s > 0)) {
      const w = piece(g, new THREE.ShapeGeometry(wing), new THREE.MeshPhongMaterial({ color: broken ? 0x9a9a92 : 0xe8eaee, side: THREE.DoubleSide, flatShading: true }), 0, 1.35, -1.2);
      w.rotation.x = Math.PI / 2;
    }
    const fin = new THREE.Shape();
    fin.moveTo(0, 0); fin.lineTo(s * 1.8, 0.7); fin.lineTo(s * 1.8, 1.3); fin.lineTo(0, 1.5); fin.lineTo(0, 0);
    const f = piece(g, new THREE.ShapeGeometry(fin), new THREE.MeshPhongMaterial({ color: broken ? 0x8a8a82 : 0xe8eaee, side: THREE.DoubleSide }), 0, 1.6, 2.9);
    f.rotation.x = Math.PI / 2;
    // the two engines, and their glowing jets
    const eng = piece(g, new THREE.CylinderGeometry(0.42, 0.48, 2.4, 12), dark, s * 1.1, 1.55, 3.3);
    eng.rotation.x = Math.PI / 2;
  }
  const tail = new THREE.Shape();
  tail.moveTo(0, 0); tail.lineTo(1.8, 0); tail.lineTo(1.4, 2.2); tail.lineTo(0.8, 2.2); tail.lineTo(0, 0);
  const t = piece(g, new THREE.ShapeGeometry(tail), new THREE.MeshPhongMaterial({ color: broken ? 0x4a5a6a : 0x2a6ad8, side: THREE.DoubleSide }), 0, 2.1, 2.6);
  t.rotation.y = -Math.PI / 2;
  const flames = [];
  if (!broken) {
    for (const s of [-1, 1]) {
      const flame = piece(g, new THREE.ConeGeometry(0.36, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0x6ad8ff, transparent: true, opacity: 0.8 }), s * 1.1, 1.55, 5.2);
      flame.rotation.x = Math.PI / 2;
      flames.push(flame);
    }
    // The dart launcher, under the nose
    piece(g, new THREE.CylinderGeometry(0.1, 0.1, 1.4, 8), dark, 0, 0.75, -3.6).rotation.x = Math.PI / 2;
    box(g, dark, 0.4, 0.3, 0.8, 0, 0.85, -2.9);
  }
  // Skids to land on
  for (const s of [-1, 1]) {
    box(g, dark, 0.12, 0.12, 4.4, s * 0.9, 0.12, 0);
    for (const z of [-1.4, 1.4]) post(g, dark, 0.06, 0.06, 0.9, s * 0.8, 0.55, z);
  }
  shade(g);
  g.userData.flames = flames;
  return g;
}

// The crash site: the wreck, nose down, with a wing snapped off lying beside it, and a scorch mark
const jetWreck = (function () {
  const g = new THREE.Group();
  const y = groundAt(JET_WRECK.x, JET_WRECK.z);
  g.position.set(JET_WRECK.x, y, JET_WRECK.z);
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(6, 20), new THREE.MeshBasicMaterial({ color: 0x2a2018, transparent: true, opacity: 0.6, depthWrite: false }));
  scorch.rotation.x = -Math.PI / 2;
  scorch.position.y = 0.05;
  g.add(scorch);
  const jet = makeJetModel(true);
  jet.rotation.set(0.12, 0.6, 0.18);
  jet.position.y = -0.3;
  g.add(jet);
  const wing = box(g, paint(0x9a9a92), 4.4, 0.1, 2.2, 5.5, 0.15, 2.5);
  wing.rotation.set(0.1, 0.9, 0.2);
  for (let n = 0; n < 8; n++) box(g, paint(0x6a6a62), 0.6, 0.1, 0.4, Math.cos(n * 0.8) * 4 - 1, 0.1, Math.sin(n * 0.8) * 4).rotation.y = n;
  // A sign someone stuck in the ground, long ago
  const c = document.createElement("canvas");
  c.width = 256; c.height = 64;
  const pen = c.getContext("2d");
  pen.fillStyle = "#e8e0c8"; pen.fillRect(0, 0, 256, 64);
  pen.fillStyle = "#6a2a1a"; pen.font = "bold 26px sans-serif"; pen.textAlign = "center";
  pen.fillText("CRASH SITE: KEEP OUT", 128, 42);
  post(g, paint(0x6a4a2a), 0.06, 0.06, 1.6, -5, 0.8, -4);
  piece(g, new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide }), -5, 1.5, -3.97);
  shade(g);
  scene.add(g);
  return g;
})();
const jetModel = (function () {
  const m = makeJetModel(false);
  m.visible = false;
  scene.add(m);
  return m;
})();

// ----- Fixing it, getting in, getting out -----
function freshJet() {
  return { fixed: false, x: JET_WRECK.x, z: JET_WRECK.z + 2, y: groundAt(JET_WRECK.x, JET_WRECK.z + 2), yaw: 0.6 };
}
function fixJet() {
  const missing = Object.keys(JET_NEEDS).filter(function (t) { return (state.bag[t] || 0) < JET_NEEDS[t]; });
  if (missing.length) {
    return say("The jet is smashed up: a wing's snapped off, the wires are torn out and the engines are full of leaves. To fix it you need " + Object.keys(JET_NEEDS).map(function (t) { return JET_NEEDS[t] + " " + ITEMS[t].name.toLowerCase() + " (you have " + (state.bag[t] || 0) + ")"; }).join(", ") + ".", 8);
  }
  for (const t in JET_NEEDS) state.bag[t] -= JET_NEEDS[t];
  state.jet.fixed = true;
  sound(function () { for (let k = 0; k < 6; k++) playNoise(k * 0.25, 0.1, 900, 300, 0.2); playTone(1.8, 1.2, 80, 400, 0.12); playNoise(1.8, 1.4, 2500, 1200, 0.15); playJingle(); });
  showCard("You bolt the wing back on, splice the torn wires, tie everything down with rope, and scoop the leaves out of the engines...\n\nYou climb into the cockpit and press the big green button. WHEEEEEE-ROOOOAR! The engines roar into life, and blue flames shoot out of the back!\n\nPress E to climb in and fly.\n  W / S: faster or slower\n  A / D or the mouse: turn\n  Space / C: up and down (it can hover!)\n  Shift: full power\n  Z: fire a sleepy dart from the dart launcher (it uses your sleepy darts)\n  E: land and climb out (fly down close to the ground first)", save);
}
function getInJet() {
  if (typeof cycloneStops === "function" && cycloneStops("fly the jet")) return;
  me.jet = true;
  me.riding = null;
  me.up = false;
  me.yaw = state.jet.yaw;
  jetSpeed = 0;
  jetLift = 0;
  zoom = false;
  sound(function () { playTone(0, 1, 100, 300, 0.1); playNoise(0, 1.2, 1500, 2500, 0.12); });
  say("You climb into the cockpit and strap in. Space to take off!", 4);
}
function leaveJet() {
  const j = state.jet;
  if (j.y - groundAt(j.x, j.z) > 2.5 || groundAt(j.x, j.z) < 0.3) return say("You can't climb out up here! Fly down to dry ground first (hold C).", 3);
  me.jet = false;
  jetSpeed = 0;
  j.y = groundAt(j.x, j.z);
  for (const side of [2.5, -2.5, 4, -4]) {
    const x = j.x + side * Math.cos(j.yaw), z = j.z - side * Math.sin(j.yaw);
    if (canWalk(x, z) && groundFree(x, z)) { me.x = x; me.z = z; break; }
  }
  sound(function () { playTone(0, 1, 300, 80, 0.1); });
  save();
}

// ----- Flying -----
function flyJet(dt) {
  const j = state.jet;
  const throttle = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const turn = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0);
  const climb = (keys.Space ? 1 : 0) - (keys.KeyC || keys.ControlLeft ? 1 : 0);
  const top = keys.ShiftLeft || keys.ShiftRight ? 55 : 32;
  jetSpeed = clamp(jetSpeed + throttle * 14 * dt - (throttle ? 0 : jetSpeed * 0.4 * dt), -6, top);
  me.yaw += turn * dt * 1.4;
  jetLift += (climb * 12 - jetLift) * Math.min(1, dt * 3);
  const ground = Math.max(groundAt(j.x, j.z), 0);
  j.y = clamp(j.y + jetLift * dt, ground, 160);
  // (it can't fly through the Great Aviary's glass, or out past the edge of the world)
  const nx = j.x - Math.sin(me.yaw) * jetSpeed * dt, nz = j.z - Math.cos(me.yaw) * jetSpeed * dt;
  const inWorld = Math.hypot(nx, nz) < 700 || isleGap(nx, nz) < GRAND_ISLE.r + 300 || (nx < -1800 && Math.hypot(nx - MAINLAND.x, nz - MAINLAND.z) < MAINLAND.r + 100);
  const ok = inWorld && !(typeof inDome === "function" && inDome(nx, nz, j.y + 1) !== inDome(j.x, j.z, j.y + 1));
  if (ok) { j.x = nx; j.z = nz; }
  else { jetSpeed *= -0.3; shake = Math.max(shake, 0.3); }
  // Don't fly into hills: skim up over them
  const below = Math.max(groundAt(j.x, j.z), 0);
  if (j.y < below) j.y = below;
  j.yaw = me.yaw;
  me.x = j.x - Math.sin(j.yaw) * 2.2;
  me.z = j.z - Math.cos(j.yaw) * 2.2;
  me.y = j.y + 2.4;
  me.moving = Math.abs(jetSpeed) > 0.5;
  me.running = false;
  if (wall > (flyJet.humAt || 0)) {
    flyJet.humAt = wall + 0.25;
    sound(function () { playNoise(0, 0.3, 1200 + Math.abs(jetSpeed) * 25, 900, 0.035); });
  }
}

// ----- The dart launcher -----
function jetFire() {
  if (!state.bag.darts) return say("Click! The dart launcher is empty. Make sleepy darts at your workbench.", 3);
  state.bag.darts--;
  sound(function () { playNoise(0, 0.1, 3500, 1500, 0.15); playTone(0, 0.15, 1200, 300, 0.1); });
  // Aim straight along where you're looking (up and down too)
  const look = new THREE.Vector3(-Math.sin(me.yaw) * Math.cos(me.pitch), Math.sin(me.pitch), -Math.cos(me.yaw) * Math.cos(me.pitch));
  const from = new THREE.Vector3(me.x, me.y - 1, me.z);
  let target = null, best = 150;
  for (const d of dinos) {
    if (d.isPet || d.gone || d.herd.town) continue;
    const size = SPECIES[d.kind].size;
    const to = new THREE.Vector3(d.x, d.y + size * 0.3, d.z).sub(from);
    const along = to.dot(look);
    if (along < 2 || along > best) continue;
    const off = to.clone().sub(look.clone().multiplyScalar(along)).length();
    if (off < size * 0.25 + 2) { target = d; best = along; }
  }
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 6), bright(0xff4a8a));
  scene.add(mesh);
  jetDarts.push({ pos: from.clone(), dir: look.clone(), far: target ? best : 120, gone: 0, target: target, mesh: mesh });
}
function updateJetDarts(dt) {
  for (let n = jetDarts.length - 1; n >= 0; n--) {
    const dart = jetDarts[n];
    dart.gone += dt * 80;
    const p = dart.pos.clone().add(dart.dir.clone().multiplyScalar(dart.gone));
    dart.mesh.position.copy(p);
    dart.mesh.lookAt(p.clone().add(dart.dir));
    dart.mesh.rotateX(Math.PI / 2);
    if (dart.gone < dart.far) continue;
    scene.remove(dart.mesh);
    jetDarts.splice(n, 1);
    const d = dart.target;
    if (!d) { say("Missed! Aim the cross in the middle of the screen right at the dinosaur.", 2); continue; }
    const name = SPECIES[d.kind].name;
    if (TWO_DARTS.includes(d.kind) && !(state.time - (d.dartAt || -99) < 20)) {
      d.dartAt = state.time;
      d.stun = 2;
      say("Hit! The " + name + " shakes its head, groggy... It's too big for one dart. Quick, fire again!", 4);
      continue;
    }
    d.sleepUntil = state.time + (TWO_DARTS.includes(d.kind) ? 25 : 40);
    d.mood = "sleep";
    d.goal = null;
    d.fight = null;
    state.slept2 = (state.slept2 || 0) + 1;
    sound(function () { playTone(0, 0.6, 500, 200, 0.12); });
    say("Bullseye from the sky! The " + name + " yawns, wobbles... and falls fast asleep.", 4);
    checkGoals();
  }
}

// ----- Every frame -----
function updateJet(dt) {
  if (!state.jet) state.jet = freshJet();
  const j = state.jet;
  jetWreck.visible = !j.fixed;
  jetModel.visible = !!j.fixed && !me.jet;        // (from the cockpit you see out, not the jet itself)
  if (j.fixed) {
    jetModel.position.set(j.x, j.y, j.z);
    // (it tips into its turns, and noses down when it speeds up)
    const turn = me.jet ? (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0) : 0;
    jetModel.rotation.set(me.jet ? -jetSpeed * 0.003 : 0, j.yaw, turn * 0.3);
    const on = !!me.jet;
    for (const f of jetModel.userData.flames) { f.visible = on; f.scale.set(1, 0.6 + Math.abs(jetSpeed) / 40 + Math.random() * 0.2, 1); }
  }
  updateJetDarts(dt);
}
// What E does near the jet
function jetOffers(offer) {
  if (!state.jet || me.up || me.under) return;
  const j = state.jet;
  const spot = j.fixed ? j : JET_WRECK;
  offer(gap(me, spot) - 3, 3, j.fixed ? "Climb into the jet" : "Look at the crashed jet (fix it with " + Object.keys(JET_NEEDS).map(function (t) { return JET_NEEDS[t] + " " + ITEMS[t].name.toLowerCase(); }).join(", ") + ")", j.fixed ? getInJet : fixJet);
}
function jetBegin() {
  if (!state.jet) state.jet = freshJet();
  me.jet = false;
  jetSpeed = 0;
  // (if you saved while flying, the jet lands where it was)
  state.jet.y = Math.max(groundAt(state.jet.x, state.jet.z), 0);
}

if (window.TT) Object.assign(window.TT, { fixJet: fixJet, getInJet: getInJet, leaveJet: leaveJet, jetFire: jetFire, flyJet: flyJet, jetSpeed: function () { return jetSpeed; } });
