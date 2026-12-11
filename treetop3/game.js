// Treetop Island 3: the game.
// The treehouse designer, walking about and climbing, picking things up, making things,
// eating and sleeping, day and night, the map, your jobs, and saving.

// ===== 1. What the game remembers =====
const SAVE = "treetop3-save";

function freshState() {
  const bag = {};
  const got = {};
  for (const type in ITEMS) bag[type] = got[type] = 0;
  return {
    design: freshDesign(),   // what your treehouse looks like
    time: DAY * 0.05,        // seconds since the first sunrise
    day: 1,
    nights: 0, slept: 0,
    health: 100, food: 80,
    bag: bag,                // what you are carrying: { berry: 3, stick: 1 ... }
    got: got,                // everything you have ever gathered (your jobs count these)
    tools: {},               // the tools you have made: { axe: true ... }
    built: {},               // the parts you have built on to the treehouse
    lit: false,              // is your torch burning?
    nestEgg: false,          // the egg in the nest box ("egg", "triEgg" and so on), or false
    festive: {},             // the celebration decorations you have made (they go up every year in their month)
    hatchEggs: [],           // the eggs in the hatchery's three nest boxes
    pets: [],                // your pets: { kind, name, grow, fedAt, skill, trainedAt, fetchAt }
    stay: false,             // have you told your raptors to stay?
    locked: false,           // are your dinosaurs locked in the barn?
    chest: {},               // what you keep in the storeroom chest (safe even if you faint)
    entered: {},             // the new lands you have been into: { tundra: true ... }
    visited: {},             // the new places you have found: { "Shipwreck Cove": true ... }
    radio: "broken",         // the radio tower: broken, fixed, or called
    bea: "none",             // Builder Bea: none, coming, here, building, or done
    lodge: "none",           // the Sky Lodge, Bea's second build: none, coming, here, building, or done
    lodgeDays: 0,            // how many days Bea's crew has been building the Sky Lodge (it takes 3)
    castle: "none",          // the Treetop Castle, Bea's third build: none, coming, here, building, or done
    castleDays: 0,           // how many days the whole crew has been building the castle (it takes 2)
    feastDay: 0,             // the last day you had a royal feast
    monkeys: {},             // how many bananas you have given each monkey (3 makes a friend)
    zips: {},                // the zip line stations you have built: { 0: true, 3: true ... }
    wings: 0,                // your Jet wings: 0 = you haven't found them, then level 1 to 5
    fins: false,             // have you found the Turbo fins?
    boat: null,              // where the motorboat is: { x, z, yaw } (it starts at Treetop Dock)
    gyro: null,              // where your gyrosphere is: { x, z, yaw } (it starts at the Gyrosphere Station)
    hatches: {},             // the secret hatches into the tunnels you have found
    labOpen: false,          // have you opened the Hybrid Lab's door?
    air: 20,                 // how many seconds of breath you have left underwater
    jetFuel: 0,              // how many seconds of flying are left in their tanks
    logs: [],                // trees knocked flat by stampedes, lying on the ground: { x, z, dir, r, high, wide }
    mono: "broken",          // the old monorail: broken, or fixed
    monoAt: 1,               // which station its car is at (0 = West, 1 = Middle, 2 = East)
    monkeyStay: {},          // monkey friends you told to wait: { id: { x, z } }
    storm: null,             // today's thunderstorm, if there is one: { start, end, strikeAt, willStrike, struck }
    damage: null,            // which of Bea's buildings the lightning broke (grand, lodge or castle)
    repairAt: 0,             // when Bea's crew will have it fixed
    repairBea: false,        // did Bea fly in just to fix it?
    sawRadio: false,
    jeep: { fixed: false, x: JEEP_START.x, z: JEEP_START.z, yaw: JEEP_START.yaw },   // the old jeep: where it is parked
    drove: false,            // have you been for a drive?
    scarers: [],             // the bird scarers you have put up: { x, z }
    climbed: false,          // have you been up to the lookout?
    cooked: 0,
    chopped: [],             // the trees you have cut down
    back: {},                // when each berry bush, stick and so on comes back
    goal: 0,
    blind: 0, safeUntil: 0, hornAt: 0,
    won: false,
    at: null,                // where you were when the game was saved
  };
}

let state = freshState();
const homeY = groundAt(HOME.x, HOME.z);
const me = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0, up: true, high: false, grand: false, riding: null, driving: false, speed: 0, out: false, sneak: false, moving: false, running: false, still: 0, stamina: 1 };
let mode = "intro";          // intro, design, play, make, card, name, won or paused
let near = null;             // what E would do right now: { text, act }
let locked = false;          // is the mouse steering the camera?
let shake = 0;
let wall = 0;                // a clock that never stops (for animations)
let hurtAt = -9;             // when you were last hurt, and when you last jabbed (by the "wall" clock, for drawing)
let jabAt = -9;
let lastHurt = -9;           // the same two moments by the game's own clock (for the rules)
let jabReady = 0;
let swingUntil = 0;
let lastSave = 0;
let lastCheck = 0;
let stepAt = 0;
let spin = 0.6;              // which way the camera looks at the treehouse while you design it
let redesign = false;        // true when you came to the designer from your workbench
let zoom = false;            // looking through the telescope?
let packReady = 0;           // when you can send your raptors off again
const keys = {};

function timeOfDay() {
  return (state.time % DAY) / DAY;
}

function isNight() {
  return timeOfDay() > DARK;
}

// A spot on (or under) your treehouse, by its name in SPOTS
function homeSpot(name) {
  return { x: HOME.x + SPOTS[name].x, z: HOME.z + SPOTS[name].z };
}

// ===== 2. Sounds and messages =====
function sound(make) {
  try { make(); } catch (problem) { /* no sound is fine */ }
}
function soundPick() { sound(function () { playTone(0, 0.08, 600, 900, 0.12); }); }
function soundMake() { sound(function () { playNoise(0, 0.12, 500, 1400, 0.15); playTone(0.05, 0.2, 500, 800, 0.15); }); }
function soundNo() { sound(function () { playTone(0, 0.15, 220, 160, 0.15); }); }
function soundChop() { sound(function () { playNoise(0, 0.1, 900, 300, 0.25); }); }
function soundEat() { sound(function () { playNoise(0, 0.08, 1200, 700, 0.12); playNoise(0.14, 0.08, 1200, 700, 0.12); }); }
function soundGrowl() { sound(function () { playNoise(0, 0.6, 300, 100, 0.3); playTone(0, 0.5, 140, 80, 0.25); }); }
function soundRoar() { sound(function () { playNoise(0, 1.4, 400, 60, 0.5); playTone(0, 1.2, 150, 45, 0.4); }); }
function soundHurt() { sound(function () { playTone(0, 0.2, 300, 120, 0.25); }); }
function soundSpit() { sound(function () { playNoise(0, 0.15, 2500, 900, 0.15); }); }
function soundThud() { sound(function () { playTone(0, 0.25, 70, 40, 0.35); }); }
function soundScreech() { sound(function () { playTone(0, 0.5, 1800, 900, 0.18); playNoise(0, 0.4, 3000, 1500, 0.1); }); }
function soundWhistle() { sound(function () { playTone(0, 0.15, 1500, 1500, 0.15); playTone(0.18, 0.3, 1500, 2100, 0.15); }); }
function soundHorn() { sound(function () { playTone(0, 1.4, 110, 150, 0.4); playTone(0, 1.4, 165, 220, 0.25); }); }

const el = function (id) { return document.getElementById(id); };
let toastUntil = 0;
function say(text, seconds) {
  el("toast").textContent = text;
  el("toast").hidden = false;
  toastUntil = wall + (seconds || 3);
}

// A big message that stops the game until you press a key
let cardAfter = null;
function showCard(text, after) {
  el("card-text").textContent = text;
  el("card").hidden = false;
  cardAfter = after || null;
  mode = "card";
  if (document.exitPointerLock) document.exitPointerLock();
}

function closeCard() {
  el("card").hidden = true;
  mode = "play";
  const after = cardAfter;
  cardAfter = null;
  if (after) after();
}

// ===== 3. Your treehouse, and designing it =====
let homeModel = null;
function rebuildHome() {
  if (homeModel) scene.remove(homeModel);
  homeModel = makeTreehouse(state.design, state.built, state.nestEgg, state.hatchEggs.length, { jobs: state.goal, locked: state.locked, fossils: state.got.fossil || 0, scaffold: state.bea === "building", lodge: lodgeStage(), castle: castleStage() });
  homeModel.position.set(HOME.x, homeY, HOME.z);
  scene.add(homeModel);
  addFestive();                      // celebration decorations, if it's their month (see ../treetop/extras.js)
  drawZipStations(state.zips || {}, state.lodge === "done");
  clearZipTrees();
  drawMonoState();
}

// Write all the buttons of the designer. The ones you have chosen are lit up.
function drawDesigner() {
  const design = state.design;
  let html = "";
  for (const key in CHOICES) {
    html += "<h3>" + CHOICES[key].name + "</h3><div class=\"row\">";
    for (const option in CHOICES[key].options) html += '<button data-set="' + key + '" data-to="' + option + '"' + (design[key] === option ? ' class="on"' : "") + ">" + CHOICES[key].options[option] + "</button>";
    html += "</div>";
  }
  for (const key of ["walls", "top"]) {
    html += "<h3>" + (key === "walls" ? "Wall colour" : "Roof colour") + "</h3><div class=\"row\">";
    PAINTS.forEach(function (colour, n) {
      html += '<button class="swatch' + (design[key] === n ? " on" : "") + '" data-set="' + key + '" data-to="' + n + '" title="' + colour.name + '" style="background:#' + colour.hex.toString(16).padStart(6, "0") + '"></button>';
    });
    html += "</div>";
  }
  html += "<h3>Extras (have as many as you like)</h3><div class=\"row\">";
  for (const key in EXTRAS) html += '<button data-extra="' + key + '"' + (design.extras[key] ? ' class="on"' : "") + ">" + EXTRAS[key] + "</button>";
  html += "</div>";
  el("design-choices").innerHTML = html;
  el("design-done").textContent = redesign ? "Done" : "Start living here!";
}

function openDesigner(again) {
  redesign = again;
  mode = "design";
  el("design-name").value = state.design.name;
  drawDesigner();
  el("designer").hidden = false;
  el("hud").hidden = true;
  if (document.exitPointerLock) document.exitPointerLock();
}

function closeDesigner() {
  state.design.name = el("design-name").value.trim().slice(0, 18) || "My Treehouse";
  rebuildHome();
  el("designer").hidden = true;
  el("hud").hidden = false;
  mode = "play";
  if (!redesign) say("Welcome home! " + GOALS[0], 9);
  save();
}

// Can you stand here, up in the treehouse? (x and z are measured from the middle of the tree)
function deckFree(x, z) {
  const far = Math.hypot(x, z);
  if (far > DECK_R - 0.45 || far < TRUNK_R + 0.35) return false;
  const wallFar = state.design.shape === "square" ? Math.max(Math.abs(x), Math.abs(z)) : far;
  const doorway = z > 0 && Math.abs(x) < 0.62;
  return doorway || Math.abs(wallFar - HUT[state.design.shape]) > 0.38;
}

// The rope bridge and the hatchery deck in the next tree (if you have built them)
function bridgeFree(x, z) {
  if (!state.built.bridge) return false;
  const ux = Math.cos(ANNEX.a), uz = Math.sin(ANNEX.a);
  const along = x * ux + z * uz;
  const side = -x * uz + z * ux;
  if (along > DECK_R - 0.8 && along < ANNEX.far - ANNEX.r + 0.6 && Math.abs(side) < 0.45) return true;
  const far = Math.hypot(x - ANNEX.x, z - ANNEX.z);
  return far > 1.1 && far < ANNEX.r - 0.4;
}

// The rooms in the other trees: a rope bridge, a deck, and a round hut you go into through its doorway
function roomFree(x, z) {
  for (const room of ROOMS_UP) {
    if (!state.built[room.id]) continue;
    const ux = Math.cos(room.a), uz = Math.sin(room.a);
    const along = x * ux + z * uz;
    const side = -x * uz + z * ux;
    if (along > DECK_R - 0.8 && along < roomFar(room) - roomR(room) + 0.6 && Math.abs(side) < 0.45) return true;
    const far = Math.hypot(x - room.x, z - room.z);
    if (far < (room.id === "dome" ? 1.5 : 1.1) || far > roomR(room) - 0.4) continue;
    // (the Metal Dome has consoles all round the inside of its wall, so you can't get right up to it)
    if (room.id === "dome" ? far > roomHut(room) - 1.3 && far < roomHut(room) + 0.3 : Math.abs(far - ROOM_HUT) < 0.3) {
      // The hut wall: you can only get through at the doorway
      const a = Math.atan2(z - room.z, x - room.x);
      const toDoor = Math.atan2(Math.sin(a - room.a - Math.PI), Math.cos(a - room.a - Math.PI));
      if (Math.abs(toDoor) > (room.id === "dome" ? 0.17 : 0.24)) continue;
    }
    return true;
  }
  return false;
}

// Which room are you in (or on the deck of)? Gives back the room, or nothing.
function roomAt(x, z) {
  return ROOMS_UP.find(function (room) { return state.built[room.id] && Math.hypot(x - HOME.x - room.x, z - HOME.z - room.z) < roomR(room); }) || null;
}

// The Sky Lodge: its long rope bridge, and its big round floor (round the trunk, and not in the pool!)
function lodgeBridgeFree(x, z) {
  const along = x * Math.cos(LODGE.a) + z * Math.sin(LODGE.a);
  const side = -x * Math.sin(LODGE.a) + z * Math.cos(LODGE.a);
  return along > GRAND.r - 0.9 && along < LODGE.far - LODGE.r + 0.9 && Math.abs(side) < 0.5;
}
function lodgeFree(x, z) {
  const far = Math.hypot(x - LODGE.x, z - LODGE.z);
  if (far > LODGE.r - 0.45 || far < 1.6) return false;
  const pool = lodgeSpot(LODGE_SPOTS.pool[0], LODGE_SPOTS.pool[1]);
  return Math.hypot(x - pool.x, z - pool.z) > 2.2;
}
function onLodge() {
  return me.up && me.grand && Math.hypot(me.x - HOME.x - LODGE.x, me.z - HOME.z - LODGE.z) < LODGE.r + 0.5;
}
// The Treetop Castle: its bridge, and where you can walk (round the outside, through the gate,
// round the courtyard, and in through the door of the Great Hall)
function castleBridgeFree(x, z) {
  const along = x * Math.cos(CASTLE.a) + z * Math.sin(CASTLE.a);
  const side = -x * Math.sin(CASTLE.a) + z * Math.cos(CASTLE.a);
  return along > GRAND.r - 0.9 && along < CASTLE.far - CASTLE.r + 0.9 && Math.abs(side) < 0.65;
}
function castleFree(x, z) {
  const dx = x - CASTLE.x, dz = z - CASTLE.z, far = Math.hypot(dx, dz);
  if (far > CASTLE.r - 0.45) return false;
  const turn = turnGap(Math.atan2(dz, dx), CASTLE.gate);
  if (Math.abs(far - CASTLE.wall) < 0.75 && Math.abs(turn) > 0.13) return false;     // the castle wall (except the gate)
  if (Math.abs(far - CASTLE.hall) < 0.55 && Math.abs(turn) > 0.17) return false;     // the Great Hall's wall (except its door)
  for (const t of CASTLE_TURRETS) {
    const s = castleSpot(t, CASTLE.wall);
    if (Math.hypot(x - s.x, z - s.z) < 2.75) return false;
  }
  const near = function (name, r) { const sp = CASTLE_SPOTS[name]; const s = castleSpot(sp[0], sp[1]); return Math.hypot(x - s.x, z - s.z) < r; };
  return !near("fountain", 2.1) && !near("statue", 1.9) && !near("throne", 1.0);
}
// The top of the castle's tall tower: a round floor with battlements
function towerFree(x, z) {
  return Math.hypot(x - CASTLE.x, z - CASTLE.z) < 3.1;
}
function inCastle() {
  return me.up && me.grand && Math.hypot(me.x - HOME.x - CASTLE.x, me.z - HOME.z - CASTLE.z) < CASTLE.r + 0.5;
}
function castleStage() {
  return state.castle === "done" ? 3 : state.castle === "building" ? Math.min(2, 1 + state.castleDays) : 0;
}

// How far the Sky Lodge has got: 0 = not started, 1 and 2 = being built, 3 = finished
function lodgeStage() {
  return state.lodge === "done" ? 3 : state.lodge === "building" ? Math.min(2, 1 + state.lodgeDays) : 0;
}

// Up on the lookout: a ring of floor round the trunk
// Up in the Grand Treehouse: a big round floor, with the house's wall in a ring (you go in at its door)
function grandFree(x, z) {
  if (state.lodge === "done" && (lodgeBridgeFree(x, z) || lodgeFree(x, z))) return true;
  if (state.castle === "done" && (castleBridgeFree(x, z) || castleFree(x, z))) return true;
  const far = Math.hypot(x, z);
  if (far < 2.0 || far > GRAND.r - 0.45) return false;
  if (Math.abs(far - GRAND.house) < 0.3 && Math.abs(turnGap(Math.atan2(z, x), Math.PI / 2)) > 0.15) return false;
  return Math.hypot(x - GRAND.stairs.x, z - GRAND.stairs.z) > 0.5;      // (the staircase's middle post)
}

function lookoutFree(x, z) {
  const far = Math.hypot(x, z);
  return far > 1.05 && far < LOOK_R - 0.45;
}

// Down on the ground: old walls, and the training yard's fence (you go in through its gate)
function groundFree(x, z) {
  if (blockedAt(x, z, 0.35)) return false;
  if (aviaryWall(x, z)) return false;
  if (state.built.yard) {
    const dx = x - (HOME.x + YARD.x);
    const dz = z - (HOME.z + YARD.z);
    const far = Math.hypot(dx, dz);
    if (far < 0.75) return false;
    if (Math.abs(far - YARD.r) < 0.4) {
      let turn = Math.atan2(dz, dx) - YARD.gate;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      if (Math.abs(turn) > 0.26) return false;
    }
  }
  if (!me.driving && Math.hypot(x - state.jeep.x, z - state.jeep.z) < 2.2) return false;      // (the parked jeep)
  if (state.built.barn) {
    // The barn's walls are solid, but you can walk in and out through the big doors (while they're open)
    const bx = x - HOME.x - BARN.x, bz = z - HOME.z - BARN.z, hw = BARN.w / 2, hd = BARN.d / 2, t = 0.4;
    const doorway = !state.locked && Math.abs(bz) < 1.4;
    if (Math.abs(bz) < hd + t && ((Math.abs(bx + hw) < t && !doorway) || Math.abs(bx - hw) < t)) return false;      // (the end walls, and the doors)
    if (Math.abs(bx) < hw + t && Math.abs(Math.abs(bz) - hd) < t) return false;                                         // (the side walls)
    if (Math.abs(bx - 1.5) < 0.85 && Math.abs(bz + 1.5) < 0.65) return false;                                           // (the hay bales inside)
  }
  return true;
}

// ===== 4. Moving about =====
function canWalk(x, z) {
  if (onDock(x, z)) return true;
  if (x < -1800 && Math.hypot(x - MAINLAND.x, z - MAINLAND.z) > MAINLAND.r) return false;     // (don't wander out of Dinoville)
  if (groundAt(x, z) > -1.5) return true;       // dry land, or water shallow enough to wade in
  // Any deeper and the water is over your head... unless you have Turbo fins: then you can swim, out to the edge of the world
  return !!state.fins && !me.driving && me.riding === null && (Math.hypot(x, z) < 600 || isleGap(x, z) < GRAND_ISLE.r + 150 || x < -1800);
}

// Can you go into the land at this spot? Each new land needs its own thing: a coat, a flask or boots.
// (If you are somehow already inside without it, you can still walk about, so you can get out.)
let stopSaidAt = -9;
function landLets(x, z, quiet) {
  const land = biomeAt(x, z);
  if (!land || state.tools[BIOMES[land].need]) return true;
  const here = biomeAt(me.x, me.z);
  if (here === land) return true;
  if (!quiet && wall - stopSaidAt > 5) {
    stopSaidAt = wall;
    soundNo();
    say(BIOMES[land].stop, 6);
  }
  return false;
}

function moveMe(dt) {
  me.yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 2 * dt;
  me.pitch = clamp(me.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 1.2 * dt, -1.3, 1.3);
  if (!me.fly && state.wings) state.jetFuel = Math.min(wingsSecs(), (state.jetFuel || 0) + dt * 0.5);     // (Jet wings refuel on the ground)
  if (me.jet && window.flyJet) return flyJet(dt);
  if (me.fly) return flyMe(dt);
  if (me.driving) return driveJeep(dt);
  if (me.boat) return driveBoat(dt);
  if (me.gyro) return driveGyro(dt);
  const ahead = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const riding = me.riding !== null;
  me.sneak = !riding && !!(keys.KeyC || keys.ControlLeft);
  me.moving = !!(ahead || side);
  me.still = me.moving ? 0 : me.still + dt;
  me.running = me.moving && !me.sneak && !me.up && (keys.ShiftLeft || keys.ShiftRight) && me.stamina > 0.02;
  if (me.running) me.stamina = Math.max(0, me.stamina - dt / 9);
  else me.stamina = Math.min(1, me.stamina + dt / (me.moving ? 9 : 4));
  const eyes = riding ? (state.pets[me.riding].kind === "titan" ? 5 : 3.7) : me.sneak ? 1.15 : 1.7;
  if (me.moving) zoom = false;
  if (me.moving) {
    const wet = !me.up && groundAt(me.x, me.z) < -0.2;
    let speed = (me.sneak ? 2.2 : me.running ? 8.5 : me.up ? 3.4 : 4.8) * (wet ? 0.6 : 1);
    if (state.time < (state.sleepy || 0)) speed *= 0.55;          // (hit by a sleepy quill)
    const wind = me.up || me.under || (window.cycloneGear && cycloneGear()) ? 0 : cycloneWind();
    if (wind > 0) {
      // In a cyclone, walking into the wind is hard work, and the wind pushes you along the other way
      const wx = Math.cos(cycloneDir()), wz = Math.sin(cycloneDir());
      const hx = -Math.sin(me.yaw) * ahead + Math.cos(me.yaw) * side, hz = -Math.cos(me.yaw) * ahead - Math.sin(me.yaw) * side;
      const along = (hx * wx + hz * wz) / (Math.hypot(hx, hz) || 1);
      speed *= 1 + along * 0.45 * wind;
    }
    if (me.swimming) speed = (keys.ShiftLeft || keys.ShiftRight) ? 8.5 : 4.5;          // (Turbo fins!)
    if (riding) speed = ((keys.ShiftLeft || keys.ShiftRight) ? 11 : 7) * (wet ? 0.6 : 1);     // (a Gallimimus is fast!)
    if (riding && state.pets[me.riding].kind === "titan") speed = ((keys.ShiftLeft || keys.ShiftRight) ? 17 : 10) * (wet ? 0.6 : 1);     // (and the Titan Rex is FASTER)
    const long = Math.hypot(ahead, side);
    const x = me.x + (-Math.sin(me.yaw) * ahead + Math.cos(me.yaw) * side) / long * speed * dt;
    const z = me.z + (-Math.cos(me.yaw) * ahead - Math.sin(me.yaw) * side) / long * speed * dt;
    if (me.under) {
      if (underFree(x, me.z, state.labOpen)) me.x = x;
      if (underFree(me.x, z, state.labOpen)) me.z = z;
      if (wall > stepAt) {
        stepAt = wall + (me.running ? 0.3 : 0.5);
        if (!me.sneak) sound(function () { playNoise(0, 0.08, 700, 300, 0.06); playNoise(0.12, 0.08, 500, 250, 0.025); });     // (echoey footsteps)
      }
    } else if (me.up) {
      const free = me.high ? lookoutFree : me.tower ? towerFree : me.grand ? grandFree : function (dx, dz) { return deckFree(dx, dz) || bridgeFree(dx, dz) || roomFree(dx, dz); };
      if (free(x - HOME.x, me.z - HOME.z)) me.x = x;
      if (free(me.x - HOME.x, z - HOME.z)) me.z = z;
    } else {
      if (canWalk(x, me.z) && groundFree(x, me.z) && landLets(x, me.z)) me.x = x;
      if (canWalk(me.x, z) && groundFree(me.x, z) && landLets(me.x, z)) me.z = z;
      // Tree trunks are solid: slide round them. (So is the giant trunk of your own tree, and the hatchery's tree.)
      const solid = treesNear(me.x, me.z).concat([{ x: HOME.x, z: HOME.z, r: 2.1 }]);
      if (state.built.bridge) solid.push({ x: HOME.x + ANNEX.x, z: HOME.z + ANNEX.z, r: 1 });
      solid.push({ x: HOME.x + LODGE.x, z: HOME.z + LODGE.z, r: 1.5 });      // (the Sky Lodge's giant tree)
      for (const room of ROOMS_UP) {
        if (state.built[room.id]) solid.push({ x: HOME.x + room.x, z: HOME.z + room.z, r: room.id === "dome" ? 1.7 : 1 });
      }
      for (const tree of solid) {
        const dx = me.x - tree.x;
        const dz = me.z - tree.z;
        const far = Math.hypot(dx, dz);
        if (far < tree.r + 0.45 && far > 0.001) {
          me.x = tree.x + dx / far * (tree.r + 0.45);
          me.z = tree.z + dz / far * (tree.r + 0.45);
        }
      }
      // Footsteps
      if (wall > stepAt) {
        stepAt = wall + (me.running ? 0.3 : 0.5);
        if (!me.sneak) sound(function () { playNoise(0, 0.05, wet ? 1800 : 500, wet ? 900 : 250, 0.05); });
      }
    }
  }
  // Deep water, with Turbo fins on: swimming!
  if (me.under) {
    me.y = UNDER_Y + eyes;
    return;
  }
  if (!me.up && onDock(me.x, me.z)) {
    me.swimming = false;
    me.y = Math.max(groundAt(me.x, me.z), DOCK.y) + eyes;
    return;
  }
  if (!me.up && state.fins && groundAt(me.x, me.z) < -1.4) {
    if (!me.swimming) { me.swimming = true; me.swimY = 0.3; }
    return swimMe(dt);
  }
  if (me.swimming) { me.swimming = false; state.air = AIR_SECS; }
  me.y = (me.up ? homeY + DECK + (me.high ? LOOK_UP : me.tower ? GRAND.up + CASTLE.tower : me.grand ? GRAND.up : 0) : Math.max(groundAt(me.x, me.z), -0.5)) + eyes;
}

// ----- The jeep -----
// W goes faster, S slows down (and then backs up), A and D steer. Shift for top speed.
// Where you sit (the driver's seat) is a little to the left of the middle of the jeep.
const SEAT = { x: -0.45, z: 0.5 };
function seatOffset(yaw) {
  return { x: SEAT.x * Math.cos(yaw) + SEAT.z * Math.sin(yaw), z: -SEAT.x * Math.sin(yaw) + SEAT.z * Math.cos(yaw) };
}
function jeepCanGo(x, z) {
  if (groundAt(x, z) < -0.4 || !groundFree(x, z) || !landLets(x, z)) return false;
  for (const tree of treesNear(x, z)) {
    if (Math.hypot(tree.x - x, tree.z - z) < tree.r + 1.4) return false;
  }
  return !(Math.hypot(x - HOME.x, z - HOME.z) < 3.4);
}
function driveJeep(dt) {
  const throttle = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const steer = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0);
  const top = keys.ShiftLeft || keys.ShiftRight ? 18 : 12;
  if (throttle) me.speed += throttle * (throttle * me.speed < 0 ? 18 : 8) * dt;
  else me.speed *= 1 - Math.min(1, dt * 1.2);
  me.speed = clamp(me.speed, -5, top);
  me.yaw += steer * dt * 1.7 * clamp(Math.abs(me.speed) / 5, 0, 1) * (me.speed < 0 ? -1 : 1);
  const jeep = state.jeep;
  const nx = jeep.x - Math.sin(me.yaw) * me.speed * dt;
  const nz = jeep.z - Math.cos(me.yaw) * me.speed * dt;
  if (jeepCanGo(nx, nz)) {
    jeep.x = nx;
    jeep.z = nz;
  } else if (Math.abs(me.speed) > 3) {
    me.speed = -me.speed * 0.3;           // bump!
    shake = Math.max(shake, 0.3);
    soundThud();
  } else {
    me.speed = 0;
  }
  jeep.yaw = me.yaw;
  const seat = seatOffset(jeep.yaw);
  me.x = jeep.x + seat.x;
  me.z = jeep.z + seat.z;
  me.moving = Math.abs(me.speed) > 0.3;
  me.running = me.speed > 9;
  me.still = me.moving ? 0 : me.still + dt;
  me.y = Math.max(groundAt(jeep.x, jeep.z), -0.3) + 2.85;
  if (me.moving && wall > stepAt) {
    stepAt = wall + 0.25;
    sound(function () { playNoise(0, 0.2, 140 + Math.abs(me.speed) * 12, 100, 0.05); });
  }
}

function fixJeep() {
  if (state.bag.battery < 1 || state.bag.fuel < 2) {
    return say("The old jeep won't start. Its battery is flat and its fuel tank is empty. Find a battery and 2 fuel cans" + (state.bag.battery || state.bag.fuel ? " (you have " + state.bag.battery + " battery and " + state.bag.fuel + " fuel cans)" : ": try the old Science Lab!"), 6);
  }
  state.bag.battery--;
  state.bag.fuel -= 2;
  state.jeep.fixed = true;
  makeJeepModel();
  sound(function () { playNoise(0, 0.8, 200, 600, 0.25); playTone(0.3, 0.6, 90, 140, 0.2); });
  say("You fit the battery, pour in the fuel, pump up the flat tyre... and VROOM! The jeep roars into life! Press E to get in.", 7);
  save();
}

function getInJeep() {
  me.driving = true;
  me.riding = null;
  me.speed = 0;
  me.yaw = state.jeep.yaw;
  state.lit = false;
  zoom = false;
  if (!state.drove) say("You climb into the driver's seat. W to go, S to slow down, A and D to steer, Shift to go really fast. Press E to get out.", 8);
  state.drove = true;
  sound(function () { playNoise(0, 0.5, 200, 500, 0.2); });
  checkGoals();
}

function getOutOfJeep() {
  me.driving = false;
  me.speed = 0;
  const jeep = state.jeep;
  // Climb out of the left-hand side
  for (const side of [-2.2, 2.2, -3.5, 3.5]) {
    const x = jeep.x + side * Math.cos(jeep.yaw);
    const z = jeep.z - side * Math.sin(jeep.yaw);
    if (canWalk(x, z) && groundFree(x, z)) {
      me.x = x;
      me.z = z;
      break;
    }
  }
  save();
}

// ----- The tranquilliser gun -----
// Z fires a sleepy dart the way you are looking. A dinosaur it hits falls asleep for a while.
// The biggest hunters need two darts, close together.
const darts = [];             // darts in flight: { x, y, z, target, t }
const dartMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), bright(0xff4aa8));
dartMesh.rotation.order = "YXZ";
dartMesh.visible = false;
scene.add(dartMesh);
const TWO_DARTS = ["rex", "spino", "allo", "nanuq", "brach", "edmonto"];
function fireDart() {
  if (!state.tools.tranq) return say(state.bag.plans ? "Make the Tranquilliser gun at your workbench first." : "You have no tranquilliser gun.", 3);
  if (!state.bag.darts) return say("You are out of sleepy darts. Make more at your workbench.", 3);
  if (me.up) return say("You can't get a clear shot from up here.", 3);
  state.bag.darts--;
  sound(function () { playNoise(0, 0.08, 3000, 1500, 0.15); playTone(0, 0.1, 900, 400, 0.1); });
  // Which dinosaur is right in front of you?
  const lookX = -Math.sin(me.yaw), lookZ = -Math.cos(me.yaw);
  let target = null;
  let best = 45;
  for (const d of dinos) {
    if (d.isPet) continue;
    const dx = d.x - me.x, dz = d.z - me.z;
    const along = dx * lookX + dz * lookZ;
    const side = Math.abs(dx * lookZ - dz * lookX);
    if (along > 1 && along < best && side < SPECIES[d.kind].size * 0.2 + 1) {
      target = d;
      best = along;
    }
  }
  darts.push({ x: me.x, y: me.y - 0.2, z: me.z, target: target, gone: 0, far: target ? best : 40, dx: lookX, dz: lookZ });
}
function updateDarts(dt) {
  for (let n = darts.length - 1; n >= 0; n--) {
    const dart = darts[n];
    dart.gone += dt * 60;
    if (dart.gone < dart.far) continue;
    darts.splice(n, 1);
    const d = dart.target;
    if (!d) {
      say("Missed! Aim at the dinosaur with the cross in the middle.", 2);
      continue;
    }
    const name = SPECIES[d.kind].name;
    if (TWO_DARTS.includes(d.kind) && !(state.time - (d.dartAt || -99) < 20)) {
      d.dartAt = state.time;
      d.stun = 2;
      say("The " + name + " shakes its head, groggy... It's too big for one dart. Quick, hit it again!", 4);
      continue;
    }
    d.sleepUntil = state.time + (TWO_DARTS.includes(d.kind) ? 25 : 40);
    d.mood = "sleep";
    d.goal = null;
    state.slept2 = (state.slept2 || 0) + 1;
    sound(function () { playTone(0, 0.6, 500, 200, 0.12); });
    say("Bullseye! The " + name + " yawns, wobbles... and falls fast asleep.", 4);
    checkGoals();
  }
  // Draw the first dart still flying
  const flying = darts[0];
  dartMesh.visible = !!flying;
  if (flying) {
    dartMesh.position.set(flying.x + flying.dx * flying.gone, flying.y, flying.z + flying.dz * flying.gone);
    dartMesh.rotation.set(Math.PI / 2, Math.atan2(flying.dx, flying.dz), 0);
  }
}

// ----- Bird scarers -----
// B puts one up where you stand. Pterosaurs won't attack you anywhere near one.
const SCARE_FAR = 45;
let scarerModels = [];
function drawScarers() {
  for (const one of scarerModels) scene.remove(one.group);
  scarerModels = state.scarers.map(function (spot) {
    const model = makeScarer();
    model.group.position.set(spot.x, groundAt(spot.x, spot.z), spot.z);
    scene.add(model.group);
    return model;
  });
}
function scarerNear(thing) {
  return state.scarers.some(function (spot) { return Math.hypot(spot.x - thing.x, spot.z - thing.z) < SCARE_FAR; });
}
function placeScarer() {
  if (!state.bag.scarer) return say(MAKES.scarer ? "You have no bird scarers. Make one at your workbench." : "You have no bird scarers.", 3);
  if (me.up) return say("Pterosaurs can't attack you up in your treehouse anyway. Put your bird scarer up somewhere on the ground.", 4);
  if (me.driving) return say("Get out of the jeep first.", 2);
  state.bag.scarer--;
  const x = me.x - Math.sin(me.yaw) * 1.5, z = me.z - Math.cos(me.yaw) * 1.5;
  state.scarers.push({ x: x, z: z });
  drawScarers();
  soundMake();
  say("You hammer the bird scarer into the ground. Its shiny blades spin in the wind: pterosaurs won't attack you anywhere near here.", 6);
  checkGoals();
  save();
}

// The jeep's model: broken down until you fix it
let jeepModel = null;
function makeJeepModel() {
  if (jeepModel) scene.remove(jeepModel.group);
  jeepModel = makeJeep(!state.jeep.fixed);
  scene.add(jeepModel.group);
}
function drawJeep(dt) {
  if (!jeepModel) return;
  const jeep = state.jeep;
  jeepModel.group.position.set(jeep.x, Math.max(groundAt(jeep.x, jeep.z), -0.3), jeep.z);
  jeepModel.group.rotation.y = jeep.yaw;
  if (me.driving) for (const wheel of jeepModel.wheels) wheel.rotation.x -= me.speed * dt * 2;
}

// ===== 5. Your bag, eating, and getting hurt =====
function give(type, count) {
  state.bag[type] += count;
  state.got[type] += count;
}

function foodCount() {
  return state.bag.berry + state.bag.fish + state.bag.egg + state.bag.meal + state.bag.frostberry + state.bag.cactus + state.bag.glowcap + state.bag.banana;
}

// Do you have everything this costs? ({ stick: 2, vine: 1 } and so on)
function canPay(needs) {
  for (const type in needs) {
    if (state.bag[type] < needs[type]) return false;
  }
  return true;
}

function eat() {
  if (state.food > 95) return say("You are not hungry.", 2);
  // A cooked meal when you are really hungry. Otherwise berries first.
  const order = state.food < 60 ? ["meal", "glowcap", "banana", "berry", "frostberry", "cactus", "fish", "egg"] : ["berry", "banana", "frostberry", "cactus", "glowcap", "meal", "fish", "egg"];
  const type = order.find(function (one) { return state.bag[one] > 0; });
  if (!type) return say("You have nothing to eat. Look for bushes with red berries.", 3);
  state.bag[type]--;
  state.food = Math.min(100, state.food + ITEMS[type].food);
  if (type === "glowcap") state.health = Math.min(100, state.health + 10);
  if (type === "meal") state.health = Math.min(100, state.health + 15);
  soundEat();
  say(type === "meal" ? "Delicious! A hot cooked meal." : type === "berry" ? "Yum, berries." : type === "frostberry" ? "Crunchy, icy frost berries!" : type === "cactus" ? "Juicy cactus fruit. Sweet!" : type === "glowcap" ? "Glowcap mushrooms! You feel tingly and strong (+10 health)." : type === "banana" ? "Mmm, a sweet banana!" : "You eat it raw. It would be much better cooked.", 2);
}

