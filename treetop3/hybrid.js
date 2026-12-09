// Treetop Island 3: the Secret Hybrid Workshop.
// Once you've taken the Titan Rex egg from the Hybrid Lab, you can see a trapdoor where its incubator
// stood. A ladder goes down to a secret workshop with the Hybrid Maker: choose two dinosaurs you have
// SEEN (ordinary ones only, not other hybrids) and it mixes them into an egg of your very own hybrid.
// The first dinosaur gives it its body; the second gives its head, colours and features.

const HYBRIDS_MAX = 6;           // how many hybrids you can make in all
let showcase = null;             // the model of your latest hybrid, floating in the big tank

// ----- The workshop room -----
const workshopBits = (function () {
  const n = UNDER_NODES.workshop, Y = UNDER_Y;
  const g = new THREE.Group();
  g.position.set(n.x, Y, n.z);
  const metal = paint(0x6a7078), dark = paint(0x2a2e34);
  const glass = new THREE.MeshPhongMaterial({ color: 0x9affc8, transparent: true, opacity: 0.25, shininess: 120, depthWrite: false });
  const goo = new THREE.MeshBasicMaterial({ color: 0x4aff8a, transparent: true, opacity: 0.35, depthWrite: false });
  // Two DNA pods, one for each dinosaur, with spinning DNA inside
  const helices = [];
  for (const s of [-1, 1]) {
    piece(g, new THREE.CylinderGeometry(1.4, 1.6, 0.4, 16), metal, s * 5.5, 0.2, -3);
    piece(g, new THREE.CylinderGeometry(1.3, 1.3, 3, 16, 1, true), glass, s * 5.5, 1.9, -3);
    piece(g, new THREE.CylinderGeometry(1.4, 1.4, 0.3, 16), metal, s * 5.5, 3.5, -3);
    const helix = new THREE.Group();
    helix.position.set(s * 5.5, 1.9, -3);
    for (let k = 0; k < 14; k++) {
      const a = k * 0.6, y = -1.2 + k * 0.18;
      ball(helix, bright(0xff4a8a), 0.1, 0.1, 0.1, Math.cos(a) * 0.5, y, Math.sin(a) * 0.5);
      ball(helix, bright(0x4ac8ff), 0.1, 0.1, 0.1, -Math.cos(a) * 0.5, y, -Math.sin(a) * 0.5);
      const rung = box(helix, paint(0xd8d8d8), 1, 0.03, 0.03, 0, y, 0);
      rung.rotation.y = -a;
    }
    g.add(helix);
    helices.push(helix);
    // a pipe from each pod to the big tank
    const pipe = piece(g, new THREE.CylinderGeometry(0.15, 0.15, 4, 8), metal, s * 3.2, 3.1, -4.2);
    pipe.rotation.z = Math.PI / 2;
  }
  // The big tank in the middle, where your hybrid appears
  piece(g, new THREE.CylinderGeometry(2.4, 2.7, 0.5, 20), metal, 0, 0.25, -5);
  piece(g, new THREE.CylinderGeometry(2.3, 2.3, 3.4, 20, 1, true), glass, 0, 2.2, -5);
  piece(g, new THREE.CylinderGeometry(2.25, 2.25, 3.2, 20), goo, 0, 2.1, -5);
  piece(g, new THREE.CylinderGeometry(2.4, 2.4, 0.4, 20), metal, 0, 4.05, -5);
  // The console: a desk with buttons and a big green screen
  box(g, dark, 3.4, 1, 1.2, 0, 0.5, 0.5);
  for (let k = 0; k < 6; k++) ball(g, bright([0xff3a3a, 0x3aff6a, 0xffd23a][k % 3]), 0.08, 0.05, 0.08, -1.2 + k * 0.48, 1.03, 0.3);
  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const pen = c.getContext("2d");
  pen.fillStyle = "#0a1a10"; pen.fillRect(0, 0, 256, 128);
  pen.fillStyle = "#4aff8a"; pen.font = "bold 24px monospace";
  pen.fillText("HYBRID MAKER", 36, 44);
  pen.font = "16px monospace";
  pen.fillText("> CHOOSE 2 DINOSAURS", 22, 82);
  pen.fillText("> NO HYBRIDS ALLOWED", 22, 108);
  const screen = piece(g, new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }), 0, 1.8, 0.05);
  screen.rotation.x = -0.25;
  // A sign on the wall (well, as near the wall as a round room gets)
  const sc = document.createElement("canvas");
  sc.width = 256; sc.height = 64;
  const sp = sc.getContext("2d");
  sp.fillStyle = "#d8302a"; sp.fillRect(0, 0, 256, 64);
  sp.fillStyle = "#fff"; sp.font = "bold 22px sans-serif"; sp.textAlign = "center";
  sp.fillText("TOP SECRET: KEEP OUT", 128, 40);
  piece(g, new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc) }), 0, 3, -n.r + 0.6);
  shade(g);
  scene.add(g);
  // The trapdoor in the Hybrid Lab floor (it shows up once the egg has gone)
  const lab = UNDER_NODES.lab;
  const trap = new THREE.Group();
  trap.position.set(lab.x, Y + 0.02, lab.z + 2.2);
  box(trap, paint(0x4a4e54), 1.6, 0.06, 1.6, 0, 0, 0);
  box(trap, paint(0xffc81a), 1.7, 0.05, 0.12, 0, 0.01, 0.8);
  box(trap, paint(0xffc81a), 1.7, 0.05, 0.12, 0, 0.01, -0.8);
  ball(trap, paint(0x9a9a9a), 0.1, 0.06, 0.1, 0.5, 0.05, 0);
  trap.visible = false;
  scene.add(trap);
  return { helices: helices, trap: trap, tank: { x: n.x, y: Y + 1.2, z: n.z - 5 } };
})();

