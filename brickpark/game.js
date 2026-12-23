// Brick Dino Park: climb the ranks from Park Visitor to Brick Legend.

const $ = id => document.getElementById(id);
const SAVE_KEY = "brickpark-v4";

const RANKS = [
  { name: "Park Visitor", icon: "🎟️", look: { shirt: 0xc91a09, legs: 0x0055bf, print: "tee" } },
  { name: "Trainee Ranger", icon: "🔰", look: { shirt: 0xe4cd9e, legs: 0x958a73, hat: "cap", print: "ranger" } },
  { name: "Ranger", icon: "🧭", look: { shirt: 0xe4cd9e, legs: 0x7c503a, hat: "safari", print: "ranger" } },
  { name: "Dino Photographer", icon: "📸", look: { shirt: 0x5a93db, legs: 0x0a3463, hat: "cap", capColor: 0xc91a09, print: "camera" } },
  { name: "Raptor Trainer", icon: "🦖", look: { shirt: 0x9b9a5a, legs: 0x352100, print: "vest" } },
  { name: "Dino Vet", icon: "🩺", look: { shirt: 0xf4f4f4, legs: 0x0055bf, print: "vet" } },
  { name: "Park Mechanic", icon: "🔧", look: { shirt: 0xfe8a18, legs: 0xfe8a18, hat: "helmet", print: "mechanic" } },
  { name: "Dino Transporter", icon: "🚚", look: { shirt: 0xf2cd37, legs: 0x1b2a34, hat: "cap", capColor: 0x1b2a34, print: "mechanic" } },
  { name: "Head Ranger", icon: "⭐", look: { shirt: 0x237841, legs: 0x352100, hat: "safari", print: "head" } },
  { name: "Aviary Keeper", icon: "🦅", look: { shirt: 0x008f9b, legs: 0x1b2a34, hat: "cap", capColor: 0xfe8a18, print: "keeper" } },
  { name: "Rescue Ranger", icon: "🛟", look: { shirt: 0xc91a09, legs: 0x1b2a34, hat: "helmet", print: "ranger" } },
  { name: "Park Director", icon: "👔", look: { shirt: 0x0a3463, legs: 0x0a3463, print: "suit" } },
  { name: "Resort Manager", icon: "🚝", look: { shirt: 0x008f9b, legs: 0x1b2a34, print: "suit" } },
  { name: "Park Owner", icon: "💼", look: { shirt: 0xf4f4f4, legs: 0xf4f4f4, hat: "cowboy", print: "owner" } },
  { name: "Brick Legend", icon: "🏆", look: { shirt: 0x0a3463, legs: 0x0a3463, hat: "crown", print: "legend" } },
];

const MISSIONS = [
  { id: "smash", rank: 0, title: "Smash it up!", desc: "Smash 6 crates, barrels or bushes (press E next to them).", need: 6 },
  { id: "sign", rank: 0, title: "Build the park sign", desc: "Hold E at the pile of bricks outside the Visitor Centre.", build: "sign" },
  { id: "gate", rank: 1, title: "Fix the Gallimimus gate", desc: "The gate at Gallimimus Field is broken. Build a new one!", build: "galliGate" },
  { id: "hay", rank: 1, title: "Feeding time", desc: "Carry hay from the barn by the Ranger Station to the Triceratops feeder." },
  { id: "eggs", rank: 1, title: "Lost eggs", desc: "Find 3 dinosaur eggs hidden around the park.", need: 3 },
  { id: "herd", rank: 2, title: "Round them up!", desc: "3 Gallimimus escaped! Whistle (F) so they follow you, then lead them to the field gate.", need: 3 },
  { id: "patrol", rank: 2, title: "Jeep patrol", desc: "Hop in the jeep at the Ranger Station (E) and drive through all 5 checkpoints.", need: 5 },
  { id: "photos", rank: 3, title: "Photo safari", desc: "Get close to dinosaurs and press C to take a photo. Snap 6 different kinds!", need: 6 },
  { id: "gold2", rank: 3, title: "Gold hunter", desc: "Find 2 of the 10 gold bricks hidden around the island.", need: 2 },
  { id: "platform", rank: 4, title: "Build the viewing platform", desc: "Build a platform next to the Raptor Paddock.", build: "platform" },
  { id: "train", rank: 4, title: "Train the raptors", desc: "Stand by the platform and press E. Copy the arrows to train the raptors!", after: "platform" },
  { id: "incubator", rank: 5, title: "Build the incubator", desc: "Build the egg incubator inside the Hatchery Lab.", build: "incubator" },
  { id: "stego", rank: 5, title: "Sick Stegosaurus", desc: "Collect 3 purple healing berries, then bring them to the sick Stegosaurus.", need: 3 },
  { id: "hatch", rank: 5, title: "Hatch an egg", desc: "Put an egg in the incubator (E) and watch it hatch!", after: "incubator" },
  { id: "amber", rank: 5, title: "Amber hunt", desc: "Mosquitoes trapped in golden amber hold dinosaur DNA! Find 3 pieces of amber around the park.", need: 3 },
  { id: "dna", rank: 5, title: "Crack the DNA code", desc: "Take your amber to the DNA machine inside the Hatchery Lab and match up the letters.", after: "amber" },
  { id: "garage", rank: 6, title: "Build the jeep garage", desc: "Build a garage for the jeep next to the Ranger Station.", build: "garage" },
  { id: "posts", rank: 6, title: "Fix the fence posts", desc: "Dinosaurs knocked down 4 fence posts. Rebuild them all!", need: 4 },
  { id: "deliver1", rank: 7, title: "Dino delivery", desc: "A new Iguanodon is waiting in a cage at the Dino Dock. Drive the dino truck to it, load it up (E), then take it to the Deep Forest!" },
  { id: "bikerace", rank: 7, title: "Motorbike race", desc: "Hop on the motorbike by the Ranger Station and ride through all 6 blue rings in 60 seconds!" },
  { id: "power", rank: 8, title: "Power cut!", desc: "A huge storm has knocked out the electric fences! Build the generator at the Power Station, then flip all 3 switches.", need: 3 },
  { id: "trex", rank: 8, title: "The T. rex has escaped!", desc: "Grab a flare from the Ranger Station. The T. rex will follow it: lead it back into its paddock. Don't let it catch you without one!" },
  { id: "trexgate", rank: 8, title: "Lock the T. rex gate", desc: "Build a strong new gate on the T. rex Paddock.", build: "trexGate", after: "trex" },
  { id: "aviary", rank: 9, title: "Build the Aviary", desc: "Build a giant bird cage in the north-west of the island.", build: "aviary" },
  { id: "ptero", rank: 9, title: "Catch the Pteranodons", desc: "3 Pteranodons escaped and are sitting on rocks around the island. Sneak up and press E to catch them!", need: 3, after: "aviary" },
  { id: "deliver2", rank: 10, title: "Swamp rescue", desc: "A Baryonyx was rescued from the sea! Truck it from the Dino Dock to the Spinosaurus Lagoon." },
  { id: "deliver3", rank: 10, title: "Horned visitor", desc: "Truck the Styracosaurus from the Dino Dock to the Triceratops savanna." },
  { id: "skyrescue", rank: 10, title: "Sky rescue", desc: "The storm left 3 visitors stuck on tiny islands! Fly the helicopter (Space up, Shift down), land beside each one, then bring them back to the helipad.", need: 3 },
  { id: "reopen", rank: 11, title: "Grand reopening!", desc: "Build the giant Main Gate and open the park to visitors!", build: "mainGate" },
  { id: "monorail", rank: 12, title: "Ride the monorail", desc: "Get on at any monorail station (E), then get off at a different one." },
  { id: "feedshow", rank: 12, title: "Splash show", desc: "Throw a fish to the giant Mosasaurus at the Sea Arena!" },
  { id: "petting", rank: 12, title: "Baby dino cuddles", desc: "Pet 3 different babies at the petting zoo.", need: 3 },
  { id: "bugs", rank: 12, title: "Giant bug trouble", desc: "Giant grasshoppers are eating the park farm! Catch all 6.", need: 6 },
  { id: "hotel", rank: 13, title: "Build the Grand Brick Hotel", desc: "The other hotels are full! Build a giant 10-floor hotel next to them.", build: "hotel" },
  { id: "tour", rank: 13, title: "Safari tour", desc: "Drive the jeep with two visitors past 6 dinosaur areas.", need: 6 },
];

const HATS = [
  { id: "cowboy", name: "Cowboy hat", cost: 300 },
  { id: "helmet", name: "Hard hat", cost: 600 },
  { id: "party", name: "Party hat", cost: 900 },
  { id: "cap", name: "Ranger cap", cost: 150 },
  { id: "safari", name: "Safari hat", cost: 400 },
];

let save = null;
// Timers that run on game time (they wait while the game is paused)
let timers = [];
function later(fn, ms) { timers.push({ t: ms / 1000, fn }); }
let mode = "title";
let paused = true;
const keys = {};
let wait = null;

function freshSave() { return { v: 1, rank: 0, done: {}, prog: {}, coins: 0, gold: {}, hats: {}, hat: null, freeplay: false, outfit: null, bought: [], pets: {}, jeeps: { green: true }, jeep: "green", decor: [] }; }
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private window */ } }
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) return Object.assign(freshSave(), s); 
    // Bring progress over from older versions of the game (they had fewer ranks)
    for (const k of ["brickpark-v3", "brickpark-v2", "brickpark-v1"]) {
      const o = JSON.parse(localStorage.getItem(k));
      if (!o || o.v !== 1) continue;
      const n = Object.assign(freshSave(), o);
      const next = MISSIONS.filter(m => !n.done[m.id]).map(m => m.rank);
      n.rank = next.length ? Math.min(...next) : RANKS.length - 1;
      n.outfit = null;
      if (n.done.hatch && n.petKind) n.pets[n.petKind] = true;
      return n;
    }
  } catch (e) { /* none */ } return null; }

// ================= Sounds =================
const sfx = {
  smash() { playNoise(0, 0.18, 2500, 600, 0.25); playTone(0, 0.08, 500, 300, 0.08); },
  coin() { playTone(0, 0.06, 1500, 1800, 0.06); },
  build() { playTone(0, 0.04, 600 + Math.random() * 600, 700, 0.05); },
  done() { playJingle(); },
  whistle() { playTone(0, 0.18, 1400, 1900, 0.12); playTone(0.2, 0.25, 1900, 1300, 0.12); },
  roar() { playNoise(0, 1.1, 500, 90, 0.45); playTone(0, 1.1, 130, 60, 0.35); },
  rank() { [523, 659, 784, 1047, 1319].forEach((f, i) => playTone(i * 0.12, 0.3, f, f, 0.12)); },
  pop() { playPoof(); },
  bad() { playTone(0, 0.25, 250, 150, 0.12); },
  firework() { playNoise(0, 0.5, 3000, 200, 0.2); },
};

// ================= The player =================
const me = { x: 0, z: 8, y: 0, vy: 0, yaw: Math.PI, phase: 0, carry: null, smashT: 0, cheerT: 0, jeep: false, ride: null, fig: null };
let camYaw = Math.PI, camPitch = 0.42, camDist = 9;
let pet = null;

// ================= Things in the world =================
let dinos = [];
let jeep = null, jeepState = { kind: "jeep", x: -30, z: 26, yaw: 0, speed: 0 };
let vehicles = [];
let crate = null, race = null, raceRing = null;
const items = [];       // eggs, berries, gold bricks, hay, flares to pick up
let escaped = [];
let trex = null, sickStego = null;
const switches = [];
let checkpoints = [], cpRing = null;
let visitors = [];
let fireworks = [];
let feederHay = null;
let pteros = [];
let tourLeft = null, tourRing = null, tourRiders = [], riderCheer = 0;
let jeepPaint = null;
const dsize = d => d.m.userData.backY / 1.5;

const SPOTS = {
  feeder: { x: 28.6, z: 0 },
  hay: { x: -24, z: 46.5 },
  flare: { x: -32, z: 30.6 },
  galliGate: { x: -30, z: -10 },
  platform: { x: -26.5, z: -50 },
  incubator: { x: 38, z: 41 },
  stegoSick: { x: 30.5, z: -47 },
  trexGateSpot: { x: 0, z: -66 },
  shop: { x: 5, z: 29.2 },
};
const EGG_SPOTS = [[-14, 10], [21, -25], [-20, -64]];
const BERRY_SPOTS = [[24, -40], [62, -30], [40, -64]];
// Every gold brick is somewhere you can walk to
const GOLD_SPOTS = [[-75, 70], [74, 72], [-61, -78], [70, -40], [-12, -58], [50, 20], [-56, 20], [16, 58], [-40, -80], [30, -80]];
// Fence posts: [post x, post z, brick pile x, brick pile z]
const POST_SPOTS = [[30, 8, 27.4, 8], [58, -40, 60.6, -40], [-30, -42, -27.4, -42], [-45, -24, -45, -26.6]];
const PERCHES = [[-70, 10], [22, 64], [66, 44]];
const TOUR = [[60, 30, "Dino Plains"], [59, -14, "Spinosaurus Lagoon"], [28, -40, "Stegosaurus"], [0, -62, "T. rex Kingdom"], [-26, -40, "Raptor Paddock"], [-59, -32, "Carnivore Canyon"]];

// Vehicles: seat = where you sit (across, up, forward)
const VEH = {
  jeep: { name: "jeep", max: 20, acc: 14, turn: 1.8, r: 1.6, seat: [0.45, 0.43, -0.05], cam: 4 },
  bike: { name: "motorbike", max: 28, acc: 18, turn: 2.6, r: 0.8, seat: [0, 0.18, -0.25], cam: 2 },
  quad: { name: "quad bike", max: 18, acc: 16, turn: 2.3, r: 1.1, seat: [0, 0.24, -0.2], cam: 2 },
  car: { name: "park car", max: 22, acc: 13, turn: 1.9, r: 1.5, seat: [0.45, 0.28, 0.05], cam: 4 },
  truck: { name: "dino truck", max: 14, acc: 9, turn: 1.3, r: 2.2, seat: [0.55, 0.95, 1.6], cam: 7, hide: true },
  heli: { name: "helicopter", max: 24, acc: 14, turn: 1.7, r: 2.2, seat: [0.4, 0.58, -0.1], cam: 7, fly: true },
  ball: { name: "bubble ball", max: 17, acc: 13, turn: 2.6, r: 1.35, seat: [0, 0.15, -0.1], cam: 3 },
};
const VEH_SPOTS = { bike: [-24, 24, 0], quad: [-20, 24, 0], car: [17, 25, Math.PI / 2], truck: [16, 104, Math.PI / 2], heli: [-20, 92, 0], ball: [84, 24, Math.PI] };
const AMBER_SPOTS = [[-20, 14], [14, -20], [20, 50], [-48, 70], [48, -26]];
const DNA_SPOT = { x: 34, z: 36 };
const HELIPAD = [-20, 92];
const ISLETS = [[150, 30], [-150, 0], [-40, 155]];   // tiny islands out at sea
// Dinosaurs that come by boat and need a ride in the truck
const DELIVER = {
  deliver1: { kind: "iguano", scale: 0.5, drop: [-62, -88], into: "forest", at: [-72, -88] },
  deliver2: { kind: "baryonyx", scale: 0.45, drop: [59, -4], into: "lagoon", at: [67, -4] },
  deliver3: { kind: "styraco", scale: 0.55, drop: [59, 4], into: "trike", at: [51, 4] },
};
const CRATE_SPOT = [44, 100];
const RACE = [[-28, 12], [-28, -35], [0, -50], [28, -40], [28, 0], [8, 30]];

