// Flame knights: everybody has their own colour of magic fire. More bells = a better weapon, and every weapon has its own costume.
const FLAMES = { newt: ["Red", "#d8301e", "#ff8a2a", "#ffe86a"], hare: ["Gold", "#d88a10", "#ffcc30", "#fffbd0"], badger: ["Green", "#1e8a3a", "#58d85a", "#e4ffb0"], fox: ["Purple", "#7a2ac0", "#c46aff", "#fbdcff"], otter: ["Blue", "#1a58d0", "#3ab4ff", "#dcfaff"] };
// need = how many bells you've ever earned. Spending them in the shop doesn't take a weapon away
const GEAR = [
  { name: "Tin", suit: "Squire's tunic", need: 0, metal: ["#e4e8f0", "#a8b0c0", "#70788c"], gift: "Your trusty first weapon" },
  { name: "Copper", suit: "Copper breastplate", need: 150, metal: ["#ffc89a", "#d8804a", "#8e4a28"], gift: "+12% damage" },
  { name: "Silver", suit: "Shining armour and cape", need: 500, metal: ["#ffffff", "#c4d4ec", "#7484a8"], gift: "+24% damage, more double hits" },
  { name: "Golden", suit: "Royal gold and a crown", need: 1200, metal: ["#fff4b0", "#f0bc30", "#a87010"], gift: "+36% damage, 20% more bells" },
  { name: "Crystal", suit: "Crystal plate with spikes", need: 2500, metal: ["#ffffff", "#8af0f4", "#3a96b8"], gift: "+48% damage, hits can freeze" },
  { name: "Starfire", suit: "Midnight armour and wings of fire", need: 5000, metal: ["#ffe9a0", "#5a4ac8", "#2a1f6a"], gift: "+60% damage, fire on every hit" },
];
const bellsEver = () => save.earned + (G ? G.chimes : 0), bestGear = () => GEAR.reduce((b, g, i) => bellsEver() >= g.need ? i : b, 0), gear = () => save.wear < 0 ? bestGear() : Math.min(save.wear, bestGear());
function flameShape(q, x, y, w, h, C, f) { [[C[1], 1], [C[2], 0.68], [C[3], 0.34]].forEach(([k, s]) => { const H = Math.round(h * s); for (let j = 0; j < H; j++) { const r = Math.max(0.5, w / 2 * s * Math.sin((1 - j / H) * 2.3 + 0.35)), lean = j > H / 2 ? (f === 1 ? 1 : f === 2 ? -1 : 0) : 0; q(x - r + lean, y - j, Math.max(1, Math.round(r * 2)), 1, k); } }); }
heroArt = function (id, f, pale, g = gear()) {
  const H = HEROES[id], M = GEAR[g].metal, C = FLAMES[id]; return sprite("k" + id + f + (pale ? "p" : "") + g, 40, 44, q0 => {
    const q = (x, y, w, h, k) => q0(x + 6, y + 10, w, h, pale ? "#ffffff" : k), F = H.fur, D = tint(F, -0.3), b = f === 0 ? 0 : 1, L = f === 1 ? 2 : f === 2 ? -2 : 0, T = H.trim;
    if (g === 5) [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) flameShape(q, 14 + s * (9 + k * 3), 25 - k * 3 + b, 6, 13 - k, C, f); });                        // wings of fire
    if (g >= 2) { const w = g >= 3 ? 9 : 7; for (let j = 0; j < 13; j++) q(14 - w - Math.floor(j / 5) + (f === 2 ? -1 : 0), 17 + b + j, w * 2 + Math.floor(j / 4), 1, j === 12 && g >= 3 ? M[0] : tint(C[1], -j * 0.025)); }   // cape
    if (id === "fox") { blob(q, 4, 23, 3, 6, F); q(2, 17, 4, 4, "#f6f0e0"); } if (id === "otter") blob(q, 6, 25, 2, 5, D); if (id === "newt") { q(3, 26, 8, 4, F); q(1, 23, 4, 5, F); q(2, 24, 2, 2, T); q(6, 27, 2, 2, T); }
    const boot = g ? M[2] : "#3a2c44"; q(10, 28 - Math.max(0, L), 4, 4, boot); q(15, 28 + Math.min(0, L), 4, 4, boot); if (g > 1) { q(10, 28 - Math.max(0, L), 4, 1, M[0]); q(15, 28 + Math.min(0, L), 4, 1, M[0]); }
    const body = g ? M[1] : C[1]; q(9, 18 + b, 11, 10, body); q(9, 18 + b, 2, 10, g ? M[0] : tint(body, 0.25)); q(18, 18 + b, 2, 10, g ? M[2] : tint(body, -0.25)); if (g) { q(9, 22 + b, 11, 1, M[2]); q(13, 19 + b, 3, 3, C[2]); q(14, 20 + b, 1, 1, C[3]); } q(9, 24 + b, 11, 2, g > 2 ? C[1] : "#4a3426"); q(14, 24 + b, 2, 2, "#f2c84a");
    if (g === 4) { q(11, 19 + b, 1, 4, M[0]); q(17, 25 + b, 1, 3, M[0]); } if (g === 5) [[11, 20], [17, 21], [12, 26], [17, 27]].forEach(([x, y]) => q(x, y + b, 1, 1, "#fff4b0"));
    q(20, 20 + b, 2, 5, g ? M[1] : F); q(7, 21 + b, 2, 4, g ? M[1] : F); if (g) { q(6, 17 + b, 5, 4, M[1]); q(6, 17 + b, 5, 1, M[0]); q(18, 17 + b, 5, 4, M[1]); q(18, 17 + b, 5, 1, M[0]); } if (g === 4) { q(6, 13 + b, 1, 4, M[0]); q(8, 14 + b, 1, 3, M[1]); q(22, 13 + b, 1, 4, M[0]); q(20, 14 + b, 1, 3, M[1]); }
    if (id === "hare") { q(9, 0 + b, 3, 9, F); q(10, 2 + b, 1, 6, "#f0a8a8"); q(17, 1 + b, 3, 8, F); q(18, 3 + b, 1, 5, "#f0a8a8"); } if (id === "fox") { q(8, 3 + b, 4, 5, F); q(9, 2 + b, 2, 2, "#3a2430"); q(17, 3 + b, 4, 5, F); q(18, 2 + b, 2, 2, "#3a2430"); } if (id === "badger" || id === "otter") { q(8, 5 + b, 3, 3, D); q(18, 5 + b, 3, 3, D); }
    blob(q, 14, 12 + b, 7, 6, F); if (id === "badger") { q(12, 6 + b, 5, 9, "#f0ece4"); q(9, 9 + b, 3, 4, "#23202e"); q(17, 9 + b, 3, 4, "#23202e"); } if (id === "fox") q(8, 14 + b, 13, 3, "#f6f0e0"); if (id === "otter") q(10, 13 + b, 9, 4, "#e2c8a4"); if (id === "hare") q(12, 13 + b, 6, 4, "#f4e8d0"); if (id === "newt") { [[8, 10], [19, 9], [10, 15], [18, 15]].forEach(([x, y]) => q(x, y + b, 2, 2, T)); q(11, 16 + b, 8, 1, T); }
    const e = id === "badger" || id === "newt"; [11, 17].forEach(x => { q(x, 11 + b, 2, 3, e ? "#ffffff" : "#1a1230"); q(x + (e ? 1 : 0), 11 + b + (e ? 1 : 0), 1, e ? 2 : 1, e ? "#1a1230" : "#ffffff"); }); q(14, 14 + b, 2, 2, "#1a1230");
    q(8, 7 + b, 13, 2, M[1]); q(8, 7 + b, 13, 1, M[0]); if (g) { q(9, 5 + b, 11, 2, M[1]); q(9, 5 + b, 11, 1, M[0]); } if (g >= 2) { q(7, 7 + b, 2, 6, M[1]); q(20, 7 + b, 2, 6, M[2]); q(14, 8 + b, 1, 3, M[0]); } if (g === 3 || g === 5) [8, 11, 17, 20].forEach(x => { q(x, 3 + b, 1, 4, M[0]); });
    flameShape(q, 14.5, 5 + b, 6 + Math.min(3, g), 9 + g, C, f);                                          // the knight's own flame
  });
};
const PAINT = { hare: { "#9fdcff": 1, "#ffffff": 0 }, badger: { "#d89a30": 1, "#ffe08a": 0, "#9a6420": 2 }, fox: { "#a8683a": 1, "#f2c84a": 0 }, otter: { "#f2c84a": 1 }, newt: { "#7a4a24": 2, "#f2c84a": 0 } };
armArt = function (id, g = gear()) {
  return sprite("w" + id + g, 38, 20, q0 => { const M = GEAR[g].metal, C = FLAMES[id]; const src = basicArm(id), d = src.getContext("2d").getImageData(0, 0, 34, 14).data; for (let y = 0; y < 14; y++) for (let x = 0; x < 34; x++) { const i = (y * 34 + x) * 4; if (!d[i + 3]) continue; const k = "#" + [0, 1, 2].map(n => d[i + n].toString(16).padStart(2, "0")).join(""), p = PAINT[id][k]; if (k !== "#1a1230") q0(x, y + 3, 1, 1, p === undefined ? k : M[p]); }
    if (id === "otter") { blob(q0, 28, 10, 3, 3, C[2]); q0(27, 8, 2, 2, C[3]); } if (id === "newt") { q0(22, 7, 6, 6, C[2]); q0(23, 8, 4, 4, C[3]); }
    if (g >= 3) { if (id === "hare") [14, 18, 22].forEach(x => { q0(x, 6, 2, 2, M[0]); q0(x, 12, 2, 2, M[2]); }); if (id === "badger") { q0(30, 6, 4, 7, M[0]); q0(34, 8, 2, 3, M[1]); } if (id === "fox") { q0(12, 2, 3, 2, M[0]); q0(12, 17, 3, 2, M[0]); } if (id === "otter") { q0(31, 4, 3, 2, M[0]); q0(31, 15, 3, 2, M[0]); } if (id === "newt") { q0(24, 2, 3, 3, M[0]); q0(24, 15, 3, 3, M[0]); q0(30, 8, 4, 4, M[1]); } }
    if (g === 5) [[13, 5], [21, 4], [29, 5]].forEach(([x, y]) => q0(x, y, 2, 2, C[2])); });
};

