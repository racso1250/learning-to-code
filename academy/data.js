// The Game Academy: every game, every floor and everything in the wardrobe.
//
// TO ADD A NEW GAME:
//   1. Add a line to GAMES:   id: ["Title", "folder/index.html", "picture.jpg", "One short sentence."]
//   2. Put its id in a section in FLOORS (up to 4 games in each section), or make a new section.
//   3. Add its goals to deeds.js, so the academy knows when to pay you.

const GAMES = {
  guess: ["Guess the Number", "guess.html", "guess.jpg", "Find the secret number from 1 to 100. Every win pays!"],
  rps: ["Rock, Paper, Scissors", "rps.html", "rps.jpg", "Beat the computer. Every win pays a little!"],
  carpet: ["Carpet People", "carpet.html", "carpet.jpg", "Collect crumbs and dodge dust bunnies in ten levels."],
  jelly: ["Jelly Town", "jelly/index.html", "jelly.jpg", "Be a wobbly jelly person and fix the rocket to the Moon."],
  escape: ["The Puzzle House", "escape/index.html", "escape.jpg", "28 locked rooms. Crack the codes and get out!"],
  diamonds: ["Diamond Isles", "diamonds/index.html", "diamonds.jpg", "Climb cliffs and portal between four islands."],
  doodleduel: ["Doodle Duel", "doodleduel/index.html", "doodleduel.jpg", "Draw your own weapon and it comes to life."],
  orerush: ["Ore Rush", "orerush/index.html", "orerush.jpg", "Dig for gems, sell them and build a home."],
  taekwondo: ["Taekwondo Journey", "taekwondo/index.html", "taekwondo.jpg", "Start as a white belt and earn every belt."],
  rara: ["Ra Ra Escape", "rara/index.html", "rara.jpg", "A giant stick bug is after you. Run!"],
  dragon: ["Legacy of the Dragon Tamers", "dragon/index.html", "dragon.jpg", "Tame a baby dragon and set off on the long road."],
  dragon2: ["Dragon Tamers 2", "dragon2/index.html", "dragon2.jpg", "The Frozen Crown: a winter that won't end."],
  dragon3: ["Dragon Tamers 3", "dragon3/index.html", "dragon3.jpg", "The Sands of Time: the rivers have run dry."],
  dragon4: ["Dragon Tamers 4", "dragon4/index.html", "dragon4.jpg", "The Last Flame: the longest of them all."],
  emberwing: ["Emberwing", "emberwing/index.html", "emberwing.jpg", "A knight, a mountain and a very big dragon."],
  bellguard: ["Bellguard", "bellguard/index.html", "bellguard.jpg", "Chase the magpie who stole the bell's clapper."],
  spark: ["Spark Knights", "spark/index.html", "spark.jpg", "Be a little spark and visit 24 worlds."],
  lotr: ["The Hobbit and The Lord of the Rings", "lotr/index.html", "lotr.jpg", "Both books in one adventure, in 25 chapters."],
  rings: ["Rings of Power", "rings/index.html", "rings.jpg", "Win back five rings from the giants."],
  deepgate: ["Deepgate", "deepgate/index.html", "deepgate.jpg", "The gate under the mountain has opened."],
  deepgate2: ["Deepgate 2: The Stolen Moon", "deepgate2/index.html", "deepgate2.jpg", "Somebody has pulled down the moon!"],
  coldforge: ["Coldforge: The Last Ember", "coldforge/index.html", "coldforge.jpg", "Light the fire that keeps the dwarves warm."],
  coldforge2: ["Coldforge 2: The Hollow Crown", "coldforge2/index.html", "coldforge2.jpg", "Start with nothing in the snow. Who is knocking?"],
  nutbolt: ["Nutbolt", "nutbolt/index.html", "nutbolt.jpg", "Build bolt cannons and bouncy mushrooms."],
  temple: ["Temple Guardian", "temple/index.html", "temple.jpg", "Save four temples, then build a kingdom."],
  mountain: ["Pinecrest", "mountain/index.html", "pinecrest.jpg", "Mine mountains. Go from a campfire to a castle!"],
  undying: ["The Undying Lands", "undying/index.html", "undying.jpg", "Quests, friends and a whole island to explore."],
  fossilbay: ["Fossil Bay", "fossilbay/index.html", "fossilbay.jpg", "Build your own dinosaur park."],
  fossilbay2: ["Fossil Bay 2", "fossilbay2/index.html", "fossilbay2.jpg", "A whole island to build on, with a monorail."],
  fossilbay3: ["Fossil Bay 3", "fossilbay3/index.html", "fossilbay3.jpg", "Build the park on foot, with a helicopter."],
  fossilescape: ["Fossil Bay: Lights Out", "fossilescape/index.html", "fossilescape.jpg", "Every dinosaur is out. Creep to the helipad."],
  campers: ["Camp Fossil Bay", "campers/index.html", "campers.jpg", "The ferry left without you. Find your five friends."],
  wildagain: ["Fossil Bay: Wild Again", "wildagain/index.html", "wildagain.jpg", "The island has gone wild. Scan every creature."],
  treetop: ["Treetop Island", "treetop/index.html", "treetop.jpg", "Design a treehouse on an island of dinosaurs."],
  treetop2: ["Treetop Island 2", "treetop2/index.html", "treetop2.jpg", "Snow, sand and lava lie past your forest."],
  treetop3: ["Treetop Island 3", "treetop3/index.html", "treetop3.jpg", "Call Builder Bea and make a Grand Treehouse."],
  brickpark: ["Brick Dino Park", "brickpark/index.html", "brickpark.jpg", "A dinosaur park, built brick by brick."],
  digcrew: ["Dino Dig Crew", "digcrew/index.html", "digcrew.jpg", "Dig up dinosaurs, then bring them back to life."],
  dino100: ["Dino Island 100", "dino100/index.html", "dino100.jpg", "Over 100 dinosaurs to discover."],
  ripple: ["Ripple Island", "ripple/index.html", "ripple.jpg", "The same stormy day keeps starting again."],
  series: ["Ripple Island: The Series", "series/index.html", "series.jpg", "A dinosaur show you play, in twelve episodes."],
  wildlings: ["Wildlings", "wildlings/index.html", "wildlings.jpg", "Catch and evolve 151 creatures."],
  beasts: ["Beastlings", "beasts/index.html", "beasts.jpg", "Win five gym badges in the land of Kova."],
  neon: ["Wildlings: Neon City", "neon/index.html", "neon.jpg", "Climb the Night League from Z to A."],
  champion: ["Champion of the Wildlings", "champion/index.html", "champion.jpg", "Climb 100 ranks to become Champion."],
  horizon: ["Wildlings: Wild Horizon", "horizon/index.html", "horizon.jpg", "An open island with giant Elders to wake."],
  ride: ["Wildlings: Thunder Ride", "ride/index.html", "ride.jpg", "Ride Voltrev, the motorbike Wildling."],
  wind: ["Wildlings: Wind Isles", "wind/index.html", "wind.jpg", "Sail between eight windy islands."],
  clovercove: ["Clover Cove", "clovercove/index.html", "clovercove.jpg", "A tiny cosy village by the sea."],
  honeybrook: ["Honeybrook Farm", "honeybrook/index.html", "honeybrook.jpg", "Look after Great-Aunt Hattie's old farm."],
  cubewild: ["Cubewild", "cubewild/index.html", "cubewild.jpg", "A world of cubes. Build anything you like."],
  nova: ["Nova Squadron", "nova/index.html", "nova.jpg", "Climb into your starfighter!"],
  groundforce: ["Nova Squadron: Ground Force", "groundforce/index.html", "groundforce.jpg", "Land on the mossy moon and fight on foot."],
  deepwild: ["Deepwild", "deepwild/index.html", "deepwild.jpg", "Dive into a huge hidden sea."],
  trenchlight: ["Trenchlight", "trenchlight/index.html", "trenchlight.jpg", "Pilot a little yellow submarine under the ice."],
  farshore: ["Farshore", "farshore/index.html", "farshore.jpg", "Islands, warm seas and three leviathans."],
  forest: ["Nightwood", "forest/index.html", "forest.jpg", "Scary! Find six rune keys and get out of the wood."],
  space: ["Space Explorers", "space/index.html", "space.jpg", "Scary! Keep your torch on the dark."],
};

