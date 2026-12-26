// The big story: 25 lanterns go dark, a fog called the Hush rolls in, and four seasons of gifts bring back the light.

// ================= The lanterns: name, where, the shape of its gifts, and one gift for each season =================
const LANTERNS = [
  ["Gate", 18, 14, "wreath", "Radish Wreath|radish:3,daffodil:1", "Poppy Wreath|poppy:3,tomato:2", "Aster Wreath|aster:3,beetroot:2", "Snowbell Wreath|snowbell:3,parsnip:2"],
  ["Meadow", 26, 40, "garland", "Tulip Garland|tulip:4,carrot:2", "Sunflower Garland|sunflower:3,chilli:3", "Cranberry Garland|cranberry:4,yam:2", "Holly Garland|holly:2,leek:3"],
  ["Orchard", -14, 20, "basket", "Strawberry Basket|strawberry:4,peas:3", "Melon Basket|melon:2,corn:2", "Grape Basket|grape:4,aubergine:2", "Frosty Basket|frostcab:3,sprouts:3"],
  ["Hilltop", 4, 30, "kite", "Petal Kite|tulip:3,potato:3,fibre:8", "Sunshine Kite|sunflower:4,corn:3,fibre:8", "Harvest Kite|aster:4,yam:3,fibre:8", "Snowflake Kite|snowbell:4,sprouts:3,fibre:8"],
  ["Willow", -20, 44, "candle", "Daffodil Candle|daffodil:2,cauli:2,honey:1", "Poppy Candle|poppy:5,melon:1,honey:1", "Pumpkin Candle|pumpkin:2,aster:3,honey:1", "Rose Candle|winterrose:2,parsnip:3,honey:1"],
  ["Bridge", 45, 12, "flag", "Carrot Flag|carrot:5,radish:4,wood:10", "Chilli Flag|chilli:5,tomato:4,wood:10", "Beetroot Flag|beetroot:5,cranberry:4,wood:10", "Leek Flag|leek:5,frostcab:2,wood:10"],
  ["Milestone", 56, 20, "charm", "Pea Charm|peas:5,tulip:3,copper:3", "Corn Charm|corn:4,poppy:4,copper:3", "Chestnut Charm|chestnut:2,grape:4,copper:3", "Holly Charm|holly:2,snowbell:4,copper:3"],
  ["Square", 79, 29, "cake", "Strawberry Cake|strawberry:6,egg:2,cauli:1", "Pineapple Cake|pineapple:2,egg:2,sunflower:2", "Pumpkin Cake|pumpkin:2,egg:2,yam:3", "Parsnip Cake|parsnip:5,egg:2,winterrose:1"],
  ["School", 106, 6, "doll", "Potato Doll|potato:5,carrot:4,fibre:12", "Corn Doll|corn:5,chilli:4,fibre:12", "Aubergine Doll|aubergine:5,beetroot:4,fibre:12", "Sprout Doll|sprouts:5,leek:4,fibre:12"],
  ["Post Office", 124, 13, "parcel", "Garden Parcel|cauli:2,radish:6,tulip:4", "Sunny Parcel|melon:2,tomato:6,poppy:4", "Leafy Parcel|pumpkin:2,cranberry:6,aster:4", "Snowy Parcel|frostcab:4,parsnip:4,snowbell:4"],
  ["Fountain", 102, 32, "bowl", "Tadpole Soup|tadpole:2,peas:6", "Sunny Fish Soup|sunfish:2,tomato:6", "Salmon Soup|salmon:2,yam:5", "Icicle Soup|icefish:2,leek:5"],
  ["Playground", 137, 31, "drum", "Radish Drum|radish:8,potato:4,copperbar:1", "Melon Drum|melon:3,chilli:6,copperbar:1", "Pumpkin Drum|pumpkin:3,beetroot:5,copperbar:1", "Cabbage Drum|frostcab:4,sprouts:6,copperbar:1"],
  ["Tower", 74, 7, "star", "Daffodil Star|daffodil:3,strawberry:6,copperbar:2", "Pineapple Star|pineapple:3,sunflower:4,copperbar:2", "Grape Star|grape:7,cranberry:5,copperbar:2", "Snow Star|snowbell:6,holly:3,copperbar:2"],
  ["Market", 96, 17, "pie", "Carrot Pie|carrot:7,cauli:3,milk:1", "Tomato Pie|tomato:8,corn:5,milk:1", "Sweet Potato Pie|yam:7,pumpkin:2,milk:1", "Leek Pie|leek:7,parsnip:5,milk:1"],
  ["Reed", 28, 65, "bottle", "Tadpole Tonic|tadpole:3,daffodil:2,goo:5", "Zebra Fizz|zebra:2,chilli:6,goo:5", "Leafy Fizz|leaffish:2,aubergine:6,goo:5", "Frosty Fizz|shrimp:3,winterrose:2,goo:5"],
  ["Heron", 25, 57, "boat", "Tulip Boat|tulip:8,tadpole:2,wood:25", "Sunflower Boat|sunflower:7,sunfish:3,wood:25", "Aster Boat|aster:7,salmon:3,wood:25", "Snowbell Boat|snowbell:7,slab:2,wood:25"],
  ["Otter", 50, 44, "chime", "Pea Chime|peas:9,strawberry:6,silver:3", "Seahorse Chime|seahorse:2,poppy:7,silver:3", "Leaf Chime|leaffish:3,chestnut:3,silver:3", "Snowflake Chime|snowfish:2,sprouts:7,silver:3"],
  ["Bramble", 74, 44, "jar", "Strawberry Jar|strawberry:10,radish:8,honey:2", "Chilli Jar|chilli:10,pineapple:2,honey:2", "Cranberry Jar|cranberry:10,grape:8,honey:2", "Holly Jar|holly:4,frostcab:4,honey:2"],
  ["Owl", 90, 50, "mask", "Cloud Mask|cauli:5,tulip:7,batwing:3", "Sunflower Mask|sunflower:9,melon:2,batwing:3", "Pumpkin Mask|pumpkin:4,chestnut:3,batwing:3", "Rose Mask|winterrose:5,snowbell:6,batwing:3"],
  ["Fern", 112, 58, "cushion", "Daffodil Cushion|daffodil:4,peas:8,fleece:1", "Poppy Cushion|poppy:10,corn:6,fleece:1", "Aster Cushion|aster:10,yam:6,fleece:1", "Frostglow Cushion|parsnip:9,winterrose:3,fleece:1"],
  ["Moon", 134, 66, "bell", "Potato Bell|potato:9,cauli:4,silverbar:2", "Pineapple Bell|pineapple:4,tomato:9,silverbar:2", "Beetroot Bell|beetroot:10,pumpkin:3,silverbar:2", "Leek Bell|leek:9,holly:4,silverbar:2"],
  ["Tide", 72, 84, "crown", "Shell Crown|shell:5,daffodil:4,silverbar:2", "Puffer Crown|puffer:2,sunflower:8,silverbar:2", "Salmon Crown|salmon:4,cranberry:9,silverbar:2", "Icicle Crown|icefish:3,snowbell:8,silverbar:2"],
  ["Dune", 0, 0, "vase", "Tulip Vase|tulip:12,carrot:9,sunstone:2", "Poppy Vase|poppy:12,melon:4,sunstone:2", "Grape Vase|grape:12,aster:8,sunstone:2", "Rose Vase|winterrose:6,leek:8,sunstone:2"],
  ["Oasis", 0, 0, "fan", "Cloud Fan|cauli:6,strawberry:12,wispdust:3", "Zebra Fan|zebra:3,pineapple:4,wispdust:3", "Pumpkin Fish Fan|pumpfish:2,aubergine:9,wispdust:3", "Squid Fan|squid:2,frostcab:7,wispdust:3"],
  ["Volcano", 0, 0, "torch", "Radish Torch|radish:14,tadpole:4,starbar:2", "Seahorse Torch|seahorse:3,chilli:12,starbar:2", "Harvest Torch|pumpkin:6,leaffish:4,starbar:2", "Frostglow Torch|slab:3,parsnip:12,starbar:2"],
].map(([name, x, y, shape, ...g], n) => ({ n, name, x, y, shape, gifts: g.map((s, i) => { const [gift, need] = s.split("|"); return { id: "gift" + n + "_" + i, name: gift, cost: Object.fromEntries(need.split(",").map(p => { const [k, v] = p.split(":"); return [k, +v]; })) }; }) }));
Object.assign(LANTERNS[22], { x: -24, y: 90 }); Object.assign(LANTERNS[23], { x: -4, y: 86 }); Object.assign(LANTERNS[24], { x: 110, y: 92 });
const LIGHT = ["#ff9ac8", "#ffd63a", "#ff9238", "#8fd8ff"], LIGHT2 = ["#7ac05a", "#e8482a", "#a8482a", "#e8f4ff"];
// Each lantern likes its own shape of gift. a: the season's colour, b: a second one
const GIFT_SHAPES = {
  wreath(q, B, a, b) { for (let i = 0; i < 12; i++) { const n = i / 12 * 6.283; B(9 + Math.round(Math.cos(n) * 6), 9 + Math.round(Math.sin(n) * 6), 2, 2, i % 3 ? "#4a9438" : a); } q(7, 14, 5, 2, b); q(6, 15, 2, 2, b); q(11, 15, 2, 2, b); },
  garland(q, B, a, b) { for (let i = 0; i < 16; i++) q(1 + i, 5 + Math.round(Math.sin(i / 15 * 3.14) * 6), 1, 1, "#7a5234"); [1, 5, 9, 13].forEach((x, i) => B(x + 2, 7 + Math.round(Math.sin((x + 1) / 15 * 3.14) * 6), 2, 2, i % 2 ? a : b)); },
  basket(q, B, a, b) { B(6, 7, 3, 3, a); B(12, 7, 3, 3, b); B(9, 5, 3, 3, a); q(2, 9, 14, 7, "#c08850"); q(2, 9, 14, 1, "#e8b878"); for (let i = 2; i < 16; i += 3) q(i, 11, 1, 5, "#8a5a30"); q(2, 13, 14, 1, "#8a5a30"); },
  kite(q, B, a, b) { for (let y = 0; y < 12; y++) { const n = y < 5 ? y + 1 : Math.round((12 - y) * 0.75); q(9 - n, 1 + y, n, 1, a); q(9, 1 + y, n, 1, b); } [13, 14, 15, 16].forEach((y, i) => q(9 + i % 2, y, 2, 1, i % 2 ? a : b)); },
  candle(q, B, a, b) { q(6, 7, 7, 9, a); q(6, 7, 2, 9, shade(a, 0.4)); q(6, 11, 7, 2, b); q(9, 5, 1, 2, "#3a2a2a"); q(8, 2, 3, 3, "#ffb02a"); q(9, 1, 1, 3, "#fff4b0"); q(4, 15, 11, 2, "#8c96b0"); },
  flag(q, B, a, b) { q(3, 1, 2, 16, "#8a5a30"); for (let x = 0; x < 11; x++) q(5 + x, 2 + Math.round(Math.sin(x / 2)), 1, 8, x % 4 < 2 ? a : b); },
  charm(q, B, a, b) { q(8, 1, 3, 3, "#c8b090"); B(9, 10, 6, 6, "#8683a3"); B(9, 10, 4, 4, a); q(7, 9, 5, 2, b); q(8, 7, 3, 6, b); },
  cake(q, B, a, b) { q(2, 8, 14, 8, "#e8b878"); q(2, 7, 14, 4, a); [3, 7, 11].forEach(x => q(x, 11, 2, 2, a)); q(2, 13, 14, 1, b); [5, 9, 13].forEach(x => { q(x, 3, 1, 4, "#fff"); q(x, 2, 1, 1, "#ffb02a"); }); },
  doll(q, B, a, b) { B(9, 5, 4, 4, "#f0d8a8"); q(6, 1, 7, 2, b); q(7, 5, 1, 2, "#2a1a20"); q(11, 5, 1, 2, "#2a1a20"); q(5, 9, 9, 7, a); q(3, 10, 2, 4, "#f0d8a8"); q(14, 10, 2, 4, "#f0d8a8"); q(5, 12, 9, 1, b); },
  parcel(q, B, a, b) { q(2, 5, 14, 11, a); q(2, 5, 14, 2, shade(a, 0.35)); q(8, 5, 3, 11, b); q(2, 10, 14, 2, b); q(5, 2, 4, 3, b); q(10, 2, 4, 3, b); },
  bowl(q, B, a, b) { q(2, 8, 14, 2, "#f0e8d8"); q(3, 7, 12, 2, a); q(5, 7, 2, 1, b); q(10, 7, 3, 1, b); q(3, 10, 12, 3, "#5a8ac8"); q(5, 13, 8, 2, "#3a6aa8"); [5, 9, 13].forEach((x, i) => q(x, 2 + i % 2, 1, 3, "#ffffff")); },
  drum(q, B, a, b) { q(2, 6, 14, 9, a); B(9, 6, 7, 2, "#fff4e0"); for (let i = 0; i < 7; i++) q(2 + i * 2, i % 2 ? 9 : 12, 2, 1, b); q(2, 14, 14, 2, b); q(3, 1, 1, 5, "#8a5a30"); q(13, 1, 1, 5, "#8a5a30"); },
  star(q, B, a, b) { for (let y = 0; y < 8; y++) q(9 - (y >> 1), 1 + y, 1 + (y >> 1) * 2, 1, a); q(1, 6, 17, 3, a); q(3, 9, 13, 2, a); q(4, 11, 11, 2, a); q(3, 13, 4, 3, a); q(12, 13, 4, 3, a); B(9, 9, 2, 2, b); },
  pie(q, B, a, b) { B(9, 9, 8, 5, "#e8b060"); B(9, 8, 6, 3, a); [5, 9, 13].forEach(x => q(x, 5, 1, 7, "#f4cc80")); q(3, 8, 13, 1, "#f4cc80"); q(3, 13, 13, 2, "#8c96b0"); q(8, 7, 2, 2, b); },
  bottle(q, B, a, b) { q(7, 1, 4, 3, "#a5683c"); q(7, 4, 4, 3, "#d8f0f8"); B(9, 11, 6, 5, a); q(4, 9, 2, 4, shade(a, 0.5)); q(10, 9, 2, 2, b); q(8, 12, 2, 2, b); },
  boat(q, B, a, b) { q(1, 11, 16, 2, "#a5683c"); q(3, 13, 12, 3, "#7a4a28"); q(9, 1, 1, 10, "#5a3a24"); for (let i = 0; i < 8; i++) { q(10, 2 + i, 1 + Math.min(5, i), 1, a); q(8 - Math.min(5, i), 2 + i, Math.min(5, i) + 1, 1, b); } },
  chime(q, B, a, b) { q(2, 3, 14, 2, "#8a5a30"); q(9, 0, 1, 3, "#c8b090"); [3, 6, 9, 12, 14].forEach((x, i) => { q(x, 5, 1, 2, "#c8b090"); q(x, 7, 2, 4 + (i * 3) % 6, i % 2 ? a : b); q(x, 7, 1, 4 + (i * 3) % 6, "#fff"); }); },
  jar(q, B, a, b) { q(4, 1, 11, 3, b); q(5, 4, 9, 1, "#d8f0f8"); q(3, 5, 13, 11, a); q(3, 5, 2, 11, shade(a, 0.45)); q(6, 8, 8, 5, "#fff4e0"); q(9, 9, 2, 3, a); },
  mask(q, B, a, b) { B(9, 9, 7, 7, a); B(6, 8, 2, 2, "#fff"); B(12, 8, 2, 2, "#fff"); q(6, 8, 1, 1, "#1d1220"); q(12, 8, 1, 1, "#1d1220"); q(8, 10, 3, 3, "#ffb02a"); q(2, 1, 3, 4, b); q(14, 1, 3, 4, b); q(6, 14, 7, 1, b); },
  cushion(q, B, a, b) { q(3, 4, 12, 11, a); q(2, 3, 3, 3, a); q(13, 3, 3, 3, a); q(2, 13, 3, 3, a); q(13, 13, 3, 3, a); q(4, 5, 10, 1, shade(a, 0.4)); B(9, 9, 2, 2, b); [[6, 6], [12, 6], [6, 12], [12, 12]].forEach(([x, y]) => q(x, y, 1, 1, b)); },
  bell(q, B, a, b) { q(8, 1, 3, 2, "#8a5a30"); for (let y = 0; y < 11; y++) { const n = 3 + Math.round((y / 10) ** 2 * 4); q(9 - n, 3 + y, n * 2 + 1, 1, a); q(9 - n, 3 + y, 2, 1, shade(a, 0.5)); } q(3, 11, 13, 1, b); q(8, 14, 3, 3, "#d89a18"); },
  crown(q, B, a, b) { q(2, 8, 14, 7, a); [2, 8, 14].forEach(x => { q(x, 3, 2, 5, a); q(x, 2, 2, 2, b); }); [5, 11].forEach(x => q(x, 6, 2, 2, a)); q(2, 13, 14, 2, shade(a, -0.3)); [4, 8, 12].forEach(x => q(x, 10, 2, 2, b)); },
  vase(q, B, a, b) { B(9, 3, 3, 2, a); B(5, 4, 2, 2, a); B(13, 4, 2, 2, a); q(8, 6, 2, 3, "#4a9438"); for (let y = 0; y < 8; y++) { const n = 3 + Math.round(Math.sin(y / 7 * 3.14) * 3); q(9 - n, 9 + y, n * 2, 1, "#d88a4a"); } q(4, 12, 10, 2, b); },
  fan(q, B, a, b) { for (let i = 0; i < 9; i++) { const n = -2.8 + i * 0.31; for (let r = 4; r < 11; r++) q(9 + Math.round(Math.cos(n) * r * 0.8), 14 + Math.round(Math.sin(n) * r), 2, 2, i % 2 ? a : b); } q(8, 12, 3, 4, "#8a5a30"); },
  torch(q, B, a, b) { q(7, 8, 4, 9, "#8a5a30"); q(7, 8, 1, 9, "#b88050"); q(5, 7, 8, 3, b); B(9, 5, 4, 4, a); q(8, 1, 2, 4, a); B(9, 5, 2, 2, "#fff4b0"); },
};
LANTERNS.forEach(L => L.gifts.forEach((g, i) => thing(g.id, g.name, 0, (q, B) => GIFT_SHAPES[L.shape](q, B, LIGHT[i], LIGHT2[i]), { keep: true, about: "A gift for the " + L.name + " Lantern" })));

