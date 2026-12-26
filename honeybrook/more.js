// ================= Skills, machines, horse riding, the museum, birthdays, the trader and the TV =================
const chr = n => String.fromCharCode(n);

// ---- Skills: you get better at things by doing them ----
const SKILLS = {
  farm: { name: "Farming", icon: "🥕", perk: n => n * 4 + "% chance to pick an extra crop" }, forage: { name: "Woodland", icon: "🌳", perk: n => n * 5 + "% chance of extra from trees and wild things" }, mine: { name: "Mining", icon: "pick", perk: n => n * 5 + "% chance of extra ore" },
  fish: { name: "Fishing", icon: "🐟", perk: n => "The green part is " + n * 4 + "% bigger" }, animal: { name: "Animals", icon: "🐔", perk: n => n * 4 + "% chance of an extra egg, milk or wool" },
};
const needXp = lv => 15 * lv * (lv + 3), skill = k => { let n = 0; while (n < 10 && (S.xp[k] || 0) >= needXp(n + 1)) n++; return n; };
function gain(k, n) {
  const was = skill(k); S.xp[k] = (S.xp[k] || 0) + n; const now = skill(k); if (now === was) return;
  S.max += 2 * (now - was); playJingle(); toast("⭐ <b>" + SKILLS[k].name + " level " + now + "!</b> " + SKILLS[k].perk(now) + ". +2 energy every day.");
}
const lucky = (k, each) => Math.random() < skill(k) * each * (1 + luckNow() * 0.25);
const skillRows = () => "<div class='rows'>" + Object.entries(SKILLS).map(([k, s]) => { const n = skill(k), a = needXp(n), b = needXp(n + 1), got = S.xp[k] || 0; return row(s.icon, s.name + " · level " + n, (n ? s.perk(n) + "." : "Keep going to reach level 1.") + (n < 10 ? '<span class="xp"><i style="width:' + Math.round((got - a) / (b - a) * 100) + '%"></i></span>' : " The best there is!"), ""); }).join("") + "</div>";

// ---- New things to own ----
const jug = (k, lid) => (q, B) => { q(5, 6, 8, 11, k); q(5, 6, 2, 11, shade(k, 0.45)); q(12, 6, 1, 11, shade(k, -0.3)); q(4, 3, 10, 3, lid); q(4, 3, 10, 1, shade(lid, 0.4)); q(7, 9, 5, 4, "#fff4d8"); };
const bar = k => q => { q(2, 9, 13, 6, shade(k, -0.15)); q(4, 6, 11, 4, k); q(4, 6, 11, 1, shade(k, 0.6)); q(2, 9, 2, 6, shade(k, 0.3)); q(14, 7, 2, 7, shade(k, -0.35)); };
let nextIcon = 0xe200;
function thing(id, name, sell, draw, more) { const c = chr(nextIcon++); ITEMS[id] = { name, icon: c, sell, ...more }; icon(c, draw); }
thing("copperbar", "Copper Bar", 110, bar("#e8782a")); thing("silverbar", "Silver Bar", 220, bar("#dfe7f2")); thing("starbar", "Star Bar", 480, bar("#ffd63a"));
thing("mayo", "Mayonnaise", 95, jug("#fff4c8", "#c8483c"), { food: 15 }); thing("farmcheese", "Farmhouse Cheese", 180, (q, B) => { B(9, 11, 7, 5, "#ffc93a"); q(2, 9, 14, 2, "#ffe88a"); q(5, 12, 2, 2, "#d89a18"); q(10, 13, 2, 1, "#d89a18"); }, { food: 45 });
thing("goatcheese", "Goat Cheese", 175, (q, B) => { B(9, 11, 7, 5, "#fff4e0"); q(2, 9, 14, 2, "#ffffff"); q(6, 13, 2, 1, "#5a9a48"); q(11, 12, 2, 1, "#5a9a48"); }, { food: 40 }); thing("butter", "Butter", 250, q => { q(2, 8, 14, 7, "#ffe070"); q(2, 8, 14, 2, "#fff4b0"); q(12, 8, 4, 7, "#e8c040"); q(1, 15, 16, 2, "#dfe7f2"); }, { food: 30 });
thing("cloth", "Cloth", 260, q => { q(2, 5, 14, 11, "#d8688c"); q(2, 5, 14, 2, "#ff9ab8"); q(2, 9, 14, 1, "#fff4e0"); q(2, 13, 14, 1, "#fff4e0"); q(13, 7, 3, 9, "#a84868"); });
thing("sap", "Tree Sap", 35, (q, B) => { B(9, 11, 5, 5, "#d89030"); B(9, 6, 2, 4, "#d89030"); q(7, 8, 1, 4, "#ffe0a0"); });
thing("plantfood", "Plant Food", 5, (q, B) => { q(4, 6, 10, 11, "#8a6448"); q(4, 6, 2, 11, "#b88c68"); q(5, 4, 8, 3, "#5a3e34"); q(8, 9, 2, 6, "#5ab048"); q(6, 9, 2, 2, "#8fe06a"); q(10, 10, 2, 2, "#8fe06a"); }, { about: "Use it on dug soil. Plants there grow faster" });
thing("mystery", "Mystery Rock", 20, (q, B) => { B(9, 10, 7, 6, "#7a7890"); q(8, 7, 3, 1, "#ffe48a"); q(11, 8, 1, 3, "#ffe48a"); q(9, 11, 2, 1, "#ffe48a"); q(9, 13, 1, 1, "#ffe48a"); q(5, 7, 2, 2, "#b0aec4"); }, { about: "Boaz can crack it open" });

