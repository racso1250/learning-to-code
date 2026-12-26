// The new side of the village: Fountain Green, the playground, the duck pond and five more places to visit.

// ================= Pictures =================
// [width, height, how to draw it]
const TOWN_ART = {
  picket: [16, 17, q => { q(0, 7, 16, 2, "#e8dce0"); q(0, 12, 16, 2, "#c8b8c4"); for (let i = 0; i < 4; i++) { q(1 + i * 4, 4, 2, 12, "#fffaf4"); q(1 + i * 4, 3, 1, 1, "#fffaf4"); q(2 + i * 4, 5, 1, 11, "#d8ccd4"); } }],
  fountain: [48, 48, q => {
    for (let y = 24; y < 45; y++) for (let i = 1; i < 47; i++) { const d = Math.hypot((i - 23.5) / 22.5, (y - 34) / 10); if (d < 1) q(i, y, 1, 1, d > 0.84 ? shade("#b8b0c0", y < 34 ? 0.25 : -0.1) : d > 0.74 ? "#6c6880" : shade("#4aa0d8", noise(i / 4, y / 2) > 0.62 ? 0.35 : 0)); }
    for (let i = 2; i < 46; i++) { const y = 34 + Math.round(10 * Math.sqrt(Math.max(0, 1 - ((i - 23.5) / 22.5) ** 2))); q(i, y - 1, 1, 4, i % 7 === 0 ? "#6c6880" : "#968ea4"); }
    q(21, 14, 6, 20, "#b8b0c0"); q(21, 14, 2, 20, "#e0d8e4"); q(25, 14, 2, 20, "#8a8298"); for (let i = 0; i < 20; i++) q(14 + i, 14, 1, i > 2 && i < 17 ? 4 : 2, "#a8a0b4"); q(14, 13, 20, 2, "#e0d8e4");
    ball(q, 24, 8, 4, "#ffc93a", 4); q(18, 5, 4, 3, "#e8f6ff"); q(26, 5, 4, 3, "#e8f6ff"); q(22, 8, 4, 1, "#5a3226");
    [[13, 16, 14], [34, 16, 14], [10, 22, 8], [37, 22, 8]].forEach(([i, y, h]) => { q(i, y, 1, h, "#d8f0fc"); q(i + 1, y + 2, 1, h - 2, "#8cc8ee"); });
  }],
  swings: [48, 42, q => { [[4, 1], [43, -1]].forEach(([x, d]) => { for (let y = 4; y < 40; y++) { q(x - Math.floor((y - 4) / 12), y, 2, 1, "#c8483c"); q(x + Math.floor((y - 4) / 12), y, 2, 1, "#8f2c30"); } }); q(3, 3, 43, 2, "#e8685c"); [[11, "#ffc93a"], [27, "#5ab0e8"]].forEach(([x, k]) => { q(x, 5, 1, 24, "#6c6880"); q(x + 9, 5, 1, 24, "#6c6880"); q(x - 1, 29, 12, 3, k); q(x - 1, 29, 12, 1, "#fff4e0"); }); }],
  slide: [48, 40, q => { for (let y = 8; y < 38; y += 5) q(5, y, 9, 2, "#c08a4c"); q(4, 4, 2, 34, "#8a5434"); q(13, 4, 2, 34, "#8a5434"); q(4, 10, 16, 3, "#e0b070"); for (let i = 0; i < 28; i++) { const y = 11 + Math.round(24 * (0.5 - Math.cos(i / 27 * Math.PI) / 2)); q(17 + i, y - 3, 1, 2, "#ffe07a"); q(17 + i, y - 1, 1, 4, "#f0a830"); q(17 + i, y + 3, 1, 1, "#a86a1c"); } q(30, 26, 2, 12, "#8a5434"); }],
  seesaw: [32, 22, q => { q(14, 12, 4, 8, "#6c6880"); q(12, 18, 8, 2, "#4c4a68"); for (let i = 1; i < 31; i++) { const y = 15 - Math.round(i / 5); q(i, y, 1, 3, "#5ab048"); q(i, y, 1, 1, "#a4e07a"); } q(4, 9, 1, 5, "#c8483c"); q(26, 5, 1, 5, "#c8483c"); q(3, 9, 3, 1, "#c8483c"); q(25, 5, 3, 1, "#c8483c"); }],
  sandpit: [32, 18, q => { q(1, 4, 30, 13, "#8a5434"); q(1, 4, 30, 2, "#d6a05c"); for (let y = 6; y < 15; y++) for (let i = 3; i < 29; i++) q(i, y, 1, 1, shade("#f0d890", (hash(i, y) - 0.5) * 0.25)); q(7, 5, 7, 6, "#e0bc68"); q(8, 3, 2, 3, "#e0bc68"); q(11, 3, 2, 3, "#e0bc68"); q(19, 8, 5, 5, "#e8483c"); q(19, 8, 5, 1, "#ff9080"); }],
  washing: [48, 32, q => { [3, 43].forEach(x => { q(x, 4, 2, 27, "#a5683c"); q(x - 2, 4, 6, 2, "#c08a4c"); }); q(4, 5, 40, 1, "#e8dcc4"); [[8, 9, 11, "#5ab0e8"], [19, 7, 8, "#fff8f0"], [28, 11, 13, "#ff9ab8"]].forEach(([x, w, h, k]) => { q(x, 6, w, h, k); q(x, 6, w, 1, shade(k, 0.4)); q(x + w - 1, 6, 1, h, shade(k, -0.25)); }); q(30, 8, 2, 2, "#ffffff"); q(34, 12, 2, 2, "#ffffff"); }],
  cafetable: [28, 38, q => { q(13, 6, 2, 28, "#8a5434"); for (let y = 0; y < 9; y++) for (let i = -13; i <= 13; i++) if (Math.abs(i) < 4 + y * 1.2) q(14 + i, 2 + y, 1, 1, shade(Math.floor((i + 27) / 5) % 2 ? "#fff4e0" : "#d8483c", 0.15 - y * 0.03)); for (let y = 0; y < 5; y++) q(6 - (y === 1 || y === 2 ? 1 : 0), 23 + y, 16 + (y === 1 || y === 2 ? 2 : 0), 1, y < 3 ? "#e0b070" : "#8a5434"); q(9, 20, 4, 3, "#ffffff"); q(17, 21, 3, 2, "#f0a0b8"); q(10, 34, 8, 2, "#6a4030"); }],
  statue: [18, 32, q => { q(2, 22, 14, 9, "#968ea4"); q(2, 22, 14, 2, "#c8c0d0"); q(5, 25, 8, 3, "#ffc93a"); ball(q, 9, 14, 6, "#c8a040", 7); q(4, 12, 11, 2, "#8a6420"); q(4, 16, 11, 2, "#8a6420"); q(1, 7, 5, 5, "#f0d890"); q(12, 7, 5, 5, "#f0d890"); q(6, 4, 1, 4, "#8a6420"); q(11, 4, 1, 4, "#8a6420"); }],
  veg: [16, 16, q => { q(0, 6, 16, 9, "#8a5434"); q(0, 6, 16, 1, "#c08a4c"); q(1, 7, 14, 6, "#5f3a2c"); [[1, "#6ab048", "#e8782a"], [6, "#8fcc50", "#fff4e0"], [11, "#4f9a3c", "#e8483c"]].forEach(([x, a, b]) => { q(x, 5, 4, 4, a); q(x + 1, 3, 2, 3, shade(a, 0.3)); q(x + 1, 8, 2, 3, b); }); }],
  scarecrow: [20, 32, q => { q(9, 12, 2, 19, "#8a5434"); q(1, 14, 18, 2, "#a5683c"); q(5, 13, 10, 10, "#4a86b8"); q(5, 13, 10, 1, "#8cc0e4"); q(6, 5, 8, 8, "#f0d890"); q(7, 8, 1, 2, "#3a2028"); q(11, 8, 1, 2, "#3a2028"); q(3, 4, 14, 2, "#c89040"); q(6, 0, 8, 4, "#e0b050"); q(0, 13, 2, 4, "#f0d060"); q(18, 13, 2, 4, "#f0d060"); }],
  reeds: [16, 26, q => { [[2, 8], [5, 3], [8, 7], [11, 2], [13, 9]].forEach(([x, y], i) => { q(x, y, 1, 25 - y, i % 2 ? "#4f8a3c" : "#7ab048"); if (i % 2) { q(x - 1, y, 3, 6, "#8a5434"); q(x - 1, y, 1, 6, "#b87848"); } }); }],
};
const townArt = k => psprite("town" + k, TOWN_ART[k][0], TOWN_ART[k][1], c => TOWN_ART[k][2]((...r) => dotpx(c, ...r), c), EDGE, k === "picket" ? null : [TOWN_ART[k][0] >> 1, TOWN_ART[k][1] - 3, (TOWN_ART[k][0] >> 1) - 2]);

