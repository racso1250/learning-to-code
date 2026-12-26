// Baby animals: born on your farm, bought from Juniper, or trotting along behind their wild mums.

const BABY = { hen: "chick", sheep: "lamb", cow: "calf", darksheep: "black lamb", highland: "fluffy calf", quail: "quail chick", duck: "duckling", goose: "gosling", turkey: "turkey chick", peacock: "peachick", ostrich: "ostrich chick", goat: "goat kid", alpaca: "baby alpaca", pig: "piglet", rabbit: "baby bunny", guineapig: "guinea pig pup", horse: "foal", donkey: "donkey foal" };
const BIRDS = ["hen", "quail", "duck", "goose", "turkey", "peacock", "ostrich"], GROW_DAYS = 4;
const looksLike = a => a.baby ? "baby_" + a.k : a.k, babyCost = k => Math.round(ANIMALS[k].cost * 0.6 / 10) * 10;
const kindName = a => a.baby ? BABY[a.k] : ANIMALS[a.k].name.toLowerCase();

// ================= What they look like: big heads, big eyes and little legs. They face right and stand on y = 27 =================
function chickBody(q, s, k, o = {}) {
  const leg = o.leg || "#f09a2a", up = o.tall || 0; q(14, 23 - up, 1, 4 + up - Math.max(0, s), leg); q(18, 23 - up, 1, 4 + up - Math.max(0, -s), leg);
  ball(q, 15, 21 - up, 5, k, 4); ball(q, 14, 20 - up, 2, shade(k, 0.35)); q(9, 19 - up, 2, 2, shade(k, -0.15)); q(13, 21 - up, 4, 2, shade(k, -0.18));
  if (o.neck) q(18, 16 - up - o.neck, 3, o.neck + 4, k); const y = 15 - up - (o.neck || 0); ball(q, 19, y, 4, k); q(17, y - 3, 3, 1, shade(k, 0.4)); q(20, y - 1, 2, 2, EYE); q(20, y - 1, 1, 1, "#ffffff"); q(18, y + 1, 1, 1, "#ffa8a0"); q(23, y, o.bill ? 3 : 2, 2, o.beak || "#f08a1f");
  if (o.stripe) { q(16, y - 4, 4, 1, o.stripe); q(10, 18 - up, 7, 1, o.stripe); q(11, 21 - up, 5, 1, o.stripe); } if (o.crest) { q(18, y - 7, 1, 3, o.crest); q(20, y - 6, 1, 2, o.crest); q(17, y - 8, 2, 1, o.crest); }
}
function littleBeast(q, s, k, o = {}) {
  const leg = o.leg || shade(k, -0.25), h = o.long ? 6 : 4, y = 27 - h - 6; [10, 13, 18, 21].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, y + 5, 2, h + 1, i % 2 ? shade(leg, -0.2) : leg));
  body(q, 9, y, 24, y + 7, k, o.patch); if (o.belly) q(12, y + 6, 9, 1, o.belly); if (o.tail) o.tail(y); const a = y - 7, f = o.face || k; body(q, 18, a, 28, a + 9, f); if (o.muzzle) { q(24, a + 5, 6, 4, o.muzzle); q(27, a + 6, 1, 1, "#7a4040"); q(29, a + 6, 1, 1, "#7a4040"); }
  q(23, a + 3, 2, 3, EYE); q(23, a + 3, 1, 1, "#ffffff"); q(27, a + 3, 1, 3, EYE); q(21, a + 6, 2, 1, "#ff9a98"); if (o.ears) o.ears(a);
}
function babyArt(q, c, k, s) {
  const wool = (dark, ramp2, face) => { [10, 13, 19, 22].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 22, 2, 5, i % 2 ? shade(dark, -0.2) : dark)); lumps(c, [[11, 19, 4], [20, 19, 4], [15, 17, 5], [15, 20, 4]], ramp2, 0.35); body(q, 19, 11, 28, 20, face); q(20, 9, 6, 4, ramp2[3]); q(21, 8, 4, 1, ramp2[4]); q(16, 13, 4, 2, face); q(23, 14, 2, 3, EYE); q(23, 14, 1, 1, "#ffffff"); q(27, 14, 1, 3, EYE); q(25, 18, 2, 1, "#e08a90"); };
  const upEars = (k2, inner) => a => { q(18, a - 4, 3, 5, k2); q(25, a - 4, 3, 5, k2); q(19, a - 3, 1, 3, inner); q(26, a - 3, 1, 3, inner); }, sideEars = k2 => a => { q(14, a + 2, 4, 2, k2); q(15, a + 4, 3, 1, shade(k2, -0.2)); };
  ({
    hen() { chickBody(q, s, "#ffd84a"); }, quail() { chickBody(q, s, "#c89a68", { stripe: "#5a3a28" }); }, duck() { chickBody(q, s, "#ffdc5a", { bill: 1, stripe: "#9a7a3a" }); }, goose() { chickBody(q, s, "#d8d490", { bill: 1, neck: 2, beak: "#5a5460" }); },
    turkey() { chickBody(q, s, "#e8c088", { stripe: "#8a5434" }); }, peacock() { chickBody(q, s, "#d8b888", { crest: "#3a8a8a" }); }, ostrich() { chickBody(q, s, "#d0b088", { neck: 4, tall: 4, stripe: "#6a4a38", leg: "#c89a78" }); },
    sheep() { wool("#4a3a48", ["#9c8ea8", "#c8bccc", "#e8e0e8", "#faf6f4", "#ffffff"], "#6a5464"); }, darksheep() { wool("#c8b09c", ["#241c30", "#3a3048", "#4e4460", "#685c7a", "#8a7e9a"], "#ecd8c0"); },
    alpaca() { [11, 14, 18, 21].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 21, 2, 6, i % 2 ? "#c8a888" : "#e0c8a8")); const R = ["#b89878", "#d8bc98", "#f0dcc0", "#fff0dc", "#ffffff"]; lumps(c, [[12, 19, 4], [18, 19, 4], [15, 17, 4]], R, 0.35); q(19, 9, 4, 9, R[2]); q(19, 9, 1, 9, R[3]); body(q, 19, 5, 28, 12, R[2]); lumps(c, [[21, 5, 3]], R, 0.3); q(19, 1, 2, 4, R[1]); q(23, 1, 2, 4, R[1]); q(23, 7, 2, 2, EYE); q(23, 7, 1, 1, "#ffffff"); q(26, 9, 2, 1, "#a87878"); },
    cow() { littleBeast(q, s, "#fbf4ea", { long: 1, leg: "#e8dcd4", face: "#fbf4ea", muzzle: "#f0b4ac", patch: (x, y) => Math.hypot((x - 13) / 3.4, (y - 19) / 3) < 1 ? "#8a5236" : null, tail: y => { q(8, y + 1, 1, 6, "#8a5236"); q(7, y + 6, 2, 2, "#5a3226"); }, ears: a => { sideEars("#8a5236")(a); q(18, a, 4, 4, "#8a5236"); } }); },
    highland() { littleBeast(q, s, "#d07a34", { long: 1, leg: "#a85a24", muzzle: "#f0c098", tail: y => q(7, y + 1, 2, 7, "#a85a24"), ears: a => { sideEars("#a85a24")(a); for (let i = 18; i < 28; i++) q(i, a - 1, 1, 3 + (i * 5) % 3, i % 2 ? "#f0a860" : "#d8803a"); } }); for (let i = 10; i < 23; i += 2) q(i, 22, 1, 2, "#a85a24"); },
    goat() { littleBeast(q, s, "#f4ead8", { long: 1, leg: "#c8a888", muzzle: "#fff8ec", patch: x => x < 14 ? "#a8704a" : null, tail: y => q(7, y - 1, 3, 3, "#a8704a"), ears: a => { sideEars("#a8704a")(a); q(21, a - 2, 1, 3, "#c8b898"); q(24, a - 2, 1, 3, "#c8b898"); } }); },
    pig() { littleBeast(q, s, "#f8a8b0", { leg: "#e08a98", tail: y => { q(7, y + 1, 2, 1, "#e08a98"); q(6, y + 2, 1, 2, "#e08a98"); q(7, y + 4, 1, 1, "#e08a98"); }, ears: a => { q(18, a - 2, 3, 3, "#e08a98"); q(25, a - 2, 3, 3, "#e08a98"); q(25, a + 5, 5, 3, "#ffc8cc"); q(26, a + 6, 1, 1, "#a85060"); q(28, a + 6, 1, 1, "#a85060"); } }); },
    rabbit() { littleBeast(q, s, "#e8d0b0", { tail: y => ball(q, 8, y + 4, 2, "#ffffff"), ears: a => { q(19, a - 7, 3, 8, "#e8d0b0"); q(24, a - 7, 3, 8, "#d8bc98"); q(20, a - 6, 1, 6, "#ffb0b8"); q(25, a - 6, 1, 6, "#ffb0b8"); q(27, a + 5, 1, 1, "#e06a80"); } }); },
    guineapig() { [12, 16, 20].forEach((x, i) => q(x + (i % 2 ? -1 : 1) * s, 25, 2, 2, "#e0a088")); body(q, 9, 17, 26, 26, "#fff4e4", x => x < 15 ? "#c8783c" : x > 20 ? "#3a2a30" : null); q(18, 16, 3, 3, "#8a5040"); q(22, 20, 2, 2, EYE); q(22, 20, 1, 1, "#ffffff"); q(25, 22, 1, 1, "#ff9aa0"); q(12, 15, 5, 2, "#e09a58"); },
    horse() { littleBeast(q, s, "#c88850", { long: 1, leg: "#a86a3c", muzzle: "#f0d0a8", tail: y => q(6, y, 3, 8, "#5a3226"), ears: a => { upEars("#c88850", "#f0b8a0")(a); q(16, a - 1, 3, 9, "#5a3226"); q(20, a - 2, 5, 3, "#5a3226"); q(24, a + 1, 2, 3, "#fff4e4"); } }); },
    donkey() { littleBeast(q, s, "#a09aa8", { long: 1, leg: "#7a7484", muzzle: "#f0eae8", tail: y => { q(8, y + 1, 1, 5, "#7a7484"); q(7, y + 6, 2, 2, "#3a3440"); }, ears: a => { q(18, a - 6, 3, 7, "#8a8494"); q(24, a - 6, 3, 7, "#8a8494"); q(19, a - 5, 1, 5, "#e8b8b8"); q(25, a - 5, 1, 5, "#e8b8b8"); q(16, a, 2, 7, "#4a4450"); } }); },
    dog() { littleBeast(q, s, "#d8a468", { muzzle: "#f4dcb4", belly: "#f4dcb4", tail: y => q(6, y - 2 + Math.floor(t * 7) % 2, 3, 4, "#b8824c"), ears: a => { q(16, a + 1, 3, 6, "#8a5c44"); q(27, a - 1, 2, 4, "#8a5c44"); q(29, a + 5, 2, 2, "#2a1626"); q(18, a + 9, 7, 1, "#3a86d8"); } }); },
    cat() { littleBeast(q, s, "#f0a850", { belly: "#fff0dc", patch: x => x % 4 === 0 ? "#c8742c" : null, tail: y => q(7, y - 5 + Math.floor(t * 2) % 2, 2, 7, "#f0a850"), ears: a => { upEars("#f0a850", "#f8b0a0")(a); q(24, a + 6, 4, 2, "#fff0dc"); q(26, a + 6, 1, 1, "#e06a80"); q(18, a + 9, 7, 1, "#d84a8a"); } }); },
  })[k]();
}
Object.keys(BABY).forEach(k => { const c = chr(nextIcon++); ANIMALS[k].babyIcon = c; ICONS[c] = g => fit(psprite("icbaby" + k, 34, 30, c2 => babyArt((...r) => dotpx(c2, ...r), c2, k, 0), "#2e1a2c"), g); });
for (const k of ["dog", "cat"]) { const c = chr(nextIcon++); ICONS[c] = g => fit(psprite("icbaby" + k, 34, 30, c2 => babyArt((...r) => dotpx(c2, ...r), c2, k, 0), "#2e1a2c"), g); BABY[k + "Icon"] = c; }