// Things to buy with coins
const SHOP_DINOS = { compy: 300, pyro: 1100, galli: 400, pachy: 600, dimorph: 800, iguano: 900, kentro: 1000, styraco: 1200, baryonyx: 2000, parasaur: 700, raptor: 800, trike: 800, stego: 900, dilo: 900, ankylo: 1000, ptero: 1200, brachio: 1500, theriz: 1500, allo: 1800, carno: 1800, spino: 2500, giga: 3000, trex: 3000 };
const SHOP_PETS = { pyro: 700, raptor: 500, galli: 500, trike: 500, stego: 500, pachy: 600, ankylo: 600, parasaur: 600, dilo: 700, spino: 900, trex: 1000, brachio: 1000 };
const JEEP_COLORS = [
  { id: "green", name: "Ranger green", c: 0x237841, cost: 0 }, { id: "red", name: "Red", c: 0xc91a09, cost: 200 }, { id: "blue", name: "Blue", c: 0x0055bf, cost: 200 },
  { id: "yellow", name: "Yellow", c: 0xf2cd37, cost: 200 }, { id: "orange", name: "Orange", c: 0xfe8a18, cost: 300 }, { id: "black", name: "Black", c: 0x1b2a34, cost: 300 },
  { id: "pink", name: "Pink", c: 0xe4adc8, cost: 400 }, { id: "gold", name: "Solid gold", c: 0xf0c030, cost: 1500 },
];
const DECOR = [
  { id: "flowers", name: "🌷 Flower bed", cost: 100 }, { id: "bench", name: "🪑 Bench", cost: 150 }, { id: "lamp", name: "💡 Lamp post", cost: 200 },
  { id: "palm", name: "🌴 Palm tree", cost: 250 }, { id: "fountain", name: "⛲ Fountain", cost: 600 }, { id: "statue", name: "🗿 Gold dino statue", cost: 1000 },
];
const SWITCH_SPOTS = [[50, -72], [66, -72], [58, -68.5]];
const CHECKPOINTS = [[0, 2], [24, -10], [28, -48], [-26, -50], [-28, 8]];

function setupWorld() {
  // Keep trees and rocks away from things you need to reach
  [...AMBER_SPOTS, [-17, 89], [-23, 89], [-17, 95], [-23, 95], [jeepState.x, jeepState.z], ...Object.values(VEH_SPOTS), CRATE_SPOT, ...Object.values(DELIVER).map(d => d.drop), ...RACE, ...GOLD_SPOTS, ...EGG_SPOTS, ...BERRY_SPOTS, ...PERCHES, ...SWITCH_SPOTS, ...CHECKPOINTS, ...TOUR, ...POST_SPOTS.map(p => [p[2], p[3]])].forEach(p => keepClear.push(p));
  ISLETS.forEach(([x, z]) => palmTree(x - 3, z - 2, 1.1));
  const taken = clearForAttractions();
  buildWorld();
  setupKeyPlaces();
  // Smashable things round the park
  const v = PLACES.visitor;
  [[-6, 16], [-4, 14], [5, 15], [7, 17], [-10, 20], [11, 21], [9, 12], [-8, 11]].forEach(([x, z], i) => addBreakable(x, z, i % 3 === 2 ? "barrel" : "crate"));
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * 6.28, r = 12 + Math.random() * 60;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const near = Object.values(PLACES).some(p => Math.hypot(x - p.x, z - p.z) < 9) || Object.values(PLACES).some(p => p.x0 != null && x > p.x0 - 1 && x < p.x1 + 1 && z > p.z0 - 1 && z < p.z1 + 1);
    if (!near && !keepClear.some(([kx, kz]) => Math.hypot(x - kx, z - kz) < 5)) addBreakable(x, z, ["bush", "crate", "barrel", "bush"][i % 4]);
  }
  [[-3, 0], [3, -20], [-3, -40], [3, 10], [-14, 30], [14, 30], [26, -30], [-26, -30]].forEach(([x, z]) => addBreakable(x, z, "lamp"));

  buildAttractions(taken);
  // Dinosaurs
  const P = PLACES;
  for (let i = 0; i < 4; i++) dinos.push(dinoActor("galli", -45 + Math.random() * 8, -10 + Math.random() * 8, P.galli));
  for (let i = 0; i < 3; i++) dinos.push(dinoActor("trike", 42 + Math.random() * 6, Math.random() * 6 - 3, P.trike));
  for (let i = 0; i < 3; i++) dinos.push(dinoActor("raptor", -42 + Math.random() * 6, -50 + Math.random() * 6, P.raptor));
  dinos.push(dinoActor("brachio", -4, -40, { x: 0, z: -40, r: 10 }));
  dinos.push(dinoActor("brachio", 6, -44, { x: 0, z: -40, r: 10 }));
  dinos.push(dinoActor("stego", 48, -44, P.stego));
  sickStego = dinoActor("stego", 34, -47, null);
  sickStego.sick = true;
  sickStego.m.rotation.z = 0.5;
  trex = dinoActor("trex", 0, -84, P.trex);
  dinos.push(trex);
  [["allo", -72, -30], ["carno", -70, -10], ["dilo", -76, -2], ["giga", -72, -35]].forEach(([k, x, z]) => dinos.push(dinoActor(k, x, z, P.carn)));
  dinos.push(dinoActor("spino", 70, -12, P.lagoon));
  [["parasaur", 66, 28], ["parasaur", 72, 34], ["ankylo", 70, 34], ["compy", 68, 26], ["compy", 69, 27], ["compy", 67, 28]].forEach(([k, x, z]) => dinos.push(dinoActor(k, x, z, PLACES.plains)));
  [["theriz", -80, -75], ["theriz", -88, -90], ["pachy", -75, -85], ["pachy", -78, -68], ["compy", -85, -80]].forEach(([k, x, z]) => dinos.push(dinoActor(k, x, z, PLACES.forest)));
  dinos.push(dinoActor("kentro", 50, -52, P.stego));

  jeep = makeJeep();
  jeepState.g = jeep;
  vehicles = [jeepState];
  Object.entries(VEH_SPOTS).forEach(([k, [x, z, yaw]]) => {
    const g = k === "bike" ? makeBike(0xc91a09) : k === "quad" ? makeQuad(0x237841) : k === "car" ? makeCar(0xfe8a18) : k === "heli" ? makeHeli() : k === "ball" ? makeBall() : makeTruck();
    vehicles.push({ kind: k, g, x, z, yaw, speed: 0 });
  });
  jeepPaint = new THREE.MeshPhongMaterial({ color: 0x237841, shininess: 38, specular: 0x262626 });
  jeep.traverse(m => { if (m.isMesh && m.material === pmat(0x237841)) m.material = jeepPaint; });
  // Rocks where the escaped Pteranodons like to sit
  PERCHES.forEach(([x, z]) => rockPile(x, z));

  // The feeder by the Triceratops fence
  brick(SPOTS.feeder.x, 0, SPOTS.feeder.z, U * 3, BH, U * 8, 0x7a4e22, {});
  // Hay bales by the barn, a box of flares, the gift shop
  brick(SPOTS.hay.x, 0, SPOTS.hay.z, U * 4, BH * 2, U * 3, 0xe8c050, {});
  brick(SPOTS.flare.x, 0, SPOTS.flare.z, U * 3, BH, U * 2, 0xd02a2a, {});
  flushBatch();
  solid(SPOTS.hay.x, SPOTS.hay.z, U * 4, U * 3);

  defineBuilds();
}

// ================= What gets built =================
function defineBuilds() {
  const parts = [];
  // Park sign: two posts and a big board
  const sp = [];
  [-3, 3].forEach(x => { for (let k = 0; k < 6; k++) sp.push([x, k * BH, 18, U * 2, BH, U * 2, 0x7a4e22, false]); });
  const cols = [0xc8302a, 0xf0c020, 0x2a6ad0, 0x3aa032];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) sp.push([-2.25 + c * 1.5, 2.9 + r * BH, 18, 1.5, BH, U * 1.5, cols[(r + c) % 4], r === 2]);
  makeBuild("sign", 0, 15, sp, () => {
    const t = textSign("BRICK DINO PARK", 6, 1.4, "#1e2a44", "#ffd23a"); t.position.set(0, 3.6, 17.66); t.rotation.y = Math.PI; scene.add(t);
    solid(0, 18, 7, 0.6);
  });
  // Gallimimus gate
  const gg = [];
  [-12.6, -7.4].forEach(z => { for (let k = 0; k < 8; k++) gg.push([-30, k * BH, z, U * 2, BH, U * 2, 0x6a7078, false]); });
  for (let k = 0; k < 5; k++) gg.push([-30, 0.3 + k * BH * 1.1, -10, U, BH * 0.6, 5, k % 2 ? 0xf0c020 : 0x7a4e22, false]);
  makeBuild("galliGate", -28, -10, gg, () => { solid(-30, -10, 0.6, 5.4); });
  // Raptor viewing platform: stairs and a deck
  const vp = [];
  for (let s = 0; s < 6; s++) vp.push([-24 + s * 0.5 - 1.5, 0, -46 - 0.0, 0.5, BH * (s + 1), 1.6, 0x8a9098, s === 5]);
  for (let x = 0; x < 3; x++) for (let z = 0; z < 4; z++) vp.push([-27.5 + x * 1.2, 2.9, -50.5 + z * 1.2, 1.2, BH * 0.5, 1.2, x % 2 ? 0x7a4e22 : 0x8a5a2a, true]);
  [[-28.6, -52.6], [-25.8, -52.6], [-28.6, -48.4], [-25.8, -48.4]].forEach(([x, z]) => { for (let k = 0; k < 6; k++) vp.push([x, k * BH, z, U, BH, U, 0x6a4a2a, false]); });
  for (let k = 0; k < 4; k++) vp.push([-29.2, 3.2, -52.4 + k * 1.3, 0.12, BH * 1.2, 1.2, 0xf0c020, false]);
  makeBuild("platform", -24.5, -55, vp, null);
  // Incubator
  const inc = [];
  inc.push([38, 0, 41, 2.4, BH * 2, 1.6, 0xe4e4dc, true]);
  inc.push([38, BH * 2, 41, 2.2, BH * 0.4, 1.4, 0x2a6ad0, false]);
  for (let k = 0; k < 3; k++) inc.push([37.2 + k * 0.8, BH * 2.4, 41, 0.5, BH * 0.5, 0.5, 0xffd23a, false]);
  inc.push([38, BH * 2.4, 41, 2.2, 0.05, 1.4, 0x9ad0ff, false]);
  makeBuild("incubator", 38, 37.5, inc, () => { solid(38, 41, 2.4, 1.6); });
  // Generator
  const gen = [];
  for (let k = 0; k < 6; k++) gen.push([58, k * BH, -79, 4, BH, 2.4, k % 2 ? 0xf0c020 : 0x3a3a44, k === 5]);
  [[-1.4], [0], [1.4]].forEach(([x]) => { for (let k = 0; k < 4; k++) gen.push([58 + x, 6 * BH + k * BH, -79, 0.5, BH, 0.5, 0x8a9098, false]); });
  gen.push([58, 2.2, -77.75, 2.2, 0.6, 0.1, 0xd02a2a, false]);
  makeBuild("generator", 58, -73.5, gen, () => { solid(58, -79, 4, 2.4); });
  // T. rex gate: two huge doors
  const tg = [];
  for (let k = 0; k < 13; k++) { tg.push([-1.8, k * BH, -68, 3.4, BH, U * 2, k % 4 === 3 ? 0xf0c020 : 0x5a5a62, false]); tg.push([1.8, k * BH, -68, 3.4, BH, U * 2, k % 4 === 3 ? 0xf0c020 : 0x5a5a62, false]); }
  makeBuild("trexGate", 0, -63, tg, () => { solid(0, -68, 7.2, 1); });
  // Jeep garage: an open-fronted shed with a striped door frame
  const gar = [];
  [[-53, 27], [-47, 27], [-53, 33], [-47, 33]].forEach(([x, z]) => { for (let k = 0; k < 7; k++) gar.push([x, k * BH, z, U * 2, BH, U * 2, k % 2 ? 0xf2cd37 : 0x1b2a34, false]); });
  gar.push([-50, 0, 33.2, 6.2, BH * 7, 0.5, 0xa0a5a9, false]);
  for (let i = 0; i < 2; i++) gar.push([-50, 7 * BH + i * BH, 30, 7 - i * 2, BH, 7 - i * 2, 0x6c6e68, i === 1]);
  makeBuild("garage", -50, 22.5, gar, () => { solid(-50, 33.2, 6.2, 0.6); const t = textSign("GARAGE", 2.4, 0.5, "#1b2a34", "#f2cd37"); t.position.set(-50, 3.2, 26.4); t.rotation.y = Math.PI; scene.add(t); });
  // Four broken fence posts
  POST_SPOTS.forEach(([x, z, bx, bz], i) => {
    const pp = [];
    for (let k = 0; k < 7; k++) pp.push([x, k * BH, z, U * 2, BH, U * 2, k % 3 === 2 ? 0xf2cd37 : 0x6c6e68, false]);
    pp.push([x, 7 * BH, z, U * 2, BH * 0.5, U * 2, 0xf2cd37, true]);
    makeBuild("post" + i, bx, bz, pp, null);
  });
  // The Aviary: a ring of posts with arches over the top
  const av = [];
  const ax = PLACES.aviary.x, az = PLACES.aviary.z, ar = 9;
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; for (let k = 0; k < 10; k++) av.push([ax + Math.cos(a) * ar, k * BH, az + Math.sin(a) * ar, U * 1.5, BH, U * 1.5, 0xf4f4f4, false]); }
  [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach(rot => {
    for (let j = 0; j <= 14; j++) {
      const t = j / 14 * Math.PI, rr = Math.cos(t) * ar, yy = 10 * BH + Math.sin(t) * 5;
      av.push([ax + Math.cos(rot) * rr, yy, az + Math.sin(rot) * rr, U * 1.4, BH, U * 1.4, 0xf4f4f4, false]);
    }
  });
  makeBuild("aviary", ax, az + ar + 3, av, () => {
    const net = new THREE.Mesh(new THREE.SphereGeometry(ar, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, wireframe: true }));
    net.scale.y = 0.6; net.position.set(ax, 10 * BH, az); scene.add(net);
    const t = textSign("AVIARY", 3, 0.6, "#008f9b", "#ffffff"); t.position.set(ax, 2.2, az + ar + 0.4); t.rotation.y = Math.PI; scene.add(t);
  });
  // The Brick Hotel: three floors with windows
  const hx = PLACES.hotel.x, hz = PLACES.hotel.z;
  const ho = hotelParts(hx, hz, 11, 8, 10, 0xf2cd37);
  makeBuild("hotel", hx, hz - 8, ho, () => { solid(hx, hz - 0.5, 11, 9).h = 22.5; const t = textSign("GRAND BRICK HOTEL", 9, 1.2, "#c91a09", "#ffffff"); t.position.set(hx, 20.9, hz - 2.46); t.rotation.y = Math.PI; scene.add(t); });
  // Main gate: a giant archway with torches
  const mg = [];
  [-7, 7].forEach(x => { for (let k = 0; k < 18; k++) mg.push([x, k * BH, 68, 2.4, BH, 2.4, k % 3 === 2 ? 0x7a4e22 : 0x8a5a2a, k === 17]); });
  for (let k = 0; k < 3; k++) mg.push([0, 18 * BH + k * BH, 68, 17 - k * 2, BH, 2, k === 1 ? 0xc8302a : 0x7a4e22, k === 2]);
  [-7, 7].forEach(x => mg.push([x, 18 * BH, 68, 0.6, BH, 0.6, 0xff8a20, false]));
  makeBuild("mainGate", 0, 63, mg, instant => {
    const t = textSign("BRICK DINO PARK", 12, 2, "#7a1e12", "#ffd23a"); t.position.set(0, 18 * BH + 0.6, 66.95); t.rotation.y = Math.PI; scene.add(t);
    [-7, 7].forEach(x => { const f = new THREE.PointLight(0xffa040, 1.2, 14); f.position.set(x, 18 * BH + 1, 68); scene.add(f); });
    solid(-7, 68, 2.4, 2.4); solid(7, 68, 2.4, 2.4);
    if (!instant) celebrate();
  });
}

