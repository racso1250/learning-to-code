// ================= Ten kinds of tree. Each has its own wood and its own treat =================
// bark and in: colours of the wood. leaf: spring, summer and autumn leaves. dots: what's hanging on it
const TREES = {
  oak: { name: "Oak", sell: 5, bark: "#8a5434", in: "#e0b478", item: "acorn", sapling: "acorn" },
  pine: { name: "Pine", sell: 5, bark: "#6a4232", in: "#f0cc88", item: "pinecone" },
  birch: { name: "Birch", sell: 6, bark: "#ece6dc", in: "#fbecc8", item: "bark", leaf: ["#a0c848", "#8cba44", "#f0c83a"] },
  cherry: { name: "Cherry", sell: 9, bark: "#7a3434", in: "#e8947c", item: "cherries", fruit: true, leaf: [null, "#4a9a44", "#d8583c"], dots: "#d8203c" },
  maple: { name: "Maple", sell: 8, bark: "#7a5a48", in: "#ecc8a0", item: "syrup", leaf: ["#d8643c", "#c84a34", "#e0302c"] },
  apple: { name: "Apple", sell: 7, bark: "#84604a", in: "#dca878", item: "apple", fruit: true, leaf: ["#6ab840", "#549c3a", "#c8a038"], dots: "#e8303a" },
  willow: { name: "Willow", sell: 7, bark: "#7a7050", in: "#dcd49a", item: "twigs", leaf: ["#a4cc58", "#84b44c", "#d8bc48"] },
  chestnut: { name: "Chestnut", sell: 7, bark: "#5c3a2c", in: "#c89060", item: "chestnut", fruit: true, leaf: ["#3f9048", "#2f7a3e", "#b8702c"], dots: "#c8e070" },
  peach: { name: "Peach", sell: 9, bark: "#96604c", in: "#f4b894", item: "peach", fruit: true, leaf: ["#f0a090", "#62a448", "#e09a3c"], dots: "#ffa070" },
  lemon: { name: "Lemon", sell: 9, bark: "#8c7c50", in: "#f4e49c", item: "lemon", fruit: true, leaf: ["#3f9c54", "#348a4a", "#5a9a44"], dots: "#ffe03a" },
};
const KINDS = Object.keys(TREES);
Object.assign(ITEMS, {
  pinecone: { name: "Pine Cone", icon: "\ue1b0", sell: 9 }, bark: { name: "Silver Bark", icon: "\ue1b1", sell: 14 }, cherries: { name: "Cherries", icon: "\ue1b2", sell: 18, food: 12 }, syrup: { name: "Maple Syrup", icon: "\ue1b3", sell: 40, food: 25 },
  twigs: { name: "Bendy Twigs", icon: "\ue1b4", sell: 12 }, peach: { name: "Peach", icon: "\ue1b5", sell: 24, food: 18 }, lemon: { name: "Lemon", icon: "\ue1b6", sell: 20, food: 8 },
});
KINDS.forEach((id, i) => {
  const T1 = TREES[id]; T1.wood = id + "wood"; ITEMS[T1.wood] = { name: T1.name + " Wood", icon: String.fromCharCode(0xe190 + i), sell: T1.sell, wood: true, about: "Works for building anything that needs wood" };
  icon(ITEMS[T1.wood].icon, (q, B) => { q(2, 7, 11, 7, T1.bark); q(2, 7, 11, 1, shade(T1.bark, 0.4)); q(3, 10, 7, 1, shade(T1.bark, -0.4)); q(5, 12, 6, 1, shade(T1.bark, -0.4)); B(13, 10, 3, 3, T1.in); q(12, 9, 3, 3, shade(T1.in, -0.25)); q(13, 10, 1, 1, T1.in); });
  if (!T1.sapling) { T1.sapling = id + "sapling"; ITEMS[T1.sapling] = { name: T1.name + " Sapling", icon: String.fromCharCode(0xe1a0 + i), sell: 10, about: "Plant it to grow a " + T1.name.toLowerCase() + " tree" }; ICONS[ITEMS[T1.sapling].icon] = c => fit(speciesArt(id, 0), c); }
  ITEMS[T1.sapling].tree = id;
});
icon("\ue1b0", (q, B) => { B(9, 10, 5, 6, "#8a5434"); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) q(5 + i * 2 + j % 2, 5 + j * 2, 1, 1, "#d6a05c"); q(8, 2, 2, 3, "#5a3226"); });
icon("\ue1b1", q => { q(4, 3, 10, 13, "#f0eae0"); q(4, 3, 3, 13, "#ffffff"); q(12, 3, 2, 13, "#c8bcb0"); [[6, 5, 4], [9, 8, 4], [5, 11, 3], [9, 14, 3]].forEach(p => q(p[0], p[1], p[2], 1, "#4a4048")); });
icon("\ue1b2", (q, B) => { for (let i = 0; i < 6; i++) { q(9 - (i >> 1), 3 + i, 1, 1, "#4c9a38"); q(9 + (i >> 1), 3 + i, 1, 1, "#4c9a38"); } q(9, 2, 5, 2, "#8fcc50"); B(6, 12, 3, 3, "#d8203c"); B(13, 11, 3, 3, "#d8203c"); q(5, 10, 1, 1, "#ffffff"); q(12, 9, 1, 1, "#ffffff"); });
icon("\ue1b3", (q, B) => { B(9, 12, 5, 4, "#b85a1c"); q(7, 4, 4, 5, "#d8883c"); q(6, 2, 6, 2, "#5a3226"); q(6, 10, 2, 4, "#f0b060"); q(8, 11, 4, 3, "#fff4d8"); q(9, 11, 2, 2, "#d8302c"); q(12, 5, 2, 4, "#d8883c"); });
icon("\ue1b4", q => { for (let i = 0; i < 12; i++) { q(4 + (i >> 1), 15 - i, 1, 1, "#7a7050"); q(8 + (i >> 2), 15 - i, 1, 1, "#9a9060"); q(12 + Math.round(Math.sin(i / 4) * 2), 15 - i, 1, 1, "#7a7050"); if (i % 3 === 1) { q(3 + (i >> 1), 14 - i, 1, 2, "#a4cc58"); q(13 + Math.round(Math.sin(i / 4) * 2), 14 - i, 2, 1, "#a4cc58"); } } q(6, 11, 7, 2, "#c8483c"); });
icon("\ue1b5", (q, B) => { B(9, 11, 6, 5, "#ff9a68"); q(9, 6, 1, 8, "#e0704c"); q(5, 8, 2, 2, "#ffd8b8"); q(9, 3, 1, 3, "#5a3226"); q(10, 3, 4, 2, "#8fcc50"); });
icon("\ue1b6", (q, B) => { B(9, 10, 6, 4, "#ffe03a"); q(2, 9, 2, 3, "#ffe03a"); q(14, 9, 2, 3, "#e0b820"); q(6, 8, 3, 1, "#fffbd0"); q(9, 4, 4, 2, "#5a9a48"); });