// Jam and juice, one for every kind of fruit and veg
const FRUIT = ["strawberry", "melon", "grape", "berries", "apple", "cherries", "peach", "lemon", "pineapple", "cranberry"], POTS = [...new Set([...Object.keys(CROPS).filter(c => !CROPS[c].flower), ...FRUIT])], COLOUR = { berries: "#4a5ac8", apple: "#e8a03a", cherries: "#d8203c", peach: "#ffa070", lemon: "#ffe03a", melon: "#f06070" };
POTS.forEach(id => { const k = COLOUR[id] || CROPS[id].c; thing("jar_" + id, ITEMS[id].name + (FRUIT.includes(id) ? " Jam" : " Chutney"), ITEMS[id].sell * 2 + 30, jug(k, "#c8783c"), { food: 25 }); });
FRUIT.forEach(id => { const k = COLOUR[id] || CROPS[id].c; thing("juice_" + id, ITEMS[id].name + " Juice", Math.round(ITEMS[id].sell * 1.7 + 25), q => { q(4, 4, 9, 13, "#d8ecf8"); q(5, 6, 7, 10, k); q(5, 6, 2, 10, shade(k, 0.45)); q(10, 1, 1, 6, "#e8485a"); q(10, 1, 4, 1, "#e8485a"); }, { food: 30 }); });