function stealFood(d) {
  const type = ["berry", "fish", "egg", "meal"].find(function (one) { return state.bag[one] > 0; });
  if (!type) return;
  state.bag[type]--;
  soundNo();
  const what = type === "berry" ? "a berry" : type === "meal" ? "a meal" : type === "egg" ? "an egg" : "a fish";
  if (d.kind === "compy") say("A Compsognathus stole " + what + " from your bag! A torch or a spear keeps them away.", 4);
  else say("The " + SPECIES[d.kind].name + " grabbed " + what + " from your bag!", 4);
}

function hurt(amount, from, text) {
  // You can't be hurt again for one second, so a whole pack can't bite you all at once
  if (state.time < state.safeUntil || state.time - lastHurt < 1) return;
  state.health -= amount;
  lastHurt = state.time;
  hurtAt = wall;
  shake = Math.max(shake, 0.5);
  soundHurt();
  if (text) say(text, 3);
  if (from && !me.up) {
    // Knocked back, away from whatever hit you
    const far = Math.max(0.1, gap(me, from));
    const x = me.x + (me.x - from.x) / far * 2.5;
    const z = me.z + (me.z - from.z) / far * 2.5;
    if (canWalk(x, z) && groundFree(x, z) && landLets(x, z, true)) {
      me.x = x;
      me.z = z;
    }
  }
  if (state.health <= 0) faint(from);
}

// You never really get hurt badly: you wake up at home the next morning, with less in your bag
function faint(from) {
  for (const type of ["stick", "stone", "vine", "wood", "berry"]) state.bag[type] = Math.ceil(state.bag[type] / 2);
  state.health = 60;
  state.food = Math.max(state.food, 45);
  state.time = (Math.floor(state.time / DAY) + 1) * DAY + DAY * 0.04;
  state.safeUntil = state.time + 6;
  state.blind = 0;
  state.sleepy = 0;
  goHome();
  for (const d of dinos) d.mood = "roam";
  for (const f of flyers) scareFlyer(f, 3);
  pteroAt = state.time + 90;
  showCard((from ? "The " + SPECIES[from.kind].name + " was too much for you." : "You were too hungry to go on.") + " Everything goes dark...\n\nYou wake up in your hammock the next morning. You dropped half of the things in your bag on the way home.", save);
}

// Put you in the treehouse, standing in the doorway
function goHome() {
  me.grand = false;
  me.tower = false;
  thrown = null;                 // (you find your spear again)
  me.riding = null;
  me.driving = false;
  me.up = true;
  me.high = false;
  zoom = false;
  me.x = HOME.x;
  me.z = HOME.z + HUT[state.design.shape] - 0.9;
  me.yaw = Math.PI;
  me.pitch = 0;
}

// ===== 6. What E does =====
function take(type, find) {
  const rule = FINDS[type];
  if (type === "fish" && !state.tools.spear) return say("The fish are too quick to catch by hand. You need a spear.", 3);
  find.back = state.time + rule.back;
  if (type === "dig") {
    if (!state.tools.shovel) {
      find.back = 0;
      return say("Something is buried here! You need a shovel to dig it up.", 3);
    }
    give("fossil", 1);
    drawFinds(type, state.time);
    soundChop();
    const names = ["a fossil claw", "a fossil tooth", "a fossil skull", "a fossil leg bone", "a fossil egg", "a fossil horn", "some fossil ribs", "a fossil footprint", "a fossil tail bone", "a fossil jaw"];
    say("You dig, and dig... and find " + names[(state.got.fossil - 1) % names.length] + "! Fossils +1", 4);
    if (state.built.museum) rebuildHome();
    return;
  }
  if (type === "flamefeather") {
    give("flamefeather", 1);
    drawFinds(type, state.time);
    sound(playJingle);
    say("A Flame feather! It is warm, and flickers like fire. Take it to your workbench to make a Flaming spear.", 6);
    return;
  }
  if (type === "pearl" || type === "idol") {
    give(type, 1);
    drawFinds(type, state.time);
    sound(playJingle);
    say(type === "pearl" ? "Behind the splashing water you find a shining pearl! Make a Pearl lamp with it at your workbench." : "The golden idol! It glitters in the sun. You could put it on a stand on your deck (make it at your workbench).", 6);
    return;
  }
  if (type === "treasure") {
    give("shipwheel", 1);
    give("rope", 3);
    give("flare", 3);
    drawFinds(type, state.time);
    sound(playJingle);
    say("The old chest creaks open: 3 coils of rope, 3 flares, and the ship's wheel! You could fix the wheel to your railing (at your workbench).", 7);
    return;
  }
  if (type === "plans") {
    give("plans", 1);
    drawFinds(type, state.time);
    soundPick();
    say("Inside the filing cabinet: an old folder marked TOP SECRET. It's the plans for a tranquilliser gun and sleepy darts! Make them at your workbench.", 8);
    return;
  }
  if (type === "battery" || type === "fuel") {
    give(type, 1);
    drawFinds(type, state.time);
    soundPick();
    say(type === "battery" ? "An old jeep battery! It still has a bit of charge in it." : "A can of fuel! It sloshes when you shake it.", 4);
    if (state.bag.battery >= 1 && state.bag.fuel >= 2 && !state.jeep.fixed) say("You have a battery and 2 fuel cans: take them to the broken-down jeep at the Old Ranger Station!", 6);
    return;
  }
  if (type === "firecrystal" || type === "frostcrystal") {
    give(type, 1);
    drawFinds(type, state.time);
    sound(playJingle);
    say(type === "firecrystal" ? "You lift the Fire crystal from the crater's edge. It is warm, and glows orange in your hands!" : "Deep in the Ice Cave you find the Frost crystal. It is icy cold, and glows blue!", 6);
    return;
  }
  if (type === "crate") {
    // An old crate has a bit of rope and some scrap metal in it
    give("rope", 1);
    give("scrap", 1);
    drawFinds(type, state.time);
    soundChop();
    say("You prise the crate open. Old rope +1, scrap metal +1", 3);
    return;
  }
  if (type === "whistle") {
    give("whistle", 1);
    drawFinds(type, state.time);
    soundWhistle();
    say("An old training whistle! Somebody once trained animals here. Build a Raptor training yard at your workbench.", 7);
    return;
  }
  if (takeSeaThing(type, find) || takeUnderThing(type, find)) {
    drawFinds(type, state.time);
    return;
  }
  give(type, rule.gives);
  drawFinds(type, state.time);
  soundPick();
  say(ITEMS[type].name + " +" + rule.gives, 1.5);
  if (type === "jetwings") {
    state.wings = 1;
    state.jetFuel = wingsSecs();
    sound(playJingle);
    showCard("You reach into the dark gap at the bottom of the rock... and pull out a pair of shiny metal wings with little jet engines on them!\n\nThere's a faded label: \"LOST PARK FLIGHT TEST. PROTOTYPE JET WINGS. DO NOT FLY OVER THE MOSASAUR.\"\n\nYou've found the JET WINGS! Press V to switch them on, hold Space to fly up and C to come down. They only have enough fuel for " + wingsSecs() + " seconds, but they fill up again while you're on the ground (watch the Jets bar). Upgrade them at your workbench to fly for longer.", save);
    return;
  }
  if (type === "oviEgg") {
    // The mothers saw that!
    let mums = 0;
    for (const d of dinos) {
      if (d.herd.act === "mother" && gap(d, find) < 30) {
        d.angryUntil = state.time + 10;
        d.sitting = false;
        d.wait = 0;
        mums++;
      }
    }
    if (mums) {
      soundGrowl();
      say("SQUAWK! SQUAWK! The Oviraptor mothers saw you take an egg! Get out of the pen before they peck you! (Hatch the egg in a nest box at home.)", 6);
    }
    return;
  }
  const nest = PET_NESTS.find(function (one) { return one.egg === type; });
  if (nest) {
    // Its parents notice...
    let angry = false;
    for (const d of dinos) {
      if (d.kind !== nest.kind || gap(d, find) > 70) continue;
      if (d.herd.act === "grumpy") {
        d.angryUntil = state.time + 15;
        angry = true;
      } else if (d.herd.act === "shy") {
        scare(d, me, 6);
      } else if (d.herd.act === "thief") {
        d.fleeUntil = 0;
      }
    }
    const name = PET_KINDS[nest.kind].name;
    if (nest.kind === "rex") {
      const rex = dinos.find(function (d) { return d.kind === "rex"; });
      if (rex && gap(rex, me) < 80) {
        rex.fleeUntil = 0;
        startChase(rex);
        say("You have the T. rex egg... and its mother has seen you! RUN! (Or throw a flare!)", 6);
      } else {
        say("You have a T. rex egg! Far away, something gives an angry roar...", 5);
      }
    } else if (nest.kind === "ptero") {
      state.pteroAngry = state.time + 40;
      pteroAt = 0;
      say("You have a Pteranodon egg... SCREECH! The pterosaurs are coming for you!", 5);
    } else if (nest.kind === "dilo") {
      for (const d of dinos) {
        if (d.kind === "dilo" && gap(d, me) < 60) d.biteAt = 0;
      }
      say("You have a Dilophosaurus egg! Watch out for flying spit!", 5);
    } else if (RAPTOR_KINDS.includes(nest.kind)) {
      for (const d of dinos) {
        if (d.kind === nest.kind && gap(d, me) < 80 && state.time > d.fleeUntil) startChase(d);
      }
      say("You have the " + name + " egg... and the " + name + " pack has seen you! RUN!", 5);
    } else if (angry) say("You have the " + name + " egg... and its parents are FURIOUS! Get away, fast!", 5);
    else say("You have a" + (/^[AEIOU]/.test(name) ? "n " : " ") + name + " egg! Hatch it in a nest box at home.", 5);
    return;
  }
  if (type === "egg") {
    // The raptors notice!
    for (const d of dinos) {
      if (d.kind === "raptor" && gap(d, me) < 90 && state.time > d.fleeUntil) startChase(d);
    }
    say("You have the egg... and the raptors have seen you. RUN!", 5);
  }
}

function chop(tree) {
  tree.hits = (tree.hits || 0) + 1;
  soundChop();
  jabAt = wall;
  if (tree.hits < 3) return;
  tree.gone = true;
  state.chopped.push(tree.slot);
  drawTree(tree);
  give("wood", 3);
  sound(function () { playNoise(0.1, 0.5, 300, 80, 0.3); });
  say("Timber! Wood +3", 2);
}

function sleep() {
  state.time = (Math.floor(state.time / DAY) + 1) * DAY + DAY * 0.04;
  state.slept++;
  state.health = Math.min(100, state.health + 40);
  state.food = Math.max(10, state.food - 12);
  state.lit = false;
  sound(playJingle);
  showCard("You climb into your hammock and listen to the forest. Far away, something roars...\n\nYou wake up safe and well. It is morning.", save);
}

function cook() {
  const count = state.bag.fish + state.bag.egg;
  if (!count) return say("You have no fish or eggs to cook.", 3);
  state.bag.meal += count;
  state.got.meal += count;
  state.bag.fish = state.bag.egg = 0;
  state.cooked += count;
  soundMake();
  say("Sizzle! You cooked " + count + " meal" + (count > 1 ? "s" : "") + ". Press Q to eat.", 4);
}

// A baby raptor gets hungry a while after each meal. (Grown-ups find their own food.)
function petHungry(p) {
  return !!p && p.grow < 1 && state.time - p.fedAt > 40;
}

function feedPet(p) {
  const kind = PET_KINDS[p.kind];
  const type = kind.eats.find(function (one) { return state.bag[one] > 0; });
  if (!type) return say(kind.eats.length === 1 ? p.name + " only eats berries, and you have none." : p.name + " is hungry, but you have no food to give.", 3);
  state.bag[type]--;
  p.grow = Math.min(1, p.grow + 0.2);
  p.fedAt = state.time;
  soundEat();
  say(p.grow >= 1 ? p.name + " is fully grown! " + kind.power + "." : p.name + " gobbles it up and grows a little.", 6);
}

// How many pets you have, counting the eggs that have not hatched yet
function raptorCount() {
  return state.pets.length + (state.nestEgg ? 1 : 0) + state.hatchEggs.length;
}

// How many of one kind you have (and are hatching). You can have 6 raptors, and 2 of every other kind.
function kindCount(kind) {
  const eggs = (state.nestEgg ? [state.nestEgg] : []).concat(state.hatchEggs);
  return state.pets.filter(function (p) { return p.kind === kind; }).length + eggs.filter(function (egg) { return eggKind(egg) === kind; }).length;
}

// The first egg in your bag that could hatch (raptor eggs first), skipping kinds you have enough of
function eggInBag() {
  if (raptorCount() >= MAX_PETS) return undefined;
  return EGG_ORDER.find(function (type) { return state.bag[type] > 0 && kindCount(eggKind(type)) < PET_KINDS[eggKind(type)].max; });
}
// What to say at a nest box when you can't put an egg in
function noEggWords() {
  if (raptorCount() >= MAX_PETS) return "(you have " + MAX_PETS + " pets: that's as many as you can look after)";
  const full = EGG_ORDER.find(function (type) { return state.bag[type] > 0; });
  if (full) return "(you have as many " + PET_KINDS[eggKind(full)].name + "s as you can look after: " + PET_KINDS[eggKind(full)].max + ")";
  return "(it needs a dinosaur egg)";
}
function eggWords(egg) {
  return egg === "egg" ? "raptor egg" : PET_KINDS[eggKind(egg)].name + " egg";
}

// The training yard: E at the post sends a grown-up raptor round the course (it costs a treat)
function trainRaptor() {
  const post = { x: HOME.x + yardPost().x, z: HOME.z + yardPost().z };
  const running = dinos.find(function (d) { return d.isPet && d.course !== undefined; });
  if (running) return say("Wait for " + state.pets[running.pet].name + " to finish the course.", 3);
  if (!state.pets.length) return say("You have no raptor to train yet. Hatch one in your nest box.", 4);
  if (state.locked) return say("Your dinosaurs are asleep in the barn. Let them out first.", 3);
  const here = dinos.filter(function (d) { return d.isPet && RAPTOR_KINDS.some(function (k) { return petIs(state.pets[d.pet], k); }) && gap(d, post) < 20; });
  if (!here.length && dinos.some(function (d) { return d.isPet && gap(d, post) < 20; })) return say("Only raptors are clever enough to learn tricks!", 3);
  const grown = here.filter(function (d) { return state.pets[d.pet].grow >= 1; });
  if (!grown.length) return say(here.length ? "Only grown-up raptors can be trained. Keep feeding your baby raptor." : "Bring your raptor here to train it." + (state.stay ? " (You told it to stay: press R to call it.)" : ""), 4);
  const learners = grown.filter(function (d) { return state.pets[d.pet].skill < TRICKS.length - 1; });
  if (!learners.length) return say("Your raptors here know every trick there is!", 3);
  const fresh = learners.filter(function (d) { return state.time - state.pets[d.pet].trainedAt > 60; });
  if (!fresh.length) return say(state.pets[learners[0].pet].name + " is puffed out after training. Let it rest for a minute.", 3);
  const treat = ["meal", "fish", "egg", "berry"].find(function (one) { return state.bag[one] > 0; });
  if (!treat) return say("Training is hungry work! You need some food to give as a treat.", 4);
  state.bag[treat]--;
  const d = fresh[0];
  d.course = -1;
  d.goal = null;
  soundWhistle();
  say("You blow the whistle and hold up a treat. " + state.pets[d.pet].name + " races off round the course!", 5);
}

// ----- The radio tower and Builder Bea (Treetop Island 3) -----
function useRadio() {
  state.sawRadio = true;
  if (state.radio === "broken") {
    if (state.bag.scrap < 3 || state.bag.rope < 1) return say("The radio is broken: its wires are snapped and its cover is rusted through. Fix it with 3 scrap metal and 1 old rope (you have " + state.bag.scrap + " scrap and " + state.bag.rope + " rope).", 6);
    state.bag.scrap -= 3;
    state.bag.rope -= 1;
    state.radio = "fixed";
    soundMake();
    say("You twist the wires together and patch the cover. The radio crackles into life! Press E again to use it.", 6);
    checkGoals();
    return save();
  }
  if (state.radio === "called") {
    if (state.bea === "done" && state.lodge === "none") {
      // Call Bea again, for an even bigger build!
      state.lodge = "coming";
      sound(function () { playNoise(0, 0.6, 3000, 1500, 0.1); playTone(0.7, 0.3, 880, 880, 0.08); });
      showCard("Bzzzt... \"Bea's Big Builds! Oh, hello again! How's the Grand Treehouse?\"\n\nYou tell her you love it... but you've had an idea for something even BIGGER.\n\n\"The giant tree next door? A SKY LODGE, with a swimming pool, a smoothie bar, hammocks and a zip line all the way down to the forest? Ooh, that's my biggest job yet. It'll take my crew THREE whole days! We'll fly over tomorrow. Bring 30 wood, 12 vines, 10 stones and 2 old ropes.\"", save);
      return;
    }
    if (state.lodge === "done" && state.castle === "none") {
      // The biggest build of all
      state.castle = "coming";
      sound(function () { playNoise(0, 0.6, 3000, 1500, 0.1); playTone(0.7, 0.3, 880, 880, 0.08); });
      showCard("Bzzzt... \"Bea's Big Builds! You again! Don't tell me... you want something even BIGGER?\"\n\nYou tell her your idea: a CASTLE in the treetops, on the other side of your Grand Treehouse. Walls with battlements, four turrets, a courtyard with a fountain, a Great Hall with a throne, and a tower taller than any tree on the island.\n\n\"A TREETOP CASTLE?! That's the most massive thing I've ever built! For this one I'm bringing my WHOLE crew, so we'll do it in just TWO days. We'll fly over tomorrow. Bring 40 wood, 40 stones, 15 vines, 6 scrap metal... and 10 bananas, because my crew gets VERY hungry.\"", save);
      return;
    }
    if (state.castle === "done") return say("Bzzt... \"Bea's Big Builds! Ooh, hello, Your Majesty! How's the castle?\"", 5);
    if (state.castle !== "none") return say("Bzzt... \"Bea here! The whole crew is on the castle job!\"", 4);
    if (state.lodge === "done") return say("Bzzt... \"Hello again from Bea's Big Builds! Enjoy your Sky Lodge, and have a splash in the pool for me!\"", 5);
    if (state.lodge !== "none") return say("Bzzt... \"Bea here! We're on the Sky Lodge job. See you at the big tree!\"", 4);
    return say(state.bea === "done" ? "Bzzt... \"Hello again from Bea's Big Builds! Enjoy your Grand Treehouse!\"" : "Bzzt... \"Bea here! We're on our way!\"", 4);
  }
  state.radio = "called";
  state.bea = "coming";
  sound(function () { playNoise(0, 0.6, 3000, 1500, 0.1); playTone(0.7, 0.3, 880, 880, 0.08); });
  showCard("Bzzzt... crackle... \"Hello? This is Builder Bea, of Bea's Big Builds! What can I do for you?\"\n\nYou tell her about your treehouse.\n\n\"A treehouse on a dinosaur island? How exciting! My crew and I will make it tidier, and WAY bigger. We'll fly over tomorrow morning. Bring us 20 wood, 8 vines and 6 stones, and we'll do the rest!\"", save);
  checkGoals();
}

let beaModels = null;
function beaSpot() {
  return { x: HOME.x + HELIPAD.x + 5, z: HOME.z + HELIPAD.z - 4 };
}
function showBea() {
  if (beaModels) return;
  const heli = makeHelicopter();
  heli.position.set(HOME.x + HELIPAD.x, homeY, HOME.z + HELIPAD.z);
  heli.rotation.y = 0.8;
  scene.add(heli);
  const bea = makeBuilder(0xff8a1a, 0xd8442e);
  const spot = beaSpot();
  bea.position.set(spot.x, homeY, spot.z);
  bea.rotation.y = 2.4;
  scene.add(bea);
  const crew = [bea];
  for (const [x, z, hat] of [[6, 6, 0xffd23a], [-6, -6, 0xffd23a]]) {
    const helper = makeBuilder(hat, 0x4a8ad8);
    helper.position.set(HOME.x + x, homeY, HOME.z + z);
    helper.rotation.y = Math.atan2(x, z) + Math.PI;
    scene.add(helper);
    crew.push(helper);
  }
  beaModels = { heli: heli, crew: crew };
}
function hideBea() {
  if (!beaModels) return;
  scene.remove(beaModels.heli);
  for (const person of beaModels.crew) scene.remove(person);
  beaModels = null;
}

function talkToBea() {
  if (state.damage && state.repairAt) {
    return say("Bea: \"Nasty storm, wasn't it? Don't you worry, we'll have your " + BEA_BUILDS[state.damage] + " fixed in no time. And it won't cost you a thing!\"", 6);
  }
  if (state.castle === "building") {
    return say("Bea: \"Day " + (state.castleDays + 1) + " of " + CASTLE.days + "! The whole crew is hammering away. " + (CASTLE.days - state.castleDays > 1 ? "Two more mornings!" : "It'll be finished tomorrow morning!") + "\"", 6);
  }
  if (state.castle === "here") {
    const missing = Object.keys(CASTLE.needs).filter(function (type) { return state.bag[type] < CASTLE.needs[type]; });
    if (missing.length) {
      return say("Bea: \"For the Treetop Castle I need 40 wood, 40 stones, 15 vines, 6 scrap metal and 10 bananas. You have " + state.bag.wood + " wood, " + state.bag.stone + " stones, " + state.bag.vine + " vines, " + state.bag.scrap + " scrap and " + state.bag.banana + " bananas.\"", 9);
    }
    for (const type in CASTLE.needs) state.bag[type] -= CASTLE.needs[type];
    state.castle = "building";
    state.castleDays = 0;
    rebuildHome();
    sound(function () { for (let n = 0; n < 6; n++) playNoise(n * 0.25, 0.15, 900, 300, 0.2); });
    say("Bea: \"YES! Everybody, this is the big one! Trees first, then the platform, then walls, turrets and the tower! Two days, crew! GO GO GO!\"", 8);
    save();
    return;
  }
  if (state.lodge === "building") {
    const left = LODGE.days - state.lodgeDays;
    return say("Bea: \"Day " + (state.lodgeDays + 1) + " of " + LODGE.days + "! It's a big job, but it's coming along nicely. " + (left > 1 ? left + " more mornings" : "It'll be finished tomorrow morning") + ". Go and have an adventure!\"", 6);
  }
  if (state.lodge === "here") {
    const missing = Object.keys(LODGE.needs).filter(function (type) { return state.bag[type] < LODGE.needs[type]; });
    if (missing.length) {
      return say("Bea: \"For the Sky Lodge I need 30 wood, 12 vines, 10 stones and 2 old ropes. You have " + state.bag.wood + " wood, " + state.bag.vine + " vines, " + state.bag.stone + " stones and " + state.bag.rope + " ropes.\"", 8);
    }
    for (const type in LODGE.needs) state.bag[type] -= LODGE.needs[type];
    state.lodge = "building";
    state.lodgeDays = 0;
    rebuildHome();
    sound(function () { playNoise(0, 0.15, 900, 300, 0.2); playNoise(0.3, 0.15, 900, 300, 0.2); playNoise(0.6, 0.15, 900, 300, 0.2); });
    say("Bea: \"Wonderful! Right, crew: this is the big one! Scaffolding up on the giant tree! It'll take three days, so come back and see how we're doing.\"", 8);
    save();
    return;
  }
  if (state.bea === "building") return say("Bea: \"We're hard at work! It'll all be ready by tomorrow morning. Go and have an adventure!\"", 5);
  const missing = Object.keys(BEA_NEEDS).filter(function (type) { return state.bag[type] < BEA_NEEDS[type]; });
  if (missing.length) {
    return say("Bea: \"Hello there! To build your Grand Treehouse I need 20 wood, 8 vines and 6 stones. You have " + state.bag.wood + " wood, " + state.bag.vine + " vines and " + state.bag.stone + " stones.\"", 7);
  }
  for (const type in BEA_NEEDS) state.bag[type] -= BEA_NEEDS[type];
  state.bea = "building";
  rebuildHome();
  sound(function () { playNoise(0, 0.15, 900, 300, 0.2); playNoise(0.3, 0.15, 900, 300, 0.2); playNoise(0.6, 0.15, 900, 300, 0.2); });
  say("Bea: \"Perfect! Right, crew: scaffolding up! We'll work all through the night. It'll be ready in the morning!\"", 7);
  checkGoals();
  save();
}

// The spiral stairs between your deck and the Grand Treehouse
function useStairs(goingUp) {
  const st = GRAND.stairs;
  const toMiddle = Math.atan2(-st.z, -st.x);
  me.x = HOME.x + st.x + Math.cos(toMiddle) * 1.1;
  me.z = HOME.z + st.z + Math.sin(toMiddle) * 1.1;
  me.grand = goingUp;
  me.yaw = Math.atan2(-Math.cos(toMiddle), -Math.sin(toMiddle));
  sound(function () { for (let n = 0; n < 4; n++) playNoise(n * 0.12, 0.06, 500, 300, 0.06); });
  if (goingUp && !state.wentUp) {
    state.wentUp = true;
    say("Welcome to your Grand Treehouse! Sleep in the big bed, cook in the kitchen, use the big workbench, and keep your things in the chest.", 8);
    checkGoals();
  }
}

// What E does up in the Grand Treehouse
function grandActions(offer, tod) {
  const raw = offer;
  if (me.tower) return castleTopActions(raw);
  if (state.castle === "done") castleActions(raw, tod);
  if (state.damage === "grand") offer = brokenWrap(raw, "Grand Treehouse");
  const spot = function (name, push) {
    const s = GRAND_SPOTS[name];
    const far = Math.hypot(s.x, s.z);
    return { x: HOME.x + s.x * (far - (push || 1.4)) / far, z: HOME.z + s.z * (far - (push || 1.4)) / far };
  };
  const st = GRAND.stairs;
  offer(gap(me, { x: HOME.x + st.x, z: HOME.z + st.z }), 1.6, "Go down the stairs", function () { useStairs(false); });
  offer(gap(me, spot("bed", 1.8)), 1.6, tod > DUSK ? "Sleep in your big bed" : "Your big comfy bed (come back when it is getting dark)", function () {
    if (timeOfDay() > DUSK) sleep();
    else say("You are not sleepy yet. Come back when the sun is going down.", 3);
  });
  offer(gap(me, spot("kitchen")), 1.6, "Cook in your kitchen (fish, eggs, and berry pies)", function () {
    const pies = Math.floor(state.bag.berry / 4);
    if (!pies && !state.bag.fish && !state.bag.egg) return say("You have nothing to cook. Fish, eggs, or 4 berries for a pie.", 3);
    if (pies) {
      state.bag.berry -= pies * 4;
      give("meal", pies);
      state.cooked += pies;
    }
    if (state.bag.fish || state.bag.egg) cook();
    else {
      soundMake();
      say("Mmm! You bake " + pies + " berry pie" + (pies > 1 ? "s" : "") + ".", 3);
    }
  });
  offer(gap(me, spot("bench")), 1.6, "Use your big workbench", openMake);
  offer(gap(me, spot("chest")), 1.5, Object.keys(state.bag).some(function (t) { return state.bag[t]; }) ? "Put everything in your chest" : "Take everything out of your chest", function () {
    let count = 0;
    if (Object.keys(state.bag).some(function (t) { return state.bag[t]; })) {
      for (const type in state.bag) {
        if (!state.bag[type]) continue;
        state.chest[type] = (state.chest[type] || 0) + state.bag[type];
        count += state.bag[type];
        state.bag[type] = 0;
      }
      say("You pack " + count + " things neatly into your chest. Lovely and tidy!", 3);
    } else {
      for (const type in state.chest) {
        state.bag[type] = (state.bag[type] || 0) + state.chest[type];
        count += state.chest[type];
      }
      state.chest = {};
      say(count ? "You take " + count + " things out of your chest." : "Your chest is empty.", 3);
    }
    soundPick();
    save();
  });
  offer(gap(me, spot("sofa", 1.6)), 1.4, "Sit on the sofa by the fire", function () {
    state.health = Math.min(100, state.health + 20);
    sound(function () { playNoise(0, 1, 400, 200, 0.05); });
    say("You sink into the soft sofa and warm your toes by the crackling fire. Ahhh. (+20 health)", 4);
  });
  if (state.lodge === "done") lodgeActions(raw, tod);
  offer(gap(me, spot("shelf", 1.3)), 1.4, "Read a book", function () {
    const books = ["\"Dinosaurs of the World\": Did you know a Brachiosaurus could reach the top of a four-storey building?", "\"How to Build a Treehouse\": Rule number one: always check for T. rexes first.", "\"The Lost Temple\": ...and deep in the jungle, the golden idol waited...", "\"Pirates of the Southern Seas\": The ship's wheel spun as the storm hit..."];
    say(books[Math.floor(Math.random() * books.length)], 6);
  });
}

// ----- Monkeys -----
// Six monkeys live in Monkey Woods. Give one 3 bananas and it becomes your friend: it follows
// you everywhere, sits on your treehouse when you're up there, warns you about hunters, and
// brings you fruit every morning.
const monkeys = [];
function makeMonkeys() {
  const furs = [0x7a4a2a, 0x9a6a3a, 0x5a3a22, 0xa8783a, 0x6a4a3a, 0x8a5a32];
  MONKEY_NAMES.forEach(function (name, id) {
    const model = makeMonkey(furs[id]);
    scene.add(model);
    const a = id * 1.05;
    const x = MONKEY_WOOD.x + Math.cos(a) * 8, z = MONKEY_WOOD.z + Math.sin(a) * 8;
    monkeys.push({ id: id, name: name, model: model, x: x, z: z, y: groundAt(x, z), tx: x, tz: z, wait: 0, climb: 0, up: false, tree: null, flip: 0, t: id, face: 0 });
  });
}
function monkeyFriend(m) {
  return (state.monkeys[m.id] || 0) >= MONKEY_TRUST;
}
function feedMonkey(m) {
  if (monkeyFriend(m)) {
    m.flip = 1;
    sound(function () { playTone(0, 0.12, 900, 1400, 0.06); playTone(0.15, 0.12, 1100, 1600, 0.06); });
    return say(m.name + " does a big backflip! " + ["Ooh ooh aah aah!", "It looks very pleased with itself.", "Then it gives you a hug."][Math.floor(Math.random() * 3)], 3);
  }
  if (!state.bag.banana) return say(m.name + " looks at your empty hands and chatters. It wants a banana! (Banana plants grow in Monkey Woods.)", 4);
  state.bag.banana--;
  state.monkeys[m.id] = (state.monkeys[m.id] || 0) + 1;
  m.flip = 1;
  sound(function () { playTone(0, 0.1, 800, 1200, 0.06); playTone(0.12, 0.1, 1000, 1500, 0.06); });
  if (monkeyFriend(m)) say(m.name + " jumps into your arms and hugs you! " + m.name + " is your friend now, and will follow you everywhere. Monkey friends bring you fruit every morning and screech when a hunter is coming.", 9);
  else say(m.name + " grabs the banana, peels it and gobbles it up. It likes you a bit more! (" + state.monkeys[m.id] + " of " + MONKEY_TRUST + ")", 4);
  save();
}
let monkeyWarnAt = 0;
function updateMonkeys(dt) {
  const friends = monkeys.filter(function (m) { return monkeyFriend(m) && !monkeyStays(m); });       // (the ones following you)
  monkeys.forEach(function (m) {
    m.t += dt;
    const friend = monkeyFriend(m);
    let goal = null, speed = 3;
    m.up = false;
    if (friend && monkeyStays(m)) {
      // Told to stay: it sits and waits, looking about
      goal = state.monkeyStay[m.id];
      speed = 3;
      m.climb = 0;
    } else if (friend && me.up && !me.zip && !me.train) {
      // Up in the treehouse with you: sit on the railing round your deck, or close by you
      const slot = friends.indexOf(m);
      const a = 0.9 + slot * 0.45;
      const away = me.grand && (inCastle() || onLodge() || me.tower);
      if (away || me.high) {
        m.x = me.x + Math.cos(a + me.yaw) * 1.6;
        m.z = me.z + Math.sin(a + me.yaw) * 1.6;
      } else {
        const r = me.grand ? GRAND.r - 0.2 : DECK_R - 0.15;
        m.x = HOME.x + Math.cos(a) * r;
        m.z = HOME.z + Math.sin(a) * r;
      }
      m.y = homeY + DECK + (me.high ? LOOK_UP : me.grand ? GRAND.up : 0) + (me.tower ? CASTLE.tower : 0) + (away || me.high ? 0 : 1.05);
      m.up = true;
      m.face = Math.atan2(me.x - m.x, me.z - m.z);
      m.climb = 0;
    } else if (friend) {
      // Follow you around on the ground
      const slot = friends.indexOf(m);
      const a = me.yaw + (slot - (friends.length - 1) / 2) * 0.7;
      goal = { x: me.x + Math.sin(a) * 2.6, z: me.z + Math.cos(a) * 2.6 };
      speed = Math.min(14, 2 + gap(m, goal) * 1.5);
      if (gap(m, me) > 50) { m.x = goal.x; m.z = goal.z; }       // (catch up if you go a long way, like in the jeep)
      m.climb = 0;
    } else if (state.bag.banana > 0 && !me.up && gap(m, me) < 14) {
      // A wild monkey can smell your bananas! It comes closer, but not too close
      const far = gap(m, me);
      goal = far > 2 ? { x: me.x + (m.x - me.x) / far * 2, z: me.z + (m.z - me.z) / far * 2 } : null;
      m.climb = Math.max(0, m.climb - dt * 4);
    } else {
      // Wild: wander round Monkey Woods, and sometimes climb up a tree for a rest
      m.wait -= dt;
      if (m.wait <= 0) {
        m.wait = 3 + Math.random() * 6;
        m.tree = null;
        if (Math.random() < 0.35) {
          const trees = treesNear(m.x, m.z).filter(function (t) { return gap(t, MONKEY_WOOD) < MONKEY_WOOD.r; });
          if (trees.length) m.tree = trees[Math.floor(Math.random() * trees.length)];
        }
        const a = Math.random() * Math.PI * 2, far = Math.random() * MONKEY_WOOD.r * 0.8;
        m.tx = m.tree ? m.tree.x + m.tree.r + 0.25 : MONKEY_WOOD.x + Math.cos(a) * far;
        m.tz = m.tree ? m.tree.z : MONKEY_WOOD.z + Math.sin(a) * far;
      }
      goal = { x: m.tx, z: m.tz };
      const atTree = m.tree && gap(m, goal) < 0.4;
      m.climb = atTree ? Math.min(m.tree.high * 0.75, m.climb + dt * 3) : Math.max(0, m.climb - dt * 4);
      if (m.climb > 0.1 && !atTree) goal = { x: m.x, z: m.z };          // (climb down before walking off)
    }
    // Move (with a bouncy, hoppy walk)
    let moving = false;
    if (!m.up) {
      if (goal) {
        const far = gap(m, goal);
        if (far > 0.3) {
          const step = Math.min(far, speed * dt);
          m.x += (goal.x - m.x) / far * step;
          m.z += (goal.z - m.z) / far * step;
          m.face = Math.atan2(goal.x - m.x, goal.z - m.z);
          moving = true;
        }
      }
      if (!moving && (friend || state.bag.banana) && m.climb < 0.1) m.face = Math.atan2(me.x - m.x, me.z - m.z);
      m.y = Math.max(groundAt(m.x, m.z), -0.4) + m.climb;
    }
    // Pose the model
    const parts = m.model.userData;
    m.model.position.set(m.x, m.y + (moving ? Math.abs(Math.sin(m.t * 9)) * 0.18 : 0), m.z);
    m.model.rotation.y = m.face;
    const swing = moving ? Math.sin(m.t * 9) * 0.9 : m.climb > 0.1 ? -2.6 : Math.sin(m.t * 1.5) * 0.15;
    parts.arms[0].rotation.x = swing;
    parts.arms[1].rotation.x = m.climb > 0.1 ? -2.6 : -swing;
    parts.legs[0].rotation.x = moving ? -swing * 0.6 : m.up ? -1.4 : 0;
    parts.legs[1].rotation.x = moving ? swing * 0.6 : m.up ? -1.4 : 0;
    parts.tail.rotation.z = Math.sin(m.t * 2) * 0.3;
    parts.head.rotation.y = Math.sin(m.t * 0.7) * 0.4;
    if (m.flip > 0) {
      m.flip = Math.max(0, m.flip - dt * 1.4);
      parts.body.rotation.x = -(1 - m.flip) * Math.PI * 2;
      parts.body.position.y = 0.55 + Math.sin((1 - m.flip) * Math.PI) * 0.9;
    } else {
      parts.body.rotation.x = 0;
      parts.body.position.y = 0.55;
    }
  });
  // Monkey friends screech when a hunter is chasing you
  if (friends.length && !me.up && wall > monkeyWarnAt) {
    const danger = dinos.find(function (d) { return !d.isPet && d.herd && d.herd.act === "hunter" && d.mood === "chase" && gap(d, me) < 40; });
    if (danger) {
      monkeyWarnAt = wall + 25;
      sound(function () { for (let n = 0; n < 4; n++) playTone(n * 0.12, 0.1, 1400, 2000, 0.07); });
      say("Your monkeys screech and point: " + (danger.kind === "rex" ? "the T. rex" : "a " + SPECIES[danger.kind].name) + " is coming! Run!", 4);
    }
  }
}

