// Honeybrook Farm: building things yourself, choosing your house, and the things you can make for your farm.

// ================= House styles: change yours whenever you like =================
const STYLES = {
  cottage: { name: "Cosy Cottage", wall: "#f6e3bd", roof: "#c8553a", kind: "boards", room: ["#e9c58c", "#c8483c"] },
  cabin: { name: "Log Cabin", wall: "#a8683c", roof: "#4f7d46", kind: "logs", room: ["#e8dcc4", "#5a9a48"] },
  stone: { name: "Stone House", wall: "#a8a4b4", roof: "#566080", kind: "stone", room: ["#9cc6d8", "#3a76b8"] },
  straw: { name: "Straw-Roof House", wall: "#fbf2dc", roof: "#dcae52", kind: "beams", top: "straw", room: ["#e8dcc4", "#e0a030"] },
  lake: { name: "Lake House", wall: "#8fc4dc", roof: "#f0ead8", kind: "planks", room: ["#9cc6d8", "#d8709a"] },
  toadstool: { name: "Toadstool House", wall: "#fbeedd", roof: "#d83a3a", kind: "smooth", top: "spots", room: ["#e3a3ad", "#c8483c"] },
};
const houseLook = id => ({ ...BUILDINGS.house, ...STYLES[id] || STYLES.cottage });
const housePic = (id, lv) => '<img class="housepic" alt="' + STYLES[id].name + '" src="' + houseArt("house", houseLook(id), S ? S.season : 0, lv, id).toDataURL() + '">';
function setStyle(s, id) {
  const was = STYLES[s.style] || STYLES.cottage;
  // The inside changes to match, unless you've already picked your own colours
  if (s.room.wall === was.room[0] && s.room.rug === was.room[1]) s.room = { wall: STYLES[id].room[0], rug: STYLES[id].room[1] };
  s.style = id;
}
const houseCards = (s, again) => '<div class="houses">' + Object.keys(STYLES).map(id => btn(housePic(id, s.house) + "<span>" + STYLES[id].name + "</span>", () => { setStyle(s, id); again(); }, "house" + (s.style === id ? "" : " alt"))).join("") + "</div>";
function openHouses() { panel("<h2>🏠 Your house</h2><p>Pick the one you like best. It's free, and you can change it any time!</p>" + houseCards(S, () => { if (place === "home" && home.id === "house") buildHome(); store(); openHouses(); }) + btn("Done", closePanel) + btn("Back to building", () => openBuild(), "alt")); }
function openFirstHouse(go) { panel("<h2>Pick your first house</h2><p>It's a bit old and patchy, but it's all yours. You can change it any time!</p>" + houseCards(draft, () => openFirstHouse(go)) + btn("🌱 Move in!", go) + btn("Back", () => openMaker(!!loadSave()), "alt")); }

// ================= Things to make =================
// Big things need a clear spot and some hammering. hits: how many times to hit it with your hammer
const BIG = {
  barn: { name: "Barn", icon: "🐄", w: 5, h: 3, hits: 8, cost: { wood: 60, stone: 30 }, about: "A home for animals" },
  greenhouse: { name: "Greenhouse", icon: "\ue110", w: 5, h: 3, hits: 10, cost: { wood: 80, stone: 50, copper: 10 }, about: "Grows 8 plants from any season" },
  windmill: { name: "Windmill", icon: "\ue111", w: 3, h: 2, hits: 8, cost: { wood: 70, stone: 40, fibre: 20 }, about: "Bakes 2 loaves of bread every morning" },
  well: { name: "Well", icon: "\ue112", w: 2, h: 2, hits: 5, cost: { wood: 10, stone: 40 }, about: "Fill your watering can on the farm" },
  silo: { name: "Silo", icon: "\ue116", w: 2, h: 2, hits: 7, cost: { wood: 30, stone: 50 }, about: "Gives 6 grass fibre every morning" },
  shed: { name: "Mushroom Shed", icon: "\ue117", w: 3, h: 2, hits: 7, cost: { wood: 60, stone: 20, mushroom: 2 }, about: "Grows 2 cave mushrooms every night" },
  stand: { name: "Farm Stand", icon: "\ue118", w: 3, h: 2, hits: 6, cost: { wood: 50, fibre: 15 }, about: "Sell things here and get your coins straight away" },
  // gives: what's waiting for you every morning
  sawmill: { name: "Sawmill", icon: "\ue150", w: 3, h: 2, hits: 8, cost: { wood: 80, stone: 30, copper: 5 }, about: "Cuts 5 wood every night", gives: ["wood", 5] },
  quarry: { name: "Little Quarry", icon: "\ue151", w: 3, h: 2, hits: 8, cost: { wood: 40, stone: 80 }, about: "Digs up 5 stone every night", gives: ["stone", 5] },
  mine: { name: "Mine Tunnel", icon: "\ue152", w: 3, h: 2, hits: 10, cost: { wood: 70, stone: 90, silver: 3 }, about: "Finds 2 copper ore every night", gives: ["copper", 2] },
  coop: { name: "Chicken Coop", icon: "\ue153", w: 3, h: 2, hits: 7, group: "Food", cost: { wood: 60, fibre: 25 }, about: "Two eggs are waiting every morning", gives: ["egg", 2] },
  orchard: { name: "Apple Orchard", icon: "\ue154", w: 4, h: 2, hits: 6, group: "Food", cost: { acorn: 3, wood: 20, fibre: 20 }, about: "Grows 3 apples every night", gives: ["apple", 3] },
  dairy: { name: "Cheese Dairy", icon: "\ue155", w: 3, h: 2, hits: 8, group: "Food", cost: { wood: 70, stone: 40, milk: 1 }, about: "Makes a cheese every night", gives: ["cheese", 1] },
  jamhut: { name: "Jam Kitchen", icon: "\ue156", w: 3, h: 2, hits: 7, group: "Food", cost: { wood: 60, stone: 20, berries: 3 }, about: "Makes a jar of jam every night", gives: ["jam", 1] },
  honeyhouse: { name: "Honey House", icon: "\ue157", w: 3, h: 2, hits: 8, group: "Food", cost: { wood: 80, stone: 30, honey: 2 }, about: "A jar of honey every morning", gives: ["honey", 1] },
  lemons: { name: "Lemonade Stand", icon: "\ue158", w: 2, h: 2, hits: 5, group: "Food", cost: { wood: 35, fibre: 10 }, about: "Two cups of lemonade every morning", gives: ["lemonade", 2] },
  pizza: { name: "Pizza Oven", icon: "\ue159", w: 2, h: 2, hits: 6, group: "Food", cost: { stone: 60, wood: 15 }, about: "Bakes a pizza every night", gives: ["pizza", 1] },
  library: { name: "Little Library", icon: "\ue15a", w: 3, h: 2, hits: 8, group: "Fun", cost: { wood: 90, stone: 20 }, about: "Read a new fact every day" },
  observatory: { name: "Star Tower", icon: "\ue15b", w: 3, h: 2, hits: 10, group: "Fun", cost: { stone: 90, wood: 30, copper: 6 }, about: "The stars tell you what your friends love" },
  spring: { name: "Hot Spring", icon: "\ue15c", w: 4, h: 3, hits: 7, group: "Fun", flat: true, cost: { stone: 70, wood: 10 }, about: "A lovely warm soak: +50 energy, once a day" },
};
Object.assign(BIG.silo, { gives: ["fibre", 6] }); Object.assign(BIG.shed, { gives: ["mushroom", 2] });
["windmill", "shed", "greenhouse"].forEach(k => BIG[k].group = "Food"); ["library", "observatory", "spring"].forEach(k => delete BIG[k].group);
const GROUPS = { Buildings: undefined, "Animal homes": "Animals", "Food buildings": "Food" };
const FACTS = ["A honey bee visits about 100 flowers on one trip.", "Bees tell each other where flowers are by dancing.", "Honey can last for thousands of years without going bad.", "A bee has five eyes: two big ones and three tiny ones.", "Bees flap their wings about 200 times every second.", "Pumpkins are really a kind of fruit.", "Cows have best friends.", "A group of hedgehogs is called a prickle.", "Snails can sleep for months at a time.", "Sunflowers turn to follow the sun when they're young.", "Strawberries wear their seeds on the outside.", "Ducks can sleep with one eye open.", "Octopuses have three hearts."];
// Small things go in your bag, ready to put down
const MAKE = {
  "Fences and paths": { fence: { wood: 1 }, gate: { wood: 3 }, wall: { stone: 2 }, hedge: { fibre: 4, wood: 1 }, stonepath: { stone: 1 }, woodpath: { wood: 1 }, brickpath: { stone: 2 } },
  "Useful things": { hive: { wood: 30, fibre: 10 }, sprinkler: { copper: 3, stone: 10 }, rainbarrel: { wood: 12 }, scarecrow: { wood: 8, fibre: 12 }, lantern: { wood: 4, stone: 4 }, campfire: { wood: 8, stone: 6 }, lamppost: { stone: 6, copper: 1 }, pumpkinlight: { pumpkin: 1 } },
  "Pretty things": { flowerbox: { wood: 4, fibre: 3 }, seat: { wood: 8 }, picnic: { wood: 15 }, haybale: { fibre: 12 }, birdbath: { stone: 12 }, gnome: { stone: 20 }, beestatue: { stone: 30, copper: 3 }, flag: { wood: 5, fibre: 5 }, cart: { wood: 20 }, arch: { wood: 12, fibre: 8 } },
  "Fun things": { hammock: { wood: 10, fibre: 15 }, kennel: { wood: 18 }, birdhouse: { wood: 8 }, telescope: { wood: 6, copper: 4 }, pinwheel: { wood: 3, fibre: 3 }, snowman: { stone: 5, wood: 2 }, catstatue: { stone: 25 }, toadseat: { stone: 6, wood: 4 }, barrow: { wood: 12, stone: 2 }, logpile: { wood: 15 }, plantpot: { stone: 5, fibre: 4 } },
};
const DECOR = {
  gate: ["Gate", "You can walk through it"], wall: ["Stone Wall", "Strong and tidy"], hedge: ["Hedge", "A leafy green wall"], stonepath: ["Stone Path", "Walk on it"], woodpath: ["Wooden Path", "Walk on it"],
  rainbarrel: ["Rain Barrel", "Fill your watering can from it"], scarecrow: ["Scarecrow", "Keeps crows away. Plants right next to it grow faster too"], campfire: ["Campfire", "Glows at night"], flowerbox: ["Flower Box", "Always in bloom"], seat: ["Garden Bench", "For sitting on"],
  picnic: ["Picnic Table", "Lunch outside!"], haybale: ["Hay Bale", "Smells lovely"], birdbath: ["Bird Bath", "Splish splash"], beestatue: ["Bee Statue", "Bzzz"], flag: ["Farm Flag", "Fly it high"], cart: ["Flower Cart", "An old cart full of flowers"], arch: ["Rose Arch", "You can walk through it"],
  brickpath: ["Brick Path", "Walk on it"], lamppost: ["Lamp Post", "Glows brightly at night"], pumpkinlight: ["Pumpkin Light", "A grinning pumpkin that glows"], hammock: ["Hammock", "Lazy days"], kennel: ["Pet House", "A tiny house for your pet"], birdhouse: ["Bird House", "Tweet tweet"], telescope: ["Telescope", "Look at the stars"],
  pinwheel: ["Pinwheel", "It spins round and round"], snowman: ["Snowman", "Magic snow that never melts"], catstatue: ["Cat Statue", "Very proud"], toadseat: ["Toadstool Seat", "Just the right size"], barrow: ["Wheelbarrow", "Full of veg"], logpile: ["Log Pile", "Neat and tidy"], plantpot: ["Sunflower Pot", "Always smiling"],
};
Object.keys(DECOR).forEach((id, i) => ITEMS[id] = { name: DECOR[id][0], icon: String.fromCharCode(0xe120 + i), sell: 2, place: true, about: DECOR[id][1] });
Object.assign(ITEMS, {
  pizza: { name: "Pizza", icon: "🍕", sell: 45, food: 80 },
  apple: { name: "Apple", icon: "🍎", sell: 14, food: 25 }, bread: { name: "Crusty Bread", icon: "🥖", sell: 15, food: 30 }, cheese: { name: "Cheese", icon: "🧀", sell: 30, food: 50 }, lemonade: { name: "Lemonade", icon: "🍋", sell: 18, food: 40 },
});
const GLOWS = { lantern: 135, campfire: 150, lamppost: 170, pumpkinlight: 110 };
const WALK_ON = ["gate", "stonepath", "woodpath", "brickpath", "arch"], PICK_UP = [...Object.keys(DECOR), "fence", "gnome", "hive", "lantern", "sprinkler"];

