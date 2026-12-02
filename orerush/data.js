// ===== Ore Rush: the list of everything in the game =====
// The game itself is in game.js. This file is just lists: blocks, ores, mines, shops and furniture.

const TILE = 32;          // how many pixels wide one block is on the screen
const MINE_W = 50;        // how many blocks wide a mine is
const MINE_DEEP = 110;    // how many blocks deep a mine goes
const SKY = 6;            // how many rows of sky there are above the ground in a mine

// ----- Plain blocks (rock, dirt, sand...). They are worth nothing, you just dig through them -----
// tier: how good your pickaxe must be.  hard: how long it takes to dig.  colour: what it looks like.
const ROCKS = {
  grass:      { name: "Grass",        tier: 1, hard: 0.35, colour: "#7a5232", top: "#5cb848" },
  dirt:       { name: "Dirt",         tier: 1, hard: 0.35, colour: "#7a5232" },
  stone:      { name: "Stone",        tier: 1, hard: 0.8,  colour: "#6c7084" },
  deepstone:  { name: "Deep stone",   tier: 2, hard: 1.0,  colour: "#4f4f5e" },
  sand:       { name: "Sand",         tier: 1, hard: 0.3,  colour: "#e2c27a", top: "#f0d690" },
  sandstone:  { name: "Sandstone",    tier: 1, hard: 0.7,  colour: "#c99a5a" },
  redrock:    { name: "Red rock",     tier: 2, hard: 1.0,  colour: "#a8603a" },
  snow:       { name: "Snow",         tier: 1, hard: 0.3,  colour: "#e4eef8", top: "#ffffff" },
  ice:        { name: "Ice",          tier: 2, hard: 0.9,  colour: "#8ec8e8" },
  permafrost: { name: "Frozen rock",  tier: 3, hard: 1.1,  colour: "#5e7e98" },
  mud:        { name: "Mud",          tier: 1, hard: 0.4,  colour: "#5a4026", top: "#3e8a3a" },
  mossy:      { name: "Mossy stone",  tier: 2, hard: 1.0,  colour: "#4e6a44" },
  jungle:     { name: "Jungle rock",  tier: 3, hard: 1.1,  colour: "#36463a" },
  ash:        { name: "Ash",          tier: 2, hard: 0.5,  colour: "#5e5654", top: "#6e6460" },
  basalt:     { name: "Basalt",       tier: 3, hard: 1.2,  colour: "#3a3034" },
  crystal:    { name: "Crystal rock", tier: 4, hard: 1.1,  colour: "#4a3a72" },
  geode:      { name: "Geode rock",   tier: 5, hard: 1.3,  colour: "#2e2450" },
  bedrock:    { name: "Bedrock",      tier: 99, hard: 99,  colour: "#141418" },
  townground: { name: "Path",         tier: 99, hard: 99,  colour: "#7a5a3a", top: "#5cb848" },
  floor:      { name: "Floor",        tier: 99, hard: 99,  colour: "#8a5a32", top: "#b07a44" },
};

// ----- Ores and treasures. These go in your bag, and you sell them at the Ore Shop -----
// value: coins each.  dots: the colour of the shiny bits.  gem: true for sparkly gems.
const ORES = {
  coal:      { name: "Coal",            tier: 1, value: 3,    dots: "#18181c" },
  copper:    { name: "Copper",          tier: 1, value: 7,    dots: "#e08a4a" },
  iron:      { name: "Iron",            tier: 2, value: 14,   dots: "#d8b8a0" },
  silver:    { name: "Silver",          tier: 3, value: 28,   dots: "#e8eef4" },
  gold:      { name: "Gold",            tier: 3, value: 55,   dots: "#ffd23a" },
  ruby:      { name: "Ruby",            tier: 4, value: 140,  dots: "#ff2a4a", gem: true },
  topaz:     { name: "Topaz",           tier: 2, value: 40,   dots: "#ffb02a", gem: true },
  fossil:    { name: "Dinosaur fossil", tier: 2, value: 85,   dots: "#f4ead0", bone: true },
  coin:      { name: "Ancient coin",    tier: 2, value: 65,   dots: "#e8c040", round: true },
  tusk:      { name: "Mammoth tusk",    tier: 3, value: 110,  dots: "#fff8e8", bone: true },
  frost:     { name: "Frost crystal",   tier: 3, value: 120,  dots: "#bff4ff", gem: true },
  sapphire:  { name: "Sapphire",        tier: 4, value: 170,  dots: "#2a6aff", gem: true },
  amber:     { name: "Amber",           tier: 3, value: 100,  dots: "#ff9a1a", round: true },
  jade:      { name: "Jade",            tier: 4, value: 150,  dots: "#3ad88a", gem: true },
  emerald:   { name: "Emerald",         tier: 5, value: 280,  dots: "#1aff6a", gem: true },
  idol:      { name: "Golden idol",     tier: 4, value: 600,  dots: "#ffe04a", idol: true },
  obsidian:  { name: "Obsidian",        tier: 4, value: 120,  dots: "#0c0c14", gem: true },
  fireopal:  { name: "Fire opal",       tier: 5, value: 360,  dots: "#ff6a1a", gem: true },
  magma:     { name: "Magma gem",       tier: 6, value: 750,  dots: "#ff3a0a", gem: true, glow: true },
  amethyst:  { name: "Amethyst",        tier: 5, value: 320,  dots: "#c070ff", gem: true },
  diamond:   { name: "Diamond",         tier: 6, value: 950,  dots: "#e8ffff", gem: true, glow: true },
  starstone: { name: "Starstone",       tier: 7, value: 2600, dots: "#fff06a", gem: true, glow: true },
  chest:     { name: "Treasure chest",  tier: 1, value: 0,    chest: true },
};