// ================= Starting a game =================
function start(s) {
  save = s;
  $("title").hidden = true;
  $("hud").hidden = false;
  me.fig = makeFigure({});
  scene.add(me.fig);
  setupWorld();
  // Put back everything you've already built and done
  MISSIONS.forEach(m => { if (save.done[m.id] && m.build && builds[m.build]) finishBuild(builds[m.build], true); });
  if (save.done.power) { builds.generator && finishBuild(builds.generator, true); powerOn(true); }
  if (save.done.trex) { trex.area = PLACES.trex; trex.x = 0; trex.z = -84; }
  if (save.done.stego) healStego(true);
  if (save.done.hatch) givePet(save.petKind || "raptor");
  if (save.done.hay) feederHay = true;
  Object.keys(save.prog.postDone || {}).forEach(i => finishBuild(builds["post" + i], true));
  if (save.done.ptero) spawnPteros();
  (save.hybrids || []).forEach(spawnHybrid);
  Object.entries(DELIVER).forEach(([id, D]) => { if (save.done[id]) dinos.push(dinoActor(D.kind, D.at[0], D.at[1], PLACES[D.into])); });
  (save.bought || []).forEach(k => spawnBought(k));
  save.decor.forEach(addDecor);
  paintJeep();
  GOLD_SPOTS.forEach((p, i) => { if (!save.gold[i]) { const g = glowItem("gold"); g.position.set(p[0], 0, p[1]); items.push({ kind: "gold", id: i, g, x: p[0], z: p[1] }); } });
  setupRank();
  dressMe();
  mode = "play"; paused = false;
  resize();
  updateHud();
  if (!save.done.smash && !save.prog.smash) say("Welcome to <b>Brick Dino Park</b>! Do your missions to climb the ranks. Follow the yellow arrow!");
}

function dressMe() {
  const look = Object.assign({}, RANKS[save.outfit != null ? save.outfit : save.rank].look);
  if (save.hat) look.hat = save.hat;
  if (save.outfit === "gold") Object.assign(look, { gold: true, hat: "crown" });
  dressFigure(me.fig, look);
}

// Spawn the things the current rank's missions need
function setupRank() {
  const r = save.rank;
  const active = id => missionActive(id);
  // Everything here already done (say, the game was closed just before a promotion)? Go up a rank
  if (rankMissions().length && rankMissions().every(m => save.done[m.id]) && !wait) wait = { t: 1.4, fn: rankUp };
  showBuild("sign", active("sign"));
  showBuild("galliGate", active("gate"));
  showBuild("platform", active("platform"));
  showBuild("incubator", active("incubator"));
  showBuild("trexGate", active("trexgate"));
  showBuild("mainGate", active("reopen"));
  showBuild("generator", active("power") && !builds.generator.done);
  showBuild("garage", active("garage"));
  showBuild("aviary", active("aviary"));
  showBuild("hotel", active("hotel"));
  POST_SPOTS.forEach((p, i) => showBuild("post" + i, active("posts") && !(save.prog.postDone || {})[i]));
  if (active("gold2")) { save.prog.gold2 = Object.keys(save.gold).length; if (save.prog.gold2 >= 2) later(() => completeMission("gold2"), 1500); }
  if (active("ptero") && !pteros.some(d => d.id >= 0)) spawnPteros();
  if (active("tour") && !tourLeft) setupTour();
  spawnAmber();
  if (active("bugs") && !bugs.length) spawnBugs();
  if (active("skyrescue") && !stranded.length) ISLETS.forEach(([x, z], i) => {
    if ((save.prog.rescued || {})[i]) return;
    const f = makeFigure({ female: i % 2 === 0, face: "scared", hair: [0xa95500, 0x352100, 0xf2cd37][i] });
    dressFigure(f, { shirt: [0xfe8a18, 0x5a93db, 0xe4adc8][i], legs: 0x0a3463, print: "tee" });
    f.position.set(x + 3.5, 0.2, z + 2); scene.add(f);
    stranded.push({ f, x, z, id: i });
  });
  const dl = Object.keys(DELIVER).find(id => active(id));
  if (dl && !crate) { const D = DELIVER[dl]; crate = { id: dl, loaded: false, g: makeCrate(D.kind, D.scale) }; crate.g.position.set(CRATE_SPOT[0], 0, CRATE_SPOT[1]); }
  if (active("bikerace") && !race) {
    race = { i: 0, t: 0 }; save.prog.bikerace = 0;
    raceRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.25, 8, 32), new THREE.MeshPhongMaterial({ color: 0x5a93db, emissive: 0x1a3a80 }));
    scene.add(raceRing);
  }
  if (active("eggs") && !items.some(i => i.kind === "egg")) EGG_SPOTS.forEach((p, i) => {
    if ((save.prog.eggFound || {})[i]) return;
    const g = glowItem("egg"); g.position.set(p[0], 0, p[1]); items.push({ kind: "egg", id: i, g, x: p[0], z: p[1] });
  });
  if (active("stego") && !items.some(i => i.kind === "berry")) BERRY_SPOTS.forEach((p, i) => {
    if ((save.prog.berryFound || {})[i]) return;
    const g = glowItem("berry"); g.position.set(p[0], 0, p[1]); items.push({ kind: "berry", id: i, g, x: p[0], z: p[1] });
  });
  if (active("herd") && !escaped.length) {
    [[-10, 4], [-18, -32], [-6, -24]].slice(save.prog.herd || 0).forEach(([x, z]) => {
      const d = dinoActor("galli", x, z, { x, z, r: 4 });
      d.escaped = true;
      d.home = false;
      escaped.push(d);
    });
  }
  if (active("patrol") && !checkpoints.length) {
    checkpoints = CHECKPOINTS.slice();
    cpRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.25, 8, 32), new THREE.MeshStandardMaterial({ color: 0xffd23a, emissive: 0x806000 }));
    scene.add(cpRing);
  }
  if (active("power") && !switches.length) SWITCH_SPOTS.forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    brick(0, 0, 0, 0.8, 1.2, 0.5, 0x3a3a44, { parent: g });
    const lever = new THREE.Mesh(GEO.box, pmat(0xd02a2a)); lever.scale.set(0.12, 0.6, 0.12); lever.position.set(0, 1.1, 0.3); lever.rotation.x = 0.6; g.add(lever);
    scene.add(g);
    const on = (save.prog.switches || {})[i];
    if (on) { lever.rotation.x = -0.6; lever.material = pmat(0x3aa032); }
    switches.push({ g, lever, x, z, on: !!on, id: i });
  });
  if (active("trex")) {
    trex.escapedOut = true;
    trex.area = { x: 6, z: -6, r: 12 };
    if (Math.hypot(trex.x, trex.z + 84) < 20) { trex.x = 8; trex.z = -4; trex.tx = 8; trex.tz = -4; }
  }
}

function missionActive(id) {
  const m = MISSIONS.find(m => m.id === id);
  if (!m || save.done[id] || m.rank !== save.rank) return false;
  if (m.after && !save.done[m.after]) return false;
  return true;
}
function rankMissions() { return MISSIONS.filter(m => m.rank === save.rank); }

function completeMission(id) {
  if (save.done[id]) return;
  save.done[id] = true;
  const m = MISSIONS.find(m => m.id === id);
  sfx.done();
  addCoins(250 + save.rank * 100, me.x, me.z);
  toast("✅ Mission complete: " + m.title);
  store();
  setupRank();
  updateHud();
  if (rankMissions().every(m => save.done[m.id])) wait = { t: 1.4, fn: rankUp };
}

function rankUp() {
  if (save.rank >= RANKS.length - 1) return;
  save.rank++;
  if (save.rank === RANKS.length - 1) save.freeplay = true;
  save.outfit = null;
  store();
  dressMe();
  sfx.rank();
  me.cheerT = 2.5;
  for (let i = 0; i < 6; i++) burst(me.x, 2, me.z, [0xc8302a, 0xf0c020, 0x2a6ad0, 0x3aa032], 8);
  const R = RANKS[save.rank];
  overlay("<div class=\"big-icon\">" + R.icon + "</div><h2>Promoted!</h2><p>You are now a <b>" + R.name + "</b>.</p>" +
    (save.rank === RANKS.length - 1 ? "<p>You've finished every mission! <b>Free Play</b> is unlocked: spawn and ride dinosaurs, wear any outfit, and more.</p>" : "<p>New missions are waiting for you. Follow the yellow arrow!</p>") +
    '<button id="ov-ok">Awesome!</button>');
  $("ov-ok").onclick = () => { closeOverlay(); setupRank(); updateHud(); };
}

// ================= Coins =================
function addCoins(n, x, z) {
  const kinds = n >= 100 ? [100, 10, 10, 1] : [10, 1, 1];
  let left = n;
  while (left > 0) {
    const v = kinds.find(k => k <= left) || 1;
    spawnCoin(x + (Math.random() - 0.5), 1.5, z + (Math.random() - 0.5), v);
    left -= v;
    if (coins.length > 60) { save.coins += left; break; }
  }
}
function updateCoins(dt) {
  for (let i = coins.length - 1; i >= 0; i--) {
    const c = coins[i];
    c.age += dt;
    const dx = me.x - c.m.position.x, dz = me.z - c.m.position.z, d = Math.hypot(dx, dz);
    if (c.age > 0.5 && d < 4) {
      c.m.position.x += dx / d * dt * 14; c.m.position.z += dz / d * dt * 14;
      c.m.position.y += (me.y + 1 - c.m.position.y) * dt * 8;
      if (d < 0.6) { save.coins += c.value; scene.remove(c.m); coins.splice(i, 1); sfx.coin(); continue; }
    } else {
      c.vy -= 14 * dt;
      c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.position.z += c.vz * dt;
      if (c.m.position.y < 0.25) { c.m.position.y = 0.25; c.vy = Math.abs(c.vy) * 0.4; c.vx *= 0.7; c.vz *= 0.7; }
    }
    c.m.rotation.z += dt * 4;
    if (c.age > 20) { scene.remove(c.m); coins.splice(i, 1); }
  }
}

// ================= What can I do here? =================
let nearAct = null;
function findAction() {
  if (me.train) return trainAction();
  if (me.veh && VEH[me.veh.kind].fly) return heliAction();
  if (me.veh) return deliverAction() || { text: (["bike", "quad"].includes(me.veh.kind) ? "E: Get off the " : "E: Get out of the ") + VEH[me.veh.kind].name, fn: exitVeh };
  const near = (x, z, r) => Math.hypot(me.x - x, me.z - z) < r;
  // Carrying something
  if (me.carry === "hay" && near(SPOTS.feeder.x, SPOTS.feeder.z, 3)) return { text: "E: Put the hay in the feeder", fn: feedTrikes };
  if (me.carry === "hay") return { text: "Carrying hay: take it to the Triceratops feeder" };
  const at = attractionAction(near); if (at) return at;
  // Builds
  for (const b of Object.values(builds)) if (b.active && !b.done && near(b.x, b.z, 3)) return { text: "Hold E to build", build: b };
  // Missions
  if (missionActive("hay") && !me.carry && near(SPOTS.hay.x, SPOTS.hay.z, 3)) return { text: "E: Pick up a hay bale", fn: () => setCarry("hay") };
  if (missionActive("trex") && me.carry !== "flare" && near(SPOTS.flare.x, SPOTS.flare.z, 2.5)) return { text: "E: Take a flare", fn: () => setCarry("flare") };
  if (missionActive("train") && near(-26.5, -50, 4)) return { text: "E: Climb up and train the raptors", fn: startTraining };
  if (missionActive("stego") && near(SPOTS.stegoSick.x, SPOTS.stegoSick.z, 3.5)) {
    return (save.prog.stego || 0) >= 3 ? { text: "E: Give the berries to the Stegosaurus", fn: () => { healStego(false); completeMission("stego"); } } : { text: "The Stegosaurus needs 3 healing berries (" + (save.prog.stego || 0) + "/3)" };
  }
  if (missionActive("ptero")) for (const d of pteros) if (!d.inAviary && near(d.x, d.z, 3.5)) return { text: "E: Catch the Pteranodon", fn: () => catchPtero(d) };
  if (missionActive("hatch") && near(SPOTS.incubator.x, SPOTS.incubator.z, 3.5)) return { text: "E: Put an egg in the incubator", fn: hatchEgg };
  for (const s of switches) if (!s.on && near(s.x, s.z, 2)) return builds.generator.done ? { text: "E: Flip the switch", fn: () => flipSwitch(s) } : { text: "Build the generator first!" };
  if (near(DNA_SPOT.x, DNA_SPOT.z, 2.4) && (missionActive("dna") || save.done.dna)) return (save.amber || 0) > 0 ? { text: "E: Put amber in the DNA machine (you have " + save.amber + ")", fn: startDna } : { text: "The DNA machine needs amber. Look for some around the park!" };
  if (near(SPOTS.shop.x, SPOTS.shop.z, 2.5)) return { text: "E: Gift shop", fn: () => openShop("hats") };
  // Jeep
  for (const v of vehicles) if (near(v.x, v.z, VEH[v.kind].r + 1.5)) return { text: "E: Drive the " + VEH[v.kind].name, fn: () => enterVeh(v) };
  // Ride a dinosaur in Free Play
  // Smash
  for (const b of breakables) if (b.alive && near(b.x, b.z, 2)) return { text: "E: Smash!", fn: () => smash(b) };
  if (save.placing) return { text: "Q: Put down your " + decorName(save.placing) };
  return null;
}

