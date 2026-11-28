// The Puzzle House: the rule book.
// No drawing in here. This file holds the answers to every puzzle, the words on every note,
// and the hints. (No peeking if you want to solve it yourself!)

// ----- The rooms, side by side -----
// The first eight and the last one are built by hand in scene.js. The nineteen in between come
// from the EXTRA list further down: each of those has a clue on the wall and a puzzle by the door.
const ROOM_WIDE = 9;            // each room is 9 metres wide (west to east)...
const ROOM_DEEP = 7;            // ...7 metres deep (north to south)...
const ROOM_HIGH = 3.2;          // ...and 3.2 metres high
const WALL = 0.3;               // how thick the walls between the rooms are
const FIRST_ROOMS = [
  { id: "study", name: "The Study", floor: 0x4a7a5a, walls: 0xb89a6a, lamp: 0xffe0a8 },
  { id: "lab", name: "The Laboratory", floor: 0xc8d0d8, walls: 0xe4ecf0, lamp: 0xe8f4ff },
  { id: "kitchen", name: "The Kitchen", floor: 0xe8dcc0, walls: 0xf4d8a0, lamp: 0xfff0c8 },
  { id: "greenhouse", name: "The Greenhouse", floor: 0x8a9a7a, walls: 0xcfe8d8, lamp: 0xf0fff0 },
  { id: "maps", name: "The Map Room", floor: 0x6a4a3a, walls: 0x9a8ab0, lamp: 0xffe0b8 },
  { id: "games", name: "The Games Room", floor: 0x3a6a4a, walls: 0xc87a5a, lamp: 0xffe8c0 },
  { id: "bedroom", name: "The Bedroom", floor: 0xb89a8a, walls: 0xa8c0e0, lamp: 0xfff0e0 },
  { id: "cellar", name: "The Cellar", floor: 0x5a5a5e, walls: 0x70707a, lamp: 0xc8b890 },
];
const LAST_ROOM = { id: "hall", name: "The Great Hall", floor: 0x8a6238, walls: 0x9a7a52, lamp: 0xffd0a0 };

