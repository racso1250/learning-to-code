// Faraway places and new neighbours: the beach, the desert train, the island boat, two new caves, little films and best friends.

// ================= New neighbours. "far" means they live where only the train or the boat can take you =================
Object.assign(PEOPLE, {
  coral: { name: "Coral", job: "Lighthouse keeper", home: "lighthouse", look: { skin: "#c88a5a", hair: "#2a6a8a", style: "long", top: "#f0785a", legs: "#3a4a6a" }, love: ["pearl", "starfish", "chowder"], like: ["shell", "coral_bit", "lemon"], plan: [[8, 27, 85], [12, 42, 85], [16, 36, 86]],
    lines: ["I light the lamp every night, just in case somebody is lost out there.", "Sea fish only live in the sea. Obvious, really, but people do ask!", "Listen. The waves never say the same thing twice.", "On quiet nights I wave the light at your farm. Did you see?"] },
  marlo: { name: "Marlo", job: "Musician", home: "inn", look: { skin: "#e0a878", hair: "#2a1a2a", style: "wild", top: "#6a4ab0", legs: "#2a2a3a" }, love: ["honey", "grape", "crystal"], like: ["bun", "peach", "mushroom"], plan: [[8, 114, 21], [12, 120, 23], [16, 118, 24]],
    lines: ["I've written forty songs. Thirty-nine are about soup.", "The fountain hums in the key of G. Go on, listen!", "I came here for one night. That was three years ago.", "I'm writing a song about you. Nothing rhymes with turnip."] },
  hazel: { name: "Hazel", job: "Gardener", home: "rosecot", look: { skin: "#8a5a3c", hair: "#5a2a1a", style: "bun", top: "#4a9a5a", legs: "#6a5030" }, love: ["sunflower", "tulip", "plantfood"], like: ["carrot", "daffodil", "peach"], plan: [[8, 131, 13], [12, 102, 23], [16, 126, 24]],
    lines: ["I look after the village garden. The scarecrow is called Kevin.", "Granny says I talk to the carrots too much. The carrots disagree.", "Worms are the best gardeners in the world. I'm only second.", "Your farm looks happier every time I see it."] },
  bea: { name: "Bea", job: "Hide and seek champion, age 8", home: "ferncot", look: { skin: "#a06a48", hair: "#3a2018", style: "pigtails", top: "#ffc93a", legs: "#c8483c", small: true }, love: ["strawberry", "cherries", "icecream"], like: ["bun", "shell", "acorn"], plan: [[8, 119, 33], [11, 132, 31], [16, 109, 33]],
    lines: ["I hid for two whole hours once. Everybody had gone home.", "Bo says he can count to a thousand. He skips the hard ones.", "The slide is fastest when you wear your woolly tights!", "Do you want to know a secret? …I forgot it."] },
  rowan: { name: "Rowan", job: "Painter", home: "ferncot", look: { skin: "#a06a48", hair: "#1d1220", style: "short", top: "#5a8ac8", legs: "#e8dcc4", beard: true }, love: ["sapphire", "ruby", "hibiscus"], like: ["berries", "grape", "aster"], plan: [[8, 119, 34], [12, 112, 34], [16, 124, 30]],
    lines: ["I've painted the duck pond sixty times. It's never the same blue.", "Sorry about the paint on the path. And the wall. And the duck.", "Bo and Bea are at the playground. I can tell, because it's quiet here.", "Hold still! No? Never mind, I'll paint you blurry."] },
  zahra: { name: "Zahra", job: "Desert trader", home: "tent", far: true, look: { skin: "#a86a40", hair: "#1d1220", style: "long", top: "#e0508a", legs: "#6a3a8a" }, love: ["milk", "melon", "sunstone"], like: ["cloth", "date", "silver"], plan: [[8, -12, 89], [12, -5, 90], [16, -10, 90]],
    lines: ["Sand gets everywhere. I found some in my soup, and I hadn't made soup.", "The ruins are older than anybody's grandmother.", "Fish in the desert! Try the oasis, if you don't believe me.", "The train brings the post, the gossip and, sometimes, you!"] },
  kai: { name: "Kai", job: "Island guide", home: "islandhut", far: true, look: { skin: "#8a5a3c", hair: "#3a2018", style: "curly", top: "#3ac0a0", legs: "#e8a040" }, love: ["emberstone", "icecream", "cocoa"], like: ["mango", "coconut", "tuna"], plan: [[8, 108, 88], [12, 118, 86], [16, 105, 90]],
    lines: ["That rumbling? The volcano's tummy. It's friendly, mostly.", "Shake a palm tree, but look up first. Trust me.", "I know every turtle on this beach. That one's Gerald.", "Pearls wash up here after a rough night at sea."] },
});
Object.assign(BIRTHDAYS, { coral: [1, 5], marlo: [0, 6], hazel: [0, 2], bea: [1, 8], rowan: [2, 3], zahra: [3, 4], kai: [1, 2] });
Object.assign(LETTERS, {
  coral: [["These washed up under the lighthouse this morning. Finders keepers, and I found them for you.", "starfish", 2], ["The sea was calm all week. I think it likes you.", "bait", 20], ["I've been saving this one. It shines like the lamp.", "pearl", 1]],
  marlo: [["I wrote you a song, but it won't fit in an envelope. Have this instead.", "honey", 1], ["For your next picnic. Think of me, and hum.", "grape", 6], ["The new song is finished. It's about you, and there's no soup in it at all.", "crystal", 1]],
  hazel: [["Kevin the scarecrow says hello. These are from both of us.", "tulip_seed", 6], ["My secret mix. Don't ask what's in it. (It's worms.)", "plantfood", 10], ["The biggest sunflower in the village garden is named after you.", "sunflower", 3]],
  bea: [["I PICKED THESE MYSELF. I only ate some.", "strawberry", 3], ["This is my best acorn. It has a hat. Look after it.", "acorn", 5], ["You are in my top three grown-ups!!! Dad is one as well.", "cherries", 8]],
  rowan: [["I tidied the paint box and found this at the bottom.", "aster", 2], ["The exact red I've been looking for. I've finished with it, so it's yours.", "ruby", 1], ["Come and see the big picture. You're in it. You're not blurry.", "sapphire", 2]],
  zahra: [["The camels send their love, and I send these.", "date", 6], ["A traveller paid me with cloth. I thought of you.", "cloth", 1], ["From the deepest room in the ruins. It's still warm.", "sunstone", 2]],
  kai: [["Fresh off the tree. Mind the bump.", "coconut", 4], ["Gerald the turtle dug these up. He wanted you to have them.", "pearl", 1], ["The volcano sneezed this out. Bless it!", "emberstone", 2]],
});
Object.assign(STORIES, {
  coral: [["The lighthouse lamp has gone out, and fog is rolling in.", "“There's a little boat out there, and it can't see the rocks!” says Coral. “What do we do?”"], ["Light a big bonfire on the beach", "You pile up driftwood until the flames are as tall as Coral. The boat turns, and three soggy sailors come in for cocoa."], ["Bang pots and pans", "You make the most terrible noise ever heard. The boat follows the clanging all the way to the pier."]],
  marlo: [["Marlo is sitting by the fountain without any music.", "“I've lost my tune. It was in my head this morning, and now there's only a sort of humming.”"], ["Hum along with it", "The humming gets louder… and it's the bees! Marlo grins. “That's not a lost tune. That's a new one.”"], ["Go and look for it", "You search the whole village. At last a small bird sings it from the inn roof. “Thief!” laughs Marlo."]],
  hazel: [["Hazel is staring at an empty flower bed.", "“I planted Granny's favourite rose for her birthday. It's tomorrow, and nothing has come up.”"], ["Make a paper rose", "You fold and snip until midnight. Granny Elm wears it on her hat every day after that."], ["Look very, very closely", "There, no bigger than a crumb, is one green leaf. Granny says it's the best present, because she gets to watch it grow."]],
  bea: [["Bea is behind the slide, being very quiet.", "“I'm not hiding. I'm cross. Bo is better than me at EVERYTHING.”"], ["Ask what she's good at", "“Well… hiding. And jokes. And making Bo laugh when he's sad.” She thinks about it. “Actually, that's quite a lot.”"], ["Tell her a time you were cross", "Bea listens all the way to the end. Then she gives you half a biscuit from her pocket. It's a bit fluffy."]],
  rowan: [["Rowan has painted a huge picture, then turned it to face the wall.", "“It's meant to be the whole village. But I've gone and spilled blue paint right in the middle.”"], ["Turn the spill into a pond", "A few strokes later there are ducks on it. Everybody says it's the best part of the picture."], ["Say you like it as it is", "“Do you know, so do I.” Rowan hangs it in the hall, spill and all, and calls it “Oops”."]],
  zahra: [["Zahra is looking at a faded map.", "“My grandmother drew this. She said the greatest treasure in the desert is marked with a star. I've never dared to look.”"], ["Go and find it together", "You walk until sunset. The star is a hilltop, and the whole sky is full of stars above it. “Oh, Grandma,” whispers Zahra."], ["Dream about what it might be", "You sit by the oasis, guessing sillier and sillier treasures, until you both ache from laughing."]],
  kai: [["The volcano is rumbling louder than usual.", "“It's never done that before,” says Kai. “Do you think it's angry?”"], ["Sing it a lullaby", "You both sing, quite badly. The rumbling slows, and slows… and starts to sound a lot like snoring."], ["Ask it what's wrong", "You peek in. A tiny fire lizard is stuck on a ledge! Kai lifts it down, and the mountain gives a happy sigh."]],
});
const nearFolk = () => Object.keys(PEOPLE).filter(id => !PEOPLE[id].far), homeOf = id => S.mate === id ? "house" : PEOPLE[id].home;

