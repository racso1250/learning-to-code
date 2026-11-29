// Treetop Island: the rule book.
// No drawing in here. This file says where everything on the island is, which dinosaurs live there,
// what you can pick up and make, and all the choices in the treehouse designer.

// ----- Places (x is east, z is south, in metres. Your tree is in the middle.) -----
const HOME = { x: 0, z: 0 };
const DECK = 8;                               // how high the treehouse floor is above the ground
const LAKE = { x: 140, z: 20, r: 34, name: "Mirror Lake" };
const MARSH = { x: 15, z: 135, r: 42, name: "Spitter Marsh" };
const MEADOW = { x: -135, z: 15, r: 62, name: "Sunny Meadow" };
const WOODS = { x: 105, z: -125, r: 55, name: "Raptor Woods" };
const RIDGE = { x: -45, z: -170, r: 70, name: "Rex Ridge" };
const NESTS = [{ x: 96, z: -118 }, { x: 128, z: -140 }, { x: 108, z: -160 }];
// Other dinosaurs' nests. Each has one egg, which you can take home and hatch into a pet.
const PET_NESTS = [
  { kind: "compy", egg: "compyEgg", x: 30, z: 72 },
  { kind: "galli", egg: "galliEgg", x: -120, z: 42 },
  { kind: "para", egg: "paraEgg", x: -108, z: -8 },
  { kind: "tri", egg: "triEgg", x: -168, z: -42 },
  { kind: "rex", egg: "rexEgg", x: -55, z: -158 },
  { kind: "ptero", egg: "pteroEgg", x: -27, z: -176 },
  { kind: "brach", egg: "brachEgg", x: 140, z: 82 },
  { kind: "steg", egg: "stegEgg", x: -62, z: 108 },
  { kind: "dilo", egg: "diloEgg", x: 45, z: 112 },
];

// ----- Old buildings, left to fall down long ago -----
// Each wall is a box { x0, z0, x1, z1, h } measured from the middle of the ruin. You can't walk
// through walls (or through "blocks", like the old truck), but you can walk in through the doorways.
// "crates" are old boxes to search, and "whistle" is where the training whistle lies.
function ruinRoom(walls, cx, cz, wide, deep, door, high) {
  const x0 = cx - wide / 2, x1 = cx + wide / 2, z0 = cz - deep / 2, z1 = cz + deep / 2, t = 0.2;
  const side = function (ax, az, bx, bz, hasDoor) {
    // A wall from (ax, az) to (bx, bz). A doorway leaves a gap 1.8 metres wide in the middle.
    const along = ax === bx ? "z" : "x";
    const lo = along === "x" ? Math.min(ax, bx) : Math.min(az, bz);
    const hi = along === "x" ? Math.max(ax, bx) : Math.max(az, bz);
    const mid = (lo + hi) / 2;
    const parts = hasDoor ? [[lo, mid - 0.9], [mid + 0.9, hi]] : [[lo, hi]];
    for (const part of parts) {
      if (along === "x") walls.push({ x0: part[0] - t, z0: az - t, x1: part[1] + t, z1: az + t, h: high });
      else walls.push({ x0: ax - t, z0: part[0] - t, x1: ax + t, z1: part[1] + t, h: high });
    }
  };
  side(x0, z0, x1, z0, door === "n");
  side(x0, z1, x1, z1, door === "s");
  side(x0, z0, x0, z1, door === "w");
  side(x1, z0, x1, z1, door === "e");
}
const RUINS = [
  { id: "ranger", name: "Old Ranger Station", x: -100, z: 105, r: 16, walls: [], blocks: [{ x0: -8.1, z0: 4.6, x1: -5.9, z1: 9.2, h: 1.6 }],
    crates: [[-3.5, -1.8], [3.8, 1.6], [9, -5.6]], whistle: [0.5, -2.6] },
  { id: "tower", name: "Fallen Watchtower", x: 65, z: 50, r: 13, walls: [], blocks: [{ x0: 3.6, z0: 2.2, x1: 7.4, z1: 5.8, h: 2.8 }, { x0: 2.3, z0: -3.7, x1: 2.9, z1: -3.1, h: 6 }, { x0: 5.1, z0: -3.7, x1: 5.7, z1: -3.1, h: 6 }, { x0: 2.3, z0: -0.9, x1: 2.9, z1: -0.3, h: 2 }, { x0: 5.1, z0: -0.9, x1: 5.7, z1: -0.3, h: 2.5 }],
    crates: [[-4.6, 0.8], [1.6, 3.6]] },
  { id: "boat", name: "Old Boathouse", x: 96, z: 167, r: 13, walls: [], blocks: [{ x0: -1.6, z0: 5.2, x1: 1.6, z1: 10.2, h: 1.2 }],
    crates: [[-2.8, -1], [2.6, 1.4]] },
];
ruinRoom(RUINS[0].walls, 0, 0, 11, 7, "s", 2.6);
ruinRoom(RUINS[0].walls, 9, -5.25, 4.5, 4, "w", 2.2);
ruinRoom(RUINS[1].walls, -4, 0, 5, 4.5, "e", 2.2);
ruinRoom(RUINS[2].walls, 0, 0, 9, 6, "n", 2.4);
// Every wall and block on the island, in world positions (so the game can quickly check if a spot is free)
const BLOCKS = [];
for (const ruin of RUINS) {
  for (const b of ruin.walls.concat(ruin.blocks)) BLOCKS.push({ x0: ruin.x + b.x0, z0: ruin.z + b.z0, x1: ruin.x + b.x1, z1: ruin.z + b.z1 });
}
// Is there a wall here? ("pad" is how fat the thing walking is)
function blockedAt(x, z, pad) {
  for (const b of BLOCKS) {
    if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) return true;
  }
  return false;
}