// ================= Being born and growing up =================
const freshNames = () => PET_NAMES.filter(n => !S.animals.some(a => a.name === n));
// Every night: babies who ate get a day older, and happy pairs might have a new one
function babyNight() {
  for (const a of S.animals) if (a.baby && a.ate && --a.baby <= 0) { delete a.baby; delete a.mum; delete a.born; a.age = 0; S.raised = (S.raised || 0) + 1; S.news.push(ANIMALS[a.k].icon + " <b>" + safe(a.name) + "</b> is all grown up, and a real " + ANIMALS[a.k].name.toLowerCase() + " now!"); }
  const kinds2 = Object.keys(ANIMALS).filter(k => !ANIMALS[k].wild).sort(() => Math.random() - 0.5);
  for (const k of kinds2) {
    const pair = S.animals.filter(a => a.k === k && !a.baby && a.ate && (a.love || 0) >= 3); if (pair.length < 2 || Math.random() > 0.2) continue;
    const mum = pick(pair), h = living(livesIn(mum)) < HOMES[livesIn(mum)] ? livesIn(mum) : roomFor(k); if (!h) continue;
    const names = freshNames(); S.animals.push({ k, home: h, name: pick(names.length ? names : ["Tiny"]), love: 0, age: 0, fed: true, baby: GROW_DAYS, mum: mum.name, born: true });
    S.news.push(ANIMALS[k].babyIcon + " <b>" + (BIRDS.includes(k) ? "An egg has hatched!" : "A baby has been born!") + "</b> " + safe(mum.name) + " has a tiny " + BABY[k] + ". Go and give it a name!"); return;
  }
}
function nameBaby(p) {
  const a = p.a, some = freshNames().sort(() => Math.random() - 0.5).slice(0, 6); if (!some.length) some.push(a.name);
  panel("<h2>" + ANIMALS[a.k].babyIcon + " A new " + BABY[a.k] + "!</h2><p>It wobbles over and sniffs your boots. What will you call it?</p>" + some.map(n => btn(n, () => { a.name = n; delete a.born; closePanel(); petAnimal(p); })).join(" ") + "<p></p>" + btn("🎲 More names", () => nameBaby(p), "alt"));
}
const mumOf = (p, list) => list.find(o => !o.a.baby && o.a.name === p.a.mum && o.a.k === p.a.k) || list.find(o => !o.a.baby && o.a.k === p.a.k && livesIn(o.a) === livesIn(p.a));
// Babies stay close to their mum. If they get left behind, they run to catch up
function stayClose(p, list) { if (!p.a.baby || p === riding) return 1; const m = mumOf(p, list); if (!m) return 1; const d = Math.hypot(m.x - p.x, m.y - p.y); if (d > 1.5) { p.tx = m.x; p.ty = m.y; p.wait = Math.max(p.wait, 0.5); return 1.5; } if (p.tx === m.x) { p.tx = p.x; p.ty = p.y; } return 1; }

