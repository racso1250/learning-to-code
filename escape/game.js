// The Puzzle House: the game.
// Walking and looking, using things, every puzzle, your notebook, hints, and saving.

// ===== 1. What the game remembers =====
const SAVE = "puzzlehouse-save";

function freshState() {
  return {
    name: "Explorer",
    time: 0,
    hints: 0,                // how many hints you have asked for
    hintAt: {},              // how far through each step's hints you are
    flags: {},               // everything you have done: { drawer: true, door1: true ... }
    items: {},               // what you are carrying: { smallKey: true ... }
    notes: [],               // the clues you have read (they go in your notebook)
    clock: { hour: 10, minute: 0 },
    levers: [false, false, false, false],
    dials: [0, 0, 0, 0],
    pan: [],                 // which weights are on the scales
    won: false,
  };
}

let state = freshState();
const me = { x: 4.5, z: 4.6, yaw: 0, pitch: -0.1 };
let mode = "intro";          // intro, play, panel or won
let aim = null;              // the name of the thing you are looking at (or nothing)
let locked = false;          // is the mouse steering the camera?
let wall = 0;                // a clock that never stops (for animations)
const keys = {};

// Which room are you in? (0 to 8)
function roomOf(x) {
  return clamp(Math.floor((x + WALL / 2) / (ROOM_WIDE + WALL)), 0, ROOMS.length - 1);
}

// ===== 2. Sounds and messages =====
function sound(make) {
  try { make(); } catch (problem) { /* no sound is fine */ }
}
function soundClick() { sound(function () { playTone(0, 0.05, 700, 500, 0.1); }); }
function soundNo() { sound(function () { playTone(0, 0.18, 200, 140, 0.15); }); }
function soundYes() { sound(function () { playTone(0, 0.1, 520, 660, 0.14); playTone(0.11, 0.1, 660, 780, 0.14); playTone(0.22, 0.25, 780, 1040, 0.14); }); }
function soundDoor() { sound(function () { playNoise(0, 0.5, 300, 120, 0.2); playTone(0.05, 0.4, 180, 120, 0.1); }); }
function soundNote(n) { sound(function () { playTone(0, 0.5, 440 * Math.pow(1.122, n * 2), 440 * Math.pow(1.122, n * 2), 0.2); }); }

const el = function (id) { return document.getElementById(id); };
let toastUntil = 0;
function say(text, seconds) {
  el("toast").textContent = text;
  el("toast").hidden = false;
  toastUntil = wall + (seconds || 4);
}

// Mark something as done, and save
function done(flag) {
  state.flags[flag] = true;
  save();
}

// ===== 3. Walking about =====
// Can you stand here? You have to be inside a room, or in a doorway whose door is open,
// and not inside a piece of furniture.
function canStand(x, z) {
  const pad = 0.32;
  if (z < pad || z > ROOM_DEEP - pad) return false;
  const n = roomOf(x);
  const x0 = roomX(n);
  const inRoom = x > x0 + pad && x < x0 + ROOM_WIDE - pad;
  if (!inRoom) {
    // In a doorway? It leads from one room to the next.
    const door = x <= x0 + pad ? n : n + 1;
    if (door < 1 || door >= ROOMS.length || !state.flags["door" + door]) return false;
    if (z < ROOM_DEEP / 2 - 0.34 || z > ROOM_DEEP / 2 + 0.34) return false;
  }
  for (const s of solids) {
    if (x > s.x0 - pad && x < s.x1 + pad && z > s.z0 - pad && z < s.z1 + pad) return false;
  }
  return true;
}

function moveMe(dt) {
  me.yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 2 * dt;
  me.pitch = clamp(me.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 1.2 * dt, -1.2, 1.2);
  const ahead = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  if (!ahead && !side) return;
  const long = Math.hypot(ahead, side);
  const speed = keys.ShiftLeft || keys.ShiftRight ? 4.6 : 3;
  const x = me.x + (-Math.sin(me.yaw) * ahead + Math.cos(me.yaw) * side) / long * speed * dt;
  const z = me.z + (-Math.cos(me.yaw) * ahead - Math.sin(me.yaw) * side) / long * speed * dt;
  if (canStand(x, me.z)) me.x = x;
  if (canStand(me.x, z)) me.z = z;
}

// ===== 4. What are you looking at? =====
const NAMES = {
  desk: "Read the note", books: "Look at the bookcase", drawer: "The desk drawer", cabinet: "The little cabinet", painting: "Look at the painting",
  clock: "The grandfather clock", globe: "Spin the globe", flasks: "The paints", weights: "The brass weights", poster: "Read the poster", parrot: "Pip the parrot",
  scales: "The scales", cupboard: "The cupboard", birds: "Look at the picture", levers: "The levers", recipe: "Read the recipe", jars: "The jars and the pot",
  glass: "Look at the window", colourlock: "The colour lock", map: "Look at the map", compass: "The brass compass", cards: "The card game",
  mirrornote: "Read the note", mirror: "Look in the mirror", wardrobe: "The wardrobe", barrels: "The barrels", sheet: "Look at the music", chimes: "The chimes",
  chest: "The toy chest", telescope: "The telescope", calendar: "Look at the calendar", candles: "Look at the candles", safe: "The safe", exit: "The front door",
};
const ray = new THREE.Raycaster();
const centre = new THREE.Vector2(0, 0);