// ----- The mines. You ride the train from town to get to each one -----
// layers: which rock you find down to which depth.  ores: [ore, from depth, to depth, how many veins, vein size]
const MINES = [
  { id: "hills", name: "Grassy Hills", ticket: 0, sky: ["#8fd0ff", "#d8f0ff"], hillColour: "#5aa848",
    about: "Coal, copper and iron near the top. Silver, gold and rubies deep down.",
    layers: [[1, "grass"], [9, "dirt"], [45, "stone"], [MINE_DEEP, "deepstone"]],
    ores: [["coal", 2, 60, 40, 6], ["copper", 4, 80, 32, 5], ["iron", 18, 110, 26, 5], ["silver", 35, 110, 16, 4],
           ["gold", 55, 110, 12, 3], ["ruby", 80, 110, 6, 2], ["chest", 10, 110, 4, 1]] },
  { id: "desert", name: "Dusty Desert", ticket: 400, sky: ["#ffc870", "#fff0c8"], hillColour: "#e8b868",
    about: "Lots of gold and topaz. Dig up dinosaur fossils and ancient coins!",
    layers: [[1, "sand"], [7, "sand"], [40, "sandstone"], [MINE_DEEP, "redrock"]],
    ores: [["copper", 3, 50, 25, 5], ["fossil", 5, 80, 14, 2], ["coin", 8, 95, 14, 3], ["topaz", 15, 110, 18, 3],
           ["gold", 25, 110, 22, 4], ["ruby", 70, 110, 7, 2], ["chest", 8, 110, 6, 1]] },
  { id: "frost", name: "Frosty Peaks", ticket: 1500, needs: "coat", sky: ["#b8d8f0", "#f0f8ff"], hillColour: "#f4f8ff",
    about: "Frozen mammoth tusks, frost crystals and sapphires. You need a Warm coat!",
    layers: [[1, "snow"], [6, "snow"], [42, "ice"], [MINE_DEEP, "permafrost"]],
    ores: [["iron", 3, 60, 22, 5], ["silver", 10, 110, 22, 4], ["tusk", 10, 85, 12, 2], ["frost", 25, 110, 18, 3],
           ["sapphire", 50, 110, 12, 2], ["chest", 8, 110, 6, 1]] },
  { id: "jungle", name: "Jungle Ruins", ticket: 4000, sky: ["#7ac888", "#d8f4c8"], hillColour: "#2e7a38",
    about: "Amber, jade and emeralds, and lost golden idols from long ago.",
    layers: [[1, "mud"], [8, "mud"], [40, "mossy"], [MINE_DEEP, "jungle"]],
    ores: [["gold", 5, 110, 18, 4], ["amber", 8, 90, 18, 3], ["jade", 25, 110, 16, 3], ["emerald", 55, 110, 11, 2],
           ["idol", 40, 110, 4, 1], ["chest", 8, 110, 7, 1]] },
  { id: "volcano", name: "Fire Mountain", ticket: 10000, needs: "suit", sky: ["#5a2a2a", "#e0784a"], hillColour: "#3a2a2a", lava: true,
    about: "Obsidian, fire opals and glowing magma gems. Needs a Heat suit. Don't touch the lava!",
    layers: [[1, "ash"], [8, "ash"], [MINE_DEEP, "basalt"]],
    ores: [["obsidian", 5, 110, 22, 4], ["ruby", 20, 110, 14, 3], ["fireopal", 35, 110, 13, 2], ["magma", 65, 110, 9, 2],
           ["chest", 10, 110, 6, 1]] },
  { id: "caverns", name: "Crystal Caverns", ticket: 25000, sky: ["#2a2050", "#7a5ac0"], hillColour: "#4a3a7a",
    about: "The rarest place of all: amethyst, diamonds, and the legendary Starstone.",
    layers: [[1, "crystal"], [50, "crystal"], [MINE_DEEP, "geode"]],
    ores: [["amethyst", 3, 110, 22, 3], ["sapphire", 10, 110, 12, 2], ["emerald", 20, 110, 12, 2], ["diamond", 45, 110, 12, 2],
           ["starstone", 85, 110, 5, 1], ["chest", 8, 110, 8, 1]] },
];

