// Adventure! The Adventurers' Camp, treasure maps, chests, giant Blobs, the Moonlit Temple, and lots more to make, buy and create.

const gear = id => !!(S && S.gear && S.gear[id]);

// ================= Adventure gear: make it once and you always have it on =================
const GEAR = {
  bopper: ["Whetstone", "Your sword is sharper, and hits a bit harder", { wood: 20, sap: 3 }, q => { for (let i = 0; i < 8; i++) q(2 + i, 15 - i, 2, 2, WOOD1); ballish(q, 12, 5, 4, "#e8485a"); q(10, 3, 2, 2, "#ffb0b8"); }],
  starbopper: ["Ring of Strength", "Your sword hits a lot harder", { starbar: 1, silverbar: 2 }, q => { for (let i = 0; i < 8; i++) q(2 + i, 15 - i, 2, 2, "#8c96b0"); ballish(q, 12, 5, 4, "#ffd63a"); q(12, 0, 1, 2, "#fff4b0"); q(17, 5, 1, 1, "#fff4b0"); q(10, 3, 2, 2, "#fffbe0"); }],
  shield: ["Acorn Shield", "Monsters hurt you less", { wood: 30, copperbar: 2 }, q => { q(3, 3, 12, 8, "#a5683c"); q(4, 11, 10, 2, "#a5683c"); q(6, 13, 6, 2, "#8a5230"); q(8, 15, 2, 1, "#8a5230"); q(3, 2, 12, 3, "#5a3a24"); q(8, 0, 2, 2, "#5a3a24"); q(5, 6, 2, 4, "#d89a60"); }],
  boots: ["Springy Boots", "You walk faster everywhere", { cloth: 1, sap: 3, fibre: 20 }, q => { [2, 10].forEach(x => { q(x, 3, 5, 9, "#3a86c8"); q(x, 3, 5, 2, "#fff4e0"); q(x, 10, 7, 4, "#3a86c8"); q(x, 14, 7, 1, "#ffd63a"); q(x + 1, 16, 5, 1, "#ffd63a"); }); }],
  lamp: ["Firefly Lamp", "Lights up a lot more of the caves", { copperbar: 1, honey: 2 }, q => { q(6, 1, 6, 2, "#8c6a3a"); q(4, 4, 10, 11, "#5a3226"); q(5, 5, 8, 9, "#ffe88a"); q(7, 7, 2, 2, "#fffbe0"); q(10, 10, 2, 2, "#c8f060"); q(4, 15, 10, 2, "#8c6a3a"); }],
  minehat: ["Miner's Helmet", "You often find an extra bit of ore", { silverbar: 1, copperbar: 2 }, q => { q(4, 5, 10, 3, "#f0b030"); q(3, 8, 12, 4, "#f0b030"); q(1, 12, 16, 2, "#c88818"); q(7, 6, 4, 4, "#fffbe0"); q(5, 5, 2, 2, "#ffe48a"); }],
  compass: ["Treasure Compass", "An arrow points to the treasure on your map", { silverbar: 1, copperbar: 1 }, q => { ballish(q, 9, 9, 7, "#d8a030"); ballish(q, 9, 9, 5, "#fff8e8"); q(8, 5, 2, 4, "#e8303a"); q(8, 9, 2, 4, "#3a5a9a"); }],
};
function ballish(q, x, y, r, k) { for (let j = -r; j <= r; j++) { const n = Math.round(Math.sqrt(r * r - j * j)); q(x - n, y + j, n * 2 + 1, 1, shade(k, -j / r * 0.18)); } }
MAKE["Adventure gear"] = {};
Object.entries(GEAR).forEach(([id, [name, about, cost, draw]]) => { thing("gear_" + id, name, 0, draw, { about }); MAKE["Adventure gear"]["gear_" + id] = cost; });

// ================= Crafts: made from things on your farm. Good presents, and worth more than what's in them =================
const CRAFTS = {
  candle: ["Honey Candle", 145, { honey: 1, fibre: 2 }, q => { q(6, 7, 6, 9, "#ffd06a"); q(6, 7, 2, 9, "#ffe8a8"); q(8, 5, 1, 2, "#5a3226"); q(7, 1, 3, 4, "#ff9a2a"); q(8, 2, 1, 2, "#fff4b0"); q(4, 16, 10, 1, "#b87c48"); }],
  soap: ["Lemon Soap", 150, { goatmilk: 1, lemon: 1 }, q => { q(3, 8, 12, 7, "#fff0a0"); q(3, 8, 12, 2, "#fffbe0"); q(6, 11, 6, 1, "#e8c850"); q(12, 3, 3, 3, "#c8ecfc"); q(8, 5, 2, 2, "#c8ecfc"); }],
  basket: ["Woven Basket", 60, { fibre: 25 }, q => { q(4, 3, 1, 6, "#a5683c"); q(13, 3, 1, 6, "#a5683c"); q(5, 2, 8, 1, "#a5683c"); for (let y = 8; y < 16; y++) for (let x = 2; x < 16; x++) if (y < 14 || x > 3 && x < 14) q(x, y, 1, 1, (x >> 1) + (y >> 1) & 1 ? "#d8a860" : "#b8843c"); }],
  flute: ["Wooden Flute", 45, { wood: 8 }, q => { for (let i = 0; i < 13; i++) q(2 + i, 14 - i, 3, 3, i % 3 === 1 ? "#5a3226" : "#d89a60"); }],
  dreamcatcher: ["Dreamcatcher", 190, { feather: 1, fibre: 10 }, q => { for (let i = 0; i < 40; i++) { const a = i / 6.366; q(Math.round(8.5 + Math.cos(a) * 6), Math.round(7 + Math.sin(a) * 6), 1, 1, "#a5683c"); } q(3, 7, 11, 1, "#fff4e0"); q(8, 2, 1, 11, "#fff4e0"); q(8, 6, 2, 2, "#5ab0e8"); [4, 8, 12].forEach((x, i) => q(x, 13, 2, 4, ["#e8708c", "#ffffff", "#7ac8e0"][i])); }],
  teddy: ["Cuddly Teddy", 560, { cloth: 1, wool: 1 }, q => { ballish(q, 5, 3, 2, "#b87840"); ballish(q, 12, 3, 2, "#b87840"); ballish(q, 8, 6, 5, "#c8884c"); q(4, 11, 10, 6, "#c8884c"); q(6, 12, 6, 4, "#f0d0a0"); q(6, 5, 1, 2, EYE); q(10, 5, 1, 2, EYE); q(7, 8, 3, 1, "#5a3226"); q(6, 11, 5, 1, "#e8303a"); }],
  kite: ["Flying Kite", 330, { cloth: 1, wood: 4 }, q => { for (let i = 0; i < 6; i++) { q(8 - i, 1 + i, i * 2 + 1, 1, i % 2 ? "#e8483c" : "#ffd63a"); q(8 - i, 12 - i, i * 2 + 1, 1, "#3a86c8"); } q(8, 1, 1, 12, "#5a3226"); q(9, 13, 2, 1, "#ffd63a"); q(11, 14, 2, 1, "#e8483c"); q(9, 16, 2, 1, "#3a86c8"); }],
  quilt: ["Patchwork Quilt", 760, { cloth: 2, fluff: 1 }, q => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) q(1 + i * 4, 1 + j * 4, 4, 4, ["#e8708c", "#ffe07a", "#7ac8e0", "#8fcc50"][(i + j * 3) % 4]); [1, 5, 9, 13].forEach(p => { q(p, 1, 1, 16, "#fff4e0"); q(1, p, 16, 1, "#fff4e0"); }); }],
  necklace: ["Pearl Necklace", 430, { pearl: 1, silverbar: 1 }, q => { for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; q(Math.round(8 + Math.cos(a) * 6), Math.round(4 + Math.sin(a) * 8), 2, 2, i % 2 ? "#ffffff" : "#e0d8f0"); } q(7, 13, 4, 4, "#ffe8f4"); }],
  sunring: ["Sunstone Ring", 420, { sunstone: 1, silverbar: 1 }, q => { for (let i = 0; i < 40; i++) { const a = i / 6.366; q(Math.round(8 + Math.cos(a) * 5), Math.round(11 + Math.sin(a) * 5), 2, 2, "#dfe7f2"); } q(6, 1, 6, 5, "#ffc93a"); q(7, 2, 2, 2, "#fff8c8"); }],
  crown: ["Golden Crown", 1250, { starbar: 1, sapphire: 2, sunstone: 2 }, q => { q(2, 8, 14, 7, "#ffc93a"); [2, 8, 14].forEach(x => q(x, 3, 2, 5, "#ffc93a")); q(2, 14, 14, 1, "#d89a18"); q(4, 10, 2, 3, "#3a86e8"); q(12, 10, 2, 3, "#3a86e8"); q(8, 10, 2, 3, "#ff8a2a"); }],
  bottleship: ["Ship in a Bottle", 340, { wood: 10, cloth: 1 }, q => { q(1, 6, 13, 9, "#c8ecfc"); q(14, 9, 3, 3, "#c8ecfc"); q(16, 9, 2, 3, "#a5683c"); q(3, 12, 9, 2, "#8a5230"); q(7, 7, 1, 5, "#5a3226"); q(4, 8, 3, 3, "#ffffff"); q(8, 8, 3, 3, "#ffffff"); q(2, 14, 11, 1, "#3a86c8"); }],
};
MAKE.Crafts = {}; Object.entries(CRAFTS).forEach(([id, [name, sell, cost, draw]]) => { thing(id, name, sell, draw, { about: "A lovely present, or sell it for " + sell + " coins" }); MAKE.Crafts[id] = cost; });