// ================= Things you can only find out there =================
thing("starfish", "Starfish", 38, q => { q(8, 2, 3, 14, "#f0784a"); q(2, 7, 15, 3, "#f0784a"); q(5, 5, 9, 8, "#f0784a"); q(4, 13, 3, 3, "#f0784a"); q(12, 13, 3, 3, "#f0784a"); q(8, 4, 1, 8, "#ffc0a0"); [[5, 8], [12, 8], [8, 9], [6, 13], [12, 13]].forEach(p => q(p[0], p[1], 1, 1, "#ffe8d8")); });
thing("coral_bit", "Coral Branch", 45, q => { q(8, 7, 2, 10, "#f0608a"); q(4, 5, 2, 7, "#f0608a"); q(4, 11, 5, 2, "#f0608a"); q(12, 3, 2, 8, "#f0608a"); q(9, 10, 5, 2, "#f0608a"); q(8, 2, 2, 5, "#ff9ab8"); q(4, 4, 2, 1, "#ffd0e0"); q(12, 2, 2, 1, "#ffd0e0"); });
thing("pearl", "Pearl", 140, (q, B) => { B(9, 12, 8, 4, "#a88ac8"); q(2, 11, 15, 1, "#6a4a8a"); B(9, 9, 4, 4, "#fff8f4"); q(7, 7, 2, 2, "#ffffff"); q(10, 11, 2, 1, "#e0c8e0"); });
thing("coconut", "Coconut", 22, (q, B) => { B(9, 10, 7, 7, "#7a4a30"); q(6, 7, 1, 2, "#3a2018"); q(9, 6, 1, 2, "#3a2018"); q(8, 9, 1, 2, "#3a2018"); q(11, 12, 4, 1, "#a87850"); q(10, 14, 3, 1, "#a87850"); }, { food: 20 });
thing("mango", "Mango", 35, (q, B) => { B(9, 11, 6, 6, "#ffa030"); q(4, 9, 3, 5, "#f0603a"); q(9, 7, 3, 2, "#ffd880"); q(9, 2, 1, 4, "#6a4030"); q(10, 2, 4, 2, "#5ab048"); }, { food: 25 });
thing("hibiscus", "Hibiscus", 40, (q, B) => { [[5, 6], [12, 6], [4, 11], [13, 11], [9, 14]].forEach(p => B(p[0], p[1], 3, 3, "#f0406a")); B(9, 10, 2, 2, "#8a1a3a"); q(9, 4, 1, 6, "#ffe07a"); q(8, 3, 3, 1, "#ffc93a"); });
thing("date", "Dates", 20, q => { q(8, 2, 2, 4, "#8a5434"); [[4, 6], [8, 6], [12, 6], [6, 10], [10, 10]].forEach(([x, y]) => { q(x, y, 3, 5, "#8a3a24"); q(x, y, 1, 3, "#d07a50"); }); }, { food: 15 });
thing("cactusfruit", "Cactus Fruit", 40, (q, B) => { B(9, 10, 5, 7, "#e0407a"); q(7, 2, 5, 2, "#5ab048"); [[6, 8], [10, 7], [8, 12], [12, 11]].forEach(p => q(p[0], p[1], 1, 1, "#ffe0f0")); }, { food: 20 });
const gemPic = (k, hi, lo) => q => { q(5, 3, 8, 3, hi); q(3, 6, 12, 4, k); q(5, 10, 8, 3, k); q(7, 13, 4, 3, lo); q(5, 6, 3, 4, hi); q(12, 6, 3, 4, lo); q(6, 4, 2, 1, "#ffffff"); };
thing("sunstone", "Sunstone", 120, gemPic("#ffb02a", "#ffe48a", "#c86a18"), { about: "From the Sunstone Ruins" }); thing("emberstone", "Emberstone", 160, gemPic("#ff5a2a", "#ffc05a", "#a01e1e"), { about: "From Rumble Volcano. Still warm!" });
thing("icecream", "Ice Cream", 12, (q, B) => { for (let i = 0; i < 7; i++) q(6 + (i >> 1), 10 + i, 7 - (i >> 1) * 2, 1, i % 2 ? "#c88a48" : "#e8b068"); B(9, 7, 5, 4, "#ff9ab8"); B(9, 4, 3, 3, "#fff4e0"); q(11, 1, 2, 2, "#d8203c"); }, { food: 40 });
fishPic("\ue400", "#5a9ac0", "#2f5a7a", true); fishPic("\ue401", "#8a9ab0", "#5a6a80"); fishPic("\ue402", "#f07a2a", "#fff4e0"); fishPic("\ue403", "#2a6ae0", "#ffc93a"); fishPic("\ue405", "#3a5a8a", "#ffc93a"); fishPic("\ue407", "#f0b840", "#c88020"); fishPic("\ue408", "#c0a0f0", "#7ae0e0");
icon("\ue404", (q, B) => { B(10, 9, 6, 3, "#4a7ab0"); q(0, 8, 6, 1, "#c8d8e8"); q(5, 11, 9, 1, "#e8f0f8"); q(9, 4, 2, 3, "#2f5a8a"); q(15, 6, 2, 7, "#2f5a8a"); q(6, 7, 1, 1, "#1d1220"); });
icon("\ue406", (q, B) => { B(10, 11, 6, 5, "#4a3a5a"); q(3, 12, 5, 1, "#fff4e0"); q(4, 13, 1, 1, "#4a3a5a"); q(6, 13, 1, 1, "#4a3a5a"); q(6, 8, 2, 2, "#ffffff"); q(6, 8, 1, 1, "#1d1220"); q(8, 3, 1, 4, "#8a7a9a"); q(4, 3, 5, 1, "#8a7a9a"); q(2, 2, 3, 3, "#ffe07a"); q(15, 8, 2, 6, "#2f2440"); });
TREES.palm = { name: "Palm", sell: 5, wood: "wood", bark: "#a07848", in: "#e0c090", item: "coconut", sapling: "coconut" };
const palmArt = () => psprite("palmtree", 48, 66, c => {
  for (let y = 20; y < 62; y++) { const x = 21 + Math.round(Math.sin((y - 20) / 42 * 1.9) * 5); for (let i = 0; i < 5; i++) dotpx(c, x + i, y, 1, 1, shade("#b08850", (y % 5 === 0 ? -0.35 : 0.1) - i * 0.07)); }
  for (const [dx, dy, n] of [[-1, 0.15, 20], [1, 0.15, 20], [-0.8, -0.5, 17], [0.8, -0.5, 17], [-0.75, 0.8, 16], [0.75, 0.8, 16], [0.1, -0.9, 13]]) for (let i = 0; i < n; i++) { const x = 23 + dx * i, y = 20 + dy * i * 0.8 + i * i * 0.035, w = i < 3 ? 2 : i > n - 4 ? 2 : 5; for (let j = 0; j < w; j++) dotpx(c, Math.round(x), Math.round(y) - 1 + j, 1, 1, (i % 3 === 2 && j > 2) ? "rgba(0,0,0,0)" : ["#a8dc58", "#6ab840", "#3f9438", "#2f7a34", "#24602c"][j]); }
  [[20, 23], [25, 24], [22, 26]].forEach(([x, y]) => { dotpx(c, x, y, 4, 4, "#7a4a30"); dotpx(c, x, y, 2, 1, "#b88058"); });
}, "#1d3a24", [24, 61, 13]);

