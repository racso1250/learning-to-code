// Treetop Island 3: the rule book.
// No drawing in here. This file says where everything on the island is, which dinosaurs live there,
// what you can pick up and make, and all the choices in the treehouse designer.

// ----- Places (x is east, z is south, in metres. Your tree is in the middle.) -----
const HOME = { x: 0, z: 0 };
// ----- Grand Isle: a secret island, much BIGGER than this one, far out to the south -----
// (Owen knows the way: a hidden tunnel under the sea, starting behind the Whispering Waterfall)
const GRAND_ISLE = { x: 150, z: 1900, r: 520, name: "Grand Isle" };
const GI_PEAK = { x: GRAND_ISLE.x + 150, z: GRAND_ISLE.z - 60, r: 110, name: "Giant's Peak" };
const GI_LAKE = { x: GRAND_ISLE.x - 170, z: GRAND_ISLE.z + 40, r: 62, name: "Hidden Lake" };
const GI_VALLEY = { x: GRAND_ISLE.x - 20, z: GRAND_ISLE.z + 270, r: 150, name: "Titan Valley" };
const GI_JUNGLE = { x: GRAND_ISLE.x + 200, z: GRAND_ISLE.z + 200, r: 120, name: "Thunder Jungle" };
// Where the secret tunnel comes out: a cave on the north beach, facing Treetop Island
const GI_CAVE = { x: GRAND_ISLE.x - 30, z: GRAND_ISLE.z - GRAND_ISLE.r + 75, r: 12, name: "Tunnel Cave" };
// Owen's camp (a tent, a campfire, and a pen for his raptors) and the Cyclone Bunker in Sunny Meadow
const OWEN_CAMP = { x: -52, z: -68, r: 11, name: "Owen's Camp" };
const BUNKER = { x: -122, z: 14, r: 7, name: "Cyclone Bunker" };
// ----- Redwood Valley: a new arm of land out to the north, with giant redwood trees -----
const REDWOOD_ARM = { a: -1.3, long: 270, wide: 0.27, name: "Redwood Valley" };
let armOn = true;              // (scene.js switches it off for a moment while it plants the old forest, so no tree moves)
function redwoodSpot(r, c) {
  const a = REDWOOD_ARM.a;
  return { x: Math.cos(a) * r - Math.sin(a) * c, z: Math.sin(a) * r + Math.cos(a) * c };
}
const REDWOODS = Object.assign(redwoodSpot(440, 0), { r: 110, name: "Redwood Valley" });
const GIANT_STUMP = Object.assign(redwoodSpot(470, 25), { r: 8, name: "The Giant Stump" });
// ----- The mainland: Dinoville, a town where people and dinosaurs live side by side -----
// (From day 70, trucks come to Treetop Island to take some dinosaurs there. Hop in one to visit!)
const MAINLAND = { x: -2600, z: 150, r: 640, name: "Dinoville" };
const HARBOUR = { x: -2205, z: 150, name: "Dinoville Harbour" };
const TOWN_SQUARE = { x: -2550, z: 150, r: 24, name: "Dinoville Town Square" };
const SANCTUARY = { x: -2560, z: -210, r: 115, name: "Dino Sanctuary" };
const TOWN_PARK = { x: -2780, z: 470, r: 70, name: "Dinoville Park" };
const TOWN_Y = 3;              // the town is built on flat ground, this high above the sea
// The roads: { x0, z0, x1, z1, w } (all straight, running east-west or north-south)
const ROADS = [
  { x0: -2950, z0: 150, x1: -2195, z1: 150, w: 9, name: "Main Street" },
  { x0: -2350, z0: -60, x1: -2350, z1: 390, w: 7 },
  { x0: -2550, z0: -80, x1: -2550, z1: 390, w: 7 },
  { x0: -2750, z0: -60, x1: -2750, z1: 400, w: 7 },
  { x0: -2850, z0: -60, x1: -2300, z1: -60, w: 7 },
  { x0: -2850, z0: 390, x1: -2300, z1: 390, w: 7 },
];
function onRoad(x, z, pad) {
  return ROADS.some(function (r) { return x > Math.min(r.x0, r.x1) - r.w / 2 - pad && x < Math.max(r.x0, r.x1) + r.w / 2 + pad && z > Math.min(r.z0, r.z1) - r.w / 2 - pad && z < Math.max(r.z0, r.z1) + r.w / 2 + pad; });
}
// The shops along Main Street, near the square
const SHOPS = [
  { name: "DINO DINER", x: -2490, z: 128, colour: 0xe85a4a },
  { name: "FOSSIL SHOP", x: -2610, z: 128, colour: 0xc8a050 },
  { name: "ICE CREAM", x: -2490, z: 172, colour: 0xff9ad8 },
  { name: "DINO VET", x: -2610, z: 172, colour: 0x6ac8a8 },
  { name: "TOY SHOP", x: -2440, z: 128, colour: 0x6a8ae8 },
  { name: "BAKERY", x: -2660, z: 172, colour: 0xf0c060 },
];
// Houses along the roads: each one { x, z, w, d, high, colour, roof, face } (face = which way its door looks)
const HOUSES = (function () {
  const list = [], roll = seeded(4040);
  const walls = [0xf4e8d0, 0xe8d0b0, 0xd8e8f0, 0xf0d8d8, 0xe0f0d0, 0xf8f0c0, 0xd0d8e8];
  const roofs = [0xa84a3a, 0x5a6a7a, 0x7a4a3a, 0x3a5a4a, 0x8a3a3a];
  for (const r of ROADS) {
    const along = r.z0 === r.z1;                // (an east-west road)
    const from = along ? Math.min(r.x0, r.x1) : Math.min(r.z0, r.z1), to = along ? Math.max(r.x0, r.x1) : Math.max(r.z0, r.z1);
    for (let t = from + 18; t < to - 10; t += 24) {
      for (const side of [-1, 1]) {
        const x = along ? t : r.x0 + side * 15, z = along ? r.z0 + side * 15 : t;
        const here = { x: x, z: z };
        if (gap(here, TOWN_SQUARE) < TOWN_SQUARE.r + 14 || gap(here, SANCTUARY) < SANCTUARY.r + 12 || gap(here, TOWN_PARK) < TOWN_PARK.r + 8 || gap(here, HARBOUR) < 40) continue;
        if (SHOPS.some(function (shop) { return gap(here, shop) < 20; })) continue;
        if (onRoad(x, z, 5.5) || list.some(function (h) { return gap(h, here) < 16; })) continue;
        list.push({ x: x, z: z, w: 9, d: 8, high: 3.4 + roll() * 1.8, colour: walls[Math.floor(roll() * walls.length)], roof: roofs[Math.floor(roll() * roofs.length)],
          face: along ? (side < 0 ? "south" : "north") : (side < 0 ? "east" : "west") });
      }
    }
  }
  return list;
})();
// The shape of the mainland's coast and hills (the town itself is flat)
function mainlandAt(x, z) {
  const coast = -2150 + 30 * Math.sin(z * 0.01) + 12 * Math.sin(z * 0.037);
  let high = 4 + 3 * Math.sin(x * 0.012) * Math.cos(z * 0.015);
  high += (TOWN_Y - high) * smooth((560 - gap({ x: x, z: z }, MAINLAND)) / 60);
  return -7 + (high + 7) * smooth((coast - x) / 40);
}
function mainlandPlace(x, z) {
  const here = { x: x, z: z };
  if (gap(here, HARBOUR) < 30) return HARBOUR.name;
  if (gap(here, TOWN_SQUARE) < TOWN_SQUARE.r + 4) return TOWN_SQUARE.name;
  if (gap(here, SANCTUARY) < SANCTUARY.r) return SANCTUARY.name;
  if (gap(here, TOWN_PARK) < TOWN_PARK.r) return TOWN_PARK.name;
  if (ROADS.some(function (r) { return r.name && onRoad(x, z, 0) && Math.abs(z - r.z0) < 6; })) return "Main Street";
  return MAINLAND.name;
}
// The truck depot on Treetop Island, near the dock (the trucks come over on a big ferry)
const TRUCK_DEPOT = { x: 118, z: 156, r: 13, name: "Truck Depot" };
// The kinds of dinosaur the trucks take to the mainland (the friendly ones)
const TAKEABLE = ["brach", "tri", "steg", "anky", "para", "edmonto", "galli", "pachy", "compy", "proto", "ovi"];
// The crashed jet at the edge of Sunny Meadow. Fix it, and you can fly it! (It has a dart launcher too.)
const JET_WRECK = { x: -175, z: 40, r: 12, name: "Jet Crash Site" };
const JET_NEEDS = { scrap: 10, wire: 5, rope: 2 };
// How far a spot is from the middle of Grand Isle
function isleGap(x, z) {
  return Math.hypot(x - GRAND_ISLE.x, z - GRAND_ISLE.z);
}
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
  // The new kinds of raptor, each in its own part of the island
  { kind: "pyro", egg: "pyroEgg", x: -229, z: 241 },
  { kind: "atroci", egg: "atrociEgg", x: 340, z: 40 },
  { kind: "utah", egg: "utahEgg", x: -59, z: -296 },
  { kind: "deinon", egg: "deinonEgg", x: -150, z: 80 },
  { kind: "dromaeo", egg: "dromaeoEgg", x: 160, z: -70 },
];
// The new raptors each live in an old park raptor paddock: a ring of tall concrete pillars with thick
// electric cables between them, a heavy gate, a feeding crane and a lookout tower. But the power went off
// long ago, and part of every fence has fallen down... so the raptors can get out!
const PEN_GAP = 0.22;           // how wide the broken part of the fence is (as a turn)
const RAPTOR_PENS = PET_NESTS.filter(function (n) { return ["pyro", "atroci", "utah", "deinon", "dromaeo"].includes(n.kind); }).map(function (n, i) {
  return { kind: n.kind, x: n.x, z: n.z, r: 22, gap: 0.6 + i * 1.7, gate: 0.6 + i * 1.7 + 2.6 };
});
function penOf(kind) {
  return RAPTOR_PENS.find(function (p) { return p.kind === kind; });
}
function inPen(pen, x, z) {
  return Math.hypot(x - pen.x, z - pen.z) < pen.r;
}
// Every kind of raptor you can hatch. (They're all clever enough to learn tricks.)
const RAPTOR_KINDS = ["raptor", "pyro", "atroci", "utah", "deinon", "dromaeo"];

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
  { id: "ranger", name: "Old Ranger Station", x: -100, z: 105, r: 16, walls: [], blocks: [],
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
// More old buildings. The Science Lab has the jeep's battery and fuel cans in it.
RUINS.push(
  { id: "lab", name: "Old Science Lab", x: -35, z: 62, r: 17, walls: [], blocks: [], crates: [[-4, -2.5], [4.5, 2.5], [10.5, -2.5]],
    battery: [-5, 2.6], fuel: [[3.5, -2.8], [10.5, 2.6]] },
  { id: "weather", name: "Old Weather Station", x: -50, z: -310, r: 12, walls: [], blocks: [{ x0: 4.7, z0: -0.3, x1: 5.3, z1: 0.3, h: 8 }], crates: [[-1, -0.5]] },
  { id: "mine", name: "Old Desert Mine", x: 300, z: 60, r: 13, walls: [], blocks: [{ x0: 2.2, z0: -5, x1: 6.8, z1: -3.6, h: 3 }], crates: [[-6, 0.6], [3.2, 0.5]] },
  { id: "observatory", name: "Lava Observatory", x: -230, z: 200, r: 12, walls: [], blocks: [], crates: [[-2, 1.5], [2, -1.5]] },
  // A second ranger station, broken down. The plans for a tranquilliser gun are still in its filing cabinet.
  { id: "outpost", name: "Broken Ranger Outpost", x: 60, z: -60, r: 13, walls: [], blocks: [{ x0: -3.4, z0: -2.6, x1: -2.6, z1: -1.4, h: 1.4 }], crates: [[2.5, 1.5], [7.5, -1]],
    plans: [-2.4, -2] },
);
ruinRoom(RUINS[3].walls, 0, 0, 14, 9, "s", 2.8);
ruinRoom(RUINS[3].walls, 10.5, 0, 6, 9, "w", 2.6);
ruinRoom(RUINS[4].walls, 0, 0, 5, 4, "s", 2.2);
ruinRoom(RUINS[5].walls, -6, 0, 4.5, 4, "e", 2.2);
ruinRoom(RUINS[6].walls, 0, 0, 8, 8, "n", 3);
ruinRoom(RUINS[7].walls, 0, 0, 8, 6, "w", 2.6);
ruinRoom(RUINS[7].walls, 7.5, 0, 5, 5, "s", 2.2);
// The old jeep, broken down outside the Ranger Station. Fix it, and you can drive it!
const JEEP_START = { x: -107, z: 112, yaw: 0.3 };
// Every wall and block on the island, in world positions (so the game can quickly check if a spot is free)
const BLOCKS = [];
for (const ruin of RUINS) {
  for (const b of ruin.walls.concat(ruin.blocks)) BLOCKS.push({ x0: ruin.x + b.x0, z0: ruin.z + b.z0, x1: ruin.x + b.x1, z1: ruin.z + b.z1 });
}
for (const h of HOUSES) BLOCKS.push({ x0: h.x - h.w / 2, z0: h.z - h.d / 2, x1: h.x + h.w / 2, z1: h.z + h.d / 2 });
for (const shop of SHOPS) BLOCKS.push({ x0: shop.x - 6, z0: shop.z - 5, x1: shop.x + 6, z1: shop.z + 5 });
// Is there a wall here? ("pad" is how fat the thing walking is)
function blockedAt(x, z, pad) {
  if (typeof MAIN_SHOPS !== "undefined" && mainStreetBlocked(x, z, pad)) return true;
  for (const pen of RAPTOR_PENS) {
    // The paddock fence (you can only get through where it's broken)
    const d = Math.hypot(x - pen.x, z - pen.z);
    if (Math.abs(d - pen.r) < pad + 0.35 && Math.abs(turnGap(Math.atan2(z - pen.z, x - pen.x), pen.gap)) > PEN_GAP) return true;
  }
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
  room.x = Math.cos(room.a) * (room.far || ROOM_FAR);
  room.z = Math.sin(room.a) * (room.far || ROOM_FAR);
}
// How far out each room is, how big its deck is, and how far its walls are from the middle
// (most rooms are the same size, but the Metal Dome is BIG)
function roomFar(room) { return room.far || ROOM_FAR; }
function roomR(room) { return room.r || ROOM_R; }
function roomHut(room) { return room.hut || ROOM_HUT; }
// The Metal Dome's teleporter pad on the ground, near the foot of its tree
function domeGroundPad() {
  const room = ROOMS_UP.find(function (r) { return r.id === "dome"; });
  const k = (roomFar(room) - 3.6) / roomFar(room);
  return { x: HOME.x + room.x * k, z: HOME.z + room.z * k };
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

// ----- The three new lands -----
// The island reaches out in three big arms. Each one is a different land, and each needs
// something special before you can go in: a coat for the cold, a flask for the heat, and
// boots for the hot rocks. "a" is which way the land lies from your tree.
const BIOMES = {
  tundra: { name: "The Tundra", a: -1.85, need: "coat", colour: 0xf0f6ff, fog: 0xdce8f4,
    stop: "Brrr! It is freezing cold in the Tundra. You need a Warm coat to go any further. (Make one from feathers at your workbench.)" },
  desert: { name: "The Desert", a: 0.25, need: "flask", colour: 0xe8c878, fog: 0xf0d8a0,
    stop: "Phew! The Desert is baking hot, and there is no water. You need a Water flask to go any further." },
  volcano: { name: "The Volcano Lands", a: 2.55, need: "boots", colour: 0x4a3a36, fog: 0x8a5a4a,
    stop: "Ouch! The rocks of the Volcano Lands are far too hot to walk on. You need Lava boots to go any further." },
};
// Lost Park: a fourth arm of land, out to the north-east, where an old dinosaur park used to be
const PARK_ARM = { a: -0.75, long: 245, wide: 0.42, name: "Lost Park" };
// A spot on the Lost Park arm: "r" is how far out from the middle of the island, "c" how far to the side
function parkSpot(r, c) {
  const a = PARK_ARM.a;
  return { x: Math.cos(a) * r - Math.sin(a) * c, z: Math.sin(a) * r + Math.cos(a) * c };
}
// ----- Lost Park Main Street: the old avenue of shops leading up to the Lost Park gateway -----
// (The monorail runs right over the top of it.) Spots on it are measured along the arm (r) and across it (c).
const MAIN_ST = { r0: 192, r1: 254, c: -8, w: 14, y: 6.5, name: "Lost Park Main Street" };
const MAIN_SHOPS = [
  { name: "DINO BITES", r: 200, side: -1, colour: 0xe8603a, what: "food" },
  { name: "FOSSIL GRILL", r: 216, side: 1, colour: 0xc8a050, what: "food" },
  { name: "CLAWS & PAWS GIFTS", r: 200, side: 1, colour: 0x5a9ad8, what: "gifts" },
  { name: "RAPTOR ROAST COFFEE", r: 238, side: -1, colour: 0x8a5a3a, what: "coffee" },
  { name: "DINO DASH ARCADE", r: 246, side: 1, colour: 0xa85ad8, what: "arcade" },
];
const DISCOVERY_DOME = { r: 236, side: 1, rad: 11, name: "Discovery Dome" };
const MAIN_PLAZA = { r: 224, c: -8, rad: 11 };
// A spot measured along (r) and across (c) the Lost Park arm, back from x and z
function parkRC(x, z) {
  const a = PARK_ARM.a;
  return { r: x * Math.cos(a) + z * Math.sin(a), c: -x * Math.sin(a) + z * Math.cos(a) };
}
function shopC(side) {
  return MAIN_ST.c + side * (MAIN_ST.w / 2 + 6);
}
// Is this spot inside one of Main Street's buildings?
function mainStreetBlocked(x, z, pad) {
  const p = parkRC(x, z);
  if (p.r < MAIN_ST.r0 - 20 || p.r > MAIN_ST.r1 + 20) return false;
  for (const shop of MAIN_SHOPS) {
    if (Math.abs(p.r - shop.r) < 6 + pad && Math.abs(p.c - shopC(shop.side)) < 5 + pad) return true;
  }
  const dome = parkSpot(DISCOVERY_DOME.r, MAIN_ST.c + DISCOVERY_DOME.side * (MAIN_ST.w / 2 + DISCOVERY_DOME.rad + 1));
  return Math.hypot(x - dome.x, z - dome.z) < DISCOVERY_DOME.rad + pad;
}
function onMainStreet(x, z) {
  const p = parkRC(x, z);
  return p.r > MAIN_ST.r0 - 6 && p.r < MAIN_ST.r1 + 4 && Math.abs(p.c - MAIN_ST.c) < 32;
}
// The Great Aviary: a gigantic glass dome where pterosaurs live. There's a big crack in it, high up.
const AVIARY = Object.assign(parkSpot(340, 40), { r: 36, high: 48, name: "The Great Aviary" });
AVIARY.door = Math.atan2(parkSpot(285, 0).z - AVIARY.z, parkSpot(285, 0).x - AVIARY.x);     // (the doors face the monorail station)
AVIARY.crack = AVIARY.door + 2.3;                                                          // (the crack is round the side)
AVIARY.pond = { x: AVIARY.x + Math.cos(AVIARY.door + Math.PI) * 14, z: AVIARY.z + Math.sin(AVIARY.door + Math.PI) * 14 };
// The tall rock perches inside the aviary (where the pterosaurs nest)
AVIARY.perches = [];
for (let n = 0; n < 7; n++) {
  const a = n * 0.9 + 0.4, far = 8 + (n % 3) * 7, high = 9 + (n * 7) % 14;
  const x = AVIARY.x + Math.cos(a) * far, z = AVIARY.z + Math.sin(a) * far;
  if (Math.hypot(x - AVIARY.pond.x, z - AVIARY.pond.z) < 11) continue;
  AVIARY.perches.push({ x: x, z: z, high: high });
}
// The Jet wings are hidden in a little gap at the bottom of the perch furthest from the doors,
// on the side facing the glass, where hardly anyone would ever look
AVIARY.secret = (function () {
  const door = { x: AVIARY.x + Math.cos(AVIARY.door) * AVIARY.r, z: AVIARY.z + Math.sin(AVIARY.door) * AVIARY.r };
  let best = AVIARY.perches[0];
  for (const p of AVIARY.perches) if (Math.hypot(p.x - door.x, p.z - door.z) > Math.hypot(best.x - door.x, best.z - door.z)) best = p;
  const out = Math.atan2(best.z - AVIARY.z, best.x - AVIARY.x);
  return { x: best.x + Math.cos(out) * 2.75, z: best.z + Math.sin(out) * 2.75, turn: out };
})();
// The Jet wings: each upgrade lets you fly for longer. (But no jet wings can fly for ever!)
const WINGS = [
  { secs: 8 },
  { secs: 13, needs: { scrap: 6, wire: 3, feather: 6 } },
  { secs: 19, needs: { scrap: 10, wire: 5, feather: 10, ice: 3 } },
  { secs: 27, needs: { scrap: 14, wire: 7, obsidian: 4, sandstone: 4 } },
  { secs: 36, needs: { scrap: 18, wire: 9, obsidian: 6, rope: 4 } },
];

// ----- More of Lost Park -----
// The Visitor Centre: a big old building with a giant skeleton inside, and a gift shop
// (where the Turbo fins are). Its door faces the monorail station.
const VISITOR = Object.assign(parkSpot(280, 75), { w: 24, d: 16, name: "Lost Park Visitor Centre" });
VISITOR.turn = PARK_ARM.a;                   // (its long side runs along the arm)
// The Petting Zoo (baby dinosaurs!), the Dino Carousel, and an ice cream stand
const ZOO = Object.assign(parkSpot(262, -80), { half: 9, name: "Petting Zoo" });
const CAROUSEL = Object.assign(parkSpot(412, -10), { r: 6.5, name: "Dino Carousel" });
const ICECREAM = Object.assign(parkSpot(300, -15), { name: "Ice cream stand" });
// A spot in a building's own directions: "ax" along its length, "az" across it
function visitorSpot(ax, az) {
  const t = VISITOR.turn;
  return { x: VISITOR.x + Math.cos(t) * ax - Math.sin(t) * az, z: VISITOR.z + Math.sin(t) * ax + Math.cos(t) * az };
}
// The Visitor Centre's walls (with a doorway in the side facing the station), and the zoo's fence (with a gate)
(function () {
  const t = 0.3, hw = VISITOR.w / 2, hd = VISITOR.d / 2;
  // The building is turned, so its walls are made of lots of little square blocks
  const wall = function (ax0, az0, ax1, az1) {
    const long = Math.hypot(ax1 - ax0, az1 - az0), count = Math.ceil(long / 0.5);
    for (let n = 0; n <= count; n++) {
      const p = visitorSpot(ax0 + (ax1 - ax0) * n / count, az0 + (az1 - az0) * n / count);
      BLOCKS.push({ x0: p.x - t, z0: p.z - t, x1: p.x + t, z1: p.z + t });
    }
  };
  wall(-hw, -hd, hw, -hd);
  wall(-hw, hd, -2, hd);                    // (the doorway is in this side: the side facing the station)
  wall(2, hd, hw, hd);
  wall(-hw, -hd, -hw, hd);
  wall(hw, -hd, hw, hd);
  const h = ZOO.half;
  BLOCKS.push({ x0: ZOO.x - h - t, z0: ZOO.z - h - t, x1: ZOO.x + h + t, z1: ZOO.z - h + t });
  BLOCKS.push({ x0: ZOO.x - h - t, z0: ZOO.z + h - t, x1: ZOO.x + h + t, z1: ZOO.z + h + t });
  BLOCKS.push({ x0: ZOO.x - h - t, z0: ZOO.z - h, x1: ZOO.x - h + t, z1: ZOO.z + h });
  BLOCKS.push({ x0: ZOO.x + h - t, z0: ZOO.z - h, x1: ZOO.x + h + t, z1: ZOO.z - 1.5 });
  BLOCKS.push({ x0: ZOO.x + h - t, z0: ZOO.z + 1.5, x1: ZOO.x + h + t, z1: ZOO.z + h });
})();


// ----- Under the sea (you need the Turbo fins to get there) -----
const AIR_SECS = 20;         // how long you can hold your breath with the Turbo fins on
const REEF = { x: Math.cos(1.4) * 212, z: Math.sin(1.4) * 212, r: 20, name: "Rainbow Reef" };
const GROTTO = { x: Math.cos(3.49) * 236, z: Math.sin(3.49) * 236, r: 9, name: "The Glowing Grotto" };
GROTTO.door = Math.atan2(-GROTTO.z, -GROTTO.x);     // (its way in faces the island)
const FERRY = Object.assign(parkSpot(468, -20), { long: 30, wide: 8, name: "The Sunken Ferry" });
// The ferry lies along the "x" direction, with a big hole in its side facing the island
(function () {
  const t = 0.3, hl = FERRY.long / 2, hw = FERRY.wide / 2;
  BLOCKS.push({ x0: FERRY.x - hl, z0: FERRY.z - hw - t, x1: FERRY.x + hl, z1: FERRY.z - hw + t });
  BLOCKS.push({ x0: FERRY.x - hl, z0: FERRY.z + hw - t, x1: FERRY.x - 2.5, z1: FERRY.z + hw + t });
  BLOCKS.push({ x0: FERRY.x + 2.5, z0: FERRY.z + hw - t, x1: FERRY.x + hl, z1: FERRY.z + hw + t });
  BLOCKS.push({ x0: FERRY.x - hl - t, z0: FERRY.z - hw, x1: FERRY.x - hl + t, z1: FERRY.z + hw });
  BLOCKS.push({ x0: FERRY.x + hl - t, z0: FERRY.z - hw, x1: FERRY.x + hl + t, z1: FERRY.z + hw });
})();
// Seashells on the sea floor (they're for a new decoration)
const SHELL_SPOTS = (function () {
  const list = [];
  for (let n = 0; n < 8; n++) list.push({ x: REEF.x + Math.cos(n * 0.8) * (6 + (n % 3) * 5), z: REEF.z + Math.sin(n * 0.8) * (6 + (n % 3) * 5) });
  for (let n = 0; n < 3; n++) list.push({ x: GROTTO.x + Math.cos(n * 2.1) * 4, z: GROTTO.z + Math.sin(n * 2.1) * 4 });
  for (let n = 0; n < 3; n++) list.push({ x: FERRY.x - 10 + n * 9, z: FERRY.z + FERRY.wide / 2 + 3 + n });
  return list;
})();

// The Mosasaur Stadium: a deep lagoon with stands of seats all round it, where a giant mosasaur swims
const STADIUM = Object.assign(parkSpot(345, -50), { rx: 30, rz: 18, name: "Mosasaur Stadium" });
// How far out from the middle of the stadium a spot is: below 1 is the lagoon, then the walkway, then the stands
function stadiumE(x, z) {
  const dx = x - STADIUM.x, dz = z - STADIUM.z, a = PARK_ARM.a;
  const u = dx * Math.cos(a) + dz * Math.sin(a), v = -dx * Math.sin(a) + dz * Math.cos(a);
  return Math.hypot(u / STADIUM.rx, v / STADIUM.rz);
}
// A spot round the stadium: "turn" goes round the oval, "e" says how far out (1 = the water's edge)
function stadiumSpot(turn, e) {
  const u = Math.cos(turn) * STADIUM.rx * e, v = Math.sin(turn) * STADIUM.rz * e, a = PARK_ARM.a;
  return { x: STADIUM.x + u * Math.cos(a) - v * Math.sin(a), z: STADIUM.z + u * Math.sin(a) + v * Math.cos(a) };
}
// Where you feed the mosasaur: on the side nearest the monorail station
STADIUM.feedTurn = (function () {
  let best = 0, bestGap = Infinity;
  for (let t = 0; t < 6.28; t += 0.05) {
    const s = stadiumSpot(t, 1.06), st = parkSpot(285, 0);
    const g = Math.hypot(s.x - st.x, s.z - st.z);
    if (g < bestGap) { bestGap = g; best = t; }
  }
  return best;
})();
const LOBE_LONG = 220;         // how much further the land reaches out in each arm
const LOBE_WIDE = 0.42;        // how wide each arm is (as a turn)
for (const id in BIOMES) {
  const b = BIOMES[id];
  b.id = id;
  b.x = Math.cos(b.a) * 360;   // the middle of each land
  b.z = Math.sin(b.a) * 360;
}
// ----- New places to explore (Treetop Island 3) -----
const FALLS = { x: -20, z: -114, r: 14, name: "Whispering Waterfall" };
const GROVE = { x: -60, z: -30, r: 16, name: "Glowcap Grove" };
const TEMPLE = { x: -160, z: 140, r: 16, name: "The Old Stone Temple" };
const WRECK = { x: -74, z: 214, r: 16, name: "Shipwreck Cove" };
const NEW_PLACES = [FALLS, GROVE, TEMPLE, WRECK];
// Monkey Woods: banana plants grow here, and a troop of monkeys lives in the trees.
// Give a monkey 3 bananas and it becomes your friend.
const MONKEY_WOOD = { x: 78, z: -12, r: 24, name: "Monkey Woods" };
const MONKEY_NAMES = ["Coco", "Bongo", "Kiki", "Mango", "Zuzu", "Peanut"];
const MONKEY_TRUST = 3;      // how many bananas it takes to make a friend
// The Oviraptor Pen: a fenced pen in the forest where a flock of Oviraptors sit on their nests.
// You can take an egg to hatch at home... but the mothers really don't like it!
const OVI_PEN = { x: -50, z: 28, r: 12, half: 10, name: "Oviraptor Pen" };
const OVI_NESTS = [[-5, -5], [5, -6], [-6, 4], [4, 5], [0, -0.5]].map(function (p) { return { x: OVI_PEN.x + p[0], z: OVI_PEN.z + p[1] }; });
// Its fence is a square with a gate on the side facing your tree (the east side)
(function () {
  const h = OVI_PEN.half, t = 0.25, x = OVI_PEN.x, z = OVI_PEN.z;
  BLOCKS.push({ x0: x - h - t, z0: z - h - t, x1: x + h + t, z1: z - h + t });
  BLOCKS.push({ x0: x - h - t, z0: z + h - t, x1: x + h + t, z1: z + h + t });
  BLOCKS.push({ x0: x - h - t, z0: z - h, x1: x - h + t, z1: z + h });
  BLOCKS.push({ x0: x + h - t, z0: z - h, x1: x + h + t, z1: z - 1.5 });
  BLOCKS.push({ x0: x + h - t, z0: z + 1.5, x1: x + h + t, z1: z + h });
})();
// The temple is a stepped pyramid you can climb: 4 steps, each 2 metres high (and stairs up the south side)
function templeLift(x, z) {
  const dx = Math.abs(x - TEMPLE.x), dz = z - TEMPLE.z;
  const m = Math.max(dx, Math.abs(dz));
  if (m >= 12) return 0;
  if (dz > 0 && dx < 1.6) return clampN((12 - m) / 9, 0, 1) * 8;      // the stairs
  return m < 3 ? 8 : m < 6 ? 6 : m < 9 ? 4 : 2;
}
function clampN(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
// The Grand Treehouse that Builder Bea builds: a big new floor high above your deck, up a spiral staircase
const GRAND = { up: 11, r: 9, house: 6.5, stairs: { x: 1.2, z: 5.3 } };
// Where things are in the Grand Treehouse (measured from the middle of your tree)
const GRAND_SPOTS = {
  bed: { x: -3.4, z: -3.4 }, kitchen: { x: 3.8, z: -3.8 }, bench: { x: 5.0, z: -0.8 }, chest: { x: 4.2, z: 2.6 },
  sofa: { x: -4.6, z: 1.2 }, shelf: { x: 0, z: -5.7 }, table: { x: -2.4, z: 3.4 },
};
// What Builder Bea needs to build it
const BEA_NEEDS = { wood: 20, vine: 8, stone: 6 };

// ----- The Sky Lodge: Builder Bea's second build. It is so big it takes her crew 3 days! -----
// A huge platform up in the giant tree next door, at the same height as the Grand Treehouse,
// joined to its balcony by a long rope bridge. "a" is which way it is from your tree.
const LODGE = { a: 0.75, far: 22, r: 7, needs: { wood: 30, vine: 12, stone: 10, rope: 2 }, days: 3 };
LODGE.x = Math.cos(LODGE.a) * LODGE.far;
LODGE.z = Math.sin(LODGE.a) * LODGE.far;
// A spot on the Sky Lodge: "turn" is measured round from the far side (0) to the bridge (half a turn)
function lodgeSpot(turn, far) {
  const a = LODGE.a + turn;
  return { x: LODGE.x + Math.cos(a) * far, z: LODGE.z + Math.sin(a) * far, a: a };
}
const LODGE_SPOTS = {
  pool: [0, 3.6],          // a round swimming pool
  bar: [-1.6, 4.7],        // the smoothie bar
  zip: [1.5, 6.3],         // the top of the zip line
  hammocks: [2.35, 4.7],   // two hammocks to sleep in
  sign: [Math.PI - 0.55, 6.2],
};

// ----- The Treetop Castle: Bea's third build, and the biggest of all -----
// It stands on a giant platform held up by four huge trees, on the other side of the Grand
// Treehouse from the Sky Lodge, joined to its balcony by a bridge. Bea brings her WHOLE crew,
// so even though it's massive it only takes 2 days.
const CASTLE = { a: LODGE.a + Math.PI, far: 31, r: 15, wall: 12, hall: 5.5, tower: 20, needs: { wood: 40, stone: 40, vine: 15, scrap: 6, banana: 10 }, days: 2 };
CASTLE.x = Math.cos(CASTLE.a) * CASTLE.far;
CASTLE.z = Math.sin(CASTLE.a) * CASTLE.far;
CASTLE.gate = CASTLE.a + Math.PI;            // the gate faces your tree
// A spot in the castle: "turn" is measured round from the gate (0) to the back (half a turn)
function castleSpot(turn, far) {
  const a = CASTLE.gate + turn;
  return { x: CASTLE.x + Math.cos(a) * far, z: CASTLE.z + Math.sin(a) * far, a: a };
}
const CASTLE_TURRETS = [Math.PI / 4, Math.PI * 3 / 4, -Math.PI * 3 / 4, -Math.PI / 4];
const CASTLE_SPOTS = {
  throne: [Math.PI, 4.3],          // in the Great Hall, at the back
  bed: [2.25, 3.7],                // the royal four-poster bed
  fire: [-1.5, 4.7],               // a huge fireplace
  stairs: [-2.35, 3.6],            // the stairs up the tall tower
  table: [0, 1.2],                 // the long banquet table, in the middle
  fountain: [Math.PI / 2, 8.6],    // in the courtyard
  statue: [-Math.PI / 2, 8.6],     // a golden T. rex, in the courtyard
};

// The radio tower at the very top of Rex Ridge
const RADIO = { x: -55, z: -174 };

// Special places in the new lands
const ICE_CAVE = { x: BIOMES.tundra.x - 40, z: BIOMES.tundra.z - 30, r: 12, name: "Ice Cave" };
const OASIS = { x: BIOMES.desert.x + 10, z: BIOMES.desert.z + 35, r: 20, name: "The Oasis" };
const VOLCANO = { x: BIOMES.volcano.x - 20, z: BIOMES.volcano.z + 20, r: 75, name: "The Volcano" };

// The difference between two turns, from -half a turn to +half a turn
function turnGap(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

// How much a spot is in one of the new lands: 0 = not at all, 1 = right in it
function biomeWeight(id, x, z) {
  const far = Math.hypot(x, z);
  const t = turnGap(Math.atan2(z, x), BIOMES[id].a) / LOBE_WIDE;
  return Math.exp(-t * t) * smooth((far - 215) / 45);
}

// Which new land is this spot in? (Or null for the forest island in the middle.)
function biomeAt(x, z) {
  for (const id in BIOMES) {
    if (biomeWeight(id, x, z) > 0.5) return id;
  }
  return null;
}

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
  if (isleGap(x, z) < GRAND_ISLE.r + 140) return grandIsleAt(x, z);
  if (x < -1800) return mainlandAt(x, z);
  const far = Math.hypot(x, z);
  const angle = Math.atan2(z, x);
  let edge = 245 + 22 * Math.sin(angle * 3 + 0.5) + 12 * Math.sin(angle * 7 + 2);   // a wobbly coastline
  for (const id in BIOMES) {
    // The three arms of land reach far out into the sea
    const t = turnGap(angle, BIOMES[id].a) / LOBE_WIDE;
    edge += LOBE_LONG * Math.exp(-t * t);
  }
  const tp = turnGap(angle, PARK_ARM.a) / PARK_ARM.wide;
  edge += PARK_ARM.long * Math.exp(-tp * tp);                 // (and the arm that Lost Park is on)
  const tr = turnGap(angle, REDWOOD_ARM.a) / REDWOOD_ARM.wide;
  if (armOn) edge += REDWOOD_ARM.long * Math.exp(-tr * tr);   // (and Redwood Valley, out to the north)
  let high = 3.5 + 2.2 * Math.sin(x * 0.023 + 1) * Math.cos(z * 0.019) + 1.2 * Math.sin(x * 0.051 + z * 0.043);
  high += 24 * bump(x, z, RIDGE, RIDGE.r);
  high -= 9.5 * bump(x, z, LAKE, LAKE.r);
  high -= 4.4 * bump(x, z, MARSH, MARSH.r);
  // The shape of the new lands: snowy hills, sand dunes, and a great volcano with a crater on top
  const tundra = biomeWeight("tundra", x, z);
  const desert = biomeWeight("desert", x, z);
  const volcano = biomeWeight("volcano", x, z);
  high += tundra * (4 + 5 * Math.sin(x * 0.03) * Math.cos(z * 0.025) + 9 * bump(x, z, ICE_CAVE, 22));
  high += desert * (1 + 2.6 * Math.sin(x * 0.06 + z * 0.02) * Math.sin(z * 0.045) - 7 * bump(x, z, OASIS, OASIS.r));
  high += volcano * (52 * bump(x, z, VOLCANO, VOLCANO.r * 0.55) - 22 * bump(x, z, VOLCANO, 9));
  // The waterfall's cliff, and the pool below it
  high += 7 * smooth((FALLS.z - 5 - z) / 3) * smooth((13 - Math.abs(x - FALLS.x)) / 5) * smooth((z - (FALLS.z - 30)) / 6);
  high -= 1.4 * bump(x, z, { x: FALLS.x, z: FALLS.z + 1 }, 6);
  high += (3.5 - high) * smooth((36 - gap({ x: x, z: z }, HOME)) / 14);  // flat ground round your tree
  high += (2.3 - high) * smooth((OVI_PEN.r + 7 - gap({ x: x, z: z }, OVI_PEN)) / 6);  // flat ground in the Oviraptor Pen
  // flat ground for Lost Park Main Street
  const ms = parkRC(x, z);
  const msOut = Math.hypot(Math.max(MAIN_ST.r0 - 6 - ms.r, ms.r - MAIN_ST.r1 - 4, 0), Math.max(Math.abs(ms.c - MAIN_ST.c) - 30, 0));
  if (msOut < 12) high += (MAIN_ST.y - high) * smooth((12 - msOut) / 12);
  // Lost Park: the Mosasaur Stadium's deep lagoon, with a walkway round it and sloping stands behind
  const e = stadiumE(x, z);
  if (e < 2.2) {
    if (e < 1) high = -9 + 3 * e * e;
    else if (e < 1.12) high = 3.2;
    else if (e < 1.75) high = 3.2 + (e - 1.12) / 0.63 * 9;
    else high = 12.2 + (high - 12.2) * smooth((e - 1.75) / 0.45);
  }
  // ...and flat ground in the Great Aviary, with a pond in it
  high += (3 - high) * smooth((AVIARY.r + 10 - Math.hypot(x - AVIARY.x, z - AVIARY.z)) / 8);
  const pond = Math.hypot(x - AVIARY.pond.x, z - AVIARY.pond.z);
  if (pond < 9) high = Math.min(high, -1.8 + pond * pond * 0.06);
  return -7 + (high + 7) * smooth((edge - far) / 50) + templeLift(x, z);
}

// The shape of Grand Isle: a wobbly coastline, rolling hills, a huge mountain, a lake, and a wide flat valley
function grandIsleAt(x, z) {
  const far = isleGap(x, z);
  const a = Math.atan2(z - GRAND_ISLE.z, x - GRAND_ISLE.x);
  const edge = GRAND_ISLE.r + 40 * Math.sin(a * 3 + 1) + 25 * Math.sin(a * 5 + 2) + 12 * Math.sin(a * 11);
  let high = 5 + 3 * Math.sin(x * 0.019 + 2) * Math.cos(z * 0.016) + 1.5 * Math.sin(x * 0.047 - z * 0.039);
  high += 78 * bump(x, z, GI_PEAK, GI_PEAK.r) + 12 * bump(x, z, GI_PEAK, GI_PEAK.r * 2.2);
  high -= 13 * bump(x, z, GI_LAKE, GI_LAKE.r);
  high += (4 - high) * smooth((GI_VALLEY.r - gap({ x: x, z: z }, GI_VALLEY)) / 60);   // (the valley is flat and grassy)
  high += (2.2 - high) * smooth((GI_CAVE.r + 8 - gap({ x: x, z: z }, GI_CAVE)) / 6);    // (flat sand at the cave mouth)
  return -7 + (high + 7) * smooth((edge - far) / 60);
}
function grandIslePlace(x, z) {
  const here = { x: x, z: z };
  if (gap(here, GI_CAVE) < GI_CAVE.r + 4) return GI_CAVE.name;
  if (gap(here, GI_PEAK) < GI_PEAK.r * 0.7) return GI_PEAK.name;
  for (const spot of [GI_LAKE, GI_VALLEY, GI_JUNGLE]) {
    if (gap(here, spot) < spot.r) return spot.name;
  }
  return groundAt(x, z) < 1.2 ? "Grand Isle beach" : GRAND_ISLE.name;
}
// Trees are cleared away round Owen's Camp and the bunker
function campCleared(tree) {
  return gap(tree, OWEN_CAMP) < OWEN_CAMP.r + 3 || gap(tree, BUNKER) < BUNKER.r + 5 || gap(tree, TRUCK_DEPOT) < TRUCK_DEPOT.r + 3 || gap(tree, JET_WRECK) < JET_WRECK.r + 3 || onMainStreet(tree.x, tree.z) || RAPTOR_PENS.some(function (pen) { return Math.abs(Math.hypot(tree.x - pen.x, tree.z - pen.z) - pen.r) < tree.r + 2; });
}

// The name of the place you are standing in
function placeAt(x, z) {
  if (isleGap(x, z) < GRAND_ISLE.r + 80) return grandIslePlace(x, z);
  if (x < -1800) return mainlandPlace(x, z);
  if (gap({ x: x, z: z }, GIANT_STUMP) < GIANT_STUMP.r + 3) return GIANT_STUMP.name;
  if (Math.hypot(x, z) > 330 && Math.abs(turnGap(Math.atan2(z, x), REDWOOD_ARM.a)) < 0.3) return REDWOOD_ARM.name;
  if (gap({ x: x, z: z }, TRUCK_DEPOT) < TRUCK_DEPOT.r) return TRUCK_DEPOT.name;
  if (onMainStreet(x, z)) return MAIN_ST.name;
  if (gap({ x: x, z: z }, JET_WRECK) < JET_WRECK.r) return JET_WRECK.name;
  for (const pen of RAPTOR_PENS) if (Math.hypot(x - pen.x, z - pen.z) < pen.r + 3) return SPECIES[pen.kind].name + " Paddock";
  const here = { x: x, z: z };
  if (gap(here, OWEN_CAMP) < OWEN_CAMP.r + 2) return OWEN_CAMP.name;
  if (gap(here, BUNKER) < BUNKER.r + 3) return BUNKER.name;
  if (gap(here, HOME) < 24) return "Home Glade";
  for (const spot of NEW_PLACES) {
    if (gap(here, spot) < spot.r) return spot.name;
  }
  if (gap(here, RADIO) < 10) return "The Radio Tower";
  for (const spot of [ICE_CAVE, OASIS]) {
    if (gap(here, spot) < spot.r + 6) return spot.name;
  }
  if (gap(here, VOLCANO) < 30 && biomeAt(x, z) === "volcano") return "The Volcano";
  const land = biomeAt(x, z);
  if (land) return BIOMES[land].name;
  for (const ruin of RUINS) {
    if (gap(here, ruin) < ruin.r) return ruin.name;
  }
  for (const st of MONORAIL) {
    if (gap(here, st) < MONO_R + 2) return st.name;
  }
  if (stadiumE(x, z) < 1.9) return STADIUM.name;
  if (gap(here, dockSpot(10, 0)) < 20) return DOCK.name;
  for (const spot of [GENLAB, GYRO, GONDOLA.a, GONDOLA.b]) {
    if (gap(here, spot) < 13) return spot.name;
  }
  for (const spot of [VISITOR, ZOO, CAROUSEL, REEF, GROTTO, FERRY]) {
    if (gap(here, spot) < (spot.r || spot.half || 13) + 3) return spot.name;
  }
  if (gap(here, AVIARY) < AVIARY.r + 3) return AVIARY.name;
  if (Math.hypot(x, z) > 255 && Math.abs(turnGap(Math.atan2(z, x), PARK_ARM.a)) < 0.45) return PARK_ARM.name;
  for (const place of [OVI_PEN, MONKEY_WOOD, LAKE, MARSH, MEADOW, WOODS, RIDGE]) {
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
  ["petovi", "your Oviraptor", "O", 1.8, 0xff8a3a, 0xfff0d8, 0x3a8ad8, "crest1 feathers"],
  // The hybrid: part T. rex, part Triceratops, part Velociraptor. There's only one in the world.
  // The Phantom Rex: a gigantic pale hybrid that escaped from the Hybrid Lab. It can camouflage itself!
  ["phantom", "Phantom Rex", "T", 15, 0xe4e2da, 0xf6f4ee, 0x8a8a92, "browhorns ridge redeyes spiky"],
  ["pettitan", "your Titan Rex", "T", 9, 0x3a2a4a, 0xb8a8c8, 0xe8301a, "browhorns devilhorns ridge feathers redeyes"],
  // More hunters
  ["allo", "Allosaurus", "T", 9.5, 0xa8784a, 0xe8d0a8, 0xc8402a, "browhorns ridge"],
  ["carno", "Carnotaurus", "T", 8, 0xb8402e, 0xe8c8a0, 0x3a1a1a, "devilhorns"],
  ["bary", "Baryonyx", "T", 9, 0x6a8a6a, 0xd8e0c0, 0x3a4a3a, "snout hook"],
  // The Tundra
  ["pachyrhino", "Pachyrhinosaurus", "C", 6, 0x8a7a6a, 0xd8d0c0, 0xf4ecd8, "boss frillspikes"],
  ["edmonto", "Edmontosaurus", "H", 11, 0x7a8a9a, 0xd0d8e0, 0x5a6a7a, ""],
  ["troodon", "Troodon", "R", 2.4, 0xe8e8f0, 0xffffff, 0x8a8a9a, "feathers"],
  ["nanuq", "Nanuqsaurus", "T", 7, 0xf0f0f4, 0xffffff, 0x9a9aa8, "fluff"],
  // The Desert
  ["proto", "Protoceratops", "C", 2.2, 0xd8b878, 0xf0e0b8, 0xa87848, "frill"],
  ["ovi", "Oviraptor", "O", 2, 0x6a5ab8, 0xd8d0f0, 0xff8a3a, "crest1 feathers"],
  ["spino", "Spinosaurus", "T", 14, 0x7a6a4a, 0xd8c8a0, 0xc8402a, "sail snout"],
  // The Volcano Lands
  ["anky", "Ankylosaurus", "A", 7, 0x6a5a4a, 0xc8b898, 0x3a3a3a, "armour club"],
  ["pachy", "Pachycephalosaurus", "P", 4.5, 0x8a6a5a, 0xe0c8b0, 0xd8d0c0, "dome knobs"],
  ["cerato", "Ceratosaurus", "T", 7, 0x5a3a3a, 0xc8a088, 0xff6a1a, "nosehorn ridge"],
  // ----- The hybrids: dinosaurs mixed together in the old labs, that escaped into the wild -----
  // Nightfang: a sleek black and gold hunter that sleeps all day and prowls at night
  ["nightfang", "Nightfang", "R", 6.5, 0x1c1c24, 0x3a3a46, 0xe8b020, "goldline redeyes browhorns"],
  // Thorn Rex: covered in glowing quills, which it shoots at you. Get hit, and you feel sleepy and slow!
  ["thorn", "Thorn Rex", "T", 8, 0xd8d4c4, 0xf2eee2, 0x3a3a3a, "quillback spiky redeyes lumps"],
  // Brute Rex: a gigantic lumpy rex with a domed head and FOUR arms. It lives in the freezing Tundra.
  ["brute", "Brute Rex", "T", 18, 0x6a6a62, 0xb0a898, 0x4a3a3a, "fourarms longarms dome lumps redeyes"],
  // Skyclaws: raptors with bat wings. They glide, and can even chase you up into the air!
  ["skyclaw", "Skyclaw", "R", 3.6, 0x4a3a5a, 0xc8b8d8, 0x8a4ab8, "longarms batwings redeyes"],
  // Sailclaw: a raptor with a sail on its back and a fishing snout, that hunts round Mirror Lake
  ["sailclaw", "Sailclaw", "R", 4.5, 0x3a6a5a, 0xc8e0d0, 0xe86a2a, "sail snout feathers"],
  // Spiketops: plates down its back, a spiky tail, AND a frill with three horns
  ["spiketops", "Spiketops", "G", 8.5, 0x7a8a4a, 0xd8d8a8, 0xd8602a, "plates thagomizer frill horns3"],
  // Clubneck: a long-necked giant covered in armour, with a club on the end of its tail
  ["clubneck", "Clubneck", "S", 18, 0x7a6a5a, 0xc8b8a0, 0x4a3a3a, "armour club sidespikes"],
  // The Eclipse Rex: Nightfang + Phantom Rex + Thorn Rex, all in one. It camouflages itself, hunts
  // day AND night, and shoots glowing quills. It is the most dangerous dinosaur on the island.
  ["eclipse", "Eclipse Rex", "T", 16, 0x18181f, 0xe8e6de, 0xe8b020, "quillback browhorns spiky redeyes goldline"],
  // More kinds of raptor (wild ones, and the ones you hatch, which are brighter)
  ["pyro", "Pyroraptor", "R", 2.5, 0xc8401e, 0xf0c8a0, 0xffb01a, "feathers crest1"],
  ["atroci", "Atrociraptor", "R", 2.2, 0x5a4a3a, 0xd8c0a0, 0x1a1a1a, "feathers stripes"],
  ["utah", "Utahraptor", "R", 6.5, 0xd8d0c0, 0xf4f0e8, 0x8a6a4a, "feathers"],
  ["deinon", "Deinonychus", "R", 3.4, 0x3a5a7a, 0xc8d8e8, 0xe8e8f0, "feathers"],
  ["dromaeo", "Dromaeosaurus", "R", 1.9, 0x7a8a3a, 0xe0e8b0, 0xd8302a, "feathers crest2"],
  ["petpyro", "your Pyroraptor", "R", 2.3, 0xff5a1a, 0xfff0d8, 0xffd23a, "feathers crest1"],
  ["petatroci", "your Atrociraptor", "R", 2.1, 0x8a6a3a, 0xf0e0c0, 0x1a1a1a, "feathers stripes"],
  ["petutah", "your Utahraptor", "R", 5, 0xf0f0f8, 0xffffff, 0x4a8ad8, "feathers"],
  ["petdeinon", "your Deinonychus", "R", 3, 0x2a7ad8, 0xe0f0ff, 0xffffff, "feathers"],
  ["petdromaeo", "your Dromaeosaurus", "R", 1.8, 0x8ad83a, 0xf0ffd8, 0xff3a5a, "feathers crest2"],
  // Redwood Valley: Therizinosaurus (with the longest claws of any animal ever!) and Iguanodon (with spiky thumbs)
  ["therizino", "Therizinosaurus", "H", 9.5, 0x8a6a4a, 0xd8c8a8, 0x3a2a1a, "longarms feathers smallhead longneck"],
  ["iguano", "Iguanodon", "H", 10, 0x6a7a5a, 0xc8d0b0, 0x4a4a3a, "thumbs"],
  // Grand Isle's giants: the biggest dinosaur that ever lived, 34 metres long!
  ["giga", "Titanosaurus", "S", 34, 0x8a7a68, 0xc8bca8, 0x5a4a3a, "longneck bump"],
  // Owen's three raptors (a team of their own, with orange stripes)
  ["owenraptor", "Owen's raptor", "R", 3.4, 0x5a6a7a, 0xd8dce0, 0xff8a2a, "feathers stripes"],
  // Pterosaurs fly, so they are built by a builder of their own (makeFlyer in scene.js)
  ["ptero", "Pteranodon", "F", 3, 0x8a7a6a, 0xd8ccb8, 0xd8442e, ""],
];
// How much bigger every dinosaur is drawn than its size in metres (1 = just as it says)
const BIG = 1;
const SPECIES = {};
for (const row of ROWS) {
  SPECIES[row[0]] = { name: row[1], plan: row[2], size: row[3], a: row[4], b: row[5], c: row[6], feats: row[7].split(" ").filter(Boolean), diet: ["compy", "dilo", "raptor", "rex", "ptero", "pet", "pet1", "pet2", "pet3", "petcompy", "petrex", "petptero", "petdilo", "allo", "carno", "bary", "troodon", "nanuq", "ovi", "spino", "cerato", "pettitan", "phantom", "nightfang", "thorn", "brute", "skyclaw", "sailclaw", "eclipse", "owenraptor", "pyro", "atroci", "utah", "deinon", "dromaeo", "petpyro", "petatroci", "petutah", "petdeinon", "petdromaeo"].includes(row[0]) ? "meat" : "plants" };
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
  // The Oviraptor mothers in their pen ("mother" = sits on its nest, but pecks you if you take an egg)
  { kind: "ovi", count: 5, at: { x: OVI_PEN.x, z: OVI_PEN.z, r: 7 }, walk: 1.4, run: 6.5, act: "mother" },
  { kind: "dilo", count: 3, at: MARSH, walk: 1.8, run: 6, act: "spitter" },
  { kind: "raptor", count: 3, at: WOODS, walk: 2.2, run: 8.8, act: "hunter" },
  // (This second pack comes prowling near your tree when it is dark)
  { kind: "raptor", count: 3, at: { x: 135, z: -150, r: 40 }, night: { x: 25, z: -55, r: 40 }, walk: 2.2, run: 8.8, act: "hunter" },
  { kind: "rex", count: 1, at: RIDGE, walk: 3, run: 7.6, act: "hunter" },
  // Big hunters. "bite" is how much they hurt, "reach" how far they can bite, "hp" how many spear jabs see them off.
  { kind: "allo", count: 2, at: { x: -130, z: -110, r: 45 }, walk: 2.4, run: 7.8, act: "hunter", bite: 22, reach: 3.6, hp: 4 },
  { kind: "carno", count: 1, at: { x: 110, z: 95, r: 50 }, walk: 2.6, run: 9.6, act: "hunter", bite: 16, reach: 3, hp: 3 },
  // The Tundra
  { kind: "pachyrhino", count: 3, at: { x: BIOMES.tundra.x + 30, z: BIOMES.tundra.z + 20, r: 50 }, walk: 1.4, run: 6.5, act: "grumpy" },
  { kind: "edmonto", count: 4, at: { x: BIOMES.tundra.x - 30, z: BIOMES.tundra.z + 40, r: 55 }, walk: 1.8, run: 6, act: "shy" },
  { kind: "troodon", count: 3, at: { x: BIOMES.tundra.x + 10, z: BIOMES.tundra.z - 50, r: 50 }, walk: 2.4, run: 9, act: "hunter", bite: 7, reach: 1.6 },
  { kind: "nanuq", count: 1, at: { x: BIOMES.tundra.x, z: BIOMES.tundra.z, r: 80 }, walk: 2.4, run: 8, act: "hunter", bite: 18, reach: 2.8, hp: 3 },
  // The Desert
  { kind: "proto", count: 5, at: { x: BIOMES.desert.x - 20, z: BIOMES.desert.z - 30, r: 60 }, walk: 1.6, run: 6.5, act: "shy" },
  { kind: "ovi", count: 4, at: { x: BIOMES.desert.x + 30, z: BIOMES.desert.z - 10, r: 55 }, walk: 2, run: 7.5, act: "thief" },
  { kind: "spino", count: 1, at: { x: OASIS.x, z: OASIS.z, r: OASIS.r + 25 }, walk: 2, run: 7.4, act: "hunter", bite: 26, reach: 4, hp: 5 },
  // The Volcano Lands
  // The Phantom Rex prowls the Volcano Lands. It hunts at night, and naps in the daytime.
  { kind: "phantom", count: 1, at: { x: BIOMES.volcano.x + 10, z: BIOMES.volcano.z - 40, r: 70 }, walk: 2.4, run: 9.4, act: "hunter", bite: 45, reach: 5, hp: 8 },
  // ----- The hybrids -----
  // Nightfang sleeps on Rex Ridge's far side all day, and at night it comes prowling through the forest
  { kind: "nightfang", count: 1, at: { x: -165, z: -95, r: 35 }, night: { x: 45, z: -85, r: 50 }, walk: 2.4, run: 10, act: "hunter", bite: 24, reach: 2.4, hp: 5 },
  // The Thorn Rex escaped from the Genetics Lab, and never went far
  { kind: "thorn", count: 1, at: Object.assign(parkSpot(262, 70), { r: 35 }), walk: 2, run: 8, act: "hunter", bite: 22, reach: 3, hp: 5 },
  // The Brute Rex stomps about in the snow and fog of the Tundra
  { kind: "brute", count: 1, at: { x: BIOMES.tundra.x - 25, z: BIOMES.tundra.z - 25, r: 75 }, walk: 2, run: 7.2, act: "hunter", bite: 50, reach: 6, hp: 10 },
  // A pack of Skyclaws nests just outside the crack in the Great Aviary
  { kind: "skyclaw", count: 3, at: { x: AVIARY.x + Math.cos(AVIARY.crack) * (AVIARY.r + 28), z: AVIARY.z + Math.sin(AVIARY.crack) * (AVIARY.r + 28), r: 25 }, walk: 2.2, run: 9, act: "hunter", bite: 8, reach: 1.8, hp: 2 },
  // Two Sailclaws hunt round Mirror Lake
  { kind: "sailclaw", count: 2, at: { x: LAKE.x + 8, z: LAKE.z, r: LAKE.r + 25 }, walk: 2.2, run: 9.5, act: "hunter", bite: 12, reach: 2, hp: 3 },
  { kind: "spiketops", count: 2, at: { x: MEADOW.x + 20, z: MEADOW.z + 55, r: 35 }, walk: 1.3, run: 5, act: "grumpy" },
  { kind: "clubneck", count: 2, at: { x: BIOMES.desert.x - 40, z: BIOMES.desert.z + 40, r: 50 }, walk: 1.4, run: 1.4, act: "calm" },
  // The Eclipse Rex lurks in the valley by the Gyrosphere Station. (You're safe inside a gyrosphere!)
  { kind: "eclipse", count: 1, at: Object.assign(parkSpot(335, -70), { r: 40 }), walk: 2.6, run: 10, act: "hunter", bite: 55, reach: 5.5, hp: 12 },
  // ----- Redwood Valley -----
  { kind: "therizino", count: 2, at: Object.assign(redwoodSpot(430, -30), { r: 50 }), walk: 1.4, run: 5, act: "grumpy" },
  { kind: "iguano", count: 5, at: Object.assign(redwoodSpot(400, 30), { r: 55 }), walk: 1.8, run: 6, act: "shy" },
  // ----- The new kinds of raptor -----
  { kind: "pyro", count: 3, at: { x: penOf("pyro").x, z: penOf("pyro").z, r: 17 }, pen: "pyro", walk: 2.2, run: 9, act: "hunter", bite: 7, reach: 1.6 },
  { kind: "atroci", count: 3, at: { x: penOf("atroci").x, z: penOf("atroci").z, r: 17 }, pen: "atroci", walk: 2.2, run: 9.2, act: "hunter", bite: 7, reach: 1.6 },
  { kind: "utah", count: 2, at: { x: penOf("utah").x, z: penOf("utah").z, r: 17 }, pen: "utah", walk: 2.4, run: 8.6, act: "hunter", bite: 14, reach: 2.4, hp: 3 },
  { kind: "deinon", count: 3, at: { x: penOf("deinon").x, z: penOf("deinon").z, r: 17 }, pen: "deinon", walk: 2.2, run: 8.8, act: "hunter", bite: 9, reach: 1.8, hp: 2 },
  { kind: "dromaeo", count: 4, at: { x: penOf("dromaeo").x, z: penOf("dromaeo").z, r: 17 }, pen: "dromaeo", walk: 2, run: 9, act: "hunter", bite: 5, reach: 1.4 },
  // ----- Dinoville on the mainland (each herd only appears once the trucks have brought some there) -----
  { kind: "brach", count: 4, at: { x: SANCTUARY.x, z: SANCTUARY.z, r: SANCTUARY.r - 15 }, walk: 1.5, run: 1.5, act: "calm", town: true },
  { kind: "tri", count: 4, at: { x: SANCTUARY.x - 40, z: SANCTUARY.z + 20, r: 60 }, walk: 1.4, run: 4, act: "calm", town: true },
  { kind: "steg", count: 3, at: { x: SANCTUARY.x + 40, z: SANCTUARY.z - 20, r: 60 }, walk: 1.2, run: 3, act: "calm", town: true },
  { kind: "anky", count: 2, at: { x: SANCTUARY.x + 30, z: SANCTUARY.z + 40, r: 50 }, walk: 1.1, run: 3, act: "calm", town: true },
  { kind: "para", count: 4, at: { x: SANCTUARY.x - 30, z: SANCTUARY.z - 40, r: 60 }, walk: 1.8, run: 4, act: "calm", town: true },
  { kind: "edmonto", count: 3, at: { x: SANCTUARY.x, z: SANCTUARY.z + 30, r: 70 }, walk: 1.8, run: 4, act: "calm", town: true },
  { kind: "galli", count: 5, at: TOWN_PARK, walk: 2.2, run: 5, act: "calm", town: true },
  { kind: "pachy", count: 3, at: TOWN_PARK, walk: 1.6, run: 4, act: "calm", town: true },
  { kind: "proto", count: 4, at: TOWN_PARK, walk: 1.6, run: 4, act: "calm", town: true },
  { kind: "compy", count: 6, at: { x: TOWN_SQUARE.x, z: TOWN_SQUARE.z, r: 70 }, walk: 1.6, run: 4, act: "calm", town: true },
  { kind: "ovi", count: 3, at: { x: TOWN_SQUARE.x - 100, z: TOWN_SQUARE.z + 60, r: 50 }, walk: 1.6, run: 4, act: "calm", town: true },
  // ----- Grand Isle -----
  { kind: "giga", count: 3, at: GI_VALLEY, walk: 1.3, run: 1.3, act: "calm" },
  { kind: "brach", count: 4, at: { x: GRAND_ISLE.x + 60, z: GRAND_ISLE.z + 120, r: 90 }, walk: 1.5, run: 1.5, act: "calm" },
  { kind: "tri", count: 5, at: { x: GRAND_ISLE.x - 120, z: GRAND_ISLE.z + 180, r: 70 }, walk: 1.4, run: 7, act: "grumpy" },
  { kind: "para", count: 6, at: { x: GI_LAKE.x + 30, z: GI_LAKE.z - 70, r: 60 }, walk: 1.8, run: 5, act: "shy" },
  { kind: "galli", count: 8, at: { x: GI_VALLEY.x + 40, z: GI_VALLEY.z - 40, r: 110 }, walk: 2.4, run: 11, act: "shy" },
  { kind: "steg", count: 3, at: { x: GRAND_ISLE.x + 280, z: GRAND_ISLE.z + 40, r: 60 }, walk: 1.2, run: 3, act: "grumpy" },
  { kind: "anky", count: 2, at: { x: GRAND_ISLE.x - 260, z: GRAND_ISLE.z - 120, r: 60 }, walk: 1.1, run: 3.5, act: "grumpy" },
  { kind: "pachy", count: 3, at: { x: GRAND_ISLE.x + 60, z: GRAND_ISLE.z - 260, r: 60 }, walk: 1.6, run: 7, act: "grumpy" },
  { kind: "rex", count: 2, at: { x: GI_PEAK.x - 40, z: GI_PEAK.z + 150, r: 80 }, walk: 3, run: 7.6, act: "hunter" },
  { kind: "raptor", count: 4, at: GI_JUNGLE, walk: 2.2, run: 8.8, act: "hunter" },
  { kind: "allo", count: 2, at: { x: GRAND_ISLE.x - 250, z: GRAND_ISLE.z + 60, r: 70 }, walk: 2.4, run: 7.8, act: "hunter", bite: 22, reach: 3.6, hp: 4 },
  { kind: "spino", count: 1, at: { x: GI_LAKE.x, z: GI_LAKE.z, r: GI_LAKE.r + 30 }, walk: 2, run: 7.4, act: "hunter", bite: 26, reach: 4, hp: 5 },
  { kind: "anky", count: 2, at: { x: BIOMES.volcano.x + 40, z: BIOMES.volcano.z - 30, r: 50 }, walk: 1.1, run: 3.5, act: "grumpy" },
  { kind: "pachy", count: 3, at: { x: BIOMES.volcano.x + 20, z: BIOMES.volcano.z + 60, r: 45 }, walk: 1.6, run: 7, act: "grumpy" },
  { kind: "cerato", count: 2, at: { x: BIOMES.volcano.x + 50, z: BIOMES.volcano.z + 10, r: 55 }, walk: 2.4, run: 8.8, act: "hunter", bite: 15, reach: 3, hp: 3 },
];

// The really big, scary ones. Your pet Triceratops, T. rex and Dilophosaurus can't scare these off.
// (Only a grown-up Titan Rex can.)
const BOSSES = ["phantom", "nightfang", "thorn", "brute", "eclipse"];
// The ones that shoot glowing sleepy quills
const QUILLERS = ["thorn", "eclipse"];

// Giant locusts: swarms of huge grasshoppers that fly from bush to bush, eating all the berries
const LOCUST_SWARMS = [
  { x: BIOMES.desert.x - 10, z: BIOMES.desert.z + 20 },
  { x: MEADOW.x, z: MEADOW.z - 20 },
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
  oviEgg: { name: "Oviraptor egg" },
  wire: { name: "Electrical wire" },
  cyclonegear: { name: "Cyclone gear" },
  files: { name: "Old park files" },
  pyroEgg: { name: "Pyroraptor egg" },
  atrociEgg: { name: "Atrociraptor egg" },
  utahEgg: { name: "Utahraptor egg" },
  deinonEgg: { name: "Deinonychus egg" },
  dromaeoEgg: { name: "Dromaeosaurus egg" },
  jetwings: { name: "Jet wings" },
  fins: { name: "Turbo fins" },
  shell: { name: "Seashells" },
  ferrychest: { name: "Treasure" },
  crystal: { name: "Glow crystal" },
  keycard: { name: "Lab keycard" },
  titanEgg: { name: "Titan Rex egg" },
  supply: { name: "Supplies" },
  stegEgg: { name: "Stegosaurus egg" },
  diloEgg: { name: "Dilophosaurus egg" },
  // Things from the new lands
  feather: { name: "Feathers" },
  ice: { name: "Ice crystals" },
  frostberry: { name: "Frost berries", food: 12 },
  sandstone: { name: "Sandstone" },
  cactus: { name: "Cactus fruit", food: 12 },
  fossil: { name: "Fossils" },
  obsidian: { name: "Obsidian" },
  firecrystal: { name: "Fire crystal" },
  frostcrystal: { name: "Frost crystal" },
  battery: { name: "Jeep battery" },
  pearl: { name: "Waterfall pearl" },
  glowcap: { name: "Glowcap mushrooms", food: 16 },
  banana: { name: "Bananas", food: 12 },
  idol: { name: "Golden idol" },
  shipwheel: { name: "Ship's wheel" },
  fuel: { name: "Fuel cans" },
  scarer: { name: "Bird scarers" },
  plans: { name: "Tranquilliser plans" },
  flamefeather: { name: "Flame feather" },
  darts: { name: "Sleepy darts" },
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
  wire: { count: 9, back: 400, gives: 1, word: "Pull out some electrical wire" },
  jetwings: { count: 1, back: 99999, gives: 1, word: "Something shiny is wedged in the rock... pull it out!" },
  fins: { count: 1, back: 99999, gives: 1, word: "Take the Turbo fins from the shelf" },
  shell: { count: 14, back: 500, gives: 1, word: "Pick up the seashell" },
  ferrychest: { count: 1, back: 99999, gives: 1, word: "Open the ferry's treasure chest" },
  crystal: { count: 4, back: 600, gives: 1, word: "Pick a glow crystal" },
  keycard: { count: 1, back: 99999, gives: 1, word: "Take the keycard (it says HYBRID LAB)" },
  cyclonegear: { count: 1, back: 99999, gives: 1, word: "Take the cyclone gear (a storm suit, goggles and boots)" },
  pyroEgg: { count: 1, back: 500, gives: 1, word: "Take the Pyroraptor egg" },
  atrociEgg: { count: 1, back: 500, gives: 1, word: "Take the Atrociraptor egg" },
  utahEgg: { count: 1, back: 500, gives: 1, word: "Take the Utahraptor egg" },
  deinonEgg: { count: 1, back: 500, gives: 1, word: "Take the Deinonychus egg" },
  dromaeoEgg: { count: 1, back: 500, gives: 1, word: "Take the Dromaeosaurus egg" },
  titanEgg: { count: 1, back: 99999, gives: 1, word: "Take the glowing hybrid egg" },
  supply: { count: 3, back: 600, gives: 1, word: "Open the supply crate" },
  oviEgg: { count: 5, back: 360, gives: 1, word: "Take an Oviraptor egg (the mothers won't like it!)" },
  feather: { count: 30, back: 300, gives: 1, word: "Pick up the feather" },
  ice: { count: 18, back: 400, gives: 1, word: "Chip off an ice crystal" },
  frostberry: { count: 16, back: 250, gives: 2, word: "Pick the frost berries" },
  sandstone: { count: 18, back: 400, gives: 1, word: "Pick up the sandstone" },
  cactus: { count: 16, back: 250, gives: 1, word: "Pick a cactus fruit" },
  dig: { count: 10, back: 99999, gives: 1, word: "Dig here (there's an X in the sand)" },
  obsidian: { count: 16, back: 400, gives: 1, word: "Pick up the obsidian" },
  firecrystal: { count: 1, back: 99999, gives: 1, word: "Take the Fire crystal" },
  frostcrystal: { count: 1, back: 99999, gives: 1, word: "Take the Frost crystal" },
  battery: { count: 1, back: 99999, gives: 1, word: "Take the old jeep battery" },
  pearl: { count: 1, back: 99999, gives: 1, word: "Pick up the shining pearl" },
  glowcap: { count: 8, back: 300, gives: 2, word: "Pick the glowing mushrooms" },
  banana: { count: 16, back: 240, gives: 3, word: "Pick the bananas" },
  idol: { count: 1, back: 99999, gives: 1, word: "Take the golden idol" },
  treasure: { count: 1, back: 99999, gives: 1, word: "Open the old treasure chest" },
  fuel: { count: 2, back: 99999, gives: 1, word: "Take the fuel can" },
  plans: { count: 1, back: 99999, gives: 1, word: "Open the filing cabinet" },
  flamefeather: { count: 3, back: 900, gives: 1, word: "Pick up the glowing Flame feather" },
};

// ----- Things you can make at your workbench -----
// "needs" is what it costs. Tools are yours to keep. Parts get built on to your treehouse.
const MAKES = {
  axe:     { name: "Stone axe", type: "tool", needs: { stick: 2, stone: 2, vine: 1 }, what: "Chop down trees for wood (press E at a tree)" },
  spear:   { name: "Spear", type: "tool", needs: { stick: 2, stone: 1, vine: 2 }, what: "Jab at dinosaurs with Space, and spear fish in the lake" },
  // A "kit" can be made again and again: each time it puts things in your bag
  flares:  { name: "Flares (makes 3)", type: "kit", gives: { flare: 3 }, needs: { stick: 1, vine: 2, stone: 1 }, what: "Press X to throw one. It burns bright red for 25 seconds. Hunters go to look at it instead of chasing you, and small dinosaurs and pterosaurs keep away" },
  // Things you need to get into the new lands
  coat:    { name: "Warm coat", type: "tool", needs: { feather: 6, vine: 3, stick: 2 }, what: "A cosy coat of feathers. Now you can go into the freezing Tundra (north, beyond Rex Ridge)" },
  flask:   { name: "Water flask", type: "tool", needs: { ice: 2, wood: 2, vine: 2 }, what: "Melted ice in a wooden flask. Now you can cross the baking Desert (east, beyond Mirror Lake)" },
  boots:   { name: "Lava boots", type: "tool", needs: { sandstone: 4, vine: 2, wood: 2 }, what: "Thick stone-soled boots. Now you can walk on the hot rocks of the Volcano Lands (south-west)" },
  shovel:  { name: "Shovel", type: "tool", needs: { stick: 2, stone: 2, vine: 1 }, what: "Dig up fossils wherever you see an X in the desert sand" },
  scarer:  { name: "Bird scarer", type: "kit", gives: { scarer: 1 }, needs: { wood: 3, vine: 2, scrap: 2 }, what: "A pole with shiny spinning blades. Press B to put it up anywhere on the ground: pterosaurs won't attack you anywhere near it" },
  tranq:   { name: "Tranquilliser gun", type: "tool", needs: { plans: 1, scrap: 3, wood: 2, rope: 1 }, what: "Built from the old plans. Press Z to fire a sleepy dart: any dinosaur it hits falls fast asleep for a while (big hunters need two darts)" },
  darts:   { name: "Sleepy darts (makes 4)", type: "kit", gives: { darts: 4 }, needs: { feather: 2, stick: 1, berry: 2 }, what: "Feathered darts dipped in sleepy berry juice, for your tranquilliser gun" },
  flamespear: { name: "Flaming spear", type: "tool", tool: "spear", needs: { flamefeather: 1, vine: 1, stick: 1 }, what: "Tie the Flame feather to your spear, and its tip bursts into flames! Every hit burns: hunters get hurt more, and any dinosaur you hit runs away from the fire (even the T. rex!). It lights up the dark, too" },
  obspear: { name: "Obsidian spear", type: "tool", needs: { obsidian: 3, stick: 2, vine: 2 }, what: "A spear with a razor-sharp black glass tip. Every jab counts double" },
  torch:   { name: "Torch", type: "tool", needs: { stick: 1, vine: 1, wood: 1 }, what: "Press T to light it. Little dinosaurs are scared of fire" },
  fire:    { name: "Cooking fire", type: "part", needs: { stone: 4, wood: 3 }, what: "Cooks fish and eggs into big meals" },
  lookout: { name: "Lookout", type: "part", needs: { wood: 8, vine: 4 }, what: "A crow's nest high in the tree. Your map shows every dinosaur" },
  nest:    { name: "Nest box", type: "part", needs: { wood: 6, vine: 4, berry: 6 }, what: "Put a raptor egg in it to hatch a pet of your own" },
  horn:    { name: "Great horn", type: "part", needs: { wood: 6, vine: 3, tooth: 1 }, what: "Press H anywhere to blow it. Every hunter nearby runs away" },
  // Extensions: bigger new parts that reach out from your tree
  yard:    { name: "Raptor training yard", type: "part", needs: { wood: 8, stone: 4, rope: 2, scrap: 2, whistle: 1 }, what: "A fenced yard at the foot of your tree. Train your grown-up raptors there to learn new tricks" },
  bridge:  { name: "Rope bridge and hatchery", type: "part", needs: { wood: 10, vine: 4, rope: 3 }, what: "A bridge to the next tree, and a deck with three more nest boxes. Raise a whole pack of raptors!" },
};
const MAX_PETS = 22;          // (no more than 22 pets in all: up to 4 raptors, and up to 2 of each other kind)

// The kinds of pet you can hatch. "egg" is what you carry home, "eats" is what babies eat,
// and "power" is what a grown-up one does for you.
const PET_KINDS = {
  raptor: { name: "raptor", egg: "egg", max: 4, eats: ["fish", "meal", "egg", "berry"], names: ["Pip", "Scamper", "Nibbles", "Dash", "Fang", "Zip", "Claw", "Swift"],
    power: "It guards you from Compsognathus and raptors, and it can learn tricks in a training yard" },
  compy: { name: "Compsognathus", egg: "compyEgg", max: 2, eats: ["fish", "meal", "egg", "berry"], names: ["Peanut", "Tiny", "Button", "Squeak"],
    power: "It sniffs out berries and brings them to you" },
  galli: { name: "Gallimimus", egg: "galliEgg", max: 2, eats: ["berry", "frostberry", "cactus"], names: ["Zoom", "Sprint", "Breeze", "Rocket"],
    power: "You can ride it! Press E beside it to climb on. It runs faster than any raptor" },
  para: { name: "Parasaurolophus", egg: "paraEgg", max: 2, eats: ["berry", "frostberry", "cactus"], names: ["Toot", "Honker", "Melody", "Bugle"],
    power: "It hears hunters coming and honks a warning, and while it is with you your map shows where they are" },
  tri: { name: "Triceratops", egg: "triEgg", max: 2, eats: ["berry", "frostberry", "cactus"], names: ["Tank", "Boulder", "Horns", "Brick"],
    power: "Your bodyguard: it charges at any hunter that comes for you, even the T. rex" },
  rex: { name: "T. rex", egg: "rexEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Chomper", "Rumble", "Thunder", "Biscuit"],
    power: "When a hunter comes for you, it gives a mighty ROAR, and every hunter nearby runs away (all except the wild T. rex)" },
  ptero: { name: "Pteranodon", egg: "pteroEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Sky", "Swoop", "Glider", "Beaky"], flies: true,
    power: "It flies over your head and spots everything: your map shows every dinosaur near you" },
  brach: { name: "Brachiosaurus", egg: "brachEgg", max: 2, eats: ["berry", "frostberry", "cactus"], names: ["Stretch", "Lofty", "Gentle", "Treetop"],
    power: "A gentle giant: it snaps branches off the treetops and brings you wood and vines" },
  steg: { name: "Stegosaurus", egg: "stegEgg", max: 2, eats: ["berry", "frostberry", "cactus"], names: ["Spike", "Plates", "Thwack", "Pebble"],
    power: "Its spiky tail whacks any Compsognathus, spitter or raptor that comes too close" },
  dilo: { name: "Dilophosaurus", egg: "diloEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Frilly", "Spitz", "Squirt", "Zippy"],
    power: "It spreads its frill and spits in the eyes of any hunter that chases you (except the T. rex), so it runs away" },
  titan: { name: "Titan Rex", egg: "titanEgg", max: 1, eats: ["fish", "meal", "egg"], names: ["Titan", "Thunderclaw", "Goliath", "Doom"],
    power: "It is the strongest dinosaur on the island! Its roar scares off EVERY hunter (even the wild T. rex), it charges at anything that comes for you, and you can ride it faster than anything" },
  pyro: { name: "Pyroraptor", egg: "pyroEgg", max: 2, eats: ["fish", "meal", "egg", "berry"], names: ["Ember", "Blaze", "Sparky", "Cinder"],
    power: "A raptor that learns tricks. At night, its bright red feathers make hunters keep their distance" },
  atroci: { name: "Atrociraptor", egg: "atrociEgg", max: 2, eats: ["fish", "meal", "egg", "berry"], names: ["Tiger", "Shadow", "Prowl", "Stripe"],
    power: "A raptor that learns tricks. It's a brilliant tracker: while it's with you, your map shows hunters nearby" },
  utah: { name: "Utahraptor", egg: "utahEgg", max: 2, eats: ["fish", "meal", "egg"], names: ["Bigfoot", "Avalanche", "Snowy", "Titan"],
    power: "The biggest raptor of all, and it learns tricks. When it's grown up you can RIDE it (press E beside it)" },
  deinon: { name: "Deinonychus", egg: "deinonEgg", max: 2, eats: ["fish", "meal", "egg", "berry"], names: ["Sickle", "Bluebell", "Hook", "Ace"],
    power: "A raptor that learns tricks. Every morning it brings you feathers it has found" },
  dromaeo: { name: "Dromaeosaurus", egg: "dromaeoEgg", max: 2, eats: ["fish", "meal", "egg", "berry"], names: ["Pickle", "Zippy", "Chirp", "Nipper"],
    power: "A small, speedy raptor that learns tricks. It snaps at giant locusts, so swarms keep away from you" },
  ovi: { name: "Oviraptor", egg: "oviEgg", max: 2, eats: ["berry", "banana", "fish", "egg"], names: ["Omelette", "Squawk", "Nugget", "Pecky"],
    power: "It pecks about in the bushes and brings you berries and bananas" },
};
const EGG_ORDER = ["egg", "compyEgg", "galliEgg", "paraEgg", "triEgg", "rexEgg", "pteroEgg", "brachEgg", "stegEgg", "diloEgg", "oviEgg", "pyroEgg", "atrociEgg", "utahEgg", "deinonEgg", "dromaeoEgg", "titanEgg"];
// ----- Your own hybrids, made in the Secret Hybrid Workshop (under the Hybrid Lab) -----
// The hybrids that already exist can't go in the machine: only ordinary dinosaurs
const HYBRID_KINDS = ["phantom", "nightfang", "thorn", "brute", "skyclaw", "sailclaw", "spiketops", "clubneck", "eclipse", "titan", "pettitan"];
const UNDER_WORKSHOP = { x: -310, z: 228, r: 10 };
function canMix(kind) {
  const sp = SPECIES[kind];
  return !!sp && sp.plan !== "F" && !HYBRID_KINDS.includes(kind) && !/^(pet|hyb)|owenraptor/.test(kind);
}
// A name for a hybrid: the front of one dinosaur's name, and the end of the other's
function hybridName(a, b) {
  const na = SPECIES[a].name.split(" ")[0], nb = SPECIES[b].name.split(" ")[0];
  let front = na.slice(0, Math.ceil(na.length / 2)), back = nb.slice(Math.floor(nb.length / 2)).toLowerCase();
  if (na.toLowerCase().endsWith(back)) back = nb.slice(0, Math.ceil(nb.length / 2)).toLowerCase();     // (both end in "saurus"!)
  if (/[aeiou]$/.test(front) && /^[aeiou]/.test(back)) back = back.slice(1);
  return front + back;
}
function mixColour(a, b) {
  const ca = [(a >> 16) & 255, (a >> 8) & 255, a & 255], cb = [(b >> 16) & 255, (b >> 8) & 255, b & 255];
  return (Math.round((ca[0] + cb[0]) / 2) << 16) | (Math.round((ca[1] + cb[1]) / 2) << 8) | Math.round((ca[2] + cb[2]) / 2);
}
// Make a hybrid real: its look, its egg, and what it can do as your pet. h = { id, a, b, name }
// (a gives the body; b gives the head, colours and features. It gets the powers of both!)
function registerHybrid(h) {
  const A = SPECIES[h.a], B = SPECIES[h.b];
  if (!A || !B) return;
  const feats = A.feats.concat(B.feats.filter(function (f) { return !A.feats.includes(f); }));
  const row = { name: h.name, plan: A.plan, size: Math.min(14, Math.max(A.size, B.size) * 0.85), a: mixColour(A.a, B.a), b: A.b, c: B.c, feats: feats, diet: A.diet === "meat" || B.diet === "meat" ? "meat" : "plants" };
  SPECIES[h.id] = row;
  SPECIES["pet" + h.id] = Object.assign({}, row, { name: "your " + h.name, size: Math.min(7, row.size * 0.7) });
  ITEMS[h.id + "Egg"] = { name: h.name + " egg" };
  const pa = PET_KINDS[h.a], pb = PET_KINDS[h.b];
  const eats = row.diet === "meat" ? ["fish", "meal", "egg", "berry"] : ["berry", "frostberry", "cactus"];
  const powers = [pa ? pa.power : "", pb ? pb.power : ""].filter(Boolean);
  PET_KINDS[h.id] = { name: h.name, egg: h.id + "Egg", max: 1, eats: eats, parents: [h.a, h.b], names: [h.name.slice(0, 5) + "y", "Mixy", "Spliced", "Patch"],
    power: "Your very own hybrid: part " + A.name + ", part " + B.name + "!" + (powers.length ? " It has the powers of both. " + powers.join(". ") : " It's tough, and it follows you everywhere") };
  if (!EGG_ORDER.includes(h.id + "Egg")) EGG_ORDER.splice(EGG_ORDER.length - 1, 0, h.id + "Egg");
}
function registerHybrids(list) {
  (list || []).forEach(registerHybrid);
}
// Is this pet of a kind (or a hybrid with a parent of that kind)? Hybrids get both parents' powers.
function petIs(p, kind) {
  if (!p) return false;
  if (p.kind === kind) return true;
  const pk = PET_KINDS[p.kind];
  return !!(pk && pk.parents && pk.parents.includes(kind));
}
function eggKind(egg) {
  return Object.keys(PET_KINDS).find(function (kind) { return PET_KINDS[kind].egg === egg; });
}

// What your raptors learn in the training yard, one trick at a time
// ----- Decorations -----
// Things to make your treehouse look nice. Each one has its own place in (or round) your treehouse.
const DECOR = {
  pots:      { name: "Flower pots", needs: { berry: 3, stone: 2, stick: 1 }, what: "Pots of bright flowers round the edge of your deck" },
  rug:       { name: "Cosy rug", needs: { vine: 4, feather: 2 }, what: "A soft, stripy rug for the floor of your hut" },
  shelf:     { name: "Bookshelf", needs: { wood: 4, stick: 2 }, what: "A bookshelf for your hut, full of books about dinosaurs" },
  chimes:    { name: "Wind chimes", needs: { stick: 2, scrap: 1, vine: 1 }, what: "Wind chimes by your door. They tinkle in the breeze, and Compsognathus hate the sound: they keep away from your tree" },
  lights:    { name: "Fairy lights", needs: { scrap: 2, vine: 3 }, what: "Little coloured lights round the top of your hut walls. They glow at night, and keep the night-time raptors away from your tree" },
  icedino:   { name: "Ice dinosaur", needs: { ice: 3 }, what: "A sparkling dinosaur carved from Tundra ice. Pterosaurs think it's a monster, and won't swoop anywhere near your tree" },
  cactuspot: { name: "Cactus in a pot", needs: { cactus: 2, stone: 1 }, what: "A prickly little Desert cactus, in a pot by your door. Dilophosaurus keep away from its prickles" },
  obsdino:   { name: "Obsidian statue", needs: { obsidian: 3 }, what: "A shiny black statue of a T. rex. Big hunters (even the real T. rex) think it's a rival, and keep away from your tree" },
  lavalamp:  { name: "Lava lamp", needs: { obsidian: 1, sandstone: 1, scrap: 1 }, what: "A glowing lamp with blobs of lava bubbling up and down inside" },
  fossilwall: { name: "Fossil on the wall", needs: { fossil: 1, wood: 1 }, what: "One of your fossils, on a wooden plaque on the wall of your hut" },
  pearllamp: { name: "Pearl lamp", needs: { pearl: 1, scrap: 1, vine: 1 }, what: "The Waterfall pearl in a little hanging lamp by your door. It glows softly at night" },
  idolstand: { name: "Golden idol", needs: { idol: 1, stone: 3 }, what: "The golden idol from the Old Stone Temple, on a stone stand on your deck" },
  shells:    { name: "Seashell garland", needs: { shell: 6, vine: 2 }, what: "A string of pretty seashells from Rainbow Reef, hung along your railing" },
  glowjar:   { name: "Glow crystal jar", needs: { crystal: 2, scrap: 1 }, what: "Glow crystals from the Glowing Grotto, in a jar by your door. They shine blue all night" },
  wheel:     { name: "Ship's wheel", needs: { shipwheel: 1, wood: 1 }, what: "The wheel from the shipwreck, fixed to your railing. Ahoy!" },
};

// The fossil museum is a room too
// The Metal Dome: a shiny new part of your treehouse, built with the upgraded workbench (it costs nothing!)
ROOMS_UP.push({ id: "dome", name: "Metal Dome", a: 1.62, far: 21, r: 6.6, hut: 5.6, wall: 0xc8d0d8, needs: {}, tool: "bench2", what: "A gleaming metal dome in the next tree, with glowing portholes, a radio antenna, and a hologram computer inside that keeps track of your adventures" });
ROOMS_UP.push({ id: "museum", name: "Fossil museum", a: 2.75, wall: 0xe8e0d0, needs: { wood: 10, vine: 3, sandstone: 3 }, what: "A room for the fossils you dig up in the desert. Every fossil goes on show" });
for (const room of ROOMS_UP) {
  room.x = Math.cos(room.a) * (room.far || ROOM_FAR);
  room.z = Math.sin(room.a) * (room.far || ROOM_FAR);
}
for (const id in DECOR) MAKES[id] = { name: DECOR[id].name, type: "deco", needs: DECOR[id].needs, what: DECOR[id].what };
MAKES.lamp = { name: "Crystal lamp", type: "part", needs: { firecrystal: 1, frostcrystal: 1, scrap: 2 }, what: "The Fire crystal and the Frost crystal, together in a lamp on top of your treehouse. It glows for the whole island to see" };

// The rooms can be made at your workbench too
for (const room of ROOMS_UP) MAKES[room.id] = { name: room.name, type: "part", needs: room.needs, what: room.what, tool: room.tool };
// The workbench upgrade: made from the old park files you find on Lost Park Main Street (and nothing else)
MAKES.bench2 = { name: "Workbench upgrade", type: "tool", needs: { files: 1 }, what: "Use the old park files to fit your workbench with the park's high-tech tools. Then you can build the Metal Dome" };
MAKES.barn = { name: "Dino barn", type: "part", needs: { wood: 14, stone: 6, rope: 2 }, what: "A big barn beside your tree. Lock all your dinosaurs in for the night, and they sleep safe and sound" };

const TRICKS = [
  "",
  "STAY. Press R to tell your raptors to stay where they are, and R again to call them back",
  "FETCH. It brings you sticks, stones, vines and berries that it finds",
  "GO GET THEM. Press G to send your trained raptors after the nearest dangerous dinosaur",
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
  "Collect 6 feathers. Dinosaurs drop them in Sunny Meadow (west) and the Raptor Woods (north-east)",
  "Make a Warm coat at your workbench",
  "Go into the Tundra: it is north, beyond Rex Ridge. Follow the snow!",
  "Collect 3 ice crystals in the Tundra (they glitter blue on the snow)",
  "Make a Water flask from the ice",
  "Go into the Desert: it is east, beyond Mirror Lake",
  "Make a Shovel, and dig up 3 fossils where you see an X in the desert sand",
  "Collect 4 sandstone in the Desert, and make Lava boots",
  "Go into the Volcano Lands: they are south-west, beyond the old Ranger Station",
  "Collect 3 obsidian (shiny black rock) in the Volcano Lands, and make an Obsidian spear",
  "Climb the Volcano and take the Fire crystal from the edge of its crater",
  "Find the Ice Cave in the Tundra, and take the Frost crystal",
  "Build the Crystal lamp on your treehouse",
  "Build the Fossil museum, and put at least 5 fossils on show",
  "Explore the Old Science Lab (south-west of your tree, in the forest). Find the jeep battery and 2 fuel cans",
  "Fix the broken-down jeep at the Old Ranger Station, and go for a drive",
  "Make a Bird scarer at your workbench, and put it up somewhere (press B)",
  "Find the plans in the Broken Ranger Outpost (north-east of your tree), make a Tranquilliser gun and some darts, and put a dinosaur to sleep",
  "Hatch a pet (any egg, in a nest box)",
  "Decorate your treehouse: make 4 decorations at your workbench (look at the bottom of the list)",
  "Visit all four new places: Whispering Waterfall, Glowcap Grove, the Old Stone Temple and Shipwreck Cove",
  "Climb to the top of Rex Ridge and find the old radio tower",
  "Fix the radio (it needs 3 scrap metal and 1 old rope), then call for help",
  "Builder Bea lands in your glade the next morning. Bring her 20 wood, 8 vines and 6 stones",
  "Move into your Grand Treehouse: climb the new spiral stairs on your deck",
  "Live on the island for 10 nights",
];


// ----- The broken-down monorail -----
// Long ago a monorail ran across the north of the island, on a track high up on concrete pillars.
// Now its three stations are falling apart... but there is electrical wire to be found in them.
const MONORAIL = [
  { id: "west", name: "Old Monorail: West Station", x: -110, z: -62 },
  { id: "middle", name: "Old Monorail: Middle Station", x: -32, z: -74 },
  { id: "east", name: "Old Monorail: East Station", x: 36, z: -82 },
  Object.assign({ id: "park", name: "Old Monorail: Park Station" }, parkSpot(285, 0)),
];
const MONO_R = 11;           // how big each station is
const MONO_UP = 8;           // how high the track is above the ground
// The way each station faces (along the track)
MONORAIL.forEach(function (st, n) {
  const a = MONORAIL[Math.max(0, n - 1)], b = MONORAIL[Math.min(MONORAIL.length - 1, n + 1)];
  st.turn = Math.atan2(b.z - a.z, b.x - a.x);
});
// The pillars along the track, from one end to the other (the stations are pillars too).
// "top" is how high the top of each pillar is.
const MONO_SPOTS = (function () {
  const first = MONORAIL[0], last = MONORAIL[MONORAIL.length - 1];
  const route = [{ x: first.x - Math.cos(first.turn) * 28, z: first.z - Math.sin(first.turn) * 28 }].concat(MONORAIL, [{ x: last.x + Math.cos(last.turn) * 28, z: last.z + Math.sin(last.turn) * 28 }]);
  const spots = [];
  for (let n = 0; n < route.length - 1; n++) {
    const a = route[n], b = route[n + 1];
    const count = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 14);
    for (let k = 0; k < count; k++) spots.push({ x: a.x + (b.x - a.x) * k / count, z: a.z + (b.z - a.z) * k / count, station: k === 0 && n >= 1 ? n - 1 : -1 });
  }
  spots.push({ x: route[route.length - 1].x, z: route[route.length - 1].z, station: -1 });
  spots.forEach(function (s) { s.top = groundAt(s.x, s.z) + MONO_UP; });
  return spots;
})();
const MONO_RAIL = 0.73;      // how far the top of the rail is above the top of a pillar
// What it takes to fix the monorail
const MONO_FIX = { wire: 6, scrap: 6, stone: 20, wood: 12, rope: 2 };
// The points along the track from one station to another (for the train to ride along)
function monoPath(from, to) {
  const ia = MONO_SPOTS.findIndex(function (s) { return s.station === from; });
  const ib = MONO_SPOTS.findIndex(function (s) { return s.station === to; });
  const path = [];
  const step = ia < ib ? 1 : -1;
  for (let n = ia; n !== ib + step; n += step) path.push({ x: MONO_SPOTS[n].x, y: MONO_SPOTS[n].top + MONO_RAIL, z: MONO_SPOTS[n].z });
  return path;
}
// Is a spot close to the monorail track? (No trees grow under it.)
function nearMonorail(x, z, wide) {
  for (let n = 0; n < MONORAIL.length - 1; n++) {
    const a = MONORAIL[n], b = MONORAIL[n + 1];
    const dx = b.x - a.x, dz = b.z - a.z;
    const t = clampN(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), -0.15, 1.15);
    if (Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < wide) return true;
  }
  return false;
}