// ---- The builder's catalogue: one big picture at a time, with a tray of little ones to pick from ----
const bigView = (a, most) => { const k = Math.max(1, Math.min(most, Math.floor(Math.min(310 / a.width, 264 / a.height)))); return '<img alt="" src="' + a.toDataURL() + '" style="width:' + a.width * k + "px;height:" + a.height * k + 'px">'; };
const isLocked = id => { const n = { hive: 2, sprinkler: 6 }[id]; return n && !perk(id) ? "Give " + n + " gifts to the lanterns first." : ""; };
// Everything on one page of the catalogue. pic: the big picture. b: the button. done: you already have it
function buildList(tab) {
  if (!(tab in GROUPS)) return Object.entries(MAKE[tab]).map(([id, c]) => ({ id, icon: ITEMS[id].icon, name: ITEMS[id].name, about: ITEMS[id].about || "", cost: c, have: count(id), locked: isLocked(id), pic: () => bigView(SMALL[id] ? smallArt(id, 0) : iconArt(ITEMS[id].icon), 6), ...(gear(id.slice(5)) ? { done: true, cost: null } : {}), b: () => gear(id.slice(5)) ? "" : btn(c.coins ? "Buy" : "Make", () => { if (pay(c)) { if (GEAR[id.slice(5)]) { S.gear[id.slice(5)] = 1; playJingle(); toast(ITEMS[id].icon + " You've got the <b>" + ITEMS[id].name + "</b>!"); } else give(id, 1, true); openBuild(tab, id); } }, "", !canPay(c)) }));
  const list = Object.entries(BIG).filter(([, B]) => B.group === GROUPS[tab]).map(([k, B]) => {
    const have = S.builds.find(b => b.k === k), going = have && have.n < B.hits;
    return { id: k, icon: B.icon, name: B.name, about: B.about, note: going ? "You've started! Hit it with your hammer (4). " + have.n + " of " + B.hits : (HOMES[k] && !/room for/i.test(B.about) ? "Room for " + HOMES[k] + " animals. " : "") + "Takes up " + B.w + " by " + B.h + " squares.", cost: have ? null : B.cost, done: have && !going, pic: () => bigView(bigArt(k, S.season), 3), b: () => have ? btn("Move", () => startPlacing(k, true), "alt") : btn("Build", () => startPlacing(k), "", !canPay(B.cost)) };
  });
  if (tab !== "Buildings") return list;
  const H = HOUSE_COST[S.house], busy = S.houseWork != null, art = lv => () => bigView(houseArt("house", houseLook(S.style), S.season, lv, S.style), 3);
  return [{ id: "bigger", icon: "🔨", name: ["Bigger house", "Grand house", "Your grand house"][S.house], about: H ? "More room inside, and +25 energy every day" : "Finished. It's beautiful!", note: busy ? "You've started! Hit your house with your hammer (4). " + S.houseWork + " of " + HOUSE_HITS : "", cost: busy || !H ? null : H, done: !H, pic: art(H ? S.house + 1 : S.house), b: () => busy || !H ? "" : btn("Start", () => { if (pay(H)) { S.houseWork = 0; choose(3); closePanel(); toast("🔨 Now hit your house with your hammer!"); } }, "", !canPay(H)) },
    { id: "style", icon: "🏠", name: "Change your house", about: "Pick a different kind of house. It's free!", pic: art(S.house), b: () => btn("Choose", openHouses) }, ...list];
}
function openBuild(tab = openBuild.tab || "Buildings", id) {
  const tabs = [...Object.keys(GROUPS), ...Object.keys(MAKE)], list = buildList(tab), seen = openBuild.seen = openBuild.seen || {}, at = Math.max(0, list.findIndex(e => e.id === (id || seen[tab]))), e = list[at];
  openBuild.tab = tab; seen[tab] = e.id; const flip = n => () => openBuild(tab, list[(at + n + list.length) % list.length].id), old = document.querySelector("#panel .catalog"), y = old && panelOpen ? old.parentNode.scrollTop : 0;
  const tabPic = { Buildings: "🏠", "Animal homes": BIG.barn.icon, "Food buildings": "🍕" }, ends = s => s && s + (/[.!?]$/.test(s) ? "" : ".");
  const needs = e.cost ? Object.entries(e.cost).map(([i, n]) => { const got = i === "coins" ? S.coins : count(i); return '<div class="need' + (got < n ? " short" : "") + '">' + (i === "coins" ? "🪙" : ITEMS[i].icon) + " <span>" + (i === "coins" ? "Coins" : ITEMS[i].name) + "</span><b>" + Math.min(got, 9999) + " / " + n + "</b></div>"; }).join("") : "";
  panel('<div class="catalog"><div class="cattabs">' + tabs.map(n => btn(tabPic[n] || ITEMS[Object.keys(MAKE[n])[0]].icon, () => openBuild(n), "pick" + (n === tab ? " on" : "")).replace("<button", '<button title="' + n + '" aria-label="' + n + '"')).join("") + "</div><h2>🔨 " + tab + '</h2><div class="catmain"><div class="catleft"><div class="catpic s' + S.season + '">' + e.pic() + '</div><div class="catflip">' + btn("←", flip(-1), "alt") + "<span>" + (at + 1) + " of " + list.length + "</span>" + btn("→", flip(1), "alt") + '</div></div><div class="catinfo"><div class="catname">' + e.name + (e.have ? " ×" + e.have : "") + "</div><p>" + ends(e.about) + "</p>" + (e.note ? "<p>" + e.note + "</p>" : "") + (needs && "<h3>What you need</h3>" + needs) + '<div class="catgo">' + (e.locked ? "<p>🔒 " + e.locked + "</p>" : e.b()) + (e.done ? e.id.startsWith("gear_") ? " ⭐ You've got it on!" : " ⭐ Built!" : "") + '</div></div></div><div class="cattray">'
    + list.map(o => btn(o.icon, () => openBuild(tab, o.id), "pick" + (o === e ? " on" : "") + (o.locked || o.cost && !canPay(o.cost) ? " dim" : "")).replace("<button", '<button title="' + o.name + '" aria-label="' + o.name + '"')).join("") + "</div>" + closeBtn() + "</div>");
  document.querySelector("#panel .card").scrollTop = y; openBuild.flip = flip;
}
// The arrow keys (or A and D) flip the pages
addEventListener("keydown", e => { if (!panelOpen || !document.querySelector("#panel .catalog")) return; const n = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (n) { e.preventDefault(); sfx.pop(); openBuild.flip(n)(); } });
const HOUSE_COST = [{ coins: 3000, wood: 150, stone: 80 }, { coins: 12000, wood: 350, stone: 220, silver: 10 }], HOUSE_HITS = 10;