// ----- The parts of your treehouse that reach out from the tree -----
const LOOK_UP = 32;            // how far the lookout is above the treehouse floor (right at the top of the tree, above the leaves)
const LOOK_R = 3.2;            // how far the lookout's floor reaches from the middle of the trunk
const ANNEX = { a: -2.0, far: 13, r: 3.4 };      // the hatchery deck in the next tree: which way, how far, how big
ANNEX.x = Math.cos(ANNEX.a) * ANNEX.far;
ANNEX.z = Math.sin(ANNEX.a) * ANNEX.far;
// Rooms in the trees round yours, each joined to your treehouse by its own rope bridge.
// "a" is which way the bridge goes. Each room is a little round hut on a deck.
const ROOMS_UP = [
  { id: "kitchen", name: "Kitchen", a: 2.0, wall: 0xf0c878, needs: { wood: 8, vine: 3, stone: 4 }, what: "A room with an oven, in the next tree. Bake berry pies there: 4 berries make a hot meal" },
  { id: "store", name: "Storeroom", a: -1.2, wall: 0xb88a5a, needs: { wood: 8, vine: 3, rope: 1 }, what: "A room with a big chest. Things you keep in the chest are safe, even if you faint" },
  { id: "den", name: "Pet den", a: -0.45, wall: 0x8ac8e8, needs: { wood: 8, vine: 3, berry: 6 }, what: "Cosy beds for your pets. Baby pets grow a little every night, and the den board shows all your pets" },
  { id: "trophy", name: "Trophy room", a: -2.75, wall: 0xc8a8e8, needs: { wood: 8, vine: 3, scrap: 2 }, what: "A golden cup for every job you finish, and a board that shows everything you have done" },
];
const ROOM_FAR = 13, ROOM_R = 3.4, ROOM_HUT = 2.5;
for (const room of ROOMS_UP) {
  room.x = Math.cos(room.a) * ROOM_FAR;
  room.z = Math.sin(room.a) * ROOM_FAR;
}
// A spot inside a room: "turn" is measured from the doorway (0) round to the back wall (half a turn)
function roomSpot(room, turn, far) {
  const a = room.a + Math.PI + turn;
  return { x: room.x + Math.cos(a) * far, z: room.z + Math.sin(a) * far };
}
const YARD = { x: 4, z: 13, r: 5.2 };
// The dino barn, on the ground: lock your dinosaurs in at night and they sleep in there.
// Its big doors are on the west side, facing your tree.
const BARN = { x: 14, z: 8.5, w: 7, d: 6 };
BARN.door = { x: BARN.x - BARN.w / 2 - 1.3, z: BARN.z };            // the raptor training yard, on the ground
YARD.gate = Math.atan2(-YARD.z, -YARD.x);        // its gate faces your tree