// Ducks paddle round and round the pond
const duckArt = f => psprite("duck" + f, 16, 14, c => { const q = (x, y, w, h, k) => dotpx(c, f ? 16 - x - w : x, y, w, h, k); q(2, 7, 10, 5, "#fff8ec"); q(1, 6, 3, 3, "#ffffff"); q(4, 8, 6, 2, "#d8ccd4"); q(9, 2, 5, 6, "#fff8ec"); q(12, 4, 1, 1, "#2a2036"); q(14, 5, 2, 2, "#f0a030"); q(1, 12, 13, 1, "#d8f0fc"); }, EDGE);
function drawDucks(x, add) {
  if (zone !== "village") return;
  for (let i = 0; i < 4; i++) { const a = t * (0.16 + i * 0.03) + i * 1.7, px = (110.5 + Math.cos(a) * (2 + i * 0.6)) * T, py = (28.9 + Math.sin(a) * (0.9 + i * 0.2)) * T, d = duckArt(Math.sin(a) > 0 ? 1 : 0); add(py - 60, () => put(x, d, px - 24, py - 24 + Math.sin(t * 2 + i) * 2)); }
  if (S.season < 2) for (let j = 1; j < 5; j++) { const a = t * 0.16 - j * 0.42, px = (110.5 + Math.cos(a) * 2) * T, py = (28.9 + Math.sin(a) * 0.9) * T; add(py - 60, () => put(x, ducklingArt(Math.sin(a) > 0 ? 1 : 0), px - 13, py - 12 + Math.sin(t * 3 + j) * 2)); }
}