// ================= Choosing where a building goes =================
let placing = null;
function startPlacing(k, move) {
  closePanel(); if (place !== "valley" || zone !== "farm") { sfx.no(); toast("Go outside on your farm first, then open this again."); return; }
  placing = { k, move }; toast("Walk to a clear spot, then press <b>Space</b>. Press <b>Esc</b> to stop.");
}
function placeSpot() {
  const B = BIG[placing.k], f = front(), x = me.dir === 1 ? f.x - B.w + 1 : me.dir === 2 ? f.x : f.x - (B.w >> 1), y = me.dir === 3 ? f.y - B.h + 1 : me.dir === 0 ? f.y : f.y - (B.h >> 1), mine = S.builds.find(b => b.k === placing.k), cells = [];
  for (let j = 0; j < B.h; j++) for (let i = 0; i < B.w; i++) {
    const a = x + i, b = y + j, o = S.objs[key(a, b)], own = mine && fixed[key(a, b)] === "big:" + placing.k;
    cells.push([a, b, a >= WEST + 3 && a <= 32 && b >= 5 && b <= 52 && map[b][a] === "g" && !S.soil[key(a, b)] && (!fixed[key(a, b)] || own) && (!o || o.k === "weed" || o.k === "forage") && !(a === Math.floor(me.x) && b === Math.floor(me.y))]);
  }
  return { x, y, cells, ok: cells.every(c => c[2]) };
}
function placeIt() {
  const p = placeSpot(), B = BIG[placing.k], mine = S.builds.find(b => b.k === placing.k);
  if (!p.ok) { sfx.no(); toast("That spot isn't clear. You need all the squares to be green."); return; }
  if (!placing.move && !pay(B.cost)) { placing = null; return; }
  p.cells.forEach(([a, b]) => delete S.objs[key(a, b)]);
  if (mine) { mine.x = p.x; mine.y = p.y; } else S.builds.push({ k: placing.k, x: p.x, y: p.y, n: 0 });
  buildFixed(); if (blocked(me.x, me.y)) { me.x = Math.floor(me.x) + 0.5; me.y = Math.floor(me.y) + 0.5; }
  if (HOMES[placing.k]) placeAnimals();
  sfx.dig(); if (!mine) { choose(3); toast("🔨 Now hit it with your hammer to build it!"); } placing = null; store();
}
// Your hammer builds things. Returns true if there was something here to build
function hammer(f) {
  const k = fixed[key(f.x, f.y)]; if (place !== "valley" || !k) return false;
  if (k === "house" && S.houseWork != null) {
    spend(2); sfx.chop(); sfx.clink(); bits(f, "#d6a05c"); S.houseWork++;
    if (S.houseWork >= HOUSE_HITS) { S.houseWork = null; S.house++; S.max += 25; S.energy += 25; playJingle(); panel("<h2>🏠 You did it!</h2><p>You built a bigger house all by yourself! There's more room inside, and you've got +25 energy every day.</p>" + closeBtn("Hooray!")); store(); } else toast("🔨 " + S.houseWork + " of " + HOUSE_HITS);
    return true;
  }
  if (!k.startsWith("big:")) return false;
  const b = S.builds.find(b => b.k === k.slice(4)), B = BIG[b.k]; if (b.n >= B.hits) return false;
  spend(2); sfx.chop(); sfx.clink(); bits(f, "#d6a05c"); b.n++;
  if (b.n >= B.hits) { if (b.k === "barn") { S.barn = true; placeAnimals(); } playJingle(); panel("<h2>" + B.icon + " You did it!</h2><p>You built a <b>" + B.name + "</b> all by yourself! " + (HOMES[b.k] ? "Now visit Juniper's Ranch to adopt some animals." : B.about + ".") + "</p>" + closeBtn("Hooray!")); store(); } else toast("🔨 " + b.n + " of " + B.hits);
  return true;
}
const built = k => { const b = S.builds.find(b => b.k === k); return b && b.n >= BIG[k].hits; };
const fillCan = () => { S.water = canSize(); sfx.splash(); toast("🚿 Your watering can is full!"); drawBar(); };
function bigAction() {
  for (const b of S.builds) {
    const B = BIG[b.k], dx = Math.max(b.x, Math.min(b.x + B.w, me.x)) - me.x, dy = Math.max(b.y, Math.min(b.y + B.h, me.y)) - me.y; if (Math.hypot(dx, dy) > 0.9) continue;
    if (b.n < B.hits) return ["Hammer it! (" + b.n + " of " + B.hits + ")", () => { if (me.act > 0.1) return; if (S.energy <= 0) { sfx.no(); toast("😴 You're too tired to build."); return; } me.act = 0.3; choose(3); hammer({ x: b.x + (B.w >> 1), y: b.y + B.h - 1 }); }];
    // Pick up what's ready at the door, or go in and look round
    if (bigReady(b.k)) return useBig(b);
    return [b.k === "well" ? "Climb down the well" : "Go in the " + B.name.toLowerCase(), () => enterBig(b)];
  }
  return null;
}
// What each building does, once you're inside
function useBig(b) {
  const B = BIG[b.k], ex = extraBig(b.k); if (ex) return ex;
  if (b.k === "greenhouse") return ["Look after your plants", openGreen];
  if (b.k === "well") return ["Fill your watering can", fillCan];
  if (b.k === "windmill") return S.loaves ? ["Take the bread", () => { give("bread", S.loaves); S.loaves = 0; sfx.pop(); }] : ["Look at the windmill", () => toast("🥖 There'll be fresh bread in the morning.")];
  const once = (label, f) => [label, () => { if (S.daily[b.k]) { toast("You've done that today. Come back tomorrow!"); return; } S.daily[b.k] = true; sfx.pop(); f(); }];
  if (b.k === "library") return ["Read a book", () => { const f = FACTS[(S.day - 1 + S.season * DAYS + (S.year - 1) * 40) % FACTS.length]; panel("<h2>📖 Fact of the day</h2><p>" + f + "</p>" + closeBtn()); }];
  if (b.k === "observatory") return once("Look at the stars", () => { const P = pick(Object.values(PEOPLE)), i = pick(P.love); panel("<h2>⭐ The stars say…</h2><p>" + P.name + " loves " + ITEMS[i].icon + " <b>" + ITEMS[i].name + "</b>.</p>" + closeBtn("Thank you, stars")); });
  if (b.k === "spring") return once("Have a soak", () => { S.energy = Math.min(S.max, S.energy + 50); toast("♨️ Ahhh, so warm. +50 energy"); });
  if (B.gives) { const id = B.gives[0], n = S.stock[b.k] || 0; return n ? ["Collect " + n + " " + ITEMS[id].name.toLowerCase(), () => { give(id, n); S.stock[b.k] = 0; sfx.pop(); }] : ["Take a look", () => toast("Nothing yet. Come back in the morning!")]; }
  if (b.k === "stand") return ["Sell things", openStand];
  return null;
}
function openStand() {
  const sell = (id, n) => { if (take(id, n)) { coins(ITEMS[id].sell * n); S.stats.shipped += ITEMS[id].sell * n; sfx.coin(); openStand(); } };
  panel("<h2>\ue118 Your farm stand</h2>" + purse() + "<div class='rows'>" + (S.inv.filter(s => !ITEMS[s.id].weapon && !ITEMS[s.id].keep).map(s => row(ITEMS[s.id].icon, ITEMS[s.id].name + " ×" + s.n, "🪙 " + ITEMS[s.id].sell + " each", btn("Sell 1", () => sell(s.id, 1), "alt") + btn("Sell all", () => sell(s.id, s.n)))).join("") || "<p>Your bag is empty.</p>") + "</div><p>" + closeBtn() + "</p>");
}
function openGreen() {
  const G = S.green, seeds = S.inv.filter(s => ITEMS[s.id].seed);
  panel("<h2>\ue110 Your greenhouse</h2><p>It's warm in here, so seeds from <b>any season</b> will grow. They water themselves too!</p><div class='rows'>" + G.map((p, i) => { const C = CROPS[p.id], done = p.age >= C.d; return row(ITEMS[p.id].icon, C.name, done ? "Ready to pick!" : "Ready in " + Math.ceil(C.d - p.age) + " days", done ? btn("Pick", () => { give(p.id, 1, true); if (C.flower) S.stats.flowers++; if (C.again) p.age = C.d - C.again; else G.splice(i, 1); sfx.pop(); openGreen(); }) : ""); }).join("") + "</div><h3>Plant something (" + G.length + " of 8)</h3>" + (G.length >= 8 ? "<p>It's full!</p>" : seeds.map(s => btn(ITEMS[s.id].icon + " " + CROPS[ITEMS[s.id].seed].name + " ×" + s.n, () => { const id = ITEMS[s.id].seed; if (take(s.id)) { G.push({ id, age: 0 }); S.stats.planted++; sfx.dig(); openGreen(); } }, "alt")).join("") || "<p>You haven't got any seeds. Odette sells them.</p>") + "<p>" + closeBtn() + "</p>");
}
// Overnight: bread bakes and the greenhouse grows
function buildNight() { S.green.forEach(p => p.age++); if (built("windmill")) S.loaves = Math.min(6, S.loaves + 2); for (const [k, B] of Object.entries(BIG)) if (B.gives && built(k)) S.stock[k] = Math.min(B.gives[1] * 3, (S.stock[k] || 0) + B.gives[1]); S.rested = false; S.daily = {}; }
// Farms from before you could build: the barn Felix made stays where it was
function fixBuilds(s) { if (!s.builds) s.builds = []; if (s.barn && !s.builds.some(b => b.k === "barn")) s.builds.push({ k: "barn", x: 22, y: 5, n: 99 }); if (!STYLES[s.style]) s.style = "cottage"; clearGone(s); }