// What E does in the Treetop Castle
function castleActions(offer, tod) {
  if (state.damage === "castle") offer = brokenWrap(offer, "Treetop Castle");
  const at = function (name, far) { const sp = CASTLE_SPOTS[name]; const s = castleSpot(sp[0], far === undefined ? sp[1] : far); return { x: HOME.x + s.x, z: HOME.z + s.z }; };
  offer(gap(me, at("throne", 3.2)), 1.4, "Sit on your throne", function () {
    sound(function () { [523, 659, 784, 1047].forEach(function (f, n) { playTone(n * 0.15, n === 3 ? 0.6 : 0.15, f, f, 0.08); }); });
    say("You sit on your golden throne. Ta-daaa! All hail the ruler of Treetop Island!", 5);
  });
  offer(gap(me, at("table")) - 1.2, 1.3, state.feastDay === state.day ? "The banquet table (you already had a feast today)" : "Have a royal feast", function () {
    if (state.feastDay === state.day) return say("You're still full from your feast! Come back tomorrow.", 3);
    state.feastDay = state.day;
    state.food = 100;
    state.health = Math.min(100, state.health + 30);
    soundEat();
    say("A royal feast! Roast fish, berry pies, banana splits and fizzy coconut juice. You eat until you're completely full! (Food full, +30 health)", 6);
  });
  offer(gap(me, at("bed", 2.3)), 1.5, tod > DUSK ? "Sleep in the royal four-poster bed" : "The royal four-poster bed (come back when it is getting dark)", function () {
    if (timeOfDay() > DUSK) sleep();
    else say("You bounce on the enormous bed. Boing! Come back when it is getting dark to sleep here.", 4);
  });
  offer(gap(me, at("fire", 3.6)), 1.4, "Warm your hands by the fire", function () {
    state.health = Math.min(100, state.health + 20);
    say("The huge fire crackles and roars. Toasty! (+20 health)", 4);
  });
  offer(gap(me, at("stairs")), 1.6, "Climb the stairs to the top of the tower", function () {
    const top = castleSpot(CASTLE_SPOTS.stairs[0], 2.2);
    me.tower = true;
    me.x = HOME.x + top.x;
    me.z = HOME.z + top.z;
    sound(function () { for (let n = 0; n < 8; n++) playNoise(n * 0.1, 0.05, 500, 300, 0.06); });
    say("Puff, puff... 200 steps later, you're at the top of the tallest tower on the island! You can see EVERYTHING.", 6);
  });
  offer(gap(me, at("fountain")) - 1.7, 1.2, "Throw a stone in the fountain and make a wish", function () {
    if (!state.bag.stone) return say("You need a stone to throw in the fountain.", 3);
    state.bag.stone--;
    const wishes = [["berry", 4, "You wish for something tasty... and find 4 berries on the fountain's edge!"], ["banana", 3, "You wish for a snack... and 3 bananas fall out of nowhere! (A monkey, maybe?)"], ["feather", 2, "You wish to fly... and 2 feathers float down from the sky."], ["meal", 1, "You wish for dinner... and smell a hot meal waiting for you!"]];
    const wish = wishes[Math.floor(Math.random() * wishes.length)];
    give(wish[0], wish[1]);
    sound(function () { playNoise(0, 0.3, 2500, 800, 0.1); playTone(0.3, 0.4, 1320, 1760, 0.05); });
    say("Plop! " + wish[2], 5);
  });
}
function castleTopActions(offer) {
  if (state.damage === "castle") offer = brokenWrap(offer, "Treetop Castle");
  const hatch = castleSpot(CASTLE_SPOTS.stairs[0], 2.2), scope = castleSpot(Math.PI * 0.75, 2.4);
  offer(gap(me, { x: HOME.x + hatch.x, z: HOME.z + hatch.z }), 1.3, "Go back down the stairs", function () {
    const st = castleSpot(CASTLE_SPOTS.stairs[0], CASTLE_SPOTS.stairs[1] - 1);
    me.tower = false;
    zoom = false;
    me.x = HOME.x + st.x;
    me.z = HOME.z + st.z;
  });
  offer(gap(me, { x: HOME.x + scope.x, z: HOME.z + scope.z }), 1.3, zoom ? "Stop looking through the telescope" : "Look through the telescope", function () {
    zoom = !zoom;
    if (zoom) say("You can see right across the island! Move the mouse to look around.", 4);
  });
}

// What E does on the Sky Lodge
function lodgeActions(offer, tod) {
  if (state.damage === "lodge") offer = brokenWrap(offer, "Sky Lodge");
  const at = function (name, far) { const sp = LODGE_SPOTS[name]; const s = lodgeSpot(sp[0], far === undefined ? sp[1] : far); return { x: HOME.x + s.x, z: HOME.z + s.z }; };
  offer(gap(me, at("pool")) - 1.9, 1.3, "Go for a swim in the pool", function () {
    state.health = 100;
    me.stamina = 1;
    sound(function () { playNoise(0, 0.6, 2500, 400, 0.15); playNoise(0.7, 0.4, 1500, 300, 0.08); });
    say("SPLASH! You dive into the cool pool and swim a few lengths. You feel brilliant! (Health full)", 5);
  });
  offer(gap(me, at("bar", 4.0)), 1.6, "Make a smoothie at the bar (2 berries)", function () {
    if (state.bag.berry < 2) return say("You need 2 berries to make a smoothie.", 3);
    state.bag.berry -= 2;
    state.food = Math.min(100, state.food + 35);
    sound(function () { playNoise(0, 0.8, 3000, 2000, 0.06); });
    say("Whizzz! You blend up a berry smoothie and drink it all. Delicious! (+35 food)", 4);
  });
  offer(gap(me, at("hammocks", 3.9)), 1.6, tod > DUSK ? "Sleep in a hammock under the stars" : "A hammock (come back when it is getting dark)", function () {
    if (timeOfDay() > DUSK) sleep();
    else say("You swing gently in the hammock for a bit. Come back when it is getting dark to sleep here.", 4);
  });
  const stations = ZIP_STATIONS.filter(function (st) { return state.zips[st.id]; }).length;
  offer(gap(me, at("zip", LODGE.r - 0.6)), 1.5, stations ? "Ride a zip line! (" + (stations + 1) + " places to go)" : "Ride the zip line down to the forest!", chooseZip);
}

// The zip lines: from the Sky Lodge down to the forest, and to (and from) any zip line stations you build.
// "land" says where you end up: on the ground, or back on the Sky Lodge's deck.
function startZip() {
  if (cycloneStops("ride the zip line")) return;
  const top = zipTop();
  const landY = groundAt(HOME.x + ZIP_LAND.x, HOME.z + ZIP_LAND.z);
  zipFromTo({ x: HOME.x + top.x, y: homeY + top.y, z: HOME.z + top.z }, { x: HOME.x + ZIP_LAND.x, y: landY + 3, z: HOME.z + ZIP_LAND.z }, "ground", null);
  say("WHEEEEEEEE!", 3);
}
function zipFromTo(a, b, land, after) {
  const long = Math.hypot(b.x - a.x, b.z - a.z);
  const uphill = b.y > a.y;
  me.zip = { t: 0, x0: a.x, z0: a.z, y0: a.y, x1: b.x, z1: b.z, y1: b.y, long: Math.max(uphill ? 4 : 3.2, long / (uphill ? 11 : 16)), land: land, after: after };
  me.yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z));
  me.pitch = uphill ? 0.1 : -0.25;
  zoom = false;
  const secs = me.zip.long;
  if (uphill) sound(function () { playTone(0, secs, 90, 110, 0.04); playNoise(0, secs, 900, 700, 0.03); });       // the motor hums
  else sound(function () { playTone(0, secs, 500, 1400, 0.06); playNoise(0, secs, 4000, 2000, 0.04); });
}
function updateZip(dt) {
  const z = me.zip;
  z.t = Math.min(1, z.t + dt / (z.long || 3.2));
  const ease = z.t * z.t * (3 - 2 * z.t);
  me.x = z.x0 + (z.x1 - z.x0) * ease;
  me.z = z.z0 + (z.z1 - z.z0) * ease;
  me.y = z.y0 + (z.y1 - z.y0) * ease - 0.7;          // (you hang just below the cable)
  if (z.t >= 1) {
    me.zip = null;
    me.tower = false;
    me.high = false;
    if (z.land === "lodge") {
      // Back on the Sky Lodge's deck
      const s = lodgeSpot(LODGE_SPOTS.zip[0], LODGE.r - 1.6);
      me.up = true;
      me.grand = true;
      me.x = HOME.x + s.x;
      me.z = HOME.z + s.z;
    } else {
      me.up = false;
      me.grand = false;
    }
    sound(function () { playNoise(0, 0.2, 600, 200, 0.12); });
    if (z.after) z.after();
    else say("You land on the soft forest floor. What a ride!", 3);
  }
}


// ===== The monorail =====
// Fix it at the control panel in any of its stations, and you can ride it across the north of
// the island, high above the trees. Call it to your station, hop on, and pick where to go.
let monoMove = null;          // the train going somewhere on its own (when you call it)
let monoDrawn = null;         // how the monorail was last drawn ("broken" or "fixed")
function monoWorld(st, ax, az) {
  return { x: st.x + Math.cos(st.turn) * ax - Math.sin(st.turn) * az, z: st.z + Math.sin(st.turn) * ax + Math.cos(st.turn) * az };
}
function drawMonoState() {
  if (monoDrawn !== state.mono) {
    drawMonorail(state.mono === "fixed");
    monoDrawn = state.mono;
  }
  if (state.mono === "fixed" && !me.train && !monoMove) parkMonoCar(state.monoAt);
}
function parkMonoCar(i) {
  const path = monoPath(i, i === 0 ? 1 : i - 1);
  const p = path[0], q = path[1];
  placeMonoCar(p.x, p.y, p.z, q.x - p.x, q.z - p.z);
}
function monoCostWords() {
  return MONO_FIX.wire + " electrical wire, " + MONO_FIX.scrap + " scrap metal, " + MONO_FIX.stone + " stones, " + MONO_FIX.wood + " wood and " + MONO_FIX.rope + " ropes";
}
function fixMonorail() {
  if (!canPay(MONO_FIX)) {
    return say("To fix the monorail you need " + monoCostWords() + ". You have " + state.bag.wire + " wire, " + state.bag.scrap + " scrap, " + state.bag.stone + " stones, " + state.bag.wood + " wood and " + state.bag.rope + " ropes. (Wire is in the coils lying round the stations.)", 9);
  }
  for (const type in MONO_FIX) state.bag[type] -= MONO_FIX[type];
  state.mono = "fixed";
  state.monoAt = 1;
  drawMonoState();
  sound(function () { playNoise(0, 0.3, 900, 300, 0.3); playNoise(0.4, 0.3, 900, 300, 0.3); playTone(0.9, 1.2, 80, 300, 0.08); playJingle(); });
  showCard("You splice the wires, bolt the track back together, stand the fallen pillar back up, and with a rope and a LOT of pushing, haul the old car back on to the rail...\n\nThen you flip the big switch on the control panel. Lights flicker on all along the line. The screen turns green. With a hum and a \"ding ding!\", the MONORAIL is working again!\n\nThe car is waiting at the Middle Station. Hop on to ride it, or call it from the West or East Station.", save);
}
// Call the train to your station: it glides along the track to you
function callMonorail(to) {
  if (monoMove || me.train) return;
  monoMove = { path: monoPath(state.monoAt, to), time: 0, to: to };
  monoMove.long = pathLength(monoMove.path);
  monoMove.dur = monoMove.long / 12 + 2;
  sound(function () { playTone(0, 0.2, 880, 880, 0.08); playTone(0.25, 0.3, 660, 660, 0.08); });
  say("You press the call button. Far away, the monorail hums into life... it's on its way!", 5);
}
function pathLength(path) {
  let long = 0;
  for (let n = 1; n < path.length; n++) long += Math.hypot(path[n].x - path[n - 1].x, path[n].y - path[n - 1].y, path[n].z - path[n - 1].z);
  return long;
}
// Where along a path you are, after going a distance "d": gives back the spot and which way it goes
function alongPath(path, d) {
  for (let n = 1; n < path.length; n++) {
    const a = path[n - 1], b = path[n];
    const seg = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    if (d <= seg || n === path.length - 1) {
      const k = clamp(d / seg, 0, 1);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, dx: b.x - a.x, dz: b.z - a.z };
    }
    d -= seg;
  }
  return path[path.length - 1];
}
function updateMonoMove(dt) {
  if (!monoMove) return;
  const m = monoMove;
  m.time += dt;
  const k = clamp(m.time / m.dur, 0, 1);
  const p = alongPath(m.path, m.long * k * k * (3 - 2 * k));
  placeMonoCar(p.x, p.y, p.z, p.dx, p.dz);
  if (k >= 1) {
    state.monoAt = m.to;
    monoMove = null;
    sound(function () { playTone(0, 0.2, 880, 880, 0.08); playTone(0.25, 0.3, 660, 660, 0.08); });
    if (gap(me, MONORAIL[m.to]) < 25) say("Ding ding! The monorail has arrived. Hop on!", 4);
    save();
  }
}
// Riding it! You sit at the front and watch the island go by below
function chooseTrain(from) {
  const list = MONORAIL.map(function (st, n) { return { id: n, name: st.name.split(": ")[1], words: Math.round(pathLength(monoPath(from, n))) + " metres along the track" }; }).filter(function (one) { return one.id !== from; });
  openChoice("Where do you want to go on the monorail?", list, function (id) { rideMonorail(from, Number(id)); });
}
function rideMonorail(from, to) {
  const path = monoPath(from, to);
  me.train = { path: path, time: 0, long: pathLength(path), from: from, to: to };
  me.train.dur = me.train.long / 12 + 2.5;
  me.up = true;                        // (nothing can bite you up on the monorail)
  me.grand = false;
  me.high = false;
  me.tower = false;
  zoom = false;
  if (monoCar) monoCar.visible = false;
  const secs = me.train.dur;
  sound(function () { playTone(0, 0.2, 880, 880, 0.08); playTone(0.25, 0.3, 660, 660, 0.08); playTone(0.5, secs - 0.5, 110, 130, 0.035); playNoise(0.5, secs - 0.5, 600, 500, 0.03); });
  say("Ding ding! Hold on tight... next stop, " + MONORAIL[to].name.split(": ")[1] + "!", 4);
}
function updateTrain(dt) {
  const t = me.train;
  t.time += dt;
  const k = clamp(t.time / t.dur, 0, 1);
  const p = alongPath(t.path, t.long * k * k * (3 - 2 * k));
  // You sit near the front of the car, looking out of the window
  const len = Math.hypot(p.dx, p.dz) || 1;
  me.x = p.x + p.dx / len * 3.2;
  me.z = p.z + p.dz / len * 3.2;
  me.y = p.y + 2.3;
  const want = Math.atan2(-p.dx, -p.dz);
  let turn = want - me.yaw;
  while (turn > Math.PI) turn -= Math.PI * 2;
  while (turn < -Math.PI) turn += Math.PI * 2;
  me.yaw += turn * Math.min(1, dt * 3);
  placeMonoCar(p.x, p.y, p.z, p.dx, p.dz);
  if (k >= 1) {
    state.monoAt = t.to;
    me.train = null;
    me.up = false;
    if (monoCar) monoCar.visible = true;
    // Off the train and down the steps, on to the station platform
    const st = MONORAIL[t.to];
    const off = monoWorld(st, -3, -4.6);
    me.x = off.x;
    me.z = off.z;
    sound(function () { playTone(0, 0.2, 880, 880, 0.08); playTone(0.25, 0.3, 660, 660, 0.08); });
    say("Ding ding! " + st.name.split(": ")[1] + ". You hop off the monorail.", 4);
    save();
  }
}


// ===== Lost Park =====
// The mosasaur swims round and round its lagoon. Feed it a fish at the feeding platform and it
// LEAPS right out of the water to snap it off the hook... and soaks everyone in the front rows!
const mosa = { turn: 0, jump: null };
function feedMosasaur() {
  if (mosa.jump) return say("The mosasaur is already coming for its fish!", 2);
  if (!state.bag.fish) return say("You need a fish to feed the mosasaur. Spear one in Mirror Lake!", 4);
  state.bag.fish--;
  stadium.fish.visible = true;
  mosa.jump = { t: 0, x0: mosasaur.group.position.x, z0: mosasaur.group.position.z };
  sound(function () { playTone(0, 0.25, 520, 520, 0.08); playTone(0.3, 0.25, 660, 660, 0.08); playTone(0.6, 0.5, 880, 880, 0.08); });
  say("You hang the fish on the crane's hook. The water goes very still... then a HUGE shadow rises up from the deep...", 5);
}
// Which way round the stadium's oval a spot is (the opposite of stadiumSpot)
function stadiumTurn(x, z) {
  const dx = x - STADIUM.x, dz = z - STADIUM.z, a = PARK_ARM.a;
  const u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a);
  return Math.atan2(v / STADIUM.rz, u / STADIUM.rx);
}
// Fly low over the lagoon with your Jet wings, and the mosasaur comes for YOU
function mosasaurAttack(dt, m) {
  const a = mosa.attack;
  a.t += dt;
  let x, y, z, yaw, pitch = 0;
  if (a.t < 1.4) {
    // It rushes along under the water to get right beneath you
    if ((me.fly || me.swimming) && stadiumE(me.x, me.z) < 0.9) { a.tx = me.x; a.tz = me.z; }
    const k = a.t / 1.4;
    x = a.x0 + (a.tx - a.x0) * k;
    z = a.z0 + (a.tz - a.z0) * k;
    y = -3 - Math.sin(k * Math.PI) * 1.5;
    yaw = Math.atan2(a.tx - a.x0, a.tz - a.z0);
    a.yaw = yaw;
    a.peak = me.swimming ? 4 : clamp((me.fly ? me.flyH : 0) + 1, 5, 14);
    m.jaw.rotation.x = 0;
  } else {
    // ...and LEAPS straight up at you with its jaws wide open
    const k = Math.min(1, (a.t - 1.4) / 1.8);
    x = a.tx + Math.sin(a.yaw) * k * 3;
    z = a.tz + Math.cos(a.yaw) * k * 3;
    y = -5 + Math.sin(k * Math.PI) * (a.peak + 2);
    yaw = a.yaw;
    pitch = -Math.cos(k * Math.PI) * 1.25;
    m.jaw.rotation.x = k < 0.44 ? 0.8 : k < 0.52 ? 0.8 - (k - 0.44) * 10 : 0;
    if (!a.left && y > 0.5) { a.left = true; splash(x, z, 30); sound(function () { playNoise(0, 1.2, 2500, 200, 0.5); }); }
    if (!a.bit && k >= 0.5) {
      a.bit = true;
      sound(function () { playNoise(0, 0.2, 1800, 300, 0.5); playTone(0, 0.2, 200, 80, 0.12); });
      const headY = y + 6;
      const caught = (me.swimming && Math.hypot(me.x - x, me.z - z) < 8) || (me.fly && Math.hypot(me.x - x, me.z - z) < 7 && Math.abs(me.flyH + 1 - headY) < 5);
      if (caught) {
        // Knocked out of the sky! You splash down at the edge of the lagoon.
        const turn = stadiumTurn(me.x, me.z);
        splash(me.x, me.z, 40);
        const edge = stadiumSpot(turn, 1.07);
        const wasSwimming = me.swimming;
        me.fly = false;
        me.jets = false;
        me.swimming = false;
        me.x = edge.x;
        me.z = edge.z;
        state.jetFuel = 0;
        lastHurt = -9;
        hurt(22, null, "");
        shake = 1;
        if (wasSwimming) say("WHOOSH! The mosasaur shoots up underneath you and flips you right out of its lagoon! You land in a soggy heap on the walkway. This is ITS pool!", 8);
        else say("CHOMP!!! The mosasaur bursts out of the water and snaps at your feet! It knocks you right out of the sky... you land with a SPLASH at the edge of the lagoon, dripping wet. (Your Jet wings are full of water: they need to refuel.) Now you know why the label said DON'T!", 9);
      } else {
        say("CHOMP! The mosasaur's giant jaws snap shut just below you! Phew... that was close. Fly HIGHER!", 5);
      }
    }
    if (!a.splashed && k > 0.88) {
      a.splashed = true;
      splash(x, z, 60);
      sound(function () { playNoise(0, 2, 1800, 80, 0.8); });
    }
    if (k >= 1) {
      mosa.attack = null;
      mosa.coolUntil = state.time + 8;
      m.jaw.rotation.x = 0;
    }
  }
  return { x: x, y: y, z: z, yaw: yaw, pitch: pitch };
}
function updateMosasaur(dt) {
  const m = mosasaur;
  let x, y, z, yaw, pitch = 0;
  // Something tasty is flying low over the lagoon...
  if (!mosa.attack && !mosa.jump && ((me.fly && me.flyH < 14) || me.swimming) && stadiumE(me.x, me.z) < 0.92 && state.time > (mosa.coolUntil || 0)) {
    const at = mosasaur.group.position;
    mosa.attack = { t: 0, x0: at.x, z0: at.z, tx: me.x, tz: me.z };
    sound(function () { playTone(0, 1.2, 80, 60, 0.12); });
    say("Uh oh... a GIANT shadow is rising up out of the deep, right under you...", 3);
  }
  if (mosa.attack) {
    const p = mosasaurAttack(dt, m);
    m.group.position.set(p.x, p.y, p.z);
    m.group.rotation.set(p.pitch, p.yaw, 0, "YXZ");
    m.tail.rotation.y = Math.sin(wall * 4) * 0.4;
    if (!mosa.attack) mosa.turn = stadiumTurn(p.x, p.z);
    return;
  }
  if (!mosa.jump) {
    // Swimming round the lagoon, sometimes coming up so its back breaks the surface
    mosa.turn += dt * 0.13;
    const p = stadiumSpot(mosa.turn, 0.55), q = stadiumSpot(mosa.turn + 0.05, 0.55);
    x = p.x; z = p.z;
    y = -2.6 + Math.max(0, Math.sin(mosa.turn * 3)) * 1.4;
    yaw = Math.atan2(q.x - p.x, q.z - p.z);
  } else {
    const j = mosa.jump;
    j.t += dt;
    const under = stadiumSpot(STADIUM.feedTurn, 0.82);
    if (j.t < 2) {
      // swims fast to under the fish
      const k = j.t / 2;
      x = j.x0 + (under.x - j.x0) * k;
      z = j.z0 + (under.z - j.z0) * k;
      y = -2.6 - Math.sin(k * Math.PI) * 2;
      yaw = Math.atan2(under.x - j.x0, under.z - j.z0);
    } else {
      // LEAP!
      const k = Math.min(1, (j.t - 2) / 2.4);
      const out = stadiumSpot(STADIUM.feedTurn, 0.3);
      x = under.x + (out.x - under.x) * k;
      z = under.z + (out.z - under.z) * k;
      y = -4 + Math.sin(k * Math.PI) * 13;
      yaw = Math.atan2(out.x - under.x, out.z - under.z);
      pitch = -Math.cos(k * Math.PI) * 0.9;          // nose up on the way up, nose down on the way down
      m.jaw.rotation.x = k < 0.42 ? 0.6 : k < 0.5 ? 0.6 - (k - 0.42) * 7 : 0;
      if (k > 0.45 && stadium.fish.visible) {
        stadium.fish.visible = false;
        sound(function () { playNoise(0, 0.15, 1500, 300, 0.4); });
      }
      if (!j.left && y > 0.5) { j.left = true; splash(x, z, 30); sound(function () { playNoise(0, 1.2, 2500, 200, 0.5); }); }
      if (!j.splashed && k > 0.85) {
        j.splashed = true;
        splash(x, z, 60);
        shake = 0.5;
        sound(function () { playNoise(0, 2, 1800, 80, 0.8); playNoise(0.1, 1.5, 600, 60, 0.6); });
        const wet = stadiumE(me.x, me.z) < 1.45 && !me.up;
        say(wet ? "SPLAAASH!!! The mosasaur crashes back into the lagoon... and a giant wave soaks the front rows. You're DRIPPING wet! Hee hee." : "CHOMP! The mosasaur snatches the fish and crashes back into the water with a gigantic SPLASH!", 6);
      }
      if (k >= 1) {
        mosa.jump = null;
        mosa.turn = Math.atan2(0, 1);
        m.jaw.rotation.x = 0;
      }
    }
  }
  m.group.position.set(x, y, z);
  m.group.rotation.set(pitch, yaw, 0, "YXZ");
  m.tail.rotation.y = Math.sin(wall * 2.2) * 0.35;
  m.flippers.forEach(function (f, n) { f.rotation.z = Math.sin(wall * 1.6 + n) * 0.3 * (n % 2 ? 1 : -1); });
  if (!mosa.jump) m.jaw.rotation.x = Math.max(0, Math.sin(wall * 0.5)) * 0.15;
}
// White water flying up
const splashes = [];
const splashMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.35, 0), new THREE.MeshLambertMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.85 }), 120);
splashMesh.frustumCulled = false;
splashMesh.count = 0;
scene.add(splashMesh);
function splash(x, z, many) {
  for (let n = 0; n < many; n++) {
    const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 8;
    splashes.push({ x: x, y: 0.3, z: z, vx: Math.cos(a) * v, vy: 6 + Math.random() * 12, vz: Math.sin(a) * v, life: 1.6 });
  }
  if (splashes.length > 120) splashes.splice(0, splashes.length - 120);
}
function drawSplashes(dt) {
  let n = 0;
  for (let i = splashes.length - 1; i >= 0; i--) {
    const s = splashes[i];
    s.life -= dt;
    s.vy -= 14 * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    if (s.life <= 0 || s.y < -0.5) { splashes.splice(i, 1); continue; }
    helper.position.set(s.x, s.y, s.z);
    helper.rotation.set(0, 0, 0);
    helper.scale.setScalar(0.6 + s.life * 0.6);
    helper.updateMatrix();
    splashMesh.setMatrixAt(n++, helper.matrix);
  }
  helper.scale.setScalar(1);
  splashMesh.count = n;
  splashMesh.instanceMatrix.needsUpdate = true;
}

// The pterosaurs of the Great Aviary: most circle round inside the dome, and a few fly out
// through the crack and loop round outside before coming back in
const aviaryFlyers = [];
function makeAviaryFlyers() {
  const crack = { x: AVIARY.x + Math.cos(AVIARY.crack) * AVIARY.r * Math.cos(0.75), y: groundAt(AVIARY.x, AVIARY.z) + AVIARY.high * Math.sin(0.75), z: AVIARY.z + Math.sin(AVIARY.crack) * AVIARY.r * Math.cos(0.75) };
  for (let n = 0; n < 12; n++) {
    const model = makeFlyer();
    model.group.scale.setScalar(0.7 + (n % 3) * 0.15);
    model.group.rotation.order = "YXZ";
    scene.add(model.group);
    const out = n >= 9;
    aviaryFlyers.push({
      model: model, out: out, turn: n * 1.3, speed: (0.25 + (n % 4) * 0.05) * (n % 2 ? 1 : -1),
      centre: out ? crack : { x: AVIARY.x + Math.cos(n) * 5, y: groundAt(AVIARY.x, AVIARY.z) + 12 + (n * 5) % 26, z: AVIARY.z + Math.sin(n) * 5 },
      r: out ? 12 + (n - 9) * 4 : 8 + (n * 3) % 18, tilt: out ? 0.6 : 0,
    });
  }
}
function updateAviaryFlyers(dt) {
  const far = Math.hypot(me.x - AVIARY.x, me.z - AVIARY.z);
  for (const f of aviaryFlyers) {
    f.model.group.visible = far < 260;
    if (!f.model.group.visible) continue;
    f.turn += dt * f.speed;
    const c = f.centre;
    // Ones that fly out go round a loop that passes through the crack (tipped up, so they go out and back in)
    const ax = Math.cos(f.turn) * f.r, az = Math.sin(f.turn) * f.r;
    const outward = f.out ? { x: Math.cos(AVIARY.crack), z: Math.sin(AVIARY.crack) } : null;
    let x = c.x + ax, z = c.z + az, y = c.y + Math.sin(f.turn * 2) * 1.5;
    if (outward) {
      x = c.x + outward.x * ax + Math.cos(AVIARY.crack + Math.PI / 2) * az * 0.6;
      z = c.z + outward.z * ax + Math.sin(AVIARY.crack + Math.PI / 2) * az * 0.6;
      y = c.y + Math.sin(f.turn) * 6 - ax * 0.25;
    }
    const g = f.model.group;
    const dx = x - g.position.x, dz = z - g.position.z;
    g.position.set(x, y, z);
    if (Math.abs(dx) + Math.abs(dz) > 0.0001) g.rotation.y = Math.atan2(-dx, -dz);
    g.rotation.z = (f.speed > 0 ? -1 : 1) * 0.35;
    const flap = Math.sin(wall * 5 + f.r) * 0.45;
    f.model.wings[0].rotation.z = -flap;
    f.model.wings[1].rotation.z = flap;
  }
  if (far < AVIARY.r && Math.random() < dt * 0.15) sound(function () { playTone(0, 0.4, 1400, 900, 0.03); });     // screeches echo round the dome
}

// The Great Aviary's glass wall: you can only get in and out through the doors
function aviaryWall(x, z) {
  const far = Math.hypot(x - AVIARY.x, z - AVIARY.z);
  if (Math.abs(far - AVIARY.r) > 0.7) return false;
  let turn = Math.atan2(z - AVIARY.z, x - AVIARY.x) - AVIARY.door;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  return Math.abs(turn) > 4 / AVIARY.r;
}


// ===== Jet wings =====
// Hidden deep in the Great Aviary. Press V to switch the jets on, hold Space to go up and C to go
// down. They use up fuel as you fly, and fill up again while you're on the ground. Upgrade them at
// your workbench to fly for longer... but you can never fly for ever!
let jetSoundAt = 0;
function wingsSecs() {
  return state.wings ? WINGS[state.wings - 1].secs : 0;
}
function toggleJets() {
  if (!state.wings) return say("You have no way to fly... yet. (Some say there's something hidden in the Great Aviary.)", 4);
  if (me.driving || me.riding !== null || me.zip || me.train) return say("You can't fly from here!", 2);
  if (!me.fly) {
    if (cycloneStops("fly")) return;
    if (state.jetFuel < 1) return say("Your Jet wings are out of fuel. They fill up again while you're on the ground.", 3);
    // Take off! (From the ground, or straight up off your treehouse.)
    me.fly = true;
    me.jets = true;
    me.flyH = me.y - 1.7 + 0.3;
    me.up = false; me.grand = false; me.high = false; me.tower = false;
    zoom = false;
    sound(function () { playNoise(0, 0.8, 3000, 900, 0.25); playTone(0, 0.6, 200, 600, 0.05); });
    say("WHOOSH! The Jet wings roar into life! Hold Space to go up, C to go down, and V to switch them off.", 5);
  } else if (me.jets) {
    me.jets = false;
    sound(function () { playTone(0, 0.4, 500, 150, 0.05); });
  } else if (state.jetFuel >= 0.5) {
    me.jets = true;
    sound(function () { playNoise(0, 0.5, 3000, 900, 0.2); });
  }
}
// Is a spot inside the Great Aviary's dome? (You can't fly through the glass... except through the crack!)
function inDome(x, z, h) {
  const d = Math.hypot(x - AVIARY.x, z - AVIARY.z);
  if (d >= AVIARY.r) return false;
  return h < groundAt(AVIARY.x, AVIARY.z) + AVIARY.high * Math.sqrt(1 - (d / AVIARY.r) * (d / AVIARY.r));
}
function domeLets(x0, z0, x1, z1, h) {
  if (inDome(x0, z0, h) === inDome(x1, z1, h)) return true;
  const turn = Math.atan2(z1 - AVIARY.z, x1 - AVIARY.x);
  const nearCrack = Math.abs(Math.atan2(Math.sin(turn - AVIARY.crack), Math.cos(turn - AVIARY.crack))) < 0.3 && h > groundAt(AVIARY.x, AVIARY.z) + AVIARY.high * 0.5;
  const nearDoor = Math.abs(Math.atan2(Math.sin(turn - AVIARY.door), Math.cos(turn - AVIARY.door))) < 0.11 && h < groundAt(AVIARY.x, AVIARY.z) + 8;
  return nearCrack || nearDoor;
}
function flyMe(dt) {
  const ahead = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  const climb = (keys.Space ? 1 : 0) - (keys.KeyC || keys.ControlLeft ? 1 : 0);
  me.moving = !!(ahead || side);
  me.sneak = false;
  me.running = false;
  if (me.jets && state.jetFuel <= 0) {
    me.jets = false;
    sound(function () { playTone(0, 0.6, 400, 100, 0.06); playNoise(0, 0.4, 800, 200, 0.1); });
    say("Splutter... cough... your Jet wings are out of fuel! You float gently down.", 4);
  }
  if (me.jets) {
    state.jetFuel = Math.max(0, state.jetFuel - dt);
    if (wall > jetSoundAt) { jetSoundAt = wall + 0.3; sound(function () { playNoise(0, 0.35, 2600, 1800, 0.05); }); }
  }
  // Moving along
  if (me.moving) {
    const speed = (me.jets ? ((keys.ShiftLeft || keys.ShiftRight) ? 17 : 11) : 5) * dt;
    const long = Math.hypot(ahead, side);
    const x = me.x + (-Math.sin(me.yaw) * ahead + Math.cos(me.yaw) * side) / long * speed;
    const z = me.z + (-Math.cos(me.yaw) * ahead - Math.sin(me.yaw) * side) / long * speed;
    const low = me.flyH - groundAt(x, z) < 3;
    const ok = function (nx, nz) { return landLets(nx, nz) && domeLets(me.x, me.z, nx, nz, me.flyH) && (!low || groundFree(nx, nz)); };
    if (ok(x, me.z)) me.x = x;
    if (ok(me.x, z)) me.z = z;
  }
  // Up and down: the jets hover you in the air; with them off you float down
  const ground = Math.max(groundAt(me.x, me.z), groundAt(me.x, me.z) < -1.5 ? 0.6 : -0.5);
  const top = Math.max(ground, 0) + 70;
  const before = me.flyH;
  if (me.jets) me.flyH += climb * 8 * dt;
  else me.flyH -= 3 * dt;
  me.flyH = clamp(me.flyH, ground, top);
  if (!domeLets(me.x, me.z, me.x, me.z, me.flyH) || inDome(me.x, me.z, before) !== inDome(me.x, me.z, me.flyH) && !domeLets(me.x, me.z, me.x + 0.01, me.z, me.flyH)) me.flyH = before;
  // Landing
  if (me.flyH <= ground + 0.02 && (climb <= 0 || !me.jets) && groundAt(me.x, me.z) > -1.5) {
    me.fly = false;
    me.jets = false;
    sound(function () { playNoise(0, 0.25, 600, 150, 0.15); });
  }
  me.y = me.flyH + 1.7;
}
// Upgrading the Jet wings at the workbench
function wingsBench() {
  if (!state.wings) return "";
  let html = '<h3 class="bench-title">Your Jet wings: level ' + state.wings + " of " + WINGS.length + " (you can fly for " + wingsSecs() + " seconds)</h3>";
  const next = WINGS[state.wings];
  if (!next) return html + "<p>Your Jet wings are fully upgraded! But even the best jet wings in the world can't fly for ever.</p>";
  const needs = Object.keys(next.needs).map(function (type) {
    return '<span class="' + (state.bag[type] >= next.needs[type] ? "got" : "need") + '">' + ITEMS[type].name + " " + next.needs[type] + "</span>";
  }).join(", ");
  return html + '<button data-wings="1"' + (canPay(next.needs) ? "" : " disabled") + "><b>Upgrade to level " + (state.wings + 1) + "</b><br>Bigger fuel tanks: fly for " + next.secs + " seconds.<br>Needs: " + needs + "</button>";
}
function upgradeWings() {
  const next = WINGS[state.wings];
  if (!next || !canPay(next.needs)) return soundNo();
  for (const type in next.needs) state.bag[type] -= next.needs[type];
  state.wings++;
  state.jetFuel = wingsSecs();
  sound(playJingle);
  say("You fit bigger fuel tanks to your Jet wings. Now you can fly for " + wingsSecs() + " seconds!", 5);
  drawMake();
  save();
}


// ===== Turbo fins: swimming underwater =====
// Found in the Lost Park Visitor Centre's gift shop. With them on you can swim in deep water:
// C dives, Space comes back up, Shift is turbo speed. You can only hold your breath for a bit!
const UNDER_FOG = new THREE.Color(0x1a5a7a);
const FOG_NEAR = scene.fog.near;
let breathAt = 0;
function swimMe(dt) {
  const climb = (keys.Space ? 1 : 0) - (keys.KeyC || keys.ControlLeft ? 1 : 0);
  const floor = groundAt(me.x, me.z) + 0.6;
  if (state.air <= 0) {
    // Out of breath: you float back up, gasping
    me.swimY += 2.5 * dt;
    if (state.time - breathAt > 1) { breathAt = state.time; lastHurt = -9; hurt(4, null, "You need AIR! Swim up to the surface!"); }
  } else {
    me.swimY += climb * 3.2 * dt;
  }
  me.swimY = clamp(me.swimY, floor, 0.3);
  const under = me.swimY < -0.2;
  if (under) state.air = Math.max(0, state.air - dt);
  else state.air = Math.min(AIR_SECS, state.air + dt * 5);
  if (under && Math.random() < dt * 3) sound(function () { playTone(0, 0.08, 500 + Math.random() * 400, 900, 0.02); });     // bloop
  me.y = me.swimY;
}
// What happens when you take the Turbo fins, or things from under the sea
function takeSeaThing(type, find) {
  if ((type === "shell" || type === "crystal" || type === "ferrychest") && me.y > find.y + 3) {
    find.back = 0;
    say("It's down on the sea floor. Dive down to reach it! (Hold C)", 3);
    return true;
  }
  if (type === "fins") {
    give("fins", 1);
    state.fins = true;
    state.air = AIR_SECS;
    sound(playJingle);
    showCard("On a dusty shelf behind the gift shop counter is a pair of bright orange flippers, with little propellers on the back. The tag says: \"LOST PARK TURBO FINS. Swim with the dinosaurs!\"\n\nYou've found the TURBO FINS! Now you can swim in deep water. Hold C to dive down and Space to swim back up. Hold Shift for turbo speed. Watch your Air bar: you can only hold your breath for " + AIR_SECS + " seconds!\n\nThere are new places to explore under the sea: Rainbow Reef (off the south coast), the Glowing Grotto (off the west coast), and the Sunken Ferry (off the very tip of Lost Park). They're on your map now.", save);
    return true;
  }
  if (type === "ferrychest") {
    give("wire", 5);
    give("scrap", 5);
    give("rope", 3);
    give("pearl", 1);
    sound(playJingle);
    say("You heave open the old chest... it's the ferry's spare parts box! Electrical wire +5, scrap metal +5, rope +3... and a shining pearl!", 7);
    return true;
  }
  return false;
}

