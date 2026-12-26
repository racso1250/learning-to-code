// ================= Farm animals, and the buildings they live in =================
// How many animals each home has room for
const HOMES = { barn: 8, coop: 6, duckhouse: 6, birdpen: 5, goatshed: 6, pigsty: 4, hutch: 6, stable: 4 };
Object.assign(ITEMS, {
  duckegg: { name: "Duck Egg", icon: "\ue170", sell: 60, food: 10 }, quailegg: { name: "Speckled Egg", icon: "\ue171", sell: 50, food: 6 }, giantegg: { name: "Giant Egg", icon: "\ue172", sell: 420, food: 60 },
  feather: { name: "Soft Feather", icon: "\ue173", sell: 120 }, fanfeather: { name: "Peacock Feather", icon: "\ue174", sell: 480 }, goatmilk: { name: "Goat Milk", icon: "\ue175", sell: 85, food: 15 },
  cream: { name: "Thick Cream", icon: "\ue176", sell: 140, food: 25 }, darkwool: { name: "Dark Wool", icon: "\ue177", sell: 200 }, fleece: { name: "Fluffy Fleece", icon: "\ue178", sell: 320 },
  fluff: { name: "Bunny Fluff", icon: "\ue179", sell: 130 }, clover: { name: "Lucky Clover", icon: "\ue17a", sell: 95 }, truffle: { name: "Truffle", icon: "\ue17b", sell: 230, food: 20 }, horseshoe: { name: "Lucky Horseshoe", icon: "\ue17c", sell: 480 },
});
Object.assign(ANIMALS.hen, { homes: ["coop", "barn"] }); Object.assign(ANIMALS.sheep, { homes: ["barn"], kind: "wool" }); Object.assign(ANIMALS.cow, { homes: ["barn"], kind: "milk" });
// r: how wide the shadow is. n: how many you get each time
Object.assign(ANIMALS, {
  darksheep: { name: "Black Sheep", icon: "\ue180", cost: 950, gives: "darkwool", every: 3, homes: ["barn"], kind: "wool", r: 10 },
  highland: { name: "Highland Cow", icon: "\ue181", cost: 1800, gives: "cream", every: 1, homes: ["barn"], kind: "milk", r: 13 },
  quail: { name: "Quail", icon: "\ue182", cost: 350, gives: "quailegg", every: 1, homes: ["coop"], r: 5 },
  duck: { name: "Duck", icon: "\ue183", cost: 400, gives: "duckegg", every: 1, homes: ["duckhouse"], r: 6 },
  goose: { name: "Goose", icon: "\ue184", cost: 550, gives: "feather", every: 2, homes: ["duckhouse"], r: 7 },
  turkey: { name: "Turkey", icon: "\ue185", cost: 500, gives: "feather", every: 2, homes: ["birdpen"], r: 8 },
  peacock: { name: "Peacock", icon: "\ue186", cost: 1500, gives: "fanfeather", every: 4, homes: ["birdpen"], r: 8 },
  ostrich: { name: "Ostrich", icon: "\ue187", cost: 1900, gives: "giantegg", every: 3, homes: ["birdpen"], r: 8 },
  goat: { name: "Goat", icon: "\ue188", cost: 900, gives: "goatmilk", every: 1, homes: ["goatshed"], kind: "milk", r: 10 },
  alpaca: { name: "Alpaca", icon: "\ue189", cost: 1600, gives: "fleece", every: 3, homes: ["goatshed"], kind: "wool", r: 9 },
  pig: { name: "Pig", icon: "\ue18a", cost: 1300, gives: "truffle", every: 2, homes: ["pigsty"], r: 12 },
  rabbit: { name: "Rabbit", icon: "\ue18b", cost: 450, gives: "fluff", every: 2, homes: ["hutch"], kind: "wool", r: 6 },
  guineapig: { name: "Guinea Pig", icon: "\ue18c", cost: 400, gives: "clover", every: 2, homes: ["hutch"], r: 7 },
  horse: { name: "Horse", icon: "\ue18d", cost: 2200, gives: "horseshoe", every: 3, homes: ["stable"], r: 11 },
  donkey: { name: "Donkey", icon: "\ue18e", cost: 1100, gives: "wood", n: 6, every: 1, homes: ["stable"], r: 11 },
});
PET_NAMES.push("Maple", "Crumpet", "Pepper", "Treacle", "Bramble", "Socks", "Muffin", "Jellybean", "Acorn", "Teddy", "Snowy", "Marble", "Pumpkin", "Nutmeg", "Bubbles", "Willow", "Rolo", "Sprout", "Pebble", "Hazel", "Custard", "Ziggy", "Olive", "Pancake", "Dotty", "Fudge", "Truffle", "Rosie", "Bumble", "Moss", "Ginger", "Scout", "Honey", "Tulip", "Wilbur", "Dash", "Coco", "Figgy");
const livesIn = a => a.home || "barn", living = h => S.animals.filter(a => livesIn(a) === h).length;
const roomFor = k => ANIMALS[k].homes.find(h => built(h) && living(h) < HOMES[h]);