// ---- Machines and other useful things to put on your farm ----
function buildable(tab, id, name, about, cost, w, h, draw) {
  const c = chr(nextIcon++); DECOR[id] = [name, about]; ITEMS[id] = { name, icon: c, sell: 10, about, place: true }; SMALL[id] = [w, h, draw]; ICONS[c] = g => fit(smallArt(id, 0), g); (MAKE[tab] = MAKE[tab] || {})[id] = cost; PICK_UP.push(id);
}
const M = "Machines";
buildable(M, "jampan", "Jam Pan", "Turns fruit or veg into jam in 2 days", { stone: 20, copper: 3 }, 22, 26, q => { q(3, 17, 16, 7, "#7a7488"); q(5, 19, 12, 4, "#2a1420"); q(7, 20, 8, 3, "#ffb02a"); q(2, 8, 18, 9, "#c8703c"); q(2, 8, 18, 2, "#f0a868"); q(4, 6, 14, 3, "#d8284a"); q(6, 5, 3, 2, "#ff8aa0"); q(12, 6, 3, 1, "#ff8aa0"); });
buildable(M, "juicer", "Juice Press", "Squashes fruit into juice overnight", { wood: 25, copper: 2 }, 22, 32, q => { [3, 17].forEach(x => q(x, 4, 2, 25, WOOD1)); q(2, 3, 18, 3, WOOD2); q(10, 0, 2, 13, "#8c96b0"); q(7, 0, 8, 2, "#8c96b0"); q(6, 13, 10, 2, WOOD3); q(5, 15, 12, 10, "#d6a05c"); for (let i = 5; i < 17; i += 3) q(i, 15, 1, 10, WOOD3); q(4, 26, 14, 4, "#f58a1f"); q(4, 26, 14, 1, "#ffc070"); });
buildable(M, "smelter", "Smelter", "Melts 5 ore and 1 wood into a bar overnight", { stone: 25, copper: 5 }, 22, 34, (q, c) => { lumps(c, [[7, 24, 7], [15, 24, 7], [11, 15, 8], [11, 8, 5]], ["#4a4666", "#666286", "#8683a3", "#aaa8bf", "#d6d5e0"], 0.2, 5); q(6, 20, 10, 9, "#1d1220"); q(7, 24, 8, 5, "#e8602a"); q(9, 23, 4, 4, "#ffd35a"); });
buildable(M, "cheesepress", "Cheese Press", "Turns milk into cheese and cream into butter overnight", { wood: 25, stone: 10, copper: 2 }, 22, 28, q => { [2, 18].forEach(x => q(x, 2, 2, 24, WOOD1)); q(1, 2, 20, 3, WOOD2); q(10, 5, 2, 6, "#8c96b0"); q(5, 11, 12, 3, "#b8c2d4"); q(5, 14, 12, 7, "#ffc93a"); q(5, 14, 12, 1, "#fff0a0"); q(1, 21, 20, 4, WOOD3); });
buildable(M, "whisk", "Egg Whisk", "Turns eggs into mayonnaise overnight", { wood: 15, stone: 10, copper: 2 }, 22, 28, q => { q(9, 1, 4, 5, "#c8483c"); q(13, 2, 5, 2, "#8c96b0"); q(17, 0, 2, 4, WOOD1); [8, 11, 14].forEach(x => q(x, 6, 1, 10, "#d8dce8")); q(7, 15, 9, 1, "#d8dce8"); q(2, 15, 18, 9, "#5a9ad0"); q(2, 15, 18, 2, "#a8d8f4"); q(5, 14, 12, 2, "#fff4c8"); q(6, 24, 10, 2, "#3a6a98"); });
buildable(M, "spinner", "Spinning Wheel", "Turns wool and fluff into cloth overnight", { wood: 30, copper: 2 }, 28, 30, q => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; q(Math.round(17 + Math.cos(a) * 9), Math.round(11 + Math.sin(a) * 9), 2, 2, WOOD1); } for (let i = -8; i < 9; i++) { q(17 + i, 11, 1, 1, WOOD2); q(17, 11 + i, 1, 1, WOOD2); } q(2, 21, 24, 3, WOOD1); q(2, 21, 24, 1, WOOD2); [4, 22].forEach(x => q(x, 24, 2, 5, WOOD3)); ball(q, 5, 16, 3, "#ffffff", 4); q(7, 13, 7, 1, "#ffffff"); });
buildable(M, "seedmaker", "Seed Maker", "Turns a crop into 2 of its seeds overnight", { wood: 20, silver: 2 }, 22, 30, q => { q(5, 2, 12, 6, "#8fcc50"); q(5, 2, 12, 1, "#d0f0a0"); q(8, 8, 6, 3, "#5a9a48"); q(3, 11, 16, 14, "#7a8aa8"); q(3, 11, 16, 2, "#b8c8e0"); q(6, 15, 10, 6, "#fff4d8"); q(9, 16, 4, 4, "#5ab048"); q(8, 25, 6, 3, "#4a5470"); });
buildable("Useful things", "chest", "Storage Chest", "Keep things safe inside", { wood: 25 }, 22, 22, q => { q(2, 9, 18, 11, WOOD1); q(2, 4, 18, 6, "#b87c48"); q(2, 4, 18, 1, "#f0c888"); q(2, 9, 18, 1, WOOD3); [4, 16].forEach(x => q(x, 4, 2, 16, "#8c96b0")); q(9, 8, 4, 5, "#ffc93a"); q(10, 10, 2, 2, "#5a3226"); });
buildable("Useful things", "bigsprinkler", "Big Sprinkler", "Waters 24 squares every morning", { copperbar: 1, silverbar: 1 }, 20, 20, q => { q(8, 7, 4, 9, "#8c96b0"); q(8, 7, 1, 9, "#ffffff"); q(1, 4, 18, 3, "#dfe7f2"); q(1, 4, 3, 3, "#ffc93a"); q(16, 4, 3, 3, "#ffc93a"); q(8, 1, 4, 4, "#5ab0e8"); q(4, 15, 12, 3, "#66708c"); });
buildable("Useful things", "trap", "Water Trap", "Drop it in a river or lake. Look inside next morning", { wood: 15, copper: 2 }, 22, 18, q => { q(2, 5, 18, 10, "#8a6448"); for (let i = 3; i < 19; i += 3) q(i, 6, 2, 8, "#3a5a78"); q(2, 5, 18, 2, WOOD2); q(2, 13, 18, 2, WOOD3); q(9, 1, 4, 4, "#e8483c"); q(9, 1, 4, 1, "#ffffff"); });
buildable("Useful things", "tap", "Tree Tap", "Hang it on a tree to collect sap or syrup", { wood: 5, copper: 1 }, 14, 16, q => { q(2, 2, 6, 2, "#b8c2d4"); q(6, 3, 2, 3, "#b8c2d4"); q(3, 6, 8, 8, "#8c96b0"); q(3, 6, 8, 1, "#ffffff"); q(3, 6, 2, 8, "#c8d0dc"); });
MAKE["Useful things"].plantfood = { fibre: 4 }; WALK_ON.push("bigsprinkler");

