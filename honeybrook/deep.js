// Seven more blades, and Thornfang Deep: the most dangerous mine in the valley, where Boaz hid the Fire Scythe.

// ================= More blades. You keep every one you get, and carry one at a time =================
thing("thorn", "Black Thorn", 55, q => { for (let i = 0; i < 12; i++) { const w = 1 + (i >> 2); q(13 - i, 2 + i, w + 1, w, i % 3 ? "#5a2a4a" : "#8a4a72"); } q(13, 2, 1, 1, "#ffc0e0"); q(3, 13, 5, 3, "#3a1a30"); });
const QUICK = 5, FROST = 6, BREAKER = 7, MOONLIT = 8, STORM = 9, NIGHTTHORN = 10, SCYTHE = 11;
const BLADE_NOTES = { 5: "Swings twice as fast", 6: "Freezes monsters for a moment", 7: "Smashes rocks as well", 8: "Gives you 5 health for every monster you beat", 9: "Lightning jumps to a second monster", 10: "Boaz's second-best blade. It only wakes up in Thornfang Deep", 11: "Hits all the way round you, and sets monsters on fire" };
SWORDS.push(["Quill Rapier", 11, "#e0c098", "#fff8e8"], ["Frostbite Blade", 19, "#7ac8f0", "#f0fcff"], ["Bone Breaker", 28, "#e8dcc0", "#ffffff"], ["Moonlight Sabre", 32, "#a8b4ff", "#f4f4ff"], ["Stormcaller", 45, "#5a7af0", "#ffe85a"], ["Nightthorn", 46, "#5a2a6a", "#e87ac8"], ["Fire Scythe", 85, "#ff6a1a", "#ffe85a"]);
SWORD_COST[QUICK] = { coins: 1500, quill: 8, copperbar: 3 }; SWORD_COST[FROST] = { coins: 5000, silverbar: 6, wispdust: 10 }; SWORD_COST[BREAKER] = { coins: 12000, oldbone: 20, starbar: 4 }; SWORD_COST[MOONLIT] = { coins: 18000, moonstone: 1, crystal: 3, starbar: 6 }; SWORD_COST[STORM] = { coins: 40000, bottledstorm: 2, starbar: 12, thorn: 10 };
for (let i = 5; i < SWORDS.length; i++) {
  const [name, , k, hi] = SWORDS[i], thin = i === QUICK, fat = i === BREAKER;
  thing("sword" + i, name, 0, i === SCYTHE ? q => {
    for (let j = 0; j < 13; j++) q(4 + (j >> 1), 16 - j, 2, 1, j % 4 === 3 ? "#8a5230" : "#4a2a24"); [[9, 1], [8, 2], [6, 3], [4, 4], [3, 5], [2, 6], [1, 8]].forEach(([x, y], n) => q(x, y, n < 2 ? 7 - n : 5, 2, n % 2 ? "#ff5a1a" : "#ff8a2a")); q(9, 1, 7, 1, "#ffe85a"); q(3, 5, 3, 1, "#ffe85a"); q(1, 9, 1, 3, "#ffd63a"); q(15, 0, 2, 3, "#fff8c0"); q(13, 4, 1, 2, "#ff8a2a"); q(6, 7, 1, 2, "#ffb03a"); q(9, 4, 3, 3, "#ffd63a");
  } : q => {
    for (let j = 0; j < 10; j++) { const n = thin ? 1 : fat ? 3 : 2; q(6 + j, 11 - j, n, n, k); q(6 + j, 11 - j, 1, 1, hi); if (i === NIGHTTHORN && j % 3 === 1) { q(5 + j, 9 - j, 1, 2, "#8a4a9a"); q(8 + j, 12 - j, 2, 1, "#8a4a9a"); } if (i === STORM && j % 3 === 0) q(7 + j, 10 - j, 2, 1, "#ffe85a"); if (i === FROST && j % 4 === 2) q(8 + j, 12 - j, 1, 1, "#ffffff"); }
    const g = { 5: "#5a86c8", 6: "#3a6ab0", 7: "#8a7a60", 8: "#5a4a9a", 9: "#ffc93a", 10: "#2a1a34" }[i]; q(3, 9, 6, 2, g); q(6, 10, 2, 5, g); q(2, 14, 3, 2, "#4a2a24"); q(3, 13, 3, 2, "#4a2a24"); if (i === MOONLIT) { q(14, 0, 3, 3, "#fff8c0"); q(15, 0, 1, 1, "#a8b4ff"); }
  }, { about: BLADE_NOTES[i] + ". Hold it and press Space", weapon: i + 1 });
}
function blades() { if (!S.blades) { S.blades = {}; if (S.sword != null) for (let i = 0; i <= S.sword; i++) S.blades[i] = 1; } if (S.sword >= 0 && S.sword != null) S.blades[S.sword] = 1; return S.blades; }
// How hard a blade hits, and Nightthorn's secret
const powerIn = (n, kind) => n === NIGHTTHORN && kind !== "bramble" ? 18 : SWORDS[n][1], bladeDmg = n => powerIn(n, cave && cave.kind);
const bestBlade = kind => Object.keys(blades()).map(Number).sort((a, b) => powerIn(b, kind) - powerIn(a, kind))[0];
function carryBlade(n) { S.sword = n; const at = S.inv.findIndex(s => ITEMS[s.id].weapon), me2 = { id: "sword" + n, n: 1 }; if (at >= 0) S.inv.splice(at, 1, me2); else S.inv.unshift(me2); S.inv = S.inv.filter(s => !ITEMS[s.id].weapon || s === me2); drawBar(); }
function getSword(n) {
  const now = swordNow(); if (blades()[n] && now >= 0) { const c = 1000 * Math.min(n, 8); coins(c); return c.toLocaleString() + " coins"; }
  S.blades[n] = 1; if (now < 0 || bladeDmg(n) > bladeDmg(now)) carryBlade(n); return SWORDS[n][0];
}
const bladeInfo = (n, kind) => powerIn(n, kind) + " damage" + (BLADE_NOTES[n] ? ". " + BLADE_NOTES[n] : "");
const bladePick = (kind, again) => { const mine2 = Object.keys(blades()).map(Number).sort((a, b) => powerIn(b, kind) - powerIn(a, kind)); return mine2.length < 2 ? "" : "<h3>Your blades</h3><div class='rows'>" + mine2.map(n => row(ITEMS["sword" + n].icon, SWORDS[n][0], bladeInfo(n, kind), n === swordNow() ? "⭐ Carrying" : btn("Carry", () => { carryBlade(n); sfx.pop(); again(); }))).join("") + "</div>"; };
function swordRows() {
  const own = blades(), can = SWORD_COST.map((c, i) => [c, i]).filter(([c, i]) => c && !own[i]).sort((a, b) => SWORDS[a[1]][1] - SWORDS[b[1]][1]), one = Object.keys(own).length < 2 && swordNow() >= 0 ? "<h3>Your blade</h3><div class='rows'>" + row(ITEMS["sword" + swordNow()].icon, SWORDS[swordNow()][0], bladeInfo(swordNow()), "⭐") + "</div>" : "";
  return bladePick("", DOORS.smith) + one + (can.length ? "<h3>Blades Boaz can make</h3><div class='rows'>" + can.map(([c, i]) => row(ITEMS["sword" + i].icon, SWORDS[i][0], bladeInfo(i) + ". " + priceText(c), btn("Make", () => { if (pay(c)) { getSword(i); playJingle(); store(); DOORS.smith(); } }, "", !canPay(c)))).join("") + "</div>" : "") + (own[SCYTHE] ? "" : "<p><small>Boaz mutters something about his strongest blade. “It's not for sale. It's not even <i>here</i>.”</small></p>");
}
// What the special ones do when they hit
function bladeExtra(g, n, dmg) {
  if (!cave || mirror()) return; const alive = g.hp > 0; if (n === MOONLIT && !alive && !byPal) heal(5); if (n === FROST && alive && !g.boss) { g.stun = 0.8; g.vx = g.vy = 0; g.cold = 0.8; } if (n === SCYTHE && alive && !g.shield && g.boss !== "hollow") { g.burn = 3; g.burnT = 0.5; }
  if (n === STORM) { const o = cave.foes.filter(o => o !== g && !o.shield && Math.hypot(o.x - g.x, o.y - g.y) < 4.2).sort((a, b) => Math.hypot(a.x - g.x, a.y - g.y) - Math.hypot(b.x - g.x, b.y - g.y))[0]; if (o) { (cave.bolts = cave.bolts || []).push({ a: [g.x, g.y - 0.6], b: [o.x, o.y - 0.6], life: 0.18 }); playNoise(0, 0.12, 5000, 1500, 0.1); hitFoe(o, dmg * 0.5, 0, 0); } }
}
function bladeSwipe(n, f, dx, dy) {
  const at = [[0, 0], [dy, dx], [-dy, -dx]].map(([a, b]) => [f.x + a, f.y + b]); if (n === SCYTHE) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) at.push([Math.floor(me.x) + i, Math.floor(me.y) + j]);
  at.forEach(([x, y]) => { const k = key(x, y), o = cave.objs[k]; if (!o) return; if (o.k === "briar") { delete cave.objs[k]; playNoise(0, 0.1, 3000, 800, 0.12); bits({ x, y }, "#7a3a5a"); if (Math.random() < 0.15) giveLoose("thorn"); } else if (o.k === "rock" && n === BREAKER) breakRock(k, o, { x, y }); });
}