function findAim() {
  ray.setFromCamera(centre, camera);
  ray.far = 3.6;
  const hits = ray.intersectObjects(hots, true);
  for (const hit of hits) {
    // (Nothing in the next room counts, even if it is just the other side of the wall)
    if (Math.abs(roomOf(hit.point.x + (hit.point.x > me.x ? -0.35 : 0.35)) - roomOf(me.x)) === 0) return hit.object.userData.hot;
  }
  return null;
}

function nameOf(id) {
  if (id.indexOf("door") === 0) return state.flags[id] ? "The door (open)" : "The door";
  if (id.indexOf("clue") === 0) return "Look at the picture";
  if (id.indexOf("puzzle") === 0) return "The puzzle box";
  return NAMES[id];
}

// What the notebook says about the clue picture in each of the middle rooms
ROOMS.forEach(function (room, n) {
  if (!room.type) return;
  NOTES["clue" + n] = ROOMS[n].name + ": " + ({ count: "a picture full of shapes.", sums: "three sums, chalked on a blackboard.", word: "a little poem, in curly handwriting.", switches: "a picture of five lamps. Some are lit, and some are dark." }[room.type] || "a picture of " + room.what + ".");
});

// Open a lock with wheels. A number lock has the digits 0 to 9 on every wheel. A word lock has
// six letters on each wheel, and one of them is the right one.
function openLock(title, text, code, win, letters) {
  const wheels = code.split("").map(function (right, n) {
    if (!letters) return "0123456789".split("");
    const set = [right];
    for (let k = n * 7 + 3; set.length < 6; k++) {
      const letter = "ABCDEGHIKLMNOPRSTUW"[(k * 5 + n * 3) % 19];
      if (!set.includes(letter)) set.push(letter);
    }
    return set.sort();
  });
  openPanel({ type: "lock", title: title, text: text, wheels: wheels, at: wheels.map(function () { return 0; }), code: code, win: win });
}

// The puzzle box in one of the nineteen middle rooms
function usePuzzle(n) {
  const room = ROOMS[n];
  const door = "door" + (n + 1);
  if (state.flags[door]) return say("This puzzle is solved. The door is open.", 2);
  const win = function () {
    done(door);
    soundDoor();
    say("The puzzle box whirrs and clicks, and the door swings open!", 4);
  };
  const type = room.type;
  if (type === "count") return openLock("The puzzle box", "Three number wheels. Above them are three little pictures: " + room.shapes.map(function (s) { return s[0] === "apple" ? "an apple" : "a " + s[0]; }).join(", then ") + ".", room.shapes.map(function (s) { return s[1]; }).join(""), win);
  if (type === "sums") return openLock("The puzzle box", "Three number wheels, one for each sum on the blackboard, from top to bottom.", room.sums.map(function (s) { return s[1]; }).join(""), win);
  if (type === "word") return openLock("The puzzle box", "Four wheels with letters on them. They must spell a word.", room.word, win, true);
  if (type === "colours") return openPanel({ type: "sequence", title: "The puzzle box", text: "Coloured buttons. Press them in the right order.", buttons: ["red", "yellow", "green", "blue", "purple"].map(function (colour) { return { label: colour, colour: COLOURS[colour], dark: colour === "yellow", key: colour }; }), target: room.order, so: [], win: win });
  if (type === "arrows") return openPanel({ type: "sequence", title: "The puzzle box", text: "Four arrow buttons. Press them in the right order.", buttons: [["▲ up", "up"], ["▶ right", "right"], ["▼ down", "down"], ["◀ left", "left"]].map(function (way) { return { label: way[0], colour: 0xd8a83a, dark: true, key: way[1] }; }), target: room.order, so: [], win: win });
  if (type === "dials") return openPanel({ type: "dials", at: [0, 0, 0, 0], target: room.order, win: win });
  if (type === "switches") return openPanel({ type: "switches", set: [false, false, false, false, false], target: room.lamps, win: win });
  if (type === "memory") return openPanel(memoryGame(room.cards, win));
  return openPanel({ type: "riddle", n: 0, list: room.riddles, win: win });
}

// Deal a game of pairs: two of each card, shuffled
function memoryGame(cards, win) {
  const deck = [];
  for (let n = 0; n < cards.length; n++) deck.push(n, n);
  for (let n = deck.length - 1; n > 0; n--) {
    const swap = Math.floor(Math.random() * (n + 1));
    const keep = deck[n];
    deck[n] = deck[swap];
    deck[swap] = keep;
  }
  return { type: "memory", deck: deck, cards: cards, up: [], found: [], win: win };
}

// ===== 5. Panels: the close-up view of whatever you are using =====
let panel = null;            // what the panel is showing: { type, ... }
function openPanel(what) {
  panel = what;
  mode = "panel";
  el("panel").hidden = false;
  if (document.exitPointerLock) document.exitPointerLock();
  drawPanel();
}

function closePanel() {
  panel = null;
  el("panel").hidden = true;
  if (mode === "panel") mode = "play";
}

// Show a picture or a note, close up. Everything you read goes in your notebook.
function read(id, extra) {
  if (!state.notes.includes(id)) {
    state.notes.push(id);
    save();
  }
  openPanel({ type: "read", id: id, extra: extra || "" });
}

const addresses = {};
function img(id) {
  if (!pictures[id]) return "";
  if (!addresses[id] || id === "clockface") addresses[id] = pictures[id].toDataURL();
  return '<img src="' + addresses[id] + '" alt="">';
}