// ----- Zip line stations -----
// Once you have the Sky Lodge, you can build zip line stations out round the island. Each one is
// a platform high on stilts, with a cable all the way to the Sky Lodge. The further away it is,
// the more it costs, and far ones need electrical wire for the motor that pulls you back up.
const ZIP_HIGH = 9;          // how high a station's platform is
const ZIP_STATIONS = [
  ["Monkey Woods", 60, 4], ["Mirror Lake", 106, 46], ["Oviraptor Pen", -30, 46], ["Sunny Meadow", -96, 26],
  ["Glowcap Grove", -40, -50], ["Whispering Waterfall", 0, -94], ["Spitter Marsh", 38, 92], ["Raptor Woods", 82, -100],
].map(function (row, n) {
  // Find a dry, flat spot near where we'd like it, away from walls, old buildings and the monorail
  const ok = function (x, z) {
    if (groundAt(x, z) < 1.8 || biomeAt(x, z) || blockedAt(x, z, 3)) return false;
    if (RUINS.some(function (r) { return gap({ x: x, z: z }, r) < r.r + 4; })) return false;
    if (MONORAIL.some(function (m) { return gap({ x: x, z: z }, m) < MONO_R + 6; }) || nearMonorail(x, z, 6)) return false;
    return gap({ x: x, z: z }, OVI_PEN) > OVI_PEN.r + 4;
  };
  let spot = { x: row[1], z: row[2] };
  search:
  for (let far = 0; far < 30; far += 3) {
    for (let a = 0; a < 6.28; a += far ? 0.5 : 7) {
      const x = row[1] + Math.cos(a) * far, z = row[2] + Math.sin(a) * far;
      if (ok(x, z)) { spot = { x: x, z: z }; break search; }
    }
  }
  return { id: n, name: row[0], x: spot.x, z: spot.z };
});
// What a station costs: more for ones further from the Sky Lodge
function zipCost(st) {
  const far = Math.hypot(st.x - (HOME.x + LODGE.x), st.z - (HOME.z + LODGE.z));
  const cost = { wood: Math.round(6 + far / 8), stone: Math.round(3 + far / 25), rope: 1 + Math.floor(far / 45) };
  const wire = Math.max(0, Math.round((far - 40) / 25));      // (for the motor that pulls you back up)
  if (wire) cost.wire = wire;
  return cost;
}