// ================= How the light is doing =================
const litParts = n => S.hush === 1 ? (S.lamps[n] || [0, 0, 0, 0]) : [1, 1, 1, 1], isLit = n => litParts(n).every(Boolean), givenAll = () => LANTERNS.reduce((a, L) => a + (S.lamps[L.n] || []).filter(Boolean).length, 0), litAll = () => S.hush === 1 ? LANTERNS.filter(L => isLit(L.n)).length : 25;
const LEAVERS = [["tansy", 4], ["nani", 9], ["hazel", 16], ["moss", 25], ["marlo", 36], ["bea", 49], ["coral", 63], ["rowan", 79]], isAway = id => !!S && S.away.includes(id);
const PERKS = { 2: ["hive", "🐝", "Odette can now sell you <b>beehives</b>. Here's your first!", () => give("hive", 1, true)], 6: ["sprinkler", "💦", "You can now get <b>sprinklers</b>. Here are 4!", () => give("sprinkler", 4, true)], 12: ["fast", "👢", "Breezy boots! You <b>walk faster</b> now.", () => 0], 40: ["glow", "💛", "A warm glow: <b>25 more energy</b> every day.", () => { S.max += 25; S.energy += 25; }] }, perk = k => !!S.perks[k];
const DIARY = {
  1: ["A torn page", "Something was tucked inside the lantern. It's a page from <b>Great-Aunt Hattie's diary</b>!<br><br>“The lanterns burned low again last night. I heard <b>nothing at all</b>. No owls. No river. The old folk have a name for it. They call it the Hush.”"],
  5: ["Another page", "“It isn't weather. The fog <b>thinks</b>. When I sang, it backed away. When I stopped, it came closer. I have been singing for three days, and I only know four songs.”"],
  10: ["The third page", "“I followed it home. There is a door in the Great Tree that only opens when it wants to. Behind it is a place with no sound in it. <b>The Silent Hollow</b>. That's where it comes from.”"],
  16: ["The fourth page", "“The founders made 25 lanterns, and each one eats a whole year of kindness: the best of every season. The Hush can't bear them. It isn't afraid of fire. It's afraid of <b>people looking after each other</b>.”"],
  21: ["The last page", "“I couldn't beat it, so I sailed off to find someone who could. I looked all round the world. Then I remembered who used to share their last biscuit with the ducks.<br><br>I sent them my key.”"],
};
const WHISPERS = { 30: "“…Stop that…”", 55: "“…It was so nice and quiet here…”", 75: "“…Little farmer. I know your name now…”", 95: "“…One more, and I shall come out <b>myself</b>…”" };