function swatch(colour, extra) {
  return 'style="background:' + css(colour) + ";" + (extra || "") + '"';
}

function drawPanel() {
  const p = panel;
  let html = "";
  if (p.type === "read") {
    html = img(p.id) + "<p>" + NOTES[p.id].replace(/\n/g, "<br>").replace("{name}", state.name) + "</p>" + (p.extra ? "<p class=\"got\">" + p.extra + "</p>" : "");
  } else if (p.type === "notebook") {
    html = "<h2>Your notebook</h2>" + (state.notes.length ? "<p class=\"small\">Click a clue to look at it again.</p>" : "<p>Nothing yet. Look closely at notes and pictures, and they will be kept here.</p>") + '<div class="thumbs">';
    for (const id of state.notes) html += '<button data-read="' + id + '">' + (pictures[id] ? img(id) : "<span>" + NOTES[id].slice(0, 46) + "...</span>") + "</button>";
    html += "</div>";
  } else if (p.type === "lock") {
    // A number lock: each wheel has an arrow above and below
    html = "<h2>" + p.title + "</h2><p>" + p.text + '</p><div class="wheels">';
    p.wheels.forEach(function (wheel, n) {
      html += '<div><button data-wheel="' + n + '" data-by="1">▲</button><b>' + wheel[p.at[n]] + '</b><button data-wheel="' + n + '" data-by="-1">▼</button></div>';
    });
    html += '</div><button class="big" data-try="1">Try it</button>';
  } else if (p.type === "clock") {
    html = "<h2>The grandfather clock</h2>" + img("clockface") + '<p>Move the hands, then start the clock.</p><p>Hour: <button data-clock="hour" data-by="-1">◀</button> <b>' + state.clock.hour + '</b> <button data-clock="hour" data-by="1">▶</button> &nbsp; Minutes: <button data-clock="minute" data-by="-5">◀</button> <b>' + String(state.clock.minute).padStart(2, "0") + '</b> <button data-clock="minute" data-by="5">▶</button></p><button class="big" data-try="1">Start the clock</button>';
  } else if (p.type === "mix") {
    const now = p.bowl.length === 0 ? null : p.bowl.length === 1 || p.bowl[0] === p.bowl[1] ? p.bowl[0] : mix(p.bowl[0], p.bowl[1]);
    html = "<h2>Mixing paints</h2><p>Pour two paints into the bowl.</p><p>";
    for (const colour of ["red", "yellow", "blue"]) html += '<button class="blob" data-pour="' + colour + '" ' + swatch(COLOURS[colour], colour === "yellow" ? "color:#222;text-shadow:none" : "") + ">" + colour + "</button>";
    html += '</p><div class="bowl" ' + (now ? swatch(now === "brown" ? 0x7a5a3a : COLOURS[now]) : "") + ">" + (now || "empty") + '</div><p><button data-empty="1">Empty the bowl</button> <button class="big" data-give="1"' + (now ? "" : " disabled") + ">Give it to Pip</button></p>";
    p.now = now;
  } else if (p.type === "scales") {
    const total = state.pan.reduce(function (sum, kg) { return sum + kg; }, 0);
    const have = WEIGHTS.filter(function (kg) { return state.items["w" + kg]; });
    html = "<h2>The scales</h2><p>A golden idol sits in one pan. It has a <b>" + IDOL_WEIGHT + "</b> scratched on its foot. Put weights in the other pan until the scales balance.</p><p>";
    if (!have.length) html += "You have no weights. There are some on the bench.";
    for (const kg of have) html += '<button class="weight' + (state.pan.includes(kg) ? " on" : "") + '" data-weight="' + kg + '">' + kg + "</button>";
    html += "</p><p>" + (total === 0 ? "The idol's pan hangs right down." : total < IDOL_WEIGHT ? "The idol is still heavier." : total > IDOL_WEIGHT ? "Too much! Your side is heavier now." : "The scales balance!") + "</p>";
  } else if (p.type === "levers") {
    html = "<h2>The lever panel</h2><p>Four levers, and a big switch. Click a lever to move it up or down.</p><div class=\"levers\">";
    state.levers.forEach(function (up, n) { html += '<button data-lever="' + n + '" class="' + (up ? "up" : "down") + '">' + (up ? "UP" : "DOWN") + "</button>"; });
    html += '</div><button class="big" data-try="1">Pull the big switch</button>';
  } else if (p.type === "sequence") {
    html = "<h2>" + p.title + "</h2><p>" + p.text + "</p><p>";
    p.buttons.forEach(function (button, n) { html += '<button class="blob" data-press="' + n + '" ' + swatch(button.colour, button.dark ? "color:#222;text-shadow:none" : "") + ">" + button.label + "</button>"; });
    html += '</p><p class="dots">' + p.target.map(function (one, n) { return n < p.so.length ? "●" : "○"; }).join(" ") + '</p><button data-reset="1">Start again</button>';
  } else if (p.type === "dials") {
    html = "<h2>The colour lock</h2><p>Four dials. Click a dial to turn it to the next colour.</p><p>";
    p.at.forEach(function (at, n) { html += '<button class="blob round" data-dial="' + n + '" ' + swatch(COLOURS[DIALS[at]]) + "></button>"; });
    html += '</p><button class="big" data-try="1">Try it</button>';
  } else if (p.type === "switches") {
    html = "<h2>The switches</h2><p>Five switches. Click one to turn it on or off.</p><div class=\"levers\">";
    p.set.forEach(function (on, n) { html += '<button data-flip="' + n + '" class="' + (on ? "up" : "down") + '">' + (on ? "ON" : "OFF") + "</button>"; });
    html += '</div><button class="big" data-try="1">Try it</button>';
  } else if (p.type === "memory") {
    html = "<h2>The card game</h2><p>Turn over two cards at a time, and find all six pairs.</p><div class=\"cards\">";
    p.deck.forEach(function (card, n) {
      const up = p.found.includes(n) || p.up.includes(n);
      html += '<button data-card="' + n + '" class="' + (up ? "up" : "") + '"' + (up ? ' style="color:' + css(p.cards[card][1]) + '"' : "") + ">" + (up ? p.cards[card][0] : "?") + "</button>";
    });
    html += "</div>";
  } else if (p.type === "riddle") {
    const riddle = p.list[p.n];
    html = "<h2>Question " + (p.n + 1) + " of 3</h2><p class=\"riddle\">" + riddle.ask + "</p><p>";
    riddle.choices.forEach(function (choice, n) { html += '<button data-answer="' + n + '">' + choice + "</button>"; });
    html += "</p>";
  }
  if (p.message) html += '<p class="message">' + p.message + "</p>";
  html += '<p><button data-close="1">Close (Esc)</button></p>';
  el("panel").innerHTML = html;
}