// ================= Felix's Grocery =================
function groceries() { const R = seeded(S.day * 97 + S.season * 1301 + S.year * 17 + 5), all = Object.keys(CROPS).filter(c => !CROPS[c].flower), out = []; R(); while (out.length < 4) { const c = all[Math.floor(R() * all.length)]; if (!out.includes(c)) out.push(c); } return out; }
DOORS.work = (sell) => {
  const again = () => DOORS.work(sell === true), food = S.inv.filter(s => ITEMS[s.id].food);
  const sellIt = (id, n) => { if (take(id, n)) { coins(ITEMS[id].sell * n); S.stats.shipped += ITEMS[id].sell * n; sfx.coin(); again(); } };
  panel("<h2>\ue100 Felix's Grocery</h2>" + purse() + btn("Buy food", () => DOORS.work(), sell === true ? "alt" : "") + btn("Sell food", () => DOORS.work(true), sell === true ? "" : "alt") + (sell === true
    ? "<p>Felix pays the same as your crate, but you get the coins straight away.</p><div class='rows'>" + (food.map(s => row(ITEMS[s.id].icon, ITEMS[s.id].name + " ×" + s.n, "🪙 " + ITEMS[s.id].sell + " each", btn("Sell 1", () => sellIt(s.id, 1), "alt") + btn("Sell all", () => sellIt(s.id, s.n)))).join("") || "<p>You haven't got any food to sell.</p>") + "</div>"
    : bagShop() + '<h3>Every day</h3><div class="rows">' + [["apple", 40], ["bread", 45], ["lemonade", 60], ["cheese", 90], ["egg", 70], ["milk", 140]].map(p => buyRow(p[0], p[1], again)).join("") + '</div><h3>Fresh today</h3><div class="rows">' + groceries().map(c => buyRow(c, Math.ceil(CROPS[c].sell * 1.6 / 5) * 5, again)).join("") + "</div>") + "<p>" + closeBtn() + "</p>");
};