// ----- The Dino Carousel -----
function rideCarousel() {
  me.carousel = { t: 0 };
  zoom = false;
  // a jolly tune
  const tune = [523, 659, 784, 659, 523, 659, 784, 1047, 880, 784, 659, 784, 523, 587, 659, 523];
  sound(function () {
    for (let r = 0; r < 3; r++) tune.forEach(function (f, n) { playTone(r * 4.4 + n * 0.27, 0.24, f, f, 0.05); });
  });
  say("You climb on a little green dinosaur and hold on to the pole. Round and round you go! Wheee!", 4);
}
function updateCarousel(dt) {
  const c = me.carousel;
  c.t += dt;
  const seat = carousel.riders[0];
  const p = seat.getWorldPosition(new THREE.Vector3());
  me.x = p.x; me.z = p.z; me.y = p.y + 1.25;
  const turn = carousel.spin.rotation.y;
  me.yaw = turn + Math.PI;                    // (looking the way you're going round)
  if (c.t > 13) {
    me.carousel = null;
    const out = Math.atan2(me.z - CAROUSEL.z, me.x - CAROUSEL.x);
    me.x = CAROUSEL.x + Math.cos(out) * (CAROUSEL.r + 2);
    me.z = CAROUSEL.z + Math.sin(out) * (CAROUSEL.r + 2);
    say("The carousel slows down and stops. You hop off, a little bit dizzy!", 3);
  }
}

// ----- The Petting Zoo: baby dinosaurs that toddle about. Pet them! -----
const babies = [];
function makeBabies() {
  [["tri", "Triceratops"], ["steg", "Stegosaurus"], ["para", "Parasaurolophus"], ["brach", "Brachiosaurus"], ["galli", "Gallimimus"]].forEach(function (b, n) {
    const model = makeDino(b[0]);
    model.group.scale.setScalar(b[0] === "brach" ? 0.12 : 0.28);
    model.group.rotation.order = "YXZ";
    scene.add(model.group);
    babies.push({ kind: b[0], name: b[1], model: model, x: ZOO.x + (n - 2) * 2.5, z: ZOO.z + (n % 2) * 2, yaw: n, tx: ZOO.x, tz: ZOO.z, wait: n, hop: 0, heart: null });
  });
}
function petBaby(b) {
  b.hop = 1;
  b.wait = 2;
  if (!b.heart) {
    b.heart = new THREE.Sprite(SIGNS.love);
    scene.add(b.heart);
  }
  b.heartT = 1.6;
  sound(function () { playTone(0, 0.12, 900, 1300, 0.05); playTone(0.15, 0.15, 1100, 1500, 0.05); });
  say(["The baby " + b.name + " squeaks happily and nuzzles your hand!", "You scratch the baby " + b.name + " behind the ears. It wiggles its tail!", "The baby " + b.name + " does a little happy hop!"][Math.floor(Math.random() * 3)], 3);
}
function updateBabies(dt) {
  const far = Math.hypot(me.x - ZOO.x, me.z - ZOO.z);
  for (const b of babies) {
    b.model.group.visible = far < 150;
    if (!b.model.group.visible) continue;
    b.wait -= dt;
    let moving = false;
    if (b.wait <= 0) {
      const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
      if (d < 0.3) {
        b.wait = 1 + Math.random() * 3;
        b.tx = ZOO.x + (Math.random() - 0.5) * (ZOO.half * 2 - 3);
        b.tz = ZOO.z + (Math.random() - 0.5) * (ZOO.half * 2 - 3);
      } else {
        const step = Math.min(d, 1.2 * dt);
        b.x += dx / d * step;
        b.z += dz / d * step;
        b.yaw = Math.atan2(-dx, -dz);
        moving = true;
      }
    }
    b.hop = Math.max(0, b.hop - dt * 2);
    const m = b.model;
    m.group.position.set(b.x, groundAt(b.x, b.z) + Math.abs(Math.sin(b.hop * Math.PI * 2)) * 0.4, b.z);
    m.group.rotation.set(0, b.yaw, 0);
    const stride = moving ? Math.sin(wall * 9 + b.yaw) * 0.6 : 0;
    m.legs.forEach(function (leg, n) { leg.rotation.x = stride * (n % 4 === 0 || n % 4 === 3 ? 1 : -1); });
    m.tail.rotation.y = Math.sin(wall * 3 + b.x) * 0.35;
    if (b.heart) {
      b.heartT -= dt;
      b.heart.visible = b.heartT > 0;
      b.heart.position.set(b.x, groundAt(b.x, b.z) + 1.6 + (1.6 - b.heartT) * 0.8, b.z);
      b.heart.scale.setScalar(0.8);
    }
  }
}

// ----- Moving things under the sea and in Lost Park (every frame) -----
const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.7 }), 24);
bubbles.frustumCulled = false;
bubbles.count = 0;
scene.add(bubbles);
const bubbleList = [];
function drawSea(dt) {
  // The fish swim round the reef in a big shoal
  const close = Math.hypot(camera.position.x - REEF.x, camera.position.z - REEF.z) < 140;
  reefFish.visible = close;
  if (close) {
    for (let n = 0; n < reefFish.count; n++) {
      const ring = 4 + (n % 5) * 3, speed = 0.3 + (n % 3) * 0.08, a = wall * speed + n * 0.7;
      helper.position.set(REEF.x + Math.cos(a) * ring, groundAt(REEF.x, REEF.z) + 1 + (n % 4) * 1.2 + Math.sin(wall + n) * 0.3, REEF.z + Math.sin(a) * ring);
      helper.rotation.set(Math.PI / 2, 0, -a);
      helper.scale.setScalar(1);
      helper.updateMatrix();
      reefFish.setMatrixAt(n, helper.matrix);
    }
    reefFish.instanceMatrix.needsUpdate = true;
  }
  grottoGlows.forEach(function (c, n) { c.material.emissive.setScalar(0); c.material.emissive.setHex(0x2a8aaa).multiplyScalar(0.7 + 0.5 * Math.sin(wall * 2 + n)); c.rotation.y += dt * 0.3; });
  // Bubbles float up from you when you're underwater
  if (camera.position.y < -0.2 && Math.random() < dt * 6) bubbleList.push({ x: camera.position.x + (Math.random() - 0.5) * 0.6, y: camera.position.y - 0.3, z: camera.position.z + (Math.random() - 0.5) * 0.6 - 0.4, life: 2 });
  let n = 0;
  for (let i = bubbleList.length - 1; i >= 0; i--) {
    const b = bubbleList[i];
    b.y += dt * 1.2; b.life -= dt;
    b.x += Math.sin(wall * 5 + i) * dt * 0.2;
    if (b.y > 0 || b.life <= 0 || n >= 24) { bubbleList.splice(i, 1); continue; }
    helper.position.set(b.x, b.y, b.z);
    helper.rotation.set(0, 0, 0);
    helper.updateMatrix();
    bubbles.setMatrixAt(n++, helper.matrix);
  }
  bubbles.count = n;
  bubbles.instanceMatrix.needsUpdate = true;
  // The carousel turns slowly when nobody's on it, and fast when you are
  carousel.spin.rotation.y += dt * (me.carousel ? 0.9 * Math.min(1, me.carousel.t / 2, (13 - me.carousel.t) / 2 + 0.15) : 0.15);
  carousel.riders.forEach(function (seat, k) { seat.position.y = 1.4 + Math.sin(wall * 2.5 + k * 1.3) * 0.3; });
  updateBabies(dt);
  // Under the water everything goes blue and murky
  const under = camera.position.y < -0.05;
  el("water").style.opacity = under ? 1 : 0;
  scene.fog.near = under ? 1 : FOG_NEAR;
  if (under) {
    scene.fog.color.copy(UNDER_FOG);
    scene.fog.far = 45;
    renderer.setClearColor(UNDER_FOG);
  }
  skyDome.visible = !under;
}


// ===== The underground maintenance tunnels =====
const UNDER_FOG_COLOUR = new THREE.Color(0x14181c);
const skyLightColour = skyLight.color.clone(), skyLightGround = skyLight.groundColor.clone();
const underLamp = new THREE.PointLight(0xfff0d0, 0, 22);
camera.add(underLamp);
function climbDown(id) {
  const n = UNDER_NODES[id];
  const first = !Object.keys(state.hatches).length;
  state.hatches[id] = true;
  me.riding = null;            // (you hop off: you can't ride down a ladder!)
  me.under = true;
  me.up = false; me.grand = false; me.high = false; me.tower = false;
  me.x = n.x;
  me.z = n.z + n.r - 1.6;
  me.yaw = 0;
  zoom = false;
  sound(function () { playNoise(0, 0.4, 600, 200, 0.2); for (let k = 0; k < 6; k++) playNoise(0.4 + k * 0.25, 0.06, 1200, 600, 0.08); });
  if (first) {
    showCard("You heave the rusty hatch open. Underneath, a metal ladder goes down, down, DOWN into the dark...\n\nAt the bottom, lamps flicker on. You're in a concrete tunnel with pipes along the walls. A faded sign says: \"LOST PARK MAINTENANCE TUNNELS. STAFF ONLY.\"\n\nThe park's workers used these tunnels to get all over the island without being eaten! They go under the forest, the Desert, the Tundra, the Volcano Lands and Lost Park. Nothing can get you down here. Look for the Central Hub: it has a map.", save);
  } else say("You climb down the ladder into the tunnels.", 3);
  save();
}
function climbUp(id) {
  const n = UNDER_NODES[id];
  me.under = false;
  me.x = n.x + 1.2;
  me.z = n.z + 0.6;
  sound(function () { for (let k = 0; k < 6; k++) playNoise(k * 0.25, 0.06, 1200, 600, 0.08); playNoise(1.5, 0.4, 600, 200, 0.2); });
  say("You climb all the way up the ladder and push open the hatch. Fresh air!", 3);
  save();
}
// What E does down in the tunnels
function underOffers(offer) {
  if (window.bunkerUnderOffers) bunkerUnderOffers(offer);
  if (window.hybridUnderOffers) hybridUnderOffers(offer);       // (the secret Hybrid Workshop: see hybrid.js)
  for (const id in UNDER_NODES) {
    const n = UNDER_NODES[id];
    if (n.hatch) offer(gap(me, { x: n.x, z: n.z + n.r - 0.6 }), 1.8, "Climb up the ladder (it comes out " + n.where + ")", function () { climbUp(id); });
  }
  if (!state.labOpen) {
    offer(gap(me, LAB_DOOR) - 1, 2, state.bag.keycard ? "Swipe the keycard" : "A heavy door: HYBRID LAB, KEYCARD ONLY", function () {
      if (!state.bag.keycard) return say("The door won't budge. A sign says: HYBRID LAB. AUTHORISED STAFF ONLY. KEYCARD REQUIRED. (Maybe there's a keycard in the Control Room?)", 5);
      state.labOpen = true;
      sound(function () { playTone(0, 0.15, 880, 880, 0.08); playTone(0.2, 0.3, 1320, 1320, 0.08); playNoise(0.5, 1.2, 400, 150, 0.3); });
      say("Beep beep! The light turns green, and the heavy door rumbles open...", 4);
      save();
    });
  }
  offer(gap(me, { x: UNDER_NODES.hub.x, z: UNDER_NODES.hub.z - UNDER_NODES.hub.r + 1.5 }), 2.5, "Look at the tunnel map", function () {
    const found = Object.keys(state.hatches).length;
    showCard("THE TUNNEL MAP\n\nThe tunnels go from here out to the Generator Room (under the Desert), Cold Storage (under the Tundra), the Control Room (under Lost Park), and somewhere under the Volcano Lands, marked in red: RESTRICTED.\n\nThere are four ladders up to the surface. You have found " + found + " of them. The others are still a secret!", function () {});
  });
  for (const type in finds) {
    for (const find of finds[type]) {
      if (!find.under || find.back > state.time) continue;
      offer(gap(me, find), 2.2, FINDS[type].word, function () { take(type, find); });
    }
  }
}
// Taking things down in the tunnels
function takeUnderThing(type, find) {
  if (type === "keycard") {
    give("keycard", 1);
    sound(playJingle);
    say("A plastic keycard with a red stripe. It says: HYBRID LAB. TITAN PROJECT. (The lab is somewhere under the Volcano Lands...)", 7);
    return true;
  }
  if (type === "supply") {
    give("scrap", 2);
    give("rope", 1);
    soundChop();
    say("You prise open the frosty crate. Scrap metal +2, rope +1", 3);
    return true;
  }
  if (type === "titanEgg") {
    give("titanEgg", 1);
    sound(function () { playTone(0, 1.5, 60, 120, 0.15); playJingle(); });
    shake = 0.6;
    showCard("You lift the glass lid of the incubator. Inside is an enormous egg, dark purple with glowing red speckles. It's warm... and something inside it is moving.\n\nA label on the incubator says: \"TITAN PROJECT. HYBRID: TYRANNOSAURUS x TRICERATOPS x VELOCIRAPTOR. ONLY ONE WAS EVER MADE. WARNING: EXTREMELY STRONG.\"\n\nYou have the TITAN REX EGG! Take it home and hatch it in a nest box. There will never be another one.", save);
    return true;
  }
  return false;
}
// The underground look: dark, with lamps, and no sky
function drawUnder(dt) {
  under.door.visible = !state.labOpen;
  for (const w of under.wheels) w.rotation.z += dt * 6;
  under.labGlow.forEach(function (thing, n) {
    if (thing.isLight) thing.intensity = 1 + Math.sin(wall * 3) * 0.3;
    else thing.material.emissive.setHex(0x1a6a2a).multiplyScalar(0.8 + 0.4 * Math.sin(wall * 1.5 + n));
  });
  underLamp.intensity = me.under ? 0.9 : 0;
  if (me.under) {
    scene.fog.color.copy(UNDER_FOG_COLOUR);
    scene.fog.near = 6;
    scene.fog.far = 60;
    renderer.setClearColor(UNDER_FOG_COLOUR);
    skyDome.visible = false;
    rain.visible = false;
    butterflies.visible = fireflies.visible = false;
    sunLight.intensity = 0;
    skyLight.intensity = 0.55;
    skyLight.color.setHex(0xfff4e0);
    skyLight.groundColor.setHex(0x4a4a48);
    if (Math.hypot(me.x - UNDER_NODES.generator.x, me.z - UNDER_NODES.generator.z) < 14 && Math.random() < dt * 2) sound(function () { playTone(0, 0.5, 60, 62, 0.04); });
  } else {
    skyLight.color.copy(skyLightColour);
    skyLight.groundColor.copy(skyLightGround);
  }
}


// ===== Treetop Dock: the motorboat, and fishing =====
// W goes faster, S slows down (then backs up), A and D steer. Shift for full speed!
let boatSpeed = 0, wakeAt = 0;
function boatHome() {
  const p = dockSpot(DOCK.long - 2.5, 8);          // (in the water, beside the wide end of the dock)
  return { x: p.x, z: p.z, yaw: -DOCK.turn - Math.PI / 2 };
}
function getInBoat() {
  if (cycloneStops("take the boat out (the waves are HUGE)")) return;
  me.boat = true;
  boatSpeed = 0;
  zoom = false;
  me.yaw = state.boat.yaw;
  sound(function () { playNoise(0, 0.3, 500, 200, 0.12); playTone(0.3, 0.8, 60, 120, 0.06); });
  if (!state.boated) say("You climb into the motorboat and pull the cord... BRRRUM! W to go, S to slow down, A and D to steer, Shift for full speed. Steer back to the dock or a beach to get out.", 8);
  state.boated = true;
}
function getOutOfBoat(x, z, words) {
  me.boat = false;
  boatSpeed = 0;
  me.x = x;
  me.z = z;
  if (words) say(words, 3);
  save();
}
// Where you could step out of the boat: on to the dock, or on to a beach
function boatExit() {
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2;
    for (const far of [2, 3, 4]) {
      const x = state.boat.x + Math.cos(a) * far, z = state.boat.z + Math.sin(a) * far;
      if (onDock(x, z)) return { x: x, z: z, dock: true };
    }
  }
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2;
    const x = state.boat.x + Math.cos(a) * 3.5, z = state.boat.z + Math.sin(a) * 3.5;
    if (groundAt(x, z) > 0.1 && groundFree(x, z) && landLets(x, z)) return { x: x, z: z, dock: false };
  }
  return null;
}
function boatCanGo(x, z) {
  return groundAt(x, z) < -0.5 && !onDock(x, z) && Math.hypot(x, z) < 485 && !blockedAt(x, z, 1.2);
}
function driveBoat(dt) {
  const b = state.boat;
  const throttle = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  const top = (keys.ShiftLeft || keys.ShiftRight) ? 20 : 13;
  boatSpeed += throttle * 9 * dt;
  boatSpeed -= boatSpeed * (throttle ? 0.15 : 0.6) * dt;
  boatSpeed = clamp(boatSpeed, -4, top);
  b.yaw += steer * dt * 1.3 * clamp(Math.abs(boatSpeed) / 6, 0.25, 1) * (boatSpeed < 0 ? -1 : 1);
  const x = b.x - Math.sin(b.yaw) * boatSpeed * dt, z = b.z - Math.cos(b.yaw) * boatSpeed * dt;
  if (boatCanGo(x, z) && boatCanGo(x - Math.sin(b.yaw) * 2.5 * Math.sign(boatSpeed || 1), z - Math.cos(b.yaw) * 2.5 * Math.sign(boatSpeed || 1))) {
    b.x = x;
    b.z = z;
  } else if (Math.abs(boatSpeed) > 3) {
    boatSpeed = -boatSpeed * 0.3;
    shake = 0.4;
    sound(function () { playNoise(0, 0.25, 500, 150, 0.25); });
  } else boatSpeed = 0;
  me.x = b.x + Math.sin(b.yaw) * 0.6;
  me.z = b.z + Math.cos(b.yaw) * 0.6;
  me.y = 1.75 + Math.sin(wall * 1.6) * 0.06;
  me.yaw = b.yaw;
  me.pitch = clamp(me.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 1.2 * dt, -1.3, 1.3);
  // the engine hums, and white water churns up behind you
  if (Math.abs(boatSpeed) > 1 && wall > wakeAt) {
    wakeAt = wall + 0.12;
    sound(function () { playNoise(0, 0.14, 300 + Math.abs(boatSpeed) * 30, 200, 0.04); });
    if (boatSpeed > 4) {
      const bx = b.x + Math.sin(b.yaw) * 3.2, bz = b.z + Math.cos(b.yaw) * 3.2;
      for (let n = 0; n < 3; n++) splashes.push({ x: bx + (Math.random() - 0.5), y: 0.2, z: bz + (Math.random() - 0.5), vx: (Math.random() - 0.5) * 2, vy: 1.5 + Math.random() * 2, vz: (Math.random() - 0.5) * 2, life: 0.8 });
    }
  }
}
function drawBoat() {
  const b = state.boat;
  if (!b) return;
  boatModel.position.set(b.x, Math.sin(wall * 1.6) * 0.06 - 0.25, b.z);
  boatModel.rotation.set(me.boat ? -boatSpeed * 0.006 : 0, b.yaw, Math.sin(wall * 1.1) * 0.03);
  buoys.forEach(function (buoy, n) { buoy.position.y = Math.sin(wall * 1.3 + n) * 0.15; buoy.rotation.z = Math.sin(wall + n) * 0.1; });
}
// Fishing off the end of the dock: cast your line, wait for a bite...
function goFishing() {
  if (me.fishing) return;
  me.fishing = { t: 0, bite: 3 + Math.random() * 4 };
  sound(function () { playNoise(0, 0.3, 2000, 600, 0.08); playNoise(0.5, 0.15, 900, 300, 0.1); });
  say("You cast your line into the sea... and wait for a bite.", 3);
}
function updateFishing(dt) {
  const f = me.fishing;
  if (!f) return;
  f.t += dt;
  if (!onDock(me.x, me.z) || me.moving) {
    me.fishing = null;
    return say("You reel your line back in.", 2);
  }
  if (f.t < f.bite) return;
  me.fishing = null;
  const luck = Math.random();
  sound(function () { playNoise(0, 0.3, 1500, 500, 0.15); playJingle(); });
  if (luck < 0.7) { give("fish", 1); say("Tug, tug... you've caught a fish! Fish +1", 3); }
  else if (luck < 0.85) { give("shell", 1); say("You reel in... a pretty seashell, stuck on your hook! Seashells +1", 3); }
  else { give("scrap", 1); say("You reel in something heavy... an old rusty can. Well, it's scrap metal! Scrap +1", 3); }
}


// ===== Dinosaur hunters: they want your Titan Rex! =====
// Ten days after your Titan Rex is fully grown, people who hunt dinosaurs hear about it. Every few
// days a black helicopter lands, and they sneak up to fire sleepy darts at it. Chase them away with
// your spear before they put it to sleep and lock it in a cage! (It's safe in the barn.)
const raiders = [];
let raidHeli = null, raidCage = null;
function titanPet() {
  const n = state.pets.findIndex(function (p) { return p.kind === "titan"; });
  if (n < 0) return null;
  return { p: state.pets[n], d: dinos.find(function (d) { return d.isPet && d.pet === n; }) };
}
function planTitanHunters(day) {
  const t = titanPet();
  if (!t) return;
  if (t.p.away) {
    // It always comes home in the end
    t.p.away = false;
    showCard("In the middle of the night there's an enormous CRASH far out to sea...\n\nIn the morning, " + t.p.name + " the Titan Rex comes stomping out of the waves, soaking wet, with a bent cage door hanging off one horn! It smashed out of the hunters' cage and swam all the way home.\n\n" + t.p.name + " is very happy to see you.", save);
  }
  if (t.p.grow < 1) return;
  if (!state.titanGrownDay) state.titanGrownDay = day;
  if (day < state.titanGrownDay + 10 || state.raid || day < (state.nextRaid || 0)) return;
  state.raid = { start: (day - 1) * DAY + DAY * (0.15 + Math.random() * 0.35), on: false };
  state.nextRaid = day + 3 + Math.floor(Math.random() * 3);
}
function makeRaider() {
  const g = new THREE.Group();
  const coat = paint(0x5a5a3a), dark = paint(0x2a2a24), skin = paint(0xe0b090);
  const legs = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.15, 0.9, 0);
    box(leg, dark, 0.2, 0.9, 0.22, 0, -0.45, 0);
    g.add(leg);
    legs.push(leg);
  }
  box(g, coat, 0.55, 0.7, 0.32, 0, 1.25, 0);
  ball(g, skin, 0.17, 0.2, 0.17, 0, 1.78, 0);
  piece(g, new THREE.CylinderGeometry(0.22, 0.22, 0.05, 10), dark, 0, 1.92, 0);
  piece(g, new THREE.CylinderGeometry(0.13, 0.15, 0.15, 10), dark, 0, 2.0, 0);
  const gun = box(g, dark, 0.08, 0.08, 1.1, 0.25, 1.3, -0.4);          // a dart gun
  gun.rotation.x = 0.1;
  shade(g);
  scene.add(g);
  return { group: g, legs: legs };
}
function startRaid(t) {
  const r = state.raid;
  r.on = true;
  r.sleepy = 0;
  r.cageT = 0;
  r.asleep = false;
  // The helicopter lands on open ground, about 45 metres from your Titan Rex
  let land = null;
  for (let k = 0; k < 24 && !land; k++) {
    const a = k * 0.9, x = t.d.x + Math.cos(a) * 45, z = t.d.z + Math.sin(a) * 45;
    if (groundAt(x, z) > 1 && !biomeAt(x, z)) land = { x: x, z: z };
  }
  land = land || { x: t.d.x + 30, z: t.d.z };
  r.land = land;
  raidHeli = makeHelicopter();
  raidHeli.position.set(land.x, groundAt(land.x, land.z) + 40, land.z);
  scene.add(raidHeli);
  r.heliY = 40;
  for (let n = 0; n < 3; n++) {
    const m = makeRaider();
    raiders.push({ model: m, x: land.x + (n - 1) * 2.5, z: land.z + 3, yaw: 0, hp: 2, mode: "wait", shootAt: state.time + 3 + n, step: 0 });
  }
  sound(function () { playNoise(0, 4, 300, 120, 0.3); });
  say("Thwup-thwup-thwup... a black helicopter is coming down! DINOSAUR HUNTERS! They're after " + t.p.name + " the Titan Rex! Chase them away with your spear (Space) before they dart and cage " + t.p.name + "!", 9);
}
function endRaid(won) {
  const t = titanPet();
  for (const r of raiders) scene.remove(r.model.group);
  raiders.length = 0;
  if (raidCage) { scene.remove(raidCage); raidCage = null; }
  state.raid.flyOff = true;
  state.raid.won = won;
  if (won) {
    give("scrap", 3);
    give("wire", 2);
    sound(playJingle);
    say("You chased off every last hunter! They scramble into their helicopter and fly away. They left a crate behind: scrap metal +3, electrical wire +2. " + (t ? t.p.name + " gives a happy rumble." : ""), 8);
  } else if (t) {
    t.p.away = true;
    sound(function () { playTone(0, 1, 300, 100, 0.08); });
    say("Oh no! The hunters fly away with " + t.p.name + " locked in a cage! ...But a Titan Rex is VERY strong. Maybe it will find a way to escape?", 8);
  }
  if (t && t.d) t.d.napping = false;
  save();
}
function updateRaid(dt) {
  const r = state.raid;
  if (!r) return;
  // The helicopter coming down, and flying away at the end
  if (raidHeli) {
    if (r.flyOff) r.heliY += dt * 8;
    else r.heliY = Math.max(0, r.heliY - dt * 8);
    raidHeli.position.y = groundAt(r.land.x, r.land.z) + r.heliY;
    if (r.flyOff && r.heliY > 80) { scene.remove(raidHeli); raidHeli = null; state.raid = null; }
    return r.flyOff ? null : moveRaiders(dt);
  }
  const t = titanPet();
  if (!t || !t.d || t.p.away) { state.raid = null; return; }
  if (r.on || state.time < r.start) return;
  if (state.locked) {
    state.raid = null;
    return say("You hear a helicopter circling round and round the island... but " + t.p.name + " is safe and sound, locked in the barn. The hunters give up and fly away!", 7);
  }
  startRaid(t);
}
function moveRaiders(dt) {
  const r = state.raid, t = titanPet();
  if (!t || !t.d) return;
  if (r.heliY > 0) return;                      // (still landing)
  let left = 0;
  for (const h of raiders) {
    if (h.mode === "gone") continue;
    left++;
    const to = h.mode === "flee" ? r.land : t.d;
    const dx = to.x - h.x, dz = to.z - h.z, far = Math.hypot(dx, dz);
    const want = h.mode === "flee" ? 0.5 : r.asleep ? 3 : 13;
    let moving = false;
    if (h.mode === "wait") h.mode = "walk";
    if (far > want) {
      const speed = h.mode === "flee" ? 5.5 : 2.6;
      h.x += dx / far * speed * dt;
      h.z += dz / far * speed * dt;
      moving = true;
    } else if (h.mode === "flee") {
      h.mode = "gone";
      h.model.group.visible = false;
    }
    h.yaw = Math.atan2(-dx, -dz);
    if (h.mode === "flee") h.yaw += Math.PI;
    // Shooting sleepy darts at the Titan Rex
    if (h.mode === "walk" && far < 18 && !r.asleep && state.time > h.shootAt) {
      h.shootAt = state.time + 2.5 + Math.random() * 1.5;
      r.sleepy = Math.min(1, r.sleepy + 0.12);
      sound(function () { playNoise(0, 0.1, 3000, 1500, 0.15); });
      if (r.sleepy >= 1) {
        r.asleep = true;
        t.d.napping = true;
        say(t.p.name + " sways... and slumps to the ground, fast asleep! The hunters are bringing a CAGE! Stop them, quick!", 6);
      } else say("Pfft! A sleepy dart hits " + t.p.name + "! (" + Math.round(r.sleepy * 100) + "% sleepy) Chase those hunters away!", 3);
    }
    // A wide-awake Titan Rex stomps at any hunter who comes too close
    if (!r.asleep && h.mode === "walk" && far < 7) {
      h.mode = "flee";
      soundRoar();
      say(t.p.name + " ROARS right in a hunter's face! He drops everything and runs!", 4);
    }
    const g = h.model.group;
    g.position.set(h.x, groundAt(h.x, h.z), h.z);
    g.rotation.y = h.yaw;
    h.step += dt * (moving ? 9 : 0);
    h.model.legs[0].rotation.x = Math.sin(h.step) * 0.6;
    h.model.legs[1].rotation.x = -Math.sin(h.step) * 0.6;
  }
  if (!left) return endRaid(true);
  // Caging the sleeping Titan Rex
  if (r.asleep) {
    const near = raiders.filter(function (h) { return h.mode !== "gone" && h.mode !== "flee" && gap(h, t.d) < 5; }).length;
    if (near) {
      r.cageT += dt * near;
      if (!raidCage) {
        raidCage = new THREE.Group();
        const bar = paint(0x3a3a3a);
        for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; post(raidCage, bar, 0.06, 0.06, 5, Math.cos(a) * 4, 2.5, Math.sin(a) * 4); }
        scene.add(raidCage);
      }
      raidCage.position.set(t.d.x, groundAt(t.d.x, t.d.z), t.d.z);
      raidCage.scale.y = Math.min(1, r.cageT / 30);
      if (r.cageT >= 30) endRaid(false);
    }
  }
}
// Poking a hunter with your spear (called when you jab)
function jabRaider() {
  for (const h of raiders) {
    if (h.mode === "gone" || h.mode === "flee") continue;
    let turn = Math.atan2(-(h.x - me.x), -(h.z - me.z)) - me.yaw;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    if (gap(h, me) < 2.8 && Math.abs(turn) < 1) {
      h.hp--;
      if (h.hp <= 0) {
        h.mode = "flee";
        say("You poke the hunter with your spear. \"OW! OW! I'm out of here!\" He drops his dart gun and runs back to the helicopter!", 4);
      } else say("You poke the hunter with your spear! \"Hey! Ow!\" (Once more!)", 2);
      sound(function () { playNoise(0, 0.15, 1500, 400, 0.2); });
      return true;
    }
  }
  return false;
}

