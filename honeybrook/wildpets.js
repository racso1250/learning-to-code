// Wild animals who come to live on your farm. Bring them their favourite food on three different days, and they'll follow you home.

const TRUST = 3;
// [favourite food, what they bring you, how many, every how many days, shadow]
const WILD_PETS = {
  otter: ["anyfish", "daffodil", 1, 1, 10], hedgehog: ["berries", "quill", 1, 1, 8], squirrel: ["acorn", "chestnut", 2, 1, 6], frog: ["bait", "clover", 1, 2, 5], turtle: ["clover", "shell", 2, 1, 8], mole: ["potato", "mystery", 1, 3, 7],
  owl: ["minnow", "feather", 1, 2, 6], kingfisher: ["minnow", "perch", 1, 1, 5], fox: ["egg", "berries", 3, 1, 9], badger: ["carrot", "copper", 2, 2, 9], deer: ["apple", "mushroom", 2, 1, 9], moonfox: ["honey", "crystal", 1, 6, 9],
};
thing("quill", "Hedgehog Quill", 90, q => { [[4, 2, "#c8a07a"], [8, 0, "#8a6a4a"], [12, 3, "#e0c098"]].forEach(([x, y, k]) => { for (let i = 0; i < 13; i++) q(x + (i >> 2) - 1, y + 1 + i, i < 3 ? 1 : 2, 1, i < 3 ? "#fff8e8" : i % 4 === 3 ? "#5a3a28" : k); }); }, { about: "A spine that a hedgehog didn't need any more" });
thing("quillpen", "Quill Pen", 390, q => { for (let i = 0; i < 9; i++) { const w = 2 + Math.round(Math.sin((i + 1) / 10 * 3.14) * 3); q(14 - i - (w >> 1), 1 + i, w + 1, 1, i % 3 === 2 ? "#5a86c8" : "#8ab8f0"); } for (let i = 0; i < 12; i++) q(14 - i, 2 + i, 1, 1, "#fff8e8"); q(1, 12, 7, 5, "#2a2640"); q(2, 11, 5, 1, "#5a5478"); q(2, 13, 1, 2, "#8a86b0"); }, { about: "A lovely present, or sell it for 390 coins" });
MAKE.Crafts.quillpen = { quill: 2, feather: 1 }; PEOPLE.quill.love.push("quillpen"); PEOPLE.wen.love.push("quillpen");

// ================= Their home =================
newBig("den", "Wild Animal Den", 4, 2, 8, "Animals", { wood: 60, stone: 30, fibre: 20 }, "Room for 12 wild animals. Win them over with their favourite food!", 62);
HOMES.den = 12; INSIDE.den = ["stone:#8a9a70", "dirt", "trough", [["pool", 1, 2, 3], ["trough", 5, 2, 3], ["logs", 8, 2, 2], ["shrooms", 8, 5, 2]]];
BIG_ART.den = (q, c, w, base, mid, P, snow) => {
  for (let y = 0; y < 42; y++) { const n = Math.round((mid - 3) * Math.sqrt(1 - ((41 - y) / 42) ** 2)); for (let i = -n; i < n; i++) { const g = y < 15 + (hash(mid + i, 2) * 7 | 0); q(mid + i, base - 42 + y, 1, 1, g ? snow ? "#f4f8ff" : shade("#6ab048", (hash(i + 60, y) - 0.5) * 0.35 + 0.08 - i / mid * 0.1) : shade("#8a6244", (hash((i + 60) >> 2, y >> 1) - 0.5) * 0.3 - i / mid * 0.14)); } }
  for (let y = 0; y < 23; y++) { const n = Math.round(11 * Math.sqrt(1 - ((22 - y) / 23) ** 2)); q(mid - n - 2, base - 24 + y, n * 2 + 4, 1, "#a5683c"); } for (let y = 0; y < 21; y++) { const n = Math.round(9 * Math.sqrt(1 - ((20 - y) / 21) ** 2)); q(mid - n, base - 21 + y, n * 2, 1, "#2a1a22"); }
  [[-4, 0], [2, 0]].forEach(([i]) => { q(mid + i, base - 10, 2, 2, "#ffe48a"); }); [[14, 9], [w - 18, 11]].forEach(([x, h]) => { ball(q, x, base - h, 4, "#4a2a30"); q(x - 2, base - h - 1, 2, 2, "#ffe48a"); });
  [[10, "#ff8fb0"], [w - 12, "#ffd84a"], [mid - 18, "#ffd84a"]].forEach(([x, k], i) => { q(x, base - 5, 1, 5, "#3a7a30"); ball(q, x, base - 6, 1, k); }); q(mid - 7, base - 34, 14, 7, "#5a3226"); q(mid - 6, base - 33, 12, 5, "#fff4d8"); q(mid - 1, base - 31, 3, 2, "#5a3226"); [-3, 0, 3].forEach(i => q(mid + i, base - 33, 1, 1, "#5a3226"));
};