// ================= Drawing the things you build =================
function bigArt(k, season) {
  if (k === "barn") return houseArt("barn", BUILDINGS.barn, season, 0);
  const B = BIG[k], w = B.w * 16 + 14, P = PAL[season], snow = season === 3, h = { greenhouse: 78, windmill: 100, well: 52, silo: 88, shed: 62, stand: 62, sawmill: 58, quarry: 62, mine: 62, coop: 62, orchard: 66, dairy: 68, jamhut: 68, honeyhouse: 66, lemons: 62, pizza: 58, library: 74, observatory: 88, spring: 58, ...HEIGHTS }[k];
  return psprite("big" + k + season, w, h, c => {
    const q = (...r) => dotpx(c, ...r), mid = w >> 1, base = h - 6;
    if (BIG_ART[k]) return BIG_ART[k](q, c, w, base, mid, P, snow);
    if (k === "greenhouse") {
      for (let y = 8; y < base; y++) { const half = y < 34 ? Math.round(10 + (y - 8) * 1.28) : mid - 4; for (let i = -half; i < half; i++) { const x = mid + i, bar = (i + 200) % 12 === 0 || y === 8 || y === 34 || y === 50 || i === -half || i === half - 1; q(x, y, 1, 1, bar ? "#f4f8f4" : shade(y < 34 ? "#a4dce4" : "#86c8d0", (i + y * 2 + 400) % 24 < 5 ? 0.45 : 0)); } }
      for (let i = 0; i < 9; i++) { const x = 8 + i * 9; if (Math.abs(x - mid) < 9) continue; lumps(c, [[x + 2, 60, 4]], P.tree.length ? ramp("#4c9a38") : [], 0.4); q(x + 1, 56 + i % 2 * 2, 3, 3, ["#e8303a", "#ffc93a", "#ff7fb0", "#8a4ac0"][i % 4]); }
      q(4, base - 6, w - 8, 6, "#9a7a68"); for (let i = 6; i < w - 6; i += 7) q(i, base - 6, 1, 6, "#6e5248"); q(4, base - 6, w - 8, 1, "#c8a890"); q(mid - 7, 45, 14, base - 45, "#5a3226"); q(mid - 6, 46, 12, base - 46, "#f4f8f4"); q(mid - 4, 48, 8, 9, "#86c8d0"); q(mid - 4, 59, 8, 7, "#86c8d0"); q(mid + 3, 57, 2, 2, "#ffc93a"); if (snow) q(mid - 14, 7, 28, 3, "#ffffff");
    } else if (k === "windmill") {
      for (let y = 34; y < base; y++) { const half = Math.round(11 + (y - 34) * 0.16), r = Math.floor(y / 5); for (let i = -half; i < half; i++) q(mid + i, y, 1, 1, y > base - 7 ? shade("#9a92a4", (i + (y >> 2) * 3) % 6 === 0 ? -0.35 : 0) : shade("#f6ead0", (y % 5 === 4 ? -0.18 : 0) - i / half * 0.16 + (hash(i >> 3, r) - 0.5) * 0.08)); }
      for (let y = 18; y < 36; y++) { const half = Math.round((y - 17) * 0.78); q(mid - half, y, half * 2, 1, snow && y < 27 ? "#f4f8ff" : shade("#b8483a", y % 4 === 3 ? -0.3 : 0.05)); }
      q(mid - 6, base - 18, 12, 18, "#5a2a22"); q(mid - 5, base - 17, 10, 17, "#a5613a"); q(mid + 2, base - 9, 2, 2, "#ffd23a"); q(mid - 4, 50, 8, 9, "#5a3226"); q(mid - 3, 51, 6, 7, "#ffd978"); q(mid, 51, 1, 7, "#5a3226");
    } else if (k === "well") {
      [6, w - 9].forEach(x => bark(c, x, 14, 3, 22)); for (let y = 0; y < 13; y++) q(mid - 8 - y, 3 + y, 16 + y * 2, 1, snow && y < 8 ? "#f4f8ff" : shade("#b8563c", y % 4 === 3 ? -0.3 : 0.1)); q(8, 20, w - 16, 2, "#c08850"); q(mid, 22, 1, 8, "#e8dcc4"); q(mid - 3, 27, 7, 6, "#8a5434"); q(mid - 3, 28, 7, 1, "#b8c2d4");
      for (let y = 30; y < base; y++) for (let i = 5; i < w - 5; i++) { const r = y >> 2; q(i, y, 1, 1, y < 33 && i > 8 && i < w - 9 ? "#2f6ea8" : shade("#9a96aa", (i + r % 2 * 4) % 8 === 0 || y % 4 === 3 ? -0.35 : (hash((i + r % 2 * 4) >> 3, r) - 0.5) * 0.3 + (y === 33 ? 0.3 : 0))); }
    }
  }, "#2e1a2c", B.flat ? null : [w >> 1, h - 6, (w >> 1) - 3]);
}
// A little hut to start from: wooden walls, a pointed roof and a door
function hut(q, w, base, wall, roof, snow, h = 26, door = 0) {
  const mid = w >> 1, top = base - h; for (let y = top; y < base; y++) for (let i = 8; i < w - 8; i++) q(i, y, 1, 1, y > base - 4 ? shade("#9a92a4", i % 6 === 0 ? -0.35 : 0) : shade(wall, (y % 5 === 4 ? -0.22 : 0) - (y < top + 4 ? 0.25 : 0)));
  for (let y = 0; y < 20; y++) { const n = Math.round(12 + y * (mid - 15) / 19); for (let i = -n; i < n; i++) q(mid + i, top - 17 + y, 1, 1, snow && y < 9 ? "#f4f8ff" : y > 17 ? "#7a4a30" : shade(roof, (y % 4 === 3 ? -0.3 : 0.06) + ((i + (y >> 2) % 2 * 3 + 60) % 6 === 0 ? -0.18 : 0))); }
  q(mid - 6 + door, base - 17, 12, 17, "#4c2a22"); q(mid - 5 + door, base - 16, 10, 16, "#a5613a"); q(mid + 2 + door, base - 8, 2, 2, "#ffd23a");
}
const pane = (q, x, y, k = "#ffd978") => { q(x - 1, y - 1, 11, 10, "#5a3226"); q(x, y, 9, 8, k); q(x + 4, y, 1, 8, "#5a3226"); };
const ball = (q, x, y, r, k, ry = r) => { for (let j = -ry; j <= ry; j++) for (let i = -r; i <= r; i++) if ((i / (r + 0.4)) ** 2 + (j / (ry + 0.4)) ** 2 <= 1) q(x + i, y + j, 1, 1, shade(k, -i / r * 0.15 - j / ry * 0.2)); };
const BIG_ART = {
  sawmill(q, c, w, base, mid, P, snow) {
    [8, w - 11].forEach(x => bark(c, x, 16, 3, base - 16)); for (let y = 0; y < 14; y++) q(4 + (13 - y) / 2 | 0, 4 + y, w - 8 - ((13 - y) / 2 | 0) * 2, 1, snow && y < 7 ? "#f4f8ff" : shade("#5a7a8a", y % 4 === 3 ? -0.3 : 0.08));
    q(7, base - 12, w - 14, 5, WOOD1); q(7, base - 12, w - 14, 1, WOOD2); [10, w - 14].forEach(x => q(x, base - 7, 4, 7, WOOD3)); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; q(Math.round(mid + 4 + Math.cos(a) * 11), Math.round(base - 14 + Math.sin(a) * 11), 2, 2, "#8c96b0"); } ball(q, mid + 5, base - 13, 10, "#c8d0dc"); ball(q, mid + 5, base - 13, 2, "#5c5870"); q(7, base - 11, w - 14, 4, WOOD1); q(9, base - 17, 22, 6, "#8a5434"); q(9, base - 17, 22, 1, "#c08850"); ball(q, 9, base - 14, 2, "#e6c088"); q(mid + 8, base - 4, 14, 4, "#e8c890"); q(mid + 11, base - 6, 8, 2, "#e8c890");
  },
  quarry(q, c, w, base, mid, P, snow) {
    lumps(c, [[14, base - 9, 9], [28, base - 13, 12], [46, base - 9, 10], [38, base - 5, 8]], ["#4a4666", "#666286", "#8683a3", "#aaa8bf", "#d6d5e0"], 0.22, 6); [[22, base - 16], [44, base - 11], [14, base - 9]].forEach(([x, y], i) => { q(x, y, 3, 3, ["#e8782a", "#e6f0fa", "#e8782a"][i]); });
    bark(c, 48, 10, 4, base - 14); q(20, 8, 34, 3, WOOD1); q(20, 8, 34, 1, snow ? "#ffffff" : WOOD2); for (let i = 0; i < 9; i++) q(47 - i, 11 + i, 2, 2, WOOD3); q(23, 11, 1, 12, "#e8dcc4"); q(18, 22, 11, 7, "#7a5a40"); q(18, 22, 11, 1, "#c08850"); ball(q, 21, 21, 2, "#aaa8bf"); ball(q, 26, 21, 2, "#8683a3");
  },
  mine(q, c, w, base, mid, P, snow) {
    lumps(c, [[14, base - 12, 11], [48, base - 12, 11], [31, base - 26, 17], [20, base - 24, 12], [44, base - 22, 12]], snow ? ["#5a5878", "#8683a3", "#c4cee0", "#e8f0fa", "#ffffff"] : ["#4a3a4e", "#6a5264", "#8d6a6c", "#a88684", "#c8a89c"], 0.22, 6);
    for (let y = 0; y < 27; y++) { const n = y < 6 ? 8 + y : 13; q(mid - n, base - 27 + y, n * 2, 1, "#150c1e"); } bark(c, mid - 15, base - 25, 4, 25); bark(c, mid + 11, base - 25, 4, 25); q(mid - 17, base - 29, 34, 5, WOOD1); q(mid - 17, base - 29, 34, 1, WOOD2); q(mid - 1, base - 23, 3, 4, "#ffd35a");
    [0, 4].forEach(j => q(mid - 10, base - 4 + j, 20, 1, WOOD3)); q(mid - 7, base - 13, 14, 9, "#6c6880"); q(mid - 7, base - 13, 14, 1, "#b8b4c4"); [[-5, "#e8782a"], [-1, "#e6f0fa"], [3, "#e8782a"]].forEach(([i, k]) => q(mid + i, base - 16, 4, 3, k)); [-4, 4].forEach(i => ball(q, mid + i, base - 3, 2, "#3a3654"));
  },
  coop(q, c, w, base, mid, P, snow) {
    hut(q, w, base - 7, "#f0c060", "#c8483c", snow, 24, -9); [10, 24, w - 14].forEach(x => q(x, base - 7, 3, 7, WOOD3)); for (let i = 0; i < 11; i++) q(mid - 14 + (i >> 1), base - 9 + i * 0.8 | 0, 11, 1, i % 2 ? WOOD3 : WOOD2); pane(q, 38, base - 23, "#4a2a24");
    [[40, "#fff8ec"], [49, "#c87840"]].forEach(([x, k]) => { ball(q, x + 4, base - 4, 4, k, 3); ball(q, x + 7, base - 8, 2, k); q(x + 6, base - 11, 3, 1, "#e8303a"); q(x + 10, base - 8, 2, 1, "#ffb01f"); q(x + 8, base - 9, 1, 1, "#1d1220"); });
  },
  orchard(q, c, w, base, mid, P, snow) {
    for (let i = 4; i < w - 4; i += 9) { q(i, base - 9, 2, 9, WOOD2); } q(4, base - 7, w - 8, 2, WOOD1);
    [[16, 0], [39, 5], [62, 0]].forEach(([x, d]) => { bark(c, x - 2, 32 + d, 5, base - 34 - d); lumps(c, [[x - 6, 24 + d, 7], [x + 6, 24 + d, 7], [x, 16 + d, 9], [x, 27 + d, 8]], P.tree, 0.4); if (!snow) [[-7, 22], [4, 14], [8, 25], [-2, 29], [-4, 15]].forEach(([i, y]) => { q(x + i, y + d, 3, 3, "#e8303a"); q(x + i, y + d, 1, 1, "#ffb0a8"); }); });
  },
  dairy(q, c, w, base, mid, P, snow) { hut(q, w, base, "#f4f0e8", "#3a76b8", snow, 27); [11, w - 20].forEach(x => pane(q, x, base - 19)); q(mid - 9, 12, 18, 13, "#5a3226"); q(mid - 8, 13, 16, 11, "#fff4d8"); for (let i = 0; i < 12; i++) q(mid - 6 + i, 19 - (i >> 1), 1, 3 + (i >> 1), "#ffc93a"); q(mid - 2, 19, 2, 2, "#d89a18"); q(mid + 3, 17, 2, 2, "#d89a18"); [[8, 7], [w - 15, 7]].forEach(([x, h]) => { q(x, base - h, 7, h, "#c8d0dc"); q(x, base - h, 2, h, "#ffffff"); q(x + 1, base - h - 2, 5, 2, "#8c96b0"); }); },
  jamhut(q, c, w, base, mid, P, snow) { hut(q, w, base, "#f4b8c8", "#a03a6a", snow, 27); [11, w - 20].forEach((x, n) => { pane(q, x, base - 19, "#fff2c8"); [0, 5].forEach((i, j) => q(x + i, base - 15, 4, 4, [["#e8303a", "#8a4ac0"], ["#4a6ad0", "#f58a1f"]][n][j])); }); q(mid - 6, 9, 12, 14, "#d8304a"); q(mid - 5, 10, 2, 11, "#ff9aa8"); q(mid - 7, 6, 14, 4, "#fff4e0"); q(mid - 3, 14, 7, 5, "#fff4e0"); q(mid - 1, 15, 3, 3, "#e8303a"); },
  honeyhouse(q, c, w, base, mid, P, snow) {
    for (let y = 6; y < base; y++) { const u = (base - y) / (base - 5), n = Math.round((mid - 7) * Math.sqrt(1 - u ** 2.4)); for (let i = -n; i < n; i++) q(mid + i, y, 1, 1, snow && y < 13 ? "#ffffff" : shade("#f0b030", (y % 9 > 6 ? -0.35 : y % 9 === 0 ? 0.3 : 0) - i / mid * 0.25)); }
    ball(q, mid, base - 11, 8, "#4a2a1c", 11); q(mid - 5, base - 14, 10, 14, "#a5613a"); q(mid + 2, base - 7, 2, 2, "#ffd23a"); [15, w - 24].forEach(x => pane(q, x, base - 26)); [[8, 10], [w - 14, 18], [w - 10, 34]].forEach(([x, y]) => { q(x, y, 5, 3, "#ffc83a"); q(x + 2, y, 1, 3, "#2e1a2c"); q(x + 1, y - 2, 3, 2, "#ffffff"); }); 
  },
  lemons(q, c, w, base, mid, P, snow) {
    [6, w - 9].forEach(x => q(x, 24, 3, base - 24, "#fff4e0")); for (let y = 0; y < 10; y++) for (let i = 3; i < w - 3; i++) q(i, 20 + y, 1, 1, snow && y < 3 ? "#ffffff" : Math.floor((i - 3) / 5) % 2 ? "#fff8ec" : "#ffd23a"); ball(q, mid, 11, 9, "#ffe04a", 7); q(mid + 8, 10, 3, 2, "#ffe04a"); q(mid - 3, 3, 6, 2, "#5a9a48"); q(mid - 5, 7, 3, 2, "#fffbd0");
    q(5, base - 16, w - 10, 16, "#f4d8a0"); q(5, base - 16, w - 10, 2, "#fff4e0"); for (let i = 9; i < w - 6; i += 6) q(i, base - 14, 1, 14, "#c8a468"); q(11, base - 25, 8, 9, "#fff2a0"); q(12, base - 23, 6, 7, "#ffe04a"); [24, 30].forEach(x => { q(x, base - 21, 4, 5, "#ffe88a"); q(x + 2, base - 24, 1, 4, "#e8485a"); });
  },
  pizza(q, c, w, base, mid, P, snow) {
    q(mid + 5, 4, 8, 18, "#8a4a40"); q(mid + 4, 3, 10, 3, snow ? "#ffffff" : "#b8685a"); for (let y = 16; y < base; y++) { const n = y > base - 12 ? mid - 5 : Math.round((mid - 5) * Math.sqrt(1 - ((base - 12 - y) / (base - 27)) ** 2 || 0)); for (let i = -n; i < n; i++) { const r = y >> 2; q(mid + i, y, 1, 1, shade(y > base - 12 ? "#9a92a4" : "#c86850", (i + 60 + r % 2 * 4) % 8 === 0 || y % 4 === 3 ? -0.32 : (hash((i + 60 + r % 2 * 4) >> 3, r) - 0.5) * 0.25)); } }
    ball(q, mid, base - 18, 9, "#2a1420", 7); q(mid - 9, base - 17, 19, 6, "#2a1420"); q(mid - 7, base - 15, 14, 4, "#e8602a"); q(mid - 4, base - 18, 3, 6, "#ffb02a"); q(mid + 1, base - 17, 3, 5, "#ffd35a"); q(mid - 10, base - 12, 21, 2, "#d8d4e0");
  },
  library(q, c, w, base, mid, P, snow) { hut(q, w, base, "#c8a070", "#4a7a4a", snow, 32); [[10, 0], [w - 21, 1]].forEach(([x, n]) => { q(x, base - 27, 12, 21, "#5a3226"); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) q(x + 1 + i * 2, base - 26 + r * 7 + i % 2, 2, 5 - i % 2, ["#e8485a", "#3a86c8", "#ffc93a", "#7ac04a", "#a070d8"][(i + r * 2 + n) % 5]); }); q(mid - 9, 15, 9, 11, "#fff8ec"); q(mid, 15, 9, 11, "#e8dcc8"); q(mid - 1, 14, 2, 12, "#c8483c"); [18, 21].forEach(y => { q(mid - 7, y, 5, 1, "#8a7a90"); q(mid + 2, y, 5, 1, "#8a7a90"); }); },
  observatory(q, c, w, base, mid, P, snow) {
    for (let y = 34; y < base; y++) for (let i = -19; i < 19; i++) q(mid + i, y, 1, 1, shade("#e4e0ec", -i / 19 * 0.18 + (y === 34 || y === base - 14 ? -0.3 : 0) + (y > base - 4 ? -0.35 : 0))); for (let y = 0; y < 23; y++) { const n = Math.round(21 * Math.sqrt(1 - ((22 - y) / 23) ** 2)); for (let i = -n; i < n; i++) q(mid + i, 12 + y, 1, 1, snow && y < 5 ? "#ffffff" : i > -3 && i < 6 ? "#1d1636" : shade("#5a5aa8", -i / 21 * 0.25 + (y > 19 ? -0.3 : 0.1))); }
    for (let i = 0; i < 14; i++) q(mid - 1 + i, 19 - i, 6, 6, i % 6 === 0 ? "#ffe48a" : "#c8903a"); q(mid + 13, 4, 5, 6, "#a8d8f4"); q(mid - 7, base - 18, 14, 18, "#3a3460"); q(mid - 6, base - 17, 12, 17, "#6a6ab8"); q(mid + 2, base - 9, 2, 2, "#ffd23a"); [[-15, 44], [12, 46], [-13, 60], [13, 62]].forEach(([i, y]) => { q(mid + i, y, 3, 1, "#ffc93a"); q(mid + i + 1, y - 1, 1, 3, "#ffc93a"); });
  },
  spring(q, c, w, base, mid) {
    const h = 58; for (let y = 6; y < h - 4; y++) for (let i = 2; i < w - 2; i++) { const d = Math.hypot((i - mid) / (mid - 3), (y - 31) / 23) + (noise(i / 5, y / 5) - 0.5) * 0.14; if (d > 1) continue; const a = Math.floor(Math.atan2(y - 31, i - mid) * 5); q(i, y, 1, 1, d > 0.76 ? shade("#8a7a80", (hash(a + 20, 2) - 0.5) * 0.6 + (d > 0.95 ? -0.2 : 0.1)) : d > 0.71 ? "#e8fffa" : shade("#58c8c0", noise(i / 6, y / 3) > 0.62 ? 0.35 : 0)); } [[26, 24], [46, 36], [36, 44]].forEach(([x, y]) => { q(x, y, 6, 1, "#e8fffa"); q(x + 2, y + 2, 3, 1, "#e8fffa"); }); q(w - 20, 40, 9, 5, "#fff4e0"); q(w - 20, 42, 9, 1, "#e8485a");
  },
  silo(q, c, w, base, mid, P, snow) {
    for (let y = 22; y < base; y++) for (let i = -15; i < 15; i++) q(mid + i, y, 1, 1, shade("#c8483c", y % 12 === 0 ? 0.5 : -i / 15 * 0.28 - ((i + 30) % 6 === 0 ? 0.14 : 0)));
    for (let y = 4; y < 23; y++) { const r = Math.round(16 * Math.sqrt(1 - ((22 - y) / 19) ** 2)); for (let i = -r; i < r; i++) q(mid + i, y, 1, 1, snow && y < 14 ? "#f4f8ff" : shade("#c8d0dc", -i / 16 * 0.35 + ((i + 32) % 8 === 0 ? -0.2 : 0))); } q(mid - 1, 1, 3, 4, "#ffc93a");
    q(mid - 6, base - 17, 12, 17, "#5a2a22"); q(mid - 5, base - 16, 10, 16, "#fff4e0"); q(mid - 4, base - 15, 8, 14, "#a8382e"); for (let y = 28; y < base - 20; y += 5) { q(mid + 6, y, 5, 1, "#e8e4ee"); } q(mid + 6, 26, 1, base - 44, "#e8e4ee"); q(mid + 10, 26, 1, base - 44, "#e8e4ee");
  },
  shed(q, c, w, base, mid, P, snow) {
    for (let y = 26; y < base; y++) for (let i = 7; i < w - 7; i++) q(i, y, 1, 1, shade("#8a6a54", (i - 7) % 6 === 0 ? -0.32 : (hash(i / 6 | 0, 5) - 0.5) * 0.2 - (y < 31 ? 0.25 : 0)));
    for (let y = 0; y < 22; y++) { const h = Math.round((mid - 3) * Math.sqrt(1 - ((21 - y) / 22) ** 2)); for (let i = -h; i < h; i++) { let k = shade("#8a4ac0", 0.2 - y / 22 * 0.45 - i / mid * 0.12); for (const [u, v, r] of [[-16, 12, 4], [2, 6, 5], [18, 13, 4], [-3, 17, 3]]) if (Math.hypot(i - u, y - v) < r) k = "#f4e4ff"; q(mid + i, 6 + y, 1, 1, snow && y < 6 ? "#ffffff" : k); } }
    q(mid - 7, base - 20, 14, 20, "#3a2028"); q(mid - 6, base - 19, 12, 19, "#a5683c"); q(mid + 2, base - 10, 2, 2, "#ffd23a"); [12, w - 20].forEach(x => { q(x, 36, 8, 8, "#3a2028"); q(x + 1, 37, 6, 6, "#c8a0f0"); }); [[8, 5], [w - 14, 4]].forEach(([x, n]) => { q(x + 1, base - 5, 3, 5, "#f4e4cc"); q(x - 1, base - 8, 7, 4, "#b070e0"); q(x + 1, base - 7, 1, 1, "#ffffff"); });
  },
  stand(q, c, w, base, mid, P, snow) {
    [7, w - 10].forEach(x => bark(c, x, 18, 3, base - 18)); for (let y = 0; y < 16; y++) for (let i = 3; i < w - 3; i++) { const n = Math.floor((i - 3) / 7) % 2; if (y < 13 || (i - 3) % 7 > 0 && (i - 3) % 7 < 6) q(i, 5 + y, 1, 1, snow && y < 4 ? "#ffffff" : shade(n ? "#fff8ec" : "#5a9a48", y < 2 ? 0.2 : y > 11 ? -0.2 : 0)); }
    q(5, base - 20, w - 10, 20, WOOD1); q(5, base - 20, w - 10, 2, WOOD2); for (let i = 5; i < w - 5; i += 7) q(i, base - 18, 1, 18, WOOD3);
    [["#e8303a", 9], ["#f58a1f", 24], ["#8a4ac0", 39]].forEach(([k, x]) => { q(x, base - 23, 12, 5, WOOD3); for (let j = 0; j < 6; j++) { q(x + j % 3 * 4, base - 26 + (j > 2 ? 3 : 0), 4, 3, j % 2 ? shade(k, 0.2) : k); } }); q(mid - 8, base - 13, 16, 8, "#fff4d8"); q(mid - 2, base - 12, 4, 6, "#ffc02a"); q(mid - 1, base - 11, 1, 4, "#b87810");
  },
};
function drawBig(x, b, alpha = 1) {
  const B = BIG[b.k], a = bigArt(b.k, S.season), px = b.x * T - 21, py = (b.y + B.h) * T - a.h + (b.k === "barn" ? 8 : 9), done = b.n / B.hits; x.globalAlpha = alpha;
  if (done >= 1) put(x, a, px, py);
  else {
    // It appears from the ground up as you hammer, with wooden poles all round
    const rows = Math.round(a.height * (0.12 + done * 0.8)); x.drawImage(a, 0, a.height - rows, a.width, rows, snap(px), snap(py) + (a.height - rows) * PX, a.w, rows * PX); scaffold(x, b.x * T, (b.y + B.h) * T, B.w * T, Math.min(a.h - 20, 170));
  }
  x.globalAlpha = 1; if (done < 1) return;
  if (b.k === "windmill") { const cx = px + a.w / 2, cy = py + 96; for (let i = 0; i < 4; i++) { const an = t * 0.7 + i * Math.PI / 2, u = Math.cos(an), v = Math.sin(an); for (let r = 2; r < 30; r++) for (let s = 0; s < (r > 7 ? 7 : 1); s++) { x.fillStyle = s === 0 ? "#7a4a30" : r % 6 === 0 || s === 6 ? "#c8a878" : "#fff4e0"; x.fillRect(snap(cx + (u * r - v * s) * PX), snap(cy + (v * r + u * s) * PX), 4.5, 4.5); } } pdot(x, cx, cy, 9, "#5a3226"); if (S.loaves) symbol(x, "🥖", cx, py - 6 + Math.sin(t * 3) * 3); }
  const got = readyIcon(b.k); if (got) symbol(x, got, px + a.w / 2, py - 6 + Math.sin(t * 3) * 3);
  if (b.k === "spring" || b.k === "pizza") for (let i = 0; i < 5; i++) { const g = (t * 0.3 + i / 5) % 1; pdot(x, px + a.w * (b.k === "pizza" ? 0.68 : 0.25 + i * 0.12) + Math.sin(g * 5 + i) * 6, py + (b.k === "pizza" ? 6 : 70) - g * 60, 5 + g * 8, "rgba(255,255,255," + (0.5 - g * 0.5) + ")"); }
}
function scaffold(x, a, b, w, h) { const r = (i, j, u, v, k) => { x.fillStyle = k; x.fillRect(snap(i), snap(j), snap(u), snap(v)); }; const n = Math.max(1, Math.round(w / 80)); for (let i = 0; i <= n; i++) { const px = a + (w - 9) * i / n; r(px, b - h, 9, h, "#8a5434"); r(px, b - h, 3, h, "#e6b478"); } for (let y = b - h + 24; y < b; y += 54) { r(a - 6, y, w + 12, 9, "#a5683c"); r(a - 6, y, w + 12, 3, "#e6b478"); } }
function drawPlacing(x) { const p = placeSpot(); x.globalAlpha = 0.4; p.cells.forEach(([a, b, ok]) => { x.fillStyle = ok ? "#7ce04a" : "#f03a3a"; x.fillRect(a * T + 3, b * T + 3, T - 6, T - 6); }); drawBig(x, { k: placing.k, x: p.x, y: p.y, n: 99 }, 0.55); x.globalAlpha = 1; }