// ================= Thornfang Deep =================
const DEEP_FLOOR = 25, DEEP = { x: 110, y: 45, w: 7, h: 3 };
CAVES.bramble = { name: "Thornfang Deep", ...DEEP, out: [113.5, 48.6], ores: ["star", "silver", "emberstone", "ruby", "star", "crystal", "sapphire", "mystery", "crystal"], hint: "<b>EXTREMELY DANGEROUS!</b> Everything in here is much stronger than in any other mine. Brambles prickle, but you can cut them. Look for Boaz's old notes on floors 5, 10, 15 and 20." };
THEMES.thorn = { name: "Tangled Dark", g: "#54445e", w: "#30233e", glow: "#ff5a9a", foes: ["briarblob", "thornback", "nightbat", "knight", "lostflame", "creeper", "thornback"] };
ROCK_COLS.thorn = ["#1e1628", "#3a2c48", "#584468", "#7a628a", "#a88ab4"]; BOSSES.bramble = ["The Bramble King", DEEP_FLOOR, 9000, "#6a2a5a", "#ff7ac0"];
const DEEP_PATH = Array.from({ length: 10 }, (_, i) => [113 + i, 48]); DEEP_PATH.forEach(([x, y]) => { map[y][x] = "p"; });
SIGNS.push([121, 47, "💀 DANGER! Thornfang Deep · ⬅ Turn back! Really. Turn back."]);
Object.assign(FOES, {
  briarblob: { name: "Briar Blob", look: "blob", k: "#a8387a", hp: 18, dmg: 10, sp: 4.2, go: "hop", drop: [["goo", 0.8], ["thorn", 0.3]] }, thornback: { name: "Thornback", look: "thornback", k: "#6a3a5a", hp: 20, dmg: 12, sp: 5.6, go: "charge", drop: [["thorn", 0.6], ["silver", 0.3]] },
  nightbat: { name: "Night Bat", look: "bat", k: "#3a2c5a", hp: 12, dmg: 10, sp: 4, go: "fly", drop: [["batwing", 0.8]] }, knight: { name: "Bramble Knight", look: "knight", k: "#8a9a7a", hp: 26, dmg: 13, sp: 2.9, go: "walk", drop: [["oldbone", 0.8], ["thorn", 0.4], ["starbar", 0.04]] },
  lostflame: { name: "Lost Flame", look: "wisp", k: "#ff8a3a", hp: 15, dmg: 12, sp: 2.2, go: "ghost", drop: [["ash", 0.8], ["emberstone", 0.12]] }, creeper: { name: "Creepvine", look: "creeper", k: "#4a7a3a", hp: 17, dmg: 11, sp: 3.6, go: "hide", drop: [["thorn", 0.7], ["fibre", 0.8]] },
});
Object.assign(FOE_LOOK, {
  thornback(q, k, f) { FOE_LOOK.beetle(q, k, f); [[4, 9], [8, 6], [12, 5], [16, 7]].forEach(([x, y]) => { q(x, y, 2, 4, "#e8a0c8"); q(x, y - 1, 1, 1, "#ffffff"); }); q(21, 16, 2, 2, "#ff3a5a"); },
  knight(q, k, f) { FOE_LOOK.bones(q, "#d8d0c0", f); q(8, 1, 12, 5, k); q(8, 1, 12, 1, shade(k, 0.4)); q(8, 5, 3, 6, k); q(17, 5, 3, 6, k); q(13, 0, 2, 2, "#e83a6a"); q(8, 12, 12, 7, shade(k, -0.2)); q(8, 12, 12, 1, shade(k, 0.3)); q(13, 13, 2, 5, "#7a2a4a"); q(12, 7, 1, 1, "#ff3a5a"); q(16, 7, 1, 1, "#ff3a5a"); q(22, 8 - f, 2, 12, "#c8d0dc"); q(21, 18 - f, 4, 1, "#5a3226"); },
  creeper(q, k, f) { [[6, 14], [18, 13], [12, 8]].forEach(([x, y], i) => { for (let j = 0; j < 12; j++) q(x + Math.round(Math.sin(j / 2 + i + f) * 2), y + j, 2, 1, j % 3 ? k : shade(k, -0.3)); q(x - 2, y + 4, 2, 1, "#e8a0c8"); }); ball(q, 13, 14, 6, shade(k, -0.15), 6); q(9, 12, 3, 3, "#ffe04a"); q(15, 12, 3, 3, "#ffe04a"); q(10 + f, 13, 1, 2, "#1d1220"); q(16 + f, 13, 1, 2, "#1d1220"); q(9, 17, 9, 2, "#2a1020"); [10, 13, 16].forEach(x => q(x, 17, 1, 1, "#fff")); q(11, 6, 5, 3, "#e8387a"); q(13, 5, 1, 1, "#ffc0e0"); },
});
["briarblob", "thornback", "nightbat", "knight", "lostflame", "creeper"].forEach(id => { const c = chr(nextIcon++); FOES[id].icon = c; ICONS[c] = g => fit(foeArt(id, 0, 1), g); });
buildable("x", "trophy_bramble", "Bramble King Trophy", "You beat the Bramble King!", {}, 22, 28, q => trophyDraw(q, "#a8387a")); delete MAKE.x;
CAVE_SOLID.push("briar", "hstone", "bnote");

