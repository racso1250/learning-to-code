// ================= Golden crops, festivals, letters, stories, storms, crows, hats, medals and surprises =================

// ---- Golden crops: worth double ----
Object.keys(CROPS).forEach(id => { const I = ITEMS[id]; thing("gold_" + id, "Golden " + I.name, I.sell * 2, (q, B, c) => { ICONS[I.icon](c); [[13, 1, 1, 5], [11, 3, 5, 1], [12, 2, 3, 3]].forEach(r => q(...r, "#ffd63a")); q(13, 3, 1, 1, "#ffffff"); }, { crop: true, food: I.food * 2 }); });
const plainId = id => id.replace("gold_", ""), isGolden = food => Math.random() < 0.04 + skill("farm") * 0.02 + (food ? 0.1 : 0) + (wearing("harvest") ? 0.08 : 0) + luckNow() * 0.01;
POTS.filter(id => CROPS[id]).forEach(id => { MACHINES.jampan.takes["gold_" + id] = one("jar_" + id, 2); if (FRUIT.includes(id)) MACHINES.juicer.takes["gold_" + id] = one("juice_" + id, 2); });

// ---- Giant crops, and stones that fall from the sky ----
const CAN_BE_GIANT = ["melon", "pumpkin", "frostcab", "yam"];
// A giant is three squares wide, so its sides count too. Gives back the middle square
const giantAt = (x, y) => [0, -1, 1].map(i => key(x + i, y)).find(k => S.objs[k] && S.objs[k].k === "giant");
function growGiants() {
  for (const [k, s] of Object.entries(S.soil)) {
    if (!s.crop || !CAN_BE_GIANT.includes(s.crop.id) || Math.random() > 0.2) continue; const [x, y] = k.split(",").map(Number), nine = []; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) nine.push(key(x + i, y + j));
    if (!nine.every(a => S.soil[a] && S.soil[a].crop && S.soil[a].crop.id === s.crop.id && ripe(S.soil[a].crop) && !S.objs[a])) continue;
    const id = s.crop.id; nine.forEach(a => delete S.soil[a]); S.objs[key(x, y + 1)] = { k: "giant", id, hp: 6 }; S.news.push("🌟 Three rows of " + CROPS[id].name.toLowerCase() + " have grown together into <b>one GIANT one</b>! Chop it with your axe."); return;
  }
}
function extraArt(k, o) {
  if (k === "giant") return psprite("giant" + o.id, 50, 50, c => {
    const q = (...r) => dotpx(c, ...r), K = { melon: "#3f9a4a", pumpkin: "#f5821f", frostcab: "#9fe0d0", yam: "#b0506a" }[o.id];
    for (let y = -19; y <= 19; y++) for (let i = -23; i <= 23; i++) { const d = Math.hypot(i / 23.4, y / 19.4); if (d > 1) continue; const rib = o.id === "frostcab" ? Math.sin(d * 14 + Math.atan2(y, i) * 5) * 0.25 : o.id === "melon" ? (Math.sin(i * 0.75 + Math.sin(y * 0.4)) > 0.45 ? -0.35 : 0.05) : o.id === "yam" ? (hash(i >> 1, y) < 0.12 ? -0.25 : 0) : Math.abs(i) % 9 > 7 ? -0.25 : 0.04; q(25 + i, 28 + y, 1, 1, shade(K, rib - i / 23 * 0.13 - y / 19 * 0.2)); }
    q(22, 3, 6, 8, "#5a7a34"); q(22, 3, 2, 8, "#8fb45e"); q(28, 5, 9, 4, "#4c9a38"); q(28, 5, 9, 1, "#8fcc50"); q(12, 16, 7, 3, shade(K, 0.6));
  }, EDGE, [25, 46, 22]);
  if (k === "skyrock") return psprite("skyrock", 30, 30, c => { const q = (...r) => dotpx(c, ...r); lumps(c, [[9, 19, 8], [20, 19, 8], [15, 12, 10]], ["#241c40", "#3a3064", "#54488c", "#7a6cb8", "#a89ae0"], 0.22, 6); [[8, 12], [17, 8], [22, 18], [13, 20]].forEach(([x, y]) => { q(x, y, 3, 3, "#ffd63a"); q(x, y, 1, 1, "#ffffff"); }); }, EDGE, [15, 26, 13]);
  if (k === "rock" && o.ore === "mystery") return psprite("mysteryrock", 20, 18, c => { const q = (...r) => dotpx(c, ...r); ball(q, 10, 10, 8, "#7a7890", 7); q(5, 5, 3, 2, "#b8b6cc"); [[11, 4, 2, 2], [10, 6, 2, 2], [8, 8, 4, 1], [10, 9, 2, 2], [9, 11, 2, 2], [8, 13, 2, 1]].forEach(r => q(...r, "#ffe04a")); q(11, 4, 1, 1, "#ffffff"); q(9, 8, 1, 1, "#ffffff"); }, "#2c2444", [10, 16, 9]);
  return null;
}
// Hitting the really big things. True if there was one there
function hitBig(o, tool, f, k, lv) {
  const big = place === "valley" && giantAt(f.x, f.y); if (big) { k = big; o = S.objs[k]; }
  if (!o || o.k !== "giant" && o.k !== "skyrock") return false; const right = o.k === "giant" ? "axe" : "pick"; if (tool !== right) { if (tool === "axe" || tool === "pick") { sfx.no(); toast(o.k === "giant" ? "Use your axe for this one!" : "Use your hammer for this one!"); return true; } return false; }
  spend(2); o.shake = 0.3; o.hp -= 1 + lv; if (right === "axe") sfx.chop(); else sfx.clink(); bits(f, right === "axe" ? CROPS[o.id].c : "#7a6cb8"); if (o.hp > 0) return true;
  delete S.objs[k]; playPoof(); if (o.k === "giant") { give(o.id, 15 + Math.floor(Math.random() * 7)); gain("farm", 30); } else { give("star", 6); give("mystery", 2); gain("mine", 25); } return true;
}