// ================= Eight new meals =================
meal("burger", "Farm Burger", 330, 115, { bread: 1, cheese: 1, tomato: 1 }, q => { q(3, 4, 12, 4, "#d8923c"); q(4, 3, 10, 1, "#f0b868"); q(2, 8, 14, 1, "#7ac04a"); q(3, 9, 12, 2, "#e8483c"); q(2, 11, 14, 1, "#ffd35a"); q(3, 12, 12, 2, "#7a4030"); q(3, 14, 12, 2, "#d8923c"); });
meal("tacos", "Crunchy Tacos", 210, 85, { corn: 1, chilli: 1, cheese: 1 }, q => { for (let i = 0; i < 7; i++) q(2 + Math.max(0, 3 - i), 7 + i, 14 - Math.max(0, 3 - i) * 2, 1, "#f0c050"); q(4, 5, 10, 3, "#7ac04a"); q(5, 4, 2, 2, "#e8303a"); q(10, 4, 2, 2, "#ffe07a"); });
meal("honeycake", "Honey Cake", 240, 90, { honey: 1, egg: 1, bread: 1 }, plate("#e0a040", ["#ffe48a", "#fff4c8", "#ffe48a"])); meal("sushi", "Lake Sushi", 170, 80, { anyfish: 1, fibre: 4 }, q => { [2, 7, 12].forEach((x, i) => { q(x, 7, 4, 8, "#1d3a2c"); q(x, 6, 4, 3, "#ffffff"); q(x + 1, 7, 2, 1, ["#ff8a5a", "#ffd35a", "#8fcc50"][i]); }); });
meal("fruitpop", "Mango Ice Pop", 120, 60, { mango: 1, milk: 1 }, q => { q(5, 2, 8, 10, "#ffa83a"); q(5, 2, 2, 10, "#ffd08a"); q(6, 1, 6, 1, "#ffa83a"); q(8, 12, 2, 5, "#e8c890"); }); meal("trailmix", "Trail Mix", 70, 55, { acorn: 1, chestnut: 1, berries: 1 }, q => { q(4, 5, 10, 11, "#c89058"); q(4, 5, 10, 2, "#8a5a34"); [[6, 9], [10, 8], [8, 12], [11, 12]].forEach(([x, y], i) => q(x, y, 2, 2, ["#e8303a", "#5a3226", "#ffd35a", "#8a4ac0"][i])); });
meal("spaghetti", "Tomato Spaghetti", 230, 95, { tomato: 2, egg: 1, bread: 1 }, plate("#ffe08a", ["#e8303a", "#7ac04a", "#e8303a"])); meal("starsoup", "Starlight Soup", 480, 150, { star: 1, mushroom: 2, cream: 1 }, bowl("#7a5ad0", ["#ffe04a", "#ffffff", "#ffe04a", "#c8b0ff"]));