function smash(b) {
  b.alive = false;
  me.smashT = 0.3;
  scene.remove(b.g);
  const colors = { crate: [0x9a6a32, 0x6a4a22], bush: [0x2f9a2a, 0x3aa032, 0xe03a3a], barrel: [0x3a6ad0, 0xf0c020], lamp: [0x333a44, 0xfff2b0] }[b.kind];
  burst(b.x, 0.6, b.z, colors, 10);
  sfx.smash();
  addCoins(b.kind === "barrel" ? 30 : 15, b.x, b.z);
  if (missionActive("smash")) {
    save.prog.smash = (save.prog.smash || 0) + 1;
    if (save.prog.smash >= 6) completeMission("smash");
    updateHud();
  }
  // Smashed things come back after a while, so there's always something to smash
  later(() => { if (!b.alive) { b.alive = true; scene.add(b.g); } }, 60000);
}

function setCarry(kind) {
  me.carry = kind;
  if (me.carryMesh) { me.fig.remove(me.carryMesh); me.carryMesh = null; }
  if (!kind) return;
  const g = glowItem(kind);
  g.children[g.children.length - 1].visible = false;
  scene.remove(g);
  g.position.set(0, kind === "flare" ? 1.2 : 1.5, kind === "flare" ? 0.5 : 0.35);
  if (kind === "flare") {
    const light = new THREE.PointLight(0xff4020, 1.5, 10); light.position.y = 0.6; g.add(light);
    g.userData.flame = new THREE.Mesh(GEO.sph, new THREE.MeshBasicMaterial({ color: 0xff6a20 })); g.userData.flame.scale.setScalar(0.18); g.userData.flame.position.y = 0.55; g.add(g.userData.flame);
  }
  me.fig.add(g);
  me.carryMesh = g;
  sfx.pop();
}

function feedTrikes() {
  setCarry(null);
  feederHay = true;
  const h = glowItem("hay"); h.position.set(SPOTS.feeder.x, BH, SPOTS.feeder.z); h.children[h.children.length - 1].visible = false;
  dinos.filter(d => d.kind === "trike").forEach((d, i) => { d.goal = { x: 31.5 + i * 0.3, z: -2 + i * 2 }; });
  later(() => dinos.filter(d => d.kind === "trike").forEach(d => d.goal = null), 12000);
  completeMission("hay");
}

function healStego(instant) {
  sickStego.sick = false;
  sickStego.m.rotation.z = 0;
  sickStego.area = PLACES.stego;
  dinos.push(sickStego);
  if (!instant) { burst(sickStego.x, 2, sickStego.z, [0x8a2ad0, 0xffffff, 0x3aa032], 14); sfx.done(); }
}

function hatchEgg() {
  const kinds = ["raptor", "trike", "stego", "trex", "brachio", "galli", "ankylo", "pachy", "parasaur", "spino", "dilo"];
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  save.petKind = kind; save.pets[kind] = true;
  burst(SPOTS.incubator.x, 1.6, SPOTS.incubator.z, [0xf4ecd8, 0xffffff], 10);
  givePet(kind);
  say("Crack! A baby <b>" + DINOS[kind].name + "</b> hatched! It thinks you're its mum or dad, so it will follow you everywhere.");
  completeMission("hatch");
}
function givePet(kind) {
  if (pet) scene.remove(pet.m);
  pet = dinoActor(kind, me.x + 1, me.z + 1, null, ["brachio", "trex", "spino", "giga"].includes(kind) ? 0.3 : 0.45);
  pet.isPet = true;
}

function flipSwitch(s) {
  s.on = true;
  s.lever.rotation.x = -0.6; s.lever.material = pmat(0x3aa032);
  save.prog.switches = save.prog.switches || {};
  save.prog.switches[s.id] = true;
  save.prog.power = Object.keys(save.prog.switches).length;
  sfx.pop();
  updateHud();
  if (save.prog.power >= 3) { powerOn(false); completeMission("power"); }
}
function powerOn(instant) {
  fenceGlow.forEach(w => { w.material.color.set(0x60d0ff); w.material.emissive.set(0x2080ff); w.material.emissiveIntensity = 0.8; });
  breakables.filter(b => b.kind === "lamp").forEach(b => { b.g.userData.lamp.material.emissive.set(0xffd060); });
  if (!instant) { toast("⚡ The power is back on! The fences are buzzing."); playTone(0, 0.6, 60, 120, 0.2); }
}

// ================= The jeep =================
function enterVeh(v) { me.veh = v; me.jeep = true; v.speed = 0; me.fig.visible = !VEH[v.kind].hide; me.y = 0; me.vy = 0; if (me.carry) setCarry(null); }
function exitVeh() {
  const v = me.veh, V = VEH[v.kind];
  me.veh = null; me.jeep = false; me.fig.visible = true; me.y = 0;
  me.x = v.x + Math.cos(v.yaw) * (V.r + 1); me.z = v.z - Math.sin(v.yaw) * (V.r + 1);
  pushOut(me, 0.4);
}
const enterJeep = () => enterVeh(jeepState), exitJeep = () => exitVeh();
function updateJeep(dt) {
  const j = me.veh || jeepState, V = VEH[j.kind];
  if (me.veh && !paused) {
    let acc = 0, steer = 0;
    if (keys.KeyW || keys.ArrowUp) acc = 1;
    if (keys.KeyS || keys.ArrowDown) acc = -0.6;
    if (keys.KeyA || keys.ArrowLeft) steer = 1;
    if (keys.KeyD || keys.ArrowRight) steer = -1;
    if (V.fly) { flyHeli(j, V, acc, steer, dt); } else {
    j.speed += acc * dt * V.acc;
    j.speed *= Math.pow(acc ? 0.6 : 0.25, dt);
    j.speed = Math.max(-V.max * 0.4, Math.min(V.max, j.speed));
    j.yaw += steer * dt * V.turn * Math.max(-1, Math.min(1, j.speed / 6));
    j.lean = (j.lean || 0) + (steer * Math.min(1, Math.abs(j.speed) / 10) * 0.35 - (j.lean || 0)) * Math.min(1, dt * 6);
    j.x += Math.sin(j.yaw) * j.speed * dt; j.z += Math.cos(j.yaw) * j.speed * dt;
    const p = { x: j.x, z: j.z }; pushOut(p, V.r);
    if (Math.hypot(p.x - j.x, p.z - j.z) > 0.01) j.speed *= 0.5;
    j.x = p.x; j.z = p.z;
    }
    me.x = j.x; me.z = j.z;
    // Checkpoints
    if (checkpoints.length && missionActive("patrol") && !V.fly) {
      const cp = checkpoints[0];
      if (Math.hypot(j.x - cp[0], j.z - cp[1]) < 3.2) {
        checkpoints.shift();
        save.prog.patrol = 5 - checkpoints.length;
        sfx.coin(); playTone(0.05, 0.15, 1200, 1600, 0.1);
        updateHud();
        if (!checkpoints.length) { scene.remove(cpRing); cpRing = null; completeMission("patrol"); }
      }
    }
  }
  // Safari tour
  // Motorbike race
  if (race && missionActive("bikerace")) {
    if (me.veh && me.veh.kind === "bike") {
      const p = RACE[race.i];
      if (Math.hypot(j.x - p[0], j.z - p[1]) < 4) {
        if (race.i === 0) race.t = 60;
        race.i++;
        save.prog.bikerace = race.i;
        sfx.coin(); playTone(0.05, 0.15, 1200 + race.i * 100, 1600, 0.1);
        updateHud();
        if (race.i >= RACE.length) { scene.remove(raceRing); raceRing = null; race = null; timerEl.hidden = true; toast("🏁 You won the race!"); completeMission("bikerace"); }
      }
    }
    if (race && race.i > 0) {
      race.t -= dt;
      timerEl.hidden = false; timerEl.textContent = "⏱ " + Math.ceil(race.t);
      if (race.t <= 0) { race.i = 0; save.prog.bikerace = 0; timerEl.hidden = true; sfx.bad(); toast("⏱ Too slow! Go back to the first blue ring and try again."); updateHud(); }
    }
    if (raceRing && race) { raceRing.position.set(RACE[race.i][0], 2.4, RACE[race.i][1]); raceRing.rotation.y += dt; }
  }
  if (tourLeft && tourLeft.length && missionActive("tour") && me.veh === jeepState) {
    const tp = tourLeft[0];
    if (Math.hypot(j.x - tp[0], j.z - tp[1]) < 4.5) {
      tourLeft.shift();
      save.prog.tour = TOUR.length - tourLeft.length;
      sfx.coin(); playTone(0.05, 0.15, 1200, 1600, 0.1);
      riderCheer = 1.5;
      toast("🚙 The visitors love the " + tp[2] + "! (" + save.prog.tour + "/" + TOUR.length + ")");
      store(); updateHud();
      if (!tourLeft.length) {
        scene.remove(tourRing); tourRing = null;
        tourRiders.forEach(f => jeep.remove(f)); tourRiders = [];
        completeMission("tour");
      }
    }
  }
  riderCheer = Math.max(0, riderCheer - dt);
  tourRiders.forEach((f, i) => animateFigure(f, { sit: true, cheer: riderCheer > 0 && i === Math.floor(t * 4) % 2 }));
  if (tourRing && tourLeft && tourLeft.length) { tourRing.position.set(tourLeft[0][0], 2.4, tourLeft[0][1]); tourRing.rotation.y += dt; }
  vehicles.forEach(v => {
    if (v !== me.veh) v.speed *= Math.pow(0.05, dt);
    if (v.kind === "heli") {
      if (v !== me.veh && v.alt > 0) v.alt = Math.max(0, v.alt - dt * 5);
      v.spin = (v.spin || 0) + ((v === me.veh ? 26 : v.alt > 0 ? 18 : 0) - (v.spin || 0)) * Math.min(1, dt * 1.5);
      v.g.userData.rotor.rotation.y += v.spin * dt; v.g.userData.tailRotor.rotation.x += v.spin * dt;
      v.g.rotation.order = "YXZ"; v.g.rotation.x = v.alt > 0.5 ? v.speed * 0.008 : 0; v.g.rotation.z = v.alt > 0.5 ? -(v.lean || 0) * 0.5 : 0;
    }
    v.g.position.set(v.x, v.alt || 0, v.z);
    v.g.rotation.y = v.yaw;
    if (v.kind === "bike") v.g.rotation.z = -(v.lean || 0);
    const ud = v.g.userData;
    if (ud.wheels) ud.wheels.forEach(w => w.rotation.x += v.speed * dt / ud.wheelR);
  });
  if (cpRing && checkpoints.length) {
    cpRing.position.set(checkpoints[0][0], 2.4, checkpoints[0][1]);
    cpRing.rotation.y += dt;
  }
}

function postFixed(i) {
  save.prog.postDone = save.prog.postDone || {};
  save.prog.postDone[i] = true;
  save.prog.posts = Object.keys(save.prog.postDone).length;
  toast("🔧 Fence post fixed! (" + save.prog.posts + "/4)");
  store(); updateHud();
  if (save.prog.posts >= 4) completeMission("posts");
}
function makeCrate(kind, scale) {
  const g = new THREE.Group();
  brick(0, 0, 0, 2.0, 0.2, 3.4, 0x6c6e68, { parent: g, studs: false });
  [[0.9, 1.6], [-0.9, 1.6], [0.9, -1.6], [-0.9, -1.6]].forEach(([x, z]) => brick(x, 0.2, z, 0.2, 2.3, 0.2, 0xf2cd37, { parent: g, studs: false }));
  [0.9, -0.9].forEach(x => { for (let i = -3; i <= 3; i++) brick(x, 0.2, i * 0.45, 0.07, 2.3, 0.07, 0x1b2a34, { parent: g, studs: false }); });
  [1.6, -1.6].forEach(z => { for (let i = -1; i <= 1; i++) brick(i * 0.45, 0.2, z, 0.07, 2.3, 0.07, 0x1b2a34, { parent: g, studs: false }); });
  brick(0, 2.5, 0, 2.0, 0.15, 3.4, 0xf2cd37, { parent: g });
  const d = makeDino(kind, scale); d.position.set(0, 0.2, 0.2); g.add(d);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  scene.add(g);
  return g;
}
const truckV = () => vehicles.find(v => v.kind === "truck");
function deliverAction() {
  if (!crate || me.veh.kind !== "truck") return null;
  const D = DELIVER[crate.id], name = DINOS[D.kind].name;
  if (!crate.loaded && Math.hypot(me.veh.x - CRATE_SPOT[0], me.veh.z - CRATE_SPOT[1]) < 6.5) return { text: "E: Load the " + name + " onto the truck", fn: loadCrate };
  if (crate.loaded && Math.hypot(me.veh.x - D.drop[0], me.veh.z - D.drop[1]) < 6.5) return { text: "E: Let the " + name + " out into its new home", fn: unloadCrate };
  return null;
}
function loadCrate() {
  me.veh.g.userData.cargo.add(crate.g);
  crate.g.position.set(0, 0, 0); crate.g.rotation.set(0, 0, 0);
  crate.loaded = true;
  sfx.pop(); playTone(0.1, 0.3, 300, 500, 0.1);
  toast("📦 Loaded! Now drive to the yellow arrow. Gently!");
}
function unloadCrate() {
  const D = DELIVER[crate.id];
  crate.g.parent.remove(crate.g);
  burst(D.drop[0], 1.5, D.drop[1], [0xf2cd37, 0x1b2a34, 0xffffff], 14);
  sfx.done();
  const d = dinoActor(D.kind, D.at[0], D.at[1], PLACES[D.into]);
  d.sleep = 0; d.lie = 0; d.roar = 1.5;
  dinos.push(d);
  say("The <b>" + DINOS[D.kind].name + "</b> loves its new home!");
  const id = crate.id;
  crate = null;
  completeMission(id);
}
const timerEl = document.createElement("div");
timerEl.style.cssText = "position:fixed;top:70px;left:50%;transform:translateX(-50%);font:900 36px 'Lilita One',sans-serif;color:#fff;text-shadow:0 3px 0 #1e2a44,0 0 8px #1e2a44;z-index:20;pointer-events:none";
timerEl.hidden = true;
document.body.appendChild(timerEl);