// ===== The Treetop Island theme tune =====
// An original, big adventure-film style theme: slow horn melody, warm string chords and drums.
// It plays when you start the game. Press N to play it again (or stop it).
let theme = null;
function playTheme() {
  if (theme) return stopTheme();
  const ac = getAudio();
  const t0 = ac.currentTime + 0.15;
  const master = ac.createGain();
  master.gain.value = 0.55;
  master.connect(ac.destination);
  theme = { master: master, until: t0 + 34 };
  const beat = 0.78;
  const hz = function (name) {
    const notes = { C: 0, D: 2, Eb: 3, E: 4, F: 5, G: 7, A: 9, Bb: 10, B: 11 };
    const m = /^([A-G]b?)(\d)$/.exec(name);
    return 440 * Math.pow(2, (notes[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12);
  };
  const voice = function (freq, start, long, type, vol, cutoff, attack) {
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    f.type = "lowpass";
    f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + attack);
    g.gain.setValueAtTime(vol, start + Math.max(attack, long - 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, start + long + 0.4);
    o.connect(f); f.connect(g); g.connect(master);
    o.start(start);
    o.stop(start + long + 0.5);
  };
  // The tune (played by "horns")
  const tune = [
    ["F4", 1], ["Bb4", 1], ["C5", 1], ["D5", 2.5], ["C5", 0.5], ["Bb4", 1], ["G4", 1], ["F4", 3],
    ["Eb5", 1], ["D5", 1], ["Bb4", 1], ["C5", 2.5], ["Bb4", 0.5], ["A4", 1], ["F4", 1], ["G4", 3],
    ["F4", 1], ["Bb4", 1], ["D5", 1], ["F5", 2.5], ["Eb5", 0.5], ["D5", 1], ["C5", 1], ["D5", 2], ["Bb4", 1],
    ["Eb5", 1], ["D5", 1], ["C5", 1], ["Bb4", 4],
  ];
  let at = t0;
  for (const [name, beats] of tune) {
    const f = hz(name);
    voice(f, at, beats * beat * 0.95, "sawtooth", 0.05, 1400, 0.12);
    voice(f / 2, at, beats * beat * 0.95, "triangle", 0.05, 900, 0.1);
    at += beats * beat;
  }
  // The chords underneath (played by "strings"), and a big drum on each new chord
  const chords = [
    [0, 5.5, ["Bb2", "F3", "Bb3", "D4"]], [5.5, 5.5, ["Eb3", "G3", "Bb3", "Eb4"]],
    [11, 5.5, ["C3", "G3", "C4", "Eb4"]], [16.5, 5.5, ["F2", "C3", "F3", "A3"]],
    [22, 5.5, ["Bb2", "F3", "Bb3", "D4"]], [27.5, 5.5, ["G2", "D3", "G3", "Bb3"]],
    [33, 1.5, ["Eb3", "G3", "Bb3", "Eb4"]], [34.5, 1.5, ["F2", "C3", "F3", "A3"]], [36, 4, ["Bb2", "F3", "Bb3", "D4"]],
  ];
  for (const [start, beats, notes] of chords) {
    const s = t0 + start * beat;
    for (const n of notes) {
      voice(hz(n), s, beats * beat, "triangle", 0.035, 1200, 0.5);
      voice(hz(n) * 1.004, s, beats * beat, "sawtooth", 0.012, 800, 0.6);
    }
    voice(55, s, 0.6, "sine", 0.25, 300, 0.01);            // boom!
  }
  for (let k = 0; k < 8; k++) voice(55, t0 + (36 + k * 0.25) * beat, 0.3, "sine", 0.12 + k * 0.02, 300, 0.01);    // a drum roll at the end
  say("♪ The Treetop Island theme ♪ (press N to stop it)", 4);
}
function stopTheme() {
  if (!theme) return;
  const ac = getAudio();
  theme.master.gain.setTargetAtTime(0, ac.currentTime, 0.3);
  const old = theme.master;
  setTimeout(function () { old.disconnect(); }, 2000);
  theme = null;
}


// ===== The Genetics Lab, the Gondola and the Gyrosphere =====
// A spot in a Lost Park building's own directions (they all face the same way as the park's arm)
function parkLocal(base, lx, lz) {
  const a = PARK_ARM.a;
  return { x: base.x + lx * Math.cos(a) - lz * Math.sin(a), z: base.z + lx * Math.sin(a) + lz * Math.cos(a) };
}
// The DNA machine: put in 2 fossils, and it makes a dinosaur egg of your choice
function useDNAMachine() {
  if (state.bag.fossil < 2) return say("The DNA machine hums. A screen says: INSERT 2 FOSSILS TO MAKE AN EGG. (You have " + state.bag.fossil + ". Dig fossils up in the Desert: look for an X in the sand.)", 6);
  const list = Object.keys(PET_KINDS).filter(function (k) { return k !== "titan"; }).map(function (k) {
    return { id: k, name: PET_KINDS[k].name + " egg", words: PET_KINDS[k].power.split(".")[0] };
  });
  openChoice("Which dinosaur egg should the DNA machine make? (2 fossils)", list, function (kind) {
    state.bag.fossil -= 2;
    give(PET_KINDS[kind].egg, 1);
    sound(function () { playTone(0, 0.6, 200, 800, 0.06); playNoise(0.6, 1.2, 2000, 400, 0.15); playJingle(); });
    say("Whirr... beep... BING! The machine reads the DNA in your fossils, and a little door opens. Inside is a brand new " + PET_KINDS[kind].name + " egg! Hatch it in a nest box at home.", 7);
    save();
  });
}
// The gondola cabins go round and round: up one cable, round the wheel, down the other
const GONDOLA_LONG = (function () { let l = 0; for (let n = 1; n < GONDOLA.path.length; n++) l += Math.hypot(GONDOLA.path[n].x - GONDOLA.path[n - 1].x, GONDOLA.path[n].y - GONDOLA.path[n - 1].y, GONDOLA.path[n].z - GONDOLA.path[n - 1].z); return l; })();
function gondolaSpot(u) {
  // u from 0 to 2: 0..1 is going up (on one side), 1..2 is coming back (on the other side)
  const up = u < 1, k = up ? u : 2 - u;
  const p = alongPath(GONDOLA.path, k * GONDOLA_LONG);
  const s = up ? 2.2 : -2.2;
  return { x: p.x + gondola.side.x * s, y: p.y + 0.5, z: p.z + gondola.side.z * s };
}
let gondolaU = 0;
function rideGondola(fromTop) {
  if (cycloneStops("ride the gondola")) return;
  me.gondola = { t: 0, up: !fromTop, dur: 42 };
  zoom = false;
  sound(function () { playTone(0, 0.4, 600, 900, 0.05); });
  say("You climb the stairs and step into a little cabin. The doors slide shut, and up you go...", 4);
}
function updateGondola(dt) {
  const g = me.gondola;
  g.t += dt;
  const k = clamp(g.t / g.dur, 0, 1);
  const u = g.up ? k : 1 + k;
  const p = gondolaSpot(u);
  me.x = p.x; me.z = p.z; me.y = p.y - 2.6;
  const q = gondolaSpot(Math.min(1.999, u + 0.01));
  if (Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > 0.001) {
    let want = Math.atan2(-(q.x - p.x), -(q.z - p.z)), turn = want - me.yaw;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    if (g.t < 0.1) me.yaw = want; else me.yaw += turn * Math.min(1, dt);
  }
  const c = gondola.cabins[0];
  c.position.set(p.x, p.y, p.z);
  if (k >= 1) {
    const end = g.up ? GONDOLA.b : GONDOLA.a;
    me.gondola = null;
    me.x = end.x + 6; me.z = end.z + 6;
    say("The cabin glides into " + end.name + ", and you climb down the stairs. What a view!", 4);
  }
}
function drawGondola(dt) {
  if (genlabDNA) genlabDNA.rotation.y += dt * 0.5;
  gondolaU = (gondolaU + dt / 90) % 2;
  gondola.cabins.forEach(function (c, n) {
    if (n === 0 && me.gondola) return;
    const p = gondolaSpot((gondolaU + n / 3) % 2);
    c.position.set(p.x, p.y, p.z);
    c.rotation.z = Math.sin(wall * 0.8 + n) * 0.03;
  });
}
// The gyrosphere: drive it with W, A, S and D (Shift to go faster). Nothing can hurt you inside!
let gyroSpeed = 0;
function gyroHome() {
  const p = parkLocal(GYRO, 0, -7);
  return { x: p.x, z: p.z, yaw: Math.atan2(-(GYRO.x - p.x), -(GYRO.z - p.z)) + Math.PI };
}
function getInGyro() {
  me.gyro = true;
  gyroSpeed = 0;
  me.yaw = state.gyro.yaw;
  sound(function () { playTone(0, 0.5, 300, 700, 0.06); });
  if (!state.gyroed) say("You climb into the glass gyrosphere and the door hisses shut. W to roll, A and D to turn, Shift to go faster. Nothing can hurt you in here! Press E to get out.", 8);
  state.gyroed = true;
}
function gyroCanGo(x, z) {
  if (groundAt(x, z) < -0.3 || !groundFree(x, z) || !landLets(x, z) || onDock(x, z)) return false;
  for (const tree of treesNear(x, z)) if (Math.hypot(tree.x - x, tree.z - z) < tree.r + 1.5) return false;
  return Math.hypot(x - HOME.x, z - HOME.z) > 3.5;
}
function driveGyro(dt) {
  const gy = state.gyro;
  const throttle = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  const top = (keys.ShiftLeft || keys.ShiftRight) ? 14 : 9;
  gyroSpeed += throttle * 10 * dt;
  gyroSpeed -= gyroSpeed * (throttle ? 0.2 : 1.5) * dt;
  gyroSpeed = clamp(gyroSpeed, -5, top);
  gy.yaw += steer * 2 * dt;
  const x = gy.x - Math.sin(gy.yaw) * gyroSpeed * dt, z = gy.z - Math.cos(gy.yaw) * gyroSpeed * dt;
  if (gyroCanGo(x, z)) { gy.x = x; gy.z = z; }
  else if (Math.abs(gyroSpeed) > 2) { gyroSpeed = -gyroSpeed * 0.4; shake = 0.3; sound(function () { playTone(0, 0.15, 200, 100, 0.08); }); }
  else gyroSpeed = 0;
  gyroModel.userData.roll.rotation.x -= gyroSpeed * dt / 1.5;
  me.x = gy.x; me.z = gy.z;
  me.y = groundAt(gy.x, gy.z) + 1.6;
  me.yaw = gy.yaw;
  me.pitch = clamp(me.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 1.2 * dt, -1.3, 1.3);
  me.moving = Math.abs(gyroSpeed) > 0.5;
}
function drawGyro() {
  const gy = state.gyro;
  if (!gy) return;
  gyroModel.position.set(gy.x, groundAt(gy.x, gy.z) + 1.5, gy.z);
  gyroModel.rotation.y = gy.yaw;
  gyroModel.userData.roll.visible = !me.gyro;          // (the rolling rings would get in your way inside)
}

// ===== Monkeys that stay =====
// Press M and your monkey friends sit down and wait where they are. Press M again (or E beside one)
// to call them back.
function monkeyStays(m) {
  return !!(state.monkeyStay && state.monkeyStay[m.id]);
}
function toggleMonkeys() {
  const friends = monkeys.filter(monkeyFriend);
  if (!friends.length) return say("You have no monkey friends yet. Give a monkey in Monkey Woods 3 bananas!", 4);
  const followers = friends.filter(function (m) { return !monkeyStays(m); });
  if (followers.length) {
    for (const m of followers) {
      const spot = m.up ? homeSpot("foot") : { x: m.x, z: m.z };      // (ones on your deck wait at the foot of your tree)
      state.monkeyStay[m.id] = { x: spot.x + (m.up ? Math.cos(m.id) * 2 : 0), z: spot.z + (m.up ? Math.sin(m.id) * 2 : 0) };
    }
    sound(function () { playTone(0, 0.15, 700, 500, 0.05); });
    say(nameList(followers) + (followers.length > 1 ? " sit down and wait for you." : " sits down and waits for you.") + " (Press M to call them back.)", 4);
  } else {
    for (const m of friends) delete state.monkeyStay[m.id];
    sound(function () { playTone(0, 0.12, 900, 1400, 0.06); playTone(0.15, 0.12, 1100, 1600, 0.06); });
    say("You whistle, and " + nameList(friends) + (friends.length > 1 ? " come" : " comes") + " running back to you!", 4);
  }
  save();
}
function nameList(list) {
  const names = list.map(function (m) { return m.name; });
  return names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
}

// ----- Zip line stations -----
function zipCostWords(cost) {
  return Object.keys(cost).map(function (type) {
    const name = type === "wire" ? "electrical wire" : type === "stone" ? "stones" : type === "rope" ? (cost[type] > 1 ? "ropes" : "rope") : ITEMS[type].name.toLowerCase();
    return cost[type] + " " + name;
  }).join(", ");
}
function buildZipStation(st) {
  const cost = zipCost(st);
  if (!canPay(cost)) {
    const short = Object.keys(cost).filter(function (type) { return state.bag[type] < cost[type]; });
    return say("To build the " + st.name + " zip line station you need " + zipCostWords(cost) + ". You're short of " + short.map(function (type) { return type === "wire" ? "electrical wire (look in the old monorail stations)" : ITEMS[type].name.toLowerCase(); }).join(", ") + ".", 7);
  }
  for (const type in cost) state.bag[type] -= cost[type];
  state.zips[st.id] = true;
  rebuildHome();
  soundChop();
  sound(function () { playNoise(0.2, 0.1, 900, 300, 0.25); playNoise(0.45, 0.1, 900, 300, 0.25); playJingle(); });
  say("You hammer, saw and tie knots... and up goes the " + st.name + " zip line station, on tall stilts, with a cable all the way to the Sky Lodge! Climb up to zip back.", 7);
  save();
}
function zipToStation(st) {
  if (cycloneStops("ride the zip line")) return;
  const a = lodgeZipTop(), top = zipStationTop(st);
  const turn = Math.atan2(HOME.x + LODGE.x - st.x, HOME.z + LODGE.z - st.z);
  zipFromTo(a, top, "ground", function () {
    // Down the ladder, to the ground behind the station
    me.x = st.x - Math.sin(turn) * 3.4;
    me.z = st.z - Math.cos(turn) * 3.4;
    me.yaw = turn;
    say("You whizz into the " + st.name + " station and climb down the ladder.", 4);
  });
  say("WHEEEEEE! Off to " + st.name + "!", 3);
}
function zipBackToLodge(st) {
  zipFromTo(zipStationTop(st), lodgeZipTop(), "lodge", function () {
    say("The motor pulls you all the way back up to the Sky Lodge!", 4);
  });
  say("You climb the ladder, clip on, and the motor starts to whirr...", 3);
}
// Trees right under a zip line cable are cleared away, so you don't crash into the leaves
function zipCleared(tree) {
  if (!state.zips) return false;
  const b = lodgeZipTop();
  for (const st of ZIP_STATIONS) {
    if (!state.zips[st.id]) continue;
    const a = zipStationTop(st);
    const dx = b.x - a.x, dz = b.z - a.z;
    const t = clamp(((tree.x - a.x) * dx + (tree.z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    if (Math.hypot(tree.x - a.x - dx * t, tree.z - a.z - dz * t) < tree.wide + 2.5) return true;
  }
  return false;
}
function clearZipTrees() {
  for (const tree of trees) {
    const gone = state.chopped.includes(tree.slot) || zipCleared(tree) || campCleared(tree);
    if (tree.gone !== gone) {
      tree.gone = gone;
      drawTree(tree);
    }
  }
}
// On the Sky Lodge: if you have stations, a window asks where you want to go
function chooseZip() {
  const built = ZIP_STATIONS.filter(function (st) { return state.zips[st.id]; });
  if (!built.length) return startZip();
  const list = [{ id: "forest", name: "Down to the forest", words: "The zip line you've always had" }].concat(built.map(function (st) {
    return { id: st.id, name: st.name, words: Math.round(Math.hypot(st.x - me.x, st.z - me.z)) + " metres away" };
  }));
  openChoice("Where do you want to zip to?", list, function (id) {
    if (id === "forest") startZip();
    else zipToStation(ZIP_STATIONS[Number(id)]);
  });
}
// A window with a list of places to go (for the zip lines and the monorail). Number keys pick one.
let choiceDone = null;
function openChoice(title, list, done) {
  choiceDone = done;
  mode = "zips";
  for (const code in keys) keys[code] = false;
  el("zip-title").textContent = title;
  el("zip-list").innerHTML = list.map(function (one, n) {
    return '<button data-zip="' + one.id + '"><b>' + (n + 1) + ". " + one.name + "</b><br>" + one.words + "</button>";
  }).join("");
  el("zips").hidden = false;
  if (document.exitPointerLock) document.exitPointerLock();
}
function pickZip(id) {
  el("zips").hidden = true;
  mode = "play";
  if (document.activeElement) document.activeElement.blur();
  const done = choiceDone;
  choiceDone = null;
  if (id === null || id === undefined || !done) return;
  done(id);
}
el("zip-list").addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (button) pickZip(button.dataset.zip);
});
el("zip-cancel").addEventListener("click", function () { pickZip(null); });
window.addEventListener("keydown", function (e) {
  if (mode !== "zips") return;
  e.stopImmediatePropagation();
  if (e.code === "Escape" || e.code === "KeyE") return pickZip(null);
  const digit = /^(Digit|Numpad)([1-9])$/.exec(e.code);
  const n = digit ? Number(digit[2]) - 1 : -1;
  const buttons = document.querySelectorAll("#zip-list button");
  if (n >= 0 && n < buttons.length) pickZip(buttons[n].dataset.zip);
});

// ----- The rooms -----
// What E does in each room, when you stand at the oven, the chest, a board and so on
function roomActions(offer) {
  const room = roomAt(me.x, me.z);
  if (!room) return;
  const spot = function (turn, far) { const s = roomSpot(room, turn, far); return { x: HOME.x + s.x, z: HOME.z + s.z }; };
  if (room.id === "kitchen") {
    offer(gap(me, spot(Math.PI, 1.5)), 1.3, "Bake berry pies (4 berries make 1 hot meal)", function () {
      const pies = Math.floor(state.bag.berry / 4);
      if (!pies) return say("You need at least 4 berries to bake a pie.", 3);
      state.bag.berry -= pies * 4;
      give("meal", pies);
      soundMake();
      say("Mmm! You bake " + pies + " berry pie" + (pies > 1 ? "s" : "") + ". Press Q to eat.", 4);
    });
  } else if (room.id === "store") {
    offer(gap(me, spot(Math.PI, 1.5)), 1.3, "Put everything in the chest (it's safe there)", function () {
      let count = 0;
      for (const type in state.bag) {
        if (!state.bag[type]) continue;
        state.chest[type] = (state.chest[type] || 0) + state.bag[type];
        count += state.bag[type];
        state.bag[type] = 0;
      }
      soundPick();
      say(count ? "You pack " + count + " things into the chest. Nothing can take them from there." : "Your bag is already empty.", 3);
      save();
    });
    offer(gap(me, spot(Math.PI / 2, 1.5)), 1.2, "Take everything out of the chest", function () {
      let count = 0;
      for (const type in state.chest) {
        state.bag[type] = (state.bag[type] || 0) + state.chest[type];
        count += state.chest[type];
      }
      state.chest = {};
      soundPick();
      say(count ? "You take " + count + " things out of the chest." : "The chest is empty.", 3);
      save();
    });
  } else if (room.id === "den") {
    offer(gap(me, spot(Math.PI, 1.6)), 1.3, "Look at the pet board", function () {
      if (!state.pets.length) return showCard("THE PET BOARD\n\nNo pets yet! Hatch an egg in a nest box.");
      const lines = state.pets.map(function (p) {
        const kind = PET_KINDS[p.kind];
        return p.name + " the " + kind.name + ": " + (p.grow >= 1 ? "grown up" : Math.round(p.grow * 100) + "% grown") + (RAPTOR_KINDS.some(function (k) { return petIs(p, k); }) ? ", knows " + p.skill + " trick" + (p.skill === 1 ? "" : "s") : "");
      });
      const counts = Object.keys(PET_KINDS).map(function (kind) { return PET_KINDS[kind].name + "s " + kindCount(kind) + "/" + PET_KINDS[kind].max; });
      showCard("THE PET BOARD\n\n" + lines.join("\n") + "\n\n" + counts.join(", "));
    });
  } else if (room.id === "trophy") {
    offer(gap(me, spot(Math.PI / 2, 1.6)), 1.3, "Look at the trophy board", function () {
      const kinds = Object.keys(PET_KINDS).filter(function (kind) { return state.pets.some(function (p) { return p.kind === kind; }); });
      showCard("THE TROPHY BOARD\n\nJobs done: " + state.goal + " of " + GOALS.length + " (a golden cup for each)\nNights on the island: " + state.nights + "\nPets: " + state.pets.length + (kinds.length ? " (" + kinds.map(function (kind) { return PET_KINDS[kind].name; }).join(", ") + ")" : "") + "\nFood gathered: " + (state.got.berry + state.got.fish + state.got.egg) + "\nWood chopped: " + state.got.wood + "\nMeals cooked: " + state.cooked);
    });
  }
}

// The barn: lock all your dinosaurs in to sleep, or let them out again
function toggleBarn() {
  if (state.locked) {
    state.locked = false;
    for (const d of dinos) {
      if (d.isPet) {
        d.x = HOME.x + BARN.door.x - 1 - Math.random() * 2;
        d.z = HOME.z + BARN.door.z + (Math.random() - 0.5) * 4;
      }
    }
    say("You swing the big doors open. Your dinosaurs stretch, yawn, and come trotting out!", 4);
  } else {
    if (!state.pets.length) return say("The barn is empty. Hatch some pets first!", 3);
    state.locked = true;
    me.riding = null;
    // (if you're standing inside the barn, you step back out before the doors shut)
    if (Math.abs(me.x - HOME.x - BARN.x) < BARN.w / 2 + 0.5 && Math.abs(me.z - HOME.z - BARN.z) < BARN.d / 2 + 0.5) {
      me.x = HOME.x + BARN.door.x - 1;
      me.z = HOME.z + BARN.door.z;
    }
    for (const d of dinos) {
      if (d.isPet) {
        d.course = undefined;
        d.goal = null;
      }
    }
    say("Your dinosaurs troop into the barn, curl up in the hay, and fall fast asleep. You bolt the doors. They are safe in there.", 6);
  }
  sound(function () { playNoise(0, 0.5, 300, 120, 0.2); });
  rebuildHome();
  save();
}

// R: tell your raptors to stay, or call them back (once one has learnt STAY)
function toggleStay() {
  if (!state.pets.some(function (p) { return p.skill >= 1; })) return say("Teach a raptor to STAY in the training yard first.", 3);
  state.stay = !state.stay;
  soundWhistle();
  say(state.stay ? "\"Stay!\" Your raptors sit and wait right where they are." : "\"Here!\" Your raptors come running.", 3);
}

// G: send your fully trained raptors after the nearest dangerous creature
function sendPack() {
  if (state.locked) return say("Your raptors are asleep in the barn.", 3);
  const pack = dinos.filter(function (d) { return d.isPet && state.pets[d.pet].skill >= 3 && state.pets[d.pet].grow >= 1 && d.course === undefined; });
  if (!pack.length) return say("Teach a raptor all three tricks in the training yard first.", 3);
  if (state.time < packReady) return say("Your raptors are getting their breath back.", 2);
  const names = pack.map(function (d) { return state.pets[d.pet].name; }).join(" and ");
  const diving = flyers.find(function (f) { return (f.mode === "dive" || f.mode === "climb") && gap(f, me) < 35; });
  if (diving) {
    scareFlyer(diving, 15);
    packReady = state.time + 15;
    soundGrowl();
    return say("Go get them! " + names + " leap and snap, and the pterosaur flees!", 4);
  }
  let target = null;
  let best = 45;
  let rexNear = false;
  for (const d of dinos) {
    if (d.isPet || !["hunter", "spitter", "grumpy", "thief"].includes(d.herd.act)) continue;
    const far = gap(d, me);
    if (far > best || state.time < d.fleeUntil) continue;
    if (d.kind === "rex" && pack.length < 3) {
      rexNear = true;
      continue;
    }
    target = d;
    best = far;
  }
  if (!target) return say(rexNear ? "Your raptors won't go near the T. rex. Not unless there are three of them!" : "There is nothing dangerous nearby.", 3);
  packReady = state.time + 15;
  for (const d of pack) {
    d.goal = { x: target.x, z: target.z };
    d.goalUntil = state.time + 7;
  }
  scare(target, pack[0], 40);
  soundGrowl();
  say("Go get them! " + names + " chase" + (pack.length > 1 ? "" : "s") + " the " + SPECIES[target.kind].name + " away!", 4);
}

function blowHorn() {
  if (!state.built.horn) return;
  if (state.time < state.hornAt) return say("You are out of breath. Wait a little.", 2);
  state.hornAt = state.time + 60;
  soundHorn();
  let count = 0;
  for (const f of flyers) {
    if (gap(f, me) < 150 && f.mode !== "flee") {
      scareFlyer(f, 30);
      count++;
    }
  }
  for (const d of dinos) {
    if ((d.herd.act === "hunter" || d.herd.act === "spitter") && gap(d, me) < 110) {
      scare(d, me, 30);
      count++;
    }
  }
  say(count ? "HOOOOONK! " + count + " creature" + (count > 1 ? "s run" : " runs") + " (and fly) for the hills." : "HOOOOONK! The sound rolls across the island.", 4);
}

// Work out what E would do right now: the nearest thing you can use
function findNear() {
  let best = null;
  let bestFar = 99;
  function offer(far, reach, text, act) {
    if (far < reach && far < bestFar) {
      best = { text: text, act: act };
      bestFar = far;
    }
  }
  const tod = timeOfDay();
  if (thrown && !thrown.returning) {
    // While your spear is thrown, E calls it back (wherever you are)
    offer(0, 1, "Call your spear back", recallSpear);
    return best;
  }
  if (me.jet) {
    offer(0, 1, "Land and climb out of the jet", leaveJet);
    return best;
  }
  if (me.driving) {
    offer(0, 1, "Get out of the jeep", getOutOfJeep);
    return best;
  }
  if (me.under) {
    underOffers(offer);
    return best;
  }
  if (me.gondola) {
    offer(0, 1, "(Enjoy the view!)", function () { say("You're riding the gondola. Look down at the aviary and the stadium!", 3); });
    return best;
  }
  if (me.gyro) {
    offer(0, 1, "Climb out of the gyrosphere", function () {
      me.gyro = false;
      gyroSpeed = 0;
      me.x = state.gyro.x + Math.cos(state.gyro.yaw) * 2.2;
      me.z = state.gyro.z - Math.sin(state.gyro.yaw) * 2.2;
      say("The door hisses open, and you climb out of the gyrosphere.", 3);
      save();
    });
    return best;
  }
  if (me.boat) {
    // In the boat: get out on to the dock or a beach (or dive in, with Turbo fins)
    const out = boatExit();
    if (out) offer(0, 1, out.dock ? "Climb out on to the dock" : "Jump out on to the beach", function () { getOutOfBoat(out.x, out.z, out.dock ? "You tie the boat up and climb out on to the dock." : "You jump out on to the beach."); });
    else if (state.fins) offer(0, 1, "Dive into the sea (with your Turbo fins)", function () { getOutOfBoat(state.boat.x + Math.cos(state.boat.yaw) * 2.5, state.boat.z - Math.sin(state.boat.yaw) * 2.5, "SPLASH! You dive over the side of the boat."); });
    else offer(0, 1, "(Steer to the dock or a beach to get out)", function () { say("Steer the boat to the dock or to a beach to get out.", 3); });
    return best;
  }
  if (me.riding !== null) {
    // Riding: E gets you off again
    const p = state.pets[me.riding];
    offer(0, 1, "Get off " + p.name, function () {
      me.riding = null;
      me.x += Math.cos(me.yaw) * 1.6;
      me.z -= Math.sin(me.yaw) * 1.6;
    });
    return best;
  }
  if (me.grand) {
    grandActions(offer, tod);
    return best;
  }
  if (me.high) {
    offer(gap(me, homeSpot("lookoutTop")), 1.4, "Climb down to your treehouse", function () {
      me.high = false;
      zoom = false;
      const foot = homeSpot("climb");
      me.x = foot.x;
      me.z = foot.z;
      me.yaw = 0;
    });
    offer(gap(me, homeSpot("scope")), 1.5, zoom ? "Stop looking through the telescope" : "Look through the telescope", function () {
      zoom = !zoom;
      if (zoom) {
        state.scoped = true;
        say("Through the telescope you can see right across the island. Turn to look around. Move to stop.", 5);
      }
    });
    return best;
  }
  if (me.up) {
    if (state.built.lookout) {
      offer(gap(me, homeSpot("climb")), 1.4, "Climb up to the lookout", function () {
        me.high = true;
        const top = homeSpot("lookoutTop");
        me.x = top.x;
        me.z = top.z;
        me.yaw = Math.PI;
        if (!state.climbed) say("Up and up the ladder, through the roof and the leaves, and out on to the very top of the tree! Press E at the telescope to see far away.", 8);
        state.climbed = true;
        sound(function () { playNoise(0, 0.3, 600, 300, 0.1); });
        checkGoals();
      });
    }
    if (state.built.bridge) {
      for (let n = 0; n < 3; n++) {
        const spot = hatchSpot(n);
        const egg = eggInBag();
        offer(gap(me, { x: HOME.x + spot.x, z: HOME.z + spot.z }), 1.5, n < state.hatchEggs.length ? "This egg will hatch in the morning" : raptorCount() >= MAX_PETS ? "The hatchery (you have " + MAX_PETS + " pets: that's plenty!)" : egg ? eggOfferWords("the hatchery") : "A hatchery nest box " + noEggWords(), function () {
          if (n < state.hatchEggs.length || raptorCount() >= MAX_PETS || !egg) return;
          chooseEgg(function (egg) {           // (if you have more than one kind, you pick which)
            state.bag[egg]--;
            state.hatchEggs.push(egg);
            rebuildHome();
            soundMake();
            say("The " + eggWords(egg) + " is snug in the hatchery. It will hatch in the morning.", 4);
          });
        });
      }
    }
    roomActions(offer);
    if (state.built.grand) {
      const st = { x: HOME.x + GRAND.stairs.x, z: HOME.z + GRAND.stairs.z };
      offer(gap(me, st), 1.6, "Go up the stairs to your Grand Treehouse", function () { useStairs(true); });
    }
    offer(gap(me, homeSpot("top")), 1.5, "Climb down", function () {
      me.up = false;
      const foot = homeSpot("foot");
      me.x = foot.x;
      me.z = foot.z + 2.2;
    });
    if (state.design.extras.slide) {
      offer(gap(me, homeSpot("slideTop")), 1.5, "Slide down!", function () {
        me.up = false;
        const foot = homeSpot("slideFoot");
        me.x = foot.x;
        me.z = foot.z;
        me.yaw = Math.PI / 2;
        sound(function () { playTone(0, 0.5, 900, 300, 0.15); });
        say("Wheeeee!", 2);
      });
    }
    offer(gap(me, homeSpot("hammock")), 1.6, tod > DUSK ? "Sleep until morning" : "Your hammock (come back when it is getting dark)", function () {
      if (timeOfDay() > DUSK) sleep();
      else say("You are not sleepy yet. Come back when the sun is going down.", 3);
    });
    offer(gap(me, homeSpot("bench")), 1.6, "Use your workbench", openMake);
    if (state.built.fire) offer(gap(me, homeSpot("fire")), 1.9, "Cook your fish and eggs", cook);
    if (state.built.nest) {
      const egg = eggInBag();
      offer(gap(me, homeSpot("nest")), 1.9, state.nestEgg ? "The egg will hatch in the morning" : raptorCount() >= MAX_PETS ? "The nest box (you have " + MAX_PETS + " pets: that's plenty!)" : egg ? eggOfferWords("the nest box") : "The nest box " + noEggWords(), function () {
        if (state.nestEgg || !egg || raptorCount() >= MAX_PETS) return;
        chooseEgg(function (egg) {             // (if you have more than one kind, you pick which)
          state.bag[egg]--;
          state.nestEgg = egg;
          rebuildHome();
          soundMake();
          say("The " + eggWords(egg) + " is snug in its nest. It will hatch in the morning.", 4);
        });
      });
    }
    if (window.mainStreetOffers) mainStreetOffers(offer);     // (the Metal Dome's hologram computer and teleporter)
    return best;
  }
  // Monkeys: give a wild one bananas to make friends, or play with a friend
  const monkey = monkeys.reduce(function (best, m) { return !best || gap(m, me) < gap(best, me) ? m : best; }, null);
  if (monkey && !monkey.up) {
    const trust = state.monkeys[monkey.id] || 0;
    if (monkeyFriend(monkey) && monkeyStays(monkey)) offer(gap(me, monkey), 2.4, "Call " + monkey.name + " to follow you again", function () { delete state.monkeyStay[monkey.id]; say(monkey.name + " jumps up and scampers after you!", 3); save(); });
    else offer(gap(me, monkey), 2.4, monkeyFriend(monkey) ? "Play with " + monkey.name + " (M: tell your monkeys to stay)" : state.bag.banana ? "Give " + monkey.name + " a banana (" + trust + " of " + MONKEY_TRUST + " to be friends)" : monkey.name + " the monkey wants a banana", function () { feedMonkey(monkey); });
  }
  // The radio tower, and Builder Bea
  offer(gap(me, RADIO_SET), 1.8, state.radio === "broken" ? "The old radio (it's broken)" : state.radio === "fixed" ? "Use the radio" : "The radio (you called Builder Bea)", useRadio);
  if (beaModels) offer(gap(me, beaSpot()), 2.2, "Talk to Builder Bea", talkToBea);
  // Logs from trees that stampedes knocked over
  state.logs.forEach(function (log, n) {
    const end = { x: log.x + Math.cos(log.dir) * log.high * 0.5, z: log.z + Math.sin(log.dir) * log.high * 0.5 };
    offer(Math.min(gap(me, log), gap(me, end)), 2.5, "Chop up the fallen tree (wood +3)", function () { chopLog(n); });
  });
  // The Genetics Lab's DNA machine, the gondola stations, and your gyrosphere
  if (!me.up) {
    offer(gap(me, parkLocal(GENLAB, 0, -1)) - 1.2, 2.2, "Use the DNA machine (2 fossils make a dinosaur egg)", useDNAMachine);
    offer(gap(me, GONDOLA.a), 6.5, "Ride the gondola up to the Summit Station", function () { rideGondola(false); });
    offer(gap(me, GONDOLA.b), 6.5, "Ride the gondola back down to the Gondola Station", function () { rideGondola(true); });
    if (state.gyro) offer(gap(me, state.gyro) - 1.5, 2.2, "Drive the gyrosphere", getInGyro);
  }
  // Treetop Dock: the motorboat, and fishing off the end
  if (!me.up) {
    if (state.boat) offer(gap(me, state.boat) - 1.5, 3.2, "Drive the motorboat", getInBoat);
    if (!me.fishing) offer(gap(me, dockSpot(DOCK.long - 0.8, 0)), 3, "Fish off the end of the dock", goFishing);
  }
  // Lost Park: the carousel, the baby dinosaurs, and the ice cream stand
  if (!me.carousel) offer(gap(me, CAROUSEL) - CAROUSEL.r, 2, "Ride the Dino Carousel", rideCarousel);
  for (const b of babies) offer(gap(me, b), 1.8, "Pet the baby " + b.name, function () { petBaby(b); });
  offer(gap(me, ICECREAM), 2.6, "Make an ice cream (2 berries)", function () {
    if (state.bag.berry < 2) return say("The old ice cream machine still works! Put in 2 berries and it makes berry ice cream.", 4);
    state.bag.berry -= 2;
    state.food = Math.min(100, state.food + 30);
    sound(function () { playNoise(0, 0.6, 1200, 600, 0.08); playTone(0.7, 0.15, 900, 1200, 0.05); });
    say("Whirr, whirr... the old machine squirts out a big swirly berry ice cream. Mmmm! (Food +30)", 4);
  });
  // Feeding the mosasaur
  const feedAt = stadiumSpot(STADIUM.feedTurn, 1.05);
  offer(gap(me, feedAt), 3, state.bag.fish ? "Feed the mosasaur a fish (you have " + state.bag.fish + ")" : "Feed the mosasaur (you need a fish)", feedMosasaur);
  // The monorail: fix it at a control panel, call it, and ride it
  MONORAIL.forEach(function (st, i) {
    const far = gap(me, st);
    if (far > MONO_R + 2) return;
    const panel = monoWorld(st, 2.5, -2.6);
    if (state.mono !== "fixed") {
      offer(gap(me, panel), 1.8, "Fix the monorail (" + monoCostWords() + ")", fixMonorail);
    } else if (monoMove) {
      offer(far, 9, "The monorail is on its way...", function () { say("Wait for it... here it comes!", 2); });
    } else if (state.monoAt === i) {
      offer(far, 9, "Ride the monorail", function () { chooseTrain(i); });
    } else {
      offer(gap(me, panel), 2.5, "Call the monorail (it's at " + MONORAIL[state.monoAt].name.split(": ")[1] + ")", function () { callMonorail(i); });
    }
  });
  // Zip line stations: build one, or climb up and zip back to the Sky Lodge
  for (const st of ZIP_STATIONS) {
    const far = gap(me, st);
    if (far > 6) continue;
    if (state.zips[st.id]) offer(far, 3.6, "Climb up and zip back to the Sky Lodge", function () { zipBackToLodge(st); });
    else if (state.lodge === "done") offer(far, 2.6, "Build a zip line station here (" + zipCostWords(zipCost(st)) + ")", function () { buildZipStation(st); });
  }
  // The old jeep, and your bird scarers
  offer(gap(me, state.jeep) - 1.6, 1.6, state.jeep.fixed ? "Drive the jeep" : "The old jeep (it's broken down)", state.jeep.fixed ? getInJeep : fixJeep);
  state.scarers.forEach(function (spot, n) {
    offer(gap(me, spot), 1.6, "Take down the bird scarer", function () {
      state.scarers.splice(n, 1);
      give("scarer", 1);
      drawScarers();
      soundPick();
      save();
    });
  });
  if (state.built.barn) {
    offer(gap(me, { x: HOME.x + BARN.door.x, z: HOME.z + BARN.door.z }), 2.6, state.locked ? "Open the barn and let your dinosaurs out" : state.pets.length ? "Lock your dinosaurs in the barn for the night" : "The dino barn (it's empty)", toggleBarn);
  }
  offer(gap(me, homeSpot("foot")), 3.2, "Climb up to your treehouse", function () {
    me.up = true;
    const top = homeSpot("top");
    me.x = top.x;
    me.z = top.z;
    me.yaw = Math.PI / 2;
  });
  if (state.design.extras.swing) {
    offer(gap(me, { x: HOME.x - 3.9, z: HOME.z + 4.3 }), 1.8, "Have a swing", function () {
      swingUntil = wall + 5;
      say("Wheeeee!", 2);
    });
  }
  for (const d of dinos) {
    if (d.isPet && state.locked) continue;
    // (Your hungry pets come first)
    if (d.isPet && petHungry(state.pets[d.pet])) offer(gap(me, d) - 2.6, 1.6, "Feed " + state.pets[d.pet].name, function () { feedPet(state.pets[d.pet]); });
    else if (d.isPet && ["galli", "titan", "utah"].some(function (k) { return petIs(state.pets[d.pet], k); }) && state.pets[d.pet].grow >= 1 && d.course === undefined) {
      offer(gap(me, d) - 2, 1.4, "Ride " + state.pets[d.pet].name, function () {
        me.riding = d.pet;
        me.x = d.x;
        me.z = d.z;
        if (!state.rode) say("You climb on to " + state.pets[d.pet].name + "'s back. Hold Shift to gallop! Press E to get off.", 6);
        state.rode = true;
      });
    }
  }
  if (state.built.yard) {
    const post = yardPost();
    offer(gap(me, { x: HOME.x + post.x, z: HOME.z + post.z }) - 0.5, 1.6, "Train your raptor (it costs a treat)", trainRaptor);
  }
  if (window.owenOffers) owenOffers(offer);
  if (window.trucksOffers) trucksOffers(offer);
  if (window.mainStreetOffers) mainStreetOffers(offer);   // (Lost Park Main Street, and the Metal Dome: see mainstreet.js)
  if (window.jetOffers) jetOffers(offer);                 // (the crashed jet: see jet.js)
  // The secret hatches into the tunnels (you have to be standing right on one to notice it!)
  if (!me.up) {
    for (const id in UNDER_NODES) {
      const n = UNDER_NODES[id];
      if (n.hatch) offer(gap(me, n), 1.1, state.hatches[id] ? "Climb down into the tunnels" : "Hmm... there's a rusty hatch hidden here! Open it", function () { climbDown(id); });
    }
  }
  for (const type in finds) {
    for (const find of finds[type]) {
      if (find.under || find.back > state.time) continue;
      offer(gap(me, find), type === "fish" ? 4.4 : 2.5, FINDS[type].word, function () { take(type, find); });
    }
  }
  if (state.tools.axe) {
    for (const tree of treesNear(me.x, me.z)) {
      if (tree.kind) continue;           // (pines, cacti and rocks in the new lands can't be chopped)
      // Only a tree you are facing
      let turn = Math.atan2(-(tree.x - me.x), -(tree.z - me.z)) - me.yaw;
      while (turn > Math.PI) turn -= Math.PI * 2;
      while (turn < -Math.PI) turn += Math.PI * 2;
      if (Math.abs(turn) < 0.8) offer(gap(me, tree) - tree.r + 0.6, 2.6, "Chop the tree (" + (3 - (tree.hits || 0)) + " more)", function () { chop(tree); });
    }
  }
  return best;
}

// Space: jab with your spear at the nearest dinosaur in front of you
function jab() {
  if (!state.tools.spear) return say("You have nothing to fight with. Make a spear at your workbench.", 3);
  if (thrown) return say(thrown.returning ? "Your spear is on its way back!" : "You threw your spear! Press E to call it back.", 3);
  if (state.time < jabReady) return;
  jabReady = state.time + 0.45;
  jabAt = wall;
  sound(function () { playNoise(0, 0.08, 2000, 800, 0.12); });
  if (jabRaider()) return;            // (poking a dinosaur hunter)
  if (jabLocusts()) return;           // (swiping through a swarm of locusts)
  // A pterosaur swooping close by?
  for (const f of flyers) {
    let turn = Math.atan2(-(f.x - me.x), -(f.z - me.z)) - me.yaw;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    if (Math.hypot(f.x - me.x, f.y - me.y, f.z - me.z) < 4 && (Math.abs(turn) < 1.1 || gap(f, me) < 1.2) && f.mode !== "flee") {
      scareFlyer(f, 15);
      soundScreech();
      say("Got it! The pterosaur screeches and flaps away.", 3);
      return;
    }
  }
  let hit = null;
  let hitFar = 99;
  for (const d of dinos) {
    if (d.isPet || d.gone) continue;
    const far = gap(d, me) - SPECIES[d.kind].size * 0.22;
    let turn = Math.atan2(-(d.x - me.x), -(d.z - me.z)) - me.yaw;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    if (far < 3.3 && Math.abs(turn) < 0.9 && far < hitFar) {
      hit = d;
      hitFar = far;
    }
  }
  if (!hit || me.up) return;
  spearHit(hit);
}

// What happens when your spear hits a dinosaur (jabbed, or thrown)
function spearHit(hit) {
  const name = SPECIES[hit.kind].name;
  const fire = !!state.tools.flamespear;
  if (fire) sound(function () { playNoise(0, 0.4, 1800, 600, 0.18); });
  if (hit.kind === "rex") {
    if (!fire) return say("The spear just bounces off the T. rex!", 3);
    scare(hit, me, 25);
    soundRoar();
    return say("The flames singe the T. rex's nose! It roars, and stomps away from the fire!", 4);
  }
  if (fire && hit.herd.act !== "hunter") {
    scare(hit, me, 30);
    return say("Sizzle! The " + name + " yelps at the flames and runs away!", 3);
  }
  if (hit.herd.act === "hunter") {
    hit.hp -= (state.tools.obspear ? 2 : 1) + (fire ? 1 : 0);          // (the obsidian spear counts double, and fire burns too)
    if (fire && hit.hp > 0) {
      hit.hp = Math.max(0, hit.hp);
      hit.stun = 0.9;
      scare(hit, me, 12);
      soundGrowl();
      return say("Sizzle! The " + name + " leaps back from the flames! " + (hit.hp === 1 ? "One more hit should see it off." : hit.hp + " more hits should see it off."), 3);
    }
    hit.hp = Math.max(0, hit.hp);
    hit.stun = 0.9;
    soundGrowl();
    if (hit.hp <= 0) {
      hit.hp = hit.herd.hp || 2;
      scare(hit, me, 40);
      say("The " + name + " has had enough, and runs!", 3);
    } else {
      say("A hit! " + (hit.hp === 1 ? "One more should see it off." : hit.hp + " more should see it off."), 2);
    }
  } else if (hit.herd.act === "grumpy") {
    hit.warn = 9;
    say("Now the " + name + " is really cross!", 3);
  } else {
    scare(hit, me, hit.herd.act === "calm" ? 4 : 18);
    say("The " + name + " runs away.", 2);
  }
}

// ===== 6a. Throwing your spear =====
// F throws it the way you are looking. It flies in a curve and hurts whatever it hits,
// just like a jab. Then press E, and it flies straight back into your hand.
let thrown = null;            // your spear when it is not in your hand: { x, y, z, vx, vy, vz, landed }
const flyingSpear = new THREE.Group();
piece(flyingSpear, new THREE.CylinderGeometry(0.03, 0.035, 1.9, 6), paint(0x8a6238), 0, 0, 0).rotation.x = Math.PI / 2;
piece(flyingSpear, new THREE.ConeGeometry(0.07, 0.3, 5), paint(0x9a9a9e), 0, 0, -1.05).rotation.x = -Math.PI / 2;
flyingSpear.rotation.order = "YXZ";
const flyingFire = new THREE.Group();
flyingFire.position.z = -1.2;
for (const [colour, n] of [[0xff5a1a, 0], [0xffa02a, 1], [0xffe14a, 2]]) piece(flyingFire, new THREE.ConeGeometry(0.1 - n * 0.02, 0.45 - n * 0.1, 6), bright(colour), 0, 0.12, 0).castShadow = false;
flyingFire.rotation.x = -Math.PI / 2;
flyingSpear.add(flyingFire);
flyingSpear.visible = false;
scene.add(flyingSpear);

function throwSpear() {
  if (!state.tools.spear) return say("You have no spear to throw. Make one at your workbench.", 3);
  if (thrown) return say(thrown.returning ? "Your spear is on its way back!" : "Your spear is already thrown! Press E to call it back.", 3);
  if (me.driving) return say("You can't throw your spear from the jeep.", 2);
  const ahead = Math.cos(me.pitch);
  thrown = { x: me.x, y: me.y - 0.15, z: me.z, vx: -Math.sin(me.yaw) * ahead * 26, vy: Math.sin(me.pitch) * 26 + 1.2, vz: -Math.cos(me.yaw) * ahead * 26, landed: false, deck: false };
  jabAt = wall;
  sound(function () { playNoise(0, 0.25, 1600, 500, 0.15); });
}

// E calls your spear back
function recallSpear() {
  if (!thrown || thrown.returning) return;
  thrown.returning = true;
  thrown.landed = false;
  sound(function () { playTone(0, 0.3, 500, 1100, 0.12); });
}

function updateThrown(dt) {
  const s = thrown;
  if (s && s.returning) {
    // Flying home, straight to your hand
    const dx = me.x - s.x, dy = me.y - 0.3 - s.y, dz = me.z - s.z;
    const far = Math.hypot(dx, dy, dz);
    const step = Math.min(far, 40 * dt);
    s.vx = dx / far * 40;
    s.vy = dy / far * 40;
    s.vz = dz / far * 40;
    s.x += dx / far * step;
    s.y += dy / far * step;
    s.z += dz / far * step;
    if (far - step < 0.8) {
      thrown = null;
      soundPick();
    }
    return;
  }
  if (!s || s.landed) return;
  for (let step = 0; step < 3; step++) {          // (three small steps, so it can't fly straight through a dinosaur)
    const t = dt / 3;
    s.vy -= 14 * t;
    s.x += s.vx * t;
    s.y += s.vy * t;
    s.z += s.vz * t;
    // A pterosaur?
    for (const f of flyers) {
      if (f.mode !== "flee" && Math.hypot(f.x - s.x, f.y - s.y, f.z - s.z) < 2.5) {
        scareFlyer(f, 20);
        soundScreech();
        say("Your spear clips the pterosaur's wing! It screeches and flaps away.", 3);
        return drop(s);
      }
    }
    // A dinosaur?
    for (const d of dinos) {
      if (d.isPet) continue;
      const size = SPECIES[d.kind].size;
      if (Math.hypot(d.x - s.x, d.z - s.z) < size * 0.22 + 0.9 && s.y > d.y - 0.3 && s.y < d.y + size * 0.55 + 0.8) {
        spearHit(d);
        return drop(s);
      }
    }
    // A tree, or an old wall?
    if (blockedAt(s.x, s.z, 0.05) || treesNear(s.x, s.z).some(function (tree) { return Math.hypot(tree.x - s.x, tree.z - s.z) < tree.r + 0.15 && s.y < tree.y + (tree.high || 6); })) {
      sound(function () { playNoise(0, 0.1, 600, 300, 0.2); });
      return drop(s);
    }
    // The treehouse floor, or the ground
    const onDeck = Math.hypot(s.x - HOME.x, s.z - HOME.z) < DECK_R - 0.4 && s.vy < 0 && s.y < homeY + DECK + 0.3 && s.y > homeY + DECK - 0.6;
    if (onDeck || s.y < Math.max(groundAt(s.x, s.z), -0.4)) {
      s.deck = onDeck;
      return drop(s);
    }
  }
}

// The spear falls and lies there. (If it falls in deep water, it floats back to you.)
function drop(s) {
  s.landed = true;
  s.y = s.deck ? homeY + DECK + 0.1 : Math.max(groundAt(s.x, s.z), -0.4) + 0.1;
}

function drawThrown() {
  flyingSpear.visible = !!thrown;
  if (!thrown) return;
  flyingSpear.position.set(thrown.x, thrown.y + (thrown.landed ? 0.15 : 0), thrown.z);
  if (!thrown.landed) {
    flyingSpear.rotation.y = Math.atan2(-thrown.vx, -thrown.vz);
    flyingSpear.rotation.x = Math.atan2(thrown.vy, Math.hypot(thrown.vx, thrown.vz));
  } else {
    flyingSpear.rotation.x = 0;
  }
}

// ===== 6b. Flares =====
// X throws a flare the way you are looking. It flies in a curve, lands, and burns bright red.
// (dinos.js makes hunters go and stare at a burning flare, and small creatures keep away from it.)
const flares = [];             // { x, y, z, vx, vy, vz, landed, until, slot }
const FLARE_TIME = 25;
// Three flares can burn at once. Their lights are made now, at the start, because adding
// new lights in the middle of the game makes everything stop for a moment.
const flareKit = [0, 1, 2].map(function () {
  const g = new THREE.Group();
  piece(g, new THREE.CylinderGeometry(0.05, 0.05, 0.4, 6), paint(0xd8242e), 0, 0.05, 0).rotation.z = 1.2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: 0xff3a2a, depthWrite: false, transparent: true }));
  glow.scale.setScalar(2.6);
  glow.position.y = 0.25;
  g.add(glow);
  const sparks = [];
  for (let n = 0; n < 5; n++) sparks.push(piece(g, new THREE.BoxGeometry(0.06, 0.06, 0.06), bright(n % 2 ? 0xffe14a : 0xff7a2a), 0, 0.3, 0));
  const light = new THREE.PointLight(0xff3a2a, 0, 36);
  light.position.y = 0.8;
  g.add(light);
  g.visible = false;
  scene.add(g);
  return { group: g, glow: glow, sparks: sparks, light: light };
});