// in: what each machine takes. Each gives [what comes out, how many]
const jobs = pairs => Object.fromEntries(pairs), one = (id, n = 1) => ({ out: id, n });
const MACHINES = {
  jampan: { days: 2, takes: jobs(POTS.map(id => [id, one("jar_" + id)])) }, juicer: { days: 1, takes: jobs(FRUIT.map(id => [id, one("juice_" + id)])) },
  smelter: { days: 1, need: 5, extra: { wood: 1 }, takes: { copper: one("copperbar"), silver: one("silverbar"), star: one("starbar") } },
  cheesepress: { days: 1, takes: { milk: one("farmcheese"), goatmilk: one("goatcheese"), cream: one("butter") } }, whisk: { days: 1, takes: { egg: one("mayo"), quailegg: one("mayo"), duckegg: one("mayo"), giantegg: one("mayo", 6) } },
  spinner: { days: 1, takes: { wool: one("cloth"), darkwool: one("cloth"), fluff: one("cloth"), fleece: one("cloth", 2) } }, seedmaker: { days: 1, takes: jobs(Object.keys(CROPS).map(id => [id, one(id + "_seed", 2)])) },
};
function openMachine(o) {
  const m = MACHINES[o.k], need = m.need || 1, can = Object.keys(m.takes).filter(id => count(id) >= need);
  panel("<h2>" + ITEMS[o.k].icon + " " + ITEMS[o.k].name + "</h2><p>" + ITEMS[o.k].about + ".</p><div class='rows'>" + (can.map(id => { const j = m.takes[id], ok = Object.entries(m.extra || {}).every(([i, n]) => count(i) >= n);
    return row(ITEMS[id].icon, need + " " + ITEMS[id].name + (m.extra ? " and 1 wood" : ""), "Makes " + j.n + " " + ITEMS[j.out].icon + " " + ITEMS[j.out].name, btn("Put it in", () => { if (o.job || count(id) < need || !ok) return; take(id, need); Object.entries(m.extra || {}).forEach(([i, n]) => take(i, n)); o.job = { out: j.out, n: j.n, days: m.days }; closePanel(); sfx.pop(); toast(ITEMS[o.k].icon + " It's working! Ready in " + m.days + (m.days > 1 ? " days." : " day.")); }, "", !ok)); }).join("") || "<p>You haven't got anything that goes in here yet.</p>") + "</div>" + closeBtn());
}
function openChest(o) {
  o.items = o.items || []; const slots = (from, to) => "<div class='grid'>" + from.map(s => { const id = "a" + actN++; acts[id] = () => { const i = from.indexOf(s); if (i < 0) return; if (to === S.inv && !fitsIn(s.id)) return fullUp(); from.splice(i, 1); const h = to.find(x => x.id === s.id); if (h) h.n += s.n; else to.push(s); sfx.pop(); drawBar(); openChest(o); }; return '<button class="slot" data-act="' + id + '" title="' + ITEMS[s.id].name + '">' + ico(ITEMS[s.id].icon) + "<small>" + s.n + "</small></button>"; }).join("") + "</div>";
  panel("<h2>" + ITEMS.chest.icon + " Storage chest</h2><p>Click something to move it.</p><h3>In the chest</h3>" + (o.items.length ? slots(o.items, S.inv) : "<p>It's empty.</p>") + "<h3>In your backpack</h3>" + bagLine() + slots(S.inv, o.items) + closeBtn());
}
// Things you can't pick up yet, because there's something inside
const busy = o => o.k === "chest" && o.items && o.items.length ? "Empty the chest first." : o.job ? "There's something inside. Wait until it's done." : o.k === "trap" && o.got ? "Take out what's inside first." : "";