// ================= New things for your farm =================
const PT = "Pretty things", FT = "Fun things", BP2 = "By post";
buildable(PT, "wishwell", "Wishing Well", "Throw in 10 coins a day and make a wish", { stone: 30, wood: 10 }, 26, 34, q => { [4, 20].forEach(x => q(x, 8, 2, 14, WOOD1)); for (let i = 0; i < 8; i++) q(12 - i - (i >> 1), i, 2 + i * 2 + (i >> 1) * 2, 1, i % 2 ? "#c8483c" : "#e0685a"); q(3, 20, 20, 11, "#9a96aa"); q(3, 20, 20, 2, "#c8c4d4"); q(5, 21, 16, 2, "#3a7ac8"); [6, 12, 18].forEach(x => q(x, 25, 1, 5, "#7a7690")); });
buildable(PT, "windchime", "Wind Chimes", "Ting, ting, ting", { wood: 6, copper: 2 }, 20, 32, q => { q(9, 2, 2, 28, WOOD1); q(2, 2, 16, 2, WOOD2); [3, 6, 12, 15].forEach((x, i) => { q(x, 4, 1, 3, "#fff4e0"); q(x, 7, 2, 7 + i % 2 * 3, i % 2 ? "#8c96b0" : "#dfe7f2"); }); });
buildable(PT, "fairyhouse", "Fairy House", "Is somebody home? Best look at night", { wood: 10, mushroom: 1 }, 22, 26, q => { q(6, 12, 10, 12, "#fff0dc"); q(6, 12, 2, 12, "#ffffff"); q(9, 17, 4, 7, "#8a5230"); q(12, 20, 1, 1, "#ffd63a"); for (let i = 0; i < 9; i++) q(11 - i - 2, 3 + i, i * 2 + 4, 1, i % 4 === 1 ? "#ff9ab8" : "#d8487a"); q(6, 8, 3, 2, "#ffffff"); q(13, 9, 3, 2, "#ffffff"); q(14, 14, 1, 2, "#ffe07a"); });
buildable(PT, "teatable", "Tea Table", "Sit down for a cup of tea, once a day", { wood: 15, cloth: 1 }, 28, 24, q => { q(6, 12, 16, 3, "#fff4f8"); q(5, 14, 18, 4, "#ffc8d8"); q(13, 18, 3, 4, WOOD1); q(1, 11, 4, 11, WOOD1); q(23, 11, 4, 11, WOOD1); q(11, 6, 6, 6, "#7ac8e0"); q(17, 7, 2, 3, "#7ac8e0"); q(9, 7, 2, 1, "#7ac8e0"); q(12, 5, 4, 1, "#fff4e0"); q(7, 10, 3, 2, "#ffffff"); q(19, 10, 3, 2, "#ffffff"); });
buildable(PT, "bunting", "Party Flags", "Hooray!", { cloth: 1, wood: 4 }, 30, 28, q => { [1, 27].forEach(x => q(x, 2, 2, 24, WOOD1)); for (let i = 0; i < 24; i++) q(3 + i, 4 + Math.round(Math.sin(i / 23 * 3.14) * 4), 1, 1, "#fff4e0"); [4, 9, 14, 19, 23].forEach((x, i) => { const y = 5 + Math.round(Math.sin((x - 3) / 23 * 3.14) * 4); for (let j = 0; j < 4; j++) q(x + (j >> 1), y + j, 4 - (j >> 1) * 2, 1, ["#e8483c", "#ffd63a", "#5ab048", "#3a86c8", "#d8709a"][i]); }); });
buildable(PT, "swanplanter", "Swan Planter", "A stone swan full of flowers", { stone: 18, fibre: 6 }, 24, 26, q => { q(5, 15, 15, 8, "#e8e4f0"); q(7, 23, 11, 1, "#b8b4c8"); q(17, 5, 3, 12, "#e8e4f0"); q(17, 4, 5, 4, "#ffffff"); q(22, 6, 2, 2, "#f58a1f"); q(20, 5, 1, 1, EYE); [6, 9, 12, 14].forEach((x, i) => { q(x, 11 - i % 2 * 2, 1, 5, LEAF); q(x - 1, 9 - i % 2 * 2, 3, 3, ["#ff7fb0", "#ffd63a", "#b088ff", "#ff7fb0"][i]); }); });
buildable(FT, "easel", "Painting Easel", "Paint your very own picture! Press E on it", { wood: 12, fibre: 4 }, 24, 34, (q, c) => easelDraw(q, "")); buildable(FT, "namesign", "Write-your-own Sign", "Write anything you like on it. Press E on it", { wood: 8 }, 24, 24, q => { q(4, 10, 2, 13, WOOD3); q(18, 10, 2, 13, WOOD3); q(1, 3, 22, 11, WOOD1); q(1, 3, 22, 2, WOOD2); [6, 8, 10].forEach((y, i) => q(4, y, 16 - i * 4, 1, "#fff0c8")); });
buildable(FT, "trampoline", "Trampoline", "Boing!", { cloth: 1, copper: 3 }, 30, 20, q => { [4, 13, 24].forEach(x => q(x, 10, 2, 8, "#6a7490")); q(2, 7, 26, 5, "#3a86c8"); q(4, 6, 22, 1, "#3a86c8"); q(4, 7, 22, 4, "#2a2440"); q(4, 7, 22, 1, "#4a4468"); q(2, 11, 26, 1, "#285a90"); });
buildable(FT, "drum", "Big Drum", "Boom, boom, boom!", { wood: 14, cloth: 1 }, 22, 22, q => { q(3, 5, 16, 15, "#c8483c"); q(3, 5, 16, 3, "#fff4e0"); q(3, 18, 16, 2, "#ffc93a"); q(3, 8, 16, 1, "#ffc93a"); for (let i = 0; i < 9; i++) { q(3 + i, 9 + i, 1, 1, "#fff4e0"); q(18 - i, 9 + i, 1, 1, "#fff4e0"); } });
buildable(FT, "strawbot", "Tin Robot", "Beep boop. It waves at everybody", { copperbar: 1, stone: 10 }, 24, 34, q => { q(11, 0, 2, 4, "#8c96b0"); q(10, 0, 4, 2, "#e8303a"); q(6, 4, 12, 9, "#b8c2d4"); q(6, 4, 12, 2, "#dfe7f2"); q(8, 7, 3, 3, "#7af0d0"); q(13, 7, 3, 3, "#7af0d0"); q(9, 11, 6, 1, "#4a5470"); q(4, 14, 16, 11, "#8c96b0"); q(4, 14, 16, 2, "#b8c2d4"); q(8, 17, 3, 3, "#ffd63a"); q(13, 17, 3, 3, "#e8303a"); q(1, 10, 3, 9, "#b8c2d4"); q(20, 15, 3, 9, "#b8c2d4"); q(6, 25, 4, 7, "#6a7490"); q(14, 25, 4, 7, "#6a7490"); });
[
  ["topiary", "Rabbit Bush", "A bush cut to look like a rabbit", 300, 24, 34, (q, c) => { lumps(c, [[11, 22, 8], [11, 13, 6], [8, 5, 3], [14, 5, 3]], ["#2a6a34", "#3a8a3c", "#55a844", "#7ac858", "#a8e078"], 0.3); q(8, 30, 7, 3, "#a5683c"); }],
  ["jukebox", "Jukebox", "Press E to play a tune", 900, 24, 34, q => { q(3, 4, 18, 27, "#8a3a5a"); q(5, 2, 14, 2, "#8a3a5a"); q(5, 5, 14, 10, "#ffd06a"); q(7, 7, 10, 6, "#7ac8e0"); q(9, 9, 6, 2, "#2a2440"); q(5, 17, 14, 11, "#c8587a"); [7, 10, 13, 16].forEach((x, i) => q(x, 18, 1, 9, "#ffd06a")); q(3, 4, 1, 27, "#ff8ab0"); }],
  ["popcorn", "Popcorn Cart", "One free box every day", 1200, 28, 34, q => { q(3, 2, 22, 4, "#e8483c"); [6, 12, 18].forEach(x => q(x, 2, 3, 4, "#ffffff")); q(5, 6, 18, 12, "#d8f0fc"); [[7, 12], [11, 11], [15, 12], [19, 11], [9, 14], [13, 14], [17, 14], [6, 15], [20, 15]].forEach(([x, y]) => q(x, y, 3, 3, "#fff4c8")); q(3, 18, 22, 8, "#e8483c"); q(3, 18, 22, 2, "#ffc93a"); q(6, 25, 7, 7, "#5a3226"); q(16, 25, 7, 7, "#5a3226"); q(8, 27, 3, 3, "#ffc93a"); q(18, 27, 3, 3, "#ffc93a"); }],
  ["crystallamp", "Crystal Lamp", "Glows purple all night long", 700, 20, 32, q => { q(5, 26, 10, 4, "#6a6480"); q(8, 5, 5, 21, "#b48aff"); q(8, 5, 2, 21, "#e0c8ff"); q(9, 2, 3, 3, "#d8b8ff"); q(4, 15, 4, 11, "#8a5ae0"); q(4, 15, 1, 11, "#c8a8ff"); q(13, 12, 4, 14, "#9a6af0"); }],
  ["goldduck", "Golden Duck", "Nobody knows why. Everybody loves it", 2500, 26, 28, q => { ballish(q, 11, 16, 7, "#ffc93a"); ballish(q, 17, 8, 5, "#ffd63a"); q(22, 8, 4, 2, "#e88a1f"); q(18, 6, 2, 2, EYE); q(7, 15, 7, 3, "#e8a820"); q(4, 23, 16, 3, "#8a5230"); q(14, 4, 3, 2, "#fff4b0"); }],
  ["bigteapot", "Giant Teapot", "For very, very thirsty people", 1100, 32, 30, q => { ballish(q, 15, 17, 9, "#5ab0c8"); q(24, 13, 3, 5, "#5ab0c8"); q(26, 9, 3, 6, "#5ab0c8"); q(2, 12, 4, 2, "#5ab0c8"); q(1, 13, 2, 8, "#5ab0c8"); q(2, 20, 5, 2, "#5ab0c8"); q(10, 7, 11, 2, "#fff4e0"); q(14, 4, 3, 3, "#e8708c"); [[10, 16], [15, 19], [19, 15]].forEach(([x, y]) => { q(x, y, 3, 3, "#ffffff"); q(x + 1, y + 1, 1, 1, "#ffd63a"); }); q(9, 26, 13, 2, "#3a8aa0"); }],
  ["dinobones", "Dinosaur Bones", "Somebody dug these up a long time ago", 1800, 38, 32, q => { const K = "#f0e4c8", D = "#c8b48c"; q(26, 3, 10, 6, K); q(28, 9, 8, 2, K); q(33, 5, 2, 2, EYE); for (let x = 29; x < 36; x += 2) q(x, 9, 1, 2, "#ffffff"); q(23, 6, 4, 8, K); for (let i = 0; i < 20; i++) q(4 + i, 13 + Math.round(Math.abs(i - 12) / 4), 2, 2, K); [9, 12, 15, 18, 21].forEach(x => q(x, 15, 1, 7, D)); q(10, 19, 3, 10, K); q(19, 19, 3, 10, K); q(9, 28, 5, 2, K); q(18, 28, 5, 2, K); q(1, 18, 4, 2, K); }],
  ["marblecat", "Marble Lion", "Guards your gate and never blinks", 800, 26, 32, q => { q(4, 26, 18, 4, "#a8a4b8"); ballish(q, 13, 9, 8, "#c8c4d4"); ballish(q, 13, 10, 5, "#f0eef8"); q(10, 8, 2, 2, "#6a6680"); q(15, 8, 2, 2, "#6a6680"); q(12, 11, 3, 2, "#8a86a0"); q(7, 17, 12, 9, "#e8e4f0"); q(8, 20, 3, 6, "#ffffff"); q(15, 20, 3, 6, "#ffffff"); }],
  ["hotballoon", "Little Balloon Ride", "Tied down, just in case", 1500, 30, 46, q => { for (let y = 0; y < 24; y++) { const n = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 11) / 12.5) ** 2)) * 13); for (let i = -n; i <= n; i++) q(15 + i, 1 + y, 1, 1, shade(Math.floor((i + 40) / 5) % 2 ? "#ffd63a" : "#e8483c", -i * 0.018)); } q(9, 25, 1, 8, "#fff4e0"); q(20, 25, 1, 8, "#fff4e0"); q(8, 33, 14, 10, "#b8843c"); q(8, 33, 14, 2, "#e8b868"); }],
  ["stargazer", "Star Fountain", "The water sparkles like the night sky", 2200, 34, 32, q => { q(2, 22, 30, 8, "#6a74a8"); q(4, 20, 26, 2, "#8c96c8"); q(5, 21, 24, 3, "#4a6ae0"); q(15, 8, 4, 14, "#8c96c8"); q(9, 10, 16, 3, "#8c96c8"); q(10, 10, 14, 1, "#7ab0ff"); q(16, 2, 2, 7, "#ffe04a"); q(14, 4, 6, 2, "#ffe04a"); [[8, 15], [25, 16], [12, 17], [22, 14], [6, 19], [27, 19]].forEach(([x, y]) => q(x, y, 1, 3, "#a8e0ff")); }],
].forEach(([id, name, about, cost, w, h, d]) => buildable(BP2, id, name, about, { coins: cost }, w, h, d));
Object.assign(GLOWS, { crystallamp: 180, fairyhouse: 90, stargazer: 130 });
// Prizes you can only win. They go down on your farm like anything else
buildable("x", "trophy_glow", "King Blob Trophy", "You beat King Blob!", {}, 22, 28, q => trophyDraw(q, "#5ab048")); buildable("x", "trophy_ruins", "Sand Blob Trophy", "You beat the Great Sand Blob!", {}, 22, 28, q => trophyDraw(q, "#d8a850")); buildable("x", "trophy_fire", "Magma Blob Trophy", "You beat the Magma Blob!", {}, 22, 28, q => trophyDraw(q, "#e8582a"));
buildable("x", "moonstatue", "Moon Guardian", "The treasure of the Moonlit Temple. It glows!", {}, 26, 38, q => { q(4, 32, 18, 4, "#5a7a74"); q(8, 16, 10, 16, "#8ab0a4"); q(8, 16, 2, 16, "#c0e0d4"); ballish(q, 13, 9, 8, "#d8f8ec"); ballish(q, 16, 7, 6, "#8ab0a4"); q(9, 20, 2, 2, "#2a4a44"); q(14, 20, 2, 2, "#2a4a44"); q(10, 25, 6, 1, "#2a4a44"); }); GLOWS.moonstatue = 200; delete MAKE.x;
function trophyDraw(q, k) { q(5, 22, 12, 4, WOOD1); q(9, 16, 4, 6, "#d89a18"); q(5, 9, 12, 8, "#ffc93a"); q(5, 9, 3, 8, "#fff0a0"); q(2, 10, 3, 4, "#ffc93a"); q(17, 10, 3, 4, "#ffc93a"); ballish(q, 11, 5, 5, k); q(9, 4, 1, 2, "#fff"); q(13, 4, 1, 2, "#fff"); }