// Trees that were already growing get a kind from where they stand, so they always stay the same
const speciesOf = (o, x, y) => { if (TREES[o.s]) return o.s; if (y > 75) return "palm"; const r = hash(x * 3 + 1, y * 7 + 2); return o.v ? r < 0.55 ? "pine" : r < 0.78 ? "birch" : r < 0.9 ? "maple" : "willow" : ["oak", "cherry", "apple", "maple", "chestnut", "oak", "peach", "willow", "lemon", "birch"][Math.floor(r * 9.99)]; };
const SHAPES = {
  round: [[24, 15, 12], [14, 24, 11], [34, 24, 11], [24, 26, 13], [13, 34, 8], [35, 34, 8], [24, 35, 10]],
  wide: [[24, 14, 11], [11, 22, 10], [37, 22, 10], [24, 24, 13], [8, 32, 7], [40, 32, 7], [17, 35, 10], [31, 35, 10]],
  tall: [[24, 9, 8], [19, 17, 8], [29, 18, 8], [24, 25, 10], [17, 31, 8], [31, 32, 8], [24, 37, 9]],
  small: [[24, 24, 10], [15, 31, 8], [33, 31, 8], [24, 34, 11], [24, 41, 7]],
};
function speciesArt(id, season) {
  if (id === "palm") return palmArt();
  if (id === "pine") return treeArt(1, season === 2 ? 1 : season);   // pines stay green in autumn
  if (id === "oak") return treeArt(0, season);
  const P = PAL[season], K = TREES[id], L = season === 3 ? P.tree : K.leaf[season] ? ramp(K.leaf[season]) : P.blossom;
  return psprite("sp" + id + season, 48, 66, c => {
    if (id === "birch") { for (let y = 30; y < 62; y++) for (let i = 0; i < 5; i++) dotpx(c, 21 + i, y, 1, 1, shade("#f0eae0", i * -0.07)); [[21, 40, 3], [23, 45, 3], [21, 50, 2], [23, 55, 3], [21, 59, 2]].forEach(r => dotpx(c, r[0], r[1], r[2], 1, "#4a4048")); }
    else { bark(c, 21, 42, 6, 19); [[19, 59, 2], [27, 59, 2]].forEach(r => dotpx(c, r[0], r[1], r[2], 2, "#5f3a2c")); }
    lumps(c, SHAPES[{ birch: "tall", cherry: "round", maple: "wide", apple: "round", willow: "wide", chestnut: "wide", peach: "small", lemon: "small" }[id]], L, 0.42);
    // A willow's leaves hang right down to the ground
    if (id === "willow") for (let i = 2; i < 46; i += 2) { const n = 12 + Math.floor(hash(i, 5) * 13), y0 = 34 - Math.round(Math.abs(i - 24) * 0.1); for (let y = 0; y < n; y++) dotpx(c, i, y0 + y, 1, 1, L[y > n - 4 ? 1 : (y + i) % 5 < 2 ? 3 : 2]); }
    if (K.dots && season < 3 && !(season === 0 && !K.leaf[0])) [[12, 24], [20, 14], [31, 18], [37, 28], [25, 25], [16, 33], [30, 35], [22, 39]].forEach(([x, y]) => { if (id === "peach" || id === "lemon") y = Math.max(y, 22) + 3; dotpx(c, x, y, 3, 3, K.dots); dotpx(c, x, y, 1, 1, shade(K.dots, 0.6)); dotpx(c, x + 2, y + 2, 1, 1, shade(K.dots, -0.3)); });
  }, shade(L[0], -0.45), [24, 61, id === "birch" ? 11 : 17]);
}
const edgeArt = (x, y, season) => speciesArt((x * 3 + y) % 3 ? "pine" : speciesOf({}, x, y), season);