function setupTour() {
  tourLeft = TOUR.slice(save.prog.tour || 0);
  tourRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.25, 8, 32), new THREE.MeshPhongMaterial({ color: 0x4b9f4a, emissive: 0x1a5a1a }));
  scene.add(tourRing);
  // Two visitors sit in the back of the jeep
  [[0.45, 0xc91a09, 0x0055bf, false], [-0.45, 0xf2cd37, 0x1b2a34, true]].forEach(([x, shirt, legs, female]) => {
    const f = makeFigure({ female, hair: female ? 0xa95500 : 0x352100 });
    dressFigure(f, { shirt, legs, print: "tee", hat: female ? "hair" : "cap", capColor: 0xc91a09 });
    f.position.set(x, 0.98, -0.9);
    jeep.add(f);
    tourRiders.push(f);
  });
}

// ================= Pteranodons =================
function spawnPteros() {
  const caught = save.prog.pteroCaught || {};
  PERCHES.forEach(([x, z], i) => {
    const d = dinoActor("ptero", x, z, null);
    d.fy = 2 * BH; d.id = i;
    if (caught[i] || save.done.ptero) d.inAviary = true;
    pteros.push(d);
  });
}
function catchPtero(d) {
  d.inAviary = true;
  save.prog.pteroCaught = save.prog.pteroCaught || {};
  save.prog.pteroCaught[d.id] = true;
  save.prog.ptero = Object.keys(save.prog.pteroCaught).length;
  sfx.whistle();
  toast("🦅 Caught a Pteranodon! It's flying home to the Aviary. (" + save.prog.ptero + "/3)");
  store(); updateHud();
  if (save.prog.ptero >= 3) completeMission("ptero");
}
function updatePteros(dt) {
  const A = PLACES.aviary;
  pteros.forEach((d, i) => {
    d.t += dt;
    if (d.inAviary) {
      // Fly to the Aviary, then glide round and round inside it
      const a = d.t * 0.6 + i * 2.1;
      const tx = A.x + Math.cos(a) * 5, tz = A.z + Math.sin(a) * 5, ty = 3 + Math.sin(d.t * 0.8 + i) * 0.7;
      const dx = tx - d.x, dz = tz - d.z, dist = Math.hypot(dx, dz);
      if (dist > 2) {
        const sp = Math.min(dist, 14 * dt);
        d.x += dx / dist * sp; d.z += dz / dist * sp;
        d.yaw = Math.atan2(dx, dz);
        d.fy += ((dist > 12 ? 9 : ty) - d.fy) * Math.min(1, dt * 2);
      } else {
        d.x = tx; d.z = tz; d.fy += (ty - d.fy) * Math.min(1, dt * 3);
        d.yaw = Math.atan2(-Math.sin(a), Math.cos(a));
      }
    }
    d.m.position.set(d.x, d.fy, d.z);
    d.m.rotation.y = d.yaw;
    animateDino(d.m, !!d.inAviary, d.t * 1.6);
  });
}

// ================= Amber and the DNA machine =================
let stranded = [], dna = null, shake = 0;
const amberWait = {};
function setupKeyPlaces() {
  // DNA machine: a brick computer with a turning DNA spiral on top
  const g = new THREE.Group(); g.position.set(DNA_SPOT.x, 0, DNA_SPOT.z);
  brick(-0.6, 0, 0, 1.2, BH * 2, 2, 0xf4f4f4, { parent: g });
  brick(0.02, 0.35, 0, 0.06, 0.45, 1.2, 0x5a93db, { parent: g, studs: false });
  const helix = new THREE.Group(); helix.position.set(-0.6, BH * 2 + 0.25, 0); g.add(helix);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.55, c = Math.cos(a) * 0.35, s = Math.sin(a) * 0.35;
    blob(helix, 0xc91a09, 0.09, 0.09, 0.09, c, i * 0.15, s); blob(helix, 0x0055bf, 0.09, 0.09, 0.09, -c, i * 0.15, -s);
    const r = new THREE.Mesh(GEO.box, pmat(0xf2cd37)); r.scale.set(0.7, 0.04, 0.04); r.position.y = i * 0.15; r.rotation.y = -a; helix.add(r);
  }
  mergeGroup(helix); worldFx.helix = helix;
  scene.add(g); solid(DNA_SPOT.x - 0.6, DNA_SPOT.z, 1.2, 2);
  // Helipad
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  x.fillStyle = "#6c6e68"; x.fillRect(0, 0, 128, 128); x.strokeStyle = "#f2cd37"; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.stroke();
  x.fillStyle = "#fff"; x.font = "900 72px Arial"; x.textAlign = "center"; x.fillText("H", 64, 90);
  const pad = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  pad.rotation.x = -Math.PI / 2; pad.rotation.z = Math.PI; pad.position.set(HELIPAD[0], 0.03, HELIPAD[1]); pad.receiveShadow = true; scene.add(pad);
  ISLETS.forEach(([ix, iz]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 0.6, 24), sand.material); m.position.set(ix, -0.1, iz); m.receiveShadow = true; scene.add(m); });
}
function spawnAmber() {
  if (save.rank < 5) return;
  AMBER_SPOTS.forEach(([x, z], i) => {
    if (items.some(it => it.kind === "amber" && it.id === i) || amberWait[i] > t || (missionActive("amber") && (save.prog.amberFound || {})[i])) return;
    const g = glowItem("amber"); g.position.set(x, 0, z); items.push({ kind: "amber", id: i, g, x, z });
  });
}
const DNA_PAIR = { A: "T", T: "A", C: "G", G: "C" };
function startDna() {
  dna = { seq: Array.from({ length: 8 }, () => "ATCG"[Math.floor(Math.random() * 4)]), i: 0, miss: 0 };
  showDna();
}
function showDna(bad) {
  const cell = (ch, i) => '<span class="' + (i < dna.i ? "ok" : i === dna.i ? "now" : "") + '">' + ch + "<br>" + (i < dna.i ? DNA_PAIR[ch] : "?") + "</span>";
  overlay('<h2>🧬 Crack the DNA code</h2><p><b>A</b> goes with <b>T</b> and <b>C</b> goes with <b>G</b>. Which letter matches the yellow one?</p><div class="dna">' + dna.seq.map(cell).join("") + '</div><div class="buttons">' +
    ["A", "T", "C", "G"].map(l => '<button data-dna="' + l + '">' + l + "</button>").join("") + '</div><p class="muted">' + (bad ? "Not that one. Have another look!" : "Press the letter, or click it.") + "</p>");
}
function dnaKey(l) {
  if (!dna) return;
  if (l !== DNA_PAIR[dna.seq[dna.i]]) { sfx.bad(); showDna(true); return; }
  dna.i++;
  playTone(0, 0.12, 500 + dna.i * 90, 600 + dna.i * 90, 0.1);
  if (dna.i < dna.seq.length) { showDna(); return; }
  dna = null;
  closeOverlay();
  save.amber--;
  // A one-of-a-kind dinosaur with colours nobody has seen before
  const kinds = Object.keys(DINOS).filter(k => !DINOS[k].fly && dinoHome(k));
  const h = { k: pick(kinds), c: pick([0x81007b, 0xe4adc8, 0x5a93db, 0xbbe90b, 0xfe8a18, 0xf4f4f4, 0x008f9b, 0xf2cd37]) };
  save.hybrids = save.hybrids || [];
  if (save.hybrids.length >= 10) { save.hybrids.shift(); const i = dinos.findIndex(d => d.hybrid); if (i >= 0) { scene.remove(dinos[i].m); if (dinos[i].zzz) scene.remove(dinos[i].zzz); dinos.splice(i, 1); } }
  save.hybrids.push(h);
  spawnHybrid(h);
  sfx.done();
  say("🧬 The code is complete! You made a one-of-a-kind <b>" + DINOS[h.k].name + "</b> with special colours. It lives in the " + homeName(h.k) + ".");
  store(); updateHud();
  completeMission("dna");
}
function spawnHybrid(h) {
  const d = spawnBought(h.k), old = pmat(DINOS[h.k].body);
  d.hybrid = true;
  d.m.traverse(m => { if (m.isMesh && m.material === old) m.material = pmat(h.c); });
}

// ================= The helicopter =================
const volcanoTop = (x, z) => Math.max(0, 21 - Math.hypot(x, z + 118));
function flyHeli(j, V, acc, steer, dt) {
  const up = keys.Space ? 1 : keys.ShiftLeft || keys.ShiftRight ? -1 : 0;
  j.lift = (j.lift || 0) + (up * 8 - (j.lift || 0)) * Math.min(1, dt * 3);
  j.alt = Math.max(volcanoTop(j.x, j.z), Math.min(32, (j.alt || 0) + j.lift * dt));
  if (j.alt <= 0) j.lift = Math.max(0, j.lift);
  const air = j.alt > 0.5;
  j.speed = air ? (j.speed + acc * dt * V.acc) * Math.pow(acc ? 0.75 : 0.35, dt) : j.speed * Math.pow(0.01, dt);
  j.speed = Math.max(-V.max * 0.4, Math.min(V.max, j.speed));
  if (air) j.yaw += steer * dt * V.turn;
  j.lean = (j.lean || 0) + (steer * 0.35 - (j.lean || 0)) * Math.min(1, dt * 5);
  j.x = Math.max(-175, Math.min(175, j.x + Math.sin(j.yaw) * j.speed * dt));
  j.z = Math.max(-175, Math.min(175, j.z + Math.cos(j.yaw) * j.speed * dt));
  // High up you fly over everything; low down you can bump into trees and buildings
  if (j.alt < 14 && onIsland(j) && !volcanoTop(j.x, j.z)) { const p = { x: j.x, z: j.z }; pushOut(p, V.r); j.x = p.x; j.z = p.z; }
  pushTall(j, j.alt, V.r);
  if (missionActive("skyrescue") && !stranded.length && j.alt < 0.6 && Math.hypot(j.x - HELIPAD[0], j.z - HELIPAD[1]) < 10) { say("Everyone is home safe. Amazing flying!"); completeMission("skyrescue"); }
}
const myAlt = () => me.train ? TRACK_Y : (me.veh && me.veh.alt) || 0;
const onIsland = p => Math.max(Math.abs(p.x), Math.abs(p.z)) < 118;
function heliAction() {
  const h = me.veh;
  for (const s of stranded) if (Math.hypot(h.x - s.x, h.z - s.z) < 9) return h.alt < 1.5 ? { text: "E: Help the visitor into the helicopter", fn: () => rescue(s) } : { text: "Hold Shift to come down and land" };
  if (h.alt > 0.6) return { text: "Space: up · Shift: down · WASD: fly" };
  if (!onIsland(h)) return { text: "Hold Space to take off" };
  return { text: "E: Get out · Hold Space to take off", fn: exitVeh };
}
function rescue(s) {
  scene.remove(s.f);
  stranded = stranded.filter(o => o !== s);
  save.prog.rescued = save.prog.rescued || {}; save.prog.rescued[s.id] = true;
  save.prog.skyrescue = Object.keys(save.prog.rescued).length;
  sfx.done();
  toast(stranded.length ? "🚁 Got one! " + stranded.length + " more to rescue." : "🚁 That's everybody! Fly back and land on the helipad.");
  store(); updateHud();
}

// ================= The stormy night =================
const SKY_DAY = scene.background, SKY_NIGHT = new THREE.Color(0x1c2740), FOG_DAY = new THREE.Color(0xbfe6ff);
const lantern = new THREE.PointLight(0xffe0a0, 0, 24); scene.add(lantern);
let storm = 0, flash = 0, nextFlash = 5;
const rain = (() => {
  const n = 600, pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) { const x = rnd(-25, 25), y = rnd(0, 24), z = rnd(-25, 25); pos.set([x, y, z, x + 0.12, y + 0.9, z], i * 6); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xa8c8f0, transparent: true, opacity: 0.55 }));
  m.visible = false; m.frustumCulled = false; scene.add(m);
  return m;
})();
function updateStorm(dt) {
  const on = missionActive("power") || missionActive("trex") || missionActive("trexgate") || (save.freeplay && save.storm);
  storm += Math.sign((on ? 1 : 0) - storm) * Math.min(Math.abs((on ? 1 : 0) - storm), dt * 0.5);
  if (worldFx.helix) worldFx.helix.rotation.y += dt;
  rain.visible = storm > 0.3;
  if (storm > 0.3) {
    const p = rain.geometry.attributes.position.array;
    for (let i = 1; i < p.length; i += 6) { p[i] -= 24 * dt; p[i + 3] -= 24 * dt; if (p[i] < 0) { p[i] += 24; p[i + 3] += 24; } }
    rain.geometry.attributes.position.needsUpdate = true;
    rain.position.set(me.x, myAlt(), me.z);
    // Soft lightning now and then, with thunder just after
    nextFlash -= dt;
    if (nextFlash <= 0) { flash = 1; nextFlash = 9 + Math.random() * 9; later(() => { playNoise(0, 1.6, 300, 60, 0.3); }, 700); }
  }
  flash = Math.max(0, flash - dt * 1.4);
  scene.background = storm > 0.5 ? SKY_NIGHT : SKY_DAY;
  SKY_NIGHT.setHex(0x1c2740).lerp(FOG_DAY, flash * 0.25);
  scene.fog.color.copy(FOG_DAY).lerp(SKY_NIGHT, storm);
  scene.fog.near = 150 - storm * 125; scene.fog.far = 320 - storm * 180;
  hemi.intensity = 0.5 - storm * 0.18 + flash * storm * 0.25;
  sun.intensity = 0.85 - storm * 0.6;
  nmat(0xfffffe).color.setScalar(1 - storm * 0.75); nmat(0xfffffe).emissive.setHex(0x9aa4b0).multiplyScalar(1 - storm * 0.85);
  lantern.intensity = storm * 1.3;
  lantern.position.set(me.x, 3.5 + myAlt(), me.z);
}
// The ground shakes when the T. rex walks near you
let stompT = 0, stompX = 0, stompZ = 0;
function updateStomps(dt) {
  shake = Math.max(0, shake - dt * 0.35);
  const moved = Math.hypot(trex.x - stompX, trex.z - stompZ) > dt * 0.5;
  stompX = trex.x; stompZ = trex.z;
  const d = Math.hypot(trex.x - me.x, trex.z - me.z);
  if (!moved || d > 24 || myAlt() > 2) return;
  stompT -= dt;
  if (stompT <= 0) { stompT = trex.run ? 0.4 : 0.7; const k = 1 - d / 24; shake = 0.12 * k; playTone(0, 0.18, 70, 35, 0.3 * k); }
}