// What E does with the new things
function moreAction(o, k, f) {
  const adv = advMore(o, k, f); if (adv) return adv;
  if (o.k === "chest") return ["Open the chest", () => openChest(o)];
  if (MACHINES[o.k]) {
    if (!o.job) return ["Use the " + ITEMS[o.k].name.toLowerCase(), () => openMachine(o)];
    return o.job.days <= 0 ? ["Take the " + ITEMS[o.job.out].name.toLowerCase(), () => { give(o.job.out, o.job.n); o.job = null; sfx.pop(); }] : ["Check the " + ITEMS[o.k].name.toLowerCase(), () => toast("⏳ Ready in " + o.job.days + (o.job.days > 1 ? " days." : " day."))];
  }
  if (o.k === "stormrod") return o.full ? ["Take the lightning", () => { o.full = false; give("bottledstorm"); sfx.pop(); }] : ["Check the storm catcher", () => toast("⚡ It's empty. It fills up on stormy days.")];
  if (o.k === "trap") return o.got ? ["Empty the water trap", () => { give(o.got); if (FISH[o.got] && !FISH[o.got].junk) S.stats.fish[o.got] = (S.stats.fish[o.got] || 0) + 1; o.got = null; sfx.splash(); gain("fish", 5); fishPrizes(); }] : ["Look in the water trap", () => toast("🪤 Nothing yet. Try again in the morning.")];
  if (o.k === "tree" && o.tap && o.tap.days <= 0) return ["Empty the tree tap", () => { const id = speciesOf(o, f.x, f.y) === "maple" ? "syrup" : "sap"; give(id); o.tap.days = 3; sfx.pop(); gain("forage", 5); }];
  return null;
}
// Things you use by holding them and pressing Space. True if it did something
function moreUse(id, f) {
  const k = key(f.x, f.y), o = S.objs[k];
  if (id === "tap") {
    if (place !== "valley" || !o || o.k !== "tree" || o.tap) { sfx.no(); toast("Stand in front of a tree to hang this up."); return true; }
    take(id); o.tap = { days: 3 }; sfx.clink(); toast("💧 Drip, drip. It'll be full in 3 days."); return true;
  }
  if (id === "trap") {
    if (place !== "valley" || !map[f.y] || map[f.y][f.x] !== "w" || o || fixed[k]) { sfx.no(); toast("Drop this in a river or a lake."); return true; }
    take(id); S.objs[k] = { k: "trap" }; sfx.splash(); return true;
  }
  if (ITEMS[id].charm) { putOn(id); return true; }
  if (id === "rope") {
    if (place !== "cave") { sfx.no(); toast("Use this in Glowstone Mine."); return true; }
    if (!cave.open || cave.floor >= LAST_FLOOR(cave.kind) || cave.foes.some(g => g.boss)) { sfx.no(); toast("You can't use a rope here!"); return true; } take(id); enterCave(cave.floor + 1); playJingle(); toast("🪜 Wheee! Down you go, to floor " + cave.floor + "."); return true;
  }
  if (id === "rainbell") {
    if (showDay(1) || S.day === DAYS && S.season === 3) { sfx.no(); toast("The sky wants to stay clear tomorrow. Try another day."); return true; }
    if (S.nextRain) { toast("It's already going to rain tomorrow!"); return true; }
    take(id); S.nextRain = true; [0, 0.25, 0.5].forEach((d, i) => playTone(d, 0.5, 900 - i * 150, 880 - i * 150, 0.12)); toast("🔔 Ding, dong! Clouds are gathering for tomorrow."); return true;
  }
  if (id === "plantfood") {
    const s = place === "valley" && S.soil[k]; if (!s || s.food) { sfx.no(); toast(s ? "This soil already has plant food." : "Use this on soil you've dug."); return true; }
    take(id); s.food = true; sfx.dig(); bits(f, "#8fe06a"); return true;
  }
  return false;
}
function moreNight() {
  for (const o of Object.values(S.objs)) {
    if (o.job && o.job.days > 0) o.job.days--;
    if (o.tap && o.tap.days > 0) o.tap.days--;
    if (o.k === "trap" && !o.got) { o.got = trapCatch(); }
  }
}
function moreSigns(x, o, px, py) {
  const up = Math.sin(t * 3 + px) * 3;
  if (o.job) { if (o.job.days <= 0) symbol(x, ITEMS[o.job.out].icon, px + 24, py - 44 + up); else for (let i = 0; i < 3; i++) { const g = (t * 0.5 + i / 3) % 1; pdot(x, px + 24 + Math.sin(g * 6 + i) * 5, py - 22 - g * 30, 4 + g * 5, "rgba(255,255,255," + (0.6 - g * 0.6) + ")"); } }
  if (o.full) symbol(x, ITEMS.bottledstorm.icon, px + 24, py - 84 + up);
  if (o.k === "trap" && o.got) symbol(x, ITEMS[o.got].icon, px + 24, py - 20 + up);
}
function tapSign(x, o, px, py) { const a = smallArt("tap", 0); put(x, a, px + 24 - a.w / 2, py - 14); if (o.tap.days <= 0) symbol(x, ITEMS.sap.icon, px + 24, py - 30 + Math.sin(t * 3) * 3); }