// ================= The new places =================
// The Copper Kettle Inn: a hot supper and a bit of gossip
const SUPPERS = ["leek pie", "cheesy potatoes", "tomato soup", "pumpkin stew", "honey pancakes", "mushroom noodles", "berry crumble"];
const GOSSIP = ["They say a Moon Fox walks in Bramble Woods some nights.", "Fish bite better when you hang a bit of bait on.", "Captain Moss once hooked a boot and ate his tea out of it.", "On a lucky day, sunken chests float up. The TV knows which days are lucky.", "Everybody has a birthday. Your journal knows when.", "The ducks on the pond are called Dot, Dash, Comma and Kevin.", "There are two ponds on Hattie's old land. Good fishing, I'd bet.", "If you wait near a shy creature, it comes round to you in the end."];
function openInn() {
  const dish = SUPPERS[S.day % SUPPERS.length];
  panel("<h2>☕ The Copper Kettle Inn</h2><p>“Today it's " + dish + ". Pull up a chair!”</p>" + purse() + "<div class='rows'>" + row("🥣", "A plate of " + dish, "+50 energy", btn("🪙 45", () => { if (S.energy >= S.max) return toast("You're full of energy already!"); if (S.coins < 45) { sfx.no(); return toast("You need 45 coins."); } S.coins -= 45; S.energy = Math.min(S.max, S.energy + 50); sfx.pop(); hud(); openInn(); toast("😋 Delicious!"); })) + row("👂", "Hear some gossip", "It's free", btn("Listen", () => toast("“" + pick(GOSSIP) + "”"))) + "</div>" + closeBtn());
}
// The school: three questions a day, 25 coins for each one you get right
const QUESTIONS = [["How many legs does an insect have?", "6", "4", "8"], ["What do bees collect from flowers?", "Nectar", "Milk", "Sand"], ["What does a caterpillar turn into?", "A butterfly", "A frog", "A worm"], ["Which part of a plant drinks water from the soil?", "The roots", "The petals", "The leaves"], ["What is a baby fox called?", "A cub", "A calf", "A chick"], ["Which of these grows under the ground?", "A carrot", "A tomato", "A melon"], ["What do fish breathe with?", "Gills", "Noses", "Fins"], ["Which season comes after Frostglow?", "Blossomtide", "Sunblaze", "Emberfall"], ["What is a baby frog called?", "A tadpole", "A kitten", "A duckling"], ["Which animal gives us wool?", "A sheep", "A hen", "A fish"], ["How many legs does a spider have?", "8", "6", "10"], ["What do trees drop in Emberfall?", "Leaves", "Snow", "Shells"]];
function sumQuestion() { const a = 3 + Math.floor(rnd(0, 9)), b = 2 + Math.floor(rnd(0, 8)), n = a + b; return ["You pick " + a + " carrots, then " + b + " more. How many is that?", "" + n, "" + (n + 1), "" + (n - 2)]; }
function openSchool() {
  if (S.quiz === today()) return panel("<h2>📖 The Village School</h2><p>“You've done today's quiz! Come back tomorrow for three new questions.”</p>" + closeBtn());
  panel("<h2>📖 The Village School</h2><p>“Three questions a day, and 25 coins for every one you get right. No need to hurry!”</p>" + btn("Start the quiz", () => {
    S.quiz = today(); const list = QUESTIONS.slice().sort(() => Math.random() - 0.5).slice(0, 2); list.push(sumQuestion()); askNext(list, 0, 0);
  }) + closeBtn("Not now"));
}
function askNext(list, i, right) {
  if (i >= list.length) { S.coins += right * 25; if (right) sfx.coin(); hud(); return panel("<h2>📖 " + right + " out of " + list.length + "!</h2><p>" + (right === list.length ? "“Top marks! I'm putting a star on the wall.”" : "“Good trying. That's how everybody learns.”") + (right ? " You get 🪙 " + right * 25 + "." : "") + "</p>" + closeBtn()); }
  const [ask, yes, ...no] = list[i], all = [yes, ...no].sort(() => Math.random() - 0.5);
  panel("<h2>Question " + (i + 1) + "</h2><p>" + ask + "</p>" + all.map(a => btn(a, () => { const ok = a === yes; ok ? sfx.coin() : sfx.no(); toast(ok ? "⭐ Yes!" : "It's " + yes.toLowerCase() + ". Now you know!"); askNext(list, i + 1, right + (ok ? 1 : 0)); })).join(" "));
}
// The post office: carry a parcel to somebody in the valley
function openPost() {
  const who = S.parcel && PEOPLE[S.parcel];
  panel("<h2>📮 The Post Office</h2>" + (who ? "<p>“Have you still got that parcel for <b>" + who.name + "</b>? Find them and press <b>E</b>.”</p>" : S.posted === today() ? "<p>“That's all the post for today. Thank you! See you tomorrow.”</p>" : "<p>“My bicycle has a flat tyre! Could you take a parcel for me? It pays 🪙 90.”</p>" + btn("I'll take it!", () => { S.parcel = pick(nearFolk().filter(id => !isAway(id))); S.posted = today(); sfx.pop(); openPost(); })) + "<p>Parcels you've delivered: " + S.parcels + "</p>" + closeBtn());
}
function dropParcel(id) { S.parcel = null; S.parcels++; S.coins += 90; addHearts(id, 15); sfx.coin(); hud(); toast("📦 “For me? Thank you!” You earned 🪙 90."); }
// Rose Cottage: Granny Elm bakes too many buns
function openRose() {
  const had = S.biscuit === today();
  panel("<h2>🌹 Rose Cottage</h2><p>" + (had ? "“No more until tomorrow, my duck. You'll spoil your supper!”" : "“I've baked far too many buns again. Take one for the road!”") + "</p>" + (had ? "" : btn("Take a bun", () => { S.biscuit = today(); give("bun"); sfx.pop(); closePanel(); })) + closeBtn());
}
// Fern Cottage: find the acorn under the cups
function openFern() {
  if (S.cups === today()) return panel("<h2>🌿 Fern Cottage</h2><p>“Again! Again! …Mum says tomorrow.”</p>" + closeBtn());
  const under = Math.floor(rnd(0, 3));
  panel("<h2>🌿 Fern Cottage</h2><p>“I hid an acorn under one of these cups. Bet you can't guess which!”</p>" + [0, 1, 2].map(i => btn("Cup " + (i + 1), () => { S.cups = today(); if (i === under) { S.coins += 40; hud(); sfx.coin(); toast("🌰 You found it! Bo gives you 40 coins of pocket money."); } else { sfx.pop(); give("acorn"); toast("It was under cup " + (under + 1) + "! Bo lets you keep the acorn anyway."); } closePanel(); })).join(" ") + closeBtn("Not now"));
}
Object.assign(DOORS, { inn: openInn, school: openSchool, post: openPost, rosecot: openRose, ferncot: openFern });
const townRoom = (wall, rug, win, till, name, say, look, things) => ({ wall, rug, win, spots: {}, till, keeper: { name, say, look }, things });
Object.assign(ROOMS, {
  inn: townRoom("#c89868", "#8a3a3c", [], "See today's supper", "Hob", "“Come in, come in! There's always a chair by the fire.”", { skin: "#e0a878", hair: "#8a4a2a", style: "beard", top: "#5a7a4a", legs: "#5a3a2a" }, [["barrel", 1, 2], ["fire", 3, 2, 2], ["till", 6, 4, 2], ["counter", 8, 2], ["barrel", 9, 2], ["table", 1, 5, 2], ["table", 8, 6, 2]]),
  school: townRoom("#a8d0e0", "#4a6a9a", [8.4], "Do today's quiz", "Miss Wren", "“There's no such thing as a silly question. I've checked.”", { skin: "#8a5a3c", hair: "#2a1a1a", style: "bun", top: "#e0b040", legs: "#4a5a8a", glasses: true }, [["shelf", 1, 2], ["chart", 3, 2, 2], ["till", 6, 4, 2], ["globe", 9, 2], ["seats", 1, 5, 2], ["seats", 3, 6, 2], ["plant", 9, 6]]),
  post: townRoom("#e8d0a8", "#c8483c", [8.2], "Ask about the post", "Penn", "“Neither rain nor snow nor geese! Well, sometimes geese.”", { skin: "#f0c090", hair: "#d87a30", style: "short", top: "#c8483c", legs: "#3a4a6a" }, [["shelf", 1, 2], ["shelf", 2, 2], ["shelf", 3, 2], ["till", 6, 4, 2], ["crates", 1, 5], ["crates", 1, 6], ["barrel", 9, 6], ["plant", 9, 2]]),
  rosecot: townRoom("#f0c0c8", "#d8709a", [5.6], "See what's baking", "Granny Elm", "“I knew Hattie when she was your age. She was always covered in mud as well.”", { skin: "#f0d0b0", hair: "#e8e8f0", style: "bun", top: "#a878c0", legs: "#6a4a7a", glasses: true }, [["bed", 1, 2, 2, 2], ["stove", 4, 2], ["till", 6, 4, 2], ["shelf", 8, 2], ["plant", 9, 2], ["sofa", 1, 6, 2], ["plant", 9, 6]]),
  ferncot: townRoom("#b8d49a", "#5a9a5a", [5.6], "Play the cup game", "Bo", "“My sister Bea can hold her breath for a whole song. She's hiding. Don't tell her I told you!”", { skin: "#a06a48", hair: "#3a2018", style: "curly", top: "#f0883a", legs: "#4a6ab0", small: true }, [["bed", 1, 2, 2, 2], ["sink", 4, 2], ["till", 6, 4, 2], ["shelf", 8, 2], ["bugs", 9, 2], ["table", 1, 6, 2], ["plant", 9, 6]]),
});
