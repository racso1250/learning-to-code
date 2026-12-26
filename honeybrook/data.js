// Honeybrook Farm: everything you can grow, catch, find, cook and buy, and everyone you can meet.

const SEASONS = ["Blossomtide", "Sunblaze", "Emberfall", "Frostglow"];
const SEASON_ICON = ["🌷", "☀️", "🍂", "❄️"];
const DAYS = 91;   // days in each season, just like real ones
const showDay = (n = 0) => (S.day + n) % 30 === 0;   // the Harvest Show comes three times a season

// s: season, d: days to grow, again: days until it can be picked again
const CROPS = {
  radish:     { name: "Radish", icon: "🌱", s: 0, d: 5, cost: 15, sell: 34, form: "root", c: "#e8416a" },
  carrot:     { name: "Carrot", icon: "🥕", s: 0, d: 6, cost: 25, sell: 55, form: "root", c: "#f58a1f" },
  strawberry: { name: "Strawberry", icon: "🍓", s: 0, d: 8, again: 2, cost: 70, sell: 45, form: "bush", c: "#e8303a" },
  tulip:      { name: "Tulip", icon: "🌷", s: 0, d: 5, cost: 20, sell: 42, form: "flower", c: "#ff7fb0", flower: true },
  tomato:     { name: "Tomato", icon: "🍅", s: 1, d: 8, again: 2, cost: 60, sell: 48, form: "tall", c: "#e83a2a" },
  corn:       { name: "Corn", icon: "🌽", s: 1, d: 10, again: 3, cost: 80, sell: 75, form: "tall", c: "#ffd23a" },
  melon:      { name: "Melon", icon: "🍉", s: 1, d: 11, cost: 90, sell: 230, form: "big", c: "#3f9a4a" },
  sunflower:  { name: "Sunflower", icon: "🌻", s: 1, d: 6, cost: 30, sell: 65, form: "flower", c: "#ffc21f", flower: true },
  yam:        { name: "Sweet Potato", icon: "🍠", s: 2, d: 6, cost: 40, sell: 88, form: "root", c: "#b0506a" },
  grape:      { name: "Grapes", icon: "🍇", s: 2, d: 10, again: 2, cost: 85, sell: 68, form: "tall", c: "#8a4ac0" },
  pumpkin:    { name: "Pumpkin", icon: "🎃", s: 2, d: 11, cost: 110, sell: 290, form: "big", c: "#f5821f" },
  aster:      { name: "Aster", icon: "🌼", s: 2, d: 5, cost: 30, sell: 62, form: "flower", c: "#b088ff", flower: true },
  frostcab:   { name: "Frost Cabbage", icon: "🥬", s: 3, d: 8, cost: 60, sell: 140, form: "leaf", c: "#9fe0d0" },
  leek:       { name: "Leek", icon: "🧅", s: 3, d: 6, cost: 40, sell: 90, form: "root", c: "#f0f4e0" },
  snowbell:   { name: "Snowbell", icon: "🪻", s: 3, d: 5, cost: 35, sell: 74, form: "flower", c: "#9fc8ff", flower: true },
  potato:     { name: "Potato", icon: "\ue1d0", s: 0, d: 6, cost: 30, sell: 62, form: "root", c: "#d8a868" },
  peas:       { name: "Garden Peas", icon: "\ue1d1", s: 0, d: 8, again: 2, cost: 55, sell: 38, form: "tall", c: "#8ad050" },
  cauli:      { name: "Cloud Cauliflower", icon: "\ue1d2", s: 0, d: 10, cost: 75, sell: 175, form: "leaf", c: "#fff4e0" },
  chilli:     { name: "Chilli Pepper", icon: "\ue1d3", s: 1, d: 6, again: 2, cost: 55, sell: 42, form: "tall", c: "#e8302a" },
  pineapple:  { name: "Pineapple", icon: "\ue1d4", s: 1, d: 11, cost: 100, sell: 250, form: "leaf", c: "#f0b030" },
  poppy:      { name: "Poppy", icon: "\ue1d5", s: 1, d: 5, cost: 25, sell: 54, form: "flower", c: "#e83828", flower: true },
  beetroot:   { name: "Beetroot", icon: "\ue1d6", s: 2, d: 5, cost: 30, sell: 64, form: "root", c: "#a02858" },
  aubergine:  { name: "Aubergine", icon: "\ue1d7", s: 2, d: 8, again: 2, cost: 70, sell: 56, form: "tall", c: "#6a3a9a" },
  cranberry:  { name: "Cranberries", icon: "\ue1d8", s: 2, d: 8, again: 2, cost: 75, sell: 58, form: "bush", c: "#c81838" },
  parsnip:    { name: "Snowy Parsnip", icon: "\ue1d9", s: 3, d: 5, cost: 30, sell: 66, form: "root", c: "#f4e8c0" },
  sprouts:    { name: "Sprouts", icon: "\ue1da", s: 3, d: 10, again: 2, cost: 80, sell: 64, form: "tall", c: "#7ac050" },
  winterrose: { name: "Frost Rose", icon: "\ue1db", s: 3, d: 8, cost: 60, sell: 135, form: "flower", c: "#f4a0c8", flower: true },
};