// Somewhere clear, just outside their own home
function yardOf(home) {
  const b = S.builds.find(b => b.k === home) || { x: 22, y: 5 }, B = BIG[home];
  for (let i = 0; i < 40; i++) { const x = Math.max(WEST + 3.5, Math.min(32.5, b.x + rnd(-2, B.w + 2))), y = Math.max(8.5, Math.min(53, b.y + B.h + rnd(0.3, 4))), p = place; place = "valley"; const no = blocked(x, y); place = p; if (!no) return { x, y }; }
  return { x: b.x + B.w / 2, y: b.y + B.h + 0.6 };
}
function collectFrom(a) {
  const A = ANIMALS[a.k]; let n = a.love > 4 && Math.random() < 0.35 ? 2 : 1; n *= A.n || 1;
  if (A.kind === "milk" && built("parlour") || A.kind === "wool" && built("woolshed")) n *= 2;
  if (lucky("animal", 0.04)) n += A.n || 1; a.ready = false; give(A.gives, n);
}
function adopt(k, baby) {
  const A = ANIMALS[k], h = roomFor(k), cost = baby ? babyCost(k) : A.cost; if (!h || S.coins < cost) return; coins(-cost);
  const names = PET_NAMES.filter(n => !S.animals.some(a => a.name === n));
  const a = { k, home: h, name: pick(names.length ? names : ["Daisy"]), love: 0, age: 0, fed: true }; if (baby) a.baby = GROW_DAYS;
  S.animals.push(a); placeAnimals(); playJingle(); toast((baby ? A.babyIcon : A.icon) + " Say hello to " + a.name + "!"); DOORS.ranch();
}
DOORS.ranch = () => {
  const box = document.querySelector("#panel"), top = box ? box.scrollTop : 0;
  panel("<h2>🐔 Juniper's Ranch</h2>" + purse() + "<p>Every animal needs a home. Press <b>C</b> on your farm to build one. Feed them every day and they'll give you things! Two happy grown-ups of the same kind might have a baby, if there's room.</p><div class='rows'>" + buyRow("feed", 8, DOORS.ranch) + "</div>" + Object.keys(HOMES).filter(h => h !== "den").map(h =>
    "<h3>" + BIG[h].name + (built(h) ? " · " + living(h) + " of " + HOMES[h] : " · not built yet") + '</h3><div class="rows">' + Object.entries(ANIMALS).filter(([, A]) => A.homes[0] === h).map(([k, A]) =>
      row(A.icon, A.name, "Gives " + (A.n ? A.n + " " : "") + ITEMS[A.gives].icon + " " + ITEMS[A.gives].name + (A.every > 1 ? " every " + A.every + " days" : " every day"), "<span class='two'>" + btn("Adopt 🪙 " + A.cost, () => adopt(k), "", !roomFor(k) || S.coins < A.cost) + btn("Baby 🪙 " + babyCost(k), () => adopt(k, true), "alt", !roomFor(k) || S.coins < babyCost(k)) + "</span>")).join("") + "</div>").join("") + pupRow() + closeBtn());
  if (box) box.scrollTop = top;
};
DOORS.barn = h => {
  if (!HOMES[h]) h = "barn"; const who = S.animals.filter(a => livesIn(a) === h);
  panel("<h2>" + BIG[h].icon + " Your " + BIG[h].name.toLowerCase() + "</h2><p>" + who.length + " of " + HOMES[h] + " animals</p><div class='rows'>" + (who.map(a => row(a.baby ? ANIMALS[a.k].babyIcon : ANIMALS[a.k].icon, safe(a.name), (a.baby ? "Baby: " + BABY[a.k] + ", " + a.baby + (a.baby > 1 ? " days" : " day") + " of food until it's grown up" : ANIMALS[a.k].name) + " · Friendship " + (a.love || 0) + (a.ready ? " · has something for you!" : "") + (a.fed ? "" : " · hungry"), "")).join("") || "<p>It's empty. " + (h === "den" ? "Find a wild animal and feed it on three different days." : "Juniper has animals who need a home.") + "</p>") + "</div>" + (h === "den" ? "<h3>Wild friends you could make</h3><div class='rows'>" + Object.keys(WILD_PETS).map(k => row(S.met[k] ? ANIMALS[k].icon : "❔", S.met[k] ? ANIMALS[k].name : "???", S.met[k] ? "Loves " + foodWord(WILD_PETS[k][0]) + " · brings " + bringsWord(k) : "Look in " + CREATURES[k].in.map(i => PLACES[i]).join(" or "), "Trust " + trust(k) + "/" + TRUST)).join("") + "</div>" : "") + closeBtn());
};