// ================= The Lantern Book =================
const needRow = c => Object.entries(c).map(([k, n]) => "<span class='" + (count(k) >= n ? "got" : "short") + "'>" + ITEMS[k].icon + " " + ITEMS[k].name + " " + Math.min(n, count(k)) + "/" + n + "</span>").join(" ");
const whereIs = L => ZONES[zoneAt(L.x, L.y)].name.replace("@", S.farm);
function bookRows() {
  if (!S.hush) return "<p>25 lanterns light the valley. They've never gone out… so far.</p>"; if (S.hush > 1) return "<p>🏮 All 25 lanterns are shining!</p>" + (S.hush === 2 ? "<p><b>The Hush is waiting for you behind the dark door in the Great Tree.</b></p>" : "<p>The Hush is gone. You did that.</p>");
  return "<p>🏮 <b>" + litAll() + " of 25</b> lanterns lit · <b>" + givenAll() + " of 100</b> gifts given</p><div class='rows'>" + LANTERNS.map(L => row("🏮", "The " + L.name + " Lantern", whereIs(L) + " · " + litParts(L.n).map((g, i) => g ? SEASON_ICON[i] : "▫").join(" "), isLit(L.n) ? "✨ Lit" : btn("Look", () => openLantern(L.n), "alt"))).join("") + "</div>";
}
function openLantern(n, here) {
  const L = LANTERNS[n], P = litParts(n), again = () => openLantern(n, here); S.track = n;
  panel("<h2>🏮 The " + L.name + " Lantern</h2><p>" + (S.hush !== 1 ? "It glows with a warm, steady light." : (here ? "It's cold and black. " : "You'll find it at " + whereIs(L) + ". ") + "It needs one gift from each season.") + "</p>" + (S.hush !== 1 ? "" : "<div class='rows'>" + L.gifts.map((g, i) => row(ITEMS[g.id].icon, g.name + " <em>" + SEASONS[i] + "</em>",  (P[i] ? "" : count(g.id) ? "It's in your bag." : needRow(g.cost)), P[i] ? "✨ Given" : count(g.id) ? (here ? btn("Give it", () => giveLantern(n, i)) : "🎒 Made") : btn("Make", () => { if (count(g.id) || !canPay(g.cost)) return; pay(g.cost); give(g.id, 1, true); playJingle(); again(); }, "", !canPay(g.cost)))).join("") + "</div>") + (here ? "" : btn("Back", () => openJournal("Lanterns"), "alt")) + closeBtn());
}
function giveLantern(n, i) {
  const L = LANTERNS[n], g = L.gifts[i], P = S.lamps[n] = S.lamps[n] || [0, 0, 0, 0]; if (P[i] || !take(g.id)) return; P[i] = 1; const all = givenAll(), done = P.every(Boolean), pages = [], lit = litAll(); coins(100 + all * 4); playJingle();
  pages.push([ITEMS[g.id].icon, done ? "The " + L.name + " Lantern is alight!" : SEASONS[i] + " glows inside", (done ? "All four seasons shine at once. WHOOMPH! Golden light rolls out, and the fog runs away from it." : "You put the " + g.name + " inside. One side of the lantern begins to glow. " + (4 - P.filter(Boolean).length) + " to go.") + "<br><br>🪙 " + (100 + all * 4)]);
  if (done) { const what = ["starbar", "tmap", "crystal", "bigtonic", "honey"][lit % 5]; give(what, 2, true); coins(1000); pages.push(["🎁", "A present from the light", "Under the lantern you find <b>🪙 1,000</b> and <b>2 " + ITEMS[what].icon + " " + ITEMS[what].name + "</b>." + (lit < 25 ? "<br><br>" + lit + " of 25 lanterns are lit." : "")]); if (DIARY[lit]) pages.push(["📖", ...DIARY[lit]]); }
  const K = PERKS[all]; if (K && !S.perks[K[0]]) { S.perks[K[0]] = 1; K[3](); pages.push([K[1], "The valley says thank you", K[2]]); }
  const back = LEAVERS.find(p => p[1] === all); if (back && isAway(back[0])) { S.away = S.away.filter(a => a !== back[0]); placeFolk(); const N = PEOPLE[back[0]].name; pages.push(["🧳", N + " has come home!", "The fog is thinner now. " + N + " walks back over the bridge with a suitcase and an enormous smile. “I saw a light! I knew it was you.”"]); }
  if (WHISPERS[all]) pages.push(["🌫️", "A whisper in the fog", "<i>" + WHISPERS[all] + "</i>"]); store(); hud();
  story(pages, () => { if (lit === 25) lastLantern(); else openLantern(n, true); });
}