const ITEMS = {
  wood: { name: "Wood", icon: "🪵", sell: 3, about: "Any kind of wood will do for building" }, stone: { name: "Stone", icon: "🪨", sell: 3 }, fibre: { name: "Grass Fibre", icon: "🌾", sell: 1 },
  acorn: { name: "Acorn", icon: "🌰", sell: 5, about: "Plant it to grow a tree" },
  copper: { name: "Copper Ore", icon: "🟠", sell: 14 }, silver: { name: "Silver Ore", icon: "⚪", sell: 28 }, star: { name: "Star Ore", icon: "🌟", sell: 60 },
  ruby: { name: "Ruby", icon: "♦️", sell: 160 }, sapphire: { name: "Sapphire", icon: "🔷", sell: 200 }, crystal: { name: "Rainbow Crystal", icon: "💎", sell: 380 },
  mushroom: { name: "Cave Mushroom", icon: "🍄", sell: 32, food: 12 },
  honey: { name: "Honey", icon: "🍯", sell: 110, food: 25 }, flowerhoney: { name: "Flower Honey", icon: "🏵️", sell: 210, food: 40 },
  egg: { name: "Egg", icon: "🥚", sell: 45, food: 8 }, milk: { name: "Milk", icon: "🥛", sell: 95, food: 15 }, wool: { name: "Wool", icon: "🧶", sell: 170 },
  // Wild things to find
  daffodil: { name: "Wild Daffodil", icon: "💐", sell: 22 }, shell: { name: "Lake Shell", icon: "🐚", sell: 30 }, berries: { name: "Wild Berries", icon: "🫐", sell: 26, food: 12 },
  chestnut: { name: "Chestnuts", icon: "🥜", sell: 28, food: 10 }, holly: { name: "Holly", icon: "🌿", sell: 34 },
  // Things to put on your farm
  hive: { name: "Beehive", icon: "🐝", sell: 100, place: true, about: "Makes honey. Even better near flowers!" },
  sprinkler: { name: "Sprinkler", icon: "💦", sell: 60, place: true, about: "Waters the 8 squares around it every morning" },
  lantern: { name: "Garden Lantern", icon: "🏮", sell: 20, place: true, about: "Glows at night" },
  fence: { name: "Fence", icon: "🚧", sell: 1, place: true, about: "Looks neat round a field" },
  gnome: { name: "Garden Gnome", icon: "🧙", sell: 80, place: true, about: "He just likes being here" },
  // Food
  toast: { name: "Honey Toast", icon: "🍞", sell: 120, food: 60 }, soup: { name: "Veggie Soup", icon: "🍲", sell: 130, food: 70 }, omelette: { name: "Mushroom Omelette", icon: "🍳", sell: 120, food: 60 },
  pie: { name: "Pumpkin Pie", icon: "🥧", sell: 460, food: 120 }, fishpie: { name: "Fish Supper", icon: "🍱", sell: 110, food: 65 }, jam: { name: "Berry Jam", icon: "🫙", sell: 90, food: 45 }, bun: { name: "Nani's Bun", icon: "🥐", sell: 20, food: 35 }, cocoa: { name: "Hot Cocoa", icon: "☕", sell: 35, food: 55 },
};
for (const [id, c] of Object.entries(CROPS)) {
  ITEMS[id] = { name: c.name, icon: id === "radish" ? "🔴" : c.icon, sell: c.sell, food: c.flower ? 0 : 14, crop: true };
  ITEMS[id + "_seed"] = { name: c.name + " Seeds", icon: c.icon, sell: Math.floor(c.cost / 3), seed: id, about: SEASONS[c.s] + ", " + c.d + " days" + (c.again ? ", then every " + c.again : "") };
}