// ===== 6. Using things =====
function use(id) {
  const flags = state.flags;
  const items = state.items;
  if (id.indexOf("clue") === 0) return read(id);
  if (id.indexOf("puzzle") === 0) return usePuzzle(Number(id.slice(6)));
  if (id === "desk" || id === "painting" || id === "poster" || id === "birds" || id === "recipe" || id === "glass" || id === "map" || id === "sheet" || id === "calendar") return read(id);
  if (id === "books") return read("books", "");
  if (id === "candles") return say("A shelf of candles, all burnt down to different heights. Count them!", 4);
  if (id === "globe") {
    things.globeBall.userData.spin = 3;
    return say("The globe spins. Captain Finch has drawn little flags all over it.", 3);
  }
  if (id === "drawer") {
    if (flags.drawer) return say("The drawer is empty now.", 2);
    return openLock("The desk drawer", "It is locked with four number wheels.", DRAWER_CODE, function () {
      done("drawer");
      items.smallKey = true;
      say("Click! The drawer slides open. Inside is a small brass key.", 5);
    });
  }
  if (id === "cabinet") {
    if (flags.cabinet) return say("The cabinet is empty now.", 2);
    if (!items.smallKey) return say("A little cabinet with a tiny keyhole. It is locked.", 3);
    done("cabinet");
    items.clockHand = true;
    soundYes();
    return say("The small key fits! Inside the cabinet is... the hand of a clock.", 5);
  }
  if (id === "clock") {
    if (flags.clock) return say("Tick, tock. The clock is happy now.", 2);
    if (!flags.handIn) {
      if (!items.clockHand) return say("A grandfather clock. It has stopped, and its long hand is missing.", 4);
      flags.handIn = true;
      say("You push the hand back on to the clock. Now you can set the time.", 4);
    }
    drawClockFace();
    return openPanel({ type: "clock" });
  }
  if (id === "flasks") {
    if (flags.parrot) return say("Pip has had his drink.", 2);
    return openPanel({ type: "mix", bowl: [] });
  }
  if (id === "parrot") return say(flags.parrot ? "Pip whirrs and clicks contentedly." : "A clockwork parrot, with an empty cup. He looks thirsty.", 3);
  if (id === "weights") {
    if (flags.weights) return say("You have taken all the weights.", 2);
    flags.weights = true;
    items.w1 = items.w3 = items.w4 = true;
    soundYes();
    save();
    return say("You pick up three brass weights: a 1, a 3 and a 4.", 4);
  }
  if (id === "scales") {
    if (flags.scales) return say("The scales are perfectly balanced.", 2);
    return openPanel({ type: "scales" });
  }
  if (id === "cupboard") {
    if (!flags.scales) return say("A steel cupboard. It has no handle and no keyhole. Something must open it...", 4);
    if (items.handle || flags.handleIn) return say("The cupboard is empty now.", 2);
    items.handle = true;
    soundYes();
    save();
    return say("Inside the cupboard is a red lever handle.", 4);
  }
  if (id === "levers") {
    if (flags.door2) return say("The levers are locked in place. The door is open.", 2);
    if (!flags.handleIn) {
      if (!items.handle) return say("A panel of levers. But one of the four handles is missing!", 4);
      flags.handleIn = true;
      say("You screw the handle into the empty socket.", 3);
    }
    return openPanel({ type: "levers" });
  }
  if (id === "jars") {
    if (flags.door3) return say("The pancakes smell wonderful.", 2);
    return openPanel({ type: "sequence", title: "Cooking", text: "Tip the jars into the pot, one at a time.", buttons: JARS.map(function (jar) { return { label: jar, colour: JAR_COLOURS[jar], dark: true, key: jar }; }), target: RECIPE, so: [], win: function () {
      done("door3");
      say("Sizzle! Perfect pancakes. Somewhere, a lock goes CLUNK, and the door swings open.", 6);
    } });
  }
  if (id === "colourlock") {
    if (flags.door4) return say("The colour lock is open.", 2);
    return openPanel({ type: "dials", at: state.dials, target: GLASS, win: function () {
      done("door4");
      soundDoor();
      say("The four dials glow, and the door swings open!", 5);
    } });
  }
  if (id === "compass") {
    if (flags.door5) return say("The compass needle points at the open door.", 2);
    return openPanel({ type: "sequence", title: "The brass compass", text: "Four buttons round the edge: north, east, south and west.", buttons: [["North", "N"], ["East", "E"], ["South", "S"], ["West", "W"]].map(function (way) { return { label: way[0], colour: 0xd8a83a, dark: true, key: way[1] }; }), target: PATH, so: [], win: function () {
      done("door5");
      say("The compass spins round and round... and the door clicks open.", 5);
    } });
  }
  if (id === "cards") {
    if (flags.door6) return say("A finished game of pairs.", 2);
    return openPanel(memoryGame(CARDS, function () {
      done("door6");
      soundDoor();
      say("All six pairs! The last card has a tiny button under it. Click. The door opens!", 6);
    }));
  }
  if (id === "mirrornote") {
    flags.noteRead = true;
    return read("mirrornote");
  }
  if (id === "mirror") {
    if (!flags.noteRead) return say("A mirror in a gold frame. You look a bit worried.", 3);
    return read("mirror");
  }
  if (id === "wardrobe") {
    if (flags.wardrobe) return say("The wardrobe is full of old sea coats.", 2);
    return openLock("The wardrobe", "It is locked with three number wheels.", MIRROR_CODE, function () {
      done("wardrobe");
      items.silverKey = true;
      say("The wardrobe creaks open. Hanging on a hook is a silver key.", 5);
    });
  }
  if (id === "barrels") {
    if (flags.door8) return say("Three barrels, three riddles, all solved.", 2);
    return openPanel({ type: "riddle", n: 0, list: RIDDLES, win: function () {
      done("door8");
      soundDoor();
      say("Right again! The last barrel rumbles aside, and the cellar door swings open.", 5);
    } });
  }
  if (id === "chimes") {
    return openPanel({ type: "sequence", title: "The chimes", text: "Five chimes. Click one to ring it.", buttons: CHIMES.map(function (colour, n) { return { label: colour, colour: COLOURS[colour], dark: colour === "yellow", key: colour, note: n }; }), target: TUNE, so: [], free: flags.chest, win: function () {
      done("chest");
      items.lens = true;
      say("The last note rings... and the toy chest pops open! Inside is a round glass lens.", 6);
    } });
  }
  if (id === "chest") return say(flags.chest ? "The toy chest is open. It is full of old toys." : "A toy chest. It has no lock at all, but the lid will not move. There is a tiny picture of a music note on it.", 4);
  if (id === "telescope") {
    if (!flags.telescope) {
      if (!items.lens) return say("A brass telescope, pointing out of the window. You look through it... all blurry. The glass at the front is missing.", 5);
      done("telescope");
      soundYes();
    }
    return read("lighthouse");
  }
  if (id === "safe") {
    if (flags.safe) return say("The safe is empty now.", 2);
    if (!state.notes.includes("safe")) state.notes.push("safe");
    return openLock("The safe", "Three wheels. Above them are three tiny pictures: a lighthouse, a calendar, and a candle.", SAFE_CODE, function () {
      done("safe");
      items.frontKey = true;
      say("The heavy door swings open. Inside, on a velvet cushion, is the FRONT DOOR KEY!", 6);
    });
  }
  if (id === "exit") {
    if (!items.frontKey) return say("The front door. It is very, very locked. You need the front door key.", 4);
    done("exit");
    return win();
  }
  if (id.indexOf("door") === 0) {
    if (flags[id]) return say("The door is open.", 2);
    if (id === "door1" || id === "door7") {
      const key = id === "door1" ? "ironKey" : "silverKey";
      if (!items[key]) return say("The door is locked. It has a big keyhole.", 3);
      done(id);
      soundDoor();
      return say("The key turns with a clunk, and the door swings open!", 4);
    }
    return say("The door is shut tight, and it has no keyhole. Something in this room must open it.", 4);
  }
}