// ---- The museum and mystery rocks ----
const TREASURE = {
  amber: ["Amber Bug", 90, (q, B) => { B(9, 10, 6, 6, "#f0a030"); q(7, 9, 4, 3, "#5a2a1c"); q(6, 8, 1, 1, "#5a2a1c"); q(11, 8, 1, 1, "#5a2a1c"); q(5, 6, 2, 2, "#fff0b0"); }],
  spiral: ["Spiral Fossil", 80, q => { for (let i = 0; i < 60; i++) { const r = 7 - i * 0.11, a = i * 0.28; q(Math.round(8.5 + Math.cos(a) * r), Math.round(9 + Math.sin(a) * r), 2, 2, i % 4 ? "#c8a878" : "#8a6448"); } }],
  tooth: ["Dinosaur Tooth", 120, q => { for (let i = 0; i < 13; i++) { const w = 7 - (i >> 1); q(6 + (i >> 2), 3 + i, w, 1, i < 3 ? "#8a6448" : "#fff4e0"); q(6 + (i >> 2) + w - 1, 3 + i, 1, 1, "#c8b49c"); } }],
  oldcoin: ["Very Old Coin", 70, (q, B) => { B(9, 9, 6, 6, "#c89838"); q(6, 6, 6, 1, "#ffe48a"); q(8, 7, 3, 5, "#7a5418"); q(7, 9, 5, 1, "#7a5418"); }], leafprint: ["Leaf Fossil", 75, (q, B) => { B(9, 10, 7, 6, "#a09aac"); for (let i = 0; i < 9; i++) q(5 + i, 13 - (i >> 1), 1, 1, "#4a4666"); [[7, 9], [9, 8], [11, 7], [8, 13], [10, 12]].forEach(p => q(p[0], p[1], 2, 1, "#4a4666")); }],
  moonstone: ["Moonstone", 150, (q, B) => { B(9, 10, 5, 6, "#c8d8f8"); q(6, 6, 3, 4, "#ffffff"); q(11, 12, 2, 2, "#8a9ae0"); }], jade: ["Green Jade", 140, q => { q(4, 6, 10, 9, "#3fae78"); q(5, 5, 8, 11, "#3fae78"); q(5, 6, 4, 3, "#a8f0c8"); q(11, 12, 3, 3, "#247a50"); }], roseq: ["Rose Quartz", 130, q => { q(7, 3, 4, 13, "#ff9ac0"); q(4, 7, 3, 9, "#e87aa4"); q(11, 6, 4, 10, "#ffb8d4"); q(7, 3, 1, 12, "#ffe0ec"); }],
  sunstone: ["Sunstone", 160, (q, B) => { B(9, 9, 5, 5, "#ff9a2a"); q(6, 6, 3, 3, "#fff0a0"); [[9, 1], [9, 16], [1, 9], [16, 9]].forEach(p => q(p[0], p[1], 1, 2, "#ffd35a")); }], bottle: ["Tiny Bottle", 60, q => { q(6, 6, 6, 11, "#5ab8a8"); q(7, 2, 4, 4, "#8ae0d0"); q(7, 1, 4, 2, "#8a5434"); q(7, 8, 1, 7, "#d8fff4"); }], bell: ["Rusty Bell", 85, q => { q(6, 3, 6, 3, "#b0703a"); q(5, 6, 8, 6, "#b0703a"); q(3, 12, 12, 2, "#d89050"); q(8, 14, 2, 2, "#5a3a2a"); q(6, 5, 1, 7, "#e8b078"); }],
  key: ["Lost Key", 65, (q, B) => { B(5, 6, 3, 3, "#c8a040"); q(4, 5, 2, 2, "#4a3420"); for (let i = 0; i < 8; i++) q(7 + i, 8 + i, 2, 2, "#c8a040"); q(13, 12, 3, 1, "#c8a040"); q(10, 13, 2, 1, "#c8a040"); }], teacup: ["Painted Teacup", 80, q => { q(3, 6, 10, 8, "#fff8f0"); q(5, 14, 6, 1, "#c8bcc8"); q(13, 7, 3, 5, "#fff8f0"); q(13, 8, 2, 3, "#8a7a90"); q(5, 9, 3, 2, "#5a8ad8"); q(9, 8, 2, 3, "#e86a8a"); }], button: ["Giant's Button", 75, (q, B) => { B(9, 9, 7, 7, "#a84a8a"); [[6, 6], [11, 6], [6, 11], [11, 11]].forEach(p => q(p[0], p[1], 2, 2, "#3a1a34")); }],
  beegem: ["Bee Brooch", 200, (q, B) => { B(9, 11, 5, 4, "#ffc93a"); q(7, 8, 2, 7, "#2e1a2c"); q(11, 8, 1, 7, "#2e1a2c"); B(6, 5, 2, 3, "#d8f4ff"); B(12, 5, 2, 3, "#d8f4ff"); }], skystone: ["Fallen Star Stone", 240, (q, B) => { B(8, 11, 5, 5, "#4a4a78"); q(6, 9, 2, 2, "#a8a8ff"); q(10, 12, 1, 1, "#ffffff"); for (let i = 0; i < 5; i++) q(12 + i, 6 - i, 2, 1, "#ffd35a"); }],
};
Object.entries(TREASURE).forEach(([id, [name, sell, draw]]) => thing(id, name, sell, draw, { treasure: true, about: "Professor Quill would love this for the museum" }));
const PRIZES = { 4: ["200 coins", () => coins(200)], 8: ["a Big Sprinkler", () => give("bigsprinkler", 1, true)], 12: ["1,000 coins", () => coins(1000)], 16: ["3 Rainbow Crystals and a golden thank you", () => give("crystal", 3, true)] };
const randomTreasure = () => { const all = Object.keys(TREASURE), fresh = all.filter(id => !S.museum[id] && !count(id)); return pick(fresh.length && Math.random() < 0.6 ? fresh : all); };
function donate(id) {
  if (S.museum[id] || !take(id)) return; S.museum[id] = 1; addHearts("quill", 25); const n = Object.keys(S.museum).length, p = PRIZES[n]; sfx.pop();
  if (p) { p[1](); playJingle(); toast("🏛️ " + n + " treasures! Your prize: <b>" + p[0] + "</b>"); } else toast("🏛️ “Marvellous!” says Professor Quill."); DOORS.tower();
}
const museum = () => { const n = Object.keys(S.museum).length, next = [4, 8, 12, 16].find(i => i > n); return "<h3>The museum · " + n + " of " + Object.keys(TREASURE).length + "</h3><p>Dig on your farm and crack open mystery rocks to find treasures." + (next ? " Next prize at " + next + "." : " You found them all!") + "</p><div class='rows'>" + Object.keys(TREASURE).map(id => row(S.museum[id] || count(id) ? ITEMS[id].icon : "❔", S.museum[id] || count(id) ? ITEMS[id].name : "???", S.museum[id] ? "In the museum" : "", count(id) && !S.museum[id] ? btn("Give", () => donate(id)) : S.museum[id] ? "⭐" : "")).join("") + "</div>"; };
const crackRow = () => '<div class="rows">' + row(ITEMS.mystery.icon, "Crack a mystery rock", "You have " + count("mystery") + ". They turn up in Glowstone Mine.", "🪙 25" + btn("Crack", () => { if (S.coins < 25 || !take("mystery")) return; coins(-25); S.cracked++; const id = Math.random() < 0.8 ? randomTreasure() : pick(["ruby", "sapphire", "star", "silver"]); playCrunch(); give(id); DOORS.smith(); }, "", !count("mystery") || S.coins < 25)) + "</div>";
function minedRock(o) { maybeNote(); gain("mine", o.ore ? 6 : 2); if (o.ore && (lucky("mine", 0.05) || gear("minehat") && Math.random() < 0.25)) give(o.ore, 1, true); if (place === "cave" && !o.ore && Math.random() < 0.05) give("mystery"); }
function dugUp() { maybeNote(); if (Math.random() < 0.05 + luckNow() * 0.02) { const id = randomTreasure(); give(id); tip("treasure", "You dug up a treasure! Take it to Professor Quill's museum."); } }