// ---- What happens while you're asleep ----
thing("bottledstorm", "Bottled Lightning", 300, (q, B) => { q(4, 5, 10, 12, "#a8d8f4"); q(5, 6, 8, 10, "#2a3a6a"); q(6, 1, 6, 4, "#8a5434"); q(9, 6, 3, 4, "#ffe04a"); q(7, 9, 4, 2, "#ffe04a"); q(7, 11, 2, 4, "#ffe04a"); q(5, 6, 1, 8, "#ffffff"); });
thing("rainbell", "Rain Bell", 200, (q, B) => { q(7, 1, 4, 3, "#ffc93a"); q(5, 4, 8, 8, "#5a9ad0"); q(5, 4, 2, 8, "#a8d8f4"); q(3, 12, 12, 2, "#8cc0f0"); q(8, 14, 2, 3, "#ffc93a"); }, { about: "Ring it and it'll rain tomorrow" }); MAKE["Useful things"].rainbell = { bottledstorm: 1, copperbar: 1 };
buildable("Useful things", "stormrod", "Storm Catcher", "Catches lightning in a bottle on stormy days", { copperbar: 1, silver: 3 }, 20, 40, q => { q(9, 3, 2, 26, "#8c96b0"); q(9, 3, 1, 26, "#ffffff"); q(8, 0, 4, 4, "#ffc93a"); [9, 15, 21].forEach(y => { q(5, y, 10, 2, "#e8782a"); q(5, y, 10, 1, "#ffb078"); }); q(4, 28, 12, 9, "#a8d8f4"); q(5, 29, 10, 7, "#2a3a6a"); q(3, 36, 14, 3, WOOD3); });
function crows() {
  if (S.season === 3 || S.rain || built("sundial")) return; const guards = Object.entries(S.objs).filter(([, o]) => o.k === "scarecrow").map(([k]) => k.split(",").map(Number)), all = Object.keys(S.soil).filter(k => S.soil[k].crop); if (all.length < 15) return;
  const open = all.filter(k => { const [x, y] = k.split(",").map(Number); return !guards.some(g => Math.hypot(g[0] - x, g[1] - y) < 8); }); if (!open.length || Math.random() > 0.3) return;
  const k = pick(open), name = CROPS[S.soil[k].crop.id].name.toLowerCase(); delete S.soil[k].crop; S.news.push("🐦 A cheeky crow ate one of your plants (" + name + ")! A <b>scarecrow</b> keeps crows away from everything nearby.");
}
function surprise() {
  const r = Math.random(); if (r > 0.12) return;
  if (r < 0.04 && Object.values(S.soil).some(s => s.crop)) { Object.values(S.soil).forEach(s => { if (s.crop) s.crop.age++; }); S.news.push("🧚 You dreamed of tiny silver wings. This morning <b>all your plants have grown extra</b>!"); return; }
  if (r < 0.08) for (let i = 0; i < 60; i++) { const x = Math.floor(rnd(6, 31)), y = Math.floor(rnd(18, 32)); if (!canPlace(x, y) || nearImportant(x, y)) continue; S.objs[key(x, y)] = { k: "skyrock", hp: 8 }; S.news.push("🌠 WHOOSH! Something fell out of the sky in the night. <b>There's a sparkly rock on your farm!</b> Break it with your hammer."); return; }
  const id = pick(["chestnut", "acorn", "berries", "apple", "pinecone"]); give(id, 5, true); S.news.push("🐿️ A squirrel left a pile of presents on your doorstep: <b>5 " + ITEMS[id].name + "</b>.");
}
function extraNight() {
  S.news = []; growGiants(); bigNight(); crows(); surprise();
  if (S.storm) for (const o of Object.values(S.objs)) if (o.k === "stormrod") o.full = true;
}
// Once the new day has begun
function extraMorning() {
  S.storm = S.rain && S.season < 3 && Math.random() < (S.season === 1 ? 0.6 : 0.25); if (S.storm) S.news.push("⛈️ There's a thunderstorm today. A Storm Catcher on your farm will fill up tonight.");
  if (S.day % 30 === 15) S.news.push(FEST[S.season].icon + " It's the <b>" + FEST[S.season].name + "</b> today! Go to the notice board in the village square."); if (S.day % 30 === 14) S.news.push(FEST[S.season].icon + " The " + FEST[S.season].name + " is tomorrow.");
  placesMorning(); sendLetter(); checkMedals(); const out = S.news.map(n => "<p>" + n + "</p>").join(""); S.news = []; return out;
}
// Soft and slow, so it never flickers
let nextThunder = 0;
function drawStorm(x) { if (!S.storm) return; const g = t % 11; if (g < 0.8) { x.fillStyle = "rgba(230,238,255," + (0.2 * (1 - g / 0.8)).toFixed(3) + ")"; x.fillRect(0, 0, vw, vh); } if (t > nextThunder) { if (nextThunder && g > 1 && g < 2) playNoise(0, 1.6, 160, 50, 0.12); if (g > 1) nextThunder = t - g + 12; } }