// ================= Taking photos =================
const flashEl = document.createElement("div");
flashEl.style.cssText = "position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .5s;z-index:50";
document.body.appendChild(flashEl);
function takePhoto() {
  flashEl.style.transition = "none"; flashEl.style.opacity = 0.85;
  setTimeout(() => { flashEl.style.transition = "opacity .5s"; flashEl.style.opacity = 0; }, 40);
  playNoise(0, 0.08, 4000, 2000, 0.15); playTone(0.02, 0.05, 1800, 1800, 0.06);
  me.photoT = 0.6;
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
  let best = null, bd = 17;
  dinos.concat(escaped, pteros, sickStego && sickStego.sick ? [sickStego] : []).forEach(d => {
    if (d === me.ride) return;
    const dx = d.x - me.x, dz = d.z - me.z, dist = Math.hypot(dx, dz);
    if (dist < bd && dist > 0.5 && (dx * fx + dz * fz) / dist > 0.5) { bd = dist; best = d; }
  });
  if (!best) { toast("📸 Click! Just trees… Face a dinosaur and get closer."); return; }
  const name = DINOS[best.kind].name;
  if (!missionActive("photos")) { toast("📸 Snap! A lovely photo of a " + name + "."); return; }
  save.prog.photoKinds = save.prog.photoKinds || {};
  if (save.prog.photoKinds[best.kind]) { toast("📸 You've already got a " + name + ". Find a different kind!"); return; }
  save.prog.photoKinds[best.kind] = true;
  save.prog.photos = Object.keys(save.prog.photoKinds).length;
  addCoins(40, me.x, me.z);
  toast("📸 Snap! A great photo of a " + name + "! (" + save.prog.photos + "/6)");
  store(); updateHud();
  if (save.prog.photos >= 6) completeMission("photos");
}

// ================= Things you buy =================
function dinoHome(kind) {
  const P = PLACES;
  return { raptor: P.raptor, galli: P.galli, trike: P.trike, stego: P.stego, trex: P.trex, brachio: { x: 0, z: -40, r: 10 }, allo: P.carn, carno: P.carn, dilo: P.carn, giga: P.carn, pyro: P.snow,
    spino: P.lagoon, baryonyx: P.lagoon, parasaur: P.plains, ankylo: P.plains, compy: P.plains, pachy: P.forest, theriz: P.forest, iguano: P.forest, styraco: P.trike, kentro: P.stego }[kind];
}
function homeName(kind) { return DINOS[kind].fly ? "Aviary" : kind === "brachio" ? "Brachiosaurus Valley" : (Object.values(PLACES).find(p => p === dinoHome(kind)) || {}).name || "park"; }
function spawnBought(kind) {
  if (DINOS[kind].fly) {
    const d = dinoActor(kind, PLACES.aviary.x, PLACES.aviary.z, null);
    d.fy = 3; d.inAviary = true; d.id = -1;
    pteros.push(d);
    return d;
  }
  const a = dinoHome(kind);
  const x = a.x0 != null ? (a.x0 + a.x1) / 2 : a.x, z = a.z0 != null ? (a.z0 + a.z1) / 2 : a.z;
  const d = dinoActor(kind, x, z, save.openParks ? { x: 0, z: 0, r: 70 } : a);
  dinos.push(d);
  return d;
}
function paintJeep() {
  const c = JEEP_COLORS.find(j => j.id === (save.jeep || "green"));
  jeepPaint.color.set(c.id === "gold" ? c.c : legoColor(c.c));
  jeepPaint.specular.set(c.id === "gold" ? 0x8a7a50 : 0x262626);
  jeepPaint.shininess = c.id === "gold" ? 90 : 38;
}
const decorName = id => DECOR.find(d => d.id === id).name.replace(/^\S+ /, "").toLowerCase();
// Remember the 3D model and bumpers of a decoration without putting them in the save file
function addDecor(item) {
  const n = colliders.length, gr = makeDecor(item.k, item.x, item.z, item.y);
  Object.defineProperty(item, "g", { value: gr, enumerable: false });
  Object.defineProperty(item, "cols", { value: colliders.slice(n), enumerable: false });
}
function placeDecor() {
  if (!save.placing || me.jeep) return;
  const r1 = v => Math.round(v * 100) / 100;
  const item = { k: save.placing, x: r1(me.x + Math.sin(me.yaw) * 2.8), z: r1(me.z + Math.cos(me.yaw) * 2.8), y: r1(me.yaw) };
  addDecor(item);
  save.decor.push(item);
  burst(item.x, 1, item.z, [0xf2cd37, 0xffffff, 0x4b9f4a], 10); sfx.pop();
  toast("Your " + decorName(item.k) + " looks great there!");
  save.placing = null;
  store();
}
function makeDecor(kind, x, z, yaw) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw || 0;
  const P = { parent: g };
  if (kind === "flowers") {
    brick(0, 0, 0, 2.4, BH, 1.6, 0x7c503a, P);
    [[-0.8, -0.4], [0, -0.4], [0.8, -0.4], [-0.8, 0.4], [0, 0.4], [0.8, 0.4]].forEach(([fx, fz], i) => {
      brick(fx, BH, fz, U * 0.5, BH, U * 0.5, 0x237841, { parent: g, studs: false });
      brick(fx, BH * 2, fz, U * 1.5, BH * 0.4, U * 1.5, [0xc91a09, 0xf2cd37, 0xe4adc8, 0xf4f4f4, 0xfe8a18, 0x81007b][i], P);
    });
  } else if (kind === "bench") {
    [-0.9, 0.9].forEach(bx => brick(bx, 0, 0, U, BH, U * 2, 0x6c6e68, { parent: g, studs: false }));
    brick(0, BH, 0, 2.4, BH * 0.4, U * 2, 0x7c503a, P);
    brick(0, BH * 1.4, -0.35, 2.4, BH * 1.4, U * 0.5, 0x7c503a, { parent: g, studs: false });
    solid(x, z, 2.4, 0.8);
  } else if (kind === "lamp") {
    for (let k = 0; k < 8; k++) brick(0, k * BH, 0, U, BH, U, 0x1b2a34, { parent: g, studs: false });
    const l = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0xfff2b0, emissive: 0xffd060 })); l.scale.setScalar(0.35); l.position.y = 8 * BH + 0.2; g.add(l);
    solid(x, z, 0.5, 0.5);
  } else if (kind === "palm") {
    for (let i = 0; i < 7; i++) brick(Math.sin(i * 0.4) * 0.15, i * BH, 0, U * 1.5, BH, U * 1.5, 0x7c503a, { parent: g, studs: false });
    [0, 1, 2, 3].forEach(k => { const a = k * Math.PI / 2; brick(Math.cos(a) * 0.9, 7 * BH, Math.sin(a) * 0.9, Math.abs(Math.cos(a)) > 0.5 ? U * 5 : U * 2, BH * 0.5, Math.abs(Math.cos(a)) > 0.5 ? U * 2 : U * 5, 0x4b9f4a, P); });
    solid(x, z, 0.7, 0.7);
  } else if (kind === "fountain") {
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; brick(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6, U * 2, BH * 1.5, U * 2, 0xa0a5a9, P); }
    const w = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), pmat(0x5a93db)); w.rotation.x = -Math.PI / 2; w.position.y = BH * 1.2; g.add(w);
    for (let k = 0; k < 4; k++) brick(0, k * BH, 0, U * 1.5, BH, U * 1.5, 0xf4f4f4, P);
    const spray = new THREE.Mesh(GEO.sph, new THREE.MeshPhongMaterial({ color: 0x9fc3e9, transparent: true, opacity: 0.7 })); spray.scale.set(0.5, 0.35, 0.5); spray.position.y = 4 * BH + 0.2; g.add(spray);
    solid(x, z, 3.6, 3.6);
  } else if (kind === "statue") {
    brick(0, 0, 0, 2, BH * 2, 2, 0xa0a5a9, P);
    const kinds = ["trex", "raptor", "trike", "stego", "spino"];
    const s = makeDino(kinds[Math.floor(Math.abs(x * 7 + z * 13)) % kinds.length], 0.45);
    const gold = new THREE.MeshPhongMaterial({ color: 0xf0c030, shininess: 90, specular: 0x8a7a50 });
    s.traverse(m => { if (m.isMesh) m.material = gold; });
    s.position.y = BH * 2;
    g.add(s);
    solid(x, z, 2, 2);
  }
  scene.add(g);
  return g;
}
function buy(cost) { if (save.coins < cost) { sfx.bad(); return false; } save.coins -= cost; sfx.coin(); return true; }


// ================= Raptor training minigame =================
let training = null;
const ARROWS = { ArrowUp: "⬆", ArrowDown: "⬇", ArrowLeft: "⬅", ArrowRight: "➡" };
function startTraining() {
  paused = true;
  training = { round: 0, i: 0, ok: 0, t: 0, seq: [], win: 1.4 };
  me.x = -27.5; me.z = -50; me.y = 3.2;
  camYaw = -Math.PI / 2; camPitch = 0.5;
  dinos.filter(d => d.kind === "raptor").forEach((d, i) => { d.goal = { x: -36, z: -52 + i * 2.5 }; });
  nextTrainRound();
}
function nextTrainRound() {
  const tr = training;
  tr.seq = []; for (let i = 0; i < 8; i++) tr.seq.push(Object.keys(ARROWS)[Math.floor(Math.random() * 4)]);
  tr.i = 0; tr.ok = 0; tr.t = 0;
  tr.win = [1.6, 1.25, 0.95][tr.round];
  overlay("<h2>🦖 Raptor training: round " + (tr.round + 1) + " of 3</h2><p>Press the arrow keys to match the signals. Get 6 out of 8 right!</p><div id=\"arrow\" class=\"arrow\">Get ready…</div><div id=\"tr-score\"></div>", true);
  tr.t = -1.5;
}
function updateTraining(dt) {
  const tr = training;
  if (!tr || tr.done) return;
  tr.t += dt;
  const a = $("arrow");
  if (tr.t < 0) return;
  if (tr.i >= tr.seq.length) {
    tr.done = true;
    const pass = tr.ok >= 6;
    if (pass) sfx.done(); else sfx.bad();
    a.textContent = pass ? "Great job! 🎉" : "Not quite…";
    later(() => {
      tr.done = false;
      if (pass) tr.round++;
      if (tr.round >= 3) { endTraining(true); return; }
      nextTrainRound();
    }, 1400);
    return;
  }
  a.textContent = ARROWS[tr.seq[tr.i]];
  a.className = "arrow";
  $("tr-score").textContent = "✔ " + tr.ok + " / " + tr.seq.length;
  if (tr.t > tr.win) { tr.i++; tr.t = 0; sfx.bad(); }
}
function trainKey(code) {
  const tr = training;
  if (!tr || tr.t < 0 || tr.i >= tr.seq.length || tr.done) return;
  const good = code === tr.seq[tr.i];
  if (good) {
    tr.ok++; playTone(0, 0.08, 900 + tr.ok * 80, 900 + tr.ok * 80, 0.1);
    // A raptor does a trick
    const r = dinos.filter(d => d.kind === "raptor")[tr.i % 3];
    if (r) r.jumpT = 0.6;
  } else sfx.bad();
  $("arrow").className = "arrow " + (good ? "good" : "bad");
  tr.i++; tr.t = 0;
}
function endTraining(win) {
  training = null;
  closeOverlay();
  paused = false;
  me.y = 0; me.x = -24; me.z = -50;
  dinos.filter(d => d.kind === "raptor").forEach(d => d.goal = null);
  if (win) { say("The raptors listen to you now. You're a real <b>Raptor Trainer</b>!"); completeMission("train"); }
}

// ================= The T. rex =================
function updateTrex(dt) {
  if (!missionActive("trex")) return;
  const d = Math.hypot(me.x - trex.x, me.z - trex.z);
  if (trex.goingHome) return;
  if (me.carry === "flare") {
    trex.run = false;
    trex.goal = d > 6 ? { x: me.x, z: me.z } : null;
    trex.speed = 3.2;
    if (Math.hypot(trex.x - SPOTS.trexGateSpot.x, trex.z - SPOTS.trexGateSpot.z) < 7) {
      trex.goingHome = true;
      trex.goal = { x: 0, z: -84 };
      setCarry(null);
      sfx.roar();
      say("The T. rex went back into its paddock! Quick, build a new gate before it gets out again!");
      later(() => { trex.goal = null; trex.area = PLACES.trex; trex.goingHome = false; trex.escapedOut = false; completeMission("trex"); }, 4500);
    }
  } else if (d < 14 && !me.jeep) {
    trex.goal = { x: me.x, z: me.z };
    trex.run = true; trex.speed = 3.4;
    if (!trex.roared) { sfx.roar(); trex.roared = true; later(() => trex.roared = false, 4000); }
    if (d < 2.6) caught();
  } else { trex.goal = null; trex.run = false; }
}
function caught() {
  burst(me.x, 1, me.z, [0xd03a3a, 0x2a4a8a, 0xf6d04a], 14);
  sfx.smash();
  toast("Chomp! You fell to bits. Get a flare from the Ranger Station first!");
  me.x = -32; me.z = 27; me.y = 0;
  trex.goal = null; trex.run = false;
  trex.x = 8; trex.z = -4;
}

// ================= Herding Gallimimus =================
function whistle() {
  sfx.whistle();
  let n = 0;
  escaped.forEach(d => { if (!d.home && Math.hypot(d.x - me.x, d.z - me.z) < 14) { d.follow = true; n++; } });
  toast(n ? "♪ " + n + " Gallimimus are following you!" : "♪ Tweet! (No escaped dinosaurs nearby)");
}
function updateEscaped(dt) {
  escaped.forEach((d, i) => {
    if (d.home) return;
    if (d.follow) {
      const a = i * 2.1;
      d.goal = { x: me.x - Math.sin(me.yaw) * 2.5 + Math.cos(a) * 1.5, z: me.z - Math.cos(me.yaw) * 2.5 + Math.sin(a) * 1.5 };
      d.speed = 4.5;
      if (Math.hypot(d.x - SPOTS.galliGate.x, d.z - SPOTS.galliGate.z) < 7.5) {
        d.home = true; d.follow = false;
        d.goal = { x: -42 + Math.random() * 6, z: -12 + Math.random() * 4 };
        later(() => { d.goal = null; d.area = PLACES.galli; }, 4000);
        save.prog.herd = (save.prog.herd || 0) + 1;
        sfx.coin();
        updateHud();
        if (save.prog.herd >= 3) completeMission("herd");
      }
    }
    wanderDino(d, dt);
  });
}