// Where the zip line comes down: a spot on dry land about 40 metres out from the lodge
const ZIP_LAND = (function () {
  for (const extra of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) {
    const a = LODGE.a + LODGE_SPOTS.zip[0] + extra;
    const x = LODGE.x + Math.cos(a) * 40, z = LODGE.z + Math.sin(a) * 40;
    if (groundAt(HOME.x + x, HOME.z + z) > 1.2 && !biomeAt(HOME.x + x, HOME.z + z)) return { x: x, z: z };
  }
  return { x: LODGE.x + Math.cos(LODGE.a) * 30, z: LODGE.z + Math.sin(LODGE.a) * 30 };
})();
// Is a spot under the zip line? (No trees grow there, so you can whizz down without hitting leaves.)
function nearZipLine(x, z) {
  const top = lodgeSpot(LODGE_SPOTS.zip[0], LODGE.r);
  const ax = HOME.x + top.x, az = HOME.z + top.z, bx = HOME.x + ZIP_LAND.x, bz = HOME.z + ZIP_LAND.z;
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - dx * t, z - az - dz * t) < 5;
}


// ===== The underground maintenance tunnels =====
// Long ago the park's workers used secret tunnels deep under the island, to get about without
// being eaten. They stretch right across the island: under the forest, the Desert, the Tundra,
// the Volcano Lands and Lost Park. There are only four ways in, each hidden under a rusty hatch...
const UNDER_Y = -40;          // how deep the tunnels are
const TUNNEL_W = 4.6;         // how wide they are (wide enough for your raptors to follow you in!)
const TUNNEL_H = 4.4;         // and how tall
const UNDER_NODES = {
  // The four secret hatches (each has a little room at the bottom of its ladder)
  grove:   { x: GROVE.x + 4, z: GROVE.z + 5, r: 3, hatch: true, where: "under the giant mushrooms of Glowcap Grove" },
  ranger:  { x: RUINS[0].x + 1, z: RUINS[0].z - 1.8, r: 3, hatch: true, where: "under the floor of the Old Ranger Station" },
  visitor: Object.assign(visitorSpot(3.6, 0.6), { r: 3, hatch: true, where: "behind the skeleton in the Visitor Centre" }),
  radio:   { x: RADIO.x + 4.5, z: RADIO.z + 4, r: 3, hatch: true, where: "behind the radio tower, at the top of Rex Ridge" },
  // Crossings and rooms
  hub:       { x: 20, z: -40, r: 9, name: "Central Hub" },
  west:      { x: -60, z: 30, r: 4 },
  north:     { x: -45, z: -110, r: 4 },
  east:      { x: 95, z: -45, r: 4 },
  south:     { x: 20, z: 125, r: 4 },
  parkj:     Object.assign(parkSpot(255, 30), { r: 4 }),
  control:   Object.assign(parkSpot(292, 45), { r: 7, name: "Control Room" }),
  generator: { x: 300, z: 75, r: 9, name: "Generator Room" },
  cold:      { x: -85, z: -300, r: 8, name: "Cold Storage" },
  lab:       { x: -255, z: 165, r: 9, name: "Hybrid Lab" },
  // The Secret Hybrid Workshop: down a hidden ladder, under where the Titan Rex egg was
  workshop:  { x: UNDER_WORKSHOP.x, z: UNDER_WORKSHOP.z, r: UNDER_WORKSHOP.r, name: "Secret Hybrid Workshop", secret: true },
  // The Cyclone Bunker: a room of its own (not joined to the tunnels), with a ladder up to its door
  bunker:    { x: BUNKER.x, z: BUNKER.z, r: BUNKER.r, name: "Cyclone Bunker", bunker: true },
};
const UNDER_LINKS = [["grove", "hub"], ["grove", "west"], ["grove", "north"], ["north", "radio"], ["west", "ranger"], ["west", "lab"], ["hub", "east"],
  ["east", "parkj"], ["parkj", "visitor"], ["parkj", "control"], ["east", "generator"], ["north", "cold"], ["hub", "south"], ["south", "ranger"]];