// ----- Remembering which dinosaurs you have seen -----
function updateHybrid(dt) {
  if (!state.seen) state.seen = {};
  workshopBits.trap.visible = trapdoorOpen();
  for (const h of workshopBits.helices) h.rotation.y += dt * 1.5;
  if (showcase) showcase.rotation.y += dt * 0.4;
  if (Math.abs(state.time - (updateHybrid.lookAt || 0)) < 0.5) return;
  updateHybrid.lookAt = state.time;
  if (me.under) return;
  for (const d of dinos) {
    if (d.isPet || d.gone || state.seen[d.kind]) continue;
    if (gap(d, me) < 45 + SPECIES[d.kind].size) state.seen[d.kind] = true;
  }
  // (and your own pets count too)
  for (const p of state.pets) if (SPECIES[p.kind] && !state.seen[p.kind] && canMix(p.kind)) state.seen[p.kind] = true;
}
function trapdoorOpen() {
  return !!(state.got && state.got.titanEgg) || (finds.titanEgg && finds.titanEgg[0].back > state.time);
}

// ----- Going down to the workshop, and back up -----
function enterWorkshop() {
  const n = UNDER_NODES.workshop;
  const first = !state.workshop;
  state.workshop = true;
  me.x = n.x; me.z = n.z + n.r - 1.6; me.yaw = 0;
  sound(function () { playNoise(0, 0.4, 600, 200, 0.2); for (let k = 0; k < 8; k++) playNoise(0.4 + k * 0.25, 0.06, 1200, 600, 0.08); });
  if (first) showCard("You lift the trapdoor where the incubator stood. Underneath, a ladder goes down even DEEPER...\n\nAt the bottom there's a secret room, humming with machines. Two glass pods with glowing DNA spinning inside. A huge tank of bubbling green goo. And a desk with a screen that says HYBRID MAKER.\n\nThis is where the old park made its hybrids! Choose any two dinosaurs you've seen (but not other hybrids: the machine won't take them), and it will mix them into an egg of your very own hybrid.\n\nThe first dinosaur gives it its body. The second gives it its head, its colours and its features. And it gets the powers of both!", save);
  else say("You climb down the secret ladder into the Hybrid Workshop.", 3);
  save();
}
function leaveWorkshop() {
  const lab = UNDER_NODES.lab;
  me.x = lab.x + 1.5; me.z = lab.z + 3.5;
  say("You climb back up the ladder into the Hybrid Lab.", 3);
}