// ---- Festivals: a treasure hunt round the village on day 5 of every season ----
const FEST = [{ name: "Painted Egg Hunt", icon: "🥚", what: "painted eggs" }, { name: "Firefly Dash", icon: "✨", what: "fireflies" }, { name: "Little Lantern Trail", icon: "🎃", what: "lanterns" }, { name: "Snow Star Hunt", icon: "❄️", what: "snow stars" }];
let hunt = null;
const festReady = () => S.day % 30 === 15 && S.fest !== today() && !hunt;
function festArt(n, i) {
  return psprite("fest" + n + i, 14, 18, c => { const q = (...r) => dotpx(c, ...r), K = ["#ff7fb0", "#5ab0e8", "#ffc93a", "#8a56b0"][i % 4];
    if (n === 0) { ball(q, 7, 10, 5, K, 7); q(3, 8, 9, 1, "#ffffff"); q(3, 12, 9, 1, "#ffffff"); q(5, 10, 1, 1, "#fff4a0"); q(8, 10, 1, 1, "#fff4a0"); } else if (n === 1) { ball(q, 7, 9, 5, "#c8f06a"); ball(q, 7, 9, 3, "#fbffd0"); q(5, 3, 2, 3, "#ffffff"); q(8, 3, 2, 3, "#ffffff"); }
    else if (n === 2) { ball(q, 7, 11, 6, "#f5821f", 5); q(6, 4, 2, 3, "#5a7a34"); [4, 9].forEach(x => q(x, 9, 2, 2, "#fff2a0")); q(4, 13, 7, 1, "#fff2a0"); } else { [[7, 2, 1, 15], [1, 9, 13, 1], [3, 5, 2, 2], [10, 5, 2, 2], [3, 12, 2, 2], [10, 12, 2, 2], [5, 7, 5, 5]].forEach(r => q(...r, "#8fd8f8")); q(6, 8, 3, 3, "#ffffff"); }
  }, "#2e1a2c", [7, 16, 5]);
}
function startHunt() {
  hopOff(true); const from = new Set([key(Math.floor(me.x), Math.floor(me.y))]), q = [[Math.floor(me.x), Math.floor(me.y)]];
  for (let i = 0; i < q.length; i++) for (const d of DIRS) { const a = q[i][0] + d[0], b = q[i][1] + d[1], k = key(a, b); if (from.has(k) || a < 70 || a > 103 || b < 11 || b > 34 || valleySolid(a, b)) continue; from.add(k); q.push([a, b]); }
  const spots = []; for (let i = 0; i < 900 && spots.length < 15; i++) { const p = pick(q); if (spots.every(s => Math.hypot(s.x - p[0], s.y - p[1]) > 3.5)) spots.push({ x: p[0], y: p[1], i }); }
  hunt = { left: 75, got: 0, all: spots.length, spots }; S.fest = today(); playJingle(); toast("🏁 Find as many " + FEST[S.season].what + " as you can! Walk into them to pick them up.");
}
function huntTick(dt) {
  if (!hunt) { el("hunt").hidden = true; return; }
  hunt.left -= dt; hunt.spots = hunt.spots.filter(s => { if (Math.hypot(s.x + 0.5 - me.x, s.y + 0.6 - me.y) > 0.9) return true; hunt.got++; sfx.pop(); bits(s, "#ffe48a"); return false; });
  el("hunt").hidden = false; setHtml("hunt", FEST[S.season].icon + " " + hunt.got + " of " + hunt.all + " · " + Math.max(0, Math.ceil(hunt.left)) + " seconds"); if (hunt.left <= 0 || !hunt.spots.length || place !== "valley" || zone !== "village") endHunt();
}
function endHunt() {
  const n = hunt.got, all = !hunt.spots.length; hunt = null; el("hunt").hidden = true; const [coin, gift1, count1, say] = n >= 12 ? [600, "starbar", 1, "Amazing! Gold ribbon!"] : n >= 8 ? [300, "silverbar", 1, "Brilliant! Silver ribbon!"] : n >= 4 ? [150, "honey", 1, "Well done! Bronze ribbon!"] : [50, "bun", 1, "Thanks for joining in!"];
  coins(coin); give(gift1, count1, true); Object.keys(PEOPLE).forEach(id => S.hearts[id] = Math.min(800, (S.hearts[id] || 0) + 20)); if (n >= 12) S.goldRibbons = (S.goldRibbons || 0) + 1; playJingle();
  panel("<h2>" + FEST[S.season].icon + " " + FEST[S.season].name + "</h2><p><b>" + say + "</b></p><p>You found " + n + " " + FEST[S.season].what + (all ? ". That's all of them!" : ".") + "</p><p>You win 🪙 " + coin + " and " + ITEMS[gift1].icon + " " + ITEMS[gift1].name + ". Everyone in the village likes you a bit more too.</p>" + closeBtn("Hooray!"));
}
function drawHunt(x, add) { if (hunt) hunt.spots.forEach(s => add((s.y + 1) * T + 400, () => { const a = festArt(S.season, s.i); put(x, a, s.x * T + 24 - a.w / 2, s.y * T - 8 + Math.sin(t * 4 + s.i) * 3); })); }