// Each section is one big room. cost 0 means it is already built.
// "shop" is the wardrobe. Floors can have up to 6 sections.
const FLOORS = [
  { id: "hall", name: "Great Hall", tag: "Where everyone starts", c: "#8e2f35", c2: "#d9a441", glass: ["#d9a441", "#8e2f35", "#2f5d8e", "#f0e2b8"], centre: "globe",
    sections: [
      { id: "first", name: "First Steps Room", cost: 0, games: ["guess", "rps", "carpet", "jelly"] },
      { id: "shop", name: "The Wardrobe", cost: 0, shop: 1, games: [] },
      { id: "puzzle", name: "Puzzle Parlour", cost: 100, games: ["escape", "diamonds", "doodleduel", "orerush"] },
      { id: "sport", name: "Sports Hall", cost: 150, games: ["taekwondo", "rara"] }],
    keeper: { n: "Professor Quill", look: { skin: 3, hair: 6, hs: 3, size: 2, beard: 2 }, cloth: "#5b2230", lines: ["Welcome to the Academy! Every painting here is a game. Walk up to one and jump in.", "Finish goals inside a game and you earn academy money. Come back here to collect it.", "See the boarded-up arches? Pay for the building work and a whole new section opens."] } },
  { id: "dragons", name: "Dragon Floor", tag: "Dragons, knights and rings", c: "#6e1f1a", c2: "#e0822e", glass: ["#e0822e", "#a5281c", "#f4c95a", "#4a1512"], centre: "dragon",
    sections: [
      { id: "riders", name: "Dragon Riders", cost: 0, games: ["dragon", "dragon2"] },
      { id: "peak", name: "Dragon Peak", cost: 150, games: ["dragon3", "dragon4"] },
      { id: "keep", name: "Castle Keep", cost: 250, games: ["emberwing", "bellguard", "spark"] },
      { id: "rings", name: "Ring Library", cost: 250, games: ["lotr", "rings"] }],
    keeper: { n: "Captain Rook", look: { skin: 1, hair: 3, hs: 4, size: 2, beard: 0 }, knight: 1, cloth: "#7a2620", lines: ["That's Ember. She only looks fierce. She mostly sleeps.", "New here? Start with Legacy of the Dragon Tamers, in the Dragon Riders room."] } },
  { id: "forge", name: "Forge Floor", tag: "Dwarves, machines and mountains", c: "#3b4a57", c2: "#e8862b", glass: ["#e8862b", "#3b4a57", "#8fb4c9", "#f2d08a"], centre: "forge",
    sections: [
      { id: "deep", name: "Deep Doors", cost: 0, games: ["deepgate", "deepgate2"] },
      { id: "cold", name: "Coldforge Cavern", cost: 250, games: ["coldforge", "coldforge2"] },
      { id: "invent", name: "Inventor's Workshop", cost: 150, games: ["nutbolt"] },
      { id: "lands", name: "The Great Lands", cost: 200, games: ["temple", "mountain", "undying"] }],
    keeper: { n: "Bera", look: { skin: 2, hair: 3, hs: 2, size: 0, beard: 0 }, arm: 1, cloth: "#8a4a22", lines: ["Mind the anvil, it's hot!", "I'm building all of this by hand, you know. Bring me money and I'll open another room."] } },
  { id: "dinos", name: "Dinosaur Floor", tag: "Parks, islands and big teeth", c: "#2f5a3a", c2: "#c9a14a", glass: ["#5c9a4a", "#c9a14a", "#234a30", "#e6dfae"], centre: "bones",
    sections: [
      { id: "bay", name: "Fossil Bay", cost: 0, games: ["fossilbay", "fossilbay2", "fossilbay3"] },
      { id: "night", name: "The Night Park", cost: 200, games: ["fossilescape", "campers", "wildagain"] },
      { id: "tree", name: "Treetop House", cost: 250, games: ["treetop", "treetop2", "treetop3"] },
      { id: "boss", name: "Park Bosses", cost: 300, games: ["brickpark", "digcrew", "dino100"] },
      { id: "ripple", name: "Ripple Island", cost: 350, games: ["ripple", "series"] }],
    keeper: { n: "Dr Fern", look: { skin: 4, hair: 0, hs: 5, size: 2, beard: 0 }, vest: "#7a6a42", cloth: "#b9a878", lines: ["I dug that skeleton up myself. It took nine years and a lot of sandwiches.", "If you like building, try Fossil Bay. If you like running away, build the Night Park!"] } },
  { id: "creatures", name: "Creature Floor", tag: "Catch them, train them, ride them", c: "#4b3a7c", c2: "#4fc3c0", glass: ["#4fc3c0", "#7a5bc0", "#f08fb0", "#2b2358"], centre: "crystal",
    sections: [
      { id: "wild", name: "Wildling Den", cost: 0, games: ["wildlings", "beasts"] },
      { id: "city", name: "City Lights", cost: 200, games: ["neon", "champion"] },
      { id: "open", name: "Wild Places", cost: 300, games: ["horizon", "ride", "wind"] }],
    keeper: { n: "Kit", look: { skin: 0, hair: 4, hs: 1, size: 0, beard: 0 }, cloth: "#2f8f8c", vest: "#3a2f66", lines: ["The crystal hums when a rare one is near. It's humming right now!", "There are five islands of Wildlings. I've caught 212. How about you?"] } },
  { id: "garden", name: "Garden Floor", tag: "Cosy games and building", c: "#56743c", c2: "#e39ab0", glass: ["#8fbf5a", "#e39ab0", "#f4e3a0", "#6fa8c9"], centre: "tree",
    sections: [
      { id: "village", name: "Village Green", cost: 0, games: ["clovercove", "honeybrook"] },
      { id: "cubes", name: "Block Yard", cost: 150, games: ["cubewild"] }],
    keeper: { n: "Old Moss", look: { skin: 1, hair: 7, hs: 0, size: 2, beard: 3 }, cloth: "#4d6636", vest: "#6a4a2c", lines: ["Nobody can lose up here. It's the quiet floor.", "I planted this tree when the Academy was just a shed."] } },
  { id: "stars", name: "Sea and Star Floor", tag: "Up to space, down to the deep", c: "#1f3a63", c2: "#6fc3e8", glass: ["#6fc3e8", "#1f3a63", "#f2d26a", "#8a6fd0"], centre: "planet",
    sections: [
      { id: "deck", name: "Star Deck", cost: 0, games: ["nova", "groundforce"] },
      { id: "dock", name: "The Deep Dock", cost: 300, games: ["deepwild", "trenchlight", "farshore"] }],
    keeper: { n: "Pilot Juno", look: { skin: 5, hair: 0, hs: 1, size: 2, beard: 0 }, cloth: "#c9652a", lines: ["Up is space and down is sea. Both are mostly dark and full of surprises.", "Nova Squadron needs pilots. Jump into the painting on the left!"] } },
  { id: "attic", name: "The Spooky Attic", tag: "Only for brave people", c: "#33264a", c2: "#7fd06a", glass: ["#7fd06a", "#4b2f73", "#c9c0e0", "#1c1430"], centre: "cauldron", dark: 1,
    sections: [{ id: "fright", name: "The Fright Room", cost: 300, games: ["forest", "space"] }],
    keeper: { n: "Mr Grimble", look: { skin: 0, hair: 0, hs: 0, size: 2, beard: 6 }, cloth: "#2b2238", robe: 1, lines: ["Oh good. A visitor. They don't usually come back.", "Only two games up here, and both of them are scary. You don't have to play them."] } },
];