// ----- The Tool Shop -----
// power: the biggest tier of block your pickaxe can dig. Better pickaxes dig faster too.
const PICKS = [
  { name: "Wooden pickaxe",  power: 1, cost: 0,     head: "#a87a4a" },
  { name: "Stone pickaxe",   power: 2, cost: 60,    head: "#8a8a94" },
  { name: "Iron pickaxe",    power: 3, cost: 350,   head: "#d8d8e0" },
  { name: "Steel pickaxe",   power: 4, cost: 1400,  head: "#a8c8e8" },
  { name: "Crystal pickaxe", power: 5, cost: 6000,  head: "#c070ff" },
  { name: "Diamond pickaxe", power: 6, cost: 18000, head: "#a8ffff" },
  { name: "Star pickaxe",    power: 7, cost: 60000, head: "#fff06a" },
];
const BAGS = [
  { name: "Little pouch", holds: 10,  cost: 0 },
  { name: "Sack",         holds: 25,  cost: 120 },
  { name: "Backpack",     holds: 50,  cost: 700 },
  { name: "Big backpack", holds: 100, cost: 3000 },
  { name: "Mine cart pack", holds: 200, cost: 12000 },
];
const LAMPS = [
  { name: "Candle",        reach: 4,  cost: 0 },
  { name: "Lantern",       reach: 6,  cost: 150 },
  { name: "Miner's lamp",  reach: 8,  cost: 900 },
  { name: "Floodlight",    reach: 11, cost: 4500 },
];
// Things you use up (you can carry lots of them)
const SUPPLIES = {
  ladder:   { name: "Ladders (x10)",  gives: 10, cost: 15,  what: "Press L to put one up where you stand, then climb with W and S" },
  rope:     { name: "Escape rope",    gives: 1,  cost: 20,  what: "Press R in a mine to get pulled straight back up to the top" },
  dynamite: { name: "Dynamite",       gives: 1,  cost: 30,  what: "Press B, then run! Blows up the blocks all around it" },
  potion:   { name: "Health potion",  gives: 1,  cost: 25,  what: "Press Q to drink it and fill up your health" },
};
const GEAR = {
  coat: { name: "Warm coat", cost: 300,  what: "So you don't freeze in the Frosty Peaks" },
  suit: { name: "Heat suit", cost: 3000, what: "So you can go into Fire Mountain (lava still hurts!)" },
};

// ----- Your home. Upgrade it at the Builder's Yard -----
// room: how many pieces of furniture fit inside.
const HOUSES = [
  { name: "Little tent",   cost: 0,     room: 2,  wide: 12 },
  { name: "Wooden hut",    cost: 500,   room: 3,  wide: 14 },
  { name: "Cosy cottage",  cost: 2500,  room: 5,  wide: 18 },
  { name: "Brick house",   cost: 8000,  room: 7,  wide: 22 },
  { name: "Stone manor",   cost: 25000, room: 9,  wide: 26 },
  { name: "Gem palace",    cost: 80000, room: 12, wide: 30 },
];
// ----- The Furniture Shop -----
const FURNITURE = {
  bed:       { name: "Comfy bed",       cost: 40,    what: "Sleep in it to get all your health back" },
  plant:     { name: "Pot plant",       cost: 30,    what: "A leafy green friend" },
  rug:       { name: "Stripy rug",      cost: 50,    what: "Soft under your feet" },
  table:     { name: "Table and chairs", cost: 120,  what: "For your miner's breakfast" },
  lamp:      { name: "Tall lamp",       cost: 90,    what: "A warm glow in the evening" },
  painting:  { name: "Mountain painting", cost: 160, what: "A picture of the Grassy Hills" },
  bookshelf: { name: "Bookshelf",       cost: 220,   what: "Full of books about rocks" },
  sofa:      { name: "Big sofa",        cost: 380,   what: "Perfect after a long day digging" },
  fireplace: { name: "Fireplace",       cost: 450,   what: "Crackle crackle" },
  tank:      { name: "Fish tank",       cost: 650,   what: "Three little fish swim round and round" },
  cat:       { name: "Pet cat",         cost: 800,   what: "It purrs when you come home" },
  gems:      { name: "Gem display case", cost: 1200, what: "Shows off the rarest things you have ever found" },
  arcade:    { name: "Arcade machine",  cost: 3000,  what: "Beep boop!" },
  piano:     { name: "Piano",           cost: 2000,  what: "Press E beside it to play a tune" },
  telescope: { name: "Telescope",       cost: 2500,  what: "For looking at the stars" },
  chandelier: { name: "Crystal chandelier", cost: 5000, what: "Sparkly lights made of crystals you mined" },
  hottub:    { name: "Hot tub",         cost: 6000,  what: "Bubbly and warm" },
  statue:    { name: "Gold miner statue", cost: 15000, what: "A gold statue of you!" },
};

// The colours you can pick for your miner's shirt
const SHIRTS = ["#e84a4a", "#4a8ae8", "#4ac86a", "#f0c040", "#b06ae8", "#f08a3a", "#40c8c8", "#f070b0"];