// ================= A puppy or a kitten, to be your pet's little friend =================
let pup = null;
const pupKind = () => S.pet === "cat" ? "cat" : "dog", pupWord = () => pupKind() === "cat" ? "kitten" : "puppy";
function pupRow() {
  return "<h3>Little friends</h3><div class='rows'>" + (S.pup ? row(BABY[pupKind() + "Icon"], safe(S.pup), "Your " + pupWord() + ". It goes everywhere with " + safe(S.petName) + ".", "⭐") : row(BABY[pupKind() + "Icon"], "A " + pupWord(), "A little friend for " + safe(S.petName), "🪙 500" + btn("Take it home", () => { if (S.coins < 500) return; coins(-500); S.pup = pick(freshNames().length ? freshNames() : ["Tiny"]); pup = null; playJingle(); store(); DOORS.ranch(); toast("💗 Meet " + safe(S.pup) + "! " + safe(S.petName) + " can't stop wagging."); }, "", S.coins < 500))) + "</div>";
}
function pupTick(dt) {
  if (!S.pup || !pet) { pup = null; return; } if (!pup || Math.hypot(pet.x - pup.x, pet.y - pup.y) > 9) pup = { x: pet.x - 0.8, y: pet.y + 0.2, face: 1, walk: 0 };
  const dx = pet.x - pup.x, dy = pet.y - pup.y, d = Math.hypot(dx, dy); if (d > 1) { const s = Math.min(6, d * 2) * dt; pup.x += dx / d * s; pup.y += dy / d * s; pup.walk += dt * 1.3; pup.face = dx < 0 ? -1 : 1; } else pup.walk = 0;
}
function drawPup(x, add) { if (S.pup && pup) add(pup.y * T, () => animal(x, "baby_" + pupKind(), pup.x * T, pup.y * T, pup.face, pup.walk, t)); }
function pupAction() { return S.pup && pup && S.pupped !== today() && Math.hypot(me.x - pup.x, me.y - pup.y) < 1 ? ["Cuddle " + safe(S.pup), () => { S.pupped = today(); heartsAt(pup.x, pup.y - 0.6); S.energy = Math.min(S.max, S.energy + 5); playTone(0, 0.1, 800, 1200, 0.1); toast("💗 " + safe(S.pup) + " falls over, it's so happy. +5 energy"); }] : null; }