// when: seasons it swims in, night: only in the evening, hard: how quick the ring spins
const FISH = {
  minnow:  { name: "Silver Minnow", icon: "🐟", sell: 25, when: [0, 1, 2, 3], hard: 1 },
  perch:   { name: "Stripy Perch", icon: "🐠", sell: 48, when: [0, 1], hard: 1.3 },
  carp:    { name: "Blossom Carp", icon: "🎏", sell: 58, when: [0, 2, 3], hard: 1.4 },
  puffer:  { name: "Grumpy Puffer", icon: "🐡", sell: 90, when: [1], hard: 1.7 },
  crayfish:{ name: "Brook Crayfish", icon: "🦞", sell: 75, when: [1, 2], hard: 1.4 },
  crab:    { name: "Pebble Crab", icon: "🦀", sell: 62, when: [0, 2], hard: 1.3 },
  moonfish:{ name: "Moonfish", icon: "🌙", sell: 130, when: [0, 1, 2, 3], night: true, hard: 1.8 },
  icefish: { name: "Icicle Fish", icon: "🧊", sell: 105, when: [3], hard: 1.6 },
  oldboot: { name: "Soggy Boot", icon: "👢", sell: 1, when: [0, 1, 2, 3], hard: 0.8, junk: true },
  legend:  { name: "Old Whiskers", icon: "🐋", sell: 900, when: [0, 1, 2, 3], hard: 2.5, rare: true },
  trout:   { name: "Brown Trout", icon: "\ue1e0", sell: 42, when: [0, 2], hard: 1.2 },
  sunfish: { name: "Sunny Fish", icon: "\ue1e1", sell: 55, when: [1], hard: 1.3 },
  eel:     { name: "Midnight Eel", icon: "\ue1e2", sell: 110, when: [0, 1, 2], night: true, hard: 1.7 },
  pike:    { name: "Snappy Pike", icon: "\ue1e3", sell: 85, when: [1, 3], hard: 1.6 },
  salmon:  { name: "Pink Salmon", icon: "\ue1e4", sell: 80, when: [2], hard: 1.5 },
  slab:    { name: "Slabfish", icon: "\ue1e5", sell: 70, when: [3], hard: 1.4 },
  glimmer: { name: "Rainbow Glimmerfin", icon: "\ue1e6", sell: 700, when: [0, 2], hard: 2.3, rare: true },
  sunking: { name: "The Sun King", icon: "\ue1e7", sell: 750, when: [1], hard: 2.4, rare: true },
  icegiant:{ name: "The Ice Giant", icon: "\ue1e8", sell: 800, when: [3], hard: 2.4, rare: true },
  bream: { name: "Golden Bream", icon: "\ue1e9", sell: 60, when: [0, 1], hard: 1.3, where: "lake" },
  dart: { name: "Silver Dart", icon: "\ue1ea", sell: 45, when: [0, 1, 2], hard: 1.5, where: "river" },
  tench: { name: "Mossy Tench", icon: "\ue1eb", sell: 58, when: [1, 2], hard: 1.3, where: "lake" },
  loach: { name: "Pebble Loach", icon: "\ue1ec", sell: 40, when: [0, 2, 3], hard: 1.2, where: "river" },
  lanternfish: { name: "Lantern Fish", icon: "\ue1ed", sell: 120, when: [0, 1, 2, 3], hard: 1.7, where: "lake", night: true },
  raindancer: { name: "Rain Dancer", icon: "\ue1ee", sell: 125, when: [0, 1, 2], hard: 1.7, rain: true },
  leaffish: { name: "Leaf Fish", icon: "\ue1ef", sell: 66, when: [2], hard: 1.3, where: "river" },
  pumpfish: { name: "Pumpkin Fish", icon: "\ue1f0", sell: 95, when: [2], hard: 1.6, where: "lake" },
  snowfish: { name: "Snowflake Fish", icon: "\ue1f1", sell: 88, when: [3], hard: 1.5, where: "river" },
  zebra: { name: "Zebra Fish", icon: "\ue1f2", sell: 72, when: [1], hard: 1.5, where: "river" },
  butterfish: { name: "Butterfly Fish", icon: "\ue1f3", sell: 84, when: [0, 1], hard: 1.6, where: "lake" },
  jewel: { name: "Jewel Fish", icon: "\ue1f4", sell: 140, when: [1, 2], hard: 1.8, where: "river" },
  moonjelly: { name: "Moon Jelly", icon: "\ue1f5", sell: 115, when: [1, 2], hard: 1.6, where: "lake", night: true },
  tadpole: { name: "Giant Tadpole", icon: "\ue1f6", sell: 35, when: [0], hard: 1.0 },
  shrimp: { name: "Frost Shrimp", icon: "\ue1f7", sell: 78, when: [3], hard: 1.4 },
  squid: { name: "Little Squid", icon: "\ue1f8", sell: 130, when: [3], hard: 1.7, night: true },
  ray: { name: "Storm Ray", icon: "\ue1f9", sell: 190, when: [0, 1, 2, 3], hard: 2.0, where: "lake", rain: true },
  seahorse: { name: "River Seahorse", icon: "\ue1fa", sell: 105, when: [1], hard: 1.6, where: "river" },
  flounder: { name: "Flat Flounder", icon: "\ue1fb", sell: 68, when: [0, 2, 3], hard: 1.4, where: "lake" },
  catfish: { name: "Whiskery Catfish", icon: "\ue1fc", sell: 98, when: [0, 2], hard: 1.7, where: "river", night: true },
  lobster: { name: "Blue Lobster", icon: "\ue1fd", sell: 150, when: [], hard: 1, trap: true },
  snailfish: { name: "Water Snail", icon: "\ue1fe", sell: 45, when: [], hard: 1, trap: true },
  clam: { name: "Lake Clam", icon: "\ue1ff", sell: 60, when: [], hard: 1, trap: true },
};
Object.assign(FISH, {
  mackerel: { name: "Stripy Mackerel", icon: "\ue400", sell: 44, when: [0, 1, 2, 3], hard: 1.2, where: "sea" }, seabass: { name: "Sea Bass", icon: "\ue401", sell: 66, when: [0, 2, 3], hard: 1.4, where: "sea" },
  clownfish: { name: "Clownfish", icon: "\ue402", sell: 78, when: [0, 1], hard: 1.4, where: "sea" }, bluetang: { name: "Blue Tang", icon: "\ue403", sell: 86, when: [1, 2], hard: 1.6, where: "sea" },
  swordfish: { name: "Swordfish", icon: "\ue404", sell: 180, when: [1, 3], hard: 2, where: "sea" }, tuna: { name: "Big Tuna", icon: "\ue405", sell: 130, when: [0, 2], hard: 1.8, where: "sea" },
  angler: { name: "Deep Sea Angler", icon: "\ue406", sell: 170, when: [0, 1, 2, 3], hard: 1.9, where: "sea", night: true }, sandfish: { name: "Golden Sandfish", icon: "\ue407", sell: 95, when: [0, 1, 2, 3], hard: 1.5, where: "oasis" }, mirage: { name: "Mirage Fish", icon: "\ue408", sell: 150, when: [0, 1, 2, 3], hard: 1.9, where: "oasis" },
});
for (const [id, f] of Object.entries(FISH)) ITEMS[id] = { name: f.name, icon: f.icon, sell: f.sell, food: f.junk ? 0 : 10, fish: !f.junk };

