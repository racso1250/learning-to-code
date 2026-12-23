// Honeybrook Farm: everything you can grow, catch, find, cook and buy, and everyone you can meet.

const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const SEASON_ICON = ["🌷", "☀️", "🍂", "❄️"];
const DAYS = 10;   // days in each season

// s: season, d: days to grow, again: days until it can be picked again
const CROPS = {
  radish:     { name: "Radish", icon: "🌱", s: 0, d: 3, cost: 15, sell: 34, form: "root", c: "#e8416a" },
  carrot:     { name: "Carrot", icon: "🥕", s: 0, d: 4, cost: 25, sell: 55, form: "root", c: "#f58a1f" },
  strawberry: { name: "Strawberry", icon: "🍓", s: 0, d: 5, again: 2, cost: 70, sell: 45, form: "bush", c: "#e8303a" },
  tulip:      { name: "Tulip", icon: "🌷", s: 0, d: 3, cost: 20, sell: 42, form: "flower", c: "#ff7fb0", flower: true },
  tomato:     { name: "Tomato", icon: "🍅", s: 1, d: 5, again: 2, cost: 60, sell: 48, form: "tall", c: "#e83a2a" },
  corn:       { name: "Corn", icon: "🌽", s: 1, d: 6, again: 3, cost: 80, sell: 75, form: "tall", c: "#ffd23a" },
  melon:      { name: "Melon", icon: "🍉", s: 1, d: 7, cost: 90, sell: 230, form: "big", c: "#3f9a4a" },
  sunflower:  { name: "Sunflower", icon: "🌻", s: 1, d: 4, cost: 30, sell: 65, form: "flower", c: "#ffc21f", flower: true },
  yam:        { name: "Sweet Potato", icon: "🍠", s: 2, d: 4, cost: 40, sell: 88, form: "root", c: "#b0506a" },
  grape:      { name: "Grapes", icon: "🍇", s: 2, d: 6, again: 2, cost: 85, sell: 68, form: "tall", c: "#8a4ac0" },
  pumpkin:    { name: "Pumpkin", icon: "🎃", s: 2, d: 7, cost: 110, sell: 290, form: "big", c: "#f5821f" },
  aster:      { name: "Aster", icon: "🌼", s: 2, d: 3, cost: 30, sell: 62, form: "flower", c: "#b088ff", flower: true },
  frostcab:   { name: "Frost Cabbage", icon: "🥬", s: 3, d: 5, cost: 60, sell: 140, form: "leaf", c: "#9fe0d0" },
  leek:       { name: "Leek", icon: "🧅", s: 3, d: 4, cost: 40, sell: 90, form: "root", c: "#f0f4e0" },
  snowbell:   { name: "Snowbell", icon: "🪻", s: 3, d: 3, cost: 35, sell: 74, form: "flower", c: "#9fc8ff", flower: true },
};

const ITEMS = {
  wood: { name: "Wood", icon: "🪵", sell: 3 }, stone: { name: "Stone", icon: "🪨", sell: 3 }, fibre: { name: "Grass Fibre", icon: "🌾", sell: 1 },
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
  pie: { name: "Pumpkin Pie", icon: "🥧", sell: 380, food: 120 }, fishpie: { name: "Fish Supper", icon: "🍱", sell: 110, food: 65 }, jam: { name: "Berry Jam", icon: "🫙", sell: 90, food: 45 }, bun: { name: "Nani's Bun", icon: "🥐", sell: 20, food: 35 }, cocoa: { name: "Hot Cocoa", icon: "☕", sell: 35, food: 55 },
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
};
for (const [id, f] of Object.entries(FISH)) ITEMS[id] = { name: f.name, icon: f.icon, sell: f.sell, food: f.junk ? 0 : 10, fish: !f.junk };

const FORAGE = [["daffodil", "shell"], ["berries", "shell"], ["chestnut", "berries"], ["holly", "chestnut"]];

