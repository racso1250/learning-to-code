// Echo Holes: Jack banged the clapper, and the echo tore holes through to four other worlds. Every world has a mini boss and a big boss.
const ECHO = ["#ff6a4a", "#ffcc30", "#58d85a", "#3ab4ff", "#c46aff"];
function drawHole(x, y, R) {
  disc(x, y, R, "#c46aff50", 0.8); disc(x, y, R * 0.88, "#140a2c", 0.8); for (let k = 0; k < 5; k++) for (let i = 0; i < R * 0.9; i++) { const p = i / (R * 0.9), a = k / 5 * TAU + p * 4.5 - time * 2.6; ctx.fillStyle = i % 6 < 2 ? "#ffffff" : ECHO[k]; ctx.fillRect(Math.round(x + Math.cos(a) * p * R * 0.86), Math.round(y + Math.sin(a) * p * R * 0.68), 2, 2); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = R * (0.94 + 0.1 * Math.sin(i * 2.7 + time * 6)); ctx.fillStyle = ECHO[i % 5]; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.8), 3, 3); }
}
let openT = 0; const WARP = 1.1;
function jumpIn(x, y, go) { if (G.warp) return; G.warp = { t: WARP, x, y, go }; G.heroes.forEach((h, i) => { h.from = { x: h.x, y: h.y }; }); beep(0, 1, 220, 1300, 0.05); hiss(0, 1, 300, 3000, 0.12); }
const roomStep = step; step = function (dt) {
  const w = G.warp; if (w) { w.t -= dt; const k = 1 - Math.max(0, w.t) / WARP; G.heroes.forEach((h, i) => { const a = k * 9 + i * 3, r = (1 - k) * 30; h.x += (w.x + Math.cos(a) * r - h.x) * 0.2; h.y += (w.y + 12 + Math.sin(a) * r * 0.7 - h.y) * 0.2; }); if (w.t <= 0) { G.warp = null; openT = time + 0.8; w.go(); } return; }
  if (G.phase === "doors" && G.doors[0] && G.doors[0].hole) { const d = G.doors[0]; if (up2().some(h => Math.hypot(h.x - d.x, h.y - d.y) < 30)) return jumpIn(d.x, d.y, () => { G.room = 0; G.realm++; G.doors = []; openRoom("note"); story("in" + G.realm + "-0"); }); }
  roomStep(dt);
};
const homeThings = drawThings; drawThings = function () { homeThings(); if (G.phase === "home" && !G.golden && !G.unlit) drawHole(500, 72, 30); if (G.phase === "doors") G.doors.forEach(d => { if (d.hole) { drawHole(d.x, d.y, 34); word("Echo Hole", d.x, d.y + 44, "#fff", 12); } }); };
const homeMore = drawMore; drawMore = function () {
  homeMore(); if (G.phase !== "home") for (let i = 0; i <= ROOMS; i++) { const x = 112 + i * 17, done = i < G.room || i === G.room && ["prize", "doors"].includes(G.phase), now = i === G.room; disc(x, 14, now ? 7 : 6, now ? "#ffffff" : "#1a1230"); disc(x, 14, 5, done ? "#58d85a" : i === ROOMS ? "#e84a5a" : i === 2 ? "#c46aff" : "#6a6488"); if (i === 2 || i === ROOMS) { ctx.font = "9px serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(i === 2 ? "⚔️" : "👑", x, 17); } }
  const w = G.warp, k = w ? 1 - Math.max(0, w.t) / WARP : openT > time ? (openT - time) / 0.8 : 0; if (k > 0.02) { const x = w ? w.x - G.cam.x : 320, y = w ? w.y - G.cam.y : 180, R = k * k * 480; disc(x, y, R, "#140a2c"); for (let j = 0; j < 5; j++) for (let i = 0; i < 90; i++) { const p = i / 90, a = j / 5 * TAU + p * 7 - time * 5; ctx.fillStyle = i % 7 < 2 ? "#ffffff" : ECHO[j]; ctx.fillRect(Math.round(x + Math.cos(a) * p * R), Math.round(y + Math.sin(a) * p * R), 3, 3); } }
};

// ================= The knights are summoned =================
const seenHero = drawHero; drawHero = h => { if (!G.golden && !G.unlit && !(G.warp && G.warp.t < 0.12)) seenHero(h); };
const villageTick = moreTick; moreTick = function (dt) {
  const stormy = G.storm > 0; if (stormy || G.golden) G.unlit = true; if (G.unlit) letGo(); villageTick(dt);
  if (G.summon > 0) { const was = G.summon; G.summon -= dt; const H = HEARTH; Object.values(FLAMES).forEach((C, i) => { const a = i / 5 * TAU + G.summon * 6, r = 70 * Math.min(1, G.summon / 1.2); puff(H.x + Math.cos(a) * r, H.y + Math.sin(a) * r * 0.7, C[2], 1, 30); }); if (was > 0.5 && G.summon <= 0.5) { G.unlit = false; shakeT = 0.4; G.heroes.forEach((h, i) => { h.x = 485 + i * 34; h.y = 352; puff(h.x, h.y - 8, FLAMES[h.id][2], 50, 190); G.parts.push({ ring: [h.x, h.y, 70], t: 0.4 }); }); [392, 523, 659, 784].forEach((v, i) => beep(i * 0.08, 0.4, v, v, 0.06)); } if (G.summon <= 0) story("home0b"); }
};
function summon() { shut(); G.unlit = true; G.summon = 2.4; beep(0, 1.8, 130, 520, 0.05); }

// ================= Mini bosses =================
const MINIS = { 0: { n: 5, name: "Captain Crumple", hp: 560, speed: 42 }, 2: { n: 6, name: "The Chillipede", hp: 1700, speed: 70 } };
TRICKS.push(["charge", "aim", "hops", "ring"], ["charge", "icicles", "spiral", "charge", "ring"]);
function addMini() { const M = MINIS[G.realm], hp = M.hp * (G.heroes.length > 1 ? 1.6 : 1); G.foes.push({ boss: true, jack: true, n: M.n, name: M.name, x: 320, y: 145, r: 25, hp, max: hp, hit: 9 + G.realm * 4, speed: M.speed, t: 1.3, move: 0, mode: "think", slow: 0, walk: 0, dir: 1, hurt: 0, kx: 0, ky: 0, burn: 0 }); story("mini" + G.realm); }
const bigArt = bossArt; bossArt = function (n2, f, pale) {
  if (n2 < 5) return bigArt(n2, f, pale); return sprite("b" + n2 + f + (pale ? "p" : ""), 104, 104, q0 => { const q = pale ? (a, b2, w, h) => q0(a, b2, w, h, "#ffffff") : q0, u = f ? 2 : 0;
    if (n2 === 5) { [36, 58].forEach((x, i) => { q(x, 82, 12, 18, "#7c879c"); q(x, 82, 3, 18, "#b4bfd2"); q(x - 2, 97 - (i ? u : 0), 16, 5, "#565f74"); }); blob(q, 53, 66 + u, 22, 20, "#8d99b0"); q(51, 48 + u, 4, 36, "#c6d0e0"); [[40, 60], [64, 60], [40, 74], [64, 74]].forEach(([x, y]) => q(x, y + u, 3, 3, "#4c5468")); q(32, 82 + u, 42, 4, "#8a4a3a"); q(50, 81 + u, 7, 6, "#f0c040"); [30, 76].forEach(x => blob(q, x, 54 + u, 9, 8, "#a4b0c6")); blob(q, 53, 32 + u, 16, 16, "#98a4ba"); q(40, 30 + u, 27, 7, "#141a30"); [44, 57].forEach(x => { q(x, 32 + u, 6, 3, "#8ae8ff"); q(x + 2, 32 + u, 2, 3, "#ffffff"); }); [42, 48, 54, 60].forEach(x => q(x, 41 + u, 3, 5, "#4c5468")); for (let i = 0; i < 16; i++) q(46 + i, 14 - Math.sin(i / 5) * 7 + u, 3, 7, i % 3 ? "#f4f8ff" : "#c8d8f0"); blob(q, 53, 47 + u, 14, 3, "#ffffff"); for (let j = 0; j < 30; j++) { const w = 13 - Math.max(0, j - 18) * 0.7; q(16 - w + 6, 56 + j - u, w * 2, 1, j % 9 === 4 ? "#a8b8e0" : "#e8eefc"); } q(18, 62 - u, 8, 8, "#c84a6a"); q(84, 20 + u, 5, 66, "#8a5a36"); blob(q, 86, 22 + u, 8, 11, "#e8eefc"); q(80, 21 + u, 13, 2, "#a8b8e0"); }
    if (n2 === 6) { [[14, 84, 11], [27, 74, 13], [42, 80, 14], [58, 72, 15]].forEach(([x, y, r], i) => { const v = (i + f) % 2 * 4; [-6, 3].forEach(a => q(x + a, y + r - 3, 4, 14 - v / 2, "#3a5a9a")); blob(q, x, y - v, r, r, i % 2 ? "#7ac4f0" : "#a4e0ff"); for (let j = 0; j < 12; j++) q(x - 3 + j * 0.25, y - v - r - 9 + j, Math.max(1, Math.round(j * 0.5)), 1, "#f0fcff"); q(x - 5, y - v - 6, 5, 3, "#ffffff"); }); blob(q, 76, 54 + u, 20, 19, "#8ad4fa"); [[66, 50], [82, 50]].forEach(([x, y]) => { q(x, y + u, 10, 10, "#ffffff"); q(x + 5, y + 3 + u, 4, 6, "#2a2a6a"); q(x - 1, y - 2 + u, 12, 3, "#3a6ab0"); }); q(70, 65 + u, 18, 3, "#2a3a7a"); [72, 78, 84].forEach(x => q(x, 65 + u, 3, 6, "#ffffff")); [66, 86].forEach((x, i) => { for (let j = 0; j < 14; j++) q(x + (i ? j * 0.4 : -j * 0.4), 36 - j + u, 2, 2, "#3a6ab0"); blob(q, x + (i ? 6 : -6), 21 + u, 3, 3, "#ffe04a"); }); for (let j = 0; j < 12; j++) q(76 - j * 0.3, 24 + j + u, Math.max(1, Math.round(j * 0.7)), 1, "#f0fcff"); }
  }, pale ? "#ffffff" : "#1a1230"); };
FACES["Captain Crumple"] = 5; FACES["The Chillipede"] = 6;

// ================= Our story, with the Echo Holes in it =================
Object.assign(TALES, {
  before: [["Mrs Crumb", "Morning, dears! Buns are nearly ready. Isn't Bellbrook lovely when the Great Bell rings?"], [JACK, "NOT lovely! DONG, DONG, DONG, every single morning! Well, look what I've got. The golden clapper!"], ["Mrs Crumb", "Jack, be careful! That clapper is full of old magic. Don't bang it on anything!"], [JACK, "What, like THIS?"], ["Mrs Crumb", "Oh no. The echo! It's tearing a hole in the SKY!"]],
  home0: [["Old Barley", "Gone. The bakery, the school, all my friends. The echo pulled them away into other worlds."], ["Old Barley", "But the Last Hearth is still burning. Old fire, if you can hear a silly old tortoise… please. Send us somebody BRAVE."]],
  home0b: [["Old Barley", "Goodness gracious! FLAME KNIGHTS! I thought you were only a bedtime story!"], [ME, "The Hearth called, so we came. What happened here?"], ["Old Barley", "Lullaby Jack banged the bell's clapper, and the echo ripped holes to four other worlds. He's hopped through with it!"], ["Old Barley", "My friends are lost in there too. Every world has a guard, and a great big boss at the end."], [ME, "Then we'll jump through, bring everybody home, and get that clapper back!"]],
  "in0-0": [[JACK, "Who let YOU through? Ooh, that meddling Hearth! Well, you'll never catch me!"], [ME, "After that magpie! And listen… somebody's calling for help. Let's look around."]],
  mini0: [["Captain Crumple", "HALT! Who goes there? Nobody gets past my pillow. It's the law."], [ME, "There's nobody inside that armour. It's just snow!"], ["Captain Crumple", "How RUDE!"]],
  "in1-0": [[ME, "We've landed in a whole city made of clocks! And there's a magpie feather. Jack came this way."]],
  "in2-0": [[ME, "Brrr! Islands made of icicles. Lucky we brought our own fire."]],
  mini2: [["The Chillipede", "S-s-so c-c-cold. A hundred feet, and n-n-not one s-s-sock!"], [ME, "We could knit you some?"], ["The Chillipede", "T-t-too LATE! I'm g-g-grumpy now!"]],
  "in3-0": [[ME, "Storm Peak. This is the last world. Jack's got nowhere left to hop to."]],
});
[["won3-2", "Right! That's it! I'm telling the GIANT!"]].forEach(([k, t]) => { TALES[k] = [[JACK, t]]; });
titlePage(); requestAnimationFrame(frame);