// A click on a button inside a panel
function panelClick(data) {
  const p = panel;
  if (!p) return;
  p.message = "";
  if (data.close) return closePanel();
  if (data.read) return read(data.read);
  if (p.type === "lock") {
    if (data.wheel !== undefined) {
      const size = p.wheels[data.wheel].length;
      p.at[data.wheel] = (p.at[data.wheel] + Number(data.by) + size) % size;
      soundClick();
    } else if (data.try) {
      if (p.wheels.map(function (wheel, n) { return wheel[p.at[n]]; }).join("") !== p.code) {
        soundNo();
        p.message = "It rattles, but it will not open.";
      } else {
        soundYes();
        closePanel();
        return p.win();
      }
    }
  } else if (p.type === "clock") {
    if (data.clock === "hour") state.clock.hour = (state.clock.hour - 1 + Number(data.by) + 12) % 12 + 1;
    else if (data.clock === "minute") state.clock.minute = (state.clock.minute + Number(data.by) + 60) % 60;
    else if (data.try) {
      if (state.clock.hour !== TEA_TIME.hour || state.clock.minute !== TEA_TIME.minute) {
        soundNo();
        p.message = "The clock ticks twice, then stops again. That is not the right time.";
      } else {
        done("clock");
        state.items.ironKey = true;
        soundYes();
        closePanel();
        return say("BONG! The clock chimes for tea. A little hatch opens at the bottom, and out drops a big iron key.", 6);
      }
    }
    soundClick();
    drawClockFace();
  } else if (p.type === "mix") {
    if (data.pour) {
      if (p.bowl.length >= 2) p.message = "The bowl is full. Empty it to try again.";
      else p.bowl.push(data.pour);
      soundClick();
    } else if (data.empty) {
      p.bowl = [];
    } else if (data.give) {
      if (p.now !== PARROT_COLOUR) {
        soundNo();
        p.message = "Pip looks at the " + p.now + " paint, and turns his beak away.";
        p.bowl = [];
      } else {
        done("parrot");
        state.items.w5 = true;
        soundYes();
        closePanel();
        return say("Pip drinks the orange paint, flaps his tin wings, and sings! A brass weight marked 5 drops out of his tail.", 7);
      }
    }
  } else if (p.type === "scales") {
    if (data.weight) {
      const kg = Number(data.weight);
      if (state.pan.includes(kg)) state.pan.splice(state.pan.indexOf(kg), 1);
      else state.pan.push(kg);
      soundClick();
      if (state.pan.reduce(function (sum, one) { return sum + one; }, 0) === IDOL_WEIGHT) {
        done("scales");
        soundYes();
        closePanel();
        return say("The scales swing level. Across the room, the steel cupboard springs open!", 6);
      }
    }
  } else if (p.type === "levers") {
    if (data.lever !== undefined) {
      state.levers[data.lever] = !state.levers[data.lever];
      soundClick();
    } else if (data.try) {
      if (state.levers.join() !== LEVERS.join()) {
        soundNo();
        p.message = "The switch clunks, a red light flashes, and nothing happens.";
      } else {
        done("door2");
        soundDoor();
        closePanel();
        return say("The light turns green, machinery hums in the walls, and the door slides open!", 5);
      }
    }
  } else if (p.type === "sequence") {
    if (data.reset) p.so = [];
    else if (data.press !== undefined) {
      const button = p.buttons[data.press];
      if (button.note !== undefined) soundNote(button.note);
      else soundClick();
      if (p.free) return drawPanel();            // (already solved: you can just play)
      p.so.push(button.key);
      if (p.so.length === p.target.length) {
        if (p.so.join() === p.target.join()) {
          soundYes();
          closePanel();
          return p.win();
        }
        soundNo();
        p.so = [];
        p.message = "That was not quite right. Try again from the start.";
      }
    }
  } else if (p.type === "dials") {
    if (data.dial !== undefined) {
      p.at[data.dial] = (p.at[data.dial] + 1) % DIALS.length;
      soundClick();
    } else if (data.try) {
      if (p.at.map(function (at) { return DIALS[at]; }).join() !== p.target.join()) {
        soundNo();
        p.message = "The lock buzzes. Those are not the right colours.";
      } else {
        soundYes();
        closePanel();
        return p.win();
      }
    }
  } else if (p.type === "switches") {
    if (data.flip !== undefined) {
      p.set[data.flip] = !p.set[data.flip];
      soundClick();
    } else if (data.try) {
      if (p.set.join() !== p.target.join()) {
        soundNo();
        p.message = "A red light blinks. That is not right.";
      } else {
        soundYes();
        closePanel();
        return p.win();
      }
    }
  } else if (p.type === "memory") {
    const n = Number(data.card);
    if (data.card === undefined || p.found.includes(n) || p.up.includes(n)) return;
    if (p.up.length === 2) p.up = [];            // turn the last two back over
    p.up.push(n);
    soundClick();
    if (p.up.length === 2 && p.deck[p.up[0]] === p.deck[p.up[1]]) {
      p.found.push(p.up[0], p.up[1]);
      p.up = [];
      soundYes();
      if (p.found.length === p.deck.length) {
        closePanel();
        return p.win();
      }
    }
  } else if (p.type === "riddle") {
    if (data.answer === undefined) return;
    if (Number(data.answer) !== p.list[p.n].answer) {
      soundNo();
      p.message = "Hmm. That is not it. Think again!";
    } else if (p.n < p.list.length - 1) {
      soundYes();
      p.n++;
      p.message = "Right! On to the next one.";
    } else {
      soundYes();
      closePanel();
      return p.win();
    }
  }
  if (panel) drawPanel();
}

