// The bigger bits: combos, magic spells, giant rooms to explore, lost friends and the story.

// ================= Combos and smashes =================
const comboUp = () => 1 + Math.min(0.5, Math.floor((G.hits || 0) / 10) * 0.1);
const plainAttack = attack;
attack = function (h) {
  if (h.cool > 0 || h.dash > 0) return; plainAttack(h); h.count = (h.count || 0) + 1; if (h.count % 5) return;
  if (["fox", "otter"].includes(h.id)) { const bow = h.id === "fox", v = bow ? 360 : 210; [-0.3, -0.15, 0.15, 0.3].forEach(e => G.shots.push({ x: h.x, y: h.y - 4, vx: Math.cos(h.a + e) * v, vy: Math.sin(h.a + e) * v, t: 1.2, d: 11, h, kind: bow ? "arrow" : "bubble", r: 6 * reach() })); beep(0, 0.12, 700, 1000, 0.04); return; }
  const x = h.x + Math.cos(h.a) * 26, y = h.y + Math.sin(h.a) * 26, R = 58 * reach(); G.parts.push({ ring: [x, y, R], t: 0.4 }); puff(x, y, HEROES[h.id].trim, 14, 130); let any = false; awake().forEach(f => { if (gap(f, { x, y }) < R + f.r) { any = true; strike(f, 15, h, { push: 220 }); } }); if (any) { G.freeze = 0.05; shakeT = Math.max(shakeT, 0.15); } hiss(0, 0.2, 700, 90, 0.18);
};
const plainSpecial = special; special = function (h) { if (h.sp > 0) return; plainSpecial(h); smashThings(h, 90, 0, 7); };

// ================= Magic spells: find them in chests, swap when you like =================
const SPELLS = {
  fireball: ["🔥", "Fireball", 4, h => { const a = aimFor(h); G.shots.push({ x: h.x, y: h.y - 5, vx: Math.cos(a) * 270, vy: Math.sin(a) * 270, t: 1.2, d: 20, h, kind: "fireball", r: 9, boom: 1 }); hiss(0, 0.3, 900, 200, 0.12); }],
  wave: ["🌋", "Flame Wave", 6, h => { const a = aimFor(h); for (let i = 1; i < 9; i++) G.zones.push({ t: 0, delay: i * 0.05, later: () => { for (let k = -1; k < 2; k++) flame(h.x0 + Math.cos(a + k * 0.24) * i * 21, h.y0 + Math.sin(a + k * 0.24) * i * 21, 2.6, h); } }); h.x0 = h.x; h.y0 = h.y; awake().forEach(f => { if (gap(f, h) < 180 && turn(Math.atan2(f.y - h.y, f.x - h.x), a) < 0.5) strike(f, 22, h, { push: 120 }); }); hiss(0, 0.5, 1500, 200, 0.18); }],
  ward: ["🛡️", "Fire Shield", 10, h => { h.ward = 5; beep(0, 0.4, 300, 700, 0.05); }],
  comets: ["☄️", "Comet Rain", 9, h => { for (let i = 0; i < 8; i++) { const f = awake().filter(f => gap(f, h) < 300), t = f.length ? oneOf(f) : { x: h.x + rnd(-90, 90), y: h.y + rnd(-90, 90) }; G.zones.push({ t: 0, delay: 0.15 + i * 0.14, later: () => boom({ x: t.x + rnd(-14, 14), y: t.y + rnd(-14, 14), h }) }); } }],
  frost: ["❄️", "Snow Burst", 8, h => { G.parts.push({ ring: [h.x, h.y, 110], t: 0.4 }); puff(h.x, h.y, "#dff4ff", 40, 220); awake().forEach(f => { if (gap(f, h) < 110 + f.r) { strike(f, 18, h); f.slow = f.boss ? 1 : 2.4; } }); beep(0, 0.4, 1500, 500, 0.05); }],
  bolt: ["⚡", "Thunder Chain", 6, h => { let at0 = h; const hit = []; for (let i = 0; i < 7; i++) { const f = awake().filter(f => !hit.includes(f) && f.hp > 0 && gap(f, at0) < (i ? 130 : 230)).sort((p, q) => gap(p, at0) - gap(q, at0))[0]; if (!f) break; G.parts.push({ line: [at0.x, at0.y, f.x, f.y], t: 0.25 }); hit.push(f); at0 = f; strike(f, 34, h); } hiss(0, 0.25, 6000, 400, 0.18); }],
};
function boom(s) { G.parts.push({ ring: [s.x, s.y, 46], t: 0.3 }); puff(s.x, s.y, "#ff9a3a", 14, 130); hiss(0, 0.25, 800, 80, 0.2); awake().forEach(f => { if (gap(f, s) < 46 + f.r) { strike(f, 22, s.h, { push: 150 }); f.burn = 2.5; } }); flame(s.x, s.y, 1.6, s.h); smashNear(s.x, s.y, 40); }
function cast(h) {
  const T = G.things.find(t => t.kind === "spell" && gap(t, h) < 24); if (T) { const old = h.spell; h.spell = T.id; h.wait = 0; T.id = old; say(h.x, h.y - 30, SPELLS[h.spell][1] + "!", "#ffe04a"); beep(0, 0.2, 500, 900, 0.05); return; }
  if (h.wait > 0) return; h.wait = SPELLS[h.spell][2] * Math.pow(0.85, n("chorus")); SPELLS[h.spell][3](h);
}