// ================= The Hush itself =================
// A tall, torn cloak of fog with two empty eyes and a crown of dead candles
const hushArt = (f, thin) => psprite("hush" + f + (thin ? 1 : 0), 78, 92, c => {
  const q = (...r) => dotpx(c, ...r); for (let y = 0; y < 70; y++) { const v = y / 70, w = Math.round(9 + v * 19 + Math.sin(y / 5 + f * 1.6) * 2), m = 39 + Math.round(Math.sin(y / 14 + f) * 2); for (let i = -w; i <= w; i++) { if (y > 48 && noise((m + i) / 4 + f * 3, y / 9) < (y - 48) / 26) continue; if (thin && (i + y) % 3 === 0) continue; const fold = Math.sin(i / 3 + v * 3) * 0.16; q(m + i, 20 + y, 1, 1, shade("#6c6a80", fold - Math.abs(i) / w * 0.35 + (y < 6 ? 0.2 : 0) - v * 0.2)); } }
  for (let y = -13; y <= 13; y++) for (let i = -11; i <= 11; i++) { const d = Math.hypot(i / 11, y / 13); if (d < 1) q(39 + i, 22 + y, 1, 1, d > 0.78 ? shade("#8a88a0", -i * 0.02) : shade("#1a1626", 0.1 * d)); }
  [[33, 20], [43, 20]].forEach(([x, y]) => { q(x - 1, y - 1, 5, 6, "#5a7a90"); q(x, y, 3, 4, "#d8f8ff"); q(x + 1, y + 1, 1, 2, "#ffffff"); q(x, y + 6, 1, 3 + f * 2, "#8ab8c8"); }); q(35, 29, 9, 1, "#4a4860"); q(36, 30, 7, 2, "#0a0812");
  [26, 32, 38, 44, 50].forEach((x, i) => { const h = [6, 9, 12, 9, 6][i], y = 10 - (i === 2 ? 2 : 0); q(x, y - h + 3, 3, h, "#c8c4d0"); q(x, y - h + 3, 1, h, "#f0ecf4"); q(x + 1, y - h + 1, 1, 2, "#2a2436"); }); q(25, 12, 29, 3, "#3a3448");
  [[-1, 12], [1, 62]].forEach(([s, x]) => { for (let i = 0; i < 14; i++) q(x + s * Math.round(Math.sin(i / 5) * 3), 40 + i + (f ? 1 : -1) * s, 4, 1, shade("#8a88a0", -i * 0.02)); [0, 2, 4].forEach(k => q(x + k - 1, 53 + (f ? 1 : -1) * s, 1, 6, "#b8b4c8")); });
}, "#16121f");
const lampPost = (p, on) => psprite("lpost" + p.join("") + (on ? 1 : 0), 26, 52, c => {
  const q = (...r) => dotpx(c, ...r); q(11, 26, 4, 22, "#5a4a5e"); q(11, 26, 1, 22, "#8a7a90"); q(7, 46, 12, 4, "#4a3c50"); q(7, 46, 12, 1, "#8a7a90"); q(5, 48, 16, 3, "#3c3044"); [8, 15].forEach(x => q(x, 27, 3, 2, "#5a4a5e")); q(11, 0, 4, 3, "#ffc93a"); q(8, 3, 10, 2, "#5a4a5e"); q(5, 5, 16, 3, "#6e5c74"); q(5, 5, 16, 1, "#a090a8"); q(4, 8, 18, 17, "#4a3c50"); q(3, 25, 20, 2, "#6e5c74");
  p.forEach((g, i) => { const x = 5 + i % 2 * 9, y = 9 + (i >> 1) * 8, k = g ? LIGHT[i] : "#1d1826"; q(x, y, 7, 7, k); if (g) { q(x + 1, y + 1, 5, 5, shade(k, 0.35)); q(x + 2, y + 2, 3, 3, "#fffbe0"); } else q(x + 1, y + 1, 1, 3, "#3a3448"); });
}, "#241a2c");
const puffs = [0, 1, 2].map(n => { const c = document.createElement("canvas"); c.width = 84; c.height = 44; const x = c.getContext("2d"), im = x.createImageData(84, 44); for (let j = 0; j < 44; j++) for (let i = 0; i < 84; i++) { const d = Math.hypot((i - 42) / 42, (j - 22) / 22), v = (1 - d) * 2.3 * (0.45 + noise(i / 11 + n * 31, j / 8) * 0.9), a = Math.max(0, Math.min(1, v)), o = (j * 84 + i) * 4, l = 186 + noise(i / 6, j / 5 + n * 9) * 44; im.data[o] = l; im.data[o + 1] = l; im.data[o + 2] = l + 12; im.data[o + 3] = Math.floor(a * 5 + hash(i, j) * 0.8) / 5 * 235; } x.putImageData(im, 0, 0); return c; });
const drawPuff = (x, n, a, b, al) => { x.globalAlpha = al; x.drawImage(puffs[n % 3], snap(a - 126), snap(b - 66), 252, 132); x.globalAlpha = 1; };
const inHush = () => !!S && S.hush === 1 && place === "valley" && LANTERNS.some(L => !isLit(L.n) && Math.hypot(L.x + 0.5 - me.x, L.y + 0.5 - me.y) < 6);
function drawLanterns(x, add) {
  if (place !== "valley") return; const Z = ZONES[zone], see = L => { const a = L.x * T - cam.x, b = L.y * T - cam.y; return a > -450 && b > -400 && a < vw + 450 && b < vh + 400; };
  for (const L of LANTERNS) if (see(L)) { const p = litParts(L.n), on = p.every(Boolean), a = lampPost(p, on); add((L.y + 1) * T - 6, () => { if (on) for (let i = 3; i > 0; i--) { x.globalAlpha = 0.09; ball2(x, (L.x + 0.5) * T, L.y * T - 48, i * 22, "#ffd870"); x.globalAlpha = 1; } put(x, a, (L.x + 0.5) * T - a.w / 2, (L.y + 1) * T - a.h + 3); if (S.hush === 1 && L.gifts.some((g, i) => !p[i] && count(g.id))) symbol(x, "❗", (L.x + 0.5) * T, L.y * T - 126 + Math.sin(t * 4) * 3); });
    if (!on) add(2e5, () => { for (let i = 0; i < 16; i++) { const n = i * 2.4 + L.n, r = 50 + hash(i, L.n) * 270, thin = 1 - p.filter(Boolean).length * 0.17; drawPuff(x, i, (L.x + 0.5) * T + Math.cos(n) * r + Math.sin(t * 0.35 + i * 2) * 34, L.y * T + Math.sin(n) * r * 0.65 + Math.cos(t * 0.28 + i) * 14, 0.76 * thin); } x.globalAlpha = 0.72; put(x, a, (L.x + 0.5) * T - a.w / 2, (L.y + 1) * T - a.h + 3); x.globalAlpha = 1; }); }
}
// Thin fog over everything, thinner with every lantern you light
function drawHaze(x) { if (!S || S.hush !== 1 || place !== "valley") return; const v = 1 - givenAll() / 100; if (v <= 0) return; x.fillStyle = "rgba(142,142,166," + (0.06 + v * 0.16).toFixed(3) + ")"; x.fillRect(0, 0, vw, vh); for (let i = 0; i < 14; i++) { const a = ((i * 317 + t * (9 + i % 4 * 5)) % (vw + 300)) - 150, side = i % 3 ? (i % 2 ? 30 : vh - 40) : vh * 0.5; drawPuff(x, i, a, side + Math.sin(t * 0.3 + i) * 22, (side === vh * 0.5 ? 0.3 : 0.7) * v); } }
function hushNight() {
  if (!S.hush) S.hushComing = true;
  if (S.dried) S.news.unshift("🥀 " + (S.dried === 1 ? "One of your plants" : S.dried + " of your plants") + " dried up and died. Plants can only go <b>two days</b> without water."); else if (S.thirsty) S.news.unshift("💧 " + S.thirsty + (S.thirsty === 1 ? " plant is" : " plants are") + " very thirsty! Water " + (S.thirsty === 1 ? "it" : "them") + " today, or you'll lose " + (S.thirsty === 1 ? "it." : "them."));
  if (S.hush !== 1 || Math.random() > 0.3 * (1 - givenAll() / 100)) return; const cold = Object.values(S.soil).filter(s => s.crop && s.crop.age > 0 && !ripe(s.crop)).sort(() => Math.random() - 0.5).slice(0, 8); if (!cold.length) return; cold.forEach(s => s.crop.age--); S.news.push("🌫️ <b>The Hush crept over your farm last night.</b> " + (cold.length === 1 ? "One plant" : cold.length + " plants") + " stopped growing for a day. More light would keep it away.");
}