// ---- Your own pictures ----
const PAINTS = ["#fff8ec", "#1d1220", "#8a8698", "#ffffff", "#e8303a", "#f58a1f", "#ffd63a", "#8fcc50", "#2f8a50", "#7ac8f0", "#3a6ad8", "#8a4ac0", "#ff8fb8", "#8a5230", "#d8a860", "#ffd0b0"];
function easelDraw(q, art) { q(4, 14, 2, 18, WOOD3); q(18, 14, 2, 18, WOOD3); q(11, 0, 2, 30, WOOD3); q(2, 3, 20, 20, WOOD1); q(2, 3, 20, 1, WOOD2); q(4, 5, 16, 16, PAINTS[0]); if (art) for (let i = 0; i < 256; i++) { const k = parseInt(art[i], 16); if (k) q(4 + i % 16, 5 + (i >> 4), 1, 1, PAINTS[k]); } else { q(6, 15, 12, 4, "#8fcc50"); ballish(q, 15, 9, 2, "#ffd63a"); q(8, 12, 4, 4, "#e8485a"); } q(1, 23, 22, 2, WOOD2); }
const easelArt = art => psprite("easel" + art, 24, 34, c => easelDraw((...r) => dotpx(c, ...r), art), EDGE, [12, 31, 11]);
function openEasel(o) {
  let ink = 4, big = false; const px = (o.art || "0".repeat(256)).split("");
  panel("<h2>🎨 Paint a picture</h2><div class='paintbox'><canvas id='paint' width='16' height='16'></canvas><div><div class='inks'>" + PAINTS.map((c, i) => "<button class='ink" + (i === ink ? " on" : "") + "' data-ink='" + i + "' aria-label='Colour " + (i + 1) + "' style='background:" + c + "'></button>").join("") + "</div><p>Click and drag to paint.</p></div></div>" + btn("Big brush", () => { big = !big; }, "alt") + btn("Start again", () => { px.fill("0"); show(); }, "alt") + btn("Hang it up!", closePanel), () => { const was = o.art; o.art = px.some(p => p !== "0") ? px.join("") : ""; if (o.art && o.art !== was) { S.painted = (S.painted || 0) + 1; playJingle(); toast("🎨 What a masterpiece!"); } store(); });
  const c = el("paint"), x = c.getContext("2d"), show = () => px.forEach((p, i) => { x.fillStyle = PAINTS[parseInt(p, 16)]; x.fillRect(i % 16, i >> 4, 1, 1); });
  const dab = e => { const r = c.getBoundingClientRect(), a = Math.floor((e.clientX - r.left) / r.width * 16), b = Math.floor((e.clientY - r.top) / r.height * 16); for (let j = 0; j <= (big ? 1 : 0); j++) for (let i = 0; i <= (big ? 1 : 0); i++) if (a + i >= 0 && a + i < 16 && b + j >= 0 && b + j < 16) px[(b + j) * 16 + a + i] = ink.toString(16); show(); };
  c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (er) { /* fine without it */ } dab(e); }; c.onpointermove = e => { if (e.buttons) dab(e); };
  document.querySelectorAll("#panel .ink").forEach(b => b.onclick = () => { ink = +b.dataset.ink; document.querySelectorAll("#panel .ink").forEach(i => i.classList.toggle("on", i === b)); }); show();
}
function openSign(o) { panel("<h2>🪧 Your sign</h2><p>" + (o.text ? "It says: <b>“" + safe(o.text) + "”</b>" : "It's blank. What should it say?") + "</p><p><input type='text' id='signtext' maxlength='40' value=\"" + safe(o.text || "") + "\"></p>" + btn("Write it", () => { o.text = el("signtext").value.trim().slice(0, 40); store(); closePanel(); toast(o.text ? "✏️ “" + safe(o.text) + "”" : "The sign is blank."); }) + closeBtn()); }
const ONCE = (o, f) => () => { if (o.used === today()) return toast("Once a day is enough. Come back tomorrow!"); o.used = today(); f(); };
const BOINGS = ["Boing!", "Boiiing! You can see over the hedge!", "BOINGGG! You nearly touched a cloud!"];
function advMore(o, k, f) {
  if (o.k === "easel") return ["Paint a picture", () => openEasel(o)]; if (o.k === "namesign") return ["Read or write the sign", () => openSign(o)];
  if (o.k === "wishwell") return ["Make a wish (10 coins)", () => { if (o.used !== today() && S.coins < 10) return toast("You need 10 coins to make a wish."); ONCE(o, () => { coins(-10); sfx.splash(); const r = Math.random(); if (r < 0.3) { S.luck = Math.max(S.luck || 0, 1); toast("🍀 You feel lucky today!"); } else if (r < 0.6) { coins(60); toast("🪙 The well gives you back 60 coins!"); } else if (r < 0.75) { give("tmap"); } else { S.energy = Math.min(S.max, S.energy + 30); toast("💗 You feel full of energy! +30"); } })(); }];
  if (o.k === "teatable") return ["Have a cup of tea", ONCE(o, () => { S.energy = Math.min(S.max, S.energy + 25); sfx.pop(); toast("🫖 Slurp! Lovely. +25 energy"); })]; if (o.k === "popcorn") return ["Take a box of popcorn", ONCE(o, () => { S.energy = Math.min(S.max, S.energy + 20); sfx.pop(); toast("🍿 Pop pop pop! Yum. +20 energy"); })];
  if (o.k === "trampoline") return ["Bounce!", () => { playTone(0, 0.35, 200, 900, 0.14); o.shake = 0.3; toast(pick(BOINGS)); }]; if (o.k === "drum") return ["Bang the drum", () => { [0, 0.25, 0.4].forEach(d => playNoise(d, 0.15, 220, 80, 0.4)); o.shake = 0.3; }];
  if (o.k === "windchime") return ["Ring the chimes", () => [0, 1, 2, 3].forEach(i => playTone(i * 0.14, 0.4, [1047, 1319, 1568, 2093][(i * 3) % 4], [1047, 1319, 1568, 2093][(i * 3) % 4], 0.06))];
  if (o.k === "jukebox") return ["Play a tune", () => [523, 659, 784, 659, 880, 784, 659, 523, 587, 659, 523].forEach((n, i) => playTone(i * 0.18, 0.17, n, n, 0.09))]; if (o.k === "strawbot") return ["Say hello to the robot", () => { playTone(0, 0.08, 800, 800, 0.08); playTone(0.1, 0.12, 1200, 1200, 0.08); toast("🤖 “" + pick(["BEEP. HELLO, FARMER.", "BOOP. I LIKE TURNIPS.", "BEEP BOOP. NICE HAT.", "I COUNTED THE CLOUDS. THERE WERE SOME."]) + "”"); }];
  return null;
}
const advObjArt = (k, o) => mineArt(k, o) || (k === "easel" && o.art ? easelArt(o.art) : CAVE_ART[k] ? caveThing(k, o) : null);