const FORAGE = [["daffodil", "shell"], ["berries", "shell"], ["chestnut", "berries"], ["holly", "chestnut"]];

const TOOLS = [
  { id: "hoe", name: "Hoe", icon: "hoe" }, { id: "can", name: "Watering Can", icon: "can" }, { id: "axe", name: "Axe", icon: "axe" },
  { id: "pick", name: "Rock Hammer", icon: "pick" }, { id: "rod", name: "Fishing Rod", icon: "rod" },
];
const LEVELS = ["Old", "Sturdy", "Shiny", "Star"];
const UPGRADES = [null, { coins: 1000, ore: "copper", n: 8 }, { coins: 4000, ore: "silver", n: 10 }, { coins: 12000, ore: "star", n: 10 }];

const RECIPES = [
  { id: "toast", need: { honey: 1, fibre: 3 } }, { id: "soup", need: { anyveg: 3 } }, { id: "omelette", need: { egg: 1, mushroom: 1 } },
  { id: "fishpie", need: { anyfish: 2 } }, { id: "jam", need: { berries: 2 } }, { id: "pie", need: { pumpkin: 1, egg: 1, milk: 1 } }, { id: "cocoa", need: { milk: 1, chestnut: 1 } },
];
const ANIMALS = {
  hen: { name: "Hen", icon: "🐔", cost: 300, gives: "egg", every: 1 }, sheep: { name: "Sheep", icon: "🐑", cost: 800, gives: "wool", every: 3 }, cow: { name: "Cow", icon: "🐄", cost: 1200, gives: "milk", every: 1 },
};
const PET_NAMES = ["Biscuit", "Pickle", "Waffles", "Noodle", "Peaches", "Button", "Dumpling", "Clover", "Mabel", "Toffee", "Pudding", "Poppy"];