// ================= Boaz's kit bag: special gear that only works down here =================
const BOAZ_KIT = {
  armour: ["Ironbark Armour", "Monsters in Thornfang Deep hurt you a quarter less", q => { q(4, 3, 10, 12, "#7a5434"); q(2, 3, 3, 5, "#94683e"); q(13, 3, 3, 5, "#94683e"); q(7, 3, 4, 2, "#2e1a24"); [5, 8, 11].forEach((x, i) => q(x, 6 + i % 2, 1, 8, "#54361f")); q(4, 9, 10, 1, "#c8d0dc"); q(8, 8, 2, 3, "#ffc93a"); q(4, 14, 10, 1, "#c8d0dc"); q(3, 3, 2, 1, "#c89058"); q(12, 5, 2, 1, "#6cc83c"); }],
  boots: ["Thornproof Boots", "Brambles can't prickle you any more", q => { [2, 10].forEach(x => { q(x, 4, 4, 9, "#6a4030"); q(x, 12, 6, 3, "#6a4030"); q(x, 15, 6, 1, "#2e1a24"); q(x, 4, 4, 2, "#c8d0dc"); q(x + 4, 12, 2, 2, "#c8d0dc"); q(x + 1, 7, 2, 1, "#ffc93a"); q(x + 1, 9, 2, 1, "#ffc93a"); }); }],
  lantern: ["Ember Lantern", "Lights up much more of Thornfang Deep", q => { q(6, 1, 6, 1, "#c8d0dc"); q(5, 2, 1, 3, "#c8d0dc"); q(12, 2, 1, 3, "#c8d0dc"); q(4, 5, 10, 2, "#4a4258"); q(5, 7, 8, 7, "#ff8a2a"); q(6, 8, 6, 5, "#ffd63a"); q(8, 9, 2, 3, "#fffbd0"); q(5, 7, 1, 7, "#4a4258"); q(12, 7, 1, 7, "#4a4258"); q(4, 14, 10, 2, "#4a4258"); }],
  charm: ["Second-Chance Charm", "Once a day in Thornfang Deep, it saves you from being knocked out", q => { q(4, 1, 1, 5, "#d8a040"); q(13, 1, 1, 5, "#d8a040"); q(5, 5, 2, 2, "#d8a040"); q(11, 5, 2, 2, "#d8a040"); q(5, 7, 8, 5, "#e8485a"); q(4, 8, 10, 3, "#e8485a"); q(6, 12, 6, 1, "#e8485a"); q(7, 13, 4, 1, "#e8485a"); q(8, 14, 2, 1, "#e8485a"); q(8, 7, 2, 1, "#a82a40"); q(5, 8, 2, 2, "#ffb0b8"); }],
};
Object.entries(BOAZ_KIT).forEach(([id, [name, about, draw]]) => thing("kit_" + id, name, 0, draw, { about, keep: true }));
const kit = id => !!(S.kit && S.kit[id]), kitOn = id => kit(id) && place === "cave" && !!cave && cave.kind === "bramble", kitGlow = () => kitOn("lantern") ? 150 : 0;
const kitIcon = id => ITEMS["kit_" + id].icon, charmReady = () => kit("charm") && S.charmDay !== today();
const kitRows = () => S.kit ? "<h3>Boaz's gear</h3><div class='rows'>" + Object.keys(BOAZ_KIT).filter(kit).map(id => row(kitIcon(id), BOAZ_KIT[id][0], BOAZ_KIT[id][1], id === "charm" && !charmReady() ? "💤 Tomorrow" : "⭐ On")).join("") + "</div>" : "";
const KIT_PAGES = () => [
  [kitIcon("armour"), "Boaz's kit bag", "“And you're <b>not</b> going down there in your farm clothes,” says Boaz, and he opens a big leather bag. Out comes the <b>Ironbark Armour</b>. “Tough as an old oak. You'll hardly feel the little ones.”"],
  [kitIcon("boots"), "Boots and a light", "“<b>Thornproof Boots</b>, so the brambles can't get you. And my <b>Ember Lantern</b> " + kitIcon("lantern") + ". There's a real spark from the Fire Scythe inside it.”"],
  [kitIcon("charm"), "The Second-Chance Charm", "He goes quiet, and hangs a little red heart round your neck. “My gran gave me this. If a monster knocks you flat, it'll pick you up again. <b>But only once a day.</b> And here are three Healing Tonics.”"],
];
function getKit() { S.kit = {}; Object.keys(BOAZ_KIT).forEach(id => S.kit[id] = 1); give("tonic", 3, true); toast("🎒 You put on <b>Boaz's gear</b>! It works in Thornfang Deep."); }
// Anyone who met Boaz before he packed the bag gets it the next time they come by
function kitGift() { story([["🔨", "Wait for me!", "Boaz comes puffing through the trees with a big bag on his back. “There you are! I couldn't sleep for worrying. I've brought you some proper gear.”"], ...KIT_PAGES()], () => { getKit(); playJingle(); store(); liftPanel("bramble"); }); }
function charmSaves() { if (!kitOn("charm") || !charmReady()) return false; S.charmDay = today(); S.hp = Math.round(maxHp() / 2); me.safe = 3; playJingle(); heartsAt(me.x, me.y - 1); store(); toast(kitIcon("charm") + " The <b>Second-Chance Charm</b> glows, and you jump back up! It needs to rest until tomorrow."); return true; }