function throwFlare() {
  if (!state.bag.flare) return say("You have no flares. Make some at your workbench.", 3);
  state.bag.flare--;
  // Use the free slot, or the one that has been burning longest
  const used = flares.map(function (f) { return f.slot; });
  let slot = [0, 1, 2].find(function (n) { return !used.includes(n); });
  if (slot === undefined) {
    flares.sort(function (a, b) { return a.until - b.until; });
    slot = flares.shift().slot;
  }
  const ahead = Math.cos(me.pitch);
  flares.push({
    x: me.x, y: me.y - 0.2, z: me.z,
    vx: -Math.sin(me.yaw) * ahead * 13, vy: Math.sin(me.pitch) * 13 + 4, vz: -Math.cos(me.yaw) * ahead * 13,
    landed: false, until: state.time + FLARE_TIME, slot: slot,
  });
  sound(function () { playNoise(0, 0.6, 2500, 900, 0.15); });
  if (!state.flared) say("Fssssss! The flare lands and burns bright red. Hunters will go and look at it instead of you.", 6);
  state.flared = true;
}

function updateFlares(dt) {
  for (let n = flares.length - 1; n >= 0; n--) {
    const f = flares[n];
    if (!f.landed) {
      f.vy -= 14 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      const floor = groundAt(f.x, f.z);
      // It lands on the treehouse floor if it comes down there
      const onDeck = Math.hypot(f.x - HOME.x, f.z - HOME.z) < DECK_R && f.y > homeY + DECK - 0.5 && f.y < homeY + DECK + 0.3 && f.vy < 0;
      if (onDeck || f.y < Math.max(floor, 0) + 0.05) {
        if (!onDeck && floor < -0.2) {
          say("The flare fizzles out in the water.", 2);
          flares.splice(n, 1);
          continue;
        }
        f.landed = true;
        f.y = onDeck ? homeY + DECK : floor;
        f.until = state.time + FLARE_TIME;
      }
    }
    if (state.time > f.until) flares.splice(n, 1);
  }
}

// The nearest burning flare to a spot, if there is one closer than "far"
function flareNear(thing, far) {
  let best = null;
  for (const f of flares) {
    if (!f.landed) continue;
    const d = Math.hypot(f.x - thing.x, f.z - thing.z);
    if (d < far) {
      best = f;
      far = d;
    }
  }
  return best;
}

function drawFlares() {
  flareKit.forEach(function (kit, n) {
    const f = flares.find(function (one) { return one.slot === n; });
    kit.group.visible = !!f;
    kit.light.intensity = 0;
    if (!f) return;
    kit.group.position.set(f.x, f.y, f.z);
    const left = f.until - state.time;
    const strength = f.landed ? Math.min(1, left / 3) : 0.6;       // (it fades out at the very end)
    kit.light.intensity = (1.6 + Math.sin(wall * 23 + n) * 0.3) * strength;
    kit.glow.scale.setScalar((2.2 + Math.sin(wall * 17 + n) * 0.4) * Math.max(0.3, strength));
    kit.sparks.forEach(function (spark, m) {
      const t = (wall * 2.5 + m * 0.37) % 1;
      spark.visible = f.landed && strength > 0.2;
      spark.position.set(Math.cos(m * 2.4) * t * 0.6, 0.3 + t * 1.2 - t * t * 1.1, Math.sin(m * 2.4) * t * 0.6);
    });
  });
}

// ===== 7. Making things at your workbench =====
function drawMake() {
  let html = festiveBench();         // this month's celebration decorations come first (see extras.js)
  html += wingsBench();              // and upgrades for your Jet wings, once you've found them
  let decorTitle = false;
  for (const id in MAKES) {
    const item = MAKES[id];
    if (item.type === "deco" && !decorTitle) {
      decorTitle = true;
      html += '<h3 class="bench-title">Decorations for your treehouse</h3>';
    }
    const have = item.type === "kit" ? false : item.type === "tool" ? state.tools[id] : state.built[id];
    const needs = Object.keys(item.needs).map(function (type) {
      return '<span class="' + (state.bag[type] >= item.needs[type] ? "got" : "need") + '">' + ITEMS[type].name + " " + item.needs[type] + "</span>";
    }).join(", ");
    const noTool = item.tool && !state.tools[item.tool];        // (some things are made from a tool you already have)
    html += '<button data-make="' + id + '"' + (have || noTool || !canPay(item.needs) ? " disabled" : "") + "><b>" + item.name + "</b>" + (have ? ' <span class="got">(you have it)</span>' : item.type === "kit" && state.bag.flare ? ' <span class="got">(you have ' + state.bag.flare + ")</span>" : "") + "<br>" + item.what + "." + (have ? "" : "<br>Needs: " + [item.tool ? '<span class="' + (noTool ? "need" : "got") + '">your ' + MAKES[item.tool].name + "</span>" : "", needs].filter(Boolean).join(", ") + (!item.tool && !needs ? "nothing at all!" : "")) + "</button>";
  }
  el("make-list").innerHTML = html;
}

function openMake() {
  mode = "make";
  drawMake();
  el("make").hidden = false;
  if (document.exitPointerLock) document.exitPointerLock();
}

function closeMake() {
  el("make").hidden = true;
  mode = "play";
}

function make(id) {
  const item = MAKES[id];
  if (!item || !canPay(item.needs) || state.tools[id] || state.built[id] || (item.tool && !state.tools[item.tool])) return soundNo();
  for (const type in item.needs) state.bag[type] -= item.needs[type];
  if (item.type === "kit") {
    for (const type in item.gives) give(type, item.gives[type]);
    soundMake();
    drawMake();
    if (item.gives.flare) say("You made " + item.gives.flare + " flares! Press X to throw one.", 4);
    else if (item.gives.darts) say("You made " + item.gives.darts + " sleepy darts! " + (state.tools.tranq ? "Press Z to fire one." : "Now make the Tranquilliser gun to fire them."), 5);
    else say("You made a Bird scarer! Press B to put it up somewhere on the ground.", 5);
    save();
    return;
  }
  if (item.type === "tool") state.tools[id] = true;
  else state.built[id] = true;
  rebuildHome();
  soundMake();
  drawMake();
  say("You made the " + item.name + "! " + item.what + ".", item.type === "deco" ? 8 : 5);
  checkGoals();
  save();
}

// ===== 8. Jobs =====
function goalDone(n) {
  const got = state.got;
  const tools = state.tools;
  if (n === 0) return got.berry >= 4;
  if (n === 1) return got.stick >= 2 && got.stone >= 2 && got.vine >= 3;
  if (n === 2) return !!tools.axe;
  if (n === 3) return got.wood >= 4;
  if (n === 4) return !!tools.spear;
  if (n === 5) return state.slept > 0;
  if (n === 6) return !!state.built.fire && state.cooked > 0;
  if (n === 7) return !!state.built.lookout && state.climbed;
  if (n === 8) return got.feather >= 6;
  if (n === 9) return !!tools.coat;
  if (n === 10) return !!state.entered.tundra;
  if (n === 11) return got.ice >= 3;
  if (n === 12) return !!tools.flask;
  if (n === 13) return !!state.entered.desert;
  if (n === 14) return !!tools.shovel && got.fossil >= 3;
  if (n === 15) return !!tools.boots;
  if (n === 16) return !!state.entered.volcano;
  if (n === 17) return !!tools.obspear;
  if (n === 18) return got.firecrystal > 0;
  if (n === 19) return got.frostcrystal > 0;
  if (n === 20) return !!state.built.lamp;
  if (n === 21) return !!state.built.museum && got.fossil >= 5;
  if (n === 22) return got.battery >= 1 && got.fuel >= 2;
  if (n === 23) return state.jeep.fixed && state.drove;
  if (n === 24) return state.scarers.length > 0;
  if (n === 25) return !!state.tools.tranq && (state.slept2 || 0) > 0;
  if (n === 26) return state.pets.length > 0;
  if (n === 27) return Object.keys(DECOR).filter(function (id) { return state.built[id]; }).length >= 4;
  if (n === 28) return NEW_PLACES.every(function (p) { return state.visited[p.name]; });
  if (n === 29) return state.sawRadio;
  if (n === 30) return state.radio === "called";
  if (n === 31) return state.bea === "building" || state.bea === "done";
  if (n === 32) return !!state.built.grand && !!state.wentUp;
  return state.nights >= 10;
}

function checkGoals() {
  let done = false;
  while (state.goal < GOALS.length && goalDone(state.goal)) {
    state.goal++;
    done = true;
  }
  if (done && state.built.trophy) rebuildHome();      // (a new golden cup in the trophy room)
  if (done && state.goal < GOALS.length) {
    sound(function () { playTone(0, 0.1, 700, 900, 0.15); playTone(0.1, 0.2, 900, 1300, 0.15); });
    say("Job done! Next: " + GOALS[state.goal], 7);
  }
  if (state.goal >= GOALS.length && !state.won) {
    state.won = true;
    sound(playJingle);
    save();
    el("won-text").textContent = "You have lived on Treetop Island for " + state.nights + " nights. You have a Grand Treehouse built by Builder Bea herself! You have braved the freezing Tundra, the baking Desert and the fiery Volcano, and the Crystal lamp glows on top of " + state.design.name + " for the whole island to see. " + (state.pets.length ? "Your " + state.pets.length + " pet" + (state.pets.length > 1 ? "s follow" : " follows") + " you everywhere. " : "") + "You are the ruler of Treetop Island!";
    el("won").hidden = false;
    mode = "won";
    if (document.exitPointerLock) document.exitPointerLock();
  }
  el("goal").textContent = state.goal < GOALS.length ? "Job " + (state.goal + 1) + " of " + GOALS.length + ": " + GOALS[state.goal] : "You are the ruler of Treetop Island! Live here as long as you like";
}

// ===== 9. One step of the game =====
// A new morning
// ===== Thunderstorms =====
// Some days a thunderstorm rolls over the island: dark clouds, pouring rain, flashes and thunder.
// Lightning might even hit one of Builder Bea's buildings! When the storm is over, Bea flies in
// and her crew fixes it, free of charge.
const STORM_LONG = 75;                 // how many seconds a storm lasts
const STORM_GREY = new THREE.Color(0x56606e);
const FLASH_WHITE = new THREE.Color(0xe8eeff);
const BEA_BUILDS = { grand: "Grand Treehouse", lodge: "Sky Lodge", castle: "Treetop Castle" };
let stormFlash = 0, nextFlash = 0, damageModel = null;
const bolts = [];

// The rain: lots of short lines that fall round you
const rain = (function () {
  const many = 1500;
  const spots = new Float32Array(many * 6);
  for (let n = 0; n < many; n++) {
    const x = (Math.random() - 0.5) * 60, y = Math.random() * 30, z = (Math.random() - 0.5) * 60;
    spots.set([x, y, z, x + 0.04, y - 0.8, z], n * 6);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const lines = new THREE.LineSegments(shape, new THREE.LineBasicMaterial({ color: 0xb0c8e0, transparent: true, opacity: 0.6, depthWrite: false }));
  lines.frustumCulled = false;
  lines.visible = false;
  scene.add(lines);
  return lines;
})();

// Is Bea busy with a building job right now?
function beaBusy() {
  return ["coming", "here", "building"].some(function (job) { return state.bea === job || state.lodge === job || state.castle === job; });
}
// Bea's finished buildings: the ones lightning could hit
function beaBuilds() {
  const list = [];
  if (state.built.grand) list.push("grand");
  if (state.lodge === "done") list.push("lodge");
  if (state.castle === "done") list.push("castle");
  return list;
}

// A new morning: maybe there will be a storm today
function maybeStorm(day) {
  // Very rarely, a CYCLONE (about once every 25 days, and never two close together)
  if (!state.storm && day >= 6 && day >= (state.nextCyclone || 0) && Math.random() < 0.04) return startCyclone((day - 1) * DAY + DAY * (0.1 + Math.random() * 0.2));
  if (state.storm || state.damage || !state.built.grand || beaBusy() || day < 3) return;
  if (Math.random() < 0.3) startStorm((day - 1) * DAY + DAY * (0.12 + Math.random() * 0.4));
}
function startStorm(at) {
  state.storm = { start: at, end: at + STORM_LONG, strikeAt: at + STORM_LONG * (0.35 + Math.random() * 0.3), willStrike: Math.random() < 0.7, struck: false, told: false };
}

// How stormy it is right now: 0 = not at all, 1 = a big storm (it builds up and dies away)
function stormAmount() {
  const s = state.storm;
  if (!s || state.time < s.start || state.time > s.end) return 0;
  if (s.cyclone) return Math.max(0.12, cycloneWind());
  return Math.min(1, (state.time - s.start) / 10, (s.end - state.time) / 10);
}

// ===== Cyclones =====
// A cyclone is a gigantic spinning storm that comes in from the sea. They are VERY rare.
// The wind howls, trees blow down, branches fly about, and you can't fly, sail or ride the zip lines.
// In the middle of a cyclone is its "eye": for a little while everything goes calm and quiet...
// and then the wind comes back, blowing from the OTHER way, as the other side of the cyclone arrives.
// The safest places are up in your treehouse, down in the tunnels, or inside a gyrosphere.
const CYCLONE_LONG = 180;              // how many seconds a cyclone lasts
const EYE_FROM = 0.45, EYE_TO = 0.58;  // when the eye goes over (as parts of the whole cyclone)
function startCyclone(at) {
  const dir = Math.random() * Math.PI * 2;
  state.storm = { cyclone: true, start: at, end: at + CYCLONE_LONG, dir: dir, strikeAt: at + CYCLONE_LONG * 0.3, willStrike: beaBuilds().length > 0 && Math.random() < 0.6, struck: false, told: false, felled: 0 };
  state.nextCyclone = Math.floor(at / DAY) + 1 + 15;
  say("WEATHER WARNING! The radio crackles: \"A CYCLONE is heading straight for Treetop Island! It will arrive later today. Get to shelter: your treehouse, the tunnels, the Cyclone Bunker, or a gyrosphere!\"", 10);
  sound(function () { for (let n = 0; n < 3; n++) playTone(n * 0.5, 0.35, 880, 880, 0.12); });
}
// How strong the cyclone's wind is right now (0 to 1)
function cycloneWind() {
  const s = state.storm;
  if (!s || !s.cyclone || state.time < s.start || state.time > s.end) return 0;
  const k = (state.time - s.start) / CYCLONE_LONG;
  const ramp = Math.min(1, (state.time - s.start) / 25, (s.end - state.time) / 25);
  if (k > EYE_FROM && k < EYE_TO) return Math.max(0, 1 - Math.min(k - EYE_FROM, EYE_TO - k) * CYCLONE_LONG / 5) * ramp;      // (the calm eye)
  return ramp * (0.85 + Math.sin(state.time * 1.7) * 0.1 + Math.sin(state.time * 4.3) * 0.05);       // (with gusts)
}
// Which way the wind blows: one way before the eye, and the other way after it
function cycloneDir() {
  const s = state.storm;
  if (!s || !s.cyclone) return 0;
  return s.dir + ((state.time - s.start) / CYCLONE_LONG > (EYE_FROM + EYE_TO) / 2 ? Math.PI : 0);
}
// Are you somewhere the cyclone can't get you?
function sheltered() {
  return me.up || me.under || me.gyro || me.train;
}
// Things you can't do in a cyclone
function cycloneStops(what) {
  if (cycloneWind() < 0.3) return false;
  say("The cyclone winds are far too strong to " + what + "! Wait until it's over.", 4);
  return true;
}
// The cyclone's story (every step of the game)
function updateCyclone(dt) {
  const s = state.storm;
  if (!s || !s.cyclone || state.time < s.start || state.time > s.end) return;
  const wind = cycloneWind();
  const k = (state.time - s.start) / CYCLONE_LONG;
  if (!s.eyeSaid && k > EYE_FROM + 0.02) {
    s.eyeSaid = true;
    say("Everything has gone still and quiet... the clouds are thinner, and you can almost see the sun. You're in the EYE of the cyclone! But it isn't over: soon the wind will come back, blowing from the OTHER way!", 10);
  }
  if (!s.backSaid && k > EYE_TO) {
    s.backSaid = true;
    say("WHOOOOSH! The wind is back, howling from the other direction! This is the second half of the cyclone!", 6);
  }
  // Jet wings can't cope: they use up their fuel fighting the wind, and you float down
  if (me.fly && me.jets && wind > 0.3) {
    state.jetFuel = Math.max(0, state.jetFuel - dt * 3);
    if (!s.flySaid) { s.flySaid = true; say("The cyclone winds are tossing you about! Your Jet wings can't fight them for long!", 5); }
  }
  if (wind < 0.55) return;
  // Trees blow down
  if (state.time > (s.treeAt || 0) && s.felled < 12) {
    s.treeAt = state.time + 4 + Math.random() * 5;
    const near = trees.filter(function (t) { return !t.gone && gap(t, me) > 22 && gap(t, me) < 110 && gap(t, HOME) > 30; });
    if (near.length) {
      fellTree(near[Math.floor(Math.random() * near.length)], cycloneDir(), null);
      s.felled++;
    }
  }
  // Flying branches! (Only out in the open)
  if (!sheltered() && state.time > (s.branchAt || s.start + 30)) {
    s.branchAt = state.time + 8 + Math.random() * 8;
    if (window.cycloneGear && cycloneGear() && Math.random() < 0.3) say("BONK! A branch bounces right off your cyclone gear. You don't feel a thing!", 3);
    else if (Math.random() < 0.6) {
      shake = 0.4;
      sound(function () { playNoise(0, 0.25, 1200, 300, 0.4); });
      hurt(6, null, "THWACK! A branch flying through the wind hits you! Get to shelter: up in your treehouse, down in the tunnels, or inside a gyrosphere!");
    }
  }
}
// After the cyclone: driftwood washed up on the beaches
function cycloneOver() {
  let found = 0;
  for (let n = 0; n < 40 && found < 7; n++) {
    const a = Math.random() * Math.PI * 2;
    for (let r = 120; r < 420; r += 3) {
      const x = Math.cos(a) * r, z = Math.sin(a) * r, h = groundAt(x, z);
      if (h < 0.2) break;
      if (h < 1.1 && !biomeAt(x, z)) {
        const log = { x: x, z: z, dir: Math.random() * Math.PI * 2, r: 0.35, high: 4 + Math.random() * 2, wide: 0.01 };
        state.logs.push(log);
        logModels.push(makeLogModel(log));
        found++;
        break;
      }
    }
  }
  say("The cyclone has passed, and the sun comes out. Look at all the fallen trees! And big pieces of driftwood have washed up on the beaches. Chop them up for wood!", 9);
}

// Leaves and twigs whirling past in the cyclone wind
const DEBRIS_MANY = 70;
const debris = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.35, 0.22), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), DEBRIS_MANY);
debris.frustumCulled = false;
debris.visible = false;
scene.add(debris);
const debrisSpots = [];
for (let n = 0; n < DEBRIS_MANY; n++) {
  debrisSpots.push({ x: (Math.random() - 0.5) * 40, y: Math.random() * 10, z: (Math.random() - 0.5) * 40, spin: Math.random() * 6 });
  debris.setColorAt(n, new THREE.Color(n % 3 ? 0x5a8a32 : 0x7a5a32));
}
function drawCyclone(dt) {
  const wind = cycloneWind();
  const dir = cycloneDir();
  // Rain blown sideways
  rain.rotation.set(-Math.sin(dir) * wind * 0.9, 0, Math.cos(dir) * wind * 0.9);
  // Big waves on the sea
  sea.position.y = Math.sin(wall * 1.3) * 0.35 * wind;
  debris.visible = wind > 0.2 && !me.under && mode === "play";
  if (!debris.visible) return;
  const vx = Math.cos(dir) * 22 * wind, vz = Math.sin(dir) * 22 * wind;
  const c = camera.position;
  debrisSpots.forEach(function (p, n) {
    p.x += vx * dt; p.z += vz * dt; p.y += Math.sin(wall * 3 + n) * dt * 3; p.spin += dt * 9;
    // (when a leaf blows too far away, it comes back round on the other side)
    if (p.x > 20) p.x -= 40; if (p.x < -20) p.x += 40;
    if (p.z > 20) p.z -= 40; if (p.z < -20) p.z += 40;
    if (p.y > 10) p.y -= 10; if (p.y < 0) p.y += 10;
    helper.position.set(c.x + p.x, c.y - 3 + p.y, c.z + p.z);
    helper.rotation.set(p.spin, p.spin * 0.7, 0);
    helper.scale.set(1, 1, 1);
    helper.updateMatrix();
    debris.setMatrixAt(n, helper.matrix);
  });
  debris.instanceMatrix.needsUpdate = true;
  // The wind howls
  if (wall > (drawCyclone.howlAt || 0)) {
    drawCyclone.howlAt = wall + 1.8;
    const loud = me.under ? 0.05 : 0.22 * wind;
    sound(function () { playNoise(0, 2.4, 500 + Math.random() * 300, 150, loud); });
  }
}

// Where lightning hits each of Bea's buildings
function strikeSpot(id) {
  const floor = homeY + DECK + GRAND.up;
  if (id === "castle") return { x: HOME.x + CASTLE.x, y: floor + CASTLE.tower, z: HOME.z + CASTLE.z };
  if (id === "lodge") return { x: HOME.x + LODGE.x, y: floor, z: HOME.z + LODGE.z };
  return { x: HOME.x + Math.cos(-1.6) * 7.8, y: floor, z: HOME.z + Math.sin(-1.6) * 7.8 };
}

// A zigzag bolt of lightning, from high in the sky down to a spot
function addBolt(x, y, z, wide) {
  const g = new THREE.Group();
  const glow = new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false });
  let p = new THREE.Vector3(x + (Math.random() - 0.5) * 30, y + 140, z + (Math.random() - 0.5) * 30);
  const steps = 12;
  for (let n = 1; n <= steps; n++) {
    const k = n / steps;
    const next = n === steps ? new THREE.Vector3(x, y, z) : new THREE.Vector3(
      p.x + (x - p.x) / (steps - n + 1) + (Math.random() - 0.5) * 10, p.y + (y - p.y) / (steps - n + 1), p.z + (z - p.z) / (steps - n + 1) + (Math.random() - 0.5) * 10);
    const long = p.distanceTo(next);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(wide * (1.3 - k * 0.5), wide * (1.3 - k * 0.5), long), glow);
    seg.position.copy(p).add(next).multiplyScalar(0.5);
    seg.lookAt(next);
    g.add(seg);
    p = next;
  }
  scene.add(g);
  bolts.push({ g: g, life: 0.35 });
}

// Lightning hits one of Bea's buildings!
function strike() {
  const list = beaBuilds();
  if (!list.length) return;
  const id = list[Math.floor(Math.random() * list.length)];
  state.damage = id;
  const p = strikeSpot(id);
  addBolt(p.x, p.y, p.z, 0.9);
  stormFlash = 1;
  shake = 0.7;
  sound(function () { playNoise(0, 2.8, 4000, 50, 0.9); playNoise(0.05, 1.8, 900, 40, 0.7); });
  makeDamage();
  say("KA-BOOM!! Lightning hit your " + BEA_BUILDS[id] + "! Part of it is broken and smoking. Don't worry: Builder Bea will come and fix it once the storm is over.", 9);
  save();
}