// Draw the grandfather clock's face again, with its hands where you have put them
function drawClockFace() {
  const pen = pictures.clockface.getContext("2d");
  pen.clearRect(0, 0, 256, 256);
  drawClock(pen, 128, 128, 112, state.clock.hour, state.flags.handIn ? state.clock.minute : null);
  things.clockFace.material.map.needsUpdate = true;
}

// ===== 7. Hints, and your notebook =====
function currentStep() {
  return STEPS.find(function (step) { return !state.flags[step.id]; }) || null;
}

function hint() {
  const step = currentStep();
  if (!step) return;
  const at = state.hintAt[step.id] || 0;
  const text = step.hints[Math.min(at, step.hints.length - 1)];
  if (at < step.hints.length) {
    state.hintAt[step.id] = at + 1;
    state.hints++;
    save();
  }
  say("Hint: " + text + (at + 1 < step.hints.length ? "  (Press H again for a bigger hint.)" : ""), 9);
}

function win() {
  state.won = true;
  sound(playJingle);
  soundDoor();
  const minutes = Math.floor(state.time / 60);
  el("won-text").textContent = "The front door key turns, the big red door swings open, and morning sunshine pours in. You solved all " + ROOMS.length + " rooms of the Puzzle House in " + minutes + " minute" + (minutes === 1 ? "" : "s") + ", using " + state.hints + " hint" + (state.hints === 1 ? "" : "s") + ". Captain Finch would be very proud. The house is yours, " + state.name + "!";
  el("won").hidden = false;
  mode = "won";
  if (document.exitPointerLock) document.exitPointerLock();
  try { localStorage.setItem("academy-escape", '{"won":1}'); } catch (e) { /* never mind */ } // tells the Game Academy you won
  try { localStorage.removeItem(SAVE); } catch (problem) { /* never mind */ }
}