// ---- Letters from friends, at 2, 4 and 6 hearts, with a present inside ----
const LETTERS = {
  odette: [["I had a few of these left over, and I thought of you straight away.", "strawberry_seed", 4], ["Your fields look lovely from the hill. Here's something to help them along.", "plantfood", 6], ["You remind me of me when I was starting out. These are my very best.", "melon_seed", 6], ["Wonderful news! The old fence has come down, and it turns out Hattie's farm goes on and on: west past your house, and south too. There are even two ponds! Here's something to plant.", "carrot_seed", 15]],
  boaz: [["Found this at the back of the workshop. You'll use it better than I will.", "copper", 8], ["Good tools need good metal. Good friends too.", "copperbar", 2], ["Don't tell anyone I'm soft. I made this for you.", "silverbar", 2]],
  tansy: [["I FOUND A REALLY GOOD ROCK. You can have it because you're nice.", "mystery", 1], ["I drew you a beetle but it got rained on, so here's a shell.", "shell", 3], ["You're my best grown-up friend. This is from my SECRET treasure box.", "amber", 1]],
  quill: [["I've been reading about honey, and I couldn't resist sharing some.", "honey", 1], ["For your studies. And for your toast.", "flowerhoney", 1], ["In all my years of research, you are my favourite discovery.", "crystal", 1]],
  nani: [["You looked hungry. You always look hungry! Eat these.", "bun", 4], ["I tried a new recipe. Tell me honestly what you think.", "lemontart", 1], ["A little something from my kitchen to yours, with love.", "pancakes", 2]],
  moss: [["Ahoy! Caught too many. Give these a good home, or a good pan.", "crayfish", 2], ["This old trap served me well for twenty years. It's yours now.", "trap", 1], ["The lake's a better place with you beside it. A rare one, for a rare friend.", "moonfish", 1]],
  juniper: [["The sheep asked me to send you this. Well, sort of.", "wool", 1], ["Your animals look so happy! Here's a treat for them.", "feed", 20], ["I spun this myself. It's a bit wonky, but it's warm.", "cloth", 2]],
  felix: [["These were too good to sell. Shh!", "apple", 5], ["Thank you for all the lovely vegetables. My shelves have never looked better.", "cheese", 3], ["I only have one bottle of this. It should go to a friend.", "syrup", 3]],
};
function sendLetter() { for (const id of Object.keys(LETTERS)) for (let i = 0; i < Math.min(3, LETTERS[id].length); i++) if (hearts(id) >= [2, 4, 6][i] && !S.sent[id + i]) { S.sent[id + i] = 1; S.letters.push([id, i]); S.news.push("💌 There's a letter in your mailbox!"); return; } }
function openLetter() { const [id, i] = S.letters.shift(), [text, item, n] = LETTERS[id][i]; give(item, n, true); sfx.pop(); panel("<h2>💌 A letter from " + PEOPLE[id].name + "</h2><p>Dear " + safe(S.name) + ",</p><p>" + text + "</p><p>From " + PEOPLE[id].name + "</p><p><b>Inside: " + n + " " + ITEMS[item].icon + " " + ITEMS[item].name + "</b></p>" + closeBtn("How kind!")); }