// ================= Pictures for the new places =================
Object.assign(TOWN_ART, {
  sandrock: [18, 16, q => { ball(q, 9, 9, 7, "#c89058", 6); q(4, 5, 6, 2, "#ecc088"); q(8, 10, 6, 1, "#8a5a34"); q(5, 12, 4, 1, "#8a5a34"); }],
  cactus: [18, 30, q => { q(7, 3, 5, 25, "#4f9a4a"); q(7, 3, 1, 25, "#8fcc68"); q(11, 3, 1, 25, "#2f6a38"); q(2, 10, 3, 8, "#4f9a4a"); q(2, 16, 6, 3, "#4f9a4a"); q(14, 7, 3, 8, "#4f9a4a"); q(11, 13, 6, 3, "#4f9a4a"); [[9, 6], [9, 12], [9, 18], [9, 24], [3, 12], [15, 9]].forEach(p => q(p[0], p[1], 1, 2, "#e8f0c0")); q(7, 1, 4, 3, "#f0608a"); }],
  umbrella: [34, 38, q => { q(16, 8, 2, 28, "#e8dcc4"); for (let y = 0; y < 11; y++) for (let i = -16; i <= 16; i++) if (Math.abs(i) < 3 + y * 1.3) q(17 + i, 2 + y, 1, 1, shade(Math.floor((i + 34) / 5) % 2 ? "#fff8ec" : "#3aa0d8", 0.2 - y * 0.04)); }],
  towel: [16, 24, q => { for (let y = 2; y < 22; y++) q(1, y, 14, 1, (y >> 2) % 2 ? "#ffd35a" : "#f0785a"); q(1, 2, 14, 1, "#fff4e0"); q(1, 21, 14, 1, "#c8483c"); }],
  sandcastle: [28, 22, q => { q(3, 10, 22, 10, "#e0bc68"); [[2, 5], [11, 1], [20, 5]].forEach(([x, y]) => { q(x, y + 2, 6, 18 - y, "#ecca7c"); q(x, y, 2, 2, "#ecca7c"); q(x + 4, y, 2, 2, "#ecca7c"); q(x + 4, y + 2, 2, 18 - y, "#c89c4c"); }); q(12, 14, 4, 6, "#8a6430"); q(13, -1, 1, 3, "#8a5434"); q(14, 0, 4, 2, "#e8483c"); }],
  driftwood: [32, 12, q => { q(1, 5, 28, 4, "#b8a08a"); q(1, 5, 28, 1, "#e0d0bc"); q(20, 1, 3, 5, "#a08870"); q(8, 7, 9, 1, "#7a6450"); q(28, 4, 3, 5, "#8a7460"); }],
  campfire: [20, 20, q => { q(2, 14, 16, 3, "#6a4030"); q(4, 12, 12, 3, "#8a5434"); q(6, 6, 8, 8, "#f0782a"); q(8, 3, 4, 10, "#ffc93a"); q(9, 7, 2, 6, "#fff4c0"); [[1, 15], [17, 15], [5, 17], [13, 17]].forEach(p => q(p[0], p[1], 3, 2, "#968ea4")); }],
  pots: [26, 22, q => { [[2, 6, 9, "#c8643a"], [13, 3, 11, "#d8843a"]].forEach(([x, y, w, k]) => { for (let j = 0; j < 20 - y; j++) { const n = j < 2 ? 2 : j < 5 ? 1 : 0; q(x + n, y + j, w - n * 2, 1, shade(k, 0.2 - j * 0.03)); } q(x, y + 7, w, 2, "#fff0d0"); }); }],
  palm: [48, 66, () => 0],
});
WIDE.driftwood = [2, 1];
for (const [k, ...at] of [
  ["umbrella", [39, 86], [48, 85], [66, 83]], ["towel", [40, 87], [49, 86], [67, 84]], ["sandcastle", [42, 88], [78, 84]], ["driftwood", [31, 84], [57, 88]], ["campfire", [74, 81], [-6, 88], [112, 91]], ["barrel", [57, 82], [63, 82], [104, 86]], ["crates", [68, 88], [103, 87]],
  ["palm", [24, 86], [33, 81], [38, 82], [49, 80], [56, 85], [69, 81], [79, 81], [77, 87], [-7, 93], [4, 92], [-5, 97], [3, 96]], ["bench", [36, 85], [61, 86]],
  ["cactus", [-28, 86], [-22, 91], [-27, 96], [-17, 98], [-20, 84], [5, 87], [-1, 85], [-9, 99], [6, 99], [-30, 91], [-14, 94], [-8, 82]], ["pots", [-17, 88], [-9, 87], [-24, 85]], ["bed", [59, 83], [61, 83], [106, 87], [110, 87]],
]) for (const [x, y] of at) DECO.push([x, y, k]);
LAMPS.push([46, 80], [57, 84], [29, 87], [69, 87], [-10, 89], [4, 82], [104, 88]);
SIGNS.push([46, 77, "⬆ Riverside Walk · ⬇ Shimmer Beach"], [68, 86, "➡ The boat to Rumble Island"], [59, 9, "🚂 Honeybrook Halt: trains to Sandy Springs"], [42, 66, "⬇ Shimmer Beach"]);
const lighthouseArt = () => psprite("lighthouse", 94, 150, c => { const q = (...r) => dotpx(c, ...r);
  for (let y = 40; y < 146; y++) { const h = 17 + Math.round((y - 40) * 0.12); for (let i = -h; i < h; i++) q(47 + i, y, 1, 1, shade(Math.floor((y - 40) / 18) % 2 ? "#d8483c" : "#fff8f0", 0.12 - (i + h) / h * 0.17 - (y % 6 === 0 ? 0.08 : 0))); }
  q(25, 36, 44, 5, "#5c5870"); q(25, 36, 44, 1, "#a8a4b8"); for (let i = 26; i < 69; i += 6) q(i, 29, 1, 7, "#5c5870"); q(25, 28, 44, 1, "#5c5870"); q(34, 16, 26, 20, "#ffe48a"); q(34, 16, 8, 20, "#fff8d0"); [34, 42, 51, 59].forEach(i => q(i, 16, 1, 20, "#5c5870")); for (let y = 0; y < 12; y++) q(47 - y - 4, 4 + y, y * 2 + 8, 1, shade("#d8483c", 0.2 - y * 0.03)); q(46, 0, 2, 5, "#5c5870");
  q(38, 122, 18, 24, "#4c2a22"); q(40, 124, 14, 22, "#a5613a"); q(50, 134, 2, 2, "#ffd23a"); [[42, 62], [42, 96]].forEach(([x, y]) => { q(x, y, 10, 12, "#5a3226"); q(x + 1, y + 1, 8, 10, "#ffd978"); q(x + 4, y + 1, 1, 10, "#7a4630"); }); [[8, 132], [74, 134], [16, 139]].forEach(([x, y]) => ball(q, x + 5, y + 5, 7, "#968ea4", 6));
}, "#2e1a2c", [47, 146, 30]);
const tentArt = () => psprite("deserttent", 94, 78, c => { const q = (...r) => dotpx(c, ...r);
  for (let y = 6; y < 74; y++) { const h = y < 34 ? 4 + (y - 6) * 1.35 : 42; for (let i = -Math.floor(h); i < h; i++) q(47 + i, y, 1, 1, shade(Math.floor((i + 98) / 8) % 2 ? "#fff0d0" : "#d8508a", 0.18 - (y - 6) * 0.004 - (y > 33 && y < 38 ? 0.35 : 0))); } for (let i = 0; i < 84; i += 7) { q(5 + i, 34, 7, 3, "#ffc93a"); q(7 + i, 37, 3, 2, "#ffc93a"); }
  for (let y = 0; y < 30; y++) { const h = 4 + y * 0.35; q(47 - h, 44 + y, h * 2, 1, "#4a2038"); q(47 - h - 2, 44 + y, 2, 1, "#ffc93a"); q(47 + h, 44 + y, 2, 1, "#ffc93a"); } q(46, 0, 2, 8, "#8a5434"); q(48, 0, 9, 4, "#3aa0d8"); [[14, 48], [70, 48]].forEach(([x, y]) => { q(x + 3, y - 6, 1, 6, "#5a3226"); q(x, y, 8, 9, "#8a5434"); q(x + 1, y + 1, 6, 7, "#ffe07a"); });
}, "#2e1a2c", [47, 74, 42]);
const placeArt = id => id === "tent" ? tentArt() : lighthouseArt();
const ruinsArt = () => psprite("ruins", 128, 86, c => { const q = (...r) => dotpx(c, ...r), stone = (x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.floor((y + j) / 7), e = (x + i + r % 2 * 6) % 13 === 0 || (y + j) % 7 === 0; q(x + i, y + j, 1, 1, shade(k, e ? -0.3 : (hash(Math.floor((x + i + r % 2 * 6) / 13), r) - 0.5) * 0.25 + (i < 2 ? 0.15 : 0))); } };
  stone(14, 34, 100, 48, "#d8a868"); stone(28, 18, 72, 17, "#e0b478"); stone(42, 6, 44, 13, "#e8c088"); [[4, 24], [112, 40]].forEach(([x, y]) => { stone(x, y, 11, 82 - y, "#e8c890"); q(x - 2, y - 3, 15, 4, "#f0d8a8"); }); q(50, 40, 28, 42, "#8a5c28"); q(53, 44, 22, 38, "#2a1810"); ball(q, 64, 24, 8, "#ffc93a", 8); for (let i = 0; i < 8; i++) { const a = i * 0.785; q(64 + Math.round(Math.cos(a) * 11), 24 + Math.round(Math.sin(a) * 11), 2, 2, "#ffe07a"); } [[30, 44], [88, 44]].forEach(([x, y]) => { q(x, y, 10, 10, "#8a5c28"); q(x + 2, y + 3, 6, 2, "#ffe07a"); q(x + 4, y + 2, 2, 5, "#3aa0d8"); });
}, "#3a2418", [64, 82, 56]);
const volcanoArt = () => psprite("volcano", 170, 124, c => { const q = (...r) => dotpx(c, ...r);
  for (let y = 10; y < 120; y++) { const h = 20 + (y - 10) ** 1.12 * 0.34; for (let i = -Math.floor(h); i < h; i++) { const n = noise((85 + i) / 9, y / 6), lava = Math.abs(i - Math.sin(y / 9) * 6 - 14) < 3 - y / 60 || Math.abs(i + 16 + Math.sin(y / 7) * 5) < (y < 78 ? 2 : 0); q(85 + i, y, 1, 1, y < 14 ? "#ff8a2a" : lava ? (n > 0.5 ? "#ffd05a" : "#ff6a2a") : shade(y > 100 ? "#5a7a48" : "#7a5450", (n - 0.5) * 0.6 - i / h * 0.2)); } }
  for (let y = 0; y < 30; y++) { const h = Math.min(15, 6 + y); q(85 - h - 2, 90 + y, h * 2 + 4, 1, "#4a3030"); q(85 - h, 90 + y, h * 2, 1, y > 3 ? "#1d1016" : "#4a3030"); } [[66, 112], [102, 112]].forEach(([x, y]) => { q(x, y - 12, 2, 18, "#6a4030"); q(x - 2, y - 18, 6, 7, "#ffb03a"); q(x - 1, y - 16, 3, 4, "#fff0a0"); });
}, "#2e1a20", [85, 120, 78]);
const boatArt = () => psprite("ferry", 60, 56, c => { const q = (...r) => dotpx(c, ...r); q(28, 3, 2, 34, "#8a5434"); for (let y = 0; y < 26; y++) q(31, 6 + y, Math.round(3 + y * 0.8), 1, y % 8 < 4 ? "#fff8ec" : "#f0785a"); for (let y = 0; y < 13; y++) q(3 + (y >> 1), 37 + y, 54 - y, 1, y < 2 ? "#ffe0a0" : shade("#3a86b8", 0.15 - y * 0.03)); q(6, 50, 46, 2, "#d8f0fc"); }, "#1d2a44");
const engineArt = d => psprite("engine" + d, 64, 46, c => { const q = (x, y, w, h, k) => dotpx(c, d < 0 ? x : 64 - x - w, y, w, h, k); q(8, 16, 34, 16, "#3a8a5a"); q(8, 16, 34, 3, "#7ac88a"); q(8, 29, 34, 3, "#24603c"); q(40, 6, 20, 28, "#c8483c"); q(38, 3, 24, 4, "#5a2a2a"); q(44, 11, 11, 10, "#ffe48a"); q(13, 5, 6, 12, "#3a3446"); q(11, 3, 10, 3, "#5c5870"); q(26, 11, 6, 5, "#ffc93a"); q(5, 20, 4, 8, "#ffc93a"); q(4, 32, 56, 4, "#3a3446"); q(1, 34, 6, 5, "#c8483c"); [12, 25, 38, 51].forEach(x => { ball(q, x, 38, 5, "#5c5870", 5); q(x - 1, 37, 3, 3, "#ffc93a"); }); }, "#1d1220");
const wagonArt = n => psprite("wagon" + n, 52, 40, c => { const q = (...r) => dotpx(c, ...r), k = ["#4a86b8", "#e0a030", "#a85ab0"][n]; q(2, 8, 48, 20, k); q(2, 8, 48, 2, shade(k, 0.4)); q(0, 4, 52, 4, "#5a3a3a"); [7, 21, 35].forEach(x => { q(x, 12, 10, 9, "#ffe48a"); q(x, 12, 10, 2, "#fff8d0"); }); q(2, 24, 48, 1, "#fff4e0"); q(2, 28, 48, 3, "#3a3446"); [10, 41].forEach(x => { ball(q, x, 33, 5, "#5c5870", 5); q(x - 1, 32, 3, 3, "#ffc93a"); }); }, "#1d1220");
const railArt = () => psprite("rail", 16, 14, c => { const q = (...r) => dotpx(c, ...r); [1, 9].forEach(x => { q(x, 1, 5, 12, "#7a4a30"); q(x, 1, 5, 1, "#b87c48"); }); [3, 9].forEach(y => { q(0, y, 16, 2, "#a8a4b8"); q(0, y, 16, 1, "#e8e4f0"); }); });
const haltArt = () => psprite("halt", 62, 52, c => { const q = (...r) => dotpx(c, ...r); q(2, 40, 58, 10, "#a89aa4"); q(2, 40, 58, 2, "#d8ccd4"); [8, 51].forEach(x => q(x, 14, 3, 27, "#8a5434")); for (let y = 0; y < 9; y++) q(3 - (y >> 1) + 3, 5 + y, 50 + (y >> 1) * 2, 1, shade("#c8483c", 0.2 - y * 0.04)); for (let i = 0; i < 11; i++) q(4 + i * 5, 14, 3, 2, "#fff4e0"); q(20, 30, 22, 3, "#c08a4c"); q(22, 33, 2, 7, "#6a4030"); q(38, 33, 2, 7, "#6a4030"); q(25, 18, 12, 9, "#fff4e0"); q(27, 20, 8, 1, "#5a3226"); q(27, 23, 6, 1, "#5a3226"); }, "#2e1a2c");