// Boaz meets you at the entrance, the very first time
function deepGift() {
  story([
    ["🔨", "Somebody's here", "Boaz is sitting on a root by the dark hole, out of breath. “I <b>knew</b> you'd find it in the end,” he says. “This is Thornfang Deep. It's the most dangerous place I've ever been.”"],
    [ITEMS["sword" + SCYTHE].icon, "The Fire Scythe", "“When I was young and daft, I made a blade that never stops burning. <b>The Fire Scythe.</b> My strongest ever. It frightened me. So I carried it to the very bottom, and I hid it. Then the brambles grew… and other things.”"],
    [ITEMS["sword" + NIGHTTHORN].icon, "His second-best blade", "He puts something long and dark into your hands. “This is <b>Nightthorn</b>, my second best. It's sleepy up here, but it wakes up down there, close to the scythe.”"],
    ...KIT_PAGES(),
    ["📜", "Four old notes", "“I left notes on floors <b>5, 10, 15 and 20</b>, so I'd remember which stone I hid it under. Read them all! And take food. <b>Lots</b> of food. If you want company, just ask me, and I'll come with you.”"],
  ], () => { S.deepMet = 1; getKit(); blades()[NIGHTTHORN] = 1; carryBlade(NIGHTTHORN); choose(5 + S.inv.findIndex(s => s.id === "sword" + NIGHTTHORN)); playJingle(); store(); toast("You got <b>Nightthorn</b>, Boaz's second-best blade!"); liftPanel("bramble"); });
}
// Under one of five stones. Each note rules out one of the others
const HIDE_STONES = [["Moon", "#c8d8ff"], ["Star", "#ffe85a"], ["Leaf", "#7ae07a"], ["Skull", "#f4ecdc"], ["Crown", "#ffb03a"]];
const NOTE_SAYS = { Moon: "I nearly put it under the <b>Moon</b>, but the owls were watching.", Star: "Not the <b>Star</b>. Far too obvious. Even Quill would look there.", Leaf: "The <b>Leaf</b> stone was damp. Fire and damp don't mix.", Skull: "The <b>Skull</b> gave me the creeps. I left it well alone.", Crown: "The King likes to sit on the <b>Crown</b> stone. I wasn't going to ask him to move!" };
const NOTE_FLOORS = [5, 10, 15, 20]; function hidingPlace() { if (S.scytheAt == null) S.scytheAt = Math.floor(Math.random() * 5); return S.scytheAt; }
const noteStone = i => HIDE_STONES.map(s => s[0]).filter((s, j) => j !== hidingPlace())[i], noteText = i => "“" + NOTE_SAYS[noteStone(i)] + "”";
const deepNotes = () => (S.deepNotes || []).length ? "<h3>Boaz's notes</h3>" + S.deepNotes.slice().sort().map(i => "<p>📜 " + noteText(i) + "</p>").join("") : "";
function readNote(k) { const i = cave.objs[k].i; S.deepNotes = S.deepNotes || []; if (!S.deepNotes.includes(i)) S.deepNotes.push(i); delete cave.objs[k]; sfx.pop(); store(); panel("<h2>📜 Boaz's old note</h2><p>The paper is burnt at the edges.</p><p>" + noteText(i) + "</p><p><small>That's " + S.deepNotes.length + " of 4. You can read them again at the lift.</small></p>" + closeBtn("Hmm…")); }
function lookUnder(k) {
  const o = cave.objs[k], [name] = HIDE_STONES[o.v]; delete cave.objs[k]; playCrunch(); const [x, y] = k.split(",").map(Number); bits({ x, y }, "#a88ab4");
  if (o.v !== hidingPlace()) { for (let i = 0; i < 3; i++) addFoe(pick(["knight", "thornback", "lostflame"]), 1); me.safe = Math.max(me.safe, 0.8); toast("💀 Nothing under the " + name + " stone… except <b>monsters!</b>"); return; }
  Object.keys(cave.objs).forEach(k2 => { if (cave.objs[k2].k === "hstone") delete cave.objs[k2]; }); if (palHere()) send({ scythe: 1 }); getSword(SCYTHE); carryBlade(SCYTHE); S.hp = null; me.safe = 3; playJingle(); store();
  story([["🔥", "Something warm", "You push the " + name + " stone over. A line of orange light runs round the whole cave. The brambles hiss, and curl away."], [ITEMS["sword" + SCYTHE].icon, "THE FIRE SCYTHE!", "It's been burning down here all this time, waiting. It's as light as a feather, and it <b>doesn't burn you at all</b>."], ["🔨", "Boaz's strongest blade", "It hits <b>everything around you</b> at once, and sets monsters on fire. All your health is back too. Go and show Boaz. He's going to need a sit down."]], () => {});
}
// Everything that's only on these floors
function deepRoom(floor, boss, { objs, open, shut, home0, spot, fixedIn, sx, sy }) {
  const wall = (o, min) => { for (let i = 0; i < 30; i++) { const p = spot(min); if (!p) return; const k = key(...p); shut.add(k); if (allJoined(open, shut, home0)) { objs[k] = o; return; } shut.delete(k); } };
  const i = NOTE_FLOORS.indexOf(floor); if (i >= 0 && !(S.deepNotes || []).includes(i)) fixedIn(sx - 2, sy, { k: "bnote", i });
  if (!boss) for (let n = 0; n < 16; n++) wall({ k: "briar" }, 3); if (floor === DEEP_FLOOR && !boss && !blades()[SCYTHE]) HIDE_STONES.forEach((s, v) => wall({ k: "hstone", v }, 4));
}
function deepStones() { if (blades()[SCYTHE]) return; const cx = cave.w >> 1, cy = (cave.h >> 1) + 1; HIDE_STONES.forEach((s, v) => { let x = cx - 6 + v * 3, y = cy; if (Math.hypot(x + 0.5 - me.x, y + 0.5 - me.y) < 1.3) y += 2; cave.objs[key(x, y)] = { k: "hstone", v }; }); }
function kingBeaten(prize) { deepStones(); panel("<h2>👑 You beat the Bramble King!</h2><p>He creaks. He cracks. Then he falls into a great heap of twigs, and one little pink flower opens on the top.</p><p><b>" + prize + "</b></p>" + (blades()[SCYTHE] ? "" : "<p>The ground rumbles… and <b>five old stones</b> push up through the floor. One of them feels warm.</p>") + closeBtn("Hooray!")); }
function thornRing(g) { cave.shots = cave.shots || []; const n = g.hp < g.max / 2 ? 14 : 9, a0 = rnd(0, 6.28); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283; cave.shots.push({ x: g.x, y: g.y - 0.4, vx: Math.cos(a) * 4.6, vy: Math.sin(a) * 4.6, life: 3 }); } }
function deepAction(o, k) { return o.k === "bnote" ? ["Read the old note", () => readNote(k)] : o.k === "hstone" ? ["Look under the " + HIDE_STONES[o.v][0] + " stone", () => lookUnder(k)] : o.k === "briar" ? ["Touch the brambles", () => toast("🌿 Ouch! Cut them with your blade instead.")] : null; }
function deepTick(dt) {
  if (cave.bolts) cave.bolts = cave.bolts.filter(b => (b.life -= dt) > 0);
  for (const g of cave.foes.slice()) { if (g.cold > 0) g.cold -= dt; if (!(g.burn > 0) || mirror()) continue; g.burn -= dt; if ((g.burnT -= dt) <= 0) { g.burnT = 0.5; const n = Math.round(rnd(8, 13)); g.hp -= n; floatNum(g.x + 0.3, g.y - 1.2, "" + n, "#ff9a2a"); if (g.hp <= 0) { endFoe(g); if (!cave || panelOpen) return; } } }
  if (cave.kind === "bramble" && me.safe <= 0 && !kitOn("boots")) { const mx = Math.floor(me.x), my = Math.floor(me.y); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const o = cave.objs[key(mx + i, my + j)]; if (!o || o.k !== "briar") continue; const dx = me.x - (mx + i + 0.5), dy = me.y - (my + j + 0.5); if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.83) { const d = Math.hypot(dx, dy) || 1; hurtMe(9, dx / d, dy / d); tip("briar", "Ouch, brambles! Cut them down with your blade."); return; } } }
}