// ================= Short films =================
let hfilm = null;
function hushFilm(beats, after) { let i = 0; const next = () => { const b = beats[i], end = i === beats.length - 1; hfilm = { ...b, at0: t }; panel('<div class="filmshow"><canvas id="hstage" width="220" height="96"></canvas><p>' + b.text + "</p>" + btn(b.btn || (end ? "The end" : "Next ▶"), () => { if (!end) { i++; next(); } else { hfilm = null; closePanel(); after && after(); } }) + "</div>", () => { if (hfilm && !panelOpen) { hfilm = null; after && after(); } }); }; next(); }
function drawHushFilm() {
  const c = hfilm && el("hstage"); if (!c) return; const F = hfilm, s = t - F.at0, x = c.getContext("2d"); F.back = F.back || (() => { const b = document.createElement("canvas"); b.width = 220; b.height = 96; const y = b.getContext("2d"); y.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0); y.imageSmoothingEnabled = false; if (F.at === "hollow") { y.fillStyle = "#1d1a28"; y.fillRect(0, 0, 660, 288); for (let i = 0; i < 220; i++) { const h = 20 + Math.round(noise(i / 14, 4) * 30); dotpx(y, i, 0, 1, h, "#0e0c16"); dotpx(y, i, 74 + Math.round(noise(i / 9, 8) * 5), 1, 26, "#3a364a"); } } else drawStage(y, F.at); return b; })();
  x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(F.back, 0, 0); x.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0);
  const out = F.lamps === "out" ? Math.floor(s * 2.2) : F.lamps === "on" ? 0 : F.lamps === "dark" ? 9 : -1; if (F.lamps) [24, 62, 100, 138, 176].forEach((a, i) => { const on = i >= out, L = lampPost(on ? [1, 1, 1, 1] : [0, 0, 0, 0], on); if (on) for (let k = 3; k > 0; k--) { x.globalAlpha = 0.1; ball2(x, (a + 9) * PX, 50 * PX, k * 16, "#ffd870"); x.globalAlpha = 1; } put(x, L, a * PX, 36 * PX); });
  (F.folk || []).forEach((f, i) => { const go = F.leave ? s * 22 : 0, a = f[1] + go, d = F.party ? 0 : F.leave ? 2 : f[2] || 0; person(x, a * PX, (90 - (F.party ? Math.abs(Math.sin(t * 5 + i)) * 4 : 0)) * PX, d, F.leave ? t : 0, f[0] === "you" ? { legs: "#4a5a8a", ...S.look } : f[0] === "hattie" ? { skin: "#f0c8a0", hair: "#e8e8f0", style: "bun", top: "#8a4ac0", legs: "#3a5a8a", glasses: true } : PEOPLE[f[0]].look, 0); });
  if (F.hush) { const up = Math.min(1, s / 1.4), a = hushArt(Math.floor(t * 2) % 2, F.hush === "gone"); x.globalAlpha = F.hush === "gone" ? Math.max(0, 1 - s / 2.5) : up; put(x, a, (F.hx ?? 110) * PX - a.w / 2, (94 - 88 * (0.75 + up * 0.25) + Math.sin(t * 1.5) * 2) * PX); if (F.blade) drawBlade(x, ((F.hx ?? 110) + 25) * PX, (51 + Math.sin(t * 1.5) * 2) * PX, 0.3, 0.85 * up); x.globalAlpha = 1; }
  if (F.fog) for (let i = 0; i < 12; i++) drawPuff(x, i, ((i * 67 + t * 26) % 900) - 120, 60 + (i * 53) % 220, Math.min(0.55, s * 0.25) * F.fog);
}
const darkFilm = after => hushFilm([
  { at: "night", lamps: "on", text: "It's the middle of the night. All over the valley, 25 old lanterns are glowing, just as they have for a hundred years." },
  { at: "night", lamps: "out", text: "Then, one by one… <b>they go black.</b>" },
  { at: "night", lamps: "dark", fog: 1, text: "Something grey pours over the hills. It eats the light. It eats the <i>sounds</i>. The owls stop. The river stops." },
  { at: "square", lamps: "dark", fog: 0.9, leave: true, folk: LEAVERS.slice(0, 5).map((p, i) => [p[0], 20 + i * 20]), text: "By morning, there are suitcases everywhere. “We can't stay in this,” says Nani Rue. “I can't even hear my kettle.” " + LEAVERS.filter(p => S.away.includes(p[0])).length + " of your neighbours leave the valley." },
  { at: "square", lamps: "dark", fog: 0.6, folk: [["quill", 130, 1], ["you", 90, 2]], text: "“It's called <b>the Hush</b>,” says Professor Quill. “I hoped it was only a story. The lanterns kept it away! But they don't burn oil. They burn <b>the best of every season</b>.”" },
  { at: "square", lamps: "dark", fog: 0.6, folk: [["quill", 130, 1], ["you", 90, 2]], text: "“25 lanterns. Each one needs <b>four gifts</b>: one from " + SEASONS[0] + ", one from " + SEASONS[1] + ", one from " + SEASONS[2] + " and one from " + SEASONS[3] + ". And they're all fussy. No two want the same thing. Take this book!”", btn: "I'll do it" },
], after);
function startHush() {
  S.hush = 1; S.hushComing = false; S.away = LEAVERS.map(p => p[0]).filter(id => id !== S.mate); placeFolk(); store(); darkFilm(() => { hud(); panel("<h2>📖 You got the Lantern Book!</h2><p>Press <b>J</b> to open your journal, and look under <b>Lanterns</b>. It shows what every lantern needs, and lets you make the gifts.</p><p>Then find the lantern, stand next to it and press <b>E</b>.</p><p>🌫️ Working in the fog makes you tired faster, so take a snack.</p>" + closeBtn("Let's bring back the light")); });
}
function lastLantern() {
  S.hush = 2; S.away = []; placeFolk(); store(); hushFilm([
    { at: "night", lamps: "on", folk: [["you", 110]], text: "The very last lantern flares up. <b>All 25 are shining!</b> For the first time in ages, you can hear crickets." },
    { at: "night", lamps: "out", folk: [["you", 110]], text: "And then the ground goes cold." },
    { at: "night", hush: true, fog: 0.5, folk: [["you", 40, 2]], hx: 140, text: "The fog twists itself into something tall. Something with <b>eyes</b>." },
    { at: "night", hush: true, folk: [["you", 40, 2]], hx: 140, text: "“<b>You.</b> Twenty-five little lights. A hundred little presents. Do you know how <i>loud</i> you are?”" },
    { at: "night", hush: true, blade: true, folk: [["you", 40, 2]], hx: 140, text: "It lifts one long hand, and draws a sword you can see straight through: <b>the Ghost Blade</b>. “One touch takes <b>half of everything you've got</b>.”" },
    { at: "night", hush: true, blade: true, folk: [["you", 40, 2]], hx: 140, text: "“I have eaten every song in this valley. I will not be beaten by a farmer with a <i>turnip</i>. <b>Come and fight me, in the place where I come from.</b>”" },
    { at: "night", lamps: "on", folk: [["you", 110]], text: "It's gone. The lanterns shiver, but they don't go out. In the village, a <b>dark door</b> has opened in the trunk of the Great Tree.", btn: "I'm not scared" },
  ], () => { S.news.push("🚪 A dark door has opened in the Great Tree."); hud(); });
}