// ===== 8. Drawing =====
// Sort everything in the house by the room it is in, so that far-away rooms can be hidden
const roomParts = ROOMS.map(function () { return []; });
let shownRoom = -1;
for (const part of scene.children) {
  if (part.isLight || part.isCamera) continue;
  const middle = new THREE.Box3().setFromObject(part).getCenter(new THREE.Vector3());
  roomParts[roomOf(middle.x)].push(part);
}

const strings = {};
function setText(id, text) {
  if (strings[id] === text) return;
  strings[id] = text;
  el(id).innerHTML = text;
}

const ITEM_NAMES = { smallKey: "Small key", clockHand: "Clock hand", ironKey: "Iron key", w1: "Weight 1", w3: "Weight 3", w4: "Weight 4", w5: "Weight 5", handle: "Lever handle", silverKey: "Silver key", lens: "Glass lens", frontKey: "FRONT DOOR KEY" };
// Things you have used up no longer show in your pockets
function carried() {
  const flags = state.flags;
  const used = { smallKey: flags.cabinet, clockHand: flags.handIn, ironKey: flags.door1, handle: flags.handleIn, silverKey: flags.door7, lens: flags.telescope, w1: flags.scales, w3: flags.scales, w4: flags.scales, w5: flags.scales };
  return Object.keys(state.items).filter(function (id) { return !used[id]; });
}

function drawHud() {
  const room = roomOf(me.x);
  const seconds = Math.floor(state.time);
  setText("where", "Room " + (room + 1) + " of " + ROOMS.length + ": " + ROOMS[room].name + " &nbsp; " + Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0"));
  setText("pockets", carried().map(function (id) { return "<span>" + ITEM_NAMES[id] + "</span>"; }).join("") || "<span>Empty pockets</span>");
  let hintText = "";
  if (mode === "play") hintText = aim ? "E: " + nameOf(aim) : locked ? "" : "Click to look around with the mouse (or use the arrow keys)";
  setText("hint", hintText);
  el("hint").hidden = !hintText;
  el("crosshair").classList.toggle("on", !!aim);
  if (!el("toast").hidden && wall > toastUntil) el("toast").hidden = true;
}

function draw(dt) {
  wall += dt;
  const flags = state.flags;
  camera.position.set(me.x, 1.6, me.z);
  camera.rotation.set(me.pitch, me.yaw, 0);
  if (mode === "intro") {
    // A slow look round the study, behind the title
    camera.rotation.set(-0.05, wall * 0.15, 0);
  }
  // The lamp of the room you are in
  const room = roomOf(me.x);
  roomLight.position.set(roomX(room) + ROOM_WIDE / 2, ROOM_HIGH - 0.8, ROOM_DEEP / 2);
  roomLight.color.setHex(ROOMS[room].lamp);
  roomLight.intensity = ROOMS[room].lamp === 0xc8b890 ? 0.55 : 0.9;       // (the cellar and the secret passage are gloomy)
  // Only the rooms near you are drawn. (Drawing all twenty-eight at once would be slow.)
  if (room !== shownRoom) {
    shownRoom = room;
    roomParts.forEach(function (parts, n) {
      for (const part of parts) part.visible = Math.abs(n - room) <= 3;
    });
  }

  // Doors swing open. Lids, hatches and little doors too.
  const swing = function (thing, axis, to) { thing.rotation[axis] += (to - thing.rotation[axis]) * Math.min(1, dt * 3); };
  for (const id in doors) swing(doors[id].hinge, "y", flags[id] ? -1.45 : 0);
  things.cabinetDoor.visible = !flags.cabinet;
  things.clockHatch.visible = !flags.clock;
  things.pendulum.rotation.z = flags.clock ? Math.sin(wall * 3) * 0.3 : 0;
  swing(things.cupboardDoor, "y", flags.scales ? -1.7 : 0);
  things.handle.visible = !!flags.scales && !state.items.handle && !flags.handleIn;
  things.weightModels.forEach(function (model) { model.visible = !flags.weights; });
  things.leverModels.forEach(function (lever, n) {
    lever.visible = n < 3 || !!flags.handleIn;
    swing(lever, "z", state.levers[n] ? -0.7 : 0.7);
  });
  things.panelLight.material.color.setHex(flags.door2 ? 0x4aff6a : 0xff3a2a);
  // The scales tip towards whichever side is heavier
  const total = state.pan.reduce(function (sum, kg) { return sum + kg; }, 0);
  swing(things.beam, "z", clamp((total - IDOL_WEIGHT) * 0.05, -0.3, 0.3));
  things.panWeights.forEach(function (model, n) { model.visible = state.pan.includes(WEIGHTS[n]); });
  things.pipBody.rotation.z = flags.parrot ? Math.sin(wall * 5) * 0.15 : 0;
  things.bowlPaint.material.color.setHex(panel && panel.type === "mix" && panel.now ? (panel.now === "brown" ? 0x7a5a3a : COLOURS[panel.now]) : 0xf4f4f4);
  things.dialModels.forEach(function (dial, n) { dial.material.color.setHex(COLOURS[DIALS[state.dials[n]]]); });
  things.needle.rotation.y = flags.door5 ? -Math.PI / 2 : Math.sin(wall * 0.7) * 0.4;
  swing(things.wardrobeDoor, "y", flags.wardrobe ? -1.6 : 0);
  things.silverKey.visible = false;
  swing(things.chestLid, "x", flags.chest ? -1.2 : 0);
  things.lens.visible = !!flags.telescope;
  swing(things.safeDoor, "y", flags.safe ? -1.8 : 0);
  things.bigKey.visible = !!flags.safe && !flags.exit;
  if (things.globeBall.userData.spin > 0) {
    things.globeBall.userData.spin -= dt;
    things.globeBall.rotation.y += dt * 6 * things.globeBall.userData.spin;
  }
  things.chimeBars.forEach(function (bar, n) { bar.rotation.z = Math.sin(wall * 1.3 + n) * 0.03; });
  drawHud();
}

// ===== 9. Saving =====
function save() {
  try {
    localStorage.setItem(SAVE, JSON.stringify({ state: state, at: { x: me.x, z: me.z, yaw: me.yaw } }));
  } catch (problem) { /* the browser won't let us save: keep playing anyway */ }
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(SAVE));
  } catch (problem) {
    return null;
  }
}