// ================= Caves. The first one was always there =================
const CAVES = {
  glow: { name: "Glowstone Mine", out: [95.5, 4.6], ores: ["copper", "copper", "silver", "ruby", "silver", "star", "sapphire", "star", "crystal"] },
  ruins: { name: "Sunstone Ruins", x: -27, y: 80, w: 7, h: 3, out: [-23.5, 83.6], ores: ["silver", "sunstone", "copper", "sunstone", "star", "mystery", "ruby", "sunstone", "crystal"], hint: "Dusty old rooms under the sand. Look for golden Sunstones." },
  fire: { name: "Rumble Volcano", x: 114, y: 79, w: 9, h: 4, out: [118.5, 83.6], ores: ["star", "emberstone", "silver", "emberstone", "sapphire", "ruby", "emberstone", "mystery", "crystal"], hint: "It's hot in here! You can't walk on the lava, but you can cool it with your watering can." },
};
const HALTS = [{ x: 60, y: 6, zone: "lane" }, { x: 1, y: 80, zone: "desert" }], DOCKS = [[70.9, 95.2], [98.6, 90]];
function farFixed() {
  for (const k of ["ruins", "fire", "bramble"]) { const C = CAVES[k]; for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) fixed[key(C.x + x, C.y + y)] = "mouth"; }
  for (let x = 36; x < 68; x++) fixed[key(x, 5)] = "rail"; for (let x = WEST; x < 10; x++) fixed[key(x, 79)] = "rail";
  HALTS.forEach(h => { for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) fixed[key(h.x + x, h.y + y)] = "halt"; });
}
// Pools of lava never touch each other, so they can't shut you in
const lavaArt = () => psprite("lava" + Math.floor(t * 2) % 2, 16, 16, c => { const a = Math.floor(t * 2) % 2 * 3; for (let y = 1; y < 15; y++) for (let i = 1; i < 15; i++) { const d = Math.hypot(i - 7.5, y - 7.5); if (d < 7.2) dotpx(c, i, y, 1, 1, d > 6 ? "#5a2420" : noise((i + a) / 3, y / 3) > 0.55 ? "#ffd05a" : "#ff6a2a"); } });