// ================= Fireworks and the grand opening =================
function celebrate() {
  completeMission("reopen");
  for (let i = 0; i < 12; i++) later(firework, i * 450);
  for (let i = 0; i < 10; i++) {
    const v = makeFigure({ female: i % 2 === 1, hair: [0x582a12, 0x352100, 0xa95500, 0xf2cd37][i % 4] });
    dressFigure(v, { shirt: [0xd03a3a, 0x2a6ad0, 0xf0c020, 0x3aa032, 0xe040a0][i % 5], legs: [0x2a4a8a, 0x333333, 0x7a4e22][i % 3], hat: ["cap", null, "party", null][i % 4], print: "tee" });
    v.position.set((i % 2 ? 1 : -1) * (1 + Math.random()), 0, 76 + i * 2.5);
    scene.add(v);
    visitors.push({ f: v, x: v.position.x, z: v.position.z, t: Math.random() * 5, target: { x: (Math.random() - 0.5) * 8, z: 20 + Math.random() * 6 } });
  }
}
function firework(x, z) {
  sfx.firework();
  x = x == null ? (Math.random() - 0.5) * 30 : x; z = z == null ? 60 + Math.random() * 10 : z;
  const col = [0xff4040, 0xffd23a, 0x40a0ff, 0x60ff80, 0xff60e0][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(GEO.sph, new THREE.MeshBasicMaterial({ color: col }));
    m.scale.setScalar(0.18);
    m.position.set(x, 18 + Math.random() * 4, z);
    scene.add(m);
    const a = Math.random() * 6.28, b = Math.random() * 3.14;
    fireworks.push({ m, vx: Math.cos(a) * Math.sin(b) * 9, vy: Math.cos(b) * 9, vz: Math.sin(a) * Math.sin(b) * 9, life: 1.6 });
  }
}
function updateFireworks(dt) {
  fireworks.forEach(f => { f.life -= dt; f.vy -= 6 * dt; f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt; f.m.scale.setScalar(0.18 * Math.max(0, f.life / 1.6)); if (f.life <= 0) scene.remove(f.m); });
  fireworks = fireworks.filter(f => f.life > 0);
  visitors.forEach(v => {
    v.t += dt;
    const dx = v.target.x - v.x, dz = v.target.z - v.z, d = Math.hypot(dx, dz);
    if (d > 0.5) { v.x += dx / d * dt * 2.5; v.z += dz / d * dt * 2.5; v.f.rotation.y = Math.atan2(dx, dz); }
    else v.target = { x: (Math.random() - 0.5) * 40, z: (Math.random() - 0.5) * 60 + 10 };
    v.f.position.set(v.x, 0, v.z);
    animateFigure(v.f, { moving: d > 0.5, phase: v.t * 9 });
  });
}

// ================= Gift shop and Free Play =================
let shopTab = "hats";
function openShop(tab) {
  shopTab = tab || shopTab;
  const T = [["hats", "🎩 Hats"], ["dinos", "🦖 Dinosaurs"], ["pets", "🐾 Pets"], ["jeep", "🚙 Jeep"], ["decor", "🌴 Decorations"]];
  let h = "<h2>🎁 Gift Shop</h2><p>You have 🪙 <b>" + save.coins.toLocaleString() + "</b></p><div class=\"tabs\">";
  T.forEach(([id, name]) => { h += '<button data-tab="' + id + '"' + (id === shopTab ? ' class="on"' : "") + ">" + name + "</button>"; });
  h += '</div><div class="shop">';
  const btn = (data, label, cost, owned, note, off) => '<button ' + data + ((!owned && save.coins < cost) || off ? " disabled" : "") + ">" + label + "<small>" + (note || (owned ? "" : "🪙 " + cost.toLocaleString())) + "</small></button>";
  if (shopTab === "hats") {
    HATS.forEach(hat => { const owned = save.hats[hat.id]; h += btn('data-hat="' + hat.id + '"', hat.name, hat.cost, owned, owned ? (save.hat === hat.id ? "Wearing ✔" : "Wear it") : ""); });
    h += '<button data-hat="none">No hat<small>' + (save.hat ? "Take it off" : "✔") + "</small></button>";
  } else if (shopTab === "dinos") {
    Object.keys(SHOP_DINOS).forEach(k => {
      const noAviary = DINOS[k].fly && !(builds.aviary && builds.aviary.done);
      const n = (save.bought || []).filter(b => b === k).length;
      h += btn('data-buydino="' + k + '"', DINOS[k].name, SHOP_DINOS[k], false, noAviary ? "Build the Aviary first" : "🪙 " + SHOP_DINOS[k].toLocaleString() + (n ? " · you bought " + n : ""), noAviary);
    });
  } else if (shopTab === "pets") {
    Object.keys(SHOP_PETS).forEach(k => { const owned = save.pets[k] || save.petKind === k && save.done.hatch; h += btn('data-pet="' + k + '"', "Baby " + DINOS[k].name, SHOP_PETS[k], owned, owned ? (pet && pet.kind === k ? "Following you ✔" : "Choose") : ""); });
  } else if (shopTab === "jeep") {
    JEEP_COLORS.forEach(c => { const owned = save.jeeps[c.id]; h += btn('data-jeep="' + c.id + '"', c.name, c.cost, owned, owned ? (save.jeep === c.id ? "Painted ✔" : "Paint it") : ""); });
  } else if (shopTab === "decor") {
    DECOR.forEach(d => { h += btn('data-decor="' + d.id + '"', d.name, d.cost, false, "", !!save.placing); });
    h += '<button data-decor="undo"' + ((save.decor || []).length ? "" : " disabled") + ">↩ Take back the last one<small>get half your coins back</small></button>";
  }
  h += "</div>";
  if (shopTab === "dinos") h += '<p class="muted">New dinosaurs go to live in their own paddock.</p>';
  if (shopTab === "decor") h += '<p class="muted">Buy one, go anywhere in the park, then press Q to put it down. You can carry one at a time.</p>';
  h += '<button id="ov-ok">Close</button>';
  overlay(h);
  $("ov-ok").onclick = closeOverlay;
}
function openFreePlay() {
  let h = "<h2>🎉 Free Play</h2><p>You've finished the game! Have fun in your park.</p>";
  h += "<h3>Spawn a dinosaur next to you</h3><div class=\"shop\">";
  Object.keys(DINOS).forEach(k => { h += '<button data-spawn="' + k + '">' + DINOS[k].name + "</button>"; });
  h += "</div><h3>Wear an outfit</h3><div class=\"shop\">";
  RANKS.forEach((r, i) => { h += '<button data-outfit="' + i + '">' + r.icon + " " + r.name + "</button>"; });
  h += '<button data-outfit="gold"' + (Object.keys(save.gold).length >= 10 ? "" : " disabled") + ">🟨 Solid gold" + (Object.keys(save.gold).length >= 10 ? "" : "<small>find all 10 gold bricks</small>") + "</button></div>";
  h += '<h3>Fun</h3><div class="shop"><button data-fp="fireworks">🎆 Fireworks</button><button data-fp="storm">' + (save.storm ? "☀️ Stop the storm" : "⛈️ Start a storm") + '</button><button data-fp="open">' + (save.openParks ? "🔒 Put dinosaurs back in paddocks" : "🔓 Let dinosaurs roam everywhere") + '</button></div><h3>Bring a vehicle to you</h3><div class="shop">' + Object.keys(VEH).map(k => '<button data-fp="veh:' + k + '">' + { jeep: "🚙", bike: "🏍️", quad: "🛻", car: "🚗", truck: "🚚", heli: "🚁", ball: "🔮" }[k] + " " + VEH[k].name + "</button>").join("") + "</div>";
  h += "<p class=\"muted\">Walk up to any vehicle and press E to drive it!</p><button id=\"ov-ok\">Close</button>";
  overlay(h);
  $("ov-ok").onclick = closeOverlay;
}
$("overlay").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.hat) {
    const id = b.dataset.hat;
    if (id === "none") save.hat = null;
    else if (save.hats[id]) save.hat = id;
    else { const hat = HATS.find(h => h.id === id); if (save.coins < hat.cost) return; save.coins -= hat.cost; save.hats[id] = true; save.hat = id; sfx.coin(); }
    dressMe(); store(); updateHud(); openShop();
  }
  if (b.dataset.dna) { dnaKey(b.dataset.dna); return; }
  if (b.dataset.fp === "storm") { save.storm = !save.storm; store(); closeOverlay(); toast(save.storm ? "⛈️ Here comes the storm!" : "☀️ Sunshine again!"); }
  if (b.dataset.tab) openShop(b.dataset.tab);
  if (b.dataset.buydino) {
    const k = b.dataset.buydino;
    if (!buy(SHOP_DINOS[k])) return;
    save.bought = save.bought || []; save.bought.push(k);
    const d = spawnBought(k);
    burst(d.x, 1.5, d.z, [0xf2cd37, 0xffffff], 12);
    store(); updateHud(); closeOverlay();
    toast("🦖 A new " + DINOS[k].name + " moved into the " + homeName(k) + "!");
  }
  if (b.dataset.pet) {
    const k = b.dataset.pet;
    const owned = save.pets[k] || (save.petKind === k && save.done.hatch);
    if (!owned && !buy(SHOP_PETS[k])) return;
    save.pets[k] = true; save.petKind = k;
    givePet(k);
    store(); updateHud(); openShop();
  }
  if (b.dataset.jeep) {
    const c = JEEP_COLORS.find(j => j.id === b.dataset.jeep);
    if (!save.jeeps[c.id] && !buy(c.cost)) return;
    save.jeeps[c.id] = true; save.jeep = c.id;
    paintJeep(); store(); updateHud(); openShop();
  }
  if (b.dataset.decor === "undo") {
    const last = save.decor.pop();
    scene.remove(last.g); last.cols.forEach(c => c.off = true);
    save.coins += Math.floor(DECOR.find(d => d.id === last.k).cost / 2);
    store(); updateHud(); openShop();
  } else if (b.dataset.decor) {
    const d = DECOR.find(d => d.id === b.dataset.decor);
    if (!buy(d.cost)) return;
    save.placing = d.id;
    store(); updateHud(); closeOverlay();
    say("You bought a <b>" + decorName(d.id) + "</b>! Go wherever you like, then press <b>Q</b> to put it down.");
  }
  if (b.dataset.spawn) {
    const k = b.dataset.spawn;
    const d = dinoActor(k, me.x + Math.sin(me.yaw) * 5, me.z + Math.cos(me.yaw) * 5, save.openParks ? { x: 0, z: 0, r: 70 } : { x: me.x, z: me.z, r: 12 });
    dinos.push(d);
    burst(d.x, 1, d.z, [0xffd23a, 0xffffff], 10); sfx.pop();
    closeOverlay();
  }
  if (b.dataset.outfit) { save.outfit = b.dataset.outfit === "gold" ? "gold" : +b.dataset.outfit; dressMe(); store(); sfx.pop(); }
  if (b.dataset.fp === "fireworks") { closeOverlay(); for (let i = 0; i < 8; i++) later(() => firework(me.x + (Math.random() - 0.5) * 30, me.z + (Math.random() - 0.5) * 30), i * 350); }
  if (b.dataset.fp === "open") {
    save.openParks = !save.openParks; store();
    dinos.forEach(d => { if (d === trex && !save.openParks) d.area = PLACES.trex; else if (save.openParks) { if (!d.baby) d.area = { x: 0, z: 0, r: 70 }; } });
    if (!save.openParks) location.reload();
    closeOverlay();
    toast(save.openParks ? "The dinosaurs are free to roam the whole park!" : "");
  }
  if (b.dataset.fp && b.dataset.fp.startsWith("veh:")) {
    const v = vehicles.find(v => v.kind === b.dataset.fp.slice(4));
    if (me.veh !== v) { v.x = me.x + Math.cos(me.yaw) * (VEH[v.kind].r + 2); v.z = me.z - Math.sin(me.yaw) * (VEH[v.kind].r + 2); v.yaw = me.yaw; const p = { x: v.x, z: v.z }; pushOut(p, VEH[v.kind].r); v.x = p.x; v.z = p.z; }
    closeOverlay();
  }
});

// ================= HUD =================
function updateHud() {
  const R = RANKS[save.rank];
  const ms = rankMissions();
  const done = ms.filter(m => save.done[m.id]).length;
  $("rank").innerHTML = '<span class="ricon">' + R.icon + '</span><div><small>Rank ' + (save.rank + 1) + " of " + RANKS.length + "</small><b>" + R.name + "</b>" +
    (ms.length ? '<div class="xp"><div style="width:' + (100 * done / ms.length) + '%"></div></div>' : "") + "</div>";
  $("money").innerHTML = "🪙 " + save.coins.toLocaleString() + ' <span class="gold">🟨 ' + Object.keys(save.gold).length + "/10</span>";
  let h = "";
  if (!ms.length) h = '<div class="m done"><b>🏆 All missions done!</b><small>Press P for Free Play</small></div>';
  ms.forEach(m => {
    const locked = m.after && !save.done[m.after];
    const p = m.need ? " (" + Math.min(m.need, save.prog[m.id] || 0) + "/" + m.need + ")" : "";
    h += '<div class="m' + (save.done[m.id] ? " done" : locked ? " locked" : "") + '"><b>' + (save.done[m.id] ? "✅ " : locked ? "🔒 " : "▶ ") + m.title + p + "</b>" + (save.done[m.id] || locked ? "" : "<small>" + m.desc + "</small>") + "</div>";
  });
  $("missions").innerHTML = h;
  $("fp-btn").hidden = !save.freeplay;
}

function say(text) { const c = $("say"); c.innerHTML = text; c.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => c.hidden = true, 6000); }
function toast(text) { if (!text) return; const t = $("toast"); t.textContent = text; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2600); }
function overlay(html, noClose) { $("overlay").innerHTML = '<div class="card">' + html + "</div>"; $("overlay").hidden = false; paused = true; }
function closeOverlay() { $("overlay").hidden = true; paused = !!training; }