// The broken bit: a black scorch mark, snapped planks, little flames and a column of smoke
function makeDamage() {
  dropDamage();
  if (!state.damage) return;
  const p = strikeSpot(state.damage);
  const g = new THREE.Group();
  g.position.set(p.x, p.y, p.z);
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(1.8, 12), new THREE.MeshBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.75, depthWrite: false }));
  scorch.rotation.x = -Math.PI / 2;
  scorch.position.y = 0.06;
  g.add(scorch);
  const plank = paint(0x3a2a1a);
  for (let n = 0; n < 6; n++) {
    const b = box(g, plank, 0.25, 0.1, 1.2 + Math.random(), Math.cos(n) * 1.2, 0.2 + Math.random() * 0.4, Math.sin(n) * 1.2);
    b.rotation.set(Math.random() - 0.5, n, Math.random() - 0.5);
  }
  const flames = [];
  for (let n = 0; n < 4; n++) {
    const f = piece(g, new THREE.ConeGeometry(0.25, 0.9, 6), new THREE.MeshBasicMaterial({ color: n % 2 ? 0xff8a1a : 0xffd23a }), Math.cos(n * 1.7) * 0.6, 0.45, Math.sin(n * 1.7) * 0.6);
    flames.push(f);
  }
  const puffs = [];
  for (let n = 0; n < 10; n++) {
    const puff = piece(g, new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshLambertMaterial({ color: 0x3a3a3e, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, 0);
    puff.castShadow = false;
    puff.userData.t = n / 10;
    puffs.push(puff);
  }
  scene.add(g);
  damageModel = { g: g, flames: flames, puffs: puffs };
}
function dropDamage() {
  if (damageModel) scene.remove(damageModel.g);
  damageModel = null;
}

// The storm's story: it comes, maybe lightning strikes, it goes, and Bea fixes things
function updateStorm(dt) {
  const s = state.storm;
  if (s) {
    if (!s.told && state.time >= s.start && state.time < s.end && s.cyclone) {
      s.told = true;
      say("The sky goes dark green-grey, and the wind starts to HOWL. The CYCLONE is here! Get to shelter!", 7);
      sound(function () { playNoise(0, 4, 400, 80, 0.6); });
    } else if (!s.told && state.time >= s.start && state.time < s.end) {
      s.told = true;
      say("Dark clouds are rolling in over the island... a THUNDERSTORM is coming!", 6);
      sound(function () { playNoise(0, 3, 300, 60, 0.5); });
    }
    if (!s.struck && s.willStrike && state.time >= s.strikeAt && state.time < s.end) {
      s.struck = true;
      strike();
    }
    if (state.time > s.end + 0.5) {
      state.storm = null;
      if (s.cyclone && s.told) { cycloneOver(); rain.rotation.set(0, 0, 0); sea.position.y = 0; }
      else
      if (!state.damage && s.told) say("The storm is over, and the sun comes out again.", 4);
    }
  }
  // Once the storm has gone, Bea flies in to fix what the lightning broke
  if (state.damage && !state.storm && !state.repairAt) {
    state.repairAt = state.time + 25;
    if (!beaModels) {
      showBea();
      state.repairBea = true;
    }
    sound(function () { playNoise(0, 2, 200, 120, 0.2); });
    say("The storm is over. Thwup-thwup-thwup... Builder Bea's helicopter lands in your glade! \"I saw that lightning hit your " + BEA_BUILDS[state.damage] + "! Don't worry, my crew will fix it. Free of charge!\"", 9);
    save();
  }
  if (state.repairAt) {
    if (state.repairBea && !beaModels) showBea();        // (after loading a saved game mid-repair)
    if (state.time >= state.repairAt) {
      const what = BEA_BUILDS[state.damage];
      state.damage = null;
      state.repairAt = 0;
      dropDamage();
      if (state.repairBea) {
        state.repairBea = false;
        if (!beaBusy()) hideBea();
      }
      sound(playJingle);
      say("Bea's crew has fixed your " + what + ", good as new! Bea waves as her helicopter takes off: \"All part of the service!\"", 7);
      save();
    } else if (Math.random() < dt * 2) {
      soundChop();                     // hammering away
    }
  }
}

// Storm weather: the rain, the flashes, and the smoke from the broken bit (called every frame)
function drawStorm(dt, wall) {
  const storm = stormAmount();
  rain.visible = storm > 0.05 && mode !== "design" && mode !== "intro";
  if (rain.visible) {
    rain.material.opacity = (state.storm && state.storm.cyclone ? 0.85 : 0.6) * storm;
    rain.position.set(camera.position.x, camera.position.y - 12, camera.position.z);
    const spots = rain.geometry.attributes.position;
    for (let n = 0; n < spots.count; n += 2) {
      let y = spots.getY(n) - dt * 28;
      if (y < 0) y += 30;
      spots.setY(n, y);
      spots.setY(n + 1, y - 0.8);
    }
    spots.needsUpdate = true;
  }
  // Flashes of lightning far away, and the thunder that comes after
  if (storm > 0.5 && wall > nextFlash) {
    nextFlash = wall + 3 + Math.random() * 6;
    stormFlash = 0.8;
    if (mode === "play" && Math.random() < 0.3 && startStampede()) return storm;     // (this flash scared a herd!)
    const a = Math.random() * Math.PI * 2, far = 90 + Math.random() * 120;
    const bx = camera.position.x + Math.cos(a) * far, bz = camera.position.z + Math.sin(a) * far;
    addBolt(bx, groundAt(bx, bz), bz, 2.2);
    const wait = far / 140;
    sound(function () { playNoise(wait, 2.4, 1200, 40, 0.55); });
  }
  stormFlash = Math.max(0, stormFlash - dt * 4);
  for (let n = bolts.length - 1; n >= 0; n--) {
    bolts[n].life -= dt;
    if (bolts[n].life <= 0) {
      scene.remove(bolts[n].g);
      bolts[n].g.children.forEach(function (seg) { seg.geometry.dispose(); });
      bolts.splice(n, 1);
    }
  }
  if (state.damage && !damageModel) makeDamage();
  if (damageModel) {
    damageModel.flames.forEach(function (f, n) { f.scale.set(1, 0.7 + Math.abs(Math.sin(wall * (8 + n * 3))) * 0.6, 1); f.visible = storm < 0.6 || n % 2 === 0; });
    for (const puff of damageModel.puffs) {
      puff.userData.t = (puff.userData.t + dt * 0.12) % 1;
      const t = puff.userData.t;
      puff.position.set(Math.sin(t * 6 + puff.id) * 0.6 + t * 2, 0.6 + t * 9, Math.cos(t * 5) * 0.6);
      puff.scale.setScalar(0.6 + t * 2.4);
      puff.material.opacity = 0.65 * (1 - t);
    }
  }
  return storm;
}


// ----- Giant locusts -----
// Swarms of huge grasshoppers, as big as your hand. They fly from berry bush to berry bush, eating
// every last berry. Get too close and they nibble you! Jab them with your spear, wave a torch, or
// throw a flare, and the whole swarm scatters. At night they settle down and rest.
const LOCUSTS_EACH = 60;
// Each locust is a long body plus a pair of see-through wings (two shapes that move together)
const locustMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5).scale(0.11, 0.09, 0.38), paint(0x8a9a2a), LOCUSTS_EACH * LOCUST_SWARMS.length);
const locustWings = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.02, 0.3).translate(0, 0.1, -0.05), new THREE.MeshLambertMaterial({ color: 0xd8e0a0, transparent: true, opacity: 0.7 }), LOCUSTS_EACH * LOCUST_SWARMS.length);
for (const mesh of [locustMesh, locustWings]) {
  mesh.frustumCulled = false;
  scene.add(mesh);
}
const swarms = LOCUST_SWARMS.map(function (home, n) {
  return { n: n, x: home.x, z: home.z, y: groundAt(home.x, home.z) + 2, goal: null, eatUntil: 0, scatterUntil: 0, nibbleAt: 0 };
});
function resetLocusts() {
  swarms.forEach(function (w) {
    const home = LOCUST_SWARMS[w.n];
    w.x = home.x; w.z = home.z; w.goal = null; w.eatUntil = 0; w.scatterUntil = 0;
  });
}
function updateLocusts(dt) {
  for (const w of swarms) {
    const near = Math.hypot(w.x - me.x, w.z - me.z);
    const rest = isNight() && state.time > w.scatterUntil;
    if (!rest) {
      // Scared by a torch or a flare? Scatter!
      if (state.time > w.scatterUntil && ((state.lit && near < 9) || flareNear(w, 16))) scatterLocusts(w, "The locusts hate the fire! The whole swarm whirls away.");
      const snapper = state.time > w.scatterUntil && near < 14 && petNear("dromaeo", me, 20);
      if (snapper) scatterLocusts(w, state.pets[snapper.pet].name + " the Dromaeosaurus leaps and snaps at the locusts. The whole swarm scatters!");
      if (state.time < w.eatUntil) {
        // Munching a bush
      } else if (w.goal && Math.hypot(w.goal.x - w.x, w.goal.z - w.z) < 1.5) {
        if (w.goal.bush && w.goal.bush.back <= state.time) {
          // Every berry gone!
          w.goal.bush.back = state.time + FINDS.berry.back;
          drawFinds("berry", state.time);
          w.eatUntil = state.time + 4;
          if (near < 30) say("Crunch crunch crunch... the giant locusts strip a berry bush bare!", 3);
        }
        w.goal = null;
      } else if (!w.goal) {
        // Off to the nearest bush that still has berries on it
        let best = null, bestGap = 140;
        for (const bush of finds.berry) {
          if (bush.back > state.time) continue;
          const g = Math.hypot(bush.x - w.x, bush.z - w.z);
          if (g < bestGap && g > 0.5) { bestGap = g; best = bush; }
        }
        w.goal = best ? { x: best.x, z: best.z, bush: best } : { x: w.x + (Math.random() - 0.5) * 80, z: w.z + (Math.random() - 0.5) * 80 };
        if (groundAt(w.goal.x, w.goal.z) < 0) w.goal = null;
      } else {
        const g = Math.hypot(w.goal.x - w.x, w.goal.z - w.z);
        const step = Math.min(g, (state.time < w.scatterUntil ? 12 : 5) * dt);
        w.x += (w.goal.x - w.x) / g * step;
        w.z += (w.goal.z - w.z) / g * step;
      }
      // Nibble, nibble! (Not if you're up a tree, underground, or in a boat, gyrosphere or gondola)
      const open = !me.up && !me.under && !me.boat && !me.gyro && !me.gondola && !(me.fly && me.flyH - groundAt(me.x, me.z) > 6);
      if (open && near < 5 && state.time > w.scatterUntil && state.time > w.nibbleAt) {
        w.nibbleAt = state.time + 1.2;
        hurt(2, null, state.time > (state.locustSaid || 0) ? "Giant locusts! They're nibbling you! Jab them with your spear (Space), or use a torch or a flare!" : "");
        state.locustSaid = state.time + 20;
      }
    }
    w.y += (groundAt(w.x, w.z) + (rest ? 0.4 : 2.2) - w.y) * Math.min(1, dt * 2);
    // A buzzing hum when you're close
    if (!rest && near < 25 && wall > (w.buzzAt || 0)) {
      w.buzzAt = wall + 0.6;
      const loud = 0.07 * (1 - near / 25);
      sound(function () { playNoise(0, 0.6, 520, 260, loud); });
    }
  }
}
function scatterLocusts(w, words) {
  const a = Math.atan2(w.z - me.z, w.x - me.x);
  w.goal = { x: w.x + Math.cos(a) * 70, z: w.z + Math.sin(a) * 70 };
  if (groundAt(w.goal.x, w.goal.z) < 0) w.goal = { x: w.x - Math.cos(a) * 70, z: w.z - Math.sin(a) * 70 };
  w.scatterUntil = state.time + 15;
  w.eatUntil = 0;
  say(words, 4);
}
function jabLocusts() {
  for (const w of swarms) {
    if (Math.hypot(w.x - me.x, w.z - me.z) < 5 && state.time > w.scatterUntil) {
      scatterLocusts(w, "SWISH! You swipe your spear through the swarm, and the giant locusts scatter in all directions!");
      return true;
    }
  }
  return false;
}
// Each locust whirls round and round the middle of its swarm
function drawLocusts() {
  let i = 0;
  for (const w of swarms) {
    const rest = isNight() && state.time > w.scatterUntil;
    const wide = state.time < w.scatterUntil ? 6 : 2.6;
    for (let k = 0; k < LOCUSTS_EACH; k++) {
      const spin = rest ? 0 : wall * (1.5 + (k % 7) * 0.35) * (k % 2 ? 1 : -1);
      const a = k * 2.4 + spin, r = wide * (0.3 + ((k * 37) % 10) / 14);
      helper.position.set(w.x + Math.cos(a) * r, w.y + (rest ? 0 : Math.sin(wall * 3 + k) * 1.2 + ((k * 13) % 5) * 0.3 - 0.6), w.z + Math.sin(a) * r);
      helper.rotation.set(0, -a + (k % 2 ? 0 : Math.PI), 0);
      helper.scale.set(1, 1, 1);
      helper.updateMatrix();
      locustMesh.setMatrixAt(i, helper.matrix);
      // (the wings flutter by squashing them flat and back, very fast)
      helper.scale.set(rest ? 0.5 : 0.4 + Math.abs(Math.sin(wall * 40 + k)) * 0.6, 1, 1);
      helper.updateMatrix();
      locustWings.setMatrixAt(i++, helper.matrix);
    }
  }
  locustMesh.instanceMatrix.needsUpdate = true;
  locustWings.instanceMatrix.needsUpdate = true;
}

// ----- Stampedes! -----
// A crack of thunder can scare a herd of plant-eaters into a STAMPEDE: they run flat out in a big
// crowd, knocking you flying if you're in the way, and the big ones flatten trees as they go.
// A flattened tree lies on the ground as a log: chop it up for wood.
const logModels = [];
let treeSaidAt = -99;
function startStampede() {
  const s = state.storm;
  if (!s || (s.stampedes || 0) >= 2) return false;
  // The nearest herd of plant-eaters to you
  const herds = new Map();
  for (const d of dinos) {
    if (d.isPet || d.stampede || !["shy", "grumpy", "calm"].includes(d.herd.act) || gap(d, me) > 150) continue;
    const h = herds.get(d.herd) || { list: [], x: 0, z: 0 };
    h.list.push(d);
    herds.set(d.herd, h);
  }
  let best = null, bestGap = Infinity;
  herds.forEach(function (h) {
    h.x = h.list.reduce(function (t, d) { return t + d.x; }, 0) / h.list.length;
    h.z = h.list.reduce(function (t, d) { return t + d.z; }, 0) / h.list.length;
    const g = gap(h, me);
    if (h.list.length >= 2 && g < bestGap) { bestGap = g; best = h; }
  });
  if (!best) return false;
  // Lightning strikes just behind them, and they run (towards you!)
  const dir = bestGap > 15 ? Math.atan2(me.z - best.z, me.x - best.x) + (Math.random() - 0.5) * 0.4 : Math.random() * Math.PI * 2;
  const bx = best.x - Math.cos(dir) * 25, bz = best.z - Math.sin(dir) * 25;
  addBolt(bx, groundAt(bx, bz), bz, 2.2);
  stormFlash = 0.9;
  for (const d of best.list) {
    d.stampede = { dir: dir + (Math.random() - 0.5) * 0.25, until: state.time + 12 + Math.random() * 4, felled: 0 };
    d.mood = "roam";
    d.goal = null;
    d.wait = 0;
    d.sleepUntil = 0;
  }
  s.stampedes = (s.stampedes || 0) + 1;
  const name = SPECIES[best.list[0].kind].name;
  const wait = bestGap / 140;
  sound(function () { playNoise(wait * 0.3, 2.4, 1600, 40, 0.7); playNoise(0.6, 11, 160, 50, 0.4); });
  say("CRACK! The lightning spooks the " + name + " herd... STAMPEDE!!! They're thundering this way! Get out of the way, or climb up high!", 7);
  return true;
}
// A stampeding dinosaur knocks a tree flat
function fellTree(tree, dir, d) {
  tree.gone = true;
  state.chopped.push(tree.slot);
  drawTree(tree);
  const log = { x: tree.x, z: tree.z, dir: dir, r: tree.r, high: tree.high, wide: tree.wide };
  state.logs.push(log);
  logModels.push(makeLogModel(log));
  const far = gap(me, tree);
  if (far < 120) sound(function () { playNoise(far / 300, 0.8, 900, 60, 0.6); playNoise(far / 300 + 0.3, 0.6, 300, 50, 0.4); });
  if (far < 90 && state.time - treeSaidAt > 6) {
    treeSaidAt = state.time;
    say(d ? "CRASH! A stampeding " + SPECIES[d.kind].name + " smashes right through a tree and knocks it flat! (Chop up the log for wood.)" : "CRAAACK! The cyclone wind blows a whole tree over! (Chop up the log for wood later.)", 5);
  }
}
function makeLogModel(log) {
  const g = new THREE.Group();
  g.position.set(log.x, groundAt(log.x, log.z), log.z);
  g.rotation.y = -log.dir;                     // (so it lies the way the dinosaurs were running)
  const trunk = piece(g, new THREE.CylinderGeometry(log.r * 0.75, log.r, log.high, 7), paint(0x5a3a22), log.high / 2, log.r, 0);
  trunk.rotation.z = -Math.PI / 2;
  ball(g, paint(0x3a7a32), log.wide * 0.8, log.wide * 0.45, log.wide * 0.8, log.high + log.wide * 0.4, log.wide * 0.35, 0);
  ball(g, paint(0x4a8a3a), log.wide * 0.55, log.wide * 0.35, log.wide * 0.6, log.high * 0.75, log.wide * 0.3, log.wide * 0.3);
  shade(g);
  scene.add(g);
  return g;
}
function chopLog(n) {
  scene.remove(logModels[n]);
  logModels.splice(n, 1);
  state.logs.splice(n, 1);
  give("wood", 3);
  soundChop();
  sound(function () { playNoise(0.15, 0.1, 900, 300, 0.25); playNoise(0.3, 0.1, 900, 300, 0.25); });
  say("You chop the fallen tree into logs. Wood +3", 2);
}
function rebuildLogs() {
  for (const g of logModels) scene.remove(g);
  logModels.length = 0;
  for (const log of state.logs) logModels.push(makeLogModel(log));
}

// When lightning has broken a building, its things don't work until Bea fixes it
// (but you can still walk about and use the stairs)
function brokenWrap(offer, what) {
  return function (far, reach, text, act) {
    if (/^(Go (up|down|back)|Climb)|stairs/i.test(text)) return offer(far, reach, text, act);
    offer(far, reach, text.split(" (")[0] + " (broken by the lightning!)", function () {
      say("The lightning broke the " + what + "! Builder Bea will come and fix it once the storm is over.", 4);
    });
  };
}

function newDay(day) {
  state.day = day;
  state.nights++;
  festiveMorning(day);               // a new month? celebration presents? (see extras.js)
  maybeStorm(day);                   // a thunderstorm today?
  planTitanHunters(day);             // are the dinosaur hunters coming for your Titan Rex?
  if (window.trucksNewDay) trucksNewDay(day);     // are the trucks coming to take dinosaurs to the mainland? (trucks.js)
  // Your grown-up Deinonychus bring you feathers they've found
  const finders = state.pets.filter(function (p) { return p.kind === "deinon" && p.grow >= 1; });
  if (finders.length) {
    give("feather", finders.length * 2);
    say(finders.map(function (p) { return p.name; }).join(" and ") + " drop" + (finders.length > 1 ? "" : "s") + " a bundle of feathers at your feet. Feathers +" + finders.length * 2, 5);
  }
  // Builder Bea: she flies in the morning after you call, and finishes building overnight
  if (state.bea === "coming") {
    state.bea = "here";
    showBea();
    sound(function () { playNoise(0, 2, 200, 120, 0.2); });
    say("You hear a helicopter! Builder Bea has landed in your glade. Go and talk to her.", 8);
  } else if (state.bea === "building") {
    state.bea = "done";
    state.built.grand = true;
    rebuildHome();
    hideBea();
    showCard("You wake up to the sound of a helicopter flying away... and gasp!\n\nHigh above your old deck is your GRAND TREEHOUSE: a huge round house with a balcony all the way round, a big bed, a kitchen, a sofa by a fireplace, shelves full of books, a big workbench and a storage chest. Bea's crew has tidied up your old deck too, and hung your tools on a neat board.\n\nClimb the new spiral stairs on your deck to go up!", save);
  }
  // The Sky Lodge: Bea comes the morning after you call, and building it takes 3 days
  if (state.lodge === "coming") {
    state.lodge = "here";
    showBea();
    sound(function () { playNoise(0, 2, 200, 120, 0.2); });
    say("You hear a helicopter! Builder Bea is back for the Sky Lodge job. Go and talk to her in your glade.", 8);
  } else if (state.lodge === "building") {
    state.lodgeDays++;
    if (state.lodgeDays >= LODGE.days) {
      state.lodge = "done";
      rebuildHome();
      hideBea();
      showCard("Three days of hammering, sawing and singing... and this morning it's quiet. Bea waves from the helicopter as it flies away.\n\nThe SKY LODGE is finished! A long rope bridge goes from your Grand Treehouse's balcony to a huge platform in the giant tree next door. It has a swimming pool, a smoothie bar, two hammocks, and a zip line all the way down to the forest!\n\nGo up to your Grand Treehouse and walk across the bridge (it's on the east side of the balcony).", save);
    } else {
      rebuildHome();
      say("Day " + state.lodgeDays + " of building is done! Bea's crew has " + (state.lodgeDays === 1 ? "put up scaffolding round the giant tree and laid the first floor beams." : "laid half the Sky Lodge's floor. Just one more day to go!"), 8);
    }
  }
  // The Treetop Castle: the whole crew builds it in 2 days
  if (state.castle === "coming") {
    state.castle = "here";
    showBea();
    sound(function () { playNoise(0, 2.5, 200, 120, 0.25); });
    say("You hear LOTS of helicopters! Builder Bea and her whole crew are here for the castle. Go and talk to her in your glade.", 8);
  } else if (state.castle === "building") {
    state.castleDays++;
    if (state.castleDays >= CASTLE.days) {
      state.castle = "done";
      rebuildHome();
      hideBea();
      showCard("You wake up and look out... and your mouth falls open.\n\nOn the other side of your Grand Treehouse, held up by four giant trees, is the TREETOP CASTLE! Stone walls with battlements, four turrets with flags, a gate, a courtyard with a fountain and a golden T. rex, and a Great Hall with a throne, a banquet table, a royal bed and a huge fireplace. And in the middle, a tower taller than any tree on the island!\n\nGo up to your Grand Treehouse and cross the bridge on its west side. Climb the stairs in the Great Hall to reach the top of the tower.", save);
    } else {
      rebuildHome();
      say("Day 1 of the castle is done! The crew has the four giant trees ready, the floor laid and the walls going up. One more day!", 8);
    }
  }
  // Your monkey friends bring you fruit in the morning
  const pals = monkeys.filter(monkeyFriend).length;
  if (pals) {
    give("banana", pals * 2);
    give("berry", pals);
    say("Your " + (pals > 1 ? pals + " monkey friends bring" : "monkey friend brings") + " you " + pals * 2 + " bananas and " + pals + " berr" + (pals > 1 ? "ies" : "y") + " for breakfast!", 6);
  }
  // Babies sleeping in the pet den or the barn grow a little every night
  if (state.built.den || state.locked) {
    for (const p of state.pets) p.grow = Math.min(1, p.grow + 0.2);
  }
  const eggs = (state.nestEgg ? [state.nestEgg] : []).concat(state.hatchEggs);
  if (eggs.length) {
    // The eggs hatch!
    state.nestEgg = false;
    state.hatchEggs = [];
    for (const egg of eggs) {
      if (state.pets.length < MAX_PETS) state.pets.push({ kind: eggKind(egg), name: "", grow: 0, fedAt: -999, skill: 0, trainedAt: -999, fetchAt: 0 });
    }
    rebuildHome();
    addPets();
    sound(playJingle);
    askName();
  }
}

// Each new baby needs a name. (If two hatch at once, you are asked twice.)
function defaultName(n) {
  const p = state.pets[n];
  const list = PET_KINDS[p.kind].names;
  const same = state.pets.slice(0, n).filter(function (one) { return one.kind === p.kind; }).length;
  return list[same % list.length];
}
function askName() {
  const n = state.pets.findIndex(function (p) { return !p.name; });
  if (n < 0) return;
  const kind = PET_KINDS[state.pets[n].kind];
  mode = "name";
  el("name").hidden = false;
  el("name-text").textContent = (n === 0 ? "An egg has cracked open, and a baby " : "Another egg has hatched! A baby ") + kind.name + " is blinking up at you. When it grows up: " + kind.power.charAt(0).toLowerCase() + kind.power.slice(1) + ". What will you call it?";
  el("pet-name").value = "";
  el("pet-name").placeholder = defaultName(n);
  if (document.exitPointerLock) document.exitPointerLock();
}

// How far you can wade into the lake, in 64 directions. (The fish swim just inside that line.)
const wade = [];
for (let n = 0; n < 64; n++) wade.push(wadeLine(n / 64 * Math.PI * 2));

function tick(dt) {
  const before = timeOfDay();
  state.time += dt;
  const tod = timeOfDay();
  if (before < DUSK && tod >= DUSK) say("The sun is going down. Head home to your treehouse!", 6);
  if (before < DARK && tod >= DARK) say("It is night. Raptors prowl the forest near your tree. You are safe up in the treehouse.", 7);
  const day = Math.floor(state.time / DAY) + 1;
  if (day !== state.day) newDay(day);
  if (mode !== "play") return;

  updateMonoMove(dt);
  updateMosasaur(dt);
  updateFishing(dt);
  updateRaid(dt);
  if (theme && getAudio().currentTime > theme.until) theme = null;
  if (me.gondola) updateGondola(dt);
  else if (me.carousel) updateCarousel(dt);
  else if (me.train) updateTrain(dt);
  else if (me.zip) updateZip(dt);
  else moveMe(dt);
  updateMonkeys(dt);
  updateStorm(dt);
  updateCyclone(dt);
  me.out = state.time < state.safeUntil;
  updateDinos(dt);
  updateFlyers(dt);
  updateFlares(dt);
  updateDarts(dt);
  updateLocusts(dt);
  drawLocusts();
  if (window.updateOwen) { updateOwen(dt); drawOwen(); }
  if (window.updateTrucks) { updateTrucks(); updatePeople(dt); }
  if (window.updateHybrid) updateHybrid(dt);
  if (window.updateQuetz) { updateQuetz(dt); drawQuetz(); }
  if (window.updatePens) updatePens();
  if (window.updateJet) updateJet(dt);

  // Finding the new places
  if (wall - (tick.placeAt || 0) > 0.5) {
    tick.placeAt = wall;
    const here = me.under ? underPlace(me.x, me.z) : !me.up && placeAt(me.x, me.z);
    if (here === "The Radio Tower" && !state.sawRadio) {
      state.sawRadio = true;
      say("At the very top of Rex Ridge stands an old radio tower, its red light blinking. There's a radio set by the hut door!", 7);
      checkGoals();
    }
    const parkWords = {
      "Lost Park": "Long ago this was a dinosaur park. Look out for the Great Aviary and the Mosasaur Stadium!",
      "The Great Aviary": "A gigantic glass dome, as tall as a skyscraper, full of pterosaurs! Some fly in and out through a huge crack near the top.",
      "Central Hub": "Tunnels lead off in every direction. There's a big map on the wall.",
      "Generator Room": "Three gigantic generators, still humming after all these years. There's electrical wire lying about!",
      "Cold Storage": "Brrr! Frosty crates of old supplies.",
      "Control Room": "Rows of old computer screens. One says HYBRID LAB: KEYCARD ONLY. Is there a keycard on one of the desks?",
      "Hybrid Lab": "Tanks of bubbling green liquid... and in the middle, an incubator, glowing red. There's an EGG inside!",
      "Lost Park Visitor Centre": "There's a giant skeleton in the middle, and an old gift shop in the corner. Is there anything left on the shelves?",
      "Petting Zoo": "Baby dinosaurs! Go and pet them (gently).",
      "Truck Depot": "A big flat clearing by the dock, with tyre tracks all over it. What could park here?",
      "Redwood Valley": "Wow! These redwood trees are GIGANTIC, taller than any tree you've ever seen. Something with enormous claws is rustling about...",
      "The Giant Stump": "The stump of the biggest redwood that ever grew. You could hold a party on top of it! Count the rings: it was thousands of years old.",
      "Dinoville Harbour": "A busy harbour, with the ferry tied up at the pier. This is where the trucks bring the dinosaurs from Treetop Island.",
      "Dinoville Town Square": "A fountain with a statue of a Parasaurolophus in the middle, and shops all round. People and dinosaurs everywhere!",
      "Dino Sanctuary": "A huge fenced meadow, where the big dinosaurs from Treetop Island live, safe and happy. People come to watch them from the gate.",
      "Dinoville Park": "Trees, a pond, and benches... and Gallimimus zooming about between the joggers!",
      "Pyroraptor Paddock": "An old raptor paddock: tall concrete pillars, thick cables, and a massive gate. But part of the fence has crashed down... and something red is moving inside.",
      "Atrociraptor Paddock": "A raptor paddock in the middle of the desert. The fence is broken, and there are clawed footprints going in and out of the gap...",
      "Utahraptor Paddock": "A huge raptor paddock, half buried in snow. The broken fence wires are fizzing. Whatever lives here is BIG.",
      "Deinonychus Paddock": "An old raptor paddock in the forest. A sign by the gap says KEEP OUT! RAPTORS. Good advice!",
      "Dromaeosaurus Paddock": "A raptor paddock, overgrown with ferns. Little feathery raptors dart in and out through the broken fence.",
      "Owen's Camp": "A tent, a crackling campfire, a weather station... and a pen for raptors! Someone lives here.",
      "Cyclone Bunker": "A low concrete hump with a heavy steel door. If a cyclone ever comes, this is the place to be!",
      "Grand Isle": "It's ENORMOUS! Hills and forests as far as you can see, and a giant mountain in the middle.",
      "Titan Valley": "A wide grassy valley... and the ground is shaking. Look up! Titanosaurus: the biggest dinosaurs that ever lived!",
      "Giant's Peak": "The tallest mountain you've ever climbed, with snow on the very top. You can see the whole of Grand Isle from up here!",
      "Hidden Lake": "A deep blue lake, hidden among the hills. Something big swims in it... and something with a sail on its back hunts along the shore.",
      "Thunder Jungle": "Thick, steamy jungle. Rustling in the leaves all round you... raptors!",
      "Dino Carousel": "An old merry-go-round with dinosaurs to ride. It still works!",
      "Rainbow Reef": "Corals of every colour, and shoals of fish! Look for seashells on the sea floor.",
      "The Glowing Grotto": "A cave under a rocky island, full of glowing blue crystals!",
      "The Sunken Ferry": "The old Lost Park ferry, lying on the sea floor. Swim in through the hole in its side... is that a chest?",
      "Mosasaur Stadium": "Rows and rows of seats round a deep blue lagoon... and something ENORMOUS is swimming in it! Bring a fish to the feeding platform.",
    };
    if (parkWords[here] && !state.visited[here]) {
      state.visited[here] = true;
      sound(playJingle);
      say("You found " + here + "! " + parkWords[here], 8);
    }
    const spot = NEW_PLACES.find(function (p) { return p.name === here; });
    if (spot && !state.visited[spot.name]) {
      state.visited[spot.name] = true;
      sound(playJingle);
      say("You found " + spot.name + "! " + { "Whispering Waterfall": "Listen to the water... is something shining by the pool?", "Glowcap Grove": "Giant mushrooms! They glow at night. The little ones are good to eat.", "The Old Stone Temple": "Climb the steps! Something golden glitters at the top.", "Shipwreck Cove": "An old sailing ship, smashed on the beach. Is there treasure?" }[spot.name], 7);
      checkGoals();
    }
  }
  updateThrown(dt);

  // The new lands: say hello the first time you go into each one
  const land = !me.up && biomeAt(me.x, me.z);
  if (land && !state.entered[land]) {
    state.entered[land] = true;
    sound(playJingle);
    say("You have reached " + BIOMES[land].name + "! " + { tundra: "Snow crunches under your feet. Look for glittering ice crystals, frost berries, and the Ice Cave.", desert: "Hot sand stretches away to the horizon. Dig where you see an X, and look out for the Oasis.", volcano: "The ground rumbles. Look for shiny black obsidian, and stay out of the lava!" }[land], 8);
    checkGoals();
  }
  // Lava hurts, even in Lava boots
  if (!me.up && lavaAt(me.x, me.z)) hurt(12, null, "OUCH! Hot lava! Get out!");
  // Fish swim round the lake
  for (const fish of finds.fish) {
    fish.angle = (fish.angle + fish.speed * dt + Math.PI * 2) % (Math.PI * 2);
    const far = wade[Math.floor(fish.angle / (Math.PI * 2) * 64) % 64] - 1.6 + Math.sin(fish.angle * 5) * 0.8;
    fish.x = LAKE.x + Math.cos(fish.angle) * far;
    fish.z = LAKE.z + Math.sin(fish.angle) * far;
  }

  // Getting hungry. With an empty tummy you slowly get weaker. With a full one you slowly get better.
  state.food = Math.max(0, state.food - dt * 100 / 540);
  if (state.food <= 0) {
    state.health -= dt * 1.4;
    if (state.health <= 0) faint(null);
  } else if (state.food > 40) {
    state.health = Math.min(100, state.health + dt * 0.5);
  }

  // The ground shakes when the T. rex walks near
  const rex = dinos.find(function (d) { return d.kind === "rex"; });
  if (rex && rex.moving && gap(rex, me) < 90 && wall > (tick.thudAt || 0)) {
    tick.thudAt = wall + (rex.mood === "chase" ? 0.45 : 0.9);
    soundThud();
    shake = Math.max(shake, 0.5 * (1 - gap(rex, me) / 90));
  }

  near = findNear();
  if (state.time - lastCheck > 0.5) {
    lastCheck = state.time;
    checkGoals();
  }
  if (state.time - lastSave > 30) save();
}

// ===== 10. Drawing =====
// What you hold in your hand: a spear, or a burning torch
const hand = new THREE.Group();
const spearModel = new THREE.Group();
piece(spearModel, new THREE.CylinderGeometry(0.02, 0.025, 1.7, 6), paint(0x8a6238), 0, 0, 0).rotation.x = Math.PI / 2;
piece(spearModel, new THREE.ConeGeometry(0.05, 0.22, 5), paint(0x9a9a9e), 0, 0, -0.95).rotation.x = -Math.PI / 2;
const torchModel = new THREE.Group();
piece(torchModel, new THREE.CylinderGeometry(0.025, 0.03, 0.6, 6), paint(0x8a6238), 0, 0, 0);
const flame = piece(torchModel, new THREE.ConeGeometry(0.07, 0.22, 6), bright(0xffb02a), 0, 0.4, 0);
torchModel.scale.setScalar(0.5);
torchModel.position.set(0, -0.02, -0.25);
const torchLight = new THREE.PointLight(0xffb060, 0, 26);
// The flames on the tip of a Flaming spear (hidden until you have one)
const spearFire = new THREE.Group();
spearFire.position.set(0, 0, -1.02);
const spearFlames = [0xff5a1a, 0xffa02a, 0xffe14a].map(function (colour, n) {
  const cone = piece(spearFire, new THREE.ConeGeometry(0.07 - n * 0.015, 0.3 - n * 0.06, 6), bright(colour), 0, 0.1, 0);
  cone.castShadow = false;
  return cone;
});
spearModel.add(spearFire);
const spearLight = new THREE.PointLight(0xff8a3a, 0, 14);
spearLight.position.set(0, 0.2, -1);
spearModel.add(spearLight);
hand.add(spearModel, torchModel, torchLight);
camera.add(hand);
scene.add(camera);

const strings = {};
function setText(id, text) {
  if (strings[id] === text) return;
  strings[id] = text;
  el(id).innerHTML = text;
}

// The map never changes, so the land is painted once, on a hidden canvas.
// Each dot on the map is MAP_SCALE metres across (the island is big now!)
const MAP_SCALE = 6.7;
const mapBase = document.createElement("canvas");
mapBase.width = mapBase.height = 150;
(function () {
  const pen = mapBase.getContext("2d");
  for (let i = 0; i < 150; i++) {
    for (let k = 0; k < 150; k++) {
      const x = (i - 75) * MAP_SCALE;
      const z = (k - 75) * MAP_SCALE;
      const y = groundAt(x, z);
      const land = biomeAt(x, z);
      pen.fillStyle = y < 0 ? "#2f8ab8" : land === "tundra" ? "#f0f6ff" : land === "desert" ? "#e8c070" : land === "volcano" ? (lavaAt(x, z) ? "#ff6a1a" : "#4a3a36") : y < 1.2 ? "#e8d8a0" : bump(x, z, RIDGE, RIDGE.r) > 0.5 ? "#8a8478" : forestAt(x, z) > 0.2 ? "#2f7a38" : "#6ab84a";
      pen.fillRect(i, k, 1, 1);
    }
  }
  pen.font = "8px sans-serif";
  pen.textAlign = "center";
  for (const place of [LAKE, MARSH, MEADOW, WOODS, RIDGE]) {
    pen.fillStyle = "#000";
    pen.fillText(place.name.split(" ")[1], place.x / MAP_SCALE + 76, place.z / MAP_SCALE + 79);
    pen.fillStyle = "#fff";
    pen.fillText(place.name.split(" ")[1], place.x / MAP_SCALE + 75, place.z / MAP_SCALE + 78);
  }
  // The new places, and the radio tower
  for (const p of NEW_PLACES) {
    pen.fillStyle = "#000";
    pen.fillRect(p.x / MAP_SCALE + 73, p.z / MAP_SCALE + 73, 5, 5);
    pen.fillStyle = "#ffd76a";
    pen.fillRect(p.x / MAP_SCALE + 74, p.z / MAP_SCALE + 74, 3, 3);
  }
  pen.fillStyle = "#ff3a2a";
  pen.fillRect(RADIO.x / MAP_SCALE + 74, RADIO.z / MAP_SCALE + 72, 2, 6);
  // Monkey Woods
  pen.fillStyle = "#000";
  pen.fillRect(MONKEY_WOOD.x / MAP_SCALE + 73, MONKEY_WOOD.z / MAP_SCALE + 73, 5, 5);
  pen.fillStyle = "#c8843a";
  pen.fillRect(MONKEY_WOOD.x / MAP_SCALE + 74, MONKEY_WOOD.z / MAP_SCALE + 74, 3, 3);
  pen.fillStyle = "#000";
  pen.fillText("Monkeys", MONKEY_WOOD.x / MAP_SCALE + 72, MONKEY_WOOD.z / MAP_SCALE + 70);
  pen.fillStyle = "#ffd8a0";
  pen.fillText("Monkeys", MONKEY_WOOD.x / MAP_SCALE + 71, MONKEY_WOOD.z / MAP_SCALE + 69);
  // Lost Park: the aviary and the stadium
  pen.fillStyle = "rgba(200, 236, 255, 0.9)";
  pen.beginPath(); pen.arc(AVIARY.x / MAP_SCALE + 75.5, AVIARY.z / MAP_SCALE + 75.5, AVIARY.r / MAP_SCALE, 0, Math.PI * 2); pen.fill();
  pen.strokeStyle = "#000"; pen.lineWidth = 1; pen.stroke();
  pen.fillStyle = "#2a7aa8";
  pen.beginPath(); pen.ellipse(STADIUM.x / MAP_SCALE + 75.5, STADIUM.z / MAP_SCALE + 75.5, STADIUM.rx / MAP_SCALE, STADIUM.rz / MAP_SCALE, PARK_ARM.a, 0, Math.PI * 2); pen.fill();
  pen.stroke();
  // The tunnels (once you've found a way in)
  if (Object.keys(state.hatches).length) {
    pen.strokeStyle = me.under ? "rgba(255, 140, 60, 0.95)" : "rgba(255, 140, 60, 0.45)";
    pen.lineWidth = me.under ? 2 : 1;
    for (const [a, b] of UNDER_LINKS) {
      pen.beginPath();
      pen.moveTo(UNDER_NODES[a].x / MAP_SCALE + 75.5, UNDER_NODES[a].z / MAP_SCALE + 75.5);
      pen.lineTo(UNDER_NODES[b].x / MAP_SCALE + 75.5, UNDER_NODES[b].z / MAP_SCALE + 75.5);
      pen.stroke();
    }
    pen.lineWidth = 1;
    for (const id in state.hatches) { pen.fillStyle = "#ff8a3a"; pen.fillRect(UNDER_NODES[id].x / MAP_SCALE + 74, UNDER_NODES[id].z / MAP_SCALE + 74, 3, 3); }
  }
  // Treetop Dock, and the boat (wherever you left it)
  pen.fillStyle = "#000";
  pen.fillRect(DOCK.x / MAP_SCALE + 73, DOCK.z / MAP_SCALE + 73, 5, 5);
  pen.fillStyle = "#c89a5a";
  pen.fillRect(DOCK.x / MAP_SCALE + 74, DOCK.z / MAP_SCALE + 74, 3, 3);
  if (state.boat) {
    pen.fillStyle = "#ffffff";
    pen.fillRect(state.boat.x / MAP_SCALE + 74.5, state.boat.z / MAP_SCALE + 74.5, 2, 2);
  }
  for (const spot of [VISITOR, ZOO, CAROUSEL]) {
    pen.fillStyle = "#000";
    pen.fillRect(spot.x / MAP_SCALE + 73, spot.z / MAP_SCALE + 73, 5, 5);
    pen.fillStyle = "#ffd23a";
    pen.fillRect(spot.x / MAP_SCALE + 74, spot.z / MAP_SCALE + 74, 3, 3);
  }
  if (state.fins) {
    // Under the sea
    for (const spot of [REEF, GROTTO, FERRY]) {
      pen.strokeStyle = "#7ae8ff";
      pen.lineWidth = 1.5;
      pen.beginPath(); pen.arc(spot.x / MAP_SCALE + 75.5, spot.z / MAP_SCALE + 75.5, 3, 0, Math.PI * 2); pen.stroke();
    }
    pen.lineWidth = 1;
  }
  const label = parkSpot(300, 0);
  pen.fillStyle = "#000";
  pen.fillText("Lost Park", label.x / MAP_SCALE + 66, label.z / MAP_SCALE + 72);
  pen.fillStyle = "#ffd23a";
  pen.fillText("Lost Park", label.x / MAP_SCALE + 65, label.z / MAP_SCALE + 71);
  // The old monorail track and its stations, and your zip line stations
  pen.strokeStyle = "rgba(60, 60, 60, 0.8)";
  pen.lineWidth = 1.5;
  pen.beginPath();
  MONORAIL.forEach(function (st, n) { const x = st.x / MAP_SCALE + 75.5, y = st.z / MAP_SCALE + 75.5; if (n) pen.lineTo(x, y); else pen.moveTo(x, y); });
  pen.stroke();
  for (const st of MONORAIL) {
    pen.fillStyle = "#000";
    pen.fillRect(st.x / MAP_SCALE + 73, st.z / MAP_SCALE + 73, 5, 5);
    pen.fillStyle = "#b8b4aa";
    pen.fillRect(st.x / MAP_SCALE + 74, st.z / MAP_SCALE + 74, 3, 3);
  }
  if (state.lodge === "done") {
    for (const st of ZIP_STATIONS) {
      pen.fillStyle = "#000";
      pen.fillRect(st.x / MAP_SCALE + 73.5, st.z / MAP_SCALE + 73.5, 4, 4);
      pen.fillStyle = state.zips[st.id] ? "#4ae86a" : "#ff8a1a";
      pen.fillRect(st.x / MAP_SCALE + 74.5, st.z / MAP_SCALE + 74.5, 2, 2);
    }
  }
  // The Oviraptor Pen
  pen.fillStyle = "#000";
  pen.fillRect(OVI_PEN.x / MAP_SCALE + 73, OVI_PEN.z / MAP_SCALE + 73, 5, 5);
  pen.fillStyle = "#8ad0e8";
  pen.fillRect(OVI_PEN.x / MAP_SCALE + 74, OVI_PEN.z / MAP_SCALE + 74, 3, 3);
  pen.fillStyle = "#000";
  pen.fillText("Oviraptors", OVI_PEN.x / MAP_SCALE + 72, OVI_PEN.z / MAP_SCALE + 70);
  pen.fillStyle = "#d8f4ff";
  pen.fillText("Oviraptors", OVI_PEN.x / MAP_SCALE + 71, OVI_PEN.z / MAP_SCALE + 69);
  // The names of the three new lands
  for (const id in BIOMES) {
    const word = BIOMES[id].name.split(" ").pop();
    pen.fillStyle = "#000";
    pen.fillText(word, BIOMES[id].x / MAP_SCALE + 76, BIOMES[id].z / MAP_SCALE + 76);
    pen.fillStyle = id === "tundra" ? "#4a6a9a" : "#fff";
    pen.fillText(word, BIOMES[id].x / MAP_SCALE + 75, BIOMES[id].z / MAP_SCALE + 75);
  }
  // The old buildings: a grey square, and a name
  for (const ruin of RUINS) {
    pen.fillStyle = "#000";
    pen.fillRect(ruin.x / MAP_SCALE + 72, ruin.z / MAP_SCALE + 72, 6, 6);
    pen.fillStyle = "#c8c4b8";
    pen.fillRect(ruin.x / MAP_SCALE + 73, ruin.z / MAP_SCALE + 73, 4, 4);
    const word = ruin.name.split(" ").pop();
    pen.fillStyle = "#000";
    pen.fillText(word, ruin.x / MAP_SCALE + 76, ruin.z / MAP_SCALE + 69);
    pen.fillStyle = "#e8e4d8";
    pen.fillText(word, ruin.x / MAP_SCALE + 75, ruin.z / MAP_SCALE + 68);
  }
})();