// ---- What they look like. They all face right, and their feet touch y = 27 ----
const EYE = "#1d1220";
function body(q, x, y, x2, y2, col, patch) { for (let b = y; b < y2; b++) for (let a = x; a < x2; a++) { if ((b === y || b === y2 - 1) && (a < x + 2 || a > x2 - 3) || (b === y + 1 || b === y2 - 2) && (a === x || a === x2 - 1)) continue; q(a, b, 1, 1, shade(patch && patch(a, b) || col, ((y + y2) / 2 - 2 - b) * 0.03)); } }
const MORE_ANIMALS = {
  darksheep(q, c, s, legs) { legs([9, 12, 20, 23], 22, "#c8b09c"); lumps(c, [[10, 16, 6], [22, 16, 6], [16, 13, 7], [13, 19, 6], [20, 19, 6]], ["#241c30", "#3a3048", "#4e4460", "#685c7a", "#8a7e9a"], 0.35); q(24, 12, 7, 8, "#e0ccb4"); q(24, 12, 3, 7, "#f4e4d0"); q(25, 9, 5, 4, "#4e4460"); q(22, 13, 2, 3, "#c8b09c"); q(28, 14, 1, 2, EYE); q(29, 17, 2, 1, "#c8908c"); },
  highland(q, c, s, legs) {
    const K = "#c8702c"; legs([6, 10, 19, 23], 21, "#a85a24"); body(q, 4, 9, 26, 22, K); for (let i = 4; i < 26; i++) { q(i, 21, 1, 1 + (i * 7) % 4, i % 3 ? K : "#8a4418"); if (i % 3 === 0) q(i, 11 + i % 4, 1, 6, "#e89a50"); } q(2, 10, 2, 11, "#8a4418"); q(1, 19, 3, 4, K);
    body(q, 22, 6, 32, 18, K); q(24, 14, 8, 4, "#e8b088"); q(26, 15, 1, 1, "#7a4030"); q(30, 15, 1, 1, "#7a4030"); for (let i = 22; i < 32; i++) q(i, 5, 1, 5 + (i * 5) % 4, i % 2 ? "#e89a50" : "#d8803a"); q(18, 3, 5, 2, "#f0e0c0"); q(17, 1, 2, 3, "#f0e0c0"); q(31, 3, 2, 2, "#f0e0c0"); q(32, 0, 2, 4, "#f0e0c0");
  },
  quail(q, c, s) { q(14, 24, 1, 3 - Math.max(0, s), "#c87830"); q(18, 24, 1, 3 - Math.max(0, -s), "#c87830"); ball(q, 16, 20, 6, "#a87850", 4); [[12, 18], [15, 20], [18, 18], [13, 21], [17, 22]].forEach(([x, y]) => q(x, y, 1, 1, "#f4e0b8")); q(9, 18, 3, 3, "#7a5234"); ball(q, 21, 15, 3, "#8a5c3c"); q(20, 14, 3, 1, "#f4e0b8"); q(22, 15, 1, 1, EYE); q(25, 16, 2, 1, "#5a4a4a"); q(21, 9, 1, 3, "#3a2a2c"); q(22, 8, 2, 2, "#3a2a2c"); },
  duck(q, c, s) { q(14, 24, 2, 3 - Math.max(0, s), "#f58a1f"); q(18, 24, 2, 3 - Math.max(0, -s), "#f58a1f"); ball(q, 15, 20, 7, "#b89878", 4); q(12, 18, 7, 4, "#8a6a54"); q(12, 18, 7, 1, "#d8bc98"); q(14, 21, 4, 1, "#4a78c8"); q(6, 16, 3, 3, "#4a3a48"); q(20, 15, 4, 5, "#7a4830"); q(20, 15, 4, 1, "#fff8ec"); ball(q, 22, 12, 3, "#2f8a50"); q(24, 11, 1, 2, EYE); q(26, 12, 4, 2, "#ffc02a"); },
  goose(q, c, s) { q(13, 24, 2, 3 - Math.max(0, s), "#f58a1f"); q(18, 24, 2, 3 - Math.max(0, -s), "#f58a1f"); ball(q, 14, 19, 8, "#faf6f0", 5); q(10, 17, 9, 4, "#dcd4dc"); q(10, 17, 9, 1, "#ffffff"); q(4, 15, 3, 3, "#faf6f0"); q(20, 7, 3, 13, "#faf6f0"); q(22, 9, 1, 10, "#dcd4dc"); ball(q, 22, 6, 3, "#faf6f0"); q(23, 5, 1, 2, EYE); q(26, 6, 4, 2, "#f58a1f"); },
  turkey(q, c, s) {
    for (let y = -11; y <= 5; y++) for (let i = -11; i <= 11; i++) { const d = Math.hypot(i, y), a = Math.atan2(y, i); if (d < 11.4 && d > 2) q(12 + i, 15 + y, 1, 1, d > 9.6 ? "#f4e0c0" : d > 8 ? "#3a2430" : shade("#a85a30", Math.floor(a * 5 + 20) % 2 ? -0.25 : 0.08)); }
    q(14, 24, 1, 3 - Math.max(0, s), "#e8a050"); q(18, 24, 1, 3 - Math.max(0, -s), "#e8a050"); ball(q, 16, 19, 7, "#6a3c2c", 5); q(12, 18, 6, 4, "#8a5438"); q(12, 18, 6, 1, "#c08860"); q(21, 9, 3, 9, "#7aa8c8"); ball(q, 23, 8, 2, "#8ab8d8"); q(24, 7, 1, 1, EYE); q(26, 8, 2, 1, "#ffc02a"); q(24, 10, 2, 5, "#e0303a");
  },
  peacock(q, c, s) {
    for (let y = -14; y <= 6; y++) for (let i = -13; i <= 13; i++) { const d = Math.hypot(i, y); if (d < 13.6 && d > 2) q(13 + i, 15 + y, 1, 1, shade("#2f9a68", (Math.floor(Math.atan2(y, i) * 6 + 30) % 2 ? -0.2 : 0.05) + (d > 12.6 ? 0.3 : 0))); }
    for (let i = 0; i < 9; i++) { const a = 2.9 + i * 0.44, x = Math.round(13 + Math.cos(a) * 10.6), y = Math.round(15 + Math.sin(a) * 10.6); q(x - 1, y - 1, 3, 3, "#ffc93a"); q(x, y, 1, 1, "#2a4ac0"); } for (let i = 0; i < 6; i++) { const a = 3.1 + i * 0.6; q(Math.round(13 + Math.cos(a) * 6.4), Math.round(15 + Math.sin(a) * 6.4), 2, 2, "#48c8d8"); }
    q(14, 24, 1, 3 - Math.max(0, s), "#8a7a80"); q(18, 24, 1, 3 - Math.max(0, -s), "#8a7a80"); ball(q, 16, 20, 5, "#2a5ad0", 4); q(19, 10, 3, 9, "#2a5ad0"); q(19, 10, 1, 9, "#5a90f0"); ball(q, 21, 9, 2, "#2a5ad0"); q(22, 8, 1, 1, "#ffffff"); q(24, 9, 2, 1, "#e8d8b0"); [19, 21, 23].forEach(x => q(x, 4, 1, 2, "#48c8d8")); q(21, 6, 1, 1, "#48c8d8");
  },
  ostrich(q, c, s) { [13, 18].forEach((x, i) => { const o = (i ? -1 : 1) * s; q(x + o, 18, 2, 9, i ? "#c88878" : "#e8a898"); q(x + o, 26, 3, 1, "#a86858"); }); lumps(c, [[11, 14, 6], [17, 14, 6], [14, 12, 6]], ["#1e1828", "#2e2638", "#40364c", "#584c66", "#7a6e88"], 0.3); lumps(c, [[6, 13, 3], [8, 17, 3]], ["#b8b0bc", "#dcd4dc", "#f4f0f0", "#ffffff", "#ffffff"], 0.3); q(21, 3, 2, 12, "#e8a898"); q(22, 5, 1, 10, "#c88878"); q(20, 13, 3, 2, "#f4f0f0"); ball(q, 23, 3, 2, "#e8a898"); q(24, 2, 1, 2, EYE); q(26, 3, 3, 2, "#d89040"); },
  goat(q, c, s, legs) { legs([8, 11, 19, 22], 20, "#d8c8b4"); body(q, 6, 12, 25, 22, "#f4ece0", (x, y) => x < 13 && y < 18 ? "#a87850" : 0); q(4, 10, 3, 4, "#a87850"); q(12, 21, 4, 2, "#f0b0ac"); q(21, 9, 5, 8, "#f4ece0"); body(q, 22, 6, 32, 13, "#f4ece0"); q(23, 6, 3, 6, "#a87850"); q(27, 13, 3, 4, "#dcd0c4"); q(19, 8, 4, 2, "#a87850"); q(24, 3, 2, 3, "#8a8090"); q(22, 1, 3, 2, "#8a8090"); q(27, 3, 2, 3, "#a8a0b0"); q(25, 1, 3, 2, "#a8a0b0"); q(28, 8, 1, 2, EYE); q(31, 10, 1, 1, "#c88884"); },
  alpaca(q, c, s, legs) { const L = ["#b08858", "#d0a878", "#ecd0a4", "#faeacc", "#fff8e8"]; legs([9, 12, 18, 21], 21, "#d0a878"); lumps(c, [[10, 17, 6], [16, 16, 6], [20, 18, 5], [22, 12, 4], [22, 8, 4], [6, 14, 2]], L, 0.3); lumps(c, [[23, 4, 4]], L, 0.3); q(24, 4, 6, 5, "#faeacc"); q(28, 6, 3, 3, "#ecd0a4"); q(30, 6, 1, 1, "#6a4838"); q(26, 5, 1, 2, EYE); q(20, 0, 2, 3, "#ecd0a4"); q(25, 0, 2, 2, "#ecd0a4"); q(28, 8, 2, 1, "#a87850"); },
  pig(q, c, s, legs) { const K = "#f4a4b0"; legs([8, 11, 19, 22], 22, "#e08a9a"); body(q, 4, 11, 26, 24, K); q(5, 12, 1, 9, "#ffc8d0"); q(14, 13, 4, 3, "#e08a9a"); q(9, 18, 3, 2, "#e08a9a"); q(2, 12, 2, 1, "#e08a9a"); q(1, 13, 1, 2, "#e08a9a"); q(2, 15, 2, 1, "#e08a9a"); body(q, 20, 9, 31, 20, "#f8b0bc"); q(29, 13, 4, 5, "#e08a9a"); q(30, 14, 1, 2, "#8a4454"); q(32, 14, 1, 2, "#8a4454"); q(20, 7, 4, 4, "#e08a9a"); q(26, 7, 3, 3, "#e08a9a"); q(26, 12, 1, 2, EYE); q(26, 18, 4, 1, "#c86a7c"); },
  rabbit(q, c, s) { const o = s > 0 ? -1 : 0; ball(q, 14, 21 + o, 7, "#d8c4b0", 5); q(9, 25 + o, 7, 2, "#c0a890"); q(18, 25 + o, 4, 2, "#f0e4d4"); ball(q, 7, 21 + o, 2, "#ffffff"); q(18, 7 + o, 3, 9, "#d8c4b0"); q(19, 8 + o, 1, 7, "#f4a8b0"); q(22, 7 + o, 3, 9, "#c0a890"); q(23, 8 + o, 1, 7, "#f4a8b0"); ball(q, 22, 17 + o, 4, "#e8d8c4"); q(23, 16 + o, 2, 2, EYE); q(23, 16 + o, 1, 1, "#ffffff"); q(26, 18 + o, 1, 1, "#e06a80"); },
  guineapig(q, c, s) { const o = s ? 1 : 0; [11, 14, 19, 22].forEach((x, i) => q(x + (i % 2 ? o : -o), 25, 2, 2, "#f0a8a0")); body(q, 8, 16, 27, 26, "#fff6ea", x => x < 14 ? "#c87838" : x > 20 && x < 24 ? "#4a3a40" : 0); q(20, 14, 4, 4, "#8a5a40"); q(21, 15, 2, 2, "#f0a8a0"); q(23, 18, 2, 2, EYE); q(23, 18, 1, 1, "#ffffff"); q(26, 20, 2, 2, "#f0a8a0"); q(16, 14, 3, 2, "#fff6ea"); },
  horse(q, c, s, legs) { const K = "#a8643c", M = "#4a2a24"; legs([7, 10, 19, 22], 18, K); [7, 10, 19, 22].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 24, 2, 3, i % 2 ? "#d8ccc8" : "#fff8f0")); body(q, 5, 10, 25, 20, K); q(2, 10, 3, 11, M); q(3, 9, 3, 3, M); for (let i = 0; i < 9; i++) q(20 + (i >> 1), 12 - i, 6, 2, shade(K, 0.06)); for (let i = 0; i < 10; i++) q(18 + (i >> 1), 12 - i, 3, 2, M); body(q, 23, 3, 33, 10, K); q(30, 5, 3, 5, "#d8a078"); q(32, 7, 1, 1, M); q(27, 3, 2, 4, "#fff8f0"); q(23, 0, 2, 4, K); q(26, 1, 2, 2, K); q(26, 5, 1, 2, EYE); q(24, 2, 3, 2, M); },
  donkey(q, c, s, legs) { const K = "#9a94a4"; legs([7, 10, 19, 22], 19, "#8a8494"); body(q, 5, 12, 25, 21, K); q(9, 19, 12, 2, "#dcd8e0"); q(3, 12, 2, 7, K); q(2, 18, 3, 3, "#4a4454"); body(q, 20, 8, 26, 17, K); q(19, 7, 2, 7, "#4a4454"); body(q, 22, 6, 32, 13, K); q(28, 9, 5, 4, "#e8e4e8"); q(31, 10, 1, 1, "#4a4454"); q(21, 0, 3, 7, K); q(22, 1, 1, 5, "#f0b8b4"); q(25, 0, 3, 7, "#8a8494"); q(26, 1, 1, 5, "#f0b8b4"); q(27, 8, 1, 2, EYE); q(10, 11, 9, 2, "#c8483c"); q(11, 13, 7, 6, "#c08a4c"); q(11, 13, 7, 1, "#e6b478"); q(11, 16, 7, 1, "#8a5434"); q(12, 9, 5, 2, "#8a5434"); },
};
Object.keys(MORE_ANIMALS).forEach(k => ICONS[ANIMALS[k].icon] = c => { fit(psprite("icon" + k, 34, 30, c2 => animalArt((...r) => dotpx(c2, ...r), c2, k, 0, 0), "#2e1a2c"), c); });