// ================= What better weapons do =================
const plainMight = might; might = () => plainMight() * (1 + 0.12 * gear()) * (1 + 0.05 * Math.floor(save.found.length / 4)); // the Hearth helps too
const plainStrike = strike; strike = function (f, d, h, o = {}) { const g = gear(); if (!o.echo && f.hp > 0) { if (g === 2 && Math.random() < 0.1) { d *= 2; } if (g === 4 && Math.random() < 0.12) f.slow = Math.max(f.slow, f.boss ? 0.4 : 1.1); if (g === 5) f.burn = 2.5; } plainStrike(f, d, h, o); };
const plainBeaten = beaten; beaten = function (f, h) { const was = G.chimes; plainBeaten(f, h); if (gear() === 3) G.chimes += (G.chimes - was) * 0.2; G.chimes = Math.round(G.chimes * 10) / 10; };
const plainTick = moreTick; moreTick = function (dt) {
  plainTick(dt); const g = gear(); if (G.gear !== undefined && g > G.gear) { G.newGear = 3.5; G.heroes.forEach(h => { puff(h.x, h.y - 6, FLAMES[h.id][2], 40, 170); puff(h.x, h.y - 6, "#ffffff", 14, 90); if (!h.down) heal(h, 20); }); [523, 659, 784, 1047].forEach((v, i) => beep(i * 0.09, 0.3, v, v, 0.05)); } G.gear = g; G.newGear = Math.max(0, (G.newGear || 0) - dt);
  G.heroes.forEach(h => { if (!h.down && Math.random() < dt * (3 + g * 2)) G.parts.push({ x: h.x + rnd(-5, 5), y: h.y - 26, vx: rnd(-8, 8), vy: rnd(-34, -16), t: rnd(0.3, 0.6), k: FLAMES[h.id][whole(2, 3)], r: 1 }); });
};
const plainMore = drawMore; drawMore = function () { plainMore(); const i = bestGear(), next = GEAR[i + 1]; if (next) word("next weapon in " + Math.ceil(next.need - bellsEver()), 628, 30, "#cfd6ff", 9, "right"); if (G.newGear > 0) { ctx.globalAlpha = Math.min(1, G.newGear); word("NEW WEAPON AND COSTUME!", 320, 120, "#ffe04a", 24); word(GEAR[gear()].name + ": " + GEAR[gear()].gift, 320, 142, "#fff", 14); ctx.globalAlpha = 1; } };
function gearPage() {
  let who = Object.keys(HEROES).find(k => k === save.last) || "newt"; const show = () => { const best = bestGear(); page(() => "<h2>⚔️ Weapons and costumes</h2><p>You've earned <b>🔔 " + Math.floor(save.earned) + "</b> bells altogether. More bells unlock better weapons, and spending bells never takes one away!</p>" + b("⭐ Always wear my best", () => { save.wear = -1; keep(); show(); }, save.wear < 0 ? "on" : "quiet") + "<div class='pick six'>" + GEAR.map((g, i) => b("<canvas data-id='" + who + "' data-gear='" + i + "'></canvas><b>" + g.name + "</b><small>" + g.suit + "</small><small>" + g.gift + "</small><small>" + (i > best ? "🔒 🔔 " + g.need : gear() === i ? "✅ Wearing it" : "Wear this") + "</small>", () => { save.wear = i; keep(); show(); }, gear() === i ? "on" : "", i > best)).join("") + "</div>" + Object.keys(HEROES).map(k => b(HEROES[k].name, () => { who = k; show(); }, who === k ? "on" : "quiet")).join("") + "<br>" + b("Back", titlePage)); faces(); }; show();
}