// ================= Treasure maps =================
thing("tmap", "Treasure Map", 60, q => { q(2, 3, 14, 12, "#f0d8a0"); q(2, 3, 14, 1, "#fff0c8"); q(2, 14, 14, 1, "#c8a060"); q(4, 11, 2, 1, "#8a5a3a"); q(7, 10, 2, 1, "#8a5a3a"); q(9, 8, 1, 1, "#8a5a3a"); [[11, 5], [12, 6], [13, 7], [13, 5], [11, 7]].forEach(([x, y]) => q(x, y, 1, 1, "#d8303a")); }, { about: "Hold it and press Space to read it" });
const DIG_ZONES = ["lane", "lake", "river", "woods", "beach", "village"];
function hideTreasure() {
  for (let n = 0; n < 400; n++) {
    const z = pick(DIG_ZONES), Z = ZONES[z], x = Math.floor(rnd(Z.x + 3, Z.x + Z.w - 3)), y = Math.floor(rnd(Math.max(8, Z.y + 3), Z.y + Z.h - 3)); if (!"gs".includes((map[y] || [])[x] || "c") || valleySolid(x, y) || S.objs[key(x, y)] || inFarm(x, y) || x > 107 && x < 119 && y > 41 && y < 48) continue;
    if (findPath(40, 17, x, y).length) return S.tmap = { x, y, z };
  }
  return S.tmap = { x: 60, y: 17, z: "lane" };
}
function readMap() {
  if (!S.tmap) { if (!take("tmap")) return; hideTreasure(); store(); } const m = S.tmap, Z = ZONES[m.z];
  panel("<h2>" + ITEMS.tmap.icon + " Treasure map</h2><canvas id='tmap' class='tmap' width='260' height='170'></canvas><p>The treasure is buried in <b>" + Z.name + "</b>. Find the same spot, stand on the red X and dig! (Press <b>E</b>)</p>" + closeBtn("Let's go!"));
  const x = el("tmap").getContext("2d"), q = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); }, n = 10, x0 = m.x - 13, y0 = Math.max(0, m.y - 8); q(0, 0, 260, 170, "#f0d8a0");
  for (let j = 0; j < 17; j++) for (let i = 0; i < 26; i++) { const a = x0 + i, b = y0 + j, c = (map[b] || [])[a], F = fixed[key(a, b)], o = S.objs[key(a, b)], u = i * n, v = j * n; if (!c || c === "c") q(u, v, n, n, "#b89868"); else if (c === "w") { q(u, v, n, n, "#a8c8c0"); if ((a + b) % 3 === 0) q(u + 2, v + 4, 5, 1, "#6a9a98"); } else if (c === "p" || c === "k" || c === "d") q(u, v, n, n, "#dcb878"); else if (c === "s") q(u, v, n, n, "#f8e8b8");
    if (BUILDINGS[F]) q(u, v, n, n, "#c87858"); else if (F && F !== "edge") q(u + 1, v + 1, 8, 8, "#a88058"); else if (F === "edge" || o && o.k === "tree") { q(u + 2, v + 1, 6, 5, "#8a9a58"); q(u + 4, v + 6, 2, 3, "#8a5a3a"); } }
  const cx = (m.x - x0) * n + 5, cy = (m.y - y0) * n + 5; for (let i = -6; i <= 6; i++) { q(cx + i - 1, cy + i - 1, 3, 3, "#d8303a"); q(cx - i - 1, cy + i - 1, 3, 3, "#d8303a"); }
  const mx = Math.floor((me.x - x0) * n), my = Math.floor((me.y - y0) * n); if (place === "valley" && mx > 4 && my > 4 && mx < 256 && my < 166) { q(mx - 3, my - 3, 7, 7, "#fff"); q(mx - 2, my - 2, 5, 5, "#3a86c8"); }
  for (let i = 0; i < 260; i += 2) { q(i, 0, 2, 2 + hash(i, 1) * 5, "#c8a060"); q(i, 168 - hash(i, 2) * 5, 2, 7, "#c8a060"); } for (let i = 0; i < 170; i += 2) { q(0, i, 2 + hash(3, i) * 5, 2, "#c8a060"); q(258 - hash(4, i) * 5, i, 7, 2, "#c8a060"); }
}
// What's inside a chest. best: 1 is an ordinary one, 2 and 3 are better
function openLoot(title, best) {
  const got = [], add = (id, n = 1) => { const g = got.find(g => g[0] === id); g ? g[1] += n : got.push([id, n]); }, c = Math.floor(rnd(60, 130)) * best; S.loots = (S.loots || 0) + 1;
  add(pick(["copper", "silver", "bait", "mystery", "trailmix"]), 2 + best); add(pick(["ruby", "sapphire", "copperbar", "silverbar", "pearl", "rope"]), best > 2 ? 2 : 1); if (best > 1) add(pick(["star", "silverbar", "crystal", "sunstone", "emberstone"]), 2); if (Math.random() < 0.3) add(randomTreasure()); if (best === 1 && Math.random() < 0.25) add("tmap");
  got.forEach(([id, n]) => give(id, n, true)); coins(c); playJingle(); panel("<h2>" + ITEMS.chest.icon + " " + title + "</h2><p>Inside you find:</p><p><b>" + got.map(([id, n]) => n + " " + ITEMS[id].icon + " " + ITEMS[id].name).join("<br>") + "<br>🪙 " + c + "</b></p>" + closeBtn("Wow!"));
}
function digTreasure() { const m = S.tmap; S.tmap = null; S.mapsDone = (S.mapsDone || 0) + 1; spend(4); sfx.dig(); bits({ x: m.x, y: m.y }, "#8a5a3a"); openLoot("Buried treasure!", 3); store(); }