// ================= The people of Honeybrook =================
// plan: [hour, x, y] says where they like to be
const PEOPLE = {
  odette: { name: "Odette", job: "Seed shop", home: "seeds", look: { skin: "#8a5a3c", hair: "#2b1d1a", style: "bun", top: "#e8a020", legs: "#5a3a6a" }, love: ["sunflower", "tulip", "melon"], like: ["carrot", "tomato", "daffodil"], plan: [[8, 75, 14], [12, 81, 24], [15, 72, 15]],
    lines: ["Seeds are tiny promises. Look after them and they keep their word.", "Water your crops every day, dear. If it rains, the sky does it for you!", "When I was little, this whole valley hummed with bees.", "I saved the best seeds for you. Don't tell the others!"] },
  boaz: { name: "Boaz", job: "Toolsmith", home: "smith", look: { skin: "#f0c090", hair: "#b0482a", style: "beard", top: "#5a6a7a", legs: "#3a2f2a" }, love: ["ruby", "star", "fishpie"], like: ["copper", "silver", "stone"], plan: [[8, 89, 14], [13, 125, 26], [16, 92, 14]],
    lines: ["A good tool does half the work. A good snack does the other half.", "Bring me ore from the cave and I'll make your tools better.", "I dropped my hammer in the lake once. A fish gave it back. True story.", "You swing that hammer nearly as well as me now!"] },
  tansy: { name: "Tansy", job: "Bug explorer, age 9", home: "ranch", look: { skin: "#f6d0a8", hair: "#ffcf5a", style: "pigtails", top: "#6ab84a", legs: "#4a6ab0", small: true }, love: ["honey", "strawberry", "gnome"], like: ["berries", "acorn", "shell"], plan: [[8, 79, 25], [11, 131, 32], [15, 89, 24], [18, 93, 33]],
    lines: ["Did you know bees dance to tell each other where flowers are?", "I found a beetle with SEVENTEEN spots! I counted twice.", "If you put a hive near flowers, the honey is extra yummy.", "When I grow up I'm going to live in a hive. Or next door to one."] },
  quill: { name: "Professor Quill", job: "Bee scholar", home: "tower", look: { skin: "#e0b088", hair: "#e8e8f0", style: "wild", top: "#7a4ab0", legs: "#4a4a5a", glasses: true }, love: ["flowerhoney", "crystal", "snowbell"], like: ["mushroom", "aster", "sapphire"], plan: [[8, 101, 14], [11, 86, 24], [16, 97, 14]],
    lines: ["25 lanterns, a hundred years old. I've drawn every single one.", "The deeper you go in the mine, the better the ore. And the bigger the teeth.", "Bees help the plants near them grow quicker. Fascinating!", "I have written nine books about bees. This year I may need a tenth, about you."] },
  nani: { name: "Nani Rue", job: "Baker", home: "cafe", look: { skin: "#a06a48", hair: "#c8c0c0", style: "bun", top: "#f08aa0", legs: "#fff0e0" }, love: ["pumpkin", "milk", "honey"], like: ["egg", "strawberry", "grape"], plan: [[8, 75, 34], [12, 109, 33], [16, 76, 34]],
    lines: ["You look hungry. You always look hungry. Sit, eat!", "You can cook at home too. Try honey and a bit of toast.", "I sing to my dough. It rises better when I'm out of tune.", "You're family now. That means you do the washing up."] },
  moss: { name: "Captain Moss", job: "Lake captain", home: "hut", look: { skin: "#d89a70", hair: "#f4f4f4", style: "cap", top: "#2a5a8a", legs: "#e8e0d0", beard: true }, love: ["legend", "moonfish", "soup"], like: ["perch", "crab", "crayfish", "icefish"], plan: [[8, 32, 61], [12, 18, 58], [17, 31, 61]],
    lines: ["Arr. It's a small lake, but it's MY small lake.", "When the ring turns, press Space in the green. Easy as sneezing.", "Old Whiskers lives out there. As big as a boat, he is!", "Moonfish only bite after six in the evening."] },
  juniper: { name: "Juniper", job: "Animal keeper", home: "ranch", look: { skin: "#c88a5a", hair: "#7a3a1a", style: "long", top: "#c8503a", legs: "#3a5a8a" }, love: ["wool", "carrot", "corn"], like: ["fibre", "milk", "leek"], plan: [[8, 96, 34], [13, 99, 35], [17, 92, 34]],
    lines: ["Pet your animals every day. Happy animals sometimes give you two!", "My goat ate my hat. Then she ate my other hat.", "You need a barn before you can keep animals. Press C and build one!", "The hens talk about you, you know. All good things."] },
  felix: { name: "Felix", job: "Grocer", home: "work", look: { skin: "#fae0c0", hair: "#3a2a5a", style: "short", top: "#3aa0a0", legs: "#6a4a3a", glasses: true }, love: ["melon", "sapphire", "cocoa"], like: ["corn", "yam", "chestnut"], plan: [[8, 83, 35], [13, 88, 26], [17, 85, 35]],
    lines: ["Fresh veg, crusty bread, cheese! Everything's lovely today.", "Grown too much? I'll buy it from you, and pay on the spot.", "I stack my apples in a pyramid. Please don't take one from the bottom.", "I've got different veg in every day, even things that are out of season!"] },
};