// ---- Stories: something special happens when you reach 5 hearts with someone ----
const STORIES = {
  odette: [["Odette is standing very still, holding a tiny brown seed.", "“My grandmother gave me this. It's sixty years old. I've always been too scared to plant it, in case it doesn't grow.”"], ["Let's plant it together", "You dig a little hole behind the shop. A week later there's one green leaf, and Odette hugs you so hard your hat falls off."], ["Keep it safe a bit longer", "Odette smiles and puts it back in its box. “You're right. It's already special, just as it is.”"]],
  boaz: [["There's a strange sound coming from Boaz's workshop. It sounds like… singing?", "Boaz goes bright red. “You didn't hear that. I'm practising for the Harvest Show, but I'm too shy to sing in front of anyone.”"], ["Sing along, really badly", "You sing so terribly that Boaz laughs until he has to sit down. After that, singing doesn't seem scary at all."], ["Clap as loud as you can", "“Really? You liked it?” Boaz stands up a bit taller, and sings the whole song again just for you."]],
  tansy: [["Tansy is crouched under a bush with a jam jar.", "“It's a seventeen-spot beetle! Nobody's EVER found one here. I want to keep it forever. But it keeps looking at the sky.”"], ["Let it go together", "Tansy opens the jar. The beetle sits on her finger for a whole minute, then flies away. “It said thank you,” she whispers."], ["Draw it first, then let it go", "Tansy draws all seventeen spots. The picture goes up in the museum, and the beetle goes home for tea."]],
  quill: [["Professor Quill is sitting on the tower steps, surrounded by crumpled paper.", "“I've written nine books about bees, and I've just found a mistake on page one. The very first page! Everyone will think I'm silly.”"], ["Everyone makes mistakes", "“Do you know, I think I'll write a tenth book, all about my mistakes.” It turns out to be the funniest one."], ["Help find the answer", "You look through books together until the stars come out. The new page one is much better, and it has your name in it."]],
  nani: [["The bakery is full of smoke, and Nani Rue is waving a tea towel.", "“My mother's honey cake. I've tried twelve times and it's never right. I've forgotten the secret ingredient!”"], ["Try a pinch of salt", "Nani takes a bite and goes very quiet. “That's it,” she says. “That's exactly how it tasted when I was six.”"], ["Eat it anyway", "It's crunchy, and a bit black, and you both laugh until your tummies hurt. “Best one yet,” says Nani."]],
  moss: [["Captain Moss is looking at a small wooden boat with a hole in it.", "“She was my first. The Little Otter. I sailed her all the way round the lake when I was ten. I can't bring myself to throw her away.”"], ["Let's mend her", "It takes all afternoon and a lot of glue. At sunset the Little Otter floats again, and the Captain pretends to have something in his eye."], ["Turn her into a flower bed", "Soon the Little Otter is full of flowers by the front door. “She's sailing on tulips now,” says the Captain proudly."]],
  juniper: [["Juniper is sitting in the hay, with a very small lamb on her lap.", "“She was born last night, and she's so little. I've been awake for hours. Would you stay with us for a bit?”"], ["Hold the lamb", "The lamb falls asleep in your arms. By morning she's jumping about, and Juniper has named her after you."], ["Make some hot cocoa", "You sit up drinking cocoa and telling stories. When the sun comes up, the lamb stands up all by herself."]],
  felix: [["Felix is standing on a box, trying to hang up a sign. It's upside down.", "“I've always worked for other people. This is the first shop that's ever been mine. What if nobody comes?”"], ["I'll be your first customer", "Felix gives you the shiniest apple in the shop. He keeps your coin in a frame by the till."], ["Paint a bigger sign", "You paint the biggest, brightest sign in the valley. The next morning there's a queue all the way down the street."]],
};
function friendStory(id) {
  if (hearts(id) < 5 || S.stories[id]) return false; const [says, a, b] = STORIES[id], P = PEOPLE[id], end = o => () => { S.stories[id] = 1; addHearts(id, 80); store(); panel("<h2>❤️ " + P.name + "</h2><p>" + o[1] + "</p>" + closeBtn("The end"), null, false); };
  panel('<h2>❤️ A moment with ' + P.name + '</h2><div class="frame storypic">' + portrait(id) + "</div><p>" + says[0] + "</p><p>" + says[1] + "</p>" + btn(a[0], end(a)) + btn(b[0], end(b))); return true;
}