// ---------- The wardrobe ----------
// Free things you can choose when you design your character
const TOPS = ["#b23a3a", "#d9822b", "#e0b93c", "#4f8a45", "#2f8f8c", "#2f63a8", "#6b4aa0", "#d2708f", "#f0e9dc", "#3a3d42"];
const LEGS = ["#3a4660", "#57503e", "#2c2b30", "#7a5a3c", "#4b6242", "#7a3038"];
const HAIRMORE = { pink: "#e0559a", blue: "#2f7fd8", green: "#3fa85a", purple: "#8a4fd0", red: "#d0261f" };

// slot: what it replaces. own: the name saved when you buy it
const SHOP = [
  { tab: "Clothes", slot: "outfit", items: [
    ["shirt", "Shirt", 0], ["vest", "Explorer waistcoat", 60], ["coat", "Long coat", 80], ["robe", "Academy robe", 100], ["ranger", "Ranger leather", 160], ["dwarf", "Dwarf warrior", 260], ["knight", "Knight armour", 400], ["royal", "Royal plate", 500]] },
  { tab: "Hats", slot: "hat", items: [
    ["none", "No hat", 0], ["party", "Party hat", 30], ["explorer", "Explorer hat", 50], ["phones", "Headphones", 60], ["flowers", "Flower crown", 70], ["wizard", "Wizard hat", 120], ["rune", "Rune helmet", 200], ["ram", "Ram horn helmet", 250], ["visor", "Knight helmet", 300], ["crown", "Golden crown", 600]] },
  { tab: "Capes", slot: "cape", items: [
    ["none", "No cape", 0], ["red", "Red cape", 90, "#8a2420"], ["blue", "Blue cape", 90, "#234a86"], ["green", "Green cape", 90, "#2c6236"], ["purple", "Purple cape", 90, "#5a2f86"], ["black", "Midnight cape", 120, "#1b1a22"], ["white", "Snow cape", 120, "#d9dde0"], ["gold", "Golden cape", 250, "#c08a24"]] },
  { tab: "In your hand", slot: "hold", items: [
    ["none", "Nothing", 0], ["balloon", "Balloon", 40], ["lantern", "Lantern", 80], ["staff", "Crystal staff", 150], ["sword", "Sword", 180], ["axe", "Battle axe", 180], ["hammer", "War hammer", 220], ["bow", "Crossbow", 220]] },
  { tab: "Hair and ears", slot: "dye", items: [
    ["none", "Natural hair", 0], ["pink", "Pink hair", 40, HAIRMORE.pink], ["blue", "Blue hair", 40, HAIRMORE.blue], ["green", "Green hair", 40, HAIRMORE.green], ["purple", "Purple hair", 40, HAIRMORE.purple], ["red", "Bright red hair", 40, HAIRMORE.red], ["elf", "Pointy ears", 100]] },
  { tab: "Pets", slot: "pet", items: [
    ["none", "No pet", 0], ["pup", "Brown puppy", 250], ["wolf", "White wolf cub", 350], ["frost", "Ice dragon baby", 800], ["moss", "Forest dragon baby", 800], ["spark", "Lightning dragon baby", 800], ["dusk", "Sleepy dragon baby", 800]] },
  { tab: "Magic", slot: "trail", items: [
    ["none", "No magic", 0], ["gold", "Gold sparkles", 150, "#ffd25a"], ["ice", "Snow sparkles", 150, "#a9e2ff"], ["rainbow", "Rainbow sparkles", 300]] },
];

const RANKS = [[0, "New Pupil"], [1, "Explorer"], [3, "Adventurer"], [7, "Hero"], [14, "Champion"], [28, "Master"], [45, "Grand Master"], [58, "Academy Legend"]];