// ================= Buildings =================
const BUILDINGS = {
  school: { x: 113, y: 7, w: 5, h: 3, name: "the Village School", wall: "#e8b088", roof: "#4a6a9a", kind: "planks", sign: "📖" },
  post: { x: 120, y: 8, w: 5, h: 3, name: "the Post Office", wall: "#f0e4c8", roof: "#c8483c", kind: "plaster", sign: "📮" },
  inn: { x: 112, y: 17, w: 5, h: 3, name: "the Copper Kettle Inn", wall: "#f0dcb0", roof: "#8a5a38", kind: "beams", sign: "☕" },
  rosecot: { x: 129, y: 8, w: 5, h: 3, name: "Rose Cottage", wall: "#fbd8dc", roof: "#d8a850", kind: "plaster", top: "straw" },
  ferncot: { x: 117, y: 28, w: 5, h: 3, name: "Fern Cottage", wall: "#b88850", roof: "#4a8a50", kind: "logs" },
  shack: { x: 58, y: 80, w: 5, h: 3, name: "the Shell Shack", wall: "#bfe4f0", roof: "#f08a6a", kind: "planks", sign: "🐚" },
  lighthouse: { x: 24, y: 80, w: 5, h: 3, name: "the Lighthouse", art: true },
  tent: { x: -15, y: 85, w: 5, h: 3, name: "Zahra's Tent", art: true },
  islandhut: { x: 106, y: 84, w: 5, h: 3, name: "Kai's Hut", wall: "#d8a868", roof: "#c8a850", kind: "planks", top: "straw", sign: "🌺" },
  hall: { x: 79, y: 9, w: 5, h: 3, name: "the Village Hall", wall: "#f0dcb0", roof: "#b05a4a", kind: "beams" },
  clinic: { x: 71, y: 21, w: 5, h: 3, name: "Dr Fern's", wall: "#f4f8f8", roof: "#5aa88a", kind: "plaster", sign: "❤️" },
  club: { x: 93, y: 19, w: 5, h: 3, name: "the Explorers' Club", wall: "#a8a0b0", roof: "#6a5a48", kind: "stone", sign: "\ue152" },
  cinema: { x: 128, y: 18, w: 5, h: 3, name: "the Little Acorn Cinema", wall: "#c86a78", roof: "#5a2a48", kind: "planks" },
  house: { x: 8, y: 5, w: 5, h: 3, name: "Your house", wall: "#f6e3bd", roof: "#c8553a" },
  seeds: { x: 72, y: 9, w: 5, h: 3, name: "Odette's Seeds", wall: "#fbe6b0", roof: "#5a9a4a", sign: "🌱" },
  smith: { x: 86, y: 9, w: 5, h: 3, name: "Boaz's Toolsmith", wall: "#c8c0b8", roof: "#5a5f78", sign: "🔨" },
  tower: { x: 98, y: 9, w: 5, h: 3, name: "Quill's Tower", wall: "#e6d6f4", roof: "#7a4ab0", sign: "🐝" },
  cafe:  { x: 72, y: 29, w: 5, h: 3, name: "Nani's Bakery", wall: "#ffe0e0", roof: "#d8607a", sign: "🥐" },
  work:  { x: 82, y: 30, w: 5, h: 3, name: "Felix's Grocery", wall: "#cfe8e0", roof: "#2f8a8a", sign: "\ue100" },
  ranch: { x: 93, y: 29, w: 5, h: 3, name: "Juniper's Ranch", wall: "#e8b890", roof: "#a8402a", sign: "🐔" },
  hut:   { x: 27, y: 56, w: 5, h: 3, name: "Captain Moss's Hut", wall: "#cfe0ee", roof: "#2a5a8a", sign: "⚓" },
  barn:  { x: 22, y: 5, w: 5, h: 3, name: "Your barn", wall: "#d8604a", roof: "#7a4a3a", mine: true },
};