// ---- Birthdays: [season, day] ----
const BIRTHDAYS = { odette: [0, 4], moss: [0, 8], tansy: [1, 3], juniper: [1, 7], nani: [2, 5], felix: [2, 8], quill: [3, 3], boaz: [3, 6] };
const isBirthday = id => BIRTHDAYS[id][0] === S.season && Math.round(BIRTHDAYS[id][1] * 9) === S.day, birthdayBoost = id => (isBirthday(id) ? 3 : 1) * (wearing("friend") ? 1.5 : 1);
const birthdayRows = () => "<div class='rows'>" + Object.entries(BIRTHDAYS).sort((a, b) => a[1][0] * 10 + a[1][1] - b[1][0] * 10 - b[1][1]).map(([id, [s, d]]) => row("🎂", PEOPLE[id].name, SEASONS[s] + ", day " + Math.round(d * 9) + (isBirthday(id) ? " · that's today!" : ""), "")).join("") + "</div>";

// ---- The travelling trader sets up at the stall in the village square ----
const TRADER = { name: "Saffron", look: { skin: "#c88a5a", hair: "#4a2a5a", style: "bun", top: "#8a4ac0", legs: "#3a2a4a", hat: "#e0a030" } };
const traderHere = (n = 0) => [3, 7].includes((S.day + n) % 10);
function traderStock() {
  const R = seeded(S.year * 7919 + S.season * 401 + S.day * 31 + 11), pool = ["mystery", "ruby", "sapphire", "silver", "star", "syrup", "cloth", "copperbar", "silverbar", "truffle", "fleece", "fanfeather", "clover", "peach", "lemon", "honey", "acorn", "plantfood", "horseshoe", "feather", ...Object.keys(CROPS).filter(c => CROPS[c].s !== S.season).map(c => c + "_seed")], out = [];
  R(); while (out.length < 6) { const id = pool[Math.floor(R() * pool.length)]; if (!out.some(o => o.id === id)) out.push({ id, cost: Math.ceil((ITEMS[id].sell * 2.2 + (ITEMS[id].seed ? CROPS[ITEMS[id].seed].cost * 1.5 : 15)) / 5) * 5, n: ITEMS[id].seed || id === "plantfood" ? 5 : 1 }); } return out;
}
function openTrader() {
  if (S.traded.when !== today()) S.traded = { when: today(), got: [] };
  panel("<h2>🎪 Saffron's travelling cart</h2><p>“Treasures from far away! One of each, and gone by tomorrow.”</p>" + purse() + "<div class='rows'>" + traderStock().map(o => { const c = o.cost * o.n, sold = S.traded.got.includes(o.id); return row(ITEMS[o.id].icon, (o.n > 1 ? o.n + " " : "") + ITEMS[o.id].name, ITEMS[o.id].about || "", sold ? "Sold!" : "🪙 " + c + btn("Buy", () => { if (S.coins < c || S.traded.got.includes(o.id)) return; coins(-c); S.traded.got.push(o.id); give(o.id, o.n, true); sfx.coin(); openTrader(); }, "", S.coins < c)); }).join("") + "</div>" + closeBtn());
}
function drawTrader(x) { person(x, (STALL.x + 1.9) * T, (STALL.y + 1) * T, 0, 0, TRADER.look, 0); put(x, propArt("stall", 0), STALL.x * T - 27, STALL.y * T - 78); symbol(x, "🎪", STALL.x * T + 24, STALL.y * T - 96 + Math.sin(t * 3) * 3); }