// ----- The Hybrid Maker -----
function mixable() {
  return Object.keys(state.seen || {}).filter(canMix).sort(function (a, b) { return SPECIES[a].name < SPECIES[b].name ? -1 : 1; });
}
function useHybridMaker() {
  if (!state.hybrids) state.hybrids = [];
  if (state.hybrids.length >= HYBRIDS_MAX) return say("BEEP. The screen says: \"MEMORY FULL. " + HYBRIDS_MAX + " HYBRIDS MADE.\" That's plenty of hybrids!", 5);
  if (state.hybridDay === state.day) return say("The machine is still recharging after your last hybrid. Come back tomorrow!", 4);
  const list = mixable();
  if (list.length < 2) return say("BEEP. \"NOT ENOUGH DNA.\" You need to have seen at least two different dinosaurs out on the island first. Go exploring!", 5);
  const words = function (kind) { const sp = SPECIES[kind]; return (sp.diet === "meat" ? "Meat-eater" : "Plant-eater") + ", " + Math.round(sp.size) + " m long"; };
  openChoice("HYBRID MAKER: choose the FIRST dinosaur (it gives the body)", list.map(function (k) { return { id: k, name: SPECIES[k].name, words: words(k) }; }), function (a) {
    const rest = list.filter(function (k) { return k !== a; });
    setTimeout(function () {
      openChoice("Now choose the SECOND dinosaur (it gives the head, colours and features)", rest.map(function (k) { return { id: k, name: SPECIES[k].name, words: "Makes a " + hybridName(a, k) }; }), function (b) { makeHybrid(a, b); });
    }, 50);
  });
}
function makeHybrid(a, b) {
  if (!state.hybrids) state.hybrids = [];
  const h = { id: "hyb" + (state.hybrids.length + 1) + "_" + Math.floor(Math.random() * 1000), a: a, b: b, name: hybridName(a, b) };
  registerHybrid(h);
  state.hybrids.push(h);
  state.hybridDay = state.day;
  state.bag[h.id + "Egg"] = state.bag[h.id + "Egg"] || 0;
  state.got[h.id + "Egg"] = state.got[h.id + "Egg"] || 0;
  give(h.id + "Egg", 1);
  showHybrid(h);
  sound(function () { for (let k = 0; k < 8; k++) playTone(k * 0.15, 0.2, 300 + k * 80, 300 + k * 80, 0.06); playNoise(0.2, 2, 600, 200, 0.2); playJingle(); });
  showCard("The pods glow. The DNA spins faster and faster... bubbles rush up the big tank... FLASH!\n\nThe screen says: \"HYBRID COMPLETE: " + h.name.toUpperCase() + "\"\n\nPart " + SPECIES[a].name + ", part " + SPECIES[b].name + ". A warm egg rolls out of a hatch in the machine, and in the tank you can see what it will grow up to look like.\n\nHatch the egg in your nest box at home! " + PET_KINDS[h.id].power, save);
}
// Your newest hybrid floats in the tank, turning slowly round
function showHybrid(h) {
  if (showcase) scene.remove(showcase);
  const m = makeDino("pet" + h.id);
  showcase = m.group;
  const size = SPECIES["pet" + h.id].size;
  showcase.scale.setScalar(Math.min(1, 3 / size));
  const t = workshopBits.tank;
  showcase.position.set(t.x, t.y, t.z);
  scene.add(showcase);
}

// ----- What E does down there -----
function hybridUnderOffers(offer) {
  const lab = UNDER_NODES.lab, n = UNDER_NODES.workshop;
  if (trapdoorOpen()) offer(gap(me, { x: lab.x, z: lab.z + 2.2 }), 1.4, state.workshop ? "Climb down the secret ladder" : "There's a trapdoor where the incubator was! Open it", enterWorkshop);
  offer(gap(me, { x: n.x, z: n.z + n.r - 0.6 }), 1.8, "Climb back up to the Hybrid Lab", leaveWorkshop);
  offer(gap(me, { x: n.x, z: n.z + 0.5 }), 2.2, "Use the Hybrid Maker", useHybridMaker);
}
function hybridBegin() {
  if (showcase) { scene.remove(showcase); showcase = null; }
  if (state.hybrids && state.hybrids.length) showHybrid(state.hybrids[state.hybrids.length - 1]);
}

if (window.TT) Object.assign(window.TT, { enterWorkshop: enterWorkshop, useHybridMaker: useHybridMaker, makeHybrid: makeHybrid, mixable: mixable, trapdoorOpen: trapdoorOpen });