// ================= Wild mums with little ones trotting behind, in spring and summer =================
const HAS_KIDS = ["rabbit", "squirrel", "hedgehog", "fox", "deer", "badger", "mallard", "swan", "otter", "seal", "turtle", "seaturtle", "fennec", "camel"];
const tinyArt = (id, f, face) => { const a = creatureArt(id, f, face), w = Math.round(a.w / PX * 0.6), h = Math.round(a.h / PX * 0.6); return psprite("tiny" + id + f + face, w, h, c => { c.imageSmoothingEnabled = false; c.drawImage(a, 0, 0, w, h); }); };
function addKids(w) { if (w && HAS_KIDS.includes(w.id) && S.season < 2 && Math.random() < 0.5) w.kids = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, (_, i) => ({ x: w.x + 0.3 * (i + 1), y: w.y, walk: 0, face: -1 })); }
function kidsTick(dt) { for (const w of wild) if (w.kids) { const gap = Math.max(0.55, CREATURES[w.id].size[0] * PX / T * 0.62); let lead = w; for (const k of w.kids) { const dx = lead.x - k.x, dy = lead.y - k.y, d = Math.hypot(dx, dy); if (d > gap + 0.05) { const s = Math.min(d - gap, dt * Math.max(1.8, d * 3)); k.x += dx / d * s; k.y += dy / d * s; k.walk += dt; k.face = dx > 0 ? 1 : -1; } else if (Math.abs(dx) < gap * 0.8 && d < gap * 0.9) { k.x -= (dx || lead.face || 1) > 0 ? dt : -dt; k.walk += dt; } else k.walk = 0; lead = k; } } }
function drawKids(x, w, add) {
  const swim = CREATURES[w.id].go === "swim"; w.kids.forEach((k, i) => add(k.y * T, () => { const a = tinyArt(w.id, k.walk || swim ? Math.floor(t * 7 + i) % 2 : 0, k.face), up = swim ? Math.sin(t * 2 + i) * 2 : k.walk ? Math.abs(Math.sin(t * 11 + i)) * 6 : 0; if (!swim) { x.fillStyle = "rgba(40,20,50,.22)"; x.fillRect(snap(k.x * T - a.w * 0.3), snap(k.y * T - 3), snap(a.w * 0.6), 3); } put(x, a, k.x * T - a.w / 2, k.y * T - a.h - up + 3); }));
}
const ducklingArt = f => psprite("pondling" + f, 9, 9, c => { const q = (x, y, w, h, k) => dotpx(c, f ? 9 - x - w : x, y, w, h, k); q(1, 4, 6, 3, "#ffd84a"); q(4, 1, 4, 4, "#ffe470"); q(6, 2, 1, 1, "#1d1220"); q(8, 3, 1, 1, "#f08a1f"); q(1, 7, 7, 1, "#d8f0fc"); });
MEDALS.push(["Baby Boom", "Help 3 baby animals to grow up", () => (S.raised || 0) >= 3], ["Little Footprints", "Meet 5 wild families with babies", () => (S.kidsMet || 0) >= 5]);