function drawMap() {
  const pen = el("map").getContext("2d");
  if (isleGap(me.x, me.z) < GRAND_ISLE.r + 250 && window.drawIsleMap) return drawIsleMap(pen);
  if (me.x < -1700 && window.drawTownMap) return drawTownMap(pen);      // (on Grand Isle: its own map)
  pen.drawImage(mapBase, 0, 0);
  const dot = function (thing, colour, size) {
    pen.fillStyle = colour;
    pen.fillRect(thing.x / MAP_SCALE + 75 - size / 2, thing.z / MAP_SCALE + 75 - size / 2, size, size);
  };
  dot(HOME, "#000", 7);
  dot(HOME, "#ffd23a", 5);
  // The lookout lets you see every dinosaur: red for hunters, orange for spitters, pale for the rest
  // A grown-up Parasaurolophus with you hears the hunters nearby, so your map shows them
  const listener = !state.built.lookout && (petNear("para", me, 30) || petNear("atroci", me, 30));
  const spotter = !state.built.lookout && petNear("ptero", me, 30);
  if (listener) {
    for (const d of dinos) {
      if (d.herd.act === "hunter" && gap(d, me) < 110) dot(d, "#ff2a1a", d.kind === "rex" ? 5 : 3);
    }
  }
  if (state.built.lookout || spotter) {
    for (const f of flyers) dot(f, "#d88aff", 3);
    for (const d of dinos) {
      if (d.isPet) dot(d, "#4ac8ff", 3);
      else dot(d, d.herd.act === "hunter" ? "#ff2a1a" : d.herd.act === "spitter" ? "#ff9a2a" : "#d8f0c0", d.kind === "rex" ? 5 : d.herd.act === "hunter" ? 3 : 2);
    }
  }
  // Your monkey friends: little brown dots
  for (const m of monkeys) if (monkeyFriend(m)) dot(m, "#c8843a", 3);
  if (window.owenMapDots) owenMapDots(dot);
  if (state.jet) { dot(state.jet.fixed ? state.jet : JET_WRECK, "#000", 5); dot(state.jet.fixed ? state.jet : JET_WRECK, "#4a9aff", 3); }      // (the jet)
  // You: a white dot, with a line showing which way you are facing
  dot(me, "#000", 5);
  dot(me, "#fff", 3);
  pen.strokeStyle = "#fff";
  pen.beginPath();
  pen.moveTo(me.x / MAP_SCALE + 75, me.z / MAP_SCALE + 75);
  pen.lineTo(me.x / MAP_SCALE + 75 - Math.sin(me.yaw) * 7, me.z / MAP_SCALE + 75 - Math.cos(me.yaw) * 7);
  pen.stroke();
}

function drawHud() {
  const tod = timeOfDay();
  el("health-fill").style.width = Math.max(0, state.health) + "%";
  el("food-fill").style.width = state.food + "%";
  el("run-fill").style.width = me.stamina * 100 + "%";
  el("jet-bar").hidden = el("jet-label").hidden = !state.wings;
  el("air-bar").hidden = el("air-label").hidden = !state.fins;
  if (state.fins) el("air-fill").style.width = state.air / AIR_SECS * 100 + "%";
  if (state.wings) el("jet-fill").style.width = (state.jetFuel || 0) / wingsSecs() * 100 + "%";
  const part = tod < 0.2 ? "morning" : tod < 0.45 ? "midday" : tod < DUSK ? "afternoon" : tod < DARK ? "sunset" : "night";
  setText("clock", "Day " + state.day + " · " + monthLabel() + " · " + part + " · " + (me.train ? "On the monorail" : me.boat ? "In the motorboat" : me.gondola ? "On the gondola" : me.gyro ? "In the gyrosphere" : me.high ? "The lookout" : me.grand ? (me.tower ? "The castle tower" : inCastle() ? "Treetop Castle" : onLodge() ? "Sky Lodge" : "Grand Treehouse") : me.up ? state.design.name : me.under ? underPlace(me.x, me.z) : placeAt(me.x, me.z)));
  let bag = "";
  for (const type in ITEMS) {
    if (state.bag[type]) bag += "<span>" + ITEMS[type].name + " " + state.bag[type] + "</span>";
  }
  setText("bag", bag || "<span>Your bag is empty</span>");
  const tools = [];
  if (foodCount()) tools.push("Q: eat");
  if (state.tools.spear) tools.push(thrown ? "E: call your spear back" : "J: jab   F: throw spear");
  if (state.tools.torch) tools.push("T: torch" + (state.lit ? " (lit)" : ""));
  if (state.bag.scarer) tools.push("B: bird scarer (" + state.bag.scarer + ")");
  if (state.tools.tranq) tools.push("Z: dart (" + state.bag.darts + ")");
  if (state.bag.flare) tools.push("X: flare (" + state.bag.flare + ")");
  if (state.built.horn) tools.push("H: horn" + (state.time < state.hornAt ? " (wait)" : ""));
  if (state.pets.some(function (p) { return p.skill >= 1; })) tools.push("R: " + (state.stay ? "call your raptors" : "raptors stay"));
  if (state.pets.some(function (p) { return p.skill >= 3; })) tools.push("G: go get them");
  setText("keys-line", tools.join(" &nbsp; "));
  let hint = "";
  if (mode === "play") {
    if (near) hint = "E: " + near.text;
    else if (state.food < 25) hint = "You are hungry! Press Q to eat";
    else if (!locked) hint = "Click the game to look around with the mouse (or use the arrow keys)";
  }
  setText("hint", hint);
  el("hint").hidden = !hint;
  if (!el("toast").hidden && wall > toastUntil) el("toast").hidden = true;
  el("tint").style.boxShadow = wall - hurtAt < 0.5 ? "inset 0 0 90px 30px rgba(220, 30, 20, 0.7)" : state.health < 30 ? "inset 0 0 70px 10px rgba(220, 30, 20, 0.4)" : "none";
  el("splat").style.opacity = clamp((state.blind - state.time) / 1.5, 0, 1);
  if (wall - (drawHud.mapAt || 0) > 0.3) {
    drawHud.mapAt = wall;
    drawMap();
  }
}

const SKIES = { day: new THREE.Color(0x9fd8f4), dusk: new THREE.Color(0xf0a868), night: new THREE.Color(0x0c1830) };
// The colour high up in the sky (the sky fades from the horizon colour up to this)
const SKY_TOP = { day: new THREE.Color(0x3d7fd8), night: new THREE.Color(0x02060f) };
const cloudColour = new THREE.Color();
const nowSky = new THREE.Color();
const tintSky = new THREE.Color();

function draw(dt) {
  wall += dt;
  updateFestive(dt);
  shake = Math.max(0, shake - dt);
  const tod = timeOfDay();

  // ----- The camera -----
  if (mode === "intro" || mode === "design") {
    // Circle slowly round the treehouse. (In the designer, the left and right arrow keys turn it.)
    spin += dt * (mode === "design" ? ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 1.5 + 0.06 : 0.1);
    const far = mode === "design" ? 21 : 30;
    camera.position.set(HOME.x + Math.sin(spin) * far, homeY + DECK + (mode === "design" ? 6 : 9), HOME.z + Math.cos(spin) * far);
    // Look a little to one side, so the treehouse is not hidden behind the designer's buttons
    const aside = mode === "design" ? -5.5 : 0;
    camera.lookAt(HOME.x + Math.cos(spin) * aside, homeY + DECK + 2.6, HOME.z - Math.sin(spin) * aside);
  } else {
    const sway = wall < swingUntil ? Math.sin(wall * 2.6) * 0.5 : 0;
    camera.position.set(me.x + (Math.random() - 0.5) * shake * 0.3, me.y + (Math.random() - 0.5) * shake * 0.3 + (me.moving && !me.up ? Math.abs(Math.sin(wall * (me.running ? 12 : 8))) * 0.05 : 0), me.z + sway * 2);
    camera.rotation.set(me.pitch + sway * 0.2, me.yaw, 0);
  }

  // ----- The sky: the sun goes over by day, and the moon by night -----
  const sunTurn = tod / DARK * Math.PI;                   // 0 at sunrise, half a turn at nightfall
  const dark = tod < 0.04 ? 1 - tod / 0.04 : smooth((tod - DUSK - 0.03) / (DARK - DUSK));   // 0 = day, 1 = night
  const glow = Math.max(0, 1 - Math.abs(tod - DUSK - 0.03) / 0.08, 1 - tod / 0.06);          // 1 at sunset and sunrise
  nowSky.copy(SKIES.day).lerp(SKIES.dusk, glow * 0.8);
  // In the new lands the sky (and the mist) take on their colours: white, gold, or smoky red
  let landHere = null;
  let landMuch = 0;
  for (const id in BIOMES) {
    const much = biomeWeight(id, camera.position.x, camera.position.z);
    if (much > landMuch) {
      landMuch = much;
      landHere = id;
    }
  }
  if (landHere) nowSky.lerp(tintSky.setHex(BIOMES[landHere].fog), landMuch * 0.65);
  nowSky.lerp(SKIES.night, dark);
  const storm = drawStorm(dt, wall);
  drawCyclone(dt);
  nowSky.lerp(STORM_GREY, storm * 0.6 * (1 - dark * 0.6)).lerp(FLASH_WHITE, stormFlash * 0.45);
  scene.fog.color.copy(nowSky);
  renderer.setClearColor(nowSky);
  skyDome.position.copy(camera.position);
  skyDome.material.uniforms.bottom.value.copy(nowSky);
  skyDome.material.uniforms.top.value.copy(SKY_TOP.day).lerp(SKIES.dusk, glow * 0.3).lerp(SKY_TOP.night, dark).lerp(STORM_GREY, storm * 0.7 * (1 - dark * 0.6)).lerp(FLASH_WHITE, stormFlash * 0.4);
  cloudColour.setHex(0xffffff).lerp(SKIES.dusk, glow * 0.6).multiplyScalar((1 - dark * 0.85) * (1 - storm * 0.45));
  clouds.userData.white.color.copy(cloudColour);
  clouds.userData.white.emissive.copy(cloudColour).multiplyScalar(0.55);
  clouds.rotation.y += dt * 0.003;
  scene.fog.far = (420 - dark * 250) * (1 - storm * 0.4);
  skyLight.intensity = (0.62 - dark * 0.42) * (1 - storm * 0.35) + stormFlash * 1.2;
  sunLight.color.setHex(0xfff0d0).lerp(tintSky.setHex(0xffa860), glow * 0.75);            // golden light at sunrise and sunset
  sunLight.intensity = 0.75 * (1 - dark) * (0.4 + 0.6 * Math.sin(Math.min(Math.PI, sunTurn))) * (1 - storm * 0.8);
  const focus = camera.position;
  sunLight.target.position.set(focus.x, 0, focus.z);
  sunLight.position.set(focus.x + Math.cos(sunTurn) * 110, 40 + Math.sin(Math.min(Math.PI, sunTurn)) * 110, focus.z + 50);
  sunBall.position.set(focus.x + Math.cos(sunTurn) * 900, Math.sin(sunTurn) * 700, focus.z + 300);
  sunBall.visible = tod < DARK + 0.02;
  const moonTurn = (tod - DARK) / (1 - DARK) * Math.PI;
  moonBall.position.set(focus.x + Math.cos(moonTurn) * 900, Math.sin(moonTurn) * 600, focus.z - 300);
  moonBall.visible = tod > DARK;
  stars.material.opacity = dark;
  stars.position.copy(focus);
  sea.position.set(focus.x, sea.position.y, focus.z);
  showNearLand(focus.x, focus.z);

  // ----- Your treehouse: the flag flaps, the fire flickers, the lanterns glow at night -----
  const parts = homeModel.userData;
  if (parts.flag) parts.flag.rotation.y = Math.sin(wall * 3) * 0.25;
  if (parts.holo) parts.holo.rotation.y += dt * 0.8;             // (the Metal Dome's hologram turns)
  if (parts.radar) parts.radar.rotation.y += dt * 1.2;           // (its radar dish sweeps round)
  if (parts.beacon) parts.beacon.visible = Math.sin(wall * 4) > 0;     // (and its beacon blinks)
  if (parts.scarer) parts.scarer.rotation.y += dt * 5;
  // Treetop Island 3: the radio light blinks, the waterfall flows, mushrooms glow at night, the fire crackles
  radioLight.visible = Math.sin(wall * 3) > 0;
  // The ripples on the water drift, sparks fizz on the old monorail, and the butterflies and fireflies flutter
  rippleTexture.offset.x += dt * 0.004;
  rippleTexture.offset.y += dt * 0.0025;
  for (const spark of monoSparks) spark.visible = Math.sin(wall * 23 + spark.id) > 0.55;
  updateCritters(dt, wall, dark, storm);
  updateAviaryFlyers(dt);
  drawSea(dt);
  drawBoat();
  drawGondola(dt);
  drawGyro();
  drawUnder(dt);
  if (jetGlint) jetGlint.visible = !state.wings && Math.sin(wall * 1.7) > 0.97;
  drawSplashes(dt);
  fallWater.offset.y += dt * 1.2;
  for (const cap of glowcaps) cap.material.emissiveIntensity = 0.1 + dark * 0.7;
  if (parts.hearth) parts.hearth.scale.setScalar(1.5 + Math.sin(wall * 9) * 0.25);
  if (parts.castleFire) parts.castleFire.scale.setScalar(2 + Math.sin(wall * 8) * 0.35);
  if (parts.castleFlag) parts.castleFlag.rotation.y = Math.sin(wall * 2.5) * 0.3;
  if (parts.fountain) parts.fountain.scale.setScalar(1.3 + Math.sin(wall * 4) * 0.2);
  if (parts.pearlGlow) parts.pearlGlow.scale.setScalar(0.8 + dark * 1.4);
  if (beaModels) {
    beaModels.heli.userData.rotor.rotation.y += dt * (state.bea === "here" || state.lodge === "here" || state.castle === "here" ? 2 : 0.4);
    beaModels.crew.forEach(function (person, n) { person.userData.arm.rotation.x = state.bea === "building" || state.lodge === "building" || state.castle === "building" ? Math.sin(wall * 8 + n) * 0.8 - 0.6 : Math.sin(wall * 1.5 + n) * 0.1; });
  }
  // Decorations: wind chimes swing, the lava lamp bubbles, fairy lights twinkle
  if (parts.chimes) {
    parts.chimes.forEach(function (bar, n) { bar.rotation.z = Math.sin(wall * 2 + n) * 0.15; });
    if (me.up && !me.high && Math.random() < dt * 0.25) sound(function () { playTone(0, 0.6, 1320 + Math.random() * 600, 1320, 0.04); });
  }
  if (parts.blobs) parts.blobs.forEach(function (blob, n) { blob.position.y = blob.userData.y0 + ((wall * 0.15 + n * 0.37) % 1) * 0.32; });
  if (parts.bulbs) parts.bulbs.forEach(function (bulb, n) { bulb.visible = dark > 0.2 ? Math.sin(wall * 3 + n * 1.7) > -0.6 : true; });
  if (parts.crystals) {
    parts.crystals.forEach(function (c, n) { c.rotation.y += dt * (n ? -1.5 : 1.5); c.position.y = c.userData.y0 + Math.sin(wall * 2 + n * 3) * 0.15; });
    parts.halo.scale.setScalar(5 + Math.sin(wall * 3) * 0.8 + dark * 6);
  }
  if (parts.barnDoors) {
    for (const door of parts.barnDoors) door.rotation.y += ((state.locked ? 0 : door.userData.side * 1.7) - door.rotation.y) * Math.min(1, dt * 3);
  }
  parts.zzz.forEach(function (z, n) {
    z.position.y = 6.4 + n * 0.6 + ((wall * 0.4 + n / 3) % 1) * 1.5;
    z.material.opacity = 1 - ((wall * 0.4 + n / 3) % 1);
  });
  if (parts.swing) parts.swing.rotation.x = Math.sin(wall * 1.3) * (wall < swingUntil ? 0.5 : 0.06);
  parts.flames.forEach(function (one, n) {
    one.scale.y = 1 + Math.sin(wall * (9 + n * 3)) * 0.25;
  });
  if (parts.lamp) parts.lamp.intensity = 0.2 + dark * 1.1;
  if (parts.fireLight) parts.fireLight.intensity = 0.4 + dark * 0.8 + Math.sin(wall * 11) * 0.1;

  // ----- Smoke from the volcano, and snow or ash falling round you -----
  for (const puff of smoke) {
    puff.userData.t = (puff.userData.t + dt * 0.04) % 1;
    const t = puff.userData.t;
    puff.position.set(VOLCANO.x + Math.sin(t * 9 + puff.userData.n) * 3 + t * 30, groundAt(VOLCANO.x, VOLCANO.z) + 8 + t * 70, VOLCANO.z + Math.cos(t * 7) * 3);
    puff.scale.setScalar(3 + t * 14);
    puff.material.opacity = 0.65 * (1 - t);
  }
  const falling = landHere === "tundra" || landHere === "volcano" ? landMuch : 0;
  weather.visible = falling > 0.2 && mode !== "design" && mode !== "intro";
  if (weather.visible) {
    weather.material.color.setHex(landHere === "tundra" ? 0xffffff : 0x4a4448);
    weather.material.opacity = falling;
    weather.position.set(camera.position.x, camera.position.y - 12, camera.position.z);
    const spots = weather.geometry.attributes.position;
    for (let n = 0; n < spots.count; n++) {
      let y = spots.getY(n) - dt * (landHere === "tundra" ? 2.5 : 1.6);
      if (y < 0) y += 30;
      spots.setY(n, y);
      spots.setX(n, spots.getX(n) + Math.sin(wall + n) * dt * 0.4);
    }
    spots.needsUpdate = true;
  }

  // ----- The telescope zooms in -----
  const wantFov = zoom && mode === "play" ? 16 : 68;
  if (Math.abs(camera.fov - wantFov) > 0.05) {
    camera.fov += (wantFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();
  }
  hand.visible = !zoom && !me.driving;
  drawJeep(dt);
  for (const one of scarerModels) one.blades.rotation.y += dt * 4;

  // ----- What is in your hand -----
  const playing = mode === "play" || mode === "card";
  torchModel.visible = playing && state.lit;
  spearModel.visible = playing && !state.lit && !!state.tools.spear && !thrown;
  drawThrown();
  torchLight.intensity = state.lit && playing ? 1.1 + Math.sin(wall * 13) * 0.12 : 0;
  const burning = !!state.tools.flamespear;
  spearFire.visible = burning;
  spearLight.intensity = burning && spearModel.visible ? 0.7 + Math.sin(wall * 17) * 0.15 : 0;
  spearFlames.forEach(function (cone, n) { cone.scale.y = 1 + Math.sin(wall * (14 + n * 5)) * 0.35; });
  flyingFire.visible = burning;
  flyingFire.children.forEach(function (cone, n) { cone.scale.y = 1 + Math.sin(wall * (14 + n * 5)) * 0.35; });
  flame.scale.y = 1 + Math.sin(wall * 15) * 0.3;
  const thrust = Math.max(0, 1 - (wall - jabAt) / 0.25);
  hand.position.set(0.34, -0.3 - (me.moving ? Math.sin(wall * 8) * 0.012 : 0), -0.6 - thrust * 0.45);
  spearModel.rotation.set(0.12, 0.1, 0);

  if (wall - (draw.findsAt || 0) > 0.25) {
    // Things that have grown back appear again
    draw.findsAt = wall;
    for (const type in finds) {
      if (type !== "fish") drawFinds(type, state.time);
    }
  }
  drawFinds("fish", state.time);
  poseDinos(wall);
  drawFlares();
  drawHud();
}

// ===== 11. Saving =====
function save() {
  lastSave = state.time;
  if (me.train) {
    const off = monoWorld(MONORAIL[me.train.to], -3, -4.6);
    state.monoAt = me.train.to;
    state.at = { x: off.x, z: off.z, yaw: me.yaw, up: false, high: false, grand: false };
  } else if (me.under) {
    state.at = { x: me.x, z: me.z, yaw: me.yaw, up: false, under: true };
  } else if (me.boat) {
    state.at = { x: me.x, z: me.z, yaw: me.yaw, up: false, boat: true };
  } else if (me.gyro) {
    state.at = { x: me.x, z: me.z, yaw: me.yaw, up: false, gyro: true };
  } else if (me.gondola) {
    const end = me.gondola.up ? GONDOLA.b : GONDOLA.a;
    state.at = { x: end.x + 6, z: end.z + 6, yaw: me.yaw, up: false };
  } else state.at = me.zip ? (me.zip.land === "lodge" ? { x: HOME.x + lodgeSpot(LODGE_SPOTS.zip[0], LODGE.r - 1.6).x, z: HOME.z + lodgeSpot(LODGE_SPOTS.zip[0], LODGE.r - 1.6).z, yaw: me.yaw, up: true, high: false, grand: true } : { x: me.zip.x1, z: me.zip.z1, yaw: me.yaw, up: false, high: false, grand: false }) : { x: me.x, z: me.z, yaw: me.yaw, up: me.up, high: me.high, grand: me.grand, tower: me.tower };
  for (const type in finds) state.back[type] = finds[type].map(function (find) { return Math.round(find.back); });
  try {
    localStorage.setItem(SAVE, JSON.stringify(state));
  } catch (problem) { /* the browser won't let us save: keep playing anyway */ }
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(SAVE));
  } catch (problem) {
    return null;
  }
}

function begin(saved) {
  me.zip = null;
  resetLocusts();
  setTimeout(function () { if (window.resetOwen) resetOwen(); if (window.trucksBegin) trucksBegin(); if (window.hybridBegin) hybridBegin(); if (window.jetBegin) jetBegin(); }, 0);          // (once the saved game has loaded)
  for (const r of raiders) scene.remove(r.model.group);
  raiders.length = 0;
  if (raidHeli) { scene.remove(raidHeli); raidHeli = null; }
  if (raidCage) { scene.remove(raidCage); raidCage = null; }
  me.under = false;
  me.jet = false;
  me.boat = false;
  me.gyro = false;
  me.gondola = null;
  me.fishing = null;
  me.carousel = null;
  me.swimming = false;
  me.fly = false;
  me.train = null;
  monoMove = null;
  if (monoCar) monoCar.visible = true;
  state = freshState();
  if (saved) {
    for (const key in saved) state[key] = saved[key];
    registerHybrids(saved.hybrids);           // (your own hybrids, made in the Secret Hybrid Workshop)
    // (A game saved before you could have more than one raptor)
    if (saved.pet && !saved.pets) state.pets = [saved.pet];
    delete state.pet;
    for (const type in ITEMS) {
      state.bag[type] = state.bag[type] || 0;
      state.got[type] = state.got[type] || 0;
    }
    // (Games saved before there were other kinds of pet, or eggs of other kinds)
    if (state.nestEgg === true) state.nestEgg = "egg";
    state.chest = state.chest || {};
    state.visited = state.visited || {};
    state.radio = state.radio || "broken";
    state.bea = state.bea || "none";
    state.jeep = state.jeep || { fixed: false, x: JEEP_START.x, z: JEEP_START.z, yaw: JEEP_START.yaw };
    state.scarers = state.scarers || [];
    state.locked = !!state.locked;
    if (!Array.isArray(state.hatchEggs)) state.hatchEggs = [];
    if (saved.hatchery) for (let n = 0; n < saved.hatchery; n++) state.hatchEggs.push("egg");
    delete state.hatchery;
    state.pets.forEach(function (p) {
      p.kind = p.kind || "raptor";
      p.skill = p.skill || 0;
      if (p.trainedAt === undefined) p.trainedAt = -999;
      p.fetchAt = 0;
    });
  }
  if (!state.boat) state.boat = boatHome();
  if (!state.gyro) state.gyro = gyroHome();
  if (state.raid && state.raid.on) state.raid = null;            // (a raid can't carry on after loading)
  // Put the island back the way the save says: trees that were cut down, and things that were picked
  for (const tree of trees) {
    const gone = state.chopped.includes(tree.slot) || zipCleared(tree) || campCleared(tree);
    if (tree.gone !== gone) {
      tree.gone = gone;
      drawTree(tree);
    }
    tree.hits = 0;
  }
  for (const type in finds) {
    finds[type].forEach(function (find, n) {
      find.back = state.back[type] ? state.back[type][n] || 0 : 0;
    });
    drawFinds(type, state.time);
  }
  for (const d of dinos) {
    if (d.model) scene.remove(d.model.group, d.sign);
  }
  dinos.length = 0;
  spits.length = 0;
  flares.length = 0;
  makeDinos();
  addPets();
  if (!Array.isArray(state.logs)) state.logs = [];
  rebuildLogs();
  makeFlyers();
  rebuildHome();
  goHome();
  if (state.at) {
    me.x = state.at.x;
    me.z = state.at.z;
    me.yaw = state.at.yaw;
    me.up = state.at.up;
    me.high = !!state.at.high && !!state.built.lookout;
    me.grand = !!state.at.grand && !!state.built.grand;
    me.tower = !!state.at.tower && me.grand && state.castle === "done";
    me.under = !!state.at.under;
    me.boat = !!state.at.boat;
    me.gyro = !!state.at.gyro;
  }
  packReady = 0;
  me.riding = null;
  me.driving = false;
  makeJeepModel();
  drawScarers();
  if (state.bea === "here" || state.bea === "building" || state.lodge === "here" || state.lodge === "building" || state.castle === "here" || state.castle === "building") showBea();
  else hideBea();
  me.stamina = 1;
  lastSave = lastCheck = state.time;
  lastHurt = -9;
  jabReady = 0;
  for (const id of ["intro", "won", "card", "make", "name"]) el(id).hidden = true;
  checkGoals();
  if (saved) {
    el("designer").hidden = true;
    el("hud").hidden = false;
    mode = "play";
    askName();
  } else {
    openDesigner(false);       // a new game starts with designing your treehouse
  }
}

// ===== 12. Keys, mouse and buttons =====
// ----- Pausing -----
// Press P (or the Pause button) to stop the whole island: the clock, the dinosaurs,
// your hunger, everything. Nothing moves until you press P again.
function pauseGame() {
  if (mode !== "play") return;
  mode = "paused";
  for (const code in keys) keys[code] = false;     // (so you don't keep walking when you come back)
  if (document.exitPointerLock) document.exitPointerLock();
  el("paused").hidden = false;
  el("pause-btn").hidden = true;
  soundPick();
}

function resumeGame() {
  if (mode !== "paused") return;
  mode = "play";
  el("paused").hidden = true;
  el("pause-btn").hidden = false;
  if (document.activeElement) document.activeElement.blur();   // (so Space doesn't press a button by accident)
  soundPick();
}

// If you switch to another tab or window, the game pauses by itself
document.addEventListener("visibilitychange", function () {
  if (document.hidden) pauseGame();
});

window.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT") {
    // Typing a name: Enter is the same as pressing the button
    if (e.code === "Enter") (mode === "name" ? el("name-done") : el("design-done")).click();
    return;
  }
  keys[e.code] = true;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (mode === "card") {
    if (e.code === "Space" || e.code === "Enter" || e.code === "KeyE") closeCard();
    return;
  }
  if (mode === "make") {
    if (e.code === "KeyE" || e.code === "Escape") closeMake();
    return;
  }
  if (mode === "paused") {
    if (e.code === "KeyP" || e.code === "Escape" || e.code === "Space") resumeGame();
    return;
  }
  if (mode !== "play") return;
  if (e.code === "KeyE" && near) near.act();
  else if (me.jet && e.code === "KeyZ" && window.jetFire) jetFire();          // (the jet's dart launcher)
  else if (me.jet && e.code !== "KeyP" && e.code !== "KeyN") return;          // (in the jet, the other keys fly it)
  else if (e.code === "Space" && (me.fly || me.swimming)) return;          // (Space makes you go up when you're flying or swimming)
  else if (e.code === "Space" || e.code === "KeyJ") jab();
  else if (e.code === "KeyV") toggleJets();
  else if (e.code === "KeyF") throwSpear();
  else if (e.code === "KeyQ") eat();
  else if (e.code === "KeyH") blowHorn();
  else if (e.code === "KeyR") toggleStay();
  else if (e.code === "KeyM") toggleMonkeys();
  else if (e.code === "KeyN") playTheme();
  else if (e.code === "KeyX") throwFlare();
  else if (e.code === "KeyB") placeScarer();
  else if (e.code === "KeyZ") fireDart();
  else if (e.code === "KeyG") sendPack();
  else if (e.code === "KeyP") pauseGame();
  else if (e.code === "KeyT") {
    if (!state.tools.torch) return say("You have no torch. Make one at your workbench.", 3);
    state.lit = !state.lit;
    soundPick();
  }
});

window.addEventListener("keyup", function (e) {
  keys[e.code] = false;
});

window.addEventListener("blur", function () {
  for (const code in keys) keys[code] = false;
});

canvas.addEventListener("click", function () {
  if (mode !== "play") return;
  if (!locked && canvas.requestPointerLock) canvas.requestPointerLock();
  else jab();
});

document.addEventListener("pointerlockchange", function () {
  locked = document.pointerLockElement === canvas;
});

document.addEventListener("mousemove", function (e) {
  if (!locked || mode !== "play") return;
  const slow = zoom ? 0.25 : 1;       // (the telescope turns slowly, so it is easier to aim)
  me.yaw -= e.movementX * 0.0025 * slow;
  me.pitch = clamp(me.pitch - e.movementY * 0.0025 * slow, -1.3, 1.3);
});

el("design-choices").addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (!button) return;
  const design = state.design;
  if (button.dataset.extra) design.extras[button.dataset.extra] = !design.extras[button.dataset.extra];
  else if (button.dataset.set === "walls" || button.dataset.set === "top") design[button.dataset.set] = Number(button.dataset.to);
  else design[button.dataset.set] = button.dataset.to;
  soundPick();
  drawDesigner();
  rebuildHome();
});
el("design-name").addEventListener("input", function () {
  state.design.name = el("design-name").value.slice(0, 18);
  rebuildHome();
});
el("design-done").addEventListener("click", closeDesigner);
el("design-left").addEventListener("click", function () { spin -= 0.8; });
el("design-right").addEventListener("click", function () { spin += 0.8; });
el("make-list").addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (button && !button.disabled) {
    if (button.dataset.festive) makeFestive();
    else if (button.dataset.wings) upgradeWings();
    else make(button.dataset.make);
  }
});
el("make-close").addEventListener("click", closeMake);
el("pause-btn").addEventListener("click", pauseGame);
el("resume").addEventListener("click", resumeGame);
el("make-design").addEventListener("click", function () {
  closeMake();
  openDesigner(true);
});
el("card").addEventListener("click", function () {
  if (mode === "card") closeCard();
});
el("name-done").addEventListener("click", function () {
  const n = state.pets.findIndex(function (p) { return !p.name; });
  if (n < 0) return;
  const p = state.pets[n];
  p.name = el("pet-name").value.trim().slice(0, 14) || defaultName(n);
  el("name").hidden = true;
  mode = "play";
  say(p.name + " has hatched! Climb down and feed it (press E beside it). It will follow you everywhere.", 8);
  save();
  askName();
});
el("start").addEventListener("click", function () {
  begin(null);
  playTheme();
});
el("continue").addEventListener("click", function () {
  begin(load());
  playTheme();
});
el("won-close").addEventListener("click", function () {
  el("won").hidden = true;
  mode = "play";
});

// ===== 13. Go! =====
makeDinos();
makeMonkeys();
makeAviaryFlyers();
makeBabies();
makeFlyers();
rebuildHome();
for (const type in finds) drawFinds(type, 0);
el("continue").hidden = !load();

let lastTime = 0;
let frameCount = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ms - lastTime) / 1000 || 0.016);
  lastTime = ms;
  frameCount++;
  fit();
  if (mode === "play") tick(dt);
  draw(dt);
  renderer.render(scene, camera);
}

// For testing the game with a script: add ?test to the address
if (testing) {
  begin(null);
  closeDesigner();
  window.TT = {
    me: me, keys: keys, dinos: dinos, finds: finds, trees: trees, spits: spits, flyers: flyers,
    fireDart: fireDart, throwSpear: throwSpear, thrown: function () { return thrown; },
    flares: flares, throwFlare: throwFlare, flareNear: flareNear, fixJeep: fixJeep, getInJeep: getInJeep, getOutOfJeep: getOutOfJeep, placeScarer: placeScarer, scarerNear: scarerNear,
    trainRaptor: trainRaptor, useDNAMachine: useDNAMachine, rideGondola: rideGondola, getInGyro: getInGyro, gyroSpeed: function () { return gyroSpeed; }, planTitanHunters: planTitanHunters, startRaid: startRaid, raiders: raiders, titanPet: titanPet, playTheme: playTheme, getInBoat: getInBoat, driveBoat: driveBoat, boatSpeed: function () { return boatSpeed; }, goFishing: goFishing, climbDown: climbDown, climbUp: climbUp, underFree: underFree, rideCarousel: rideCarousel, petBaby: petBaby, babies: babies, toggleJets: toggleJets, flyMe: flyMe, upgradeWings: upgradeWings, inDome: inDome, startStampede: startStampede, logModels: logModels, chopLog: chopLog, feedMosasaur: feedMosasaur, mosa: mosa, aviaryFlyers: aviaryFlyers, aviaryWall: aviaryWall, fixMonorail: fixMonorail, callMonorail: callMonorail, rideMonorail: rideMonorail, chooseTrain: chooseTrain, toggleMonkeys: toggleMonkeys, monkeyStays: monkeyStays, monoMove: function () { return monoMove; }, buildZipStation: buildZipStation, zipToStation: zipToStation, zipBackToLodge: zipBackToLodge, chooseZip: chooseZip, pickZip: pickZip, zipCleared: zipCleared, startStorm: startStorm, stormAmount: stormAmount, strike: strike, updateStorm: updateStorm, brachs: function () { return dinos.filter(function (d) { return d.kind === "brach" || d.kind === "petbrach"; }); }, monkeys: monkeys, feedMonkey: feedMonkey, castleFree: castleFree, inCastle: inCastle, startZip: startZip, lodgeFree: lodgeFree, onLodge: onLodge, talkToBea: talkToBea, useRadio: useRadio, chooseEgg: chooseEgg, petNear: petNear, eggInBag: eggInBag, kindCount: kindCount, roomFree: roomFree, roomAt: roomAt, toggleBarn: toggleBarn, toggleStay: toggleStay, sendPack: sendPack, addPets: addPets, groundFree: groundFree, lookoutFree: lookoutFree, bridgeFree: bridgeFree, newDay: newDay, take: take,
    zoom: function () { return zoom; }, setPteroAt: function (t) { pteroAt = t; },
    state: function () { return state; },
    mode: function () { return mode; },
    near: function () { return near; },
    frames: function () { return frameCount; },
    begin: begin, save: save, load: load, give: give, make: make, jab: jab, eat: eat, sleep: sleep, cook: cook, hurt: hurt,
    openDesigner: openDesigner, closeDesigner: closeDesigner, openMake: openMake, closeMake: closeMake, closeCard: closeCard,
    findNear: findNear, blowHorn: blowHorn, feedPet: feedPet, checkGoals: checkGoals, homeSpot: homeSpot, deckFree: deckFree, rebuildHome: rebuildHome,
    swarms: swarms, jabLocusts: jabLocusts, carcassCount: function () { return carcasses.length; }, startCyclone: startCyclone, cycloneWind: cycloneWind, cycloneDir: cycloneDir, maybeStorm: maybeStorm, debris: debris,
    step: function (n) { for (let i = 0; i < n; i++) { if (mode === "play") tick(0.05); } },
  };
}

requestAnimationFrame(frame);