// ================= The train and the boat =================
function travel(x, y) { closePanel(); riding = null; place = "valley"; me.x = x; me.y = y; me.dir = 0; me.walk = 0; pet.x = x + 0.9; pet.y = y + 0.3; zone = zoneAt(x, y); wild = []; wildZone = ""; fade = 1; showPlace(); }
let train = null;
const TRAINS = [600, 960];
function trainTick(dt) {
  if (train) { train.x += dt * 8 * train.d; if (!train.sent && Math.abs(train.x - 52) < 5) { train.sent = true; dropGoods(); } if (train.x < 14 || train.x > 92) train = null; return; }
  for (const at of TRAINS) { const id = today() + "/" + at; if (S.time < at || S.time > at + 120 || (S.trained || "").split(" ").includes(id)) continue; if (place !== "valley" || zone !== "lane") continue; S.trained = ((S.trained || "").split(" ").filter(k => k.startsWith(today() + "/")).concat(id)).join(" "); train = { x: at === 600 ? 34 : 70, d: at === 600 ? 1 : -1 }; toast("🚂 Choo choo! Stand back, and see if anything falls off."); playTone(0, 0.5, 620, 600, 0.12); playTone(0.6, 0.8, 620, 590, 0.12); }
}
function dropGoods() { let n = 0; for (let i = 0; i < 200 && n < 4; i++) { const x = Math.floor(rnd(39, 66)), y = Math.floor(rnd(6, 10)), k = key(x, y); if (!canPlace(x, y)) continue; S.objs[k] = { k: "forage", id: pick(["copper", "silver", "date", "coconut", "cloth", "bait", "mystery", "honey"]) }; n++; } sfx.pop(); toast("📦 Something fell off the train!"); }
function openHalt(h) {
  const out = h.zone === "lane", cost = out ? 100 : 0;
  panel("<h2>🚂 " + (out ? "Honeybrook Halt" : "Sandy Springs Station") + "</h2><p>" + (out ? "Next stop, Sandy Springs! It's a hot, golden desert with an oasis, a trader and some very old ruins." : "Ready to go home? Your ticket works both ways.") + "</p>" + (out ? purse() : "") + btn(out ? "Buy a ticket 🪙 100" : "Ride home", () => { if (S.coins < cost) { sfx.no(); return toast("You need 100 coins for a ticket."); } coins(-cost); hud(); playTone(0, 0.5, 620, 600, 0.12); travel(...(out ? [2.5, 83.4] : [61.5, 8.8])); }) + closeBtn("Not now"));
}
function openBoat(i) {
  if (!S.boat) { const ok = count("wood") >= 50 && count("copperbar") >= 3; return panel("<h2>⛵ An old boat</h2><p>There's a hole in it! If you mend it, you can sail to the island out there.</p><p>You need 50 " + ITEMS.wood.icon + " Wood (you have " + count("wood") + ") and 3 " + ITEMS.copperbar.icon + " " + ITEMS.copperbar.name + "s (you have " + count("copperbar") + "). A Smelter makes bars.</p>" + btn("Mend the boat", () => { if (!take("wood", 50) || !take("copperbar", 3)) return; S.boat = true; playJingle(); store(); openBoat(i); toast("⛵ Good as new!"); }, "", !ok) + closeBtn("Not now")); }
  panel("<h2>⛵ Your boat</h2><p>" + (i ? "Sail back to Shimmer Beach?" : "The sails are up. Ready for Rumble Island?") + "</p>" + btn("Set sail!", () => { sfx.splash(); travel(...(i ? [70.9, 91.6] : [101.5, 90])); }) + closeBtn("Not now"));
}
function placeAction() {
  if (zone === "lane" || zone === "desert") { const h = HALTS.find(h => h.zone === zone && Math.abs(me.x - h.x - 2) < 2.2 && me.y > h.y + 1.5 && me.y < h.y + 3.4); if (h) return ["Look at the train times", () => openHalt(h)]; }
  if (zone === "beach" && Math.hypot(me.x - DOCKS[0][0], me.y - DOCKS[0][1]) < 1.6) return [S.boat ? "Get in your boat" : "Look at the old boat", () => openBoat(0)];
  if (zone === "island" && Math.hypot(me.x - DOCKS[1][0], me.y - DOCKS[1][1]) < 1.6) return ["Get in your boat", () => openBoat(1)];
  for (const k of ["ruins", "fire", "bramble"]) { const C = CAVES[k]; if (Math.hypot(me.x - C.out[0], me.y - C.out[1]) < 1.3) return ["Enter " + C.name, () => openCave(k)]; }
  return null;
}
function drawPlaces(x, add) {
  if (zone === "lane") for (let i = 36; i < 68; i++) add(-900, () => put(x, railArt(), i * T, 5 * T + 3));
  if (zone === "desert") for (let i = WEST; i < 10; i++) add(-900, () => put(x, railArt(), i * T, 79 * T + 3));
  HALTS.forEach(h => { if (h.zone === zone) add((h.y + 2) * T - 8, () => { const a = haltArt(); put(x, a, (h.x + 2) * T - a.w / 2, (h.y + 2) * T - a.h); }); });
  if (train && zone === "lane") { const y = 5 * T + 42; add(y, () => { const e = engineArt(-train.d), X = train.x * T; put(x, e, X - 96, y - e.h); for (let i = 0; i < 5; i++) { const w = wagonArt(i % 3); put(x, w, X - 78 - train.d * (178 + i * 160), y - w.h); } for (let i = 0; i < 5; i++) { const g = (t * 0.8 + i / 5) % 1; pdot(x, X + train.d * 48 - train.d * g * 130, y - 140 - g * 60, 8 + g * 20, "rgba(255,255,255," + (0.7 - g * 0.7) + ")"); } }); }
  drawDeepMouth(x, add); if (zone === "desert") add(83 * T - 8, () => { const a = ruinsArt(); put(x, a, -23.5 * T - a.w / 2, 83 * T - a.h + 6); });
  if (zone === "island") add(83 * T - 8, () => { const a = volcanoArt(); put(x, a, 118.5 * T - a.w / 2, 83 * T - a.h + 6); for (let i = 0; i < 6; i++) { const g = (t * 0.16 + i / 6) % 1; pdot(x, 118.5 * T + Math.sin(g * 6 + i) * 22, 83 * T - 340 - g * 110, 14 + g * 26, "rgba(90,80,100," + (0.6 - g * 0.6) + ")"); } });
  if (zone === "beach" || zone === "island") { const [bx, by] = zone === "beach" ? [72.4, 95.8] : [96.6, 91.4], a = boatArt(); add((by + 0.4) * T, () => put(x, a, bx * T, by * T - a.h + Math.sin(t * 1.6) * 4)); }
}