// Where's the next thing to do? (the yellow arrow points there)
function objective() {
  const ms = rankMissions().filter(m => missionActive(m.id));
  let best = null, bd = 1e9;
  const consider = (x, z) => { const d = Math.hypot(x - me.x, z - me.z); if (d < bd) { bd = d; best = { x, z }; } };
  ms.forEach(m => {
    if (m.build && builds[m.build] && !builds[m.build].done) consider(builds[m.build].x, builds[m.build].z);
    if (m.id === "smash") breakables.filter(b => b.alive).forEach(b => consider(b.x, b.z));
    if (m.id === "hay") me.carry === "hay" ? consider(SPOTS.feeder.x, SPOTS.feeder.z) : consider(SPOTS.hay.x, SPOTS.hay.z);
    if (m.id === "eggs") items.filter(i => i.kind === "egg").forEach(i => consider(i.x, i.z));
    if (m.id === "herd") { const f = escaped.filter(d => !d.home); f.some(d => d.follow) ? consider(SPOTS.galliGate.x, SPOTS.galliGate.z) : f.forEach(d => consider(d.x, d.z)); }
    if (m.id === "patrol") me.jeep && checkpoints.length ? consider(checkpoints[0][0], checkpoints[0][1]) : consider(jeepState.x, jeepState.z);
    if (m.id === "train") consider(-26.5, -50);
    if (m.id === "stego") { const left = items.filter(i => i.kind === "berry"); left.length ? left.forEach(i => consider(i.x, i.z)) : consider(SPOTS.stegoSick.x, SPOTS.stegoSick.z); }
    if (m.id === "hatch") consider(SPOTS.incubator.x, SPOTS.incubator.z);
    if (m.id === "power") { if (builds.generator.done) switches.filter(s => !s.on).forEach(s => consider(s.x, s.z)); }
    if (m.id === "amber") items.filter(i => i.kind === "amber" && !(save.prog.amberFound || {})[i.id]).forEach(i => consider(i.x, i.z));
    if (m.id === "dna") (save.amber || 0) > 0 ? consider(DNA_SPOT.x, DNA_SPOT.z) : items.filter(i => i.kind === "amber").forEach(i => consider(i.x, i.z));
    if (m.id === "skyrescue") { const h = vehicles.find(v => v.kind === "heli"); if (me.veh !== h) consider(h.x, h.z); else if (stranded.length) stranded.forEach(s => consider(s.x, s.z)); else consider(HELIPAD[0], HELIPAD[1]); }
    if (m.id === "monorail" && !me.train) STATIONS.forEach(s => consider(s.kx, s.kz));
    if (m.id === "feedshow") consider(ARENA_SPOT.x, ARENA_SPOT.z);
    if (m.id === "petting") dinos.filter(d => d.baby && !(save.prog.petted || {})[d.id]).forEach(d => consider(d.x, d.z));
    if (m.id === "bugs") bugs.forEach(b => consider(b.x, b.z));
    if (m.id === "photos") { const got = save.prog.photoKinds || {}; dinos.filter(d => !got[d.kind]).forEach(d => consider(d.x, d.z)); }
    if (m.id === "gold2") items.filter(i => i.kind === "gold").forEach(i => consider(i.x, i.z));
    if (m.id === "posts") POST_SPOTS.forEach((p, i) => { if (!(save.prog.postDone || {})[i]) consider(p[2], p[3]); });
    if (m.id === "ptero") pteros.filter(d => !d.inAviary).forEach(d => consider(d.x, d.z));
    if (DELIVER[m.id] && crate) { const D = DELIVER[m.id], tv = truckV(); if (!me.veh || me.veh.kind !== "truck") consider(tv.x, tv.z); else if (!crate.loaded) consider(CRATE_SPOT[0], CRATE_SPOT[1]); else consider(D.drop[0], D.drop[1]); }
    if (m.id === "bikerace" && race) { const b = vehicles.find(v => v.kind === "bike"); me.veh === b ? consider(RACE[race.i][0], RACE[race.i][1]) : consider(b.x, b.z); }
    if (m.id === "tour") me.veh === jeepState && tourLeft && tourLeft.length ? consider(tourLeft[0][0], tourLeft[0][1]) : consider(jeepState.x, jeepState.z);
    if (m.id === "trex") me.carry === "flare" ? consider(SPOTS.trexGateSpot.x, SPOTS.trexGateSpot.z) : consider(SPOTS.flare.x, SPOTS.flare.z);
  });
  return best;
}

// ================= Input =================
document.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (e.repeat) return;
  if (training && ARROWS[e.code]) { trainKey(e.code); e.preventDefault(); return; }
  if (mode !== "play") return;
  if (dna) { if (e.code === "Escape") { dna = null; closeOverlay(); } else if (/^Key[ATCG]$/.test(e.code)) dnaKey(e.code[3]); return; }
  if (e.code === "Escape" && !$("overlay").hidden && !training) closeOverlay();
  if (paused) return;
  if (e.code === "KeyE" && nearAct && nearAct.fn) nearAct.fn();
  if (e.code === "KeyF") whistle();
  if (e.code === "KeyC") takePhoto();
  if (e.code === "KeyQ") placeDecor();
  if (e.code === "Space" && me.y <= 0.001 && !me.jeep) { me.vy = 7; e.preventDefault(); }
  if (e.code === "KeyP" && save.freeplay) openFreePlay();
});
document.addEventListener("keyup", e => { keys[e.code] = false; });
let drag = null;
view.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; view.setPointerCapture(e.pointerId); });
view.addEventListener("pointermove", e => {
  if (!drag) return;
  camYaw -= (e.clientX - drag.x) * 0.006;
  camPitch = Math.max(0.12, Math.min(1.2, camPitch + (e.clientY - drag.y) * 0.004));
  drag = { x: e.clientX, y: e.clientY };
});
view.addEventListener("pointerup", () => drag = null);
view.addEventListener("wheel", e => { camDist = Math.max(5, Math.min(18, camDist + e.deltaY * 0.01)); e.preventDefault(); }, { passive: false });
$("fp-btn").onclick = () => { if (save && save.freeplay) openFreePlay(); };

// ================= Each frame =================
let last = performance.now();
let t = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt);
  requestAnimationFrame(frame);
}

function tick(dt) {
  if (mode !== "play") { renderer.render(scene, camera); return; }
  t += dt;
  if (wait) { wait.t -= dt; if (wait.t <= 0) { const f = wait.fn; wait = null; f(); } }
  timers.forEach(x => x.t -= dt);
  const due = timers.filter(x => x.t <= 0);
  timers = timers.filter(x => x.t > 0);
  due.forEach(x => x.fn());

  // Moving about
  let moving = false;
  const run = keys.ShiftLeft || keys.ShiftRight;
  if (!paused && !me.jeep) {
    let mx = 0, mz = 0;
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    if (keys.KeyW || keys.ArrowUp) { mx += fx; mz += fz; }
    if (keys.KeyS || keys.ArrowDown) { mx -= fx; mz -= fz; }
    if (keys.KeyD || keys.ArrowRight) { mx += rx; mz += rz; }
    if (keys.KeyA || keys.ArrowLeft) { mx -= rx; mz -= rz; }
    if (mx || mz) {
      const l = Math.hypot(mx, mz);
      const sp = me.ride ? DINOS[me.ride.kind].speed * 1.4 : run ? 8 : 4.8;
      me.x += mx / l * sp * dt; me.z += mz / l * sp * dt;
      const want = Math.atan2(mx, mz);
      let d = want - me.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      me.yaw += d * Math.min(1, dt * 12);
      moving = true;
      me.phase += dt * (run ? 14 : 10);
    }
    pushOut(me, me.ride ? 1 : 0.4);
  }
  // Jumping
  if (me.vy || me.y > 0) {
    me.vy -= 22 * dt; me.y += me.vy * dt;
    if (me.y <= (training ? 3.2 : 0)) { me.y = training ? 3.2 : 0; me.vy = 0; }
  }
  updateJeep(dt);
  if (me.ride) {
    const d = me.ride;
    d.x = me.x; d.z = me.z; d.yaw = me.yaw;
    d.m.position.set(d.x, 0, d.z); d.m.rotation.y = d.yaw;
    animateDino(d.m, moving, t * 1.6, 8);
  }

  // Holding E at a build pile
  nearAct = paused ? null : findAction();
  const building = nearAct && nearAct.build && keys.KeyE;
  if (building) {
    const b = nearAct.build;
    if (Math.random() < 0.35) sfx.build();
    if (stepBuild(b, dt * 0.45)) { finishBuild(b, false); sfx.done(); const m = MISSIONS.find(m => m.build === b.id); if (m) completeMission(m.id); if (b.id.startsWith("post")) postFixed(b.id.slice(4)); if (b.id === "generator") { toast("Generator built! Now flip the 3 switches."); setupRank(); } }
    $("buildbar").hidden = false;
    $("buildbar").firstChild.style.width = (100 * b.progress) + "%";
  } else $("buildbar").hidden = true;
  $("prompt").hidden = !nearAct;
  if (nearAct) $("prompt").textContent = nearAct.text;

  // Picking things up just by walking over them
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.g.rotation.y += dt * 2;
    it.g.position.y = Math.sin(t * 3 + i) * 0.1 + 0.1;
    if (Math.hypot(it.x - me.x, it.z - me.z) < 1.4 && !me.jeep) {
      scene.remove(it.g); items.splice(i, 1);
      sfx.coin(); playTone(0.05, 0.2, 900, 1500, 0.1);
      if (it.kind === "egg") { save.prog.eggFound = save.prog.eggFound || {}; save.prog.eggFound[it.id] = true; save.prog.eggs = Object.keys(save.prog.eggFound).length; toast("🥚 Found an egg! (" + save.prog.eggs + "/3)"); if (save.prog.eggs >= 3) completeMission("eggs"); }
      if (it.kind === "berry") { save.prog.berryFound = save.prog.berryFound || {}; save.prog.berryFound[it.id] = true; save.prog.stego = Object.keys(save.prog.berryFound).length; toast("🫐 Healing berries! (" + save.prog.stego + "/3)"); }
      if (it.kind === "amber") {
        save.amber = (save.amber || 0) + 1;
        amberWait[it.id] = t + 90;
        if (missionActive("amber")) { save.prog.amberFound = save.prog.amberFound || {}; save.prog.amberFound[it.id] = true; save.prog.amber = Object.keys(save.prog.amberFound).length; }
        toast("🦟 Amber! There's a mosquito inside. (You have " + save.amber + ")");
        if (save.prog.amber >= 3) completeMission("amber");
      }
      if (it.kind === "gold") { save.gold[it.id] = true; addCoins(500, me.x, me.z); toast("🟨 GOLD BRICK! (" + Object.keys(save.gold).length + "/10)"); if (missionActive("gold2")) { save.prog.gold2 = Object.keys(save.gold).length; if (save.prog.gold2 >= 2) completeMission("gold2"); } }
      store(); updateHud();
    }
  }

  // Dinosaurs
  dinos.forEach(d => {
    if (d === me.ride) return;
    if (d.jumpT > 0) { d.jumpT -= dt; d.m.position.y = Math.sin((0.6 - d.jumpT) / 0.6 * Math.PI) * 1.5; d.m.rotation.y += dt * 10; return; }
    wanderDino(d, dt);
  });
  if (sickStego && sickStego.sick) { sickStego.m.position.set(sickStego.x, 0, sickStego.z); animateDino(sickStego.m, false, t * 0.3); }
  updateEscaped(dt);
  updateTrex(dt);
  updatePteros(dt);
  if (pet) {
    const dx = me.x - pet.x, dz = me.z - pet.z;
    pet.goal = Math.hypot(dx, dz) > 2.2 ? { x: me.x - Math.sin(me.yaw) * 1.6 + 0.8, z: me.z - Math.cos(me.yaw) * 1.6 } : null;
    pet.speed = run ? 8 : 5;
    wanderDino(pet, dt);
  }
  if (training) updateTraining(dt);

  // You
  me.smashT = Math.max(0, me.smashT - dt);
  me.cheerT = Math.max(0, me.cheerT - dt);
  if (me.carryMesh && me.carryMesh.userData.flame) me.carryMesh.userData.flame.scale.setScalar(0.15 + Math.random() * 0.08);
  me.photoT = Math.max(0, (me.photoT || 0) - dt);
  if (me.veh) {
    const v = me.veh, [sx, sy, sz] = VEH[v.kind].seat, c = Math.cos(v.yaw), s = Math.sin(v.yaw);
    me.fig.position.set(v.x + sx * c + sz * s, sy + (v.alt || 0), v.z - sx * s + sz * c);
    me.fig.rotation.set(0, v.yaw, v.kind === "bike" ? -(v.lean || 0) : 0);
  } else {
    me.fig.position.set(me.x, me.y, me.z);
    me.fig.rotation.set(0, me.yaw, 0);
  }
  animateFigure(me.fig, { moving: moving && !me.ride, phase: me.phase, run, carry: me.carry === "hay", smash: me.smashT > 0 ? me.smashT / 0.3 : 0, build: building, t, cheer: me.cheerT > 0, sit: !!me.veh, photo: me.photoT > 0 });

  updateDebris(dt);
  updateWorldFx(dt);
  updateAttractions(dt);
  // No need to draw dinosaurs that are tiny specks in the distance
  dinos.forEach(d => { d.m.visible = Math.hypot(d.x - me.x, d.z - me.z) < 115 + myAlt() * 3; });
  updateStorm(dt);
  updateStomps(dt);
  stranded.forEach((s, i) => { s.f.rotation.y = Math.atan2(me.x - s.x, me.z - s.z); animateFigure(s.f, { cheer: Math.sin(t * 5 + i) > 0 }); });
  updateCoins(dt);
  updateBuildAnims(dt);
  updateFireworks(dt);

  // The yellow arrow over the next thing to do
  const ob = objective();
  beacon.visible = !!ob;
  if (ob) { beacon.position.set(ob.x, 3.2 + Math.sin(t * 4) * 0.3, ob.z); beacon.rotation.y += dt * 3; }
  const pointer = $("pointer");
  if (ob) {
    const ang = Math.atan2(ob.x - me.x, ob.z - me.z) - (camYaw + Math.PI);
    pointer.style.transform = "rotate(" + (-ang) + "rad)";
    pointer.hidden = Math.hypot(ob.x - me.x, ob.z - me.z) < 6;
  } else pointer.hidden = true;

  // Camera
  const cx = me.x, cz = me.z, cy = me.y + (me.jeep ? 1.5 : 1.4) + myAlt();
  if (me.veh && !drag) camYaw += (((me.veh.yaw + Math.PI) - camYaw + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 2);
  const dist = camDist + (me.veh ? VEH[me.veh.kind].cam : me.train ? 7 : 0);
  camera.position.set(cx + Math.sin(camYaw) * Math.cos(camPitch) * dist, cy + Math.sin(camPitch) * dist, cz + Math.cos(camYaw) * Math.cos(camPitch) * dist);
  if (shake > 0) { camera.position.x += Math.sin(t * 50) * shake; camera.position.y += Math.cos(t * 43) * shake; }
  camera.lookAt(cx, cy, cz);
  sun.position.set(me.x - 30, 60, me.z + 25);
  sun.target.position.set(me.x, 0, me.z);

  renderer.render(scene, camera);
  if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) { $("money").innerHTML = "🪙 " + save.coins.toLocaleString() + ' <span class="gold">🟨 ' + Object.keys(save.gold).length + "/10</span>"; }
  if (Math.floor(t / 10) !== Math.floor((t - dt) / 10)) { store(); spawnAmber(); }
}

// ================= Title =================
const saved = loadSave();
if (saved) { $("continue").hidden = false; $("continue").textContent = "▶ Continue (" + RANKS[saved.rank].name + ")"; }
$("continue").onclick = () => { getAudio(); start(saved); };
$("new").onclick = () => { getAudio(); start(freshSave()); };
camera.position.set(0, 30, 80); camera.lookAt(0, 0, 20);
resize();
requestAnimationFrame(frame);

window.BP = { findAction, get nearAct() { return nearAct; }, get save() { return save; }, me, keys, tick, start, freshSave, completeMission, builds, dinos: () => dinos, items, get trex() { return trex; }, jeepState, setCarry, rankUp, get escaped() { return escaped; }, get pteros() { return pteros; }, get tourLeft() { return tourLeft; }, takePhoto, openShop, setupRank, postFixed, makeDecor, get pet() { return pet; }, get camYaw() { return camYaw; }, set camYaw(v) { camYaw = v; }, get vehicles() { return vehicles; }, enterVeh, exitVeh, get crate() { return crate; }, get race() { return race; } };