// ---- The wardrobe ----
const HAT_ART = {
  beanie: (q, h) => { q(8, h - 1, 12, 5, "#5a9a48"); q(8, h + 3, 12, 2, "#fff4e0"); q(12, h - 4, 4, 3, "#fff4e0"); q(9, h - 1, 3, 2, "#8fcc50"); }, flowers: (q, h) => { q(7, h + 2, 14, 2, "#4c9a38"); ["#ff7fb0", "#ffc93a", "#fff4e0", "#a98bf0", "#ff7fb0"].forEach((k, i) => { q(7 + i * 3, h + 1, 2, 3, k); }); },
  bunny: (q, h) => { [9, 16].forEach(x => { q(x, h - 7, 3, 10, "#fff4f0"); q(x + 1, h - 6, 1, 7, "#ffa8b8"); }); q(8, h + 2, 12, 1, "#fff4f0"); }, wizard: (q, h) => { for (let y = 0; y < 10; y++) q(14 - Math.ceil((y + 1) / 2), h - 8 + y, (y >> 1) * 2 + 2, 1, y === 8 ? "#ffc93a" : "#5a48a8"); q(5, h + 2, 18, 2, "#483890"); q(12, h - 3, 1, 1, "#ffe48a"); q(15, h - 1, 1, 1, "#ffe48a"); },
  crown: (q, h) => { q(8, h, 12, 4, "#ffc93a"); [8, 13, 18].forEach(x => q(x, h - 3, 2, 3, "#ffc93a")); q(8, h, 12, 1, "#fff2a8"); q(13, h + 1, 2, 2, "#e8303a"); }, frog: (q, h) => { q(8, h - 1, 12, 5, "#6aba4a"); [8, 16].forEach(x => { q(x, h - 4, 4, 4, "#6aba4a"); q(x + 1, h - 3, 2, 2, "#ffffff"); q(x + 1, h - 3, 1, 1, "#1d1220"); }); q(10, h + 2, 8, 1, "#3a7a30"); },
};
const HAT_NAMES = [[false, "No hat"], [true, "Straw hat"], ["beanie", "Woolly hat"], ["flowers", "Flower crown"], ["bunny", "Bunny ears"], ["frog", "Frog hat"], ["wizard", "Wizard hat"], ["crown", "Gold crown"]], hatLocked = k => k === "fox" && Object.keys(S.met).length < Object.keys(CREATURES).length ? "Meet every wild creature" : k === "fish" && !fishAll.every(id => S.stats.fish[id]) ? "Catch every kind of fish" : k === "crown" && S.hush !== 3 && !S.oldCrown ? "Finish the big story" : k === "wizard" && Object.keys(S.museum).length < 8 ? "Give 8 treasures to the museum" : "";
function openWardrobe() {
  const L = S.look, set = (k, v) => () => { L[k] = v; openWardrobe(); }, sw = (k, cs) => cs.map(c => { const id = "a" + actN++; acts[id] = set(k, c); return '<button class="swatch' + (L[k] === c ? " on" : "") + '" style="background:' + c + '" data-act="' + id + '" aria-label="colour ' + c + '"></button>'; }).join("");
  panel('<h2>👕 Your wardrobe</h2><div class="who"><canvas id="face" width="156" height="204"></canvas><div><h3>Top</h3>' + sw("top", ["#3a86c8", "#c8483c", "#5a9a48", "#8a56b0", "#e0a030", "#e070a0", "#3a3654", "#f4ece0"]) + "<h3>Trousers</h3>" + sw("legs", ["#4a5a8a", "#5a3a2a", "#3a3654", "#5a7a4a", "#a84a5a", "#c8a878"]) + "<h3>Hair</h3>" + sw("hair", ["#2b1d1a", "#6a3a1a", "#c87a30", "#ffcf5a", "#c8402a", "#5a7ae0", "#e070c0", "#5ab87a"]) + "</div></div><h3>Hair style</h3>" + [["short", "Short"], ["long", "Long"], ["bun", "Bun"], ["pigtails", "Pigtails"], ["curly", "Curly"], ["wild", "Wild"]].map(o => btn(o[1], set("style", o[0]), L.style === o[0] ? "" : "alt")).join("")
    + "<h3>Hat</h3>" + HAT_NAMES.map(([k, n]) => btn(n + (hatLocked(k) ? " 🔒" : ""), set("hat", k), (L.hat || false) === k ? "" : "alt", !!hatLocked(k))).join("") + (HAT_NAMES.some(h => hatLocked(h[0])) ? "<p><small>" + HAT_NAMES.filter(h => hatLocked(h[0])).map(h => h[1] + ": " + hatLocked(h[0]) + ".").join(" ") + "</small></p>" : "") + charmRows(openWardrobe) + closeBtn("Looking good!"));
  bigFace(el("face"), { legs: "#4a5a8a", ...L });
}
ROOM_ART.wardrobe = [16, 38, q => { q(1, 3, 14, 33, WOOD1); q(0, 2, 16, 2, WOOD2); q(2, 6, 5, 26, "#b87c48"); q(9, 6, 5, 26, "#b87c48"); q(2, 6, 5, 1, "#e6b478"); q(9, 6, 5, 1, "#e6b478"); q(7, 4, 2, 30, WOOD3); q(6, 18, 1, 3, "#ffc93a"); q(9, 18, 1, 3, "#ffc93a"); q(2, 36, 2, 2, WOOD3); q(12, 36, 2, 2, WOOD3); }];