// ================= What washes up in the night =================
const WASH = { beach: ["shell", "starfish", "coral_bit", "shell", "starfish", "pearl"], desert: ["date", "cactusfruit", "date", "cactusfruit", "sunstone"], island: ["coconut", "mango", "hibiscus", "mango", "hibiscus", "pearl"] };
function washUp() {
  for (const [z, list] of Object.entries(WASH)) {
    const Z = ZONES[z]; let n = Object.keys(S.objs).filter(k => S.objs[k].k === "forage" && zoneAt(...k.split(",").map(Number)) === z).length;
    for (let i = 0; i < 300 && n < 14; i++) { const x = Math.floor(rnd(Z.x + 3, Z.x + Z.w - 3)), y = Math.floor(rnd(Z.y + 4, Z.y + Z.h - 3)), k = key(x, y); if (!"sg".includes(map[y][x]) || fixed[k] || S.objs[k] || DIRS.every(d => valleySolid(x + d[0], y + d[1]))) continue; const id = pick(list); S.objs[k] = { k: "forage", id: ["pearl", "sunstone"].includes(id) && Math.random() < 0.6 ? list[0] : id }; n++; }
  }
}
function placesMorning() { train = null; washUp(); mateHelp(); }

// ================= Inside the new places =================
const shopRows = list => "<div class='rows'>" + list.map(([id, cost]) => row(ITEMS[id].icon, ITEMS[id].name, ITEMS[id].food ? "+" + ITEMS[id].food + " energy" : ITEMS[id].about || "", btn("🪙 " + cost, () => { if (S.coins < cost) { sfx.no(); return toast("You need " + cost + " coins."); } if (!fitsIn(id)) return fullUp(); coins(-cost); give(id); sfx.pop(); hud(); }))).join("") + "</div>";
Object.assign(DOORS, {
  shack() { panel("<h2>🐚 The Shell Shack</h2>" + purse() + shopRows([["icecream", 35], ["bait", 12], ["bun", 20], ["coconut", 45]]) + closeBtn()); },
  tent() { panel("<h2>⛺ Zahra's Tent</h2><p>“Everything here has come a long way. Including me!”</p>" + purse() + shopRows([["date", 40], ["rope", 260], ["mystery", 220], ["cloth", 560], ["sunstone", 400]]) + closeBtn()); },
  islandhut() { panel("<h2>🌺 Kai's Hut</h2>" + purse() + shopRows([["mango", 70], ["hibiscus", 90], ["icecream", 45], ["bait", 15]]) + closeBtn()); },
  lighthouse() { const done = S.washed === today(); panel("<h2>🔭 The lighthouse lamp room</h2><p>You can see the whole coast from up here: the pier, the island and a bit of your farm.</p>" + (done ? "<p>You've already found today's treasure.</p>" : btn("Look for treasure on the sand", () => { S.washed = today(); const id = pick(["starfish", "coral_bit", "shell", "shell", "pearl"]); give(id, 1, true); sfx.pop(); closePanel(); toast("🔭 There, by the rocks! You found " + ITEMS[id].icon + " " + ITEMS[id].name + "."); })) + closeBtn()); },
});
Object.assign(ROOMS, {
  shack: townRoom("#bfe4f0", "#f08a6a", [1.6, 8.4], "Buy something cold", "Skip", "“Two scoops or three? That was a trick question. It's always three.”", { skin: "#f0c090", hair: "#f0d060", style: "short", top: "#3aa0d8", legs: "#f0785a" }, [["fridge", 1, 2], ["fridge", 2, 2], ["crates", 1, 5], ["till", 6, 4, 2], ["plant", 9, 2], ["table", 8, 6, 2]]),
  lighthouse: { wall: "#d8e8f0", rug: "#d8483c", win: [1.6, 8.3], spots: { coral: [7, 3.7] }, till: "Climb up to the lamp", things: [["bed", 1, 2, 2, 2], ["shelf", 4, 2], ["till", 6, 4, 2], ["wheel", 8, 2, 2], ["table", 1, 6, 2], ["barrel", 9, 6]] },
  tent: { wall: "#e08aa8", rug: "#e0a030", win: [], spots: { zahra: [7, 3.7] }, till: "See what's for sale", things: [["crates", 1, 2], ["rack", 2, 2, 2], ["till", 6, 4, 2], ["bed", 8, 2, 2, 2], ["barrel", 1, 6], ["plant", 9, 6]] },
  islandhut: { wall: "#e8d09a", rug: "#3ac0a0", win: [1.6, 5.6], spots: { kai: [7, 3.7] }, till: "See what's for sale", things: [["tank", 1, 2, 2], ["plant", 4, 2], ["till", 6, 4, 2], ["bed", 8, 2, 2, 2], ["table", 1, 6, 2], ["plant", 9, 6]] },
});
ROOMS.inn.spots = { marlo: [3.5, 4.7] }; ROOMS.rosecot.spots = { hazel: [3.5, 4.7] }; ROOMS.ferncot.spots = { bea: [3.5, 5.7], rowan: [8.7, 5.3] };