// ================= The Adventurers' Camp, in Bramble Woods =================
const CAMP = { x: 104, y: 66 }, TEMPLE = { x: 128, y: 50, w: 9, h: 4 };
CAVES.temple = { name: "the Moonlit Temple", out: [132.5, 54.6], ores: ["copper"], hint: "" };
const RANKS = [[0, "Beginner"], [3, "Scout"], [8, "Trailblazer"], [15, "Pathfinder"], [25, "Hero"], [40, "Legend"]], rankAt = n => RANKS.filter(r => r[0] <= n).length - 1;
const RANK_PRIZES = [null, ["2 treasure maps", () => give("tmap", 2, true)], ["500 coins", () => coins(500)], ["2 Star Bars", () => give("starbar", 2, true)], ["1,500 coins", () => coins(1500)], ["a Golden Crown and 3,000 coins", () => { give("crown", 1, true); coins(3000); }]];
const total = o => Object.values(o || {}).reduce((a, n) => a + (+n || 0), 0);
const JOBS = {
  foes: ["Beat # monsters in the mines", [6, 14], 25, () => S.foes || 0], rocks: ["Break # rocks in the caves", [15, 30], 9, () => S.broke || 0], fish: ["Catch # fish", [3, 6], 45, () => total(S.stats.fish)], wild: ["Say hello to # wild creatures", [2, 4], 70, () => total(S.met)],
  loot: ["Open # chest", [1, 1], 260, () => S.loots || 0], floors: ["Climb down # ladders", [3, 6], 60, () => S.climbs || 0], pick: ["Chop down # trees", [4, 8], 35, () => S.chopped || 0],
};
function newJobs() {
  if (S.jobDay === today()) return; S.jobDay = today(); S.jobs = (S.jobs || []).filter(j => !j.done && JOBS[j.t]);
  while (S.jobs.length < 3) { const t2 = pick(Object.keys(JOBS).filter(t2 => !S.jobs.some(j => j.t === t2))), [, [a, b], pay2, f] = JOBS[t2], n = Math.floor(rnd(a, b + 1)); S.jobs.push({ t: t2, n, from: f(), pay: Math.round((60 + n * pay2) / 10) * 10 }); }
}
const jobGot = j => Math.max(0, Math.min(j.n, JOBS[j.t][3]() - j.from)), stampNext = () => RANKS[rankAt(S.stamps || 0) + 1];
function finishJob(j) {
  if (j.done || jobGot(j) < j.n) return; j.done = true; coins(j.pay); const was = rankAt(S.stamps || 0); S.stamps = (S.stamps || 0) + 1; const now = rankAt(S.stamps); playJingle(); store();
  if (now > was) { const p = RANK_PRIZES[now]; p[1](); panel("<h2>🏕️ You're a " + RANKS[now][1] + "!</h2><p>“Well, stripe my whiskers! That's " + S.stamps + " stamps. I hereby name you a <b>" + RANKS[now][1] + "</b>.”</p><p>🎁 <b>Prize: " + p[0] + "</b></p>" + closeBtn("Hooray!"), openCamp); } else openCamp();
}
function openCamp() {
  newJobs(); const n = S.stamps || 0, next = stampNext(), mapToday = S.mapBought === today(), sell = (id, cost, off, word) => row(ITEMS[id].icon, ITEMS[id].name, ITEMS[id].food ? "+" + ITEMS[id].food + " energy" : ITEMS[id].about || "", off ? word : btn("🪙 " + cost, () => { if (S.coins < cost) return; coins(-cost); give(id, 1, true); if (id === "tmap") S.mapBought = today(); sfx.coin(); openCamp(); }, "", S.coins < cost)), old = document.querySelector("#panel .card"), y = old && panelOpen ? old.scrollTop : 0;
  panel("<h2>🏕️ The Adventurers' Camp</h2><p>“I'm Bristle, and I've been to the bottom of every hole in this valley. Do three jobs and I'll make you a Scout!”</p><p>You're a <b>" + RANKS[rankAt(n)][1] + "</b> with " + n + " stamp" + (n === 1 ? "" : "s") + ". " + (next ? next[0] - n + " more to become a " + next[1] + "." : "There's nothing left to teach you!") + "</p><h3>Jobs</h3><div class='rows'>" + S.jobs.map(j => { const g = jobGot(j); return row(j.done ? "⭐" : "📜", JOBS[j.t][0].replace("#", j.n), (j.done ? "Done! There'll be a new job tomorrow." : g + " of " + j.n + " · pays 🪙 " + j.pay + " and a stamp"), j.done ? "" : btn("Finished!", () => finishJob(j), "", g < j.n)); }).join("") + "</div><h3>Bristle's shop</h3>" + purse() + "<div class='rows'>" + sell("tmap", 150, mapToday, "One a day!") + sell("trailmix", 60) + sell("rope", 240) + sell("bait", 12) + sell("mystery", 200) + "</div><p>You can make a shield, a compass and more in your build menu, under Adventure gear.</p>" + closeBtn("Off I go!"));
  document.querySelector("#panel .card").scrollTop = y;
}
// Bristle: a badger with a big hat and a bigger moustache
const bristleArt = f => psprite("bristle" + f, 26, 34, c => { const q = (...r) => dotpx(c, ...r); q(8, 29, 4, 3, "#2a2434"); q(14, 29, 4, 3, "#2a2434"); body(q, 6, 17, 20, 30, "#5a7a3a"); q(6, 24, 14, 2, "#5a3226"); q(12, 24, 2, 2, "#ffc93a"); q(3, 18 - f, 4, 8, "#8a8698"); q(19, 18, 4, 8, "#8a8698"); ball(q, 5, 9, 2, "#6a6478"); ball(q, 20, 9, 2, "#6a6478"); body(q, 5, 7, 21, 18, "#8a8698"); q(11, 7, 4, 7, "#ffffff"); q(5, 12, 4, 4, "#ffffff"); q(17, 12, 4, 4, "#ffffff"); q(8, 8, 3, 6, "#3a3444"); q(15, 8, 3, 6, "#3a3444"); q(9, 10, 2, 3, "#ffffff"); q(15, 10, 2, 3, "#ffffff"); q(10, 11, 1, 2, "#1d1220"); q(15, 11, 1, 2, "#1d1220"); body(q, 9, 13, 17, 19, "#fff8f0"); q(11, 13, 4, 2, "#e87a8a"); q(11, 17, 4, 1, "#a04a58"); q(6, 14, 2, 1, "#ffa8b0"); q(18, 14, 2, 1, "#ffa8b0"); q(3, 5, 20, 3, "#a5683c"); q(7, 0, 12, 6, "#c08850"); q(7, 4, 12, 1, "#c8342c"); }, EDGE, [13, 31, 7]);
const campTent = () => psprite("camptent", 58, 46, c => { const q = (...r) => dotpx(c, ...r); for (let y = 0; y < 38; y++) { const n = 3 + Math.round(y * 0.66); q(28 - n, 5 + y, n * 2, 1, shade(y % 8 < 4 ? "#d88a3a" : "#e8a850", -y * 0.006)); q(28 - n, 5 + y, 2, 1, "#ffd08a"); } for (let y = 12; y < 38; y++) { const n = Math.round((y - 10) * 0.32); q(28 - n, 5 + y, n * 2, 1, "#3a2430"); } q(27, 1, 2, 5, WOOD3); q(29, 1, 7, 4, "#e8483c"); }, EDGE, [28, 43, 25]);
const templeArt = () => psprite("moontemple", 152, 112, c => {
  const q = (...r) => dotpx(c, ...r), brick = (x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.floor(j / 6), e = (i + r % 2 * 6) % 12 === 0 || j % 6 === 5; q(x + i, y + j, 1, 1, shade(k, e ? -0.35 : (hash((x + i + r % 2 * 6) / 12 | 0, y + r) - 0.5) * 0.22 + (j % 6 === 0 ? 0.15 : 0))); } };
  brick(6, 52, 140, 56, "#7a9a90"); brick(22, 34, 108, 20, "#86a89c"); brick(42, 18, 68, 18, "#92b4a8"); [[4, 50, 144], [20, 32, 112], [40, 16, 72]].forEach(([x, y, w]) => { q(x, y, w, 3, "#c0dcd0"); q(x, y + 3, w, 1, "#4a6a64"); });
  [14, 36, 108, 130].forEach(x => { q(x, 56, 8, 50, "#a8c8bc"); q(x, 56, 2, 50, "#d8f0e4"); q(x - 1, 54, 10, 3, "#c0dcd0"); q(x - 1, 104, 10, 4, "#c0dcd0"); }); ballish(q, 76, 26, 8, "#d8fff0"); ballish(q, 80, 24, 7, "#86a89c"); q(61, 66, 30, 42, "#4a6a64"); q(64, 69, 24, 39, "#101c24"); q(66, 71, 20, 2, "#1d3a40"); [[70, 82], [80, 82]].forEach(([x, y]) => q(x, y, 3, 2, "#7affd8"));
  for (let i = 0; i < 26; i++) { const x = 6 + hash(i, 4) * 136, y = [50, 32, 16][i % 3], n = 4 + hash(i, 9) * 14; if (y === 32 && (x < 22 || x > 128) || y === 16 && (x < 42 || x > 108) || x > 58 && x < 92 && y === 50) continue; for (let j = 0; j < n; j++) q(x + Math.round(Math.sin(j / 3 + i)), y + j, 2, 1, j % 3 ? "#5a9a48" : "#8fcc50"); }
}, EDGE);
function advFixed() { for (let y = 0; y < TEMPLE.h; y++) for (let x = 0; x < TEMPLE.w; x++) fixed[key(TEMPLE.x + x, TEMPLE.y + y)] = "mouth"; for (let x = 99; x < 103; x++) for (let y = 65; y < 67; y++) fixed[key(x, y)] = "camp"; fixed[key(CAMP.x, CAMP.y)] = "camp"; fixed[key(106, 67)] = "camp"; }
const ADV_PATHS = []; for (let x = 101; x < 108; x++) for (let y = 68; y < 70; y++) ADV_PATHS.push([x, y]); for (let x = 126; x < 134; x++) ADV_PATHS.push([x, 55]); [132, 133].forEach(x => ADV_PATHS.push([x, 54])); [103, 104, 105].forEach(x => ADV_PATHS.push([x, 67]));
ADV_PATHS.forEach(([x, y]) => { map[y][x] = "p"; });
SIGNS.push([98, 69, "⛺ The Adventurers' Camp · Jobs, maps and tall stories"], [127, 57, "🌙 The Moonlit Temple"]);
function clearAdventure() { if (!S.campClear) { S.campClear = true; Object.keys(S.objs).forEach(k => { const [x, y] = k.split(",").map(Number); if (x > 124 && x < 139 && y > 53 && y < 59 || x > 97 && x < 109 && y > 63 && y < 71) delete S.objs[k]; }); } ADV_PATHS.forEach(([x, y]) => delete S.objs[key(x, y)]); Object.keys(S.objs).forEach(k => { if (fixed[k] === "mouth" || fixed[k] === "camp" || fixed[k] === "sign") delete S.objs[k]; }); if (S.tmap && (valleySolid(S.tmap.x, S.tmap.y) || S.objs[key(S.tmap.x, S.tmap.y)]?.k === "tree")) hideTreasure(); }