function chopped(o, f) {
  const K = TREES[speciesOf(o, f.x, f.y)]; giveLoose(K.wood, 5 + Math.floor(Math.random() * 3) + (lucky("forage", 0.05) ? 4 : 0));
  if (Math.random() < 0.8) giveLoose(K.item, Math.random() < 0.4 ? 2 : 1); if (K.item !== K.sapling && Math.random() < 0.35) giveLoose(K.sapling);
}
// Give a tree a shake and something might drop out. It needs 4 days to grow some more
const today = () => (S.year - 1) * 4 * DAYS + S.season * DAYS + S.day;
function shakeTree(o, f) {
  const K = TREES[speciesOf(o, f.x, f.y)];
  return ["Shake the " + K.name.toLowerCase() + " tree", () => {
    o.shake = 0.3; sfx.dig();
    if (S.season === 3 && K.fruit) { toast("❄️ It's fast asleep until Blossomtide."); return; }
    if (o.shook && today() - o.shook < 4) { toast("Nothing left up there. Try again in a few days."); return; }
    o.shook = today(); give(K.item);
  }];
}
// More trees for the lane, the lake, the river and the woods. Each one has space all round it, so it never blocks the way
function plantMore() {
  let n = 0; for (let i = 0; i < 4000 && n < 130; i++) {
    const x = Math.floor(rnd(0, W - 3)), y = Math.floor(rnd(4, 74)); if (inFarm(x, y) || inTown(x, y) || !canPlace(x, y) || nearImportant(x, y)) continue;
    let clear = true; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (valleySolid(x + a, y + b)) clear = false; if (!clear) continue;
    S.objs[key(x, y)] = { k: "tree", v: 0, s: pick(KINDS), hp: 5 }; n++;
  }
}