// ================= Seven more creatures =================
const MORE_WILD = {
  seagull: { name: "Seagull", in: ["beach", "island"], s: [0, 1, 2, 3], on: "day", go: "fly", shy: 1, size: [20, 14], fact: "Seagulls stamp their feet to trick worms into coming up.", art: (q, f) => { ball(q, 10, 8, 6, "#ffffff", 3); ball(q, 4, 5, 3, "#ffffff"); q(0, 5, 2, 1, "#f0a030"); q(3, 4, 1, 1, "#1d1220"); q(8, f ? 2 : 7, 8, 3, "#a8b4c4"); q(15, 8, 4, 2, "#3a4050"); q(9, 11, 1, 2, "#f0a030"); } },
  hermit: { name: "Hermit Crab", in: ["beach", "island"], s: [0, 1, 2, 3], on: "any", go: "creep", shy: 1, size: [18, 14], fact: "When a hermit crab grows, it swaps its shell for a bigger one.", art: (q, f) => { ball(q, 11, 6, 5, "#e0a070"); q(9, 4, 4, 1, "#fff0d8"); q(11, 7, 4, 1, "#a86a40"); q(3, 8, 6, 3, "#e8583a"); q(3, 5, 1, 3, "#e8583a"); q(5, 5, 1, 3, "#e8583a"); q(1, 8 + f, 2, 2, "#e8583a"); [6, 9, 12].forEach((x, i) => q(x + (f + i) % 2, 11, 1, 2, "#a83420")); } },
  seal: { name: "Spotty Seal", in: ["beach", "island"], s: [0, 2, 3], on: "any", go: "swim", size: [24, 14], fact: "Seals can sleep in the water, bobbing up and down like a bottle.", art: (q, f) => { ball(q, 14, 9, 9, "#8a94a8", 4); ball(q, 5, 6, 4, "#a0aabc"); q(3, 5, 1, 1, "#1d1220"); q(6, 5, 1, 1, "#1d1220"); q(4, 7, 2, 1, "#1d1220"); [[11, 7], [16, 8], [19, 9]].forEach(p => q(p[0], p[1], 2, 1, "#5a6478")); q(1, 12, 22, 1, f ? "#d8f0fc" : "#a8d8f0"); } },
  seaturtle: { name: "Sea Turtle", in: ["island"], s: [0, 1, 2, 3], on: "any", go: "creep", size: [24, 14], fact: "Sea turtles go back to the very same beach where they hatched.", art: (q, f) => { ball(q, 13, 7, 8, "#4f8a4a", 5); [[9, 5], [13, 4], [17, 6], [12, 8]].forEach(p => q(p[0], p[1], 3, 2, "#a8cc70")); ball(q, 3, 8, 3, "#8fb860"); q(2, 7, 1, 1, "#1d1220"); q(7 + f, 11, 4, 2, "#8fb860"); q(17 - f, 11, 4, 2, "#8fb860"); } },
  parrot: { name: "Rainbow Parrot", in: ["island"], s: [0, 1, 2, 3], on: "day", go: "fly", shy: 2, size: [18, 18], fact: "Some parrots give each other names.", art: (q, f) => { ball(q, 9, 9, 4, "#e8302a", 6); ball(q, 6, 4, 3, "#e8302a"); q(2, 4, 3, 3, "#ffc93a"); q(6, 3, 1, 1, "#1d1220"); q(9, f ? 5 : 8, 6, 3, "#3a86f0"); q(9, f ? 8 : 11, 5, 2, "#ffd23a"); q(11, 14, 2, 4, "#3a86f0"); } },
  fennec: { name: "Fennec Fox", in: ["desert"], s: [0, 1, 2, 3], on: "night", go: "hop", shy: 2, size: [22, 18], fact: "A fennec's giant ears help it keep cool, like two fans.", art: (q, f) => { ball(q, 13, 12, 6, "#f0d098", 4); ball(q, 6, 9, 4, "#f4dcac"); q(1, 1, 3, 7, "#f0d098"); q(8, 1, 3, 7, "#f0d098"); q(2, 2, 1, 4, "#e09a80"); q(9, 2, 1, 4, "#e09a80"); q(4, 9, 1, 1, "#1d1220"); q(7, 9, 1, 1, "#1d1220"); q(5, 11, 2, 1, "#1d1220"); q(18, 9 - f, 4, 4, "#e0b070"); [9, 15].forEach((x, i) => q(x + (f + i) % 2, 15, 2, 3, "#d8b070")); } },
  camel: { name: "Wandering Camel", in: ["desert"], s: [0, 1, 2, 3], on: "day", go: "walk", size: [30, 26], fact: "A camel's hump is full of fat, not water.", art: (q, f) => { ball(q, 17, 13, 9, "#d8a060", 5); ball(q, 17, 7, 4, "#c88c4c"); q(6, 5, 3, 9, "#d8a060"); ball(q, 5, 4, 3, "#e0b070"); q(1, 5, 3, 2, "#e0b070"); q(4, 3, 1, 1, "#1d1220"); q(13, 9, 9, 3, "#d8483c"); q(13, 11, 9, 1, "#ffc93a"); [10, 13, 20, 23].forEach((x, i) => q(x + (f + i) % 2, 17, 2, 8, "#b8803c")); } },
};
Object.assign(CREATURES, MORE_WILD);
Object.keys(MORE_WILD).forEach(id => { const c = chr(nextIcon++); CREATURES[id].icon = c; ICONS[c] = g => fit(creatureArt(id, 0, -1), g); });
WILD_PRIZES[37] = ["3 Pearls and 4,000 coins", () => { give("pearl", 3, true); coins(4000); }];