// Where a room starts (its west wall), in metres
function roomX(n) {
  return n * (ROOM_WIDE + WALL);
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

// ----- The answers -----
const COLOURS = { red: 0xd8442e, blue: 0x4a8ad8, green: 0x4aa84a, yellow: 0xffd23a, purple: 0x9a5ac8, orange: 0xff8a2a };
// The books on the three shelves of the bookcase, from left to right (R = red, G = green, Y = yellow, B = blue)
const SHELVES = ["RGYGB", "GRYRG", "BGYR"];
const DRAWER_CODE = "4253";               // how many red, blue, green and yellow books there are
const TEA_TIME = { hour: 4, minute: 15 }; // what the painting says
const PARROT_COLOUR = "orange";           // red and yellow mixed
const IDOL_WEIGHT = 9;                    // what the golden idol on the scales weighs
const WEIGHTS = [1, 3, 4, 5];             // the brass weights (the 5 is hidden until the parrot is fed)
const LEVERS = [true, false, true, true]; // up, down, up, up: the way the four birds are looking
const TUNE = ["blue", "red", "red", "green", "yellow", "blue"];
const CHIMES = ["red", "yellow", "green", "blue", "purple"];
const SAFE_CODE = "694";                  // the lighthouse, the calendar, the candles
// The kitchen: what goes in the pot, in the order on the recipe (there is one jar you don't need)
const JARS = ["eggs", "flour", "milk", "sugar", "salt"];
const RECIPE = ["flour", "eggs", "milk", "sugar"];
const JAR_COLOURS = { eggs: 0xf4e4c0, flour: 0xffffff, milk: 0xd8ecff, sugar: 0xffd8e8, salt: 0xc8d0d8 };
// The greenhouse: the four panes of the stained-glass window, from left to right
const GLASS = ["purple", "yellow", "red", "green"];
const DIALS = ["red", "yellow", "green", "blue", "purple"];     // the colours each dial of the lock can show
// The map room: the dotted path on the treasure map
const PATH = ["N", "E", "E", "S", "W", "N"];
// The games room: six pairs of cards to match
const CARDS = [["★", 0xffd23a], ["●", 0xd8442e], ["▲", 0x4aa84a], ["■", 0x4a8ad8], ["♦", 0x9a5ac8], ["♥", 0xff7ab8]];
// The bedroom: the number written backwards on the note
const MIRROR_CODE = "738";
// The cellar: three riddles. "answer" is which of the four choices is right (counting from 0).
const RIDDLES = [
  { ask: "I have hands, but I cannot clap. What am I?", choices: ["A glove", "A clock", "A tree", "A crab"], answer: 1 },
  { ask: "The more of them you take, the more you leave behind. What are they?", choices: ["Sweets", "Photos", "Footsteps", "Holes"], answer: 2 },
  { ask: "I have keys but no locks, and you can make music with me. What am I?", choices: ["A piano", "A door", "A map", "A bird"], answer: 0 },
];

// What mixing two paints makes
function mix(a, b) {
  const pair = [a, b].sort().join("+");
  return { "red+yellow": "orange", "blue+yellow": "green", "blue+red": "purple" }[pair] || "brown";
}

// ----- The words on things -----
const NOTES = {
  letter: "My dear {name},\n\nIf you are reading this, the house is yours. All you have to do is walk out of the front door.\n\nIt is locked, of course. Everything in this house is locked. I did so love a puzzle.\n\nStart with my books.\n\nYour loving great-aunt,\nCaptain Juniper Finch",
  books: "The bookcase. Captain Finch never put her books in any sort of order.",
  lighthouse: "Through the telescope you can see a lighthouse, far out across the bay. There is a big number painted on it.",
  desk: "A note in neat handwriting:\n\n'How many of each?\nRED, then BLUE, then GREEN, then YELLOW.'",
  painting: "A painting of a teapot and a clock. A little brass plate says:\n\n'In this house, tea is ALWAYS served at a quarter past four.'",
  poster: "A poster of a bright bird:\n\n'PIP THE CLOCKWORK PARROT. Pip will only drink one colour: the colour of a carrot. Mix it for him, and he will give you a present.'",
  birds: "A picture of four birds on a wire. Underneath it says:\n\n'Do as the birds do.'",
  sheet: "A sheet of music. The notes are coloured dots, to be played from left to right.",
  calendar: "A calendar. One day has a ring drawn round it in red ink.",
  candles: "A shelf of candles, all burnt down to different heights.",
  safe: "The safe has three wheels. Above them are three tiny pictures:\na lighthouse, a calendar, and a candle.",
  recipe: "A recipe card, stuck to the wall with a blob of jam:\n\n'CAPTAIN FINCH'S PANCAKES. First the flour. Then the eggs. Then the milk. Last of all, the sugar. (Never salt. I learnt that the hard way.)'",
  glass: "A stained-glass window with four panes. The light shines through them in four colours.",
  map: "A treasure map. A dotted line runs from the X in little steps: up is north, right is east.",
  mirrornote: "A note on the pillow. The writing looks very odd indeed. Is it even writing?",
  mirror: "You hold the note up to the mirror. The writing turns the right way round!",
};

// ----- The nineteen rooms in the middle -----
// Each one has a kind of puzzle ("type"), and what that puzzle needs:
//   count:    a picture full of shapes. Count each kind, and that is the number lock's code.
//   sums:     three sums on a blackboard. The three answers are the code.
//   word:     a little poem. The first letter of each line spells the word for the letter lock.
//   colours:  things in a row. Press the colour buttons in the same order.
//   arrows:   arrows in a row. Press the arrow buttons in the same order.
//   dials:    four coloured things. Set the four colour dials to match.
//   switches: five lamps, some lit. Set the five switches the same way.
//   memory:   a game of pairs.   riddles: three questions, each with four answers to choose from.
// "decor" is the furniture that fills the room (the kit is in scene.js).
const EXTRA = [
  { id: "library", name: "The Library", floor: 0x6a3a3a, walls: 0x8a6a4a, lamp: 0xffe0a8, type: "word", word: "READ", poem: ["Rainy days are best,", "Each one is a treat.", "A book, a chair, a rest,", "Dry and cosy feet."], decor: ["shelf", "shelf", "chair", "rug"] },
  { id: "music", name: "The Music Room", floor: 0x8a6a4a, walls: 0xd8b8c8, lamp: 0xfff0e0, type: "colours", order: ["red", "red", "blue", "yellow", "green", "blue"], what: "the keys of a toy piano", decor: ["piano", "chair", "rug"] },
  { id: "pantry", name: "The Pantry", floor: 0xc8b898, walls: 0xe8dcc0, lamp: 0xfff0c8, type: "count", shapes: [["apple", 5], ["fish", 3], ["leaf", 6]], decor: ["barrels", "crates", "shelf"] },
  { id: "gallery", name: "The Art Gallery", floor: 0x9a8a7a, walls: 0xf0ece4, lamp: 0xffffff, type: "dials", order: ["blue", "red", "yellow", "purple"], what: "four paintings", decor: ["statue", "statue", "bench"] },
  { id: "trophy", name: "The Trophy Room", floor: 0x4a3a5a, walls: 0x9a7a9a, lamp: 0xffe8c0, type: "sums", sums: [["6 + 2", 8], ["9 - 5", 4], ["3 + 3 + 3", 9]], decor: ["trophies", "statue", "rug"] },
  { id: "nursery", name: "The Nursery", floor: 0xf0d8a8, walls: 0xa8d8f0, lamp: 0xfff8e8, type: "memory", cards: [["☀", 0xffb02a], ["☂", 0x4a8ad8], ["♫", 0x9a5ac8], ["✿", 0xff7ab8], ["☾", 0x6a6a8a], ["❄", 0x4ac8d8]], decor: ["bed", "blocks", "rug"] },
  { id: "aquarium", name: "The Aquarium", floor: 0x3a5a6a, walls: 0x5a9ab8, lamp: 0xc8f0ff, type: "count", shapes: [["fish", 7], ["star", 2], ["drop", 4]], decor: ["tank", "tank", "plants"] },
  { id: "boiler", name: "The Boiler Room", floor: 0x4a4a4a, walls: 0x7a5a4a, lamp: 0xffb878, type: "switches", lamps: [true, true, false, true, false], decor: ["barrels", "pipes", "crates"] },
  { id: "portraits", name: "The Portrait Hall", floor: 0x5a2a2a, walls: 0xb89a6a, lamp: 0xffe0b0, type: "riddles", riddles: [
    { ask: "What has to be broken before you can use it?", choices: ["A window", "An egg", "A promise", "A pencil"], answer: 1 },
    { ask: "What gets wetter the more it dries?", choices: ["A towel", "A river", "A cloud", "A fish"], answer: 0 },
    { ask: "What has a neck but no head?", choices: ["A giraffe", "A shirt", "A bottle", "A snake"], answer: 2 }], decor: ["statue", "bench", "rug"] },
  { id: "conservatory", name: "The Conservatory", floor: 0x8aa88a, walls: 0xd8f0e0, lamp: 0xf4fff0, type: "arrows", order: ["up", "right", "right", "down", "left", "up"], what: "a weather vane spinning in the wind", decor: ["plants", "plants", "bench"] },
  { id: "clocks", name: "The Clock Room", floor: 0x5a4a3a, walls: 0xa89a7a, lamp: 0xffe8b0, type: "riddles", riddles: [
    { ask: "What comes next?   2, 4, 6, 8, ...", choices: ["9", "10", "12", "16"], answer: 1 },
    { ask: "What comes next?   5, 10, 15, 20, ...", choices: ["25", "30", "22", "40"], answer: 0 },
    { ask: "What comes next?   1, 2, 4, 8, ...", choices: ["10", "12", "16", "9"], answer: 2 }], decor: ["clocks", "table", "chair"] },
  { id: "workshop", name: "The Toy Workshop", floor: 0xb88a5a, walls: 0xe8c890, lamp: 0xfff0d0, type: "colours", order: ["green", "yellow", "red", "purple", "red", "blue"], what: "the carriages of a toy train", decor: ["table", "blocks", "crates"] },
  { id: "armoury", name: "The Armoury", floor: 0x4a4a52, walls: 0x8a8a92, lamp: 0xe8ecf4, type: "switches", lamps: [false, true, true, false, true], decor: ["statue", "trophies", "crates"] },
  { id: "ballroom", name: "The Ballroom", floor: 0xc8a868, walls: 0xf0d8e0, lamp: 0xfff4e8, type: "arrows", order: ["left", "left", "right", "up", "down", "right"], what: "dance steps painted on the floor", decor: ["piano", "bench", "plants"] },
  { id: "stars", name: "The Star Chamber", floor: 0x1a1a3a, walls: 0x3a3a6a, lamp: 0xc8d0ff, type: "count", shapes: [["star", 8], ["moon", 2], ["sun", 3]], decor: ["statue", "table", "rug"] },
  { id: "charts", name: "The Chart Room", floor: 0x4a5a6a, walls: 0x9ab0c0, lamp: 0xf0f8ff, type: "word", word: "SAIL", poem: ["Sea birds call at dawn,", "Anchors lift away,", "Islands, far and green,", "Lie across the bay."], decor: ["table", "shelf", "barrels"] },
  { id: "birds", name: "The Bird Room", floor: 0x7a9a6a, walls: 0xf0e8b8, lamp: 0xfffbe0, type: "riddles", riddles: [
    { ask: "Which one is NOT a dinosaur?", choices: ["Triceratops", "Stegosaurus", "Mammoth", "Velociraptor"], answer: 2 },
    { ask: "Which one can NOT fly?", choices: ["An eagle", "A bat", "A bee", "A penguin"], answer: 3 },
    { ask: "Which one is NOT a planet?", choices: ["The Moon", "Mars", "Venus", "Saturn"], answer: 0 }], decor: ["plants", "statue", "bench"] },
  { id: "vault", name: "The Jewel Vault", floor: 0x2a2a3a, walls: 0x5a4a6a, lamp: 0xe0d0ff, type: "dials", order: ["green", "purple", "blue", "yellow"], what: "four jewels on a cushion", decor: ["trophies", "crates", "statue"] },
  { id: "passage", name: "The Secret Passage", floor: 0x4a4a4a, walls: 0x5a5a62, lamp: 0xc8b890, type: "riddles", riddles: [
    { ask: "What goes up, but never comes down?", choices: ["A kite", "Your age", "A lift", "The sun"], answer: 1 },
    { ask: "What has teeth, but cannot bite?", choices: ["A shark", "A baby", "A comb", "A crocodile"], answer: 2 },
    { ask: "What is full of holes, but still holds water?", choices: ["A sponge", "A bucket", "A boat", "A sock"], answer: 0 }], decor: ["barrels", "crates", "pipes"] },
];
const ROOMS = FIRST_ROOMS.concat(EXTRA, [LAST_ROOM]);

// What each kind of puzzle's hints say. (The last hint always gives the answer.)
function extraHints(room) {
  if (room.type === "count") return ["Look at the picture on the wall. The lock by the door shows three little shapes.", "Count how many there are of each shape in the picture, in the order the lock shows.", "The lock opens with " + room.shapes.map(function (s) { return s[1]; }).join(" ") + "."];
  if (room.type === "sums") return ["Look at the blackboard on the wall.", "Work out each sum. The three answers, from top to bottom, open the lock.", "The lock opens with " + room.sums.map(function (s) { return s[1]; }).join(" ") + "."];
  if (room.type === "word") return ["Read the poem on the wall. The lock by the door has letters, not numbers.", "Look at the FIRST letter of each line of the poem.", "The lock opens with the word " + room.word + "."];
  if (room.type === "colours") return ["Look at the picture on the wall: " + room.what + ".", "Press the colour buttons by the door in the same order, from left to right.", "Press: " + room.order.join(", ") + "."];
  if (room.type === "arrows") return ["Look at the picture on the wall: " + room.what + ".", "Press the arrow buttons by the door in the same order, from left to right.", "Press: " + room.order.join(", ") + "."];
  if (room.type === "dials") return ["Look at the picture on the wall: " + room.what + ".", "Set the four colour dials by the door to match, from left to right.", "The colours are: " + room.order.join(", ") + "."];
  if (room.type === "switches") return ["Look at the picture of five lamps on the wall. Some are lit and some are dark.", "Set the five switches by the door the same way: ON for a lit lamp, OFF for a dark one.", "The switches are: " + room.lamps.map(function (on) { return on ? "on" : "off"; }).join(", ") + "."];
  if (room.type === "memory") return ["There is a card game on the table by the door.", "Turn over two cards at a time. Remember where each picture is, and find all six pairs."];
  return ["The brass plate by the door asks three questions. Take your time.", "The answers are: " + room.riddles.map(function (r) { return r.choices[r.answer]; }).join("; ") + "."];
}

// ----- Hints -----
// One list of hints for each step of the escape. Press H to get the next one.
const FIRST_STEPS = [
  { id: "drawer", hints: ["Read the note on the desk.", "Count the books of each colour in the bookcase: red, then blue, then green, then yellow.", "The desk drawer opens with 4 2 5 3."] },
  { id: "cabinet", hints: ["You found a small key in the drawer. What else is locked in this room?", "Try the little cabinet on the wall by the bookcase."] },
  { id: "clock", hints: ["The clock was missing a hand. You have one now.", "Look at the painting of the teapot. When is tea?", "Set the clock to a quarter past four: hour 4, minutes 15."] },
  { id: "door1", hints: ["The clock gave you a big iron key.", "Use the iron key on the door in the east wall."] },
  { id: "parrot", hints: ["Read the poster about Pip the parrot.", "What colour is a carrot? Which two paints make that colour?", "Mix red and yellow to make orange, then give it to Pip."] },
  { id: "scales", hints: ["Pip gave you a brass weight. Pick up the other weights from the bench too.", "The golden idol has a number on it. Make the other side weigh the same.", "Put the 5 and the 4 on the scales (5 + 4 = 9)."] },
  { id: "door2", hints: ["The cupboard popped open. There is a lever handle inside.", "Look at the picture of the four birds. Which way is each one looking?", "Set the levers: up, down, up, up. Then pull the big switch."] },
  { id: "door3", hints: ["Read the recipe card on the kitchen wall.", "Put the right things in the pot, in the right order. One jar is not in the recipe.", "Flour, then eggs, then milk, then sugar."] },
  { id: "door4", hints: ["Look at the stained-glass window.", "Set the four dials of the lock by the door to the colours of the four panes, left to right.", "Purple, yellow, red, green."] },
  { id: "door5", hints: ["Look at the treasure map on the wall. Follow the dotted line from the X.", "Press the compass in the same order as the steps on the map.", "North, east, east, south, west, north."] },
  { id: "door6", hints: ["Somebody left a card game on the table.", "Turn over two cards at a time. Remember where each picture is, and find all six pairs."] },
  { id: "wardrobe", hints: ["Read the note on the pillow.", "The writing is back to front. What turns writing round the other way?", "Look in the mirror on the wall. The wardrobe opens with 7 3 8."] },
  { id: "door7", hints: ["The wardrobe had a silver key in it.", "Use the silver key on the door in the east wall."] },
  { id: "door8", hints: ["Each barrel has a riddle on it. Take your time.", "A clock has hands. Footsteps are left behind. A piano has keys."] },
];
const LAST_STEPS = [
  { id: "chest", hints: ["Look at the sheet of music on the stand.", "Play the chimes in the order of the coloured dots.", "Play: blue, red, red, green, yellow, blue."] },
  { id: "telescope", hints: ["The toy chest had a glass lens in it.", "Put the lens in the telescope by the window, and look through it."] },
  { id: "safe", hints: ["The safe shows a lighthouse, a calendar and a candle. Find a number for each.", "The lighthouse has a number painted on it. One day is ringed on the calendar. Count the candles.", "The safe opens with 6 9 4."] },
  { id: "exit", hints: ["You have the front door key!", "The front door is in the east wall of the Great Hall."] },
];
// Every step of the escape, in order: the first eight rooms, the nineteen in the middle, and the Great Hall
const STEPS = FIRST_STEPS.concat(EXTRA.map(function (room, n) {
  return { id: "door" + (FIRST_ROOMS.length + n + 1), hints: extraHints(room) };
}), LAST_STEPS);