// The Hybrid Lab's door is locked: you need the keycard from the Control Room
const LAB_DOOR = (function () {
  const lab = UNDER_NODES.lab, w = UNDER_NODES.west;
  const a = Math.atan2(w.z - lab.z, w.x - lab.x);
  return { x: lab.x + Math.cos(a) * (lab.r + 2.5), z: lab.z + Math.sin(a) * (lab.r + 2.5), turn: a };
})();
// How far a spot is from the middle of a tunnel (and how far along it)
function tunnelGap(x, z, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const t = clampN(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
}
// Can you stand here, down in the tunnels?
function underFree(x, z, labOpen) {
  if (!labOpen && Math.hypot(x - LAB_DOOR.x, z - LAB_DOOR.z) < 1.8) return false;
  for (const id in UNDER_NODES) {
    const n = UNDER_NODES[id];
    if (Math.hypot(x - n.x, z - n.z) < n.r - 0.5) return true;
  }
  for (const [a, b] of UNDER_LINKS) {
    if (tunnelGap(x, z, UNDER_NODES[a], UNDER_NODES[b]) < TUNNEL_W / 2 - 0.45) return true;
  }
  return false;
}
// The name of where you are, down in the tunnels
function underPlace(x, z) {
  for (const id in UNDER_NODES) {
    const n = UNDER_NODES[id];
    if (n.name && Math.hypot(x - n.x, z - n.z) < n.r + 1) return n.name;
  }
  return "The maintenance tunnels";
}


// ===== Treetop Dock =====
// A wooden dock out into the sea, next to the Old Boathouse, with a motorboat you can drive
const DOCK = (function () {
  const a = 1.0;
  let r = 150;
  while (r < 400 && groundAt(Math.cos(a) * r, Math.sin(a) * r) > 0.3) r += 1;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r, turn: a, long: 28, wide: 3.4, y: 1.4, name: "Treetop Dock" };
})();
// A spot on the dock: "u" is how far out along it (0 = where the beach ends), "v" how far to the side
function dockSpot(u, v) {
  const t = DOCK.turn;
  return { x: DOCK.x + Math.cos(t) * u - Math.sin(t) * v, z: DOCK.z + Math.sin(t) * u + Math.cos(t) * v };
}
// Are you standing on the dock? (It's T-shaped: a long walkway with a wide end.)
function onDock(x, z) {
  const dx = x - DOCK.x, dz = z - DOCK.z, t = DOCK.turn;
  const u = dx * Math.cos(t) + dz * Math.sin(t), v = -dx * Math.sin(t) + dz * Math.cos(t);
  if (u > -7 && u < DOCK.long && Math.abs(v) < DOCK.wide / 2) return true;
  return u > DOCK.long - 5 && u < DOCK.long && Math.abs(v) < 6;
}

// ===== More Lost Park: the Genetics Lab, the Gondola, and the Gyrosphere Station =====
const GENLAB = Object.assign(parkSpot(252, 112), { w: 18, d: 12, name: "Genetics Lab" });
const GYRO = Object.assign(parkSpot(302, -100), { name: "Gyrosphere Station" });
// The gondola: from a station near the gateway, high over the park, to a station out near the tip
const GONDOLA = {
  a: Object.assign(parkSpot(255, -40), { name: "Gondola Station" }),
  b: Object.assign(parkSpot(405, 25), { name: "Summit Gondola Station" }),
};
// The cable's path: up from the bottom station, over two tall towers, and down to the top station
GONDOLA.path = (function () {
  const a = GONDOLA.a, b = GONDOLA.b;
  const at = function (k, high) { const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; return { x: x, y: groundAt(x, z) + high, z: z }; };
  return [at(0, 8.5), at(0.33, 34), at(0.66, 34), at(1, 8.5)];
})();