// ================= What it looks like =================
function deepArt(k, o) {
  if (k === "briar") return psprite("briar", 20, 20, c => { const q = (...r) => dotpx(c, ...r); for (let n = 0; n < 5; n++) for (let i = 0; i < 18; i++) { const y = 10 + Math.round(Math.sin(i / 2.6 + n * 1.7) * (3 + n)); q(1 + i, y + (n % 3) - 1, 2, 2, n % 2 ? "#6a3a5a" : "#3f2440"); if ((i + n * 3) % 6 === 0) { q(1 + i, y - 2, 1, 2, "#e8a0c8"); } } [[5, 6], [13, 12]].forEach(([x, y]) => { q(x, y, 3, 3, "#e8387a"); q(x + 1, y + 1, 1, 1, "#ffe04a"); }); }, "#1a0e1c", [10, 17, 8]);
  if (k === "bnote") return psprite("bnote", 18, 22, c => { const q = (...r) => dotpx(c, ...r); q(7, 8, 4, 13, "#6a4030"); q(1, 2, 16, 12, "#e8d0a0"); q(1, 2, 16, 1, "#fff4d8"); q(15, 11, 2, 3, "#3a2020"); q(1, 2, 2, 2, "#5a3020"); [5, 7, 9].forEach((y, i) => q(4, y, 10 - i * 2, 1, "#7a5a40")); q(8, 1, 2, 2, "#e8485a"); }, EDGE, [9, 20, 6]);
  if (k === "hstone") return psprite("hstone" + o.v, 22, 32, c => { const q = (...r) => dotpx(c, ...r), g = HIDE_STONES[o.v][1]; for (let y = 0; y < 28; y++) { const n = y < 5 ? 5 + y : 9 + (y > 24 ? 1 : 0); for (let i = -n; i < n; i++) q(11 + i, 3 + y, 1, 1, shade("#6a5a7a", (hash((i + 20) >> 1, y >> 1) - 0.5) * 0.35 - i * 0.02)); }
    [q => { ball(q, 11, 15, 5, g); ball(q, 13, 13, 4, "#54466a"); }, q => { q(10, 9, 2, 12, g); q(5, 13, 12, 3, g); q(7, 11, 8, 7, g); q(6, 19, 3, 2, g); q(13, 19, 3, 2, g); }, q => { ball(q, 11, 14, 4, g, 6); q(11, 10, 1, 13, "#2a6a3a"); }, q => { ball(q, 11, 13, 5, g); q(8, 17, 7, 4, g); q(8, 12, 2, 3, "#2a1a34"); q(13, 12, 2, 3, "#2a1a34"); [9, 11, 13].forEach(x => q(x, 19, 1, 2, "#2a1a34")); }, q => { q(5, 14, 13, 6, g); [5, 10, 16].forEach(x => q(x, 10, 2, 5, g)); q(10, 16, 3, 2, "#e8303a"); }][o.v](q); }, EDGE, [11, 30, 10]);
  return null;
}
const kingArt = f => psprite("bramking" + f, 72, 66, c => {
  const q = (...r) => dotpx(c, ...r), up = f ? 2 : 0; for (let n = 0; n < 9; n++) { const a = -2.7 + n * 0.68; for (let i = 0; i < 17; i++) q(Math.round(36 + Math.cos(a + i * 0.03) * (16 + i)), Math.round(38 + up + Math.sin(a + i * 0.05) * (13 + i * 0.7)), 3, 3, i % 4 === 3 ? "#e8a0c8" : i % 2 ? "#5a2a4a" : "#3a1a34"); }
  for (let y = 0; y < 44; y++) { const n = Math.round(24 * Math.sqrt(1 - ((y - 24) / 25) ** 2)); for (let i = -n; i < n; i++) q(36 + i, 17 + y + up, 1, 1, shade("#5a2a4a", (noise((i + 40) / 4 + y / 5, y / 4) - 0.5) * 0.9 - i * 0.006 - (y - 20) * 0.006)); }
  for (let n = 0; n < 5; n++) for (let i = 0; i < 40; i++) { const y = Math.round(26 + n * 7 + Math.sin(i / 5 + n * 2) * 3) + up; if (Math.hypot((i - 20) / 21, (y - 41) / 22) < 1) { q(16 + i, y, 1, 2, n % 2 ? "#7a3a62" : "#2e142a"); if ((i + n * 4) % 9 === 0) q(16 + i, y - 2, 1, 2, "#f0b0d8"); } }
  [[24, 1], [41, -1]].forEach(([x, s]) => { q(x, 33 + up, 9, 7, "#1a0a18"); q(x + 1, 34 + up, 7, 5, "#ff3a6a"); q(x + 3, 35 + up, 3, 3, "#ffe0a0"); q(x + (s > 0 ? 3 : 0), 31 + up, 6, 2, "#1a0a18"); }); q(26, 47 + up, 21, 6, "#1a0a18"); for (let i = 0; i < 5; i++) { q(27 + i * 4, 47 + up, 2, 3, "#f4e8d8"); q(29 + i * 4, 50 + up, 2, 3, "#f4e8d8"); }
  q(22, 14 + up, 28, 6, "#8a7a3a"); q(22, 14 + up, 28, 1, "#e8d87a"); [22, 28, 35, 42, 47].forEach((x, i) => { const h = i === 2 ? 12 : i % 2 ? 9 : 6; for (let j = 0; j < h; j++) q(x + (j > h / 2 ? 1 : 0), 14 + up - j, j > h - 3 ? 1 : 3, 1, j > h - 3 ? "#ffc0e0" : "#a8984a"); }); q(34, 15 + up, 5, 4, "#e8303a"); q(35, 15 + up, 1, 1, "#fff");
}, "#14081a");
const deepMouth = () => psprite("thornfang", 128, 104, c => {
  const q = (...r) => dotpx(c, ...r); for (let y = 0; y < 62; y++) { const n = Math.round(18 + (y / 62) ** 2.2 * 36); for (let i = -n; i < n; i++) q(64 + i, 38 + y, 1, 1, shade("#3a2a3e", (noise((i + 60) / 3, y / 14) - 0.5) * 0.9 - i / n * 0.15)); }
  const limb = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { const s = Math.max(1, Math.round(w * (1 - i / n))); q(Math.round(x), Math.round(y), s, s, i % 5 === 4 ? "#54405a" : "#2e2034"); if (i % 9 === 5) { q(Math.round(x), Math.round(y) - 3, 1, 3, "#8a5a7a"); } x += Math.cos(a); y += Math.sin(a); a += Math.sin(i / 5) * 0.12; if (n > 22 && i === Math.floor(n * 0.55)) limb(x, y, a - 0.8, n * 0.5, w * 0.6); } };
  limb(52, 42, -2.5, 44, 9); limb(66, 40, -1.7, 40, 10); limb(76, 42, -0.7, 46, 9); limb(58, 40, -2, 34, 7); limb(72, 40, -1.1, 34, 7);
  for (let y = 0; y < 36; y++) { const n = Math.round(17 * Math.sqrt(1 - ((35 - y) / 36) ** 2)); q(64 - n - 2, 64 + y, n * 2 + 4, 1, "#54405a"); q(64 - n, 64 + y, n * 2, 1, y > 26 ? "#1a0a1e" : "#0c0410"); }
  for (let i = 0; i < 7; i++) { const x = 50 + i * 4, h = 6 + (i * 5) % 5, y0 = 64 + 36 - Math.round(35 * Math.sqrt(Math.max(0, 1 - ((x - 63) / 17) ** 2))); for (let j = 0; j < h; j++) q(x + (j >> 2), y0 + j, Math.max(1, 3 - (j >> 1)), 1, "#d8c8d0"); } [[56, 82], [69, 82]].forEach(([x, y]) => { q(x, y, 4, 3, "#ff3a5a"); q(x + 1, y, 1, 1, "#ffd0a0"); });
  for (let n = 0; n < 4; n++) for (let i = 0; i < 40; i++) { const x = n % 2 ? 84 + i : 4 + i, y = 92 + Math.round(Math.sin(i / 3 + n * 2) * 4) - (n > 1 ? 5 : 0); q(x, y, 2, 2, n > 1 ? "#6a3a5a" : "#3f2440"); if ((i + n) % 7 === 0) q(x, y - 2, 1, 2, "#e8a0c8"); } [[18, 86], [104, 90], [34, 94], [92, 84]].forEach(([x, y]) => { q(x, y, 3, 3, "#e8387a"); q(x + 1, y + 1, 1, 1, "#ffe04a"); });
}, "#14081a", [64, 98, 52]);
function drawDeepMouth(x, add) { if (zone === "woods") add(48 * T - 8, () => { const a = deepMouth(); put(x, a, 113.5 * T - a.w / 2, 48 * T - a.h + 9); }); }
function drawDeep(x, add) {
  for (const g of cave.foes) { if (g.burn > 0) add(g.y * T + 2, () => { for (let i = 0; i < 6; i++) { const a = (t * 3 + i * 0.37 + g.max) % 1; pdot(x, g.x * T + Math.sin(i * 2.1 + t * 5) * (g.boss ? 60 : 18), g.y * T - 8 - a * (g.boss ? 120 : 48), 4 - a * 3 + (g.boss ? 3 : 1), i % 2 ? "#ff6a1a" : "#ffd63a"); } }); if (g.cold > 0) add(g.y * T + 2, () => { for (let i = 0; i < 5; i++) pdot(x, g.x * T - 18 + i * 9, g.y * T - 6 - (i % 2) * 24, 3, "#d8f8ff"); }); }
  (cave.bolts || []).forEach(b => add(1e6, () => { let [u, v] = b.a; for (let i = 0; i <= 14; i++) { const e = i / 14; u = b.a[0] + (b.b[0] - b.a[0]) * e; v = b.a[1] + (b.b[1] - b.a[1]) * e; const j = i % 14 ? (hash(i, Math.floor(t * 30)) - 0.5) * 24 : 0; pdot(x, u * T + j, v * T + j, 5, "#ffe85a"); pdot(x, u * T + j, v * T + j, 2, "#ffffff"); } }));
}
MEDALS.push(["Into the Thorns", "Go into Thornfang Deep", () => !!S.deepMet], ["Boaz's Best Gear", "Get Boaz's kit bag", () => !!S.kit], ["Bramble Crown", "Beat the Bramble King", () => !!S.bosses.bramble], ["Boaz's Strongest", "Find the Fire Scythe", () => !!(S.blades && S.blades[SCYTHE])], ["Blade Collector", "Own 8 different blades", () => S.blades && Object.keys(S.blades).length >= 8]);