// ================= The Moonlit Temple: eight puzzle rooms =================
// # is a wall, $ is a moon stone to push, o is a place where one belongs
const STONES = [
  ["..............", "...$......o...", "..............", "......o...$...", "..............", "..............", ".............."],
  ["..##......##..", "..#o.$..$.o#..", "..##......##..", "..............", "....$....###..", "....o....#o.$.", ".........###.."],
  ["....####......", "....#o.#......", "..$.#..#..$...", "....#..#......", "........$.....", "#o..........o#", ".............."],
  ["######..######", "#o..........o#", "#.####..####.#", "#..$......$..#", "#.####..####.#", "#o.$......$.o#", "######..######"],
];
const PUZZLES = [["stones", 0], ["lamps", 3], ["stones", 1], ["song", 4], ["stones", 2], ["lamps", 9], ["song", 6], ["stones", 3]];
const ROOM_TIPS = { stones: "Push every moon stone onto a glowing plate. Just walk into a stone to push it.", lamps: "Light every lantern. When you touch one, the lanterns next to it change too!", song: "Press E on the owl to hear its song. Then play the same song on the crystals." };
function enterTemple(n) {
  const [type, a] = PUZZLES[n - 1], objs = { "9,2": { k: "exit" }, "13,2": { k: "gate" } }, plates = []; place = "cave"; fishing = null; if (riding) hopOff(true);
  cave = { kind: "temple", type, floor: n, w: 18, h: 13, objs, plates, foes: [], land: caveLand(18, 13, n, "temple"), broken: 0, ladder: true, push: 0 };
  if (type === "stones") { objs["5,2"] = { k: "bell" }; STONES[a].forEach((r, j) => [...r].forEach((c, i) => { const k = key(2 + i, 4 + j); if (c === "#") objs[k] = { k: "block" }; if (c === "$") objs[k] = { k: "push" }; if (c === "o") plates.push(k); })); }
  if (type === "lamps") { const wide = a === 3 ? 3 : 3, tall = a / 3; cave.lamps = []; for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) { const o = { k: "lamp2", i, j, on: true }; objs[key(5 + i * 4, tall === 1 ? 7 : 5 + j * 2)] = o; cave.lamps.push(o); } let tries = 0; do { cave.lamps.forEach(l => { if (Math.random() < 0.5) flipLamps(l); }); } while (tries++ < 50 && cave.lamps.filter(l => !l.on).length < 2); if (cave.lamps.every(l => l.on)) flipLamps(cave.lamps[0]); }
  if (type === "song") { objs["9,6"] = { k: "owlstone" }; cave.song = Array.from({ length: a }, () => Math.floor(Math.random() * 4)); cave.at = 0; [[4, 6], [6, 9], [12, 9], [14, 6]].forEach(([x, y], i) => objs[key(x, y)] = { k: "chime", i }); }
  me.x = 9.5; me.y = 3.6; me.dir = 0; fade = 0.6; S.templeAt = Math.max(S.templeAt || 1, n); toast("🌙 " + ROOM_TIPS[type]);
}
function openTemple() {
  const at = S.templeAt || 1, go = n => () => { closePanel(); enterTemple(n); };
  panel("<h2>🌙 The Moonlit Temple</h2><p>Eight rooms, each with a puzzle to solve. Nobody has ever reached the treasure in the last one.</p><p>You've solved <b>" + (S.temple || 0) + " of 8</b>.</p>" + PUZZLES.slice(0, at).map((r, i) => btn("Room " + (i + 1), go(i + 1), i + 1 === at ? "" : "alt")).join("") + closeBtn("Not now"));
}
const flipLamps = l => cave.lamps.forEach(o => { if (Math.abs(o.i - l.i) + Math.abs(o.j - l.j) < 2) o.on = !o.on; });
function solveRoom() {
  if (cave.solved) return; cave.solved = true; cave.objs["13,2"] = { k: "gateopen" }; playJingle(); const n = cave.floor; bits({ x: 13, y: 2 }, "#7affd8");
  if ((S.temple || 0) >= n) return toast("🌙 Solved! The door is open."); S.temple = n;
  if (n < 8) { const c = 100 + n * 50; coins(c); toast("🌙 You did it! The door slides open, and 🪙 " + c + " drops out."); }
  else { coins(3000); give("moonstatue", 1, true); give("starbar", 3, true); panel("<h2>🌙 The treasure of the Moonlit Temple!</h2><p>The last door grinds open, and silver light pours out. You are the very first person to get here!</p><p><b>🪙 3,000<br>1 " + ITEMS.moonstatue.icon + " Moon Guardian<br>3 " + ITEMS.starbar.icon + " Star Bars</b></p>" + closeBtn("I did it!")); }
  store();
}
function pushStone(f) {
  const [dx, dy] = DIRS[me.dir], k = key(f.x, f.y), nx = f.x + dx, ny = f.y + dy, to = key(nx, ny); if (nx < 2 || nx > 15 || ny < 3 || ny > 10 || cave.objs[to]) { sfx.no(); return false; }
  cave.objs[to] = cave.objs[k]; delete cave.objs[k]; playNoise(0, 0.18, 300, 120, 0.25); if (cave.plates.includes(to)) playTone(0, 0.2, 700, 1100, 0.1); if (cave.plates.every(p => cave.objs[p] && cave.objs[p].k === "push")) solveRoom(); return true;
}
const CHIME_NOTES = [523, 659, 784, 1047], songNow = () => { if (cave.play == null) return -1; const i = Math.floor((t - cave.play) / 0.55); return i < cave.song.length ? (t - cave.play) % 0.55 < 0.42 ? cave.song[i] : -1 : (cave.play = null, -1); };
function hitChime(o) {
  if (cave.play != null) return; playTone(0, 0.4, CHIME_NOTES[o.i], CHIME_NOTES[o.i], 0.12); o.lit = t; if (cave.solved) return;
  if (cave.song[cave.at] === o.i) { if (++cave.at >= cave.song.length) solveRoom(); } else { cave.at = cave.song[0] === o.i ? 1 : 0; toast("🦉 Not quite. Listen to the owl again!"); }
}
// What you can do in the caves and the temple
function advCave(f) {
  const o = cave.objs[key(f.x, f.y)]; if (!o) return null; const m = mineAction(f); if (m) return m;
  if (o.k === "loot") return ["Open the treasure chest", () => { delete cave.objs[key(f.x, f.y)]; openLoot("A treasure chest!", cave.floor > 8 ? 2 : 1); }];
  if (o.k === "push") return ["Push the moon stone", () => pushStone(f)]; if (o.k === "bell") return ["Ring the bell to start the room again", () => { playTone(0, 0.6, 1200, 1200, 0.1); enterTemple(cave.floor); }];
  if (o.k === "lamp2") return ["Touch the lantern", () => { if (cave.solved) return; flipLamps(o); playTone(0, 0.15, 500, 900, 0.1); if (cave.lamps.every(l => l.on)) solveRoom(); }];
  if (o.k === "owlstone") return ["Listen to the owl's song", () => { cave.play = t + 0.3; cave.at = 0; cave.song.forEach((i, n) => playTone(0.3 + n * 0.55, 0.4, CHIME_NOTES[i], CHIME_NOTES[i], 0.12)); }];
  if (o.k === "chime") return ["Tap the crystal", () => hitChime(o)]; if (o.k === "gate") return ["Look at the door", () => toast("🌙 It's shut tight. Solve the puzzle to open it!")];
  if (o.k === "gateopen") return cave.floor < 8 ? ["Go to room " + (cave.floor + 1), () => enterTemple(cave.floor + 1)] : ["Go back outside", leaveCave]; return null;
}
const CAVE_SOLID = ["rock", "lava", "push", "block", "loot", "bell", "lamp2", "chime", "owlstone", "gate", "gateopen"];
const CHIME_COLS = ["#e8485a", "#ffc93a", "#5ac86a", "#5a9af0"];
const CAVE_ART = {
  push: q => { q(1, 3, 16, 15, "#8aa8b8"); q(1, 3, 16, 3, "#c0dce8"); q(1, 3, 2, 15, "#c0dce8"); q(1, 16, 16, 2, "#5a7888"); ballish(q, 9, 11, 4, "#e8fff8"); ballish(q, 11, 10, 3, "#8aa8b8"); }, block: q => { q(0, 0, 18, 20, "#4a6a64"); q(0, 0, 18, 8, "#7a9a90"); q(0, 0, 18, 1, "#b0d0c4"); q(0, 8, 18, 1, "#2a4440"); q(8, 9, 1, 5, "#34504a"); q(0, 14, 18, 1, "#34504a"); q(4, 15, 1, 5, "#34504a"); q(13, 15, 1, 5, "#34504a"); },
  loot: q => { q(1, 7, 18, 11, "#a5613a"); q(1, 3, 18, 5, "#c87c48"); q(1, 3, 18, 1, "#f0b070"); q(1, 8, 18, 1, "#5a3020"); [3, 15].forEach(x => q(x, 3, 2, 15, "#ffc93a")); q(8, 7, 4, 4, "#ffd63a"); q(9, 8, 2, 2, "#5a3020"); }, bell: q => { q(8, 1, 2, 3, "#8a6a2a"); q(5, 4, 8, 8, "#ffc93a"); q(5, 4, 2, 8, "#fff0a0"); q(3, 12, 12, 2, "#d89a18"); q(8, 14, 2, 2, "#8a6a2a"); q(4, 17, 10, 2, "#5a7888"); },
  owlstone: q => { q(3, 4, 16, 18, "#8aa8a0"); q(3, 2, 4, 3, "#8aa8a0"); q(15, 2, 4, 3, "#8aa8a0"); q(3, 4, 2, 18, "#c0dcd0"); ballish(q, 7, 9, 3, "#e8fff8"); ballish(q, 14, 9, 3, "#e8fff8"); q(7, 8, 2, 2, EYE); q(13, 8, 2, 2, EYE); q(10, 11, 2, 3, "#ffc93a"); [15, 18].forEach(y => [7, 10, 13].forEach(x => q(x, y, 2, 1, "#5a7870"))); }, gate: q => { q(0, 0, 18, 22, "#5a7a74"); q(2, 2, 14, 20, "#8aa8a0"); q(8, 2, 2, 20, "#4a6a64"); ballish(q, 9, 10, 4, "#d8fff0"); ballish(q, 11, 9, 3, "#8aa8a0"); },
  gateopen: q => { q(0, 0, 18, 22, "#5a7a74"); q(2, 2, 14, 20, "#d8fff0"); q(4, 4, 10, 18, "#ffffff"); rungless(q); },
};
function rungless(q) { [8, 12, 16, 20].forEach((y, i) => q(4 - (i >> 1), y, 10 + (i >> 1) * 2, 1, "#9ad8c4")); }
CAVE_ART.lamp2 = CAVE_ART.chime = true;
function caveThing(k, o) {
  if (k === "lamp2") return psprite("lamp2" + (o.on ? 1 : 0), 18, 24, c => { const q = (...r) => dotpx(c, ...r); q(6, 0, 6, 2, "#8a6a2a"); q(3, 3, 12, 14, "#5a3a24"); q(4, 4, 10, 12, o.on ? "#ffd84a" : "#2a3448"); if (o.on) { q(6, 6, 6, 8, "#fff4b0"); q(8, 8, 2, 4, "#ffffff"); } q(3, 17, 12, 2, "#8a6a2a"); q(5, 19, 8, 3, "#5a7888"); }, EDGE);
  if (k === "chime") { const lit = o.lit && t - o.lit < 0.35 || songNow() === o.i; return psprite("chime" + o.i + (lit ? "on" : ""), 18, 26, c => { const q = (...r) => dotpx(c, ...r), K = CHIME_COLS[o.i]; for (let y = 0; y < 18; y++) { const n = y < 5 ? y : 5; q(9 - n, 2 + y, n * 2, 1, lit ? shade(K, 0.6) : shade(K, -0.1 - y * 0.012)); q(9 - n, 2 + y, 2, 1, shade(K, 0.5)); } q(3, 20, 12, 4, "#5a7888"); if (lit) q(8, 0, 2, 2, "#fff"); }, EDGE); }
  return psprite("cavething" + k, k === "owlstone" ? 22 : k === "loot" ? 20 : 18, { owlstone: 24, gate: 22, gateopen: 22 }[k] || 20, c => CAVE_ART[k]((...r) => dotpx(c, ...r)), EDGE);
}
const plateArt = on => psprite("plate" + on, 16, 16, c => { const q = (...r) => dotpx(c, ...r); q(1, 1, 14, 14, "#3a5a54"); q(2, 2, 12, 12, on ? "#7affd8" : "#5a8a7e"); ballish(q, 8, 8, 4, on ? "#ffffff" : "#a8f0d8"); });