// ================= What they look like at home =================
Object.assign(MORE_ANIMALS, {
  otter(q, c, s) {
    const K = "#7a5034"; for (let i = 0; i < 9; i++) q(1 + i, 23 - (i >> 1), 2, 3 + (i >> 2), shade(K, -0.2)); [9, 12, 20, 23].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 23, 3, 4, i % 2 ? "#4a2e1e" : "#5f3c26"));
    body(q, 7, 16, 27, 25, K); q(10, 23, 14, 2, "#c89a70"); q(9, 17, 13, 1, "#a87850"); body(q, 21, 9, 32, 19, K); q(25, 14, 7, 5, "#e8cca8"); q(22, 8, 3, 3, "#5f3c26"); q(28, 8, 3, 3, "#5f3c26"); q(25, 12, 2, 2, EYE); q(25, 12, 1, 1, "#ffffff"); q(30, 12, 1, 2, EYE); q(28, 14, 3, 2, "#2a1a1c"); q(27, 17, 3, 1, "#8a5a44"); q(23, 16, 3, 1, "#fff4e0"); q(24, 18, 2, 1, "#fff4e0");
    ball(q, 21, 8, 2, "#ffd84a"); q(20, 7, 2, 2, "#f0901f"); // a daffodil behind one ear
  },
  hedgehog(q, c, s) {
    [12, 16, 21].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 25, 3, 2, "#c89a70")); ball(q, 14, 19, 9, "#5a3a28", 7); for (let i = 0; i < 46; i++) { const a = 2.6 + (i * 0.618 % 1) * 3.5, r = 0.45 + (i * 0.377 % 1) * 0.62, x = Math.round(14 + Math.cos(a) * 9 * r), y = Math.round(19 + Math.sin(a) * 8 * r); q(x, y, 1, 3, i % 3 ? "#d8b088" : "#fff0d8"); q(x, y + 3, 1, 1, "#2e1c14"); }
    ball(q, 23, 21, 4, "#ecd0a8", 4); q(26, 21, 4, 3, "#ecd0a8"); q(29, 20, 2, 2, EYE); q(24, 19, 2, 2, EYE); q(24, 19, 1, 1, "#ffffff"); q(19, 16, 3, 3, "#c89a70"); q(25, 23, 2, 1, "#f0a090"); q(12, 24, 12, 2, "#ecd0a8");
  },
});
for (const [k, [food, gives, n, every, r]] of Object.entries(WILD_PETS)) {
  const C = CREATURES[k], [w, h] = C.size;
  if (!MORE_ANIMALS[k]) MORE_ANIMALS[k] = (q, c, s) => C.art((x, y, a, b, col) => q(17 + (w >> 1) - x - a, 27 - h + y, a, b, col), s ? 1 : 0);
  ANIMALS[k] = { name: C.name, icon: C.icon, cost: 0, gives, every, homes: ["den"], r, wild: true }; if (n > 1) ANIMALS[k].n = n;
}
["otter", "hedgehog"].forEach(k => { const ch = chr(nextIcon++); ANIMALS[k].icon = ch; ICONS[ch] = g => fit(psprite("icon" + k, 34, 30, c2 => animalArt((...r) => dotpx(c2, ...r), c2, k, 0, 0), "#2e1a2c"), g); });

// ================= Making friends with them =================
const trust = id => (S.trust = S.trust || {})[id] || 0, foodWord = id => id === "anyfish" ? "🐟 any fish" : ITEMS[id].icon + " " + ITEMS[id].name, bringsWord = k => { const A = ANIMALS[k]; return (A.n ? A.n + " " : "") + ITEMS[A.gives].icon + " " + ITEMS[A.gives].name + (A.every > 1 ? " every " + A.every + " days" : " every day"); };
const tameNote = id => WILD_PETS[id] ? " <b>Loves " + foodWord(WILD_PETS[id][0]) + ".</b> " + (S.animals.some(a => a.k === id) ? "One lives with you!" : "Trust: " + Math.min(TRUST, trust(id)) + " of " + TRUST) : "";
function comeHome(id) {
  if (!roomFor(id)) return; const names = freshNames(), a = { k: id, home: "den", name: pick(names.length ? names : ["Pip"]), love: 1, age: 0, fed: true }; S.animals.push(a); S.trust[id] = 0; placeAnimals(); store(); playJingle();
  panel("<h2>" + ANIMALS[id].icon + " " + a.name + " is coming home!</h2><p>The " + kindName(a) + " trots all the way back to your farm, and picks the cosiest corner of the den.</p><p>Feed " + a.name + " every day, and you'll get " + bringsWord(id) + ".</p>" + closeBtn("Welcome home!"));
}
function feedWild(id) {
  if (S.wildFed[id] === today() || !take(WILD_PETS[id][0])) return; S.wildFed[id] = today(); S.trust[id] = Math.min(TRUST, trust(id) + 1); sfx.pop(); gain("animal", 6);
  if (trust(id) >= TRUST && roomFor(id)) return comeHome(id); tamePanel(id, "Munch, munch! It ate the lot, and it came a little bit closer.");
}
const denWord = () => built("den") ? "Your Wild Animal Den is full." : "It needs somewhere to live. Press <b>C</b> on your farm and build a <b>Wild Animal Den</b>.";
function tameButtons(id) {
  S.wildFed = S.wildFed || {}; const [food] = WILD_PETS[id], n = trust(id), done = S.wildFed[id] === today();
  if (n >= TRUST) return "<p>💗 It trusts you! " + (roomFor(id) ? "It wants to come home with you." : denWord()) + "</p>" + (roomFor(id) ? btn("Bring it home", () => comeHome(id)) : "");
  return "<p>Trust: " + "❤️".repeat(n) + "🖤".repeat(TRUST - n) + "<br>It loves <b>" + foodWord(food) + "</b>. " + (done ? "It's full up for today. Come and find it again tomorrow!" : "Feed it on " + (TRUST - n) + (n ? " more" : " different") + " day" + (TRUST - n > 1 ? "s" : "") + ", and it might come and live on your farm.") + "</p>" + (done ? "" : btn("Give it " + foodWord(food), () => feedWild(id), "", !count(food)));
}
function tamePanel(id, says) { panel("<h2>" + ANIMALS[id].icon + " " + CREATURES[id].name + "</h2><p>" + says + "</p>" + tameButtons(id) + closeBtn("Goodbye, little friend!")); }
MEDALS.push(["Wild at Heart", "Have 5 different wild animals living with you", () => new Set(S.animals.filter(a => ANIMALS[a.k].wild).map(a => a.k)).size >= 5]);