const TOOLS = [
  { id: "hoe", name: "Hoe", icon: "hoe" }, { id: "can", name: "Watering Can", icon: "can" }, { id: "axe", name: "Axe", icon: "axe" },
  { id: "pick", name: "Rock Hammer", icon: "pick" }, { id: "rod", name: "Fishing Rod", icon: "rod" },
];
const LEVELS = ["Old", "Sturdy", "Shiny", "Star"];
const UPGRADES = [null, { coins: 400, ore: "copper", n: 5 }, { coins: 1200, ore: "silver", n: 6 }, { coins: 3000, ore: "star", n: 6 }];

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
  boaz: { name: "Boaz", job: "Toolsmith", home: "smith", look: { skin: "#f0c090", hair: "#b0482a", style: "beard", top: "#5a6a7a", legs: "#3a2f2a" }, love: ["ruby", "star", "fishpie"], like: ["copper", "silver", "stone"], plan: [[8, 89, 14], [13, 87, 19], [16, 92, 14]],
    lines: ["A good tool does half the work. A good snack does the other half.", "Bring me ore from the cave and I'll make your tools better.", "I dropped my hammer in the lake once. A fish gave it back. True story.", "You swing that hammer nearly as well as me now!"] },
  tansy: { name: "Tansy", job: "Bug explorer, age 9", home: "ranch", look: { skin: "#f6d0a8", hair: "#ffcf5a", style: "pigtails", top: "#6ab84a", legs: "#4a6ab0", small: true }, love: ["honey", "strawberry", "gnome"], like: ["berries", "acorn", "shell"], plan: [[8, 79, 25], [11, 81, 36], [15, 89, 24], [18, 93, 33]],
    lines: ["Did you know bees dance to tell each other where flowers are?", "I found a beetle with SEVENTEEN spots! I counted twice.", "If you put a hive near flowers, the honey is extra yummy.", "When I grow up I'm going to live in a hive. Or next door to one."] },
  quill: { name: "Professor Quill", job: "Bee scholar", home: "tower", look: { skin: "#e0b088", hair: "#e8e8f0", style: "wild", top: "#7a4ab0", legs: "#4a4a5a", glasses: true }, love: ["flowerhoney", "crystal", "snowbell"], like: ["mushroom", "aster", "sapphire"], plan: [[8, 101, 14], [11, 86, 24], [16, 97, 14]],
    lines: ["Six queens once lived in the Great Hive Tree. Each one loves something different.", "The Cave Queen sleeps where the rocks glow, ten floors down!", "Bees help the plants near them grow quicker. Fascinating!", "I have written nine books about bees. This year I may need a tenth, about you."] },
  nani: { name: "Nani Rue", job: "Baker", home: "cafe", look: { skin: "#a06a48", hair: "#c8c0c0", style: "bun", top: "#f08aa0", legs: "#fff0e0" }, love: ["pumpkin", "milk", "honey"], like: ["egg", "strawberry", "grape"], plan: [[8, 75, 34], [12, 82, 25], [16, 76, 34]],
    lines: ["You look hungry. You always look hungry. Sit, eat!", "You can cook at home too. Try honey and a bit of toast.", "I sing to my dough. It rises better when I'm out of tune.", "You're family now. That means you do the washing up."] },
  moss: { name: "Captain Moss", job: "Lake captain", home: "hut", look: { skin: "#d89a70", hair: "#f4f4f4", style: "cap", top: "#2a5a8a", legs: "#e8e0d0", beard: true }, love: ["legend", "moonfish", "soup"], like: ["perch", "crab", "crayfish", "icefish"], plan: [[8, 32, 41], [12, 18, 38], [17, 31, 41]],
    lines: ["Arr. It's a small lake, but it's MY small lake.", "When the ring turns, press Space in the green. Easy as sneezing.", "Old Whiskers lives out there. As big as a boat, he is!", "Moonfish only bite after six in the evening."] },
  juniper: { name: "Juniper", job: "Animal keeper", home: "ranch", look: { skin: "#c88a5a", hair: "#7a3a1a", style: "long", top: "#c8503a", legs: "#3a5a8a" }, love: ["wool", "carrot", "corn"], like: ["fibre", "milk", "leek"], plan: [[8, 96, 34], [13, 99, 35], [17, 92, 34]],
    lines: ["Pet your animals every day. Happy animals sometimes give you two!", "My goat ate my hat. Then she ate my other hat.", "You need a barn before you can keep animals. Ask Felix!", "The hens talk about you, you know. All good things."] },
  felix: { name: "Felix", job: "Builder and balloon fixer", home: "work", look: { skin: "#fae0c0", hair: "#3a2a5a", style: "short", top: "#3aa0a0", legs: "#6a4a3a", glasses: true }, love: ["wood", "sapphire", "cocoa"], like: ["copper", "yam", "chestnut"], plan: [[8, 83, 35], [13, 88, 26], [17, 85, 35]],
    lines: ["Your balloon has forty-one holes. I've fixed two!", "Bring me wood and stone and I'll make your house bigger.", "One day I'll build a boat that flies. Or a plane that floats.", "Honestly? I hope the balloon is never ready. Stay here!"] },
};