// ================= Every moment, and what it all looks like =================
function advTick(dt) {
  if (place !== "cave" || cave.type !== "stones" || !me.walk) { if (cave) cave.push = 0; return; }
  const f = front(), o = cave.objs[key(f.x, f.y)], held2 = [["KeyS", "ArrowDown"], ["KeyA", "ArrowLeft"], ["KeyD", "ArrowRight"], ["KeyW", "ArrowUp"]][me.dir].some(k => keys[k]); if (!o || o.k !== "push" || !held2) { cave.push = 0; return; } if ((cave.push += dt) > 0.32) { cave.push = 0; pushStone(f); }
}
function advAction() {
  if (S.tmap && Math.hypot(me.x - S.tmap.x - 0.5, me.y - S.tmap.y - 0.5) < 1.2) return ["Dig up the treasure!", digTreasure]; if (zone !== "woods") return null;
  if (Math.hypot(me.x - CAMP.x - 0.5, me.y - CAMP.y - 0.9) < 1.7) return ["Talk to Bristle the badger", openCamp]; if (Math.hypot(me.x - CAVES.temple.out[0], me.y - CAVES.temple.out[1]) < 1.3) return ["Enter the Moonlit Temple", openTemple]; return null;
}
function drawAdventure(x, add) {
  if (place === "cave") { (cave.plates || []).forEach(p => { const [a, b] = p.split(",").map(Number), on = cave.objs[p] && cave.objs[p].k === "push" ? 1 : 0; add(-900, () => put(x, plateArt(on), a * T, b * T)); }); return; } if (place !== "valley") return;
  if (zone === "woods") { add(67 * T - 6, () => { const a = campTent(); put(x, a, 101 * T - a.w / 2, 67 * T - a.h + 6); }); add((CAMP.y + 1) * T - 4, () => { const a = bristleArt(Math.floor(t * 1.5) % 6 === 0 ? 1 : 0); put(x, a, (CAMP.x + 0.5) * T - a.w / 2, (CAMP.y + 1) * T - a.h + 3); if ((S.jobs || []).some(j => !j.done && jobGot(j) >= j.n)) symbol(x, "❗", (CAMP.x + 0.5) * T, CAMP.y * T - 62 + Math.sin(t * 3) * 3); }); add(68 * T - 6, () => { const a = smallArt("campfire", S.season); put(x, a, 106.5 * T - a.w / 2, 68 * T - a.h + 3); }); add((TEMPLE.y + TEMPLE.h) * T - 8, () => { const a = templeArt(); put(x, a, 132.5 * T - a.w / 2, 54 * T - a.h + 9); }); }
  const m = S.tmap; if (m && Math.hypot(me.x - m.x, me.y - m.y) < 6) add(-800, () => { x.fillStyle = "#d8303a"; const u = snap(m.x * T + 6), v = snap(m.y * T + 6); for (let i = 0; i < 12; i++) { x.fillRect(u + i * 3, v + i * 3, 6, 3); x.fillRect(u + 33 - i * 3, v + i * 3, 6, 3); } });
  if (m && gear("compass") && Math.hypot(me.x - m.x, me.y - m.y) >= 2) add(1e6, () => { const a = Math.atan2(m.y + 0.5 - me.y, m.x + 0.5 - me.x), cx = me.x * T + Math.cos(a) * 84, cy = me.y * T - 30 + Math.sin(a) * 84; for (let i = 0; i < 9; i++) { const w = i * 0.8; for (let j = -w; j <= w; j++) { x.fillStyle = i > 6 ? "#a81828" : "#ff4a5a"; x.fillRect(snap(cx - Math.cos(a) * i * 3 - Math.sin(a) * j * 3), snap(cy - Math.sin(a) * i * 3 + Math.cos(a) * j * 3), 4, 4); } } });
}
function advUse(id, f) { if (mineUse(id, f)) return true; if (id === "tmap") { readMap(); return true; } return false; }
const advRows = () => "<div class='rows'>" + row("🏕️", RANKS[rankAt(S.stamps || 0)][1], (S.stamps || 0) + " stamps from Bristle's camp in Bramble Woods" + (stampNext() ? " · " + stampNext()[1] + " at " + stampNext()[0] : ""), "") + (S.jobs || []).map(j => row("📜", JOBS[j.t][0].replace("#", j.n), j.done ? "Done!" : jobGot(j) + " of " + j.n, "")).join("") + row(ITEMS.tmap.icon, "Treasure maps", (S.mapsDone || 0) + " treasures dug up", S.tmap || count("tmap") ? btn("Read your map", readMap) : "") + row("🌙", "The Moonlit Temple", (S.temple || 0) + " of 8 rooms solved", S.temple >= 8 ? "⭐" : "") + Object.entries(BOSSES).map(([k, B]) => row(ITEMS["trophy_" + k].icon, B[0], S.bosses[k] ? "Beaten! It comes back a week later." : "Floor " + B[1] + " of " + CAVES[k].name, S.bosses[k] ? "⭐" : "")).join("") + Object.keys(GEAR).map(id => row(ITEMS["gear_" + id].icon, GEAR[id][0], GEAR[id][1], gear(id) ? "⭐" : "Make it in the build menu")).join("") + "</div>";
MEDALS.push(["X Marks the Spot", "Dig up 3 buried treasures", () => (S.mapsDone || 0) >= 3], ["Moon Walker", "Solve every room of the Moonlit Temple", () => (S.temple || 0) >= 8], ["Blob Buster", "Beat all three giant Blobs", () => Object.keys(S.bosses).length >= 3], ["Trailblazer", "Earn 8 adventure stamps", () => (S.stamps || 0) >= 8], ["Artist", "Paint 3 pictures", () => (S.painted || 0) >= 3], ["All Kitted Out", "Make every piece of adventure gear", () => Object.keys(S.gear).length >= Object.keys(GEAR).length]);
icon("🏕", q => { for (let i = 0; i < 12; i++) q(8 - (i >> 1), 3 + i, 2 + (i >> 1) * 2, 1, i % 4 < 2 ? "#e8a850" : "#d88a3a"); q(8, 9, 2, 6, "#3a2430"); q(1, 15, 16, 2, "#6cb544"); }); icon("🌙", q => { for (let y = 1; y < 17; y++) for (let x = 1; x < 17; x++) if (Math.hypot(x - 8, y - 8.5) < 7.3 && Math.hypot(x - 11.5, y - 6.5) > 6) q(x, y, 1, 1, x < 5 ? "#fff8c8" : "#ffe07a"); }); icon("🪧", q => { q(2, 3, 14, 8, WOOD1); q(2, 3, 14, 1, WOOD2); q(8, 11, 2, 6, WOOD3); q(4, 6, 8, 1, "#fff0c8"); q(4, 8, 6, 1, "#fff0c8"); });