function seeded(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smooth(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

// How far apart two things are (each has an x and a z)
function gap(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

// A round bump (or dip): 1 in the middle of a place, fading to 0 around its edge
function bump(x, z, place, wide) {
  const far = Math.hypot(x - place.x, z - place.z) / wide;
  return Math.exp(-far * far);
}

// How high the ground is at any spot. The sea is at height 0, so anything below 0 is under water.
function groundAt(x, z) {
  const far = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  const edge = 245 + 22 * Math.sin(angle * 3 + 0.5) + 12 * Math.sin(angle * 7 + 2);   // a wobbly coastline
  let high = 3.5 + 2.2 * Math.sin(x * 0.023 + 1) * Math.cos(z * 0.019) + 1.2 * Math.sin(x * 0.051 + z * 0.043);
  high += 24 * bump(x, z, RIDGE, RIDGE.r);
  high -= 9.5 * bump(x, z, LAKE, LAKE.r);
  high -= 4.4 * bump(x, z, MARSH, MARSH.r);
  high += (3.5 - high) * smooth((36 - gap({ x: x, z: z }, HOME)) / 14);  // flat ground round your tree
  return -7 + (high + 7) * smooth((edge - far) / 50);
}

// The name of the place you are standing in
function placeAt(x, z) {
  const here = { x: x, z: z };
  if (gap(here, HOME) < 24) return "Home Glade";
  for (const ruin of RUINS) {
    if (gap(here, ruin) < ruin.r) return ruin.name;
  }
  for (const place of [LAKE, MARSH, MEADOW, WOODS, RIDGE]) {
    if (gap(here, place) < place.r) return place.name;
  }
  return groundAt(x, z) < 1.2 ? "The shore" : "The deep forest";
}

// ----- Dinosaurs -----
// Each row: id, name, body plan, length in metres, three colours (body, belly, trim), and its special features.
// (The body plans are explained in scene.js, where the dinosaurs are built.)
const ROWS = [
  ["compy", "Compsognathus", "R", 1.1, 0x6a9a4a, 0xd8e8b0, 0x3a5a2a, ""],
  ["galli", "Gallimimus", "O", 5.5, 0xd8b070, 0xf0e0b0, 0x7a5a3a, ""],
  ["para", "Parasaurolophus", "H", 9, 0xd98a3a, 0xf0d8a0, 0xc8402a, "tube"],
  ["tri", "Triceratops", "C", 8, 0x8a9a6a, 0xd8d0a8, 0xf4ecd8, "frill horns3"],
  ["steg", "Stegosaurus", "G", 8.5, 0x5a9a4a, 0xc8d8a0, 0xe8823a, "plates thagomizer"],
  ["brach", "Brachiosaurus", "S", 22, 0x7a8aa0, 0xb8c4d0, 0x6a7a90, "tall bump"],
  ["dilo", "Dilophosaurus", "T", 5.5, 0x6a9a3a, 0xc8d88a, 0xffd23a, "crest2"],
  ["raptor", "Velociraptor", "R", 3.4, 0x8a5a3a, 0xe0c8a0, 0x2a2a2a, "feathers"],
  ["rex", "Tyrannosaurus rex", "T", 12.5, 0x6a4a3a, 0xd8b890, 0x3a2a1a, ""],
  ["pet", "your raptor", "R", 3, 0x3a9ad8, 0xd8ecf8, 0xffd23a, "feathers"],
  // (Your second, third and fourth raptors each have their own colours)
  ["pet1", "your raptor", "R", 3, 0x4aa84a, 0xe0f0c0, 0xff8a2a, "feathers"],
  ["pet2", "your raptor", "R", 3, 0x8a5ac8, 0xe8dcf8, 0xffd23a, "feathers"],
  ["pet3", "your raptor", "R", 3, 0xd84a3a, 0xf8e0c8, 0x2a2a2a, "feathers"],
  // Your other kinds of pet: brighter than wild ones, and the big ones are a smaller sort
  ["petcompy", "your Compsognathus", "R", 1.3, 0xffd23a, 0xfff4c0, 0x4aa84a, ""],
  ["petgalli", "your Gallimimus", "O", 4.2, 0x4ac8d8, 0xe8f8f8, 0x2a6a8a, ""],
  ["petpara", "your Parasaurolophus", "H", 5, 0xff8ac8, 0xfff0f8, 0x8a3a9a, "tube"],
  ["pettri", "your Triceratops", "C", 4.6, 0x6a8ad8, 0xe0e8f8, 0xf4ecd8, "frill horns3"],
  ["petrex", "your T. rex", "T", 5.5, 0xd8783a, 0xf8dcb0, 0x5a3a1a, ""],
  ["petptero", "your Pteranodon", "F", 3, 0x5aa8d8, 0xe0f0f8, 0xffd23a, ""],
  ["petbrach", "your Brachiosaurus", "S", 10, 0x9ad87a, 0xe0f0c8, 0x5a8a4a, "tall bump"],
  ["petsteg", "your Stegosaurus", "G", 4.8, 0xd8a83a, 0xf8e8b8, 0xd8442e, "plates thagomizer"],
  ["petdilo", "your Dilophosaurus", "T", 3.2, 0x4ac8a8, 0xd8f0e0, 0xff5a8a, "crest2"],
  // More hunters
  ["allo", "Allosaurus", "T", 9.5, 0xa8784a, 0xe8d0a8, 0xc8402a, "browhorns ridge"],
  ["carno", "Carnotaurus", "T", 8, 0xb8402e, 0xe8c8a0, 0x3a1a1a, "devilhorns"],
  ["bary", "Baryonyx", "T", 9, 0x6a8a6a, 0xd8e0c0, 0x3a4a3a, "snout hook"],
  // Pterosaurs fly, so they are built by a builder of their own (makeFlyer in scene.js)
  ["ptero", "Pteranodon", "F", 3, 0x8a7a6a, 0xd8ccb8, 0xd8442e, ""],
];
const SPECIES = {};
for (const row of ROWS) {
  SPECIES[row[0]] = { name: row[1], plan: row[2], size: row[3], a: row[4], b: row[5], c: row[6], feats: row[7].split(" ").filter(Boolean), diet: ["compy", "dilo", "raptor", "rex", "ptero", "pet", "pet1", "pet2", "pet3", "petcompy", "petrex", "petptero", "petdilo", "allo", "carno", "bary"].includes(row[0]) ? "meat" : "plants" };
}

// Where each kind lives, how many there are, how fast it walks and runs, and how it behaves:
//   shy = runs away from you, calm = ignores you, grumpy = hits you if you get too close,
//   thief = steals your food, spitter = spits from far away, hunter = chases and bites.
const HERDS = [
  { kind: "compy", count: 5, at: { x: 40, z: 60, r: 45 }, walk: 1.6, run: 6.5, act: "thief" },
  { kind: "compy", count: 5, at: { x: -60, z: -70, r: 50 }, walk: 1.6, run: 6.5, act: "thief" },
  { kind: "compy", count: 4, at: { x: 70, z: -40, r: 45 }, walk: 1.6, run: 6.5, act: "thief" },
  { kind: "galli", count: 6, at: MEADOW, walk: 2.4, run: 11, act: "shy" },
  { kind: "para", count: 4, at: MEADOW, walk: 1.8, run: 5, act: "shy" },
  { kind: "tri", count: 3, at: { x: -150, z: -20, r: 45 }, walk: 1.4, run: 7, act: "grumpy" },
  { kind: "steg", count: 2, at: { x: -70, z: 95, r: 45 }, walk: 1.2, run: 3, act: "grumpy" },
  { kind: "brach", count: 2, at: { x: 150, z: 70, r: 50 }, walk: 1.5, run: 1.5, act: "calm" },
  { kind: "dilo", count: 3, at: MARSH, walk: 1.8, run: 6, act: "spitter" },
  { kind: "raptor", count: 3, at: WOODS, walk: 2.2, run: 8.8, act: "hunter" },
  // (This second pack comes prowling near your tree when it is dark)
  { kind: "raptor", count: 3, at: { x: 135, z: -150, r: 40 }, night: { x: 25, z: -55, r: 40 }, walk: 2.2, run: 8.8, act: "hunter" },
  { kind: "rex", count: 1, at: RIDGE, walk: 3, run: 7.6, act: "hunter" },
  // Big hunters. "bite" is how much they hurt, "reach" how far they can bite, "hp" how many spear jabs see them off.
  { kind: "allo", count: 2, at: { x: -130, z: -110, r: 45 }, walk: 2.4, run: 7.8, act: "hunter", bite: 22, reach: 3.6, hp: 4 },
  { kind: "carno", count: 1, at: { x: 110, z: 95, r: 50 }, walk: 2.6, run: 9.6, act: "hunter", bite: 16, reach: 3, hp: 3 },
  { kind: "bary", count: 2, at: { x: LAKE.x, z: LAKE.z, r: LAKE.r + 14 }, walk: 1.8, run: 7, act: "hunter", bite: 14, reach: 2.8, hp: 3 },
];

// ----- Things you can carry -----
const ITEMS = {
  berry: { name: "Berries", food: 10 },
  fish:  { name: "Raw fish", food: 14 },
  egg:   { name: "Eggs", food: 14 },
  meal:  { name: "Cooked meals", food: 45 },
  stick: { name: "Sticks" },
  stone: { name: "Stones" },
  vine:  { name: "Vines" },
  wood:  { name: "Wood" },
  tooth: { name: "Giant tooth" },
  rope:  { name: "Old rope" },
  scrap: { name: "Scrap metal" },
  whistle: { name: "Training whistle" },
  flare: { name: "Flares" },
  compyEgg: { name: "Compy egg" },
  galliEgg: { name: "Gallimimus egg" },
  paraEgg: { name: "Parasaurolophus egg" },
  triEgg: { name: "Triceratops egg" },
  rexEgg: { name: "T. rex egg" },
  pteroEgg: { name: "Pteranodon egg" },
  brachEgg: { name: "Brachiosaurus egg" },
  stegEgg: { name: "Stegosaurus egg" },
  diloEgg: { name: "Dilophosaurus egg" },
};

// Things lying about the island for you to pick up: how many there are, and how many seconds until they grow back
const FINDS = {
  berry: { count: 46, back: 200, gives: 2, word: "Pick the berries" },
  stick: { count: 70, back: 300, gives: 1, word: "Pick up the stick" },
  stone: { count: 50, back: 300, gives: 1, word: "Pick up the stone" },
  vine:  { count: 44, back: 300, gives: 1, word: "Pull down the vine" },
  fish:  { count: 9, back: 120, gives: 1, word: "Spear the fish" },
  egg:   { count: 3, back: 500, gives: 1, word: "Take the egg" },
  tooth: { count: 1, back: 99999, gives: 1, word: "Pick up the giant tooth" },
  crate: { count: 7, back: 420, gives: 1, word: "Search the old crate" },
  whistle: { count: 1, back: 99999, gives: 1, word: "Pick up the old whistle" },
  compyEgg: { count: 1, back: 500, gives: 1, word: "Take the Compsognathus egg" },
  galliEgg: { count: 1, back: 500, gives: 1, word: "Take the Gallimimus egg" },
  paraEgg: { count: 1, back: 500, gives: 1, word: "Take the Parasaurolophus egg" },
  triEgg: { count: 1, back: 500, gives: 1, word: "Take the Triceratops egg" },
  rexEgg: { count: 1, back: 600, gives: 1, word: "Take the T. rex egg (careful!)" },
  pteroEgg: { count: 1, back: 600, gives: 1, word: "Take the Pteranodon egg" },
  brachEgg: { count: 1, back: 500, gives: 1, word: "Take the Brachiosaurus egg" },
  stegEgg: { count: 1, back: 500, gives: 1, word: "Take the Stegosaurus egg" },
  diloEgg: { count: 1, back: 500, gives: 1, word: "Take the Dilophosaurus egg" },
};

// ----- Things you can make at your workbench -----
// "needs" is what it costs. Tools are yours to keep. Parts get built on to your treehouse.
const MAKES = {
  axe:     { name: "Stone axe", type: "tool", needs: { stick: 2, stone: 2, vine: 1 }, what: "Chop down trees for wood (press E at a tree)" },
  spear:   { name: "Spear", type: "tool", needs: { stick: 2, stone: 1, vine: 2 }, what: "Jab at dinosaurs with Space, and spear fish in the lake" },
  // A "kit" can be made again and again: each time it puts things in your bag
  flares:  { name: "Flares (makes 3)", type: "kit", gives: { flare: 3 }, needs: { stick: 1, vine: 2, stone: 1 }, what: "Press X to throw one. It burns bright red for 25 seconds. Hunters go to look at it instead of chasing you, and small dinosaurs and pterosaurs keep away" },
  torch:   { name: "Torch", type: "tool", needs: { stick: 1, vine: 1, wood: 1 }, what: "Press T to light it. Little dinosaurs are scared of fire" },
  fire:    { name: "Cooking fire", type: "part", needs: { stone: 4, wood: 3 }, what: "Cooks fish and eggs into big meals" },
  lookout: { name: "Lookout", type: "part", needs: { wood: 8, vine: 4 }, what: "A crow's nest high in the tree. Your map shows every dinosaur" },
  nest:    { name: "Nest box", type: "part", needs: { wood: 6, vine: 4, berry: 6 }, what: "Put a raptor egg in it to hatch a pet of your own" },
  horn:    { name: "Great horn", type: "part", needs: { wood: 6, vine: 3, tooth: 1 }, what: "Press H anywhere to blow it. Every hunter nearby runs away" },
  // Extensions: bigger new parts that reach out from your tree
  yard:    { name: "Raptor training yard", type: "part", needs: { wood: 8, stone: 4, rope: 2, scrap: 2, whistle: 1 }, what: "A fenced yard at the foot of your tree. Train your grown-up raptors there to learn new tricks" },
  bridge:  { name: "Rope bridge and hatchery", type: "part", needs: { wood: 10, vine: 4, rope: 3 }, what: "A bridge to the next tree, and a deck with three more nest boxes. Raise a whole pack of raptors!" },
  scarer:  { name: "Bird scarer", type: "part", needs: { wood: 3, vine: 2, scrap: 3 }, what: "Shiny spinning blades on your roof. Pterosaurs leave your treehouse alone" },
};
const MAX_PETS = 24;          // (6 raptors and 2 of every other kind: see "max" below)

// The kinds of pet you can hatch. "egg" is what you carry home, "eats" is what babies eat,
// and "power" is what a grown-up one does for you.
const PET_KINDS = {
  raptor: { name: "raptor", egg: "egg", max: 6, eats: ["fish", "meal", "egg", "berry"], names: ["Pip", "Scamper", "Nibbles", "Dash", "Fang", "Zip", "Claw", "Swift"],
    power: "It guards you from Compsognathus and raptors, and it can learn tricks in a training yard" },
  compy: { name: "Compsognathus", egg: "compyEgg", max: 2, eats: ["fish", "meal", "egg", "berry"], names: ["Peanut", "Tiny", "Button", "Squeak"],
    power: "It sniffs out berries and brings them to you" },
  galli: { name: "Gallimimus", egg: "galliEgg", max: 2, eats: ["berry"], names: ["Zoom", "Sprint", "Breeze", "Rocket"],
    power: "You can ride it! Press E beside it to climb on. It runs faster than any raptor" },
  para: { name: "Parasaurolophus", egg: "paraEgg", max: 2, eats: ["berry"], names: ["Toot", "Honker", "Melody", "Bugle"],
    power: "It hears hunters coming and honks a warning, and while it is with you your map shows where they are" },
  tri: { name: "Triceratops", egg: "triEgg", max: 2, eats: ["berry"], names: ["Tank", "Boulder", "Horns", "Brick"],
    power: "Your bodyguard: it charges at any hunter that comes for you, even the T. rex" },
  rex: { name: "T. rex", egg: "rexEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Chomper", "Rumble", "Thunder", "Biscuit"],
    power: "When a hunter comes for you, it gives a mighty ROAR, and every hunter nearby runs away (all except the wild T. rex)" },
  ptero: { name: "Pteranodon", egg: "pteroEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Sky", "Swoop", "Glider", "Beaky"], flies: true,
    power: "It flies over your head and spots everything: your map shows every dinosaur near you, and wild pterosaurs leave you alone" },
  brach: { name: "Brachiosaurus", egg: "brachEgg", max: 2, eats: ["berry"], names: ["Stretch", "Lofty", "Gentle", "Treetop"],
    power: "A gentle giant: it snaps branches off the treetops and brings you wood and vines" },
  steg: { name: "Stegosaurus", egg: "stegEgg", max: 2, eats: ["berry"], names: ["Spike", "Plates", "Thwack", "Pebble"],
    power: "Its spiky tail whacks any Compsognathus, spitter or raptor that comes too close" },
  dilo: { name: "Dilophosaurus", egg: "diloEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Frilly", "Spitz", "Squirt", "Zippy"],
    power: "It spreads its frill and spits in the eyes of any hunter that chases you (except the T. rex), so it runs away" },
};
const EGG_ORDER = ["egg", "compyEgg", "galliEgg", "paraEgg", "triEgg", "rexEgg", "pteroEgg", "brachEgg", "stegEgg", "diloEgg"];
function eggKind(egg) {
  return Object.keys(PET_KINDS).find(function (kind) { return PET_KINDS[kind].egg === egg; });
}

