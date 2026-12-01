// Nova Squadron: Ground Force. The rule book.
// No drawing in here: how you move and fight, the Iron Armada's robots, and the four missions.

// ----- You -----
const HERO = {
  walk: 6, run: 10, jump: 7.5,
  health: 100, healBack: 10,         // health comes back slowly, a few seconds after you were last hurt
  shotGap: 0.18, shotSpeed: 90, heatPerShot: 9, coolDown: 28,
  bladeTime: 0.45, bladeReach: 3, bladeHit: 3,
  bombs: 3,
};

// Colours for your armour
const ARMOUR = [
  { name: "Nova blue", main: 0x3a7ad8, trim: 0xf4f4f4 },
  { name: "Ranger green", main: 0x4a8a4a, trim: 0xe8d8a0 },
  { name: "Sunset orange", main: 0xe87a2a, trim: 0x3a3a48 },
  { name: "Snow white", main: 0xe8ecf0, trim: 0x3a7ad8 },
  { name: "Royal purple", main: 0x8a5ac8, trim: 0xffd23a },
];
const BLADE_COLOURS = [0x6af0ff, 0x7aff7a, 0xffd23a, 0xff7ab8];

// ----- The Iron Armada -----
const ROBOTS = {
  trooper: { name: "Iron Trooper", hp: 3, speed: 3.2, range: 34, gap: 2, aim: 0.11 },
  heavy:   { name: "Heavy Trooper", hp: 8, speed: 2.4, range: 38, gap: 1.2, aim: 0.08 },
  turret:  { name: "Sentry turret", hp: 6, speed: 0, range: 46, gap: 2, aim: 0.07 },
};

// ----- The missions -----
// "start" is where you begin, and "look" is the way you face.
const MISSIONS = [
  {
    name: "Touchdown",
    brief: "Welcome to Verdant, a mossy moon of the planet Halcyon. The Iron Armada has built an outpost right where our colonists want to land.\n\nClear it out! Defeat all 6 Iron Troopers at the outpost.",
    start: { x: 0, z: 240 }, look: { x: 0, z: 150 },
  },
  {
    name: "Canyon Rescue",
    brief: "The Armada has locked three colonists in energy cages, deep in Whisper Canyon.\n\nFight your way down the canyon and free all 3 colonists (press E at each cage). Watch out for the sentry turrets on the cliffs!",
    start: { x: 0, z: 125 }, look: { x: 0, z: 0 },
  },
  {
    name: "Power Down",
    brief: "At the end of the canyon is the Armada's robot factory. If we cut its power, it can't build any more troopers.\n\nGet inside the factory yard and destroy its 4 glowing power cores.",
    start: { x: 0, z: -40 }, look: { x: 0, z: -130 },
  },
  {
    name: "The Iron Crawler",
    brief: "The Armada's biggest machine, the Iron Crawler, is rolling out onto the plain. It's a giant tank with a huge cannon, and it drops off troopers as it goes.\n\nDestroy the 3 glowing vents on its sides and back. Keep moving, so its cannon shells can't hit you!",
    start: { x: 0, z: -200 }, look: { x: 0, z: -280 },
  },
];