// ---- Pictures of what they give you ----
icon("\ue170", (q, B) => { B(9, 11, 5, 5, "#c8e0dc"); B(9, 7, 4, 5, "#d8ece8"); q(6, 6, 2, 3, "#ffffff"); });
icon("\ue171", (q, B) => { B(9, 11, 5, 5, "#f0dcb8"); B(9, 7, 4, 5, "#f8e8c8"); [[6, 9], [10, 6], [11, 11], [8, 13], [8, 8], [12, 8]].forEach(p => q(p[0], p[1], 2, 1, "#8a5a3c")); });
icon("\ue172", (q, B) => { B(9, 10, 7, 7, "#f8ead0"); B(9, 7, 6, 6, "#fff4e0"); q(5, 4, 2, 4, "#ffffff"); q(12, 12, 1, 1, "#c8a888"); q(7, 14, 1, 1, "#c8a888"); });
const featherIcon = (k, eye) => q => { for (let i = 0; i < 11; i++) { const w = 2 + Math.round(Math.sin((i + 1) / 12 * 3.14) * 3); q(13 - i - (w >> 1), 3 + i, w + 1, 1, shade(k, i % 3 === 2 ? -0.18 : 0.08)); } for (let i = 0; i < 13; i++) q(13 - i, 3 + i, 1, 1, "#a89078"); if (eye) { q(9, 3, 5, 5, "#ffc93a"); q(10, 4, 3, 3, "#2a4ac0"); } };
icon("\ue173", featherIcon("#fff4e8")); icon("\ue174", featherIcon("#2f9a68", 1));
icon("\ue175", q => { q(5, 6, 8, 11, "#e8f4fc"); q(6, 7, 6, 9, "#ffffff"); q(11, 7, 1, 9, "#c4d8ec"); q(6, 1, 6, 5, "#e8f4fc"); q(6, 1, 6, 2, "#5a9a48"); q(7, 10, 4, 4, "#8a8090"); });
icon("\ue176", q => { q(4, 7, 10, 10, "#fff4d8"); q(4, 7, 2, 10, "#ffffff"); q(12, 7, 2, 10, "#e0cca0"); q(3, 5, 12, 3, "#c8783c"); q(3, 5, 12, 1, "#e8a868"); q(6, 11, 6, 3, "#e8a030"); });
const woolIcon = k => (q, B) => { B(9, 10, 6, 6, k); for (let i = 0; i < 4; i++) { q(4 + i, 7 + i * 2, 8, 1, shade(k, -0.25)); q(6 + i * 2, 5 + i, 1, 7, shade(k, 0.25)); } q(13, 15, 4, 1, k); };
icon("\ue177", woolIcon("#5a4e70")); icon("\ue178", woolIcon("#ecd0a4")); icon("\ue179", (q, B) => { B(6, 11, 4, 4, "#f4e4e4"); B(12, 11, 4, 4, "#f4e4e4"); B(9, 7, 4, 4, "#fff4f4"); });
icon("\ue17a", (q, B) => { q(9, 9, 1, 8, "#3a7a30"); [[6, 5], [12, 5], [6, 11], [12, 11]].forEach(p => { B(p[0], p[1], 3, 3, "#5ab048"); q(p[0] - 1, p[1] - 1, 1, 1, "#b8f08a"); }); });
icon("\ue17b", (q, B) => { B(9, 10, 6, 5, "#5a3e34"); [[5, 9], [8, 7], [11, 9], [7, 12], [12, 12]].forEach(p => { q(p[0], p[1], 2, 2, "#3a2622"); q(p[0], p[1], 1, 1, "#8a6858"); }); });
icon("\ue17c", q => { for (let y = 2; y < 17; y++) for (let x = 2; x < 16; x++) { const d = Math.hypot(x - 8.5, Math.min(0, y - 8.5)); if (d < 7 && d > 3.6 && !(y > 14 && d > 6)) q(x, y, 1, 1, shade("#a8b0c8", (8 - x) * 0.04)); } [[4, 7], [4, 11], [12, 7], [12, 11], [8, 3]].forEach(p => q(p[0], p[1], 1, 1, "#4a4666")); });