// The smaller things. Each is drawn as [width, height, how to draw it]
const WOOD1 = "#a5683c", WOOD2 = "#d6a05c", WOOD3 = "#7a4a30";
const SMALL = {
  gate: [18, 20, q => { [1, 14].forEach(x => { q(x, 3, 3, 15, WOOD1); q(x, 3, 1, 15, WOOD2); }); [7, 11, 15].forEach(y => { q(4, y, 10, 2, WOOD2); }); for (let i = 0; i < 9; i++) q(4 + i, 15 - i, 2, 1, WOOD1); q(12, 11, 1, 2, "#ffc93a"); }],
  wall: [18, 18, (q, c) => { for (let y = 5; y < 17; y++) for (let i = 1; i < 17; i++) { const r = Math.floor((y - 5) / 4); q(i, y, 1, 1, shade("#9a96aa", (i + r % 2 * 4) % 8 === 0 || (y - 5) % 4 === 3 ? -0.38 : (hash((i + r % 2 * 4) >> 3, r) - 0.5) * 0.35 + (y < 7 ? 0.3 : 0))); } }],
  scarecrow: [22, 30, q => { q(10, 14, 2, 15, WOOD1); q(1, 13, 20, 2, WOOD2); q(5, 12, 12, 9, "#3a76b8"); q(5, 12, 12, 1, "#7ab0e0"); q(8, 15, 3, 3, "#e8b04a"); q(1, 12, 4, 4, "#e8d070"); q(17, 12, 4, 4, "#e8d070"); q(6, 21, 10, 3, "#e8d070"); q(7, 5, 8, 7, "#f0dca8"); q(8, 7, 1, 2, "#2a1626"); q(13, 7, 1, 2, "#2a1626"); q(9, 10, 4, 1, "#b8483a"); q(4, 4, 14, 2, WOOD3); q(7, 1, 8, 3, WOOD3); q(7, 3, 8, 1, "#c8483c"); }],
  campfire: [20, 20, q => { [[2, 14], [5, 16], [10, 16], [14, 14], [5, 12], [12, 12]].forEach(p => { q(p[0], p[1], 4, 3, "#8a86a4"); q(p[0], p[1], 4, 1, "#c0bccc"); }); q(5, 13, 10, 2, WOOD3); q(7, 5, 6, 9, "#e8602a"); q(6, 8, 8, 5, "#e8602a"); q(8, 7, 4, 7, "#ffb02a"); q(9, 10, 2, 4, "#fff2a8"); q(9, 2, 2, 3, "#e8602a"); }],
  picnic: [28, 22, q => { q(3, 6, 22, 6, "#fff4e8"); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) q(3 + i * 4, 6 + j * 3, 3, 3, "#d8483c"); q(3, 12, 22, 1, "#c8b49c"); [[6, 13], [20, 13]].forEach(p => q(p[0], p[1], 2, 6, WOOD3)); q(1, 15, 26, 3, WOOD1); q(1, 15, 26, 1, WOOD2); q(10, 3, 5, 4, "#c8803c"); q(17, 4, 3, 3, "#e8303a"); }],
  haybale: [22, 18, q => { for (let y = 4; y < 16; y++) for (let i = 2; i < 20; i++) q(i, y, 1, 1, shade("#e0bc50", (hash(i, y) - 0.5) * 0.45 - (y - 8) * 0.03)); q(6, 4, 1, 12, "#a8483c"); q(15, 4, 1, 12, "#a8483c"); }],
  birdbath: [18, 24, q => { q(7, 10, 4, 9, "#a8a4b4"); q(7, 10, 1, 9, "#d8d4e0"); q(4, 19, 10, 3, "#8a86a4"); q(1, 6, 16, 4, "#b8b4c4"); q(1, 6, 16, 1, "#e4e0ec"); q(3, 7, 12, 2, "#5ab0e0"); q(10, 2, 4, 4, "#e8703a"); q(13, 1, 3, 3, "#e8703a"); q(16, 2, 1, 1, "#ffc93a"); }],
  beestatue: [20, 30, q => { q(3, 22, 14, 6, "#8a86a4"); q(3, 22, 14, 1, "#c8c4d4"); q(5, 19, 10, 3, "#a8a4b4"); for (let y = -6; y <= 6; y++) for (let i = -5; i <= 5; i++) if ((i / 5.4) ** 2 + (y / 6.4) ** 2 <= 1) q(10 + i, 13 + y, 1, 1, shade(Math.floor((y + 6) / 3) % 2 ? "#8a6a2a" : "#e8b83a", -i * 0.05)); q(1, 7, 5, 5, "#d8d4e0"); q(14, 7, 5, 5, "#d8d4e0"); q(8, 2, 1, 5, "#8a6a2a"); q(12, 2, 1, 5, "#8a6a2a"); }],
  flag: [20, 32, q => { q(3, 2, 2, 28, WOOD1); q(3, 2, 1, 28, WOOD2); q(3, 1, 2, 2, "#ffc93a"); q(5, 4, 13, 9, "#f0a828"); q(5, 4, 13, 1, "#ffe070"); q(8, 6, 2, 5, "#2e1a2c"); q(12, 6, 2, 5, "#2e1a2c"); }],
  cart: [30, 26, q => { q(3, 10, 22, 8, WOOD1); q(3, 10, 22, 1, WOOD2); [8, 14, 20].forEach(x => q(x, 11, 1, 7, WOOD3)); q(24, 11, 5, 2, WOOD1); for (let i = 0; i < 6; i++) { q(4 + i * 3.5 | 0, 5 + i % 2 * 2, 4, 5, "#5a9a48"); q(4 + i * 3.5 | 0, 3 + i % 2 * 2, 3, 3, ["#ff6f94", "#ffc93a", "#fff4e0", "#a98bf0"][i % 4]); } [7, 19].forEach(x => { for (let y = -4; y <= 4; y++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, y); if (d < 4.6) q(x + 1 + i, 19 + y, 1, 1, d > 3 ? WOOD3 : i === 0 || y === 0 ? WOOD2 : "#4a2a24"); } }); }],
  arch: [24, 38, (q, c) => { [2, 19].forEach(x => { q(x, 10, 3, 27, "#fff4e0"); q(x + 2, 10, 1, 27, "#c8b49c"); }); lumps(c, [[5, 9, 4], [10, 6, 4.5], [15, 6, 4.5], [19, 9, 4], [3, 17, 2.4], [20, 20, 2.4], [3, 26, 2]], ramp("#4c9a38"), 0.4); [[4, 8], [9, 4], [14, 6], [18, 9], [2, 16], [19, 20]].forEach(p => { q(p[0], p[1], 3, 3, "#ff5f8a"); q(p[0], p[1], 1, 1, "#ffc0d0"); }); }],
  brickpath: [16, 16, q => { q(0, 0, 16, 16, "#7a3c34"); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { const x = i * 8 + (j % 2) * 4, a = Math.max(0, x), b = Math.min(16, x + 7); if (b > a) { q(a, j * 4, b - a, 3, shade("#c06850", (hash(i, j) - 0.5) * 0.35)); q(a, j * 4, b - a, 1, "#e09a80"); } } }],
  lamppost: [18, 40, q => { q(8, 12, 2, 25, "#4a4666"); q(8, 12, 1, 25, "#8a86a4"); q(5, 35, 8, 3, "#4a4666"); q(4, 4, 10, 9, "#4a4666"); q(5, 5, 8, 7, "#ffe48a"); q(6, 6, 3, 4, "#fff8d8"); q(3, 2, 12, 2, "#4a4666"); q(7, 0, 4, 2, "#6c6888"); }],
  pumpkinlight: [20, 20, (q, c) => { for (let y = -6; y <= 6; y++) for (let i = -8; i <= 8; i++) if ((i / 8.4) ** 2 + (y / 6.4) ** 2 <= 1) q(10 + i, 11 + y, 1, 1, shade("#f5821f", (Math.abs(i) % 4 === 3 ? -0.25 : 0) - y * 0.03)); q(9, 2, 3, 4, "#5a7a34"); [5, 12].forEach(x => { q(x, 8, 3, 3, "#fff2a0"); q(x + 1, 7, 1, 1, "#fff2a0"); }); q(5, 13, 10, 2, "#fff2a0"); q(7, 13, 2, 1, "#f5821f"); q(11, 14, 2, 1, "#f5821f"); }],
  hammock: [34, 24, q => { [2, 29].forEach(x => { q(x, 3, 3, 19, WOOD1); q(x, 3, 1, 19, WOOD2); }); for (let i = 0; i < 24; i++) { const y = 7 + Math.round(Math.sin(i / 23 * Math.PI) * 7); q(5 + i, y, 1, 5, i % 6 < 3 ? "#ff8fb0" : "#fff4e0"); q(5 + i, y, 1, 1, "#ffd0dc"); } q(7, 7, 5, 4, "#8fd0e8"); }],
  kennel: [26, 26, q => { q(4, 12, 18, 12, "#d6a05c"); for (let i = 4; i < 22; i += 4) q(i, 12, 1, 12, WOOD1); for (let y = 0; y < 11; y++) q(12 - y - 1, 3 + y, 4 + y * 2, 1, shade("#3a86c8", y % 4 === 3 ? -0.3 : 0.08)); q(9, 14, 8, 10, "#2e1a2c"); q(10, 13, 6, 1, "#2e1a2c"); q(11, 8, 4, 2, "#fff4e0"); }],
  birdhouse: [16, 34, q => { q(7, 16, 2, 16, WOOD1); q(7, 16, 1, 16, WOOD2); q(3, 7, 10, 10, "#f0a8b8"); q(3, 7, 2, 10, "#ffd0dc"); for (let y = 0; y < 6; y++) q(7 - y - 1, 2 + y, 4 + y * 2, 1, "#5a9a48"); q(6, 9, 4, 4, "#2e1a2c"); q(7, 14, 2, 1, WOOD3); q(11, 11, 4, 3, "#4a90e0"); q(14, 10, 2, 2, "#4a90e0"); }],
  telescope: [22, 28, q => { for (let i = 0; i < 12; i++) q(3 + i, 13 - i, 5, 5, i % 5 === 0 ? "#ffe48a" : "#c8903a"); q(14, 1, 4, 5, "#a8d8f4"); q(9, 14, 3, 4, "#5c5870"); for (let y = 0; y < 9; y++) { q(10 - Math.round(y * 0.6), 17 + y, 2, 1, WOOD3); q(10 + Math.round(y * 0.6), 17 + y, 2, 1, WOOD3); q(10, 17 + y, 2, 1, WOOD1); } }],
  pinwheel: [20, 30, q => { q(9, 11, 2, 17, "#fff4e0"); q(10, 11, 1, 17, "#c8b49c"); q(9, 2, 5, 7, "#e8485a"); q(11, 9, 7, 5, "#ffc93a"); q(6, 11, 5, 7, "#5ab0e8"); q(2, 6, 7, 5, "#7ac04a"); q(8, 8, 4, 4, "#fff4e0"); q(9, 9, 2, 2, "#e8483c"); }],
  snowman: [22, 32, q => { const b = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) q(x + i, y + j, 1, 1, shade("#f4f8ff", i + j > r ? -0.16 : i + j > 0 ? -0.06 : 0)); }; b(11, 23, 7); b(11, 13, 5); q(6, 6, 10, 2, "#3a3654"); q(8, 1, 6, 6, "#3a3654"); q(8, 5, 6, 1, "#d8483c"); q(9, 11, 1, 2, "#1d1220"); q(13, 11, 1, 2, "#1d1220"); q(11, 13, 4, 1, "#f58a1f"); q(6, 17, 10, 2, "#d8483c"); q(13, 18, 3, 5, "#d8483c"); q(11, 21, 1, 1, "#1d1220"); q(11, 25, 1, 1, "#1d1220"); q(1, 17, 4, 1, WOOD3); q(18, 17, 3, 1, WOOD3); }],
  catstatue: [20, 30, q => { q(3, 23, 14, 5, "#8a86a4"); q(3, 23, 14, 1, "#c8c4d4"); const k = "#b0acbc"; q(6, 12, 8, 11, k); q(5, 17, 10, 6, k); q(5, 5, 10, 8, k); q(5, 2, 3, 4, k); q(12, 2, 3, 4, k); q(5, 5, 2, 17, "#dcd8e4"); q(13, 7, 2, 16, "#8a86a4"); q(7, 8, 2, 1, "#4a4666"); q(11, 8, 2, 1, "#4a4666"); q(9, 10, 2, 1, "#4a4666"); q(15, 14, 2, 8, k); }],
  toadseat: [20, 18, q => { q(6, 9, 8, 7, "#f4e4cc"); q(12, 9, 2, 7, "#d0b498"); for (let y = 0; y < 8; y++) { const h = Math.round(8.5 * Math.sqrt(1 - ((7 - y) / 8) ** 2)); q(10 - h, 2 + y, h * 2, 1, shade("#e03a3a", (3 - y) * 0.06)); } q(5, 5, 3, 2, "#fff4e4"); q(10, 3, 3, 2, "#fff4e4"); q(14, 6, 2, 2, "#fff4e4"); }],
  barrow: [30, 22, q => { q(3, 8, 17, 8, "#4a90b8"); q(3, 8, 17, 1, "#a0d0e8"); q(5, 16, 13, 1, "#2f6a90"); q(19, 9, 9, 2, WOOD1); q(16, 16, 2, 4, WOOD3); for (let y = -3; y <= 3; y++) for (let i = -3; i <= 3; i++) if (i * i + y * y < 12) q(5 + i, 17 + y, 1, 1, i * i + y * y < 3 ? "#b8b4c4" : "#3a3654"); [["#f58a1f", 5], ["#e8303a", 9], ["#5a9a48", 13]].forEach(([k, x]) => { q(x, 4, 5, 5, k); q(x + 1, 4, 2, 1, shade(k, 0.5)); }); }],
  logpile: [28, 24, q => { [[7, 17], [14, 17], [21, 17], [10, 11], [17, 11], [14, 5]].forEach(([x, y]) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const d = Math.hypot(i, j); if (d < 3.7) q(x + i, y + j, 1, 1, d > 2.7 ? "#8a5434" : d > 1.6 ? "#e0b478" : d > 0.8 ? "#c08850" : "#e6c088"); } }); }],
  plantpot: [18, 34, (q, c) => { q(8, 12, 2, 12, "#4c9a38"); q(4, 16, 4, 2, "#8fcc50"); q(10, 19, 4, 2, "#8fcc50"); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i, j), a = Math.atan2(j, i); if (d < 2.8) q(9 + i, 8 + j, 1, 1, "#7a4828"); else if (d < 4.8 + Math.abs(Math.sin(a * 4)) * 1.6) q(9 + i, 8 + j, 1, 1, "#ffc21f"); } q(3, 23, 12, 3, "#e08a58"); q(4, 26, 10, 6, "#c8643c"); q(4, 26, 2, 6, "#e08a58"); }],
  stonepath: [16, 16, q => { [[1, 1, 7, 6], [9, 1, 6, 8], [1, 8, 5, 7], [7, 10, 8, 5]].forEach(([x, y, w, h], i) => { q(x, y, w, h, shade("#b0a8a4", (i % 3 - 1) * 0.12)); q(x, y, w, 1, "#dcd4cc"); q(x, y + h - 1, w, 1, "#7e7680"); }); }],
  woodpath: [16, 16, q => { for (let i = 0; i < 4; i++) { q(0, i * 4, 16, 3, shade("#b98248", (hash(i, 4) - 0.5) * 0.3)); q(0, i * 4, 16, 1, "#dcb078"); q(0, i * 4 + 3, 16, 1, WOOD3); q(1, i * 4 + 1, 1, 1, WOOD3); q(14, i * 4 + 1, 1, 1, WOOD3); } }],
};
const AS_DECO = { hedge: "bush", seat: "bench", flowerbox: "bed", rainbarrel: "barrel" };
// The pinwheel has a second picture with its sails turned, so it looks like it's spinning
SMALL.pinwheel2 = [20, 30, q => { q(9, 11, 2, 17, "#fff4e0"); q(10, 11, 1, 17, "#c8b49c"); for (let i = 0; i < 6; i++) { q(10 + i, 9 - i, 4, 3, "#e8485a"); q(10 + i, 10 + i, 3, 4, "#ffc93a"); q(7 - i, 10 + i, 3, 4, "#5ab0e8"); q(6 - i, 9 - i, 4, 3, "#7ac04a"); } q(8, 8, 4, 4, "#fff4e0"); q(9, 9, 2, 2, "#e8483c"); }];
const smallArt = (k, season) => k === "pinwheel" && Math.floor(t * 5) % 2 ? smallArt("pinwheel2", season) : AS_DECO[k] ? decoArt(AS_DECO[k], season) : psprite("small" + k, SMALL[k][0], SMALL[k][1], c => SMALL[k][2]((...r) => dotpx(c, ...r), c), WALK_ON.includes(k) && k.endsWith("path") ? null : EDGE, k.endsWith("path") ? null : [SMALL[k][0] >> 1, SMALL[k][1] - 3, (SMALL[k][0] >> 1) - 1]);
// Little pictures for the menus: the real thing, squeezed to fit
const fit = (a, c) => { const s = Math.min(1, 17 / a.width, 17 / a.height), w = Math.round(a.width * s), h = Math.round(a.height * s); c.imageSmoothingEnabled = false; c.drawImage(a, (18 - w) >> 1, (18 - h) >> 1, w, h); };
Object.keys(DECOR).forEach(id => ICONS[ITEMS[id].icon] = c => fit(smallArt(id, 0), c));
Object.keys(BIG).forEach(k => { if (k !== "barn") ICONS[BIG[k].icon] = c => fit(bigArt(k, 0), c); });
icon("\ue100", (q, B) => { q(3, 2, 12, 1, WOOD3); q(3, 2, 1, 7, WOOD3); q(14, 2, 1, 7, WOOD3); B(6, 7, 2, 2, "#e8303a"); B(11, 7, 2, 2, "#f58a1f"); q(8, 4, 3, 5, LEAF2); q(2, 9, 14, 7, WOOD1); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) q(2 + i * 2, 9 + j * 2 + i % 2, 1, 1, "#e6b478"); q(2, 9, 14, 1, "#e6b478"); });
icon("🍎", (q, B) => { B(7, 10, 4, 5, "#e0303a"); B(11, 10, 4, 5, "#e0303a"); q(8, 2, 2, 4, WOOD3); q(10, 3, 4, 2, LEAF2); q(5, 7, 2, 2, "#ffc0b8"); });
icon("🥖", q => { for (let i = 0; i < 12; i++) { q(2 + i, 12 - i, 4, 4, "#d08a3c"); q(2 + i, 12 - i, 2, 1, "#f0b868"); } [4, 7, 10].forEach(i => q(i, 13 - i + 2, 3, 1, "#fff0c8")); });
icon("🧀", q => { for (let i = 0; i < 14; i++) q(2 + i, 9 - Math.floor(i / 3), 1, 7 + Math.floor(i / 3), "#ffc93a"); q(2, 9, 14, 1, "#ffe68a"); [[4, 11, 3, 2], [10, 12, 3, 3], [12, 8, 2, 2]].forEach(r => q(...r, "#d89a18")); });
icon("🍋", q => { q(4, 4, 9, 12, "#fff2a0"); q(4, 7, 9, 9, "#ffe04a"); q(5, 5, 1, 9, "#ffffff"); q(6, 8, 3, 3, "#ffffff"); q(9, 11, 3, 3, "#fff8d0"); q(10, 0, 2, 7, "#e8485a"); q(12, 3, 4, 4, "#ffd23a"); });
icon("🍕", q => { for (let y = 0; y < 13; y++) { const n = 7 - Math.floor(y * 0.55); q(9 - n, 4 + y, n * 2, 1, "#ffc93a"); } q(1, 2, 16, 3, "#c8803c"); q(1, 2, 16, 1, "#e8b068"); [[5, 6], [10, 6], [8, 10]].forEach(p => { q(p[0], p[1], 3, 3, "#d8382c"); q(p[0], p[1], 1, 1, "#ff8a78"); }); q(8, 6, 1, 2, "#4c9a38"); q(6, 10, 1, 1, "#4c9a38"); });
icon("♨", q => { q(3, 11, 12, 5, "#58c8c0"); q(2, 12, 14, 3, "#58c8c0"); q(5, 12, 5, 1, "#e8fffa"); [5, 9, 13].forEach((x, i) => { q(x, 7, 1, 2, "#dcd4e0"); q(x - 1, 4, 1, 3, "#dcd4e0"); q(x, 2 - i % 2, 1, 2, "#dcd4e0"); }); });