// ================= Great big rooms: pots, chests, cages and secrets =================
const FOLK = [["Mrs Crumb", "Bakes the buns", "#c89a6a", "#e8d8c0"], ["Tumble", "Rolls everywhere", "#8a7a6a", "#c84a5a"], ["Old Fennick", "Mends the clocks", "#d8b07a", "#4a6a9a"], ["Dot", "Counts the stars", "#4a4458", "#f0c84a"], ["Barnaby", "Delivers the post", "#9a5a3a", "#3a5fb0"], ["Miss Plume", "Teaches singing", "#e8e8f0", "#a84ab0"], ["Gus", "Fixes the roofs", "#6a7a8a", "#d8843a"], ["Tilly", "Best at hide and seek", "#e0a0a0", "#5aa86a"], ["Doctor Moss", "Good with sneezes", "#7a9a6a", "#f0f0f0"], ["Pickle", "Always hungry", "#b8c86a", "#7a4a2a"], ["The Mayor", "Has a very big hat", "#a88a78", "#8a2a3a"], ["Nan Lantern", "Lights the street lamps", "#f0d8b0", "#4a3a7a"]];
const folkArt = i => sprite("folk" + i, 24, 28, q => { const [, , F, K] = FOLK[i]; q(7, 23, 4, 3, "#3a2c44"); q(13, 23, 4, 3, "#3a2c44"); q(6, 14, 12, 10, K); q(6, 14, 2, 10, tint(K, 0.2)); if (i % 3 === 0) { q(5, 2, 4, 5, F); q(15, 2, 4, 5, F); } else if (i % 3 === 1) { q(7, 0, 3, 7, F); q(14, 0, 3, 7, F); } else { blob(q, 6, 5, 2, 2, F); blob(q, 18, 5, 2, 2, F); } blob(q, 12, 10, 7, 5, F); q(8, 9, 2, 3, "#1a1230"); q(14, 9, 2, 3, "#1a1230"); q(11, 11, 2, 2, "#5a2a3a"); if (i === 10) { q(6, 4, 12, 2, "#1a1230"); q(8, 0, 8, 5, "#1a1230"); } });
const thingArt = k => sprite("thing" + k, 28, 28, q => {
  if (k === "pot") { blob(q, 14, 18, 7, 7, "#b8683a"); q(9, 9, 10, 3, "#d88a54"); q(8, 17, 12, 2, "#f0c88a"); }
  if (k === "chest" || k === "open") { q(4, 13, 20, 11, "#8a5430"); q(4, k === "open" ? 4 : 8, 20, 6, "#a86a3c"); [5, 21].forEach(x => q(x, 8, 2, 16, "#e8b83a")); q(4, 14, 20, 2, k === "open" ? "#1a1230" : "#e8b83a"); if (k === "chest") q(12, 13, 4, 5, "#fff0a0"); }
  if (k === "heart") { blob(q, 11, 13, 3, 3, "#ff5a7a"); blob(q, 17, 13, 3, 3, "#ff5a7a"); for (let j = 0; j < 7; j++) q(8 + j, 14 + j, 13 - j * 2, 1, "#ff5a7a"); }
  if (k === "coin") { blob(q, 14, 15, 4, 4, "#ffd04a"); q(10, 19, 9, 2, "#c88a2a"); q(13, 21, 3, 2, "#c88a2a"); }
});
const freeSpot = far => { let p; for (let i = 0; i < 60; i++) { p = { x: rnd(80, G.W - 80), y: rnd(120, G.H - 70) }; if (G.blocks.every(b => gap(b, p) > 42) && G.things.every(t => gap(t, p) > 40) && Math.hypot(p.x - G.W / 2, p.y - G.H + 50) > (far || 90)) break; } return p; };
function fillWild() {
  const all = G.waves.flat(); G.waves = []; const camps = Math.max(3, Math.round(all.length / 4)), put = (kind, o) => G.things.push({ kind, r: 12, ...freeSpot(), ...o }), where = []; for (let c = 0; c < camps; c++) { let p; for (let t = 0; t < 30; t++) { p = freeSpot(240); if (where.every(w => gap(w, p) > 210)) break; } where.push(p); }
  all.forEach((id, i) => { const c = i % camps, a = i * 2.4; addFoe(id, clamp(where[c].x + Math.cos(a) * 34, X0 + 16, X1 - 16), clamp(where[c].y + Math.sin(a) * 28, Y0 + 16, Y1 - 16)); Object.assign(G.foes[G.foes.length - 1], { mode: "nap", camp: c }); });
  const lost = FOLK.map((_, i) => i).filter(i => !save.found.includes(i)), who = lost.length ? oneOf(lost) : Math.floor(Math.random() * FOLK.length); put("cage", { who, hp: 3, x: clamp(where[0].x, 90, G.W - 90), y: clamp(where[0].y, 130, G.H - 80) }); put("chest"); put("chest"); put("crack"); for (let i = 0; i < 9; i++) put("pot");
}
const drop = (kind, x, y, o) => G.things.push({ kind, r: 10, x: clamp(x, X0 + 10, X1 - 10), y: clamp(y, Y0 + 10, Y1 - 10), ...o }), newSpell = () => oneOf(Object.keys(SPELLS).filter(k => G.heroes.every(h => h.spell !== k)));
function smashOne(t) {
  if (t.gone || t.hitT > time) return false; if (!["pot", "crack", "cage"].includes(t.kind)) return false; t.hitT = time + 0.15;
  if (t.kind === "pot") { t.gone = true; puff(t.x, t.y, "#d88a54", 10, 90); hiss(0, 0.1, 3000, 900, 0.1); const r = Math.random(); if (r < 0.25) drop("heart", t.x, t.y); else if (r < 0.8) drop("coin", t.x, t.y, { n: whole(2, 4) }); }
  else if (t.kind === "crack") { t.gone = true; puff(t.x, t.y, "#cfd6ff", 26, 130); say(t.x, t.y - 24, "A secret!", "#ffe04a"); [523, 659, 880].forEach((v, i) => beep(i * 0.08, 0.2, v, v, 0.05)); for (let i = 0; i < 5; i++) drop("coin", t.x + Math.cos(i * 1.25) * 24, t.y + Math.sin(i * 1.25) * 20, { n: 8 }); drop("spell", t.x, t.y, { id: newSpell() }); }
  else if (--t.hp > 0) { puff(t.x, t.y, "#c8ccd8", 6, 70); hiss(0, 0.08, 4000, 2000, 0.08); }
  else { t.kind = "friend"; t.bye = 5; puff(t.x, t.y, "#ffe04a", 26, 120); const isNew = !save.found.includes(t.who); if (isNew) { save.found.push(t.who); keep(); } say(t.x, t.y - 34, FOLK[t.who][0] + ": thank you!", "#ffe04a"); G.heroes.forEach(h => { if (!h.down) heal(h, 25); }); G.chimes += 15; [659, 784, 988].forEach((v, i) => beep(i * 0.1, 0.25, v, v, 0.05)); }
  return true;
}
function smashThings(h, L, a, wide) { G.things.slice().forEach(t => { const d = gap(t, h); if (d < L + 12 && (d < 24 || turn(Math.atan2(t.y - h.y, t.x - h.x), a) < wide / 2 + 0.3)) smashOne(t); }); }
const smashNear = (x, y, r) => G.things.slice().forEach(t => { if (Math.hypot(t.x - x, t.y - y) < r + 10) smashOne(t); }), smashAt = s => { const t = G.things.find(t => !t.gone && ["pot", "crack", "cage"].includes(t.kind) && Math.hypot(t.x - s.x, t.y - 4 - s.y) < 13); return t ? smashOne(t) : false; };
function lookAt(k) { const w = up2().length ? up2() : G.heroes, x = clamp(w.reduce((s, h) => s + h.x, 0) / w.length - 320, 0, G.W - 640), y = clamp(w.reduce((s, h) => s + h.y, 0) / w.length - 180, 0, G.H - 360); if (k === 1 || !G.cam) G.cam = { x, y }; else { G.cam.x += (x - G.cam.x) * k; G.cam.y += (y - G.cam.y) * k; } }
function moreTick(dt) {
  if (G.hitT > 0 && (G.hitT -= dt) <= 0) G.hits = 0; lookAt(Math.min(1, dt * 7)); if (G.wild && up2().length > 1) up2().forEach(h => { h.x = clamp(h.x, G.cam.x + 12, G.cam.x + 628); h.y = clamp(h.y, G.cam.y + 24, G.cam.y + 332); });
  G.heroes.forEach(h => { h.spell = h.spell || (h.id === "newt" ? "wave" : "fireball"); h.wait = Math.max(0, (h.wait || 0) - dt); if (h.down) { h.ward = 0; return; } if (h.ward > 0) { h.ward -= dt; G.shots = G.shots.filter(s => !(s.foe && Math.hypot(s.x - h.x, s.y - h.y) < 36)); awake().forEach(f => { if (gap(f, h) < 34 + f.r && !(f.wardT > time)) { f.wardT = time + 0.4; strike(f, 12, h, { echo: 1, push: 160, k: "#ff9a4a" }); f.burn = 2.5; } }); } });
  G.things = G.things.filter(t => { if (t.gone || t.kind === "friend" && (t.bye -= dt) <= 0) return false; const h = up2().find(h => gap(h, t) < 20); if (!h) return true;
    if (t.kind === "heart") { if (h.hp >= maxHp(h)) return true; heal(h, 12); return false; } if (t.kind === "coin") { G.chimes += t.n; say(t.x, t.y - 12, "+" + t.n, "#ffe08a"); beep(0, 0.08, 1200, 1600, 0.03); return false; }
    if (t.kind === "chest") { t.kind = "open"; puff(t.x, t.y, "#ffe04a", 20, 100); [523, 784].forEach((v, i) => beep(i * 0.09, 0.2, v, v, 0.05)); if (Math.random() < 0.6) drop("spell", t.x, t.y + 30, { id: newSpell() }); else { drop("heart", t.x - 18, t.y + 24); drop("heart", t.x + 18, t.y + 24); } for (let i = 0; i < 3; i++) drop("coin", t.x + (i - 1) * 26, t.y + 38, { n: 6 }); } return true; });
}
function drawThings() {
  G.things.forEach(t => { const x = Math.round(t.x), y = Math.round(t.y); if (t.kind === "crack") { ctx.fillStyle = "#1a123090"; [[-9, -3, 7, 2], [-3, -1, 6, 2], [2, 1, 8, 2], [-1, -8, 2, 7], [3, 3, 2, 7], [-7, 4, 6, 2]].forEach(([a, c, w, h]) => ctx.fillRect(x + a, y + c, w, h)); if (Math.sin(time * 3 + x) > 0.9) { ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 1, y - 4, 2, 8); ctx.fillRect(x - 4, y - 1, 8, 2); } return; }
    disc(x, y + 7, 10, "#00000040", 0.4); if (t.kind === "spell") { const b = Math.round(Math.sin(time * 4) * 2); disc(x, y - 5 + b, 11, "#3a2468"); disc(x, y - 5 + b, 9, "#8a5ad8"); ctx.font = "12px serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(SPELLS[t.id][0], x, y - 1 + b); const h = up2().find(h => gap(h, t) < 24); if (h) word((h.pad ? "," : "R") + " = swap for " + SPELLS[t.id][1], x, y - 26, "#ffe04a", 12); return; }
    if (t.kind === "cage" || t.kind === "friend") { at(folkArt(t.who), x, y - 18 - (t.kind === "friend" ? Math.abs(Math.sin(time * 7)) * 6 : 0)); if (t.kind === "cage") { ctx.fillStyle = "#8a90a8"; for (let i = -14; i <= 14; i += 7) ctx.fillRect(x + i - 1, y - 24, 2, 34); ctx.fillStyle = "#c8ccd8"; ctx.fillRect(x - 16, y - 26, 33, 3); ctx.fillRect(x - 16, y + 8, 33, 3); word("Help!", x, y - 32 + Math.sin(time * 5) * 2, "#ffb0c0", 12); } return; } at(thingArt(t.kind), x, y - 16); });
}
const plainHero = drawHero; drawHero = function (h) { plainHero(h); if (h.ward > 0) for (let i = 0; i < 5; i++) { const a = time * 5 + i * TAU / 5, x = h.x + Math.cos(a) * 28, y = h.y - 6 + Math.sin(a) * 24; disc(x, y, 5, FLAMES[h.id][1]); disc(x, y - 1, 3, FLAMES[h.id][3]); } };
function drawMore() {
  G.heroes.forEach((h, i) => { const x = i ? 618 : 178; if (!h.spell) return; disc(x, 347, 10, h.wait > 0 ? "#3a3450" : "#8a5ad8"); ctx.globalAlpha = h.wait > 0 ? 0.45 : 1; ctx.font = "12px serif"; ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText(SPELLS[h.spell][0], x, 351); ctx.globalAlpha = 1; if (h.wait > 0) word(Math.ceil(h.wait), x, 351, "#fff", 10); });
  if (G.hits >= 5) { word(G.hits + " HITS!", 628, 44, G.hits >= 50 ? "#ff7a5a" : G.hits >= 20 ? "#ffb04a" : "#ffe04a", 14 + Math.min(8, G.hits / 8), "right"); if (comboUp() > 1) word("+" + Math.round((comboUp() - 1) * 100) + "% damage", 628, 58, "#fff", 10, "right"); }
  if (G.wild && up2().length) { const h = up2()[0], point = (o, k, s) => { const x = o.x - G.cam.x, y = o.y - G.cam.y; if (x > 0 && x < 640 && y > 0 && y < 338) return; const px = clamp(x, 26, 614), py = clamp(y, 80, 318), a = Math.atan2(y - py || y - 180, x - px || x - 320); ctx.fillStyle = k; for (let i = 0; i < 9; i++) { const w = 9 - i; for (let j = -w; j <= w; j += 2) ctx.fillRect(Math.round(px + Math.cos(a) * i - Math.sin(a) * j * 0.7), Math.round(py + Math.sin(a) * i + Math.cos(a) * j * 0.7), 2, 2); } word(s, px - Math.cos(a) * 14, py - Math.sin(a) * 14 + 4, k, 11); }, f = nearest(h) && G.foes.slice().sort((p, q) => gap(p, h) - gap(q, h))[0], c = G.things.find(t => t.kind === "cage"); if (f && !G.foes.some(o => gap(o, h) < 200)) point(f, "#ff8a8a", "zzz"); if (c) point(c, "#ffb0c0", "Help!"); if (G.phase === "doors") point({ x: G.W / 2, y: 40 }, "#9ff0e0", "Doors"); }
}