// ---- The TV: tomorrow's weather and a tip ----
const TV_TIPS = ["Shake trees for a free treat. They need 4 days to grow more.", "A gift on someone's birthday counts three times over.", "Fill the trough inside an animal home to feed everyone in it at once.", "Any kind of wood will do for building.", "Seeds from any season grow in a greenhouse.", "Flowers near a beehive make flower honey.", "A Water Trap works all night while you sleep.", "Maple trees give syrup if you hang a Tree Tap on them.", "Dig on your farm and you might find something very old.", "Jam sells for much more than plain fruit."];
const rainTomorrow = () => !showDay(1) && !(S.day === DAYS && S.season === 3) && !!S.nextRain;
function openTV() { const s = S.day === DAYS ? (S.season + 1) % 4 : S.season; panel("<h2>📺 Valley TV</h2><h3>Tomorrow's weather</h3><p>" + (rainTomorrow() ? s === 3 ? "🌨️ Snow all day. Wrap up warm!" : "🌧️ Rain! You won't need to water your plants." : "☀️ Clear skies and sunshine.") + "</p><h3>Today's luck</h3><p>" + LUCK[S.luck || 0] + "</p><h3>Tip of the day</h3><p>💡 " + TV_TIPS[today() % TV_TIPS.length] + "</p>" + (traderHere(1) ? "<p>🎪 Saffron the trader is in the village tomorrow!</p>" : "") + closeBtn("Turn it off")); }
ROOM_ART.tv = [16, 28, q => { q(2, 18, 12, 9, WOOD1); q(2, 18, 12, 1, WOOD2); q(1, 6, 14, 12, "#5a3226"); q(2, 7, 9, 9, "#8ad8f0"); q(3, 8, 3, 2, "#ffffff"); q(2, 13, 9, 3, "#69b340"); q(12, 8, 2, 2, "#ffc93a"); q(12, 12, 2, 1, "#c8b49c"); q(4, 2, 1, 4, "#8c96b0"); q(9, 1, 1, 5, "#8c96b0"); }];

// ---- Riding your horse ----
let riding = null, rideFace = 1;
const myHorse = () => pets.find(p => p.a.k === "horse" && !p.a.baby);
function hopOn(p) { if (place !== "valley") return; riding = p; me.x = blocked(p.x, p.y) ? me.x : p.x; me.y = blocked(p.x, p.y) ? me.y : p.y; sfx.pop(); tip("ride", "Clip clop! Press H to hop off again."); }
function hopOff(quiet) {
  if (!riding) return; const p = riding; riding = null; p.tx = p.x = me.x; p.ty = p.y = me.y; p.wait = 4;
  if (!inFarm(Math.floor(p.x), Math.floor(p.y))) { const y = yardOf(livesIn(p.a)); p.x = p.tx = y.x; p.y = p.ty = y.y; if (!quiet) toast("🐴 " + safe(p.a.name) + " trots back home."); }
}
function rideKey() {
  if (riding) return hopOff(); if (place !== "valley") { toast("🐴 You can't ride indoors!"); return; }
  const h = myHorse(); if (!h) { toast("🐴 You need a horse. Build a Stable, then visit Juniper."); return; }
  playTone(0, 0.18, 900, 1500, 0.1); playTone(0.2, 0.25, 1500, 1000, 0.1); h.x = me.x; h.y = me.y; hopOn(h);
}

// ---- A few more recipes ----
thing("pancakes", "Pancakes", 260, (q, B) => { B(9, 13, 7, 2, "#e0a050"); B(9, 11, 7, 2, "#f0b868"); B(9, 9, 7, 2, "#f8cc80"); q(7, 7, 4, 2, "#ffe070"); q(12, 9, 1, 4, "#b85a1c"); q(5, 9, 1, 3, "#b85a1c"); }, { food: 110 }); thing("fruitsalad", "Fruit Salad", 95, (q, B) => { B(9, 12, 7, 4, "#5ab0e8"); q(2, 11, 14, 1, "#a8d8f4"); q(4, 8, 3, 3, "#d8203c"); q(8, 7, 3, 4, "#ffa070"); q(12, 8, 3, 3, "#8fcc50"); }, { food: 75 });
thing("lemontart", "Lemon Tart", 370, (q, B) => { B(9, 11, 7, 4, "#c8803c"); B(9, 10, 6, 3, "#ffe860"); q(6, 9, 2, 1, "#ffffff"); q(9, 6, 3, 3, "#ffffff"); }, { food: 85 }); thing("cheesetoast", "Cheesy Toast", 240, q => { q(3, 4, 12, 12, "#c8803c"); q(4, 5, 10, 10, "#ffc93a"); q(5, 6, 4, 2, "#fff0a0"); q(10, 14, 2, 3, "#ffc93a"); }, { food: 100 });
RECIPES.push({ id: "pancakes", need: { egg: 1, milk: 1, syrup: 1 } }, { id: "fruitsalad", need: { cherries: 1, peach: 1, apple: 1 } }, { id: "lemontart", need: { lemon: 2, egg: 1, butter: 1 } }, { id: "cheesetoast", need: { bread: 1, farmcheese: 1 } });