// ================= Farm buildings =================
Object.assign(BIG.barn, { group: "Animals", about: "Room for 8: cows, sheep and hens" }); Object.assign(BIG.coop, { group: "Animals", about: "Room for 6 hens and quails. Two eggs every morning" });
Object.assign(BIG, {
  duckhouse: { name: "Duck House", icon: "\ue160", w: 3, h: 2, hits: 6, group: "Animals", cost: { wood: 45, fibre: 15 }, about: "Room for 6 ducks and geese" },
  birdpen: { name: "Big Bird Pen", icon: "\ue161", w: 4, h: 2, hits: 8, group: "Animals", cost: { wood: 70, fibre: 30 }, about: "Room for 5 turkeys, peacocks and ostriches" },
  goatshed: { name: "Goat Shed", icon: "\ue162", w: 4, h: 2, hits: 8, group: "Animals", cost: { wood: 70, stone: 20 }, about: "Room for 6 goats and alpacas" },
  pigsty: { name: "Pig Sty", icon: "\ue163", w: 4, h: 2, hits: 7, group: "Animals", cost: { wood: 40, stone: 50 }, about: "Room for 4 pigs, with lots of mud" },
  hutch: { name: "Rabbit Hutch", icon: "\ue164", w: 2, h: 2, hits: 5, group: "Animals", cost: { wood: 35, fibre: 10 }, about: "Room for 6 rabbits and guinea pigs" },
  stable: { name: "Stable", icon: "\ue165", w: 5, h: 3, hits: 10, group: "Animals", cost: { wood: 110, stone: 40 }, about: "Room for 4 horses and donkeys" },
  haybarn: { name: "Hay Barn", icon: "\ue166", w: 4, h: 2, hits: 8, group: "Animals", cost: { wood: 70, fibre: 60 }, about: "So cosy! All your animals love you more every night" },
  parlour: { name: "Milking Parlour", icon: "\ue167", w: 4, h: 2, hits: 8, group: "Animals", cost: { wood: 80, stone: 50, copper: 5 }, about: "Your cows and goats give twice as much" },
  woolshed: { name: "Wool Shed", icon: "\ue168", w: 3, h: 2, hits: 7, group: "Animals", cost: { wood: 70, stone: 20, wool: 1 }, about: "Your sheep, alpacas and rabbits give twice as much" },
  toolshed: { name: "Tool Shed", icon: "\ue169", w: 2, h: 2, hits: 6, cost: { wood: 50, stone: 20, copper: 3 }, about: "Sharp tools! Some of your jobs use no energy" },
  watertower: { name: "Water Tower", icon: "\ue16a", w: 2, h: 2, hits: 9, cost: { wood: 80, stone: 40, copper: 10 }, about: "Waters 20 dry plants every night" },
  cellar: { name: "Root Cellar", icon: "\ue16b", w: 3, h: 2, hits: 7, group: "Food", cost: { stone: 60, wood: 20 }, about: "Two carrots every morning", gives: ["carrot", 2] },
  corncrib: { name: "Corn Crib", icon: "\ue16c", w: 2, h: 2, hits: 6, group: "Food", cost: { wood: 50, fibre: 10 }, about: "Two ears of corn every morning", gives: ["corn", 2] },
  vineyard: { name: "Vineyard", icon: "\ue16d", w: 4, h: 2, hits: 7, group: "Food", cost: { wood: 50, fibre: 30 }, about: "A bunch of grapes every morning", gives: ["grape", 1] },
  berrypatch: { name: "Berry Patch", icon: "\ue16e", w: 3, h: 2, hits: 5, group: "Food", cost: { wood: 15, fibre: 20, berries: 2 }, about: "Three wild berries every morning", gives: ["berries", 3] },
});
const HEIGHTS = { duckhouse: 58, birdpen: 62, goatshed: 58, pigsty: 54, hutch: 54, stable: 72, haybarn: 74, parlour: 68, woolshed: 66, toolshed: 60, watertower: 100, cellar: 56, corncrib: 66, vineyard: 56, berrypatch: 44 };
// Wooden planks standing up, or a wide barn roof
const planks = (q, x, y, w, h, k) => { for (let i = 0; i < w; i++) q(x + i, y, 1, h, shade(k, i % 5 === 0 ? -0.28 : (hash((i / 5) | 0, w) - 0.5) * 0.14)); };
const wideRoof = (q, w, y, h, inset, k, snow) => { for (let j = 0; j < h; j++) { const n = Math.round((w >> 1) - 2 - inset * (1 - j / (h - 1))); for (let i = -n; i < n; i++) q((w >> 1) + i, y + j, 1, 1, snow && j < h * 0.45 ? "#f4f8ff" : j > h - 3 ? shade(k, -0.45) : shade(k, (j % 4 === 3 ? -0.28 : 0.06) + ((i + (j >> 2) % 2 * 3 + 90) % 6 === 0 ? -0.15 : 0))); } };
Object.assign(BIG_ART, {
  duckhouse(q, c, w, base, mid, P, snow) { hut(q, w, base, "#a8d0dc", "#e0a030", snow, 24, -10); q(36, base - 5, 20, 5, "#8c96b0"); q(36, base - 5, 20, 1, "#d8dce8"); q(38, base - 4, 16, 2, "#5ab0e8"); ball(q, 45, base - 8, 5, "#fffaf0", 3); ball(q, 49, base - 13, 2, "#fffaf0"); q(52, base - 13, 3, 1, "#f5901f"); q(50, base - 14, 1, 1, EYE); },
  birdpen(q, c, w, base, mid, P, snow) {
    planks(q, 8, 22, w - 16, base - 22, "#8a6448"); q(8, 22, w - 16, 5, "#5a3c30"); wideRoof(q, w, 5, 18, 8, "#d8b050", snow); [6, w - 10].forEach(x => bark(c, x, 21, 4, base - 21)); for (let i = 10; i < w - 10; i++) q(i, base - 4 - (i * 7) % 3, 1, 4 + (i * 7) % 3, i % 3 ? "#e8c860" : "#c09a38");
    ball(q, mid + 14, base - 9, 5, "#fff0d8", 6); q(mid + 6, base - 5, 17, 5, "#b08830"); q(mid + 6, base - 5, 17, 1, "#e8c860"); q(18, base - 14, 14, 3, WOOD1); q(18, base - 14, 14, 1, WOOD2); q(20, base - 11, 2, 11, WOOD3); q(28, base - 11, 2, 11, WOOD3); [[20, "#ffc93a"], [24, "#e8a030"], [28, "#ffc93a"]].forEach(([x, k]) => q(x, base - 16, 3, 2, k)); q(mid - 4, 26, 12, 7, "#fff4d8"); for (let i = 0; i < 6; i++) q(mid - 1 + i, 31 - i, 2, 1, "#2f9a68");
  },
  goatshed(q, c, w, base, mid, P, snow) {
    planks(q, 7, 16, w - 14, base - 16, "#b8865a"); [[12, 24], [w - 36, 24]].forEach(([x, n]) => { q(x, base - 24, n, 24, "#3a2428"); for (let i = 0; i < n; i++) q(x + i, base - 4 - (i * 5) % 3, 1, 4 + (i * 5) % 3, i % 3 ? "#e8c860" : "#c09a38"); q(x, base - 10, n, 2, WOOD2); q(x, base - 9, n, 1, WOOD3); }); for (let i = 3; i < w - 3; i++) { const y = 5 + Math.floor(i / 9); for (let j = 0; j < 9; j++) q(i, y + j, 1, 1, snow && j < 4 ? "#f4f8ff" : shade("#5a8a5a", (i % 6 === 0 ? -0.25 : 0) + (j > 6 ? -0.35 : j === 0 ? 0.2 : 0))); }
    ball(q, 25, base - 16, 5, "#f4ece0", 4); q(28, base - 17, 5, 5, "#f4ece0"); q(22, base - 23, 2, 4, "#a8a0b0"); q(26, base - 23, 2, 4, "#a8a0b0"); q(27, base - 17, 1, 2, EYE); q(29, base - 12, 2, 3, "#dcd0c4");
  },
  pigsty(q, c, w, base, mid, P, snow) {
    planks(q, 8, 18, 26, base - 22, "#a8785a"); for (let j = 0; j < 14; j++) q(12 - (j >> 1), 6 + j, 18 + (j >> 1) * 2, 1, snow && j < 7 ? "#f4f8ff" : shade("#c85a48", j % 4 === 3 ? -0.3 : 0.06)); ball(q, 21, 32, 7, "#2e1a22", 9); ball(q, 55, base - 11, 17, "#7a4e34", 7); q(44, base - 14, 10, 1, "#a87850"); q(60, base - 8, 8, 1, "#a87850");
    ball(q, 53, base - 15, 8, "#f4a4b0", 5); ball(q, 61, base - 17, 4, "#f8b0bc"); q(64, base - 17, 3, 4, "#e08a9a"); q(58, base - 23, 3, 3, "#e08a9a"); q(62, base - 19, 1, 1, EYE); for (let i = 5; i < w - 5; i++) for (let j = 0; j < 7; j++) q(i, base - 7 + j, 1, 1, shade("#a09aac", (i + (j >> 2) * 4) % 9 === 0 || j === 3 ? -0.35 : j === 0 ? 0.35 : (hash(((i + (j >> 2) * 4) / 9) | 0, j >> 2) - 0.5) * 0.25));
  },
  hutch(q, c, w, base, mid, P, snow) { [8, w - 11].forEach(x => q(x, base - 12, 3, 12, WOOD3)); planks(q, 6, 17, w - 12, base - 27, "#c8935c"); q(9, 21, w - 18, 14, "#4a3230"); ball(q, 21, 30, 6, "#f4ece4", 4); ball(q, 28, 27, 3, "#f4ece4"); q(26, 20, 2, 5, "#f4ece4"); q(29, 20, 2, 5, "#e0d0c8"); q(29, 26, 1, 2, EYE); q(9, 34, w - 18, 2, "#e8c860"); for (let i = 11; i < w - 9; i += 4) q(i, 21, 1, 14, "#b8b4c4"); [25, 30].forEach(y => q(9, y, w - 18, 1, "#b8b4c4")); wideRoof(q, w, 7, 11, 4, "#5a9a78", snow); q(6, base - 13, w - 12, 2, WOOD3); q(mid - 5, base - 6, 9, 3, "#f58a1f"); q(mid + 4, base - 7, 3, 4, "#5ab048"); },
  stable(q, c, w, base, mid, P, snow) {
    planks(q, 7, 30, w - 14, base - 30, "#a85a3c"); q(7, 30, w - 14, 4, "#6a3428"); [12, mid - 9, w - 30].forEach((x, n) => { q(x - 1, base - 29, 20, 29, "#f4e8d8"); q(x, base - 28, 18, 28, "#2e1a22"); planks(q, x, base - 13, 18, 13, "#d6a05c"); for (let i = 0; i < 13; i++) { q(x + i + 2, base - 13 + i, 2, 1, "#f4e8d8"); q(x + 14 - i, base - 13 + i, 2, 1, "#f4e8d8"); } q(x, base - 13, 18, 1, "#f4e8d8");
      if (n !== 1) { const K = n ? "#9a94a4" : "#a8643c"; q(x + 4, base - 24, 9, 7, K); q(x + 4, base - 19, 6, 6, K); q(x + 10, base - 21, 5, 4, n ? "#e8e4e8" : "#d8a078"); q(x + 4, base - 27, 2, 4, K); q(x + 8, base - 27, 2, 4, K); q(x + 3, base - 24, 2, 11, n ? "#4a4454" : "#4a2a24"); q(x + 10, base - 23, 1, 2, EYE); } });
    wideRoof(q, w, 5, 27, 16, "#4a6a8a", snow); ball(q, mid, 19, 5, "#ffc93a"); ball(q, mid, 19, 3, "#3a5470"); q(mid - 2, 21, 5, 5, "#3a5470");
  },
  haybarn(q, c, w, base, mid, P, snow) {
    q(8, 26, w - 16, base - 26, "#3a2428"); [[12, 0], [28, 0], [44, 0], [20, 1], [36, 1], [28, 2]].forEach(([x, r]) => { const y = base - 11 - r * 11; for (let j = 0; j < 11; j++) for (let i = 0; i < 16; i++) q(x + i, y + j, 1, 1, shade("#e4c050", i === 0 || j === 10 ? -0.4 : (hash(x + i, y + j) - 0.5) * 0.4 + (j === 0 ? 0.25 : 0))); q(x + 4, y, 1, 11, "#a8483c"); q(x + 11, y, 1, 11, "#a8483c"); }); [5, w - 10].forEach(x => bark(c, x, 24, 5, base - 24)); wideRoof(q, w, 5, 22, 14, "#a8402e", snow); q(mid - 5, 13, 10, 9, "#fff4e0"); q(mid - 4, 14, 8, 8, "#3a2428"); q(mid - 4, 19, 8, 3, "#e4c050");
  },
  parlour(q, c, w, base, mid, P, snow) { hut(q, w, base, "#f0ece4", "#6a7a9a", snow, 28); [12, w - 21].forEach(x => pane(q, x, base - 20, "#a8dcf0")); q(mid - 8, 10, 16, 13, "#5a3226"); q(mid - 7, 11, 14, 11, "#8fcc70"); q(mid - 3, 13, 6, 8, "#ffffff"); q(mid - 2, 12, 4, 2, "#4a90c8"); q(mid + 2, 14, 1, 7, "#c4d8ec"); [9, 17, w - 24, w - 16].forEach(x => { q(x, base - 8, 7, 8, "#c0c8d8"); q(x, base - 8, 2, 8, "#ffffff"); q(x + 1, base - 11, 5, 3, "#8c96b0"); }); },
  woolshed(q, c, w, base, mid, P, snow) { hut(q, w, base, "#e8d4b4", "#7a62a8", snow, 27); [11, w - 20].forEach(x => pane(q, x, base - 20)); ball(q, mid, 15, 7, "#ff9ab8"); for (let i = 0; i < 4; i++) { q(mid - 5 + i, 11 + i * 2, 8, 1, "#d8688c"); q(mid - 4 + i * 2, 10, 1, 8, "#ffc4d4"); } [[13, "#ffffff"], [w - 14, "#5a4e70"]].forEach(([x, k]) => { ball(q, x, base - 6, 5, k, 4); ball(q, x - 3, base - 3, 3, k, 2); ball(q, x + 3, base - 3, 3, k, 2); }); },
  toolshed(q, c, w, base, mid, P, snow) { hut(q, w, base, "#8aa07a", "#5c5478", snow, 28); q(11, base - 23, 1, 15, WOOD2); q(9, base - 9, 5, 5, "#b8c2d4"); q(w - 13, base - 23, 1, 17, WOOD2); q(w - 15, base - 24, 6, 2, "#b8c2d4"); for (let i = 0; i < 3; i++) q(w - 15 + i * 2, base - 22, 1, 3, "#b8c2d4"); q(mid - 6, 12, 12, 4, "#b8c2d4"); q(mid - 1, 14, 3, 9, WOOD2); q(mid - 6, 12, 12, 1, "#ffffff"); },
  watertower(q, c, w, base, mid, P, snow) {
    [[8, 1], [w - 12, -1]].forEach(([x, d]) => { for (let y = 46; y < base; y++) q(x - Math.round((y - 46) * 0.08) * d, y, 4, 1, y % 7 ? WOOD1 : WOOD3); }); for (let i = 0; i < 24; i++) { q(11 + i, 52 + i * 1.6 | 0, 2, 2, WOOD3); q(w - 13 - i, 52 + i * 1.6 | 0, 2, 2, WOOD2); } q(6, base - 8, w - 12, 3, WOOD1); q(mid - 1, 46, 3, base - 46, "#8c96b0"); q(mid - 1, 46, 1, base - 46, "#d8dce8");
    for (let y = 18; y < 45; y++) for (let i = -17; i < 17; i++) q(mid + i, y, 1, 1, shade("#b87c48", y === 22 || y === 40 ? -0.5 : -i / 17 * 0.22 + ((i + 34) % 5 === 0 ? -0.25 : 0))); q(4, 44, w - 8, 3, WOOD3); for (let y = 0; y < 14; y++) { const n = 3 + Math.round(y * 1.25); q(mid - n, 5 + y, n * 2, 1, snow && y < 8 ? "#f4f8ff" : shade("#4a8ab0", y % 4 === 3 ? -0.3 : 0.08)); } q(mid - 3, 30, 6, 6, "#5ab0e8"); q(mid - 2, 28, 4, 2, "#5ab0e8"); q(mid - 1, 26, 2, 2, "#5ab0e8"); q(mid - 2, 31, 1, 3, "#d8f4ff");
  },
  cellar(q, c, w, base, mid, P, snow) {
    lumps(c, [[14, base - 9, 9], [48, base - 9, 9], [24, base - 20, 14], [40, base - 20, 14], [31, base - 26, 13]], snow ? ["#8fa8c8", "#b8cce0", "#dce8f4", "#f4f8ff", "#ffffff"] : ramp("#5aa040"), 0.2, 5); for (let y = 0; y < 29; y++) { const n = y < 9 ? 7 + y : 15; q(mid - n, base - 29 + y, n * 2, 1, shade("#a09aac", (y >> 1) % 3 === 0 ? -0.3 : 0.08)); } for (let y = 0; y < 23; y++) { const n = y < 6 ? 5 + y : 10; q(mid - n, base - 23 + y, n * 2, 1, "#4c2a22"); } planks(q, mid - 9, base - 17, 18, 17, "#a5613a"); q(mid - 9, base - 13, 18, 1, "#5c5870"); q(mid + 5, base - 9, 2, 2, "#ffd23a");
    [[8, 0], [50, 1]].forEach(([x, n]) => { q(x - 2, base - 7, 11, 7, WOOD1); q(x - 2, base - 7, 11, 1, WOOD2); [0, 3, 6].forEach(i => { q(x + i - 1, base - 10, 3, 3, n ? "#c89058" : "#f58a1f"); if (!n) q(x + i, base - 12, 1, 2, "#5ab048"); }); });
  },
  corncrib(q, c, w, base, mid, P, snow) { q(8, 22, w - 16, base - 28, "#7a4a30"); for (let y = 24; y < base - 7; y += 4) for (let i = 10; i < w - 11; i += 4) { q(i, y, 4, 3, shade("#ffc93a", (hash(i, y) - 0.5) * 0.35)); q(i, y, 3, 1, "#ffe88a"); } for (let i = 8; i < w - 7; i += 7) { q(i, 22, 2, base - 27, WOOD2); q(i + 1, 22, 1, base - 27, WOOD1); } q(7, base - 7, w - 14, 3, WOOD1); [9, w - 13].forEach(x => q(x, base - 5, 4, 5, "#8a86a4")); wideRoof(q, w, 6, 17, 13, "#8a5a8a", snow); },
  vineyard(q, c, w, base, mid, P, snow) {
    [6, mid - 2, w - 10].forEach(x => bark(c, x, 10, 4, base - 10)); [14, 28].forEach(y => q(5, y, w - 10, 1, "#c8c4d4")); [15, 26, 50, 61].forEach(x => { q(x, 20, 2, base - 20, "#7a4a34"); }); if (snow) { [14, 28].forEach(y => q(5, y - 1, w - 10, 1, "#ffffff")); return; }
    lumps(c, [[12, 14, 7], [24, 12, 7], [37, 14, 7], [50, 12, 7], [63, 14, 7]], ramp("#4c9a38"), 0.4); [[12, 21], [22, 18], [33, 21], [46, 18], [57, 21], [66, 19]].forEach(([x, y], n) => { [[0, 0], [3, 0], [6, 0], [1, 3], [4, 3], [3, 6]].forEach(([i, j]) => { q(x + i - 2, y + j, 3, 3, n % 2 ? "#7a3ab0" : "#5a3a9a"); q(x + i - 2, y + j, 1, 1, "#c89af0"); }); });
  },
  berrypatch(q, c, w, base, mid, P, snow) { lumps(c, [[14, base - 14, 9], [31, base - 17, 11], [48, base - 14, 9], [22, base - 8, 7], [41, base - 8, 7]], P.tree, 0.4); if (!snow) [[10, 20], [16, 15], [26, 14], [33, 11], [37, 20], [29, 23], [46, 17], [51, 23], [20, 26], [43, 28], [13, 26]].forEach(([x, y], n) => { q(x, y, 3, 3, n % 3 ? "#4a5ac8" : "#e0406a"); q(x, y, 1, 1, "#d8e0ff"); }); for (let i = 5; i < w - 6; i += 7) q(i, base - 7, 3, 7, "#fff4e0"); q(4, base - 5, w - 8, 2, "#e8d8c0"); },
});
Object.keys(HEIGHTS).forEach(k => ICONS[BIG[k].icon] = c => fit(bigArt(k, 0), c));