// What your raptors learn in the training yard, one trick at a time
// The rooms can be made at your workbench too
for (const room of ROOMS_UP) MAKES[room.id] = { name: room.name, type: "part", needs: room.needs, what: room.what };
MAKES.barn = { name: "Dino barn", type: "part", needs: { wood: 14, stone: 6, rope: 2 }, what: "A big barn beside your tree. Lock all your dinosaurs in for the night, and they sleep safe and sound" };

const TRICKS = [
  "",
  "STAY. Press R to tell your raptors to stay where they are, and R again to call them back",
  "FETCH. It brings you sticks, stones, vines and berries that it finds",
  "GO GET THEM. Press G to send your trained raptors after the nearest dangerous dinosaur (or pterosaur)",
];

// ----- The treehouse designer -----
const PAINTS = [
  { name: "Honey", hex: 0xd8a04a }, { name: "Cherry", hex: 0xd8442e }, { name: "Sky", hex: 0x4a9ad8 },
  { name: "Leaf", hex: 0x4aa84a }, { name: "Plum", hex: 0x8a5ac8 }, { name: "Snow", hex: 0xf0ece0 },
  { name: "Night", hex: 0x3a3a48 }, { name: "Sunny", hex: 0xffd23a },
];
const CHOICES = {
  shape: { name: "House", options: { round: "Round hut", square: "Square cabin", tall: "Tall tower" } },
  roof:  { name: "Roof", options: { cone: "Pointed", thatch: "Leafy thatch", flat: "Flat with a railing" } },
  way:   { name: "Way up", options: { ladder: "Wooden ladder", rope: "Rope ladder", stairs: "Spiral stairs" } },
};
const EXTRAS = { flag: "Flag", lanterns: "Lanterns", slide: "Slide", swing: "Rope swing", flowers: "Flower boxes", bunting: "Bunting" };