// ================= Lullaby Jack, the magpie who stole the clapper =================
TRICKS.push(["aim", "charge", "rows", "spiral", "helpers", "ring"]);
function addJack() { const last = G.room === ROOMS, hp = (last ? 2600 : G.realm === 1 ? 900 : 2000) * (G.heroes.length > 1 ? 1.6 : 1); if (last) G.heroes.forEach(h => { if (h.down) { h.down = false; h.hp = 1; } heal(h, maxHp(h) * 0.5); }); G.foes.push({ boss: true, jack: true, n: 4, name: "Lullaby Jack", x: 320, y: 140, r: 24, hp, max: hp, hit: 10 + G.realm * 3, speed: 62, t: 1.2, move: last ? 2 : 0, mode: "think", slow: 0, walk: 0, dir: 1, hurt: 0, kx: 0, ky: 0, burn: 0 }); story("jack" + G.realm + (last ? "end" : "")); }
const JACK = "Lullaby Jack", ME = "me", TALES = {
  "in0-0": [[JACK, "Hush now, little knights! See this golden clapper? It USED to live in your Great Bell."], [ME, "Jack! Without that, the bell can't ring. Everybody's fallen asleep!"], [JACK, "Exactly! Lovely and quiet. And ooh, it's so SHINY. Nighty-night!"], [ME, "After that magpie! And listen… somebody's calling for help. Let's look around."]],
  "in0-5": [[JACK, "You again? Mumblecap, wake up and sit on them, would you?"], ["Mumblecap", "Mmmbl… five more minutes… HIC!"]],
  "in1-0": [[ME, "Tick, tock… listen to all those cogs. Jack came this way. He's dropped a feather."]],
  "jack1": [[JACK, "STILL awake? Fine. I'll play you to sleep myself. I know four hundred lullabies!"], [ME, "And I know one very loud BONK."]],
  "won1-2": [[JACK, "Ow, ow, OW! My best tail feathers! You haven't heard the last of me!"]],
  "in1-5": [["Professor Tock", "Late! Late! LATE! The magpie says YOU stopped my clock!"], [ME, "He's fibbing, Professor!"], ["Professor Tock", "No time to explain! There's NO TIME!"]],
  "won1-5": [["Professor Tock", "Oh… my hands are moving again. Tick. Tock. Thank you. That magpie has fooled us all."]],
  "in2-5": [["Lady Flurry", "Shhh! Jack promised my moths peace and quiet for ever and ever."], [ME, "But who will see them dance, if everybody's asleep?"], ["Lady Flurry", "…I said SHHH!"]],
  "won2-5": [["Lady Flurry", "You're right. Quiet is no fun with nobody to share it. Go up, little ones. He's hiding behind the giant."]],
  "jack3": [[JACK, "How are you STILL awake? Do you eat alarm clocks for breakfast?"], [ME, "Give the clapper back, Jack. Last chance!"], [JACK, "Never! Twice as fast this time!"]],
  "won3-2": [[JACK, "Right! That's it! I'm telling the GIANT!"]],
  "in3-5": [["Big Yawn", "WHO… is making… all that NOISE? Jack says bells BITE."], [ME, "Bells don't bite! You've been tricked, like everybody else."], ["Big Yawn", "Too sleepy… to listen. Must… STOMP."]],
  "jack3end": [["Big Yawn", "Oh. That was a good stomp. I feel much better. Jack… you told me a fib."], [JACK, "Nobody rings that bell! NOBODY! I'll stop you myself!"]],
  "end": [[JACK, "Stop, stop! I give up. *sniff* It wasn't only because it's shiny."], [JACK, "Every morning that bell went DONG and made me jump right out of my nest. I was scared of it."], [ME, "Why didn't you say so? Come and ring it with us. It isn't scary when you're the one doing it."], [JACK, "…Really? Me? Can I hold the shiny bit?"]],
};
const FACES = { [JACK]: 4, Mumblecap: 0, "Professor Tock": 1, "Lady Flurry": 2, "Big Yawn": 3 };
function story(key, then = shut) {
  const T = TALES[key]; if (!T || save.seen.includes(key)) { if (then !== shut) then(); return; } let i = 0; const done = () => { save.seen.push(key); keep(); then(); };
  const show = () => { const [who, text] = T[i], h = G.heroes[i % G.heroes.length]; page(() => "<div class='talk'><canvas></canvas><div><b>" + (who === ME ? HEROES[h.id].name : who) + "</b><p>" + text + "</p></div></div>" + b(i < T.length - 1 ? "Next ▶" : "Let's go!", () => ++i < T.length ? show() : done()) + (T.length > 1 ? b("Skip", done, "quiet") : "")); document.querySelector("#panel button").id = "next"; portrait(who === ME ? heroArt(h.id, 0) : who === "Old Barley" ? barleyArt(0) : who === "Mrs Crumb" ? folkArt(0) : bossArt(FACES[who], 0)); }; show();
}
function paintFolk() { document.querySelectorAll("canvas[data-folk]").forEach(c => { c.width = c.height = 28; c.getContext("2d").drawImage(folkArt(+c.dataset.folk), 2, 0); }); }