function begin(saved) {
  state = freshState();
  me.x = 4.5;
  me.z = 4.6;
  me.yaw = 0;
  me.pitch = -0.1;
  if (saved) {
    for (const key in saved.state) state[key] = saved.state[key];
    me.x = saved.at.x;
    me.z = saved.at.z;
    me.yaw = saved.at.yaw;
  } else {
    state.name = el("your-name").value.trim().slice(0, 14) || "Explorer";
  }
  drawClockFace();
  for (const id of ["intro", "won", "panel"]) el(id).hidden = true;
  el("hud").hidden = false;
  mode = "play";
  if (!saved) {
    NOTES.letter = NOTES.letter.replace("{name}", state.name);
    read("letter");
  }
}

// ===== 10. Keys, mouse and buttons =====
window.addEventListener("keydown", function (e) {
  if (e.target.tagName === "INPUT") {
    if (e.code === "Enter") el("start").click();
    return;
  }
  keys[e.code] = true;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (mode === "panel") {
    if (e.code === "Escape" || e.code === "KeyE" || e.code === "KeyN") closePanel();
    return;
  }
  if (mode !== "play") return;
  if ((e.code === "KeyE" || e.code === "Space") && aim) use(aim);
  else if (e.code === "KeyH") hint();
  else if (e.code === "KeyN") openPanel({ type: "notebook" });
});

window.addEventListener("keyup", function (e) {
  keys[e.code] = false;
});

window.addEventListener("blur", function () {
  for (const code in keys) keys[code] = false;
});

canvas.addEventListener("click", function () {
  if (mode !== "play") return;
  if (!locked && canvas.requestPointerLock) canvas.requestPointerLock();
  else if (aim) use(aim);
});

document.addEventListener("pointerlockchange", function () {
  locked = document.pointerLockElement === canvas;
});

document.addEventListener("mousemove", function (e) {
  if (!locked || mode !== "play") return;
  me.yaw -= e.movementX * 0.0025;
  me.pitch = clamp(me.pitch - e.movementY * 0.0025, -1.2, 1.2);
});

el("panel").addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (button) panelClick(button.dataset);
});
el("hint-button").addEventListener("click", function () {
  if (mode === "play") hint();
});
el("notes-button").addEventListener("click", function () {
  if (mode === "play") openPanel({ type: "notebook" });
});
el("start").addEventListener("click", function () {
  begin(null);
});
el("continue").addEventListener("click", function () {
  begin(load());
});
el("won-close").addEventListener("click", function () {
  el("won").hidden = true;
  el("intro").hidden = false;
  el("continue").hidden = true;
  mode = "intro";
});

// ===== 11. Go! =====
el("continue").hidden = !load();

let lastTime = 0;
let frameCount = 0;
function everyFrame(ms) {
  requestAnimationFrame(everyFrame);
  const dt = Math.min(0.05, (ms - lastTime) / 1000 || 0.016);
  lastTime = ms;
  frameCount++;
  fit();
  if (mode === "play") {
    state.time += dt;
    moveMe(dt);
    aim = findAim();
  }
  draw(dt);
  renderer.render(scene, camera);
}

// For testing the game with a script: add ?test to the address
if (testing) {
  begin(null);
  closePanel();
  window.PH = {
    me: me, keys: keys, things: things, hots: hots,
    state: function () { return state; },
    mode: function () { return mode; },
    aim: function () { return aim; },
    panel: function () { return panel; },
    frames: function () { return frameCount; },
    begin: begin, save: save, load: load, use: use, panelClick: panelClick, closePanel: closePanel, openPanel: openPanel, hint: hint, canStand: canStand, findAim: findAim, currentStep: currentStep, roomOf: roomOf,
    step: function (n) { for (let i = 0; i < n; i++) { state.time += 0.05; moveMe(0.05); } },
  };
}

requestAnimationFrame(everyFrame);