function freshDesign() {
  return { shape: "round", roof: "cone", way: "ladder", walls: 0, top: 1, extras: { flag: true, lanterns: true }, name: "My Treehouse" };
}

// ----- Time -----
const DAY = 420;        // seconds in one whole day and night
const DUSK = 0.62;      // the part of the day when the sun goes down (0 = sunrise, 1 = the next sunrise)
const DARK = 0.7;       // night falls

// ----- Your jobs, one after another -----
const GOALS = [
  "Climb down from your treehouse (press E at the top of the ladder) and pick 4 berries from a bush with red dots",
  "Pick up 2 sticks, 2 stones and 3 vines. Sticks lie under trees, stones are grey, and vines hang down from tree trunks",
  "Climb back up, press E at your workbench, and make a Stone axe",
  "Chop down trees (press E at a tree) until you have 4 wood",
  "Make a Spear at your workbench",
  "Get home before it is dark, and sleep in your hammock",
  "Build the Cooking fire. Spear a fish in Mirror Lake (east) and cook it",
  "Build the Lookout, then climb up to it: press E at the ladder on the tree trunk, inside your hut",
  "Take an egg from a nest in the Raptor Woods (north-east). Be careful: the raptors will not like it!",
  "Build the Nest box and put the egg in it. It hatches the next morning",
  "Feed your baby raptor (press E beside it) until it is fully grown",
  "Find the giant tooth on Rex Ridge (north) and build the Great horn",
  "Explore the Old Ranger Station (south-west of your tree). Search its crates, and find the old training whistle",
  "Build the Raptor training yard, and train your raptor there (press E at the post by the yard's gate)",
  "Build the Rope bridge and hatchery, and raise a second raptor",
  "Build the Bird scarer, so pterosaurs leave your treehouse alone",
  "Take an egg from another dinosaur's nest (look in the meadow and the forest) and hatch a new kind of pet",
  "Build a new room in a tree next to yours: a Kitchen, a Storeroom, a Pet den or a Trophy room",
  "Live on the island for 7 nights",
];