// ---- Medals ----
const kinds = o => Object.keys(o).length;
const MEDALS = [
  ["First Friend", "Reach 2 hearts with somebody", () => Object.keys(PEOPLE).some(id => hearts(id) >= 2)], ["Friend of the Valley", "Reach 4 hearts with 15 people", () => Object.keys(PEOPLE).filter(id => hearts(id) >= 4).length >= 15], ["Storyteller", "See 4 friend stories", () => kinds(S.stories) >= 4],
  ["Green Fingers", "Farming level 5", () => skill("farm") >= 5], ["Master Farmer", "Farming level 10", () => skill("farm") >= 10], ["Splash!", "Catch 6 kinds of fish", () => kinds(S.stats.fish) >= 6], ["Deep Down", "Reach floor 10 of the cave", () => S.deepest >= 10],
  ["Animal Lover", "Look after 10 animals", () => S.animals.length >= 10], ["Noah's Farm", "Have 12 different kinds of animal", () => new Set(S.animals.map(a => a.k)).size >= 12], ["Busy Builder", "Finish 5 buildings", () => S.builds.filter(b => b.n >= BIG[b.k].hits).length >= 5], ["Whole Farm", "Finish 20 buildings", () => S.builds.filter(b => b.n >= BIG[b.k].hits).length >= 20],
  ["Treasure Hunter", "Give 8 treasures to the museum", () => kinds(S.museum) >= 8], ["Good Business", "Earn 10,000 coins from selling", () => S.stats.shipped >= 10000], ["Golden Ribbon", "Win gold at a festival", () => S.goldRibbons > 0], 
];
function checkMedals() { MEDALS.forEach(([name, , won]) => { if (!S.medals[name] && won()) { S.medals[name] = 1; coins(100); playJingle(); toast("🏅 New medal: <b>" + name + "</b>! +100 coins"); } }); }
const medalRows = () => "<p>" + kinds(S.medals) + " of " + MEDALS.length + ". Each one wins you 100 coins.</p><div class='rows'>" + MEDALS.map(([n, how]) => row(S.medals[n] ? "🏅" : "❔", n, how, S.medals[n] ? "⭐" : "")).join("") + "</div>";