// ================= Little films: one with everybody, when you reach 3 hearts =================
// at: where it happens. Then each bit is [where they stand, where you stand, a picture over their head, the words]
const SCENES = {
  odette: ["meadow", [40, 120, "🌱", "Odette has asked you to meet her on the hill."], [70, 105, "", "“Close your eyes, and hold out your hand.”"], [80, 105, "🌻", "It's a sunflower seed. “My very first one grew right here.”"], [80, 105, "❤️", "You plant it together, and sit and watch the sun go down."]],
  boaz: ["room", [60, 160, "🔨", "CLANG! CLANG! Boaz is making something, and he won't say what."], [100, 140, "❓", "“You weren't supposed to see it yet!”"], [115, 140, "🎁", "It's a tiny hammer, just the right size for a mouse."], [115, 140, "❤️", "“He lives behind the stove. He likes to help.”"]],
  tansy: ["night", [50, 130, "🐞", "“Shhh,” whispers Tansy. “They come out when it's dark.”"], [80, 120, "❗", "One little light. Then ten. Then hundreds!"], [80, 105, "✨", "The fireflies land all over your hat."], [80, 105, "❤️", "“You look like a birthday cake,” says Tansy."]],
  quill: ["night", [60, 150, "⭐", "Professor Quill has carried a telescope up the hill."], [60, 90, "", "“Look there. Seven stars, in the shape of a bee.”"], [60, 90, "❗", "“Nobody has ever given it a name. So I've named it after you.”"], [70, 90, "❤️", "You look at your own stars until your neck aches."]],
  nani: ["room", [70, 160, "🥐", "Nani needs help. She has made too much dough."], [90, 120, "❗", "It's growing. It's climbing out of the bowl. It's on the FLOOR!"], [130, 100, "", "You both chase it round the kitchen with a rolling pin."], [110, 95, "❤️", "That evening, the whole village has pie."]],
  moss: ["beach", [50, 140, "🐟", "Captain Moss is standing very still, looking at the water."], [70, 110, "", "“When I was a boy, I let a little fish go, right here.”"], [70, 110, "❗", "SPLASH! Something as big as a boat waves its tail."], [75, 105, "❤️", "“Hello, old friend,” says the Captain. He isn't talking to you."]],
  juniper: ["meadow", [60, 150, "🐔", "One of Juniper's hens has gone missing!"], [120, 150, "❓", "You look under the hedge. You look in the well."], [120, 140, "🥚", "She's inside your hat. She has laid an egg in it."], [120, 140, "❤️", "Juniper laughs so much that she has to lie down on the grass."]],
  felix: ["room", [60, 150, "🍎", "Felix has stacked two hundred apples in a perfect tower."], [60, 100, "", "“Nobody breathe,” he whispers."], [60, 100, "❗", "Aah… aah… ACHOO!"], [85, 100, "❤️", "You spend all afternoon picking up apples. It's a lovely afternoon."]],
  coral: ["beach", [40, 150, "🐚", "“Hold this up to your ear,” says Coral."], [100, 125, "", "You can hear waves… and somebody singing, very far away."], [100, 125, "🎵", "Coral sings the next line, and the shell answers."], [105, 125, "❤️", "“It's my sister. She lives across the sea. We talk every night.”"]],
  marlo: ["square", [50, 150, "🎵", "Marlo is playing in the square, but nobody has come."], [80, 120, "", "So you dance. All on your own, right in the middle."], [80, 110, "🎵", "Then Bea joins in. Then Hazel. Then a duck."], [90, 110, "❤️", "By sunset, the whole village is dancing."]],
  hazel: ["meadow", [60, 150, "🌱", "“Want to see something nobody else knows about?”"], [120, 150, "", "Behind the hedge is a tiny garden, no bigger than a tablecloth."], [120, 142, "🌷", "Every flower in it was grown from a seed somebody threw away."], [120, 142, "❤️", "Hazel gives you the smallest one. “This one looked like you.”"]],
  bea: ["square", [50, 150, "❗", "“Count to twenty! No peeking!”"], [200, 110, "", "You look behind the fountain. You look up the tree."], [200, 80, "❓", "Somebody is giggling. It's coming from… behind you?"], [98, 80, "❤️", "“I was following you THE WHOLE TIME!” says Bea."]],
  rowan: ["meadow", [60, 150, "", "Rowan is painting the hills, and frowning."], [60, 100, "❓", "“There's something missing. What is it?”"], [60, 160, "", "“Stand over there. Left a bit. Perfect!”"], [80, 120, "❤️", "It was you. You were the missing bit."]],
  zahra: ["desert", [60, 150, "⭐", "It's cool in the desert at night. Zahra pours two cups of tea."], [80, 115, "", "“Every traveller tells one story. That's the price of the tea.”"], [80, 115, "❗", "You tell her about the balloon, and the parcels, and the postcard."], [85, 112, "❤️", "“That one,” says Zahra, “I'm going to keep.”"]],
  kai: ["beach", [60, 150, "🐢", "“Quick! They're hatching!”"], [100, 135, "❗", "Tiny turtles are digging their way out of the sand."], [100, 135, "", "You and Kai keep the seagulls away, all the way to the sea."], [105, 135, "❤️", "The last one stops, looks back at you, and swims off."]],
};
let film = null;
function playScene(id) {
  if (hearts(id) < 3 || S.scenes[id] || !SCENES[id]) return false; const [at, ...bits2] = SCENES[id]; let i = 0; film = { id, at, them: -20, you: 230, bit: bits2[0], moved: 0 };
  const show2 = () => { const b = film.bit = bits2[i], last2 = i === bits2.length - 1; panel('<div class="filmshow"><canvas id="stage" width="220" height="96"></canvas><p>' + b[3] + "</p>" + btn(last2 ? "The end" : "Next ▶", () => { if (!last2) { i++; show2(); return; } film = null; S.scenes[id] = 1; closePanel(); addHearts(id, 50); store(); }) + "</div>", () => { if (film && !S.scenes[id] && !panelOpen) film = null; }); };
  show2(); return true;
}
function drawStage(x, at) {
  const sky = { night: ["#1d2050", "#34306e"], desert: ["#2a2458", "#8a4a78"], beach: ["#8fd4f4", "#c8ecfa"], room: ["#c89868", "#b88858"], meadow: ["#ffc890", "#ffe4b8"], square: ["#8fcdf0", "#c8e8f8"] }[at], R = seeded(9), q = (a, b, w, h, k) => dotpx(x, a * PX, b * PX, w * PX, h * PX, k);
  q(0, 0, 220, 40, sky[0]); q(0, 34, 220, 34, sky[1]);
  if (at === "night" || at === "desert") { for (let i = 0; i < 60; i++) q(Math.floor(R() * 220), Math.floor(R() * 52), 1, 1, i % 4 ? "#c8c8f0" : "#ffffff"); ball(q, 190, 14, 8, "#fff4c8", 8); }
  if (at === "meadow") ball(q, 180, 44, 14, "#fff0a0", 14);
  if (at === "beach") q(0, 52, 220, 16, "#3a94d0");
  if (at !== "room" && at !== "beach") for (let i = 0; i < 220; i++) { const h = 10 + Math.round(noise(i / 26, 3) * 16); q(i, 70 - h, 1, h, at === "desert" ? "#a8683c" : at === "night" ? "#24485a" : "#7ab858"); }
  const g = { night: "#2f6048", desert: "#d8a060", beach: "#f0d894", room: "#a5683c", meadow: "#69b340", square: "#c8b49c" }[at]; for (let y = 68; y < 96; y++) for (let i = 0; i < 220; i += 2) q(i, y, 2, 1, shade(g, at === "room" ? (y % 7 === 0 ? -0.25 : 0) : at === "square" ? ((y % 7 === 0 || (i + (y / 7 | 0) * 5) % 14 === 0) ? -0.2 : 0.05) : (hash(i, y) - 0.5) * 0.18));
  if (at === "room") { q(0, 62, 220, 6, "#7a4a30"); put(x, windowArt(0, S.season), 40 * PX, 14 * PX); put(x, fireplace(Math.floor(t * 7) % 4), 150 * PX, 20 * PX); }
  if (at === "meadow" || at === "night") { put(x, speciesArt("oak", S.season), 2 * PX, 14 * PX); put(x, speciesArt("cherry", S.season), 172 * PX, 14 * PX); }
  if (at === "square") { put(x, townArt("fountain"), 100 * PX, 24 * PX); put(x, propArt("lamp", 0), 24 * PX, 34 * PX); put(x, speciesArt("apple", S.season), 172 * PX, 10 * PX); }
  if (at === "beach") { put(x, palmArt(), 170 * PX, 8 * PX); } if (at === "desert") { put(x, townArt("cactus"), 30 * PX, 46 * PX); put(x, tentArt(), 130 * PX, 2 * PX); put(x, townArt("campfire"), 96 * PX, 62 * PX); }
}
let filmLast = 0;
function drawScene() {
  const c = film && el("stage"); if (!c) return; const x = c.getContext("2d"), dt = Math.min(0.05, Math.max(0, t - filmLast)); filmLast = t;
  // The background is painted once for each film, and only the sea moves
  if (!film.back) { film.back = document.createElement("canvas"); film.back.width = 220; film.back.height = 96; const y = film.back.getContext("2d"); y.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0); y.imageSmoothingEnabled = false; drawStage(y, film.at); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(film.back, 0, 0); if (film.at === "beach") for (let i = 0; i < 24; i++) dotpx(x, (i * 37 + Math.floor(t * 6)) % 165, 54 + i % 6 * 2, 7, 1, "#8fd0f0"); x.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0);
  const go = (k, to) => { const d = to - film[k], s = Math.min(Math.abs(d), dt * 55); film[k] += Math.sign(d) * s; return Math.abs(d) > 1 ? Math.sign(d) : 0; }, a = go("them", film.bit[0]), b = go("you", film.bit[1]), left = film.them > film.you;
  person(x, film.you * PX, 88 * PX, b ? b < 0 ? 1 : 2 : left ? 2 : 1, b ? t : 0, { legs: "#4a5a8a", ...S.look }, 0); person(x, film.them * PX, 89 * PX, a ? a < 0 ? 1 : 2 : left ? 1 : 2, a ? t : 0, PEOPLE[film.id].look, 0);
  if (film.bit[2] && !a) symbol(x, film.bit[2], film.them * PX, 46 * PX + Math.sin(t * 4) * 3);
}

// ================= Best friends: ask a grown-up friend with 8 hearts to share your farm =================
function mateButton(id) {
  if (S.mate === id) return btn("🏡 Would you like your old house back?", () => { panel("<h2>🏡 " + PEOPLE[id].name + "</h2><p>“I love it here, but I do miss my own bed. Shall I move back? We'll still be best friends.”</p>" + btn("Yes, that's fine", () => { S.mate = null; placeFolk(); store(); closePanel(); toast("👋 " + PEOPLE[id].name + " has moved back home."); }) + closeBtn("No, please stay!")); }, "alt") + "<br>";
  if (S.mate || hearts(id) < 8 || PEOPLE[id].look.small) return "";
  return btn("🏡 Come and share my farm!", () => {
    if (S.house < 1) { sfx.no(); return panel("<h2>🏡 A bit of a squeeze</h2><p>“I'd love to! But there's only room for one in there. Could you build a bigger house first?”</p>" + closeBtn("I'll get building")); }
    S.mate = id; placeFolk(); store(); playJingle(); story([["🏡", "A new home", PEOPLE[id].name + " says yes before you've even finished asking."], ["🎉", "Moving day", "Everybody helps to carry boxes. Tansy carries one very small cushion, eleven times."], ["❤️", "Best friends", PEOPLE[id].name + " will help on the farm every morning. It's nice to have somebody to say good night to."]], () => 0);
  }) + "<br>";
}
function mateHelp() {
  const id = S.mate; if (!id) return; const name = PEOPLE[id].name, dry = Object.values(S.soil).filter(s => s.crop && !s.wet), r = Math.random();
  if (dry.length && r < 0.6) { dry.slice(0, 20).forEach(s => s.wet = true); S.news.push("❤️ <b>" + name + "</b> got up early and watered " + Math.min(20, dry.length) + " of your plants."); }
  else if (r < 0.8) { const food = pick(["pancakes", "bun", "fruitsalad"]); give(food, 1, true); S.news.push("❤️ <b>" + name + "</b> made you breakfast: " + ITEMS[food].icon + " " + ITEMS[food].name + "."); }
  else { give("wood", 8, true); give("stone", 8, true); S.news.push("❤️ <b>" + name + "</b> tidied up, and saved you 8 wood and 8 stone."); }
}
MEDALS.push(["Beach Explorer", "Find a pearl", () => count("pearl") > 0], ["All Aboard!", "Reach floor 5 of the Sunstone Ruins", () => (S.deep.ruins || 0) >= 5], ["Hot Feet", "Reach floor 5 of Rumble Volcano", () => (S.deep.fire || 0) >= 5], ["Film Star", "Star in 8 little films", () => kinds(S.scenes) >= 8]);