// ================= The Silent Hollow =================
THEMES.hollow = { name: "Where sound goes to sleep", g: "#6a6878", w: "#3a3648", glow: "#c8e8ff", foes: ["hushling", "hushling", "wisp", "shade"] }; ROCK_COLS.hollow = ["#24202e", "#3c384a", "#5a5668", "#7e7a8c", "#b0acbc"];
CAVES.hollow = { name: "The Silent Hollow", out: [84.5, 24], ores: ["crystal", "star", "wispdust", "sapphire", "star"], hint: "It's so quiet that your ears ring." };
FOES.hushling = { name: "Hushling", look: "wisp", k: "#a8a4b8", hp: 9, dmg: 7, sp: 2.1, go: "ghost", drop: [["wispdust", 0.4]] }; FOES.shade = { name: "Silent Shade", look: "bones", k: "#8a8698", hp: 13, dmg: 8, sp: 2.6, go: "walk", drop: [["oldbone", 0.4], ["tonic", 0.12]] };
["hushling", "shade"].forEach(id => { const c = chr(nextIcon++); FOES[id].icon = c; ICONS[c] = g => fit(foeArt(id, 0, 1), g); });
const HUSH_FLOOR = 5, HUSH_HP = 2400;
Object.defineProperty(BOSSES, "hollow", { value: ["The Hush", HUSH_FLOOR, HUSH_HP, "#6c6a80", "#d8f8ff"], enumerable: false });   // kept out of the journal, so it stays a surprise
function openDoor() {
  const deep = Math.min(HUSH_FLOOR, S.deep.hollow || 1), go = f => () => { closePanel(); enterCave(f, "hollow"); };
  if (S.hush === 3) return panel("<h2>🌳 The Great Tree</h2><p>The dark door has gone. There's only warm bark, and if you put your ear to it, humming.</p>" + closeBtn());
  if (S.hush < 2) return panel("<h2>🌳 The Great Tree</h2><p>" + (S.hush ? "It used to glow all night long. Now the lanterns in its branches are dark. <b>" + litAll() + " of 25</b> are lit.<br><br>There's a faint line in the bark, like the edge of a door." : "The oldest tree in the valley. Little lanterns shine in its branches.") + "</p>" + (S.hush ? btn("🏮 Look in the Lantern Book", () => openJournal("Lanterns")) : "") + closeBtn());
  panel("<h2>🚪 The dark door</h2><p>No sound comes out. Not even an echo. Somewhere below, the Hush is waiting.</p><p><small>Bring your best sword, and plenty of food and Healing Tonics. Floor " + HUSH_FLOOR + " is where it lives. Watch out for the Ghost Blade: one hit takes half your health and half your energy!</small></p>" + btn("Step inside", go(1)) + (deep > 1 ? btn("Go back to floor " + deep, go(deep)) : "") + closeBtn("Not yet"));
}
function hushRoom() {
  const mid = [cave.w / 2, cave.h / 2]; Object.keys(cave.objs).forEach(k => { if (cave.objs[k].k !== "exit") delete cave.objs[k]; }); cave.foes = []; [[-6, -2], [6, -2], [-6, 3], [6, 3]].forEach(([a, b], i) => cave.objs[key(Math.floor(mid[0]) + a, Math.floor(mid[1]) + b)] = { k: "hlamp", i, lit: 0 });
  cave.foes.push({ boss: "hollow", id: "boss", x: mid[0], y: mid[1] + 1.5, hp: HUSH_HP, max: HUSH_HP, dmg: 15, walk: 0, mode: "float", wait: 3, face: 1, shield: true, round: 1, thirds: 2 }); cave.shots = [];
  toast("🌫️ <b>“You came. How loud your heart is.”</b> Light the four lanterns with <b>E</b> to break its fog!");
}
CAVE_SOLID.push("hlamp");
function lampAction(f) { const o = cave.objs[key(f.x, f.y)]; if (!o || o.k !== "hlamp" || o.lit) return null; return ["Light the lantern", () => { o.lit = 1; playTone(0, 0.4, 520 + o.i * 120, 700 + o.i * 120, 0.14); const g = cave.foes.find(g => g.boss); if (g && Object.values(cave.objs).filter(o => o.k === "hlamp").every(o => o.lit)) { g.shield = false; g.open = 11; playJingle(); toast("✨ <b>Its fog is gone! Hit it now!</b>"); } }]; }
function hushTick(g, dt, dx, dy, d) {
  g.wait -= dt; g.walk += dt; if (d < 1) hurtMe(g.dmg, dx / d, dy / d); const hard2 = 1 + (g.round - 1) * 0.12;
  if (g.shield === false && (g.open -= dt) <= 0) { g.shield = true; g.round = Math.min(6, g.round + 1); Object.values(cave.objs).forEach(o => { if (o.k === "hlamp") o.lit = 0; }); playNoise(0, 0.9, 700, 80, 0.3); toast("🌫️ <b>“HUSH.”</b> The lanterns blow out!"); for (let i = 0; i < 2 && cave.foes.length < 6; i++) addFoe("hushling", 3); }
  if (g.mode === "float") { const s = (g.shield ? 1.5 : 0.8) * hard2; if (d > 0.7) { g.x += dx / d * s * dt; g.y += dy / d * s * dt; } if (g.wait <= 0) { if (d < 3.6) { g.mode = "raise"; g.wait = 0.85; g.aim = Math.atan2(dy, dx); playTone(0, 0.8, 300, 900, 0.1); tip("blade", "It's lifting the <b>Ghost Blade</b>! Run out of the pale blue shape!"); } else { g.mode = "breathe"; g.wait = 0.7; playTone(0, 0.6, 220, 90, 0.12); } } }
  else if (g.mode === "raise") { if (g.wait <= 0) { g.mode = "slash"; g.wait = 0.3; playNoise(0, 0.25, 3000, 500, 0.3); const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - g.aim), Math.cos(Math.atan2(dy, dx) - g.aim))); if (d < BLADE_REACH && (off < 1.1 || d < 0.6)) bladeHit(dx / d, dy / d); } }
  else if (g.mode === "slash") { if (g.wait <= 0) { g.mode = "float"; g.wait = rnd(1.6, 2.6) / hard2; } }
  else if (g.wait <= 0) { g.mode = "float"; g.wait = rnd(2.2, 3.4) / hard2; g.turn = (g.turn || 0) + 1; const ring = g.turn % 3 === 0, n = ring ? 10 : 3, a0 = Math.atan2(dy, dx); for (let i = 0; i < n; i++) { const a = ring ? i / n * 6.283 : a0 + (i - 1) * 0.3; cave.shots.push({ x: g.x, y: g.y - 0.4, vx: Math.cos(a) * 4.2, vy: Math.sin(a) * 4.2, life: 3 }); } }
}
// The Ghost Blade: one hit takes half the health and half the energy you have left
const BLADE_REACH = 2.9;
function bladeHit(dx, dy) {
  if (me.safe > 0) return; const hp = hpNow(), lost = hp - Math.floor(hp / 2); S.hp = Math.floor(hp / 2); S.energy = Math.floor(S.energy / 2); me.safe = 1.3; playBonk(); playNoise(0, 0.5, 1800, 200, 0.3); floatNum(me.x, me.y - 1.4, "-" + lost, "#8fe8ff"); cave.flash = { x: me.x, y: me.y - 0.5, r: 1.2, life: 0.25 }; for (let i = 0; i < 9; i++) moveThing(me, dx * 0.12, dy * 0.12);
  toast("👻 <b>The Ghost Blade!</b> It took half your health and half your energy."); hud();
}
const ghostBlade = () => psprite("ghostblade", 18, 66, c => {
  const q = (...r) => dotpx(c, ...r); for (let y = 0; y < 46; y++) { const n = y < 7 ? 1 + (y >> 1) : 4, w = Math.round(Math.sin(y / 6) * 0.8); q(9 - n + w, y + 1, n * 2, 1, y % 9 === 4 ? "#a8f4ff" : "#c8f8ff"); q(9 - n + w, y + 1, 1, 1, "#ffffff"); q(9 + w, y + 1, 1, 1, "#6ac8e8"); q(8 + n + w, y + 1, 1, 1, "#7ad0ec"); }
  q(2, 47, 14, 3, "#4a4860"); q(2, 47, 14, 1, "#a8a4c0"); q(1, 46, 2, 5, "#8a88a0"); q(15, 46, 2, 5, "#8a88a0"); q(7, 50, 4, 11, "#2a2436"); [52, 55, 58].forEach(y => q(7, y, 4, 1, "#6a6880")); q(6, 61, 6, 4, "#8fe8ff"); q(7, 62, 2, 2, "#ffffff");
}, "#3a7a98");
// px, py: the hand. turn: 0 points straight up
function drawBlade(x, px, py, turn, al = 0.82) { const a = ghostBlade(); x.save(); x.translate(snap(px), snap(py)); x.rotate(turn); x.globalAlpha = al; x.drawImage(a, -a.w / 2, -a.h + 27, a.w, a.h); x.restore(); x.globalAlpha = 1; }
function shotTick(dt) { if (!cave || !cave.shots) return; cave.shots = cave.shots.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; const d = Math.hypot(me.x - s.x, me.y - 0.4 - s.y); if (d < 0.5 && me.safe <= 0) { hurtMe(cave.kind === "bramble" ? 26 : 13, s.vx / 4, s.vy / 4); return false; } return s.life > 0 && s.x > 0 && s.y > 0 && s.x < cave.w && s.y < cave.h; }); }
function drawHush(x, g) {
  const a = hushArt(Math.floor(t * 2.5) % 2, !g.shield), px = g.x * T, py = g.y * T + Math.sin(t * 2) * 6; x.fillStyle = "rgba(10,8,20,.4)"; x.fillRect(snap(px - 60), snap(g.y * T - 3), 120, 9); if (g.hurt > 0) x.globalAlpha = 0.6; put(x, a, px - a.w / 2 + (g.hurt > 0 ? Math.sin(t * 60) * 5 : 0), py - a.h + 12); x.globalAlpha = 1;
  if (g.mode === "raise" || g.mode === "slash") { const cy = g.y * T, R = BLADE_REACH * T, on = g.mode === "slash"; x.fillStyle = on ? "rgba(200,250,255,.6)" : "rgba(120,220,255," + (0.26 + Math.sin(t * 22) * 0.1) + ")"; for (let r = 24; r < R; r += 9) for (let k = -1.1; k <= 1.1; k += 9 / r) x.fillRect(snap(px + Math.cos(g.aim + k) * r), snap(cy + Math.sin(g.aim + k) * r), 9, 9); }
  const swing2 = g.mode === "raise" ? g.aim + Math.PI / 2 - 1.5 - (1 - g.wait / 0.85) * 0.5 : g.mode === "slash" ? g.aim + Math.PI / 2 - 1.1 + (1 - g.wait / 0.3) * 2.4 : 0.25 + Math.sin(t * 2) * 0.06; drawBlade(x, px + 75, py - 111, swing2, g.shield ? 0.6 : 0.9);
  if (g.mode === "breathe") for (let i = 3; i > 0; i--) { x.globalAlpha = 0.16; ball2(x, px, py - 210, i * 18 * (1 - g.wait), "#d8f8ff"); x.globalAlpha = 1; } if (g.shield) for (let i = 0; i < 6; i++) drawPuff(x, i, px + Math.cos(t * 0.9 + i * 1.05) * 96, py - 96 + Math.sin(t * 0.9 + i * 1.05) * 70, 0.5);
  x.fillStyle = "#16121f"; x.fillRect(snap(px - 99), snap(py - a.h - 12), 198, 15); x.fillStyle = g.shield ? "#8a88a0" : "#d8f8ff"; x.fillRect(snap(px - 96), snap(py - a.h - 9), snap(192 * Math.max(0, g.hp / g.max)), 9);
}
function drawShots(x, add) { if (cave && cave.shots) cave.shots.forEach(s => add(s.y * T + 60, () => { ball2(x, s.x * T, s.y * T, 13, cave.kind === "bramble" ? "#3a1a34" : "#4a465c"); ball2(x, s.x * T, s.y * T, 8, cave.kind === "bramble" ? "#ff7ac0" : "#d8f8ff"); })); }
function hushDone() {
  S.hush = 3; S.foes++; S.stats.hush = 1; cave.foes = []; cave.shots = []; coins(20000); store(); leaveCave(); const first = !S.finale; S.finale = true; store();
  hushFilm([
    { at: "hollow", hush: "gone", folk: [["you", 50, 2]], hx: 140, text: "The Hush comes apart like wet paper. “But… it was so <i>quiet</i>…” And then all the sounds it ever ate come rushing out: owls, rivers, kettles, a hundred years of songs." },
    { at: "square", lamps: "on", party: true, folk: [["odette", 25], ["boaz", 48], ["tansy", 70], ["you", 105], ["nani", 140], ["juniper", 165], ["marlo", 190]], text: "You climb out of the Great Tree, and <b>everybody</b> is there. Marlo plays all forty songs. Even the ones about soup." },
    { at: "beach", folk: [["hattie", 130, 1], ["you", 90, 2]], text: "A little boat bumps against the pier, and out climbs <b>Great-Aunt Hattie</b>, in an octopus-shaped hat. She listens to the noise for a long, long time." },
    { at: "beach", folk: [["hattie", 130, 1], ["you", 90, 2]], text: "“I ran away from it,” she says. “You <b>looked after people</b> until it had nowhere left to stand. The farm is yours, " + safe(S.name) + ". For good.”" },
    { at: "night", lamps: "on", party: true, folk: [["hattie", 90], ["you", 118]], text: "That night 25 lanterns burn over Honeybrook, and nobody, anywhere in the valley, is quiet at all." },
  ], () => panel("<h1>🏮🌟🏮</h1><h2>You saved Honeybrook!</h2><p>You win 🪙 20,000" + (first ? ", a gold crown to wear" : "") + ", and the thanks of the whole valley.</p><p>Your farm goes on for as long as you like. There's always more to grow!</p>" + closeBtn("Keep farming")));
}