// ---- The journal, with a part for everything ----
openJournal = function (tab) {
  const parts2 = { Lanterns: bookRows, Adventure: advRows, Monsters: beastRows, Skills: skillRows, Friends: () => "<div class='rows'>" + Object.entries(PEOPLE).map(([id, P]) => row("🙂", P.name + " <small>" + P.job + " · lives " + (S.mate === id ? "" : "at ") + livesAt(id) + "</small>", heartRow(id) + (hearts(id) > 1 ? " · loves " + P.love.map(i => ITEMS[i].icon).join(" ") : " · make friends to learn what they love"), "")).join("") + "</div>", Birthdays: birthdayRows, Medals: medalRows, Notes: noteRows, Creatures: creatureRows, Fish: fishRows };
  if (!parts2[tab]) tab = "Lanterns"; checkMedals();
  panel("<h2>📖 Journal</h2>" + btn("🔨 Build", () => openBuild(), "alt") + btn("🏠 Change your house", openHouses, "alt") + "<p></p>" + Object.keys(parts2).map(n => btn(n, () => openJournal(n), n === tab ? "" : "alt")).join("") + "<p></p>" + parts2[tab]() + closeBtn());
};
icon("🧚", (q, B) => { B(5, 7, 4, 4, "#d8f4ff"); B(13, 7, 4, 4, "#d8f4ff"); B(9, 5, 3, 3, "#f8d0a8"); q(6, 2, 6, 2, "#ffcf5a"); q(7, 8, 4, 6, "#8fcc50"); q(8, 14, 1, 3, "#f8d0a8"); q(10, 14, 1, 3, "#f8d0a8"); });
icon("🐿", (q, B) => { B(13, 8, 3, 6, "#a85a2c"); B(7, 12, 4, 4, "#c8783c"); B(6, 7, 3, 3, "#c8783c"); q(4, 3, 2, 3, "#a85a2c"); q(8, 3, 2, 3, "#a85a2c"); q(5, 7, 1, 1, "#1d1220"); q(6, 11, 2, 4, "#f8e4c8"); });
icon("🐦", (q, B) => { B(9, 10, 5, 4, "#3a3654"); B(13, 6, 3, 3, "#3a3654"); q(16, 6, 2, 2, "#ffb01f"); q(13, 5, 1, 1, "#ffffff"); q(1, 9, 5, 3, "#2a2640"); q(7, 9, 5, 3, "#5a5680"); q(8, 14, 1, 3, "#ffb01f"); q(11, 14, 1, 3, "#ffb01f"); });
icon("👕", q => { q(5, 4, 8, 12, "#3a86c8"); q(2, 4, 4, 5, "#3a86c8"); q(12, 4, 4, 5, "#2f6a9e"); q(7, 4, 4, 2, "#f8d0a8"); q(5, 6, 1, 10, "#7ab0e0"); });
icon("🏅", (q, B) => { q(5, 1, 3, 8, "#c8483c"); q(10, 1, 3, 8, "#3a86c8"); B(9, 12, 5, 5, "#ffc93a"); B(9, 12, 3, 3, "#ffe48a"); q(9, 10, 1, 4, "#d89a18"); });
icon("🌠", (q, B) => { B(5, 12, 3, 3, "#ffd63a"); for (let i = 0; i < 9; i++) q(8 + i, 9 - i, 2, 2, i < 4 ? "#ffe48a" : "#a8a8ff"); }); icon("⛈", (q, B) => { B(6, 6, 4, 4, "#8a86a4"); B(12, 6, 4, 4, "#a8a4bc"); q(9, 9, 3, 3, "#ffe04a"); q(7, 12, 4, 1, "#ffe04a"); q(7, 13, 2, 4, "#ffe04a"); });