// The fun buildings that have gone. If you'd built one, you get back what it cost
const GONE = { pond: { stone: 30, fibre: 15 }, gazebo: { wood: 60, fibre: 10 }, treehouse: { wood: 100, fibre: 20 }, fountain: { stone: 90, silver: 2 }, swings: { wood: 40, fibre: 10 }, stage: { wood: 80, fibre: 20 }, castle: { fibre: 60, wood: 20 } };
function clearGone(s) {
  s.builds.filter(b => GONE[b.k]).forEach(b => Object.entries(GONE[b.k]).forEach(([id, n]) => { const have = s.inv.find(i => i.id === id); if (have) have.n += n; else s.inv.push({ id, n }); }));
  s.builds = s.builds.filter(b => BIG[b.k]);
}

// ================= Feeding time! =================
// Every animal eats once a day. If it's hungry it won't have anything for you, but it never comes to any harm
ITEMS.feed = { name: "Animal Feed", icon: "\ue1c0", sell: 2, about: "Feeds one animal. Two bits of grass fibre work too" };
icon("\ue1c0", (q, B) => { q(3, 6, 12, 11, "#d8bc88"); q(3, 6, 3, 11, "#f0dcb0"); q(13, 6, 2, 11, "#a88858"); q(4, 3, 10, 4, "#e8c860"); q(5, 2, 2, 2, "#fff0a0"); q(9, 2, 3, 2, "#c89a30"); q(6, 9, 6, 5, "#5a9a48"); q(8, 10, 2, 3, "#e8f0c0"); });
Object.assign(BIG.silo, { gives: ["feed", 8], about: "Gives 8 animal feed every morning", group: "Animals" });
const feedOne = a => { if (a.fed || !(take("feed", 1) || take("fibre", 2))) return false; a.fed = true; return true; };
const noFood = () => { sfx.no(); toast("You need animal feed, or 2 grass fibre for each animal. Cut weeds, or visit Juniper."); };
function feedAnimal(p) { if (!feedOne(p.a)) return noFood(); sfx.pop(); heartsAt(p.x, p.y - 1); toast(ITEMS.feed.icon + " " + safe(p.a.name) + " is munching happily!"); }
function feedAll(h) {
  const L = S.animals.filter(a => livesIn(a) === h && !a.fed), n = L.filter(feedOne).length; if (!n) return noFood();
  sfx.pop(); toast(ITEMS.feed.icon + " Munch, munch! You fed " + n + (n < L.length ? ". " + (L.length - n) + " still hungry." : ".")); if (home && home.animals) home.animals.forEach(p => { if (p.a.fed) heartsAt(p.x, p.y - 1); });
}
const tendTo = p => p.a.born ? ["Name the new " + BABY[p.a.k], () => nameBaby(p)] : p.a.ready ? ["Collect from " + safe(p.a.name), () => petAnimal(p)] : !p.a.fed ? ["Feed " + safe(p.a.name), () => feedAnimal(p)] : p.a.k === "horse" && !p.a.baby && p.a.petted && place === "valley" ? ["Ride " + safe(p.a.name), () => hopOn(p)] : ["Pet " + safe(p.a.name), () => petAnimal(p)];
const petSign = (x, p) => { const ch = p.a.born ? "❗" : p.a.ready ? ITEMS[ANIMALS[p.a.k].gives].icon : p.a.fed ? null : ITEMS.feed.icon; if (ch) symbol(x, ch, p.x * T, p.y * T - (p.a.baby ? 64 : ["horse", "alpaca", "ostrich", "donkey", "highland", "cow", "peacock"].includes(p.a.k) ? 98 : 80) + Math.sin(t * 3 + p.x) * 3, 18); };