// ================= Joining it all up =================
const storyGoal = () => {
  if (!S.hush) return "<b>🌱 A new start</b><br>Plant some seeds, meet your neighbours, then go to bed."; if (S.hush === 2) return "<b>🚪 The Hush is waiting</b><br>Go through the dark door in the Great Tree."; if (S.hush === 3) return "<b>🏮 The valley is shining!</b><br>You beat the Hush.";
  if (litAll() === 25) return "<b>🏮 All 25 lanterns!</b><br>Something is coming…";
  const can = i => i === S.season; let L = LANTERNS[S.track ?? 0]; if (!L || isLit(L.n) || !L.gifts.some((g, i) => !litParts(L.n)[i] && (can(i) || count(g.id)))) L = LANTERNS.find(L => !litParts(L.n)[S.season]) || LANTERNS.find(L => !isLit(L.n)); const P = litParts(L.n), i = [0, 1, 2, 3].filter(i => !P[i]).sort((a, b) => count(L.gifts[b].id) - count(L.gifts[a].id) || can(b) - can(a))[0], g = L.gifts[i];
  return "<b>🏮 " + litAll() + " of 25 lanterns</b><br>" + (count(g.id) ? "Take the " + g.name + " to the " + L.name + " Lantern (" + whereIs(L) + ")." : g.name + ": " + Object.entries(g.cost).map(([k, n]) => "<span class='bit'>" + ITEMS[k].icon + Math.min(n, count(k)) + "/" + n + "</span>").join(" "));
};
function lanternAction(f) { if (place !== "valley") return null; const L = LANTERNS.find(L => Math.hypot(me.x - L.x - 0.5, me.y - L.y - 0.5) < 1.7); return L ? ["Look at the " + L.name + " Lantern", () => openLantern(L.n, true)] : null; }
const lanternFixed = () => LANTERNS.forEach(L => { fixed[key(L.x, L.y)] = "lantern"; if (S && S.objs) { delete S.objs[key(L.x, L.y)]; if (S.soil) delete S.soil[key(L.x, L.y)]; } });
// Farms from before the lanterns: whatever the bee queens gave you, you keep
function oldQueens(s) { s.lamps = s.lamps || {}; s.away = s.away || []; s.perks = s.perks || {}; s.hush = s.hush || 0; const Q = s.queens || []; [["meadow", "hive"], ["river", "sprinkler"], ["wood", "fast"], ["hearth", "glow"]].forEach(([q, p]) => { if (Q.includes(q)) s.perks[p] = 1; }); if (Q.length === 6) s.oldCrown = true; delete s.queens; if (s.hush === 1 && litAll() === 25) setTimeout(() => { if (S === s) lastLantern(); }, 50); }
LANTERNS.forEach(L => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (DECO.some(d => d[0] === L.x + i && d[1] === L.y + j)) console.warn("lantern on deco " + L.name); });
MEDALS.push(["First Light", "Light a lantern", () => S.hush > 1 || S.hush === 1 && litAll() > 0], ["Lamplighter", "Light 12 lanterns", () => S.hush > 1 || S.hush === 1 && litAll() >= 12], ["Not Quiet At All", "Finish the big story", () => S.hush === 3]);
// A harder valley: everything you sell is worth a bit less
Object.values(ITEMS).forEach(I => { if (I.sell > 1) I.sell = Math.max(1, Math.round(I.sell * 0.8)); });
Object.values(FISH).forEach(F => { F.hard = Math.round(F.hard * 113) / 100; });   // and the fish are quicker
