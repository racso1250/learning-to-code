// Nova Squadron: the rule book.
// No drawing in here. This file says how the ships fly, who is in your squadron, and what
// happens in each mission.

// ----- Your fighter -----
const SHIP = {
  slow: 12, cruise: 34, fast: 58, boost: 95,  // speeds, in metres a second
  turn: 1.5,                // how fast it turns (as a turn per second)
  roll: 2.6,
  shields: 100, hull: 100,
  shieldBack: 9,            // how much shield comes back every second (after a short wait)
  laserGap: 0.14,           // seconds between laser shots
  laserSpeed: 260,
  missiles: 6,
  energy: 100,              // boost energy
};

// Colours you can paint your fighter at the start
const PAINTS = [
  { name: "Nova blue", main: 0x3a7ad8, trim: 0xf4f4f4 },
  { name: "Comet white", main: 0xe8ecf0, trim: 0xd8442e },
  { name: "Sunburst", main: 0xffb02a, trim: 0x3a3a48 },
  { name: "Starlight green", main: 0x3aa86a, trim: 0xf4f4f4 },
  { name: "Royal purple", main: 0x8a5ac8, trim: 0xffd23a },
];

// ----- The squadron -----
const WINGMEN = [
  { name: "Captain Rhee", colour: 0xd8442e },
  { name: "Tibs", colour: 0x4aa84a },
];

// ----- The Iron Armada's ships -----
const ENEMIES = {
  raider: { name: "Raider", hp: 3, speed: 38, turn: 1.1, gap: 0.9, range: 230, colour: 0x3a3a44, trim: 0xd8442e },
  hunter: { name: "Hunter", hp: 5, speed: 46, turn: 1.4, gap: 0.6, range: 260, colour: 0x2a2a30, trim: 0xff8a1a },
  drone:  { name: "Target drone", hp: 1, speed: 0, turn: 0, gap: 99, range: 0, colour: 0xffd23a, trim: 0x3a3a48 },
};

// ----- The missions -----
// Each mission has a briefing (shown before it starts), and a list of things to do.
const MISSIONS = [
  {
    name: "First Flight",
    brief: "Welcome to Nova Squadron, pilot! Before we let you near the Iron Armada, show us you can fly.\n\nFly through all 8 glowing rings near the carrier Bright Harbour, then shoot down the 6 yellow target drones.",
    place: { x: 0, y: 0, z: 0 },
  },
  {
    name: "Rocks and Raiders",
    brief: "Raiders from the Iron Armada are hiding in the Whitestone asteroid field, waiting to ambush our supply ships.\n\nFly in with Captain Rhee and Tibs, and shoot down all 10 Raiders. Watch out for the rocks!",
    place: { x: 1800, y: 0, z: -1200 },
  },
  {
    name: "The Long Convoy",
    brief: "Three freighters full of food and medicine are flying to the colony on Halcyon. The Armada wants to stop them.\n\nGuard the freighters until they reach the jump gate. If all three are destroyed, the mission fails.",
    place: { x: -1500, y: 200, z: -1800 },
  },
  {
    name: "The Iron Dreadnought",
    brief: "This is it! The Armada's flagship, the Iron Dreadnought, is heading for Halcyon.\n\nFirst knock out its 4 shield generators (the glowing domes on its back). Then the shields are down: destroy its 3 giant engines. Its gun turrets will shoot at you, and Hunters will chase you. Good luck, pilot!",
    place: { x: 0, y: 0, z: -2600 },
  },
];