// ================= The six bee queens =================
const QUEENS = [
  { id: "meadow", name: "Queen Petal", icon: "🌸", c: "#ff8fc0", title: "The Meadow Queen", want: "Pick 5 flowers you grew yourself", need: 5, have: s => s.stats.flowers, gift: "A beehive! You can now buy more at the seed shop.", give: { hive: 1 } },
  { id: "river", name: "Queen Ripple", icon: "💧", c: "#5ab8f0", title: "The River Queen", want: "Catch 4 different kinds of fish", need: 4, have: s => Object.keys(s.stats.fish).length, gift: "4 sprinklers, so your plants get a drink every morning.", give: { sprinkler: 4 } },
  { id: "wood", name: "Queen Bramble", icon: "🌳", c: "#7ac04a", title: "The Woodland Queen", want: "Plant 8 acorns to grow new trees", need: 8, have: s => s.stats.planted, gift: "Breezy boots! You walk faster now.", give: {} },
  { id: "cave", name: "Queen Glimmer", icon: "💎", c: "#b080ff", title: "The Cave Queen", want: "Reach floor 10 of Glowstone Cave", need: 10, have: s => s.deepest, gift: "A Rainbow Crystal and 3 lanterns.", give: { crystal: 1, lantern: 3 } },
  { id: "hearth", name: "Queen Ember", icon: "💛", c: "#ffb01f", title: "The Hearth Queen", want: "Have 3 hearts with 4 villagers", need: 4, have: s => Object.values(s.hearts).filter(h => h >= 300).length, gift: "A warm glow: 25 more energy every day.", give: {} },
  { id: "frost", name: "Queen Flurry", icon: "❄️", c: "#a0d8ff", title: "The Frost Queen", want: "Harvest 6 winter plants", need: 6, have: s => s.stats.winter, gift: "3 more beehives, wrapped in snowflake ribbon.", give: { hive: 3 } },
];

// ================= Buildings =================
const BUILDINGS = {
  house: { x: 8, y: 5, w: 5, h: 3, name: "Your house", wall: "#f6e3bd", roof: "#c8553a" },
  seeds: { x: 72, y: 9, w: 5, h: 3, name: "Odette's Seeds", wall: "#fbe6b0", roof: "#5a9a4a", sign: "🌱" },
  smith: { x: 86, y: 9, w: 5, h: 3, name: "Boaz's Toolsmith", wall: "#c8c0b8", roof: "#5a5f78", sign: "🔨" },
  tower: { x: 98, y: 9, w: 5, h: 3, name: "Quill's Tower", wall: "#e6d6f4", roof: "#7a4ab0", sign: "🐝" },
  cafe:  { x: 72, y: 29, w: 5, h: 3, name: "Nani's Bakery", wall: "#ffe0e0", roof: "#d8607a", sign: "🥐" },
  work:  { x: 82, y: 30, w: 5, h: 3, name: "Felix's Workshop", wall: "#cfe8e0", roof: "#2f8a8a", sign: "🪚" },
  ranch: { x: 93, y: 29, w: 5, h: 3, name: "Juniper's Ranch", wall: "#e8b890", roof: "#a8402a", sign: "🐔" },
  hut:   { x: 27, y: 36, w: 5, h: 3, name: "Captain Moss's Hut", wall: "#cfe0ee", roof: "#2a5a8a", sign: "⚓" },
  barn:  { x: 22, y: 5, w: 5, h: 3, name: "Your barn", wall: "#d8604a", roof: "#7a4a3a", mine: true },
};
