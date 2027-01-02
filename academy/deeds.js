// Game Academy: the deeds.
// Each game keeps its own save. When you come back to the academy, this list is used to read that
// save and see which goals you have reached. Every goal is: [what to do, academy money, how to check].
// The check is given the game's save (s). A goal can have a fourth part: the name of another save to
// read instead. Seven games rub out or reset their save when you win, so their last goal needs that.

const DEEDS = (function () {
  // ----- Little helpers. They never mind if a part of the save is missing -----
  const num = (v) => (typeof v === "number" && v === v ? v : 0);
  const keys = (o) => (o && typeof o === "object" ? Object.keys(o) : []);
  const size = (o) => keys(o).length;
  const yes = (o, k) => !!(o && o[k]);                                       // is this thing in there, and switched on?
  const on = (o) => keys(o).filter((k) => o[k]).length;                      // how many are switched on?
  const starts = (o, word) => keys(o).filter((k) => o[k] && k.indexOf(word) === 0).length;
  const step = (n) => (s) => num(s.quest) >= n;                              // the dragon stories
  const level = (n) => (s) => num(s.level) >= n;
  const dinos = (s) => size(s.dinos);
  const caughtOne = (s) => size(s.team) >= 2 || num(s.stored) > 0;           // you start with just one Wildling
  const winner = (x) => !!x.won;
  // Honeybrook: a lantern is lit when it has had all four of its gifts
  const lanterns = (s) => (num(s.hush) > 1 ? 25 : keys(s.lamps).filter((k) => size(s.lamps[k]) >= 4 && on(s.lamps[k]) >= 4).length);
  // Dino Dig Crew: how many kinds of dinosaur have you dug up?
  const dugUp = (s) => keys(s.book).filter((k) => s.book[k] && s.book[k].found > 0).length;
  const temples = (s) => keys(s.temples).filter((k) => s.temples[k] && s.temples[k].saved).length;
  // The Puzzle House keeps everything inside "state"
  const doors = (s) => keys(s.state && s.state.flags).filter((k) => /^door\d+$/.test(k) && s.state.flags[k]).length;
  // Cubewild: in Creative mode everything is free, so a pick only counts in Explorer mode
  const pick = (n) => (s) => !!s.state && !s.state.builder && num(s.state.pick) >= n;
  const blocks = (s) => keys(s.edits).reduce((sum, k) => sum + size(s.edits[k]), 0);
  const friends = (s) => ["bilbo", "elrond", "galadriel", "legolas", "gimli"].filter((id) => s[id] === "done").length;

  return {
    // ===== Dragons and knights =====
    dragon: { save: "dragonTamersSave", goals: [
      ["Hatch your own baby dragon", 50, (s) => num(s.stage) >= 1],
      ["Light the Dragon Beacons and grow up", 150, (s) => !!s.grown],
      ["Beat the Shadow Wyrm", 200, (s) => !!s.bossDead],
      ["Finish the story", 350, (s) => !!s.ended],
    ] },
    dragon2: { save: "dragonTamers2Save", goals: [
      ["Find 4 Sun Seeds for your dragon", 50, step(2)],
      ["Beat the Bog King", 100, (s) => yes(s.bossesDead, "bogKing")],
      ["Beat the Frost Giant", 160, (s) => yes(s.bossesDead, "frostGiant")],
      ["Beat the Ice Wyrm and end the winter", 400, (s) => !!s.ended],
    ] },
    dragon3: { save: "dragonTamers3Save", goals: [
      ["Find 4 Dew Drops for your dragon", 50, step(2)],
      ["Beat the Sand Giant", 100, (s) => yes(s.bossesDead, "sandGiant")],
      ["Beat the Broodmother", 150, (s) => yes(s.bossesDead, "broodmother")],
      ["Beat the Lava Brute", 190, (s) => yes(s.bossesDead, "lavaBrute")],
      ["Beat the Sand Wyrm and bring back water", 420, (s) => !!s.ended],
    ] },
    dragon4: { save: "dragonTamers4Save", goals: [
      ["Find 4 Hope Sparks for your dragon", 50, step(2)],
      ["Beat the Bog King's Ghost", 100, (s) => yes(s.bossesDead, "bogKing")],
      ["Beat the Frost Giant", 150, (s) => yes(s.bossesDead, "frostGiant")],
      ["Beat the Lava Brute", 200, (s) => yes(s.bossesDead, "lavaBrute")],
      ["Save the last flame", 500, (s) => !!s.ended],
    ] },
    emberwing: { save: "emberwing-save", goals: [
      ["Finish chapter 1 as the Queen's knight", 50, (s) => num(s.top) >= 1],
      ["Finish chapter 3, the Broken Tower", 100, (s) => num(s.top) >= 3],
      ["Face the dragon on the mountain", 150, (s) => num(s.top) >= 5],
      ["Finish chapter 8", 200, (s) => num(s.top) >= 8],
      ["Finish the whole story", 400, (s) => !!s.done],
    ] },

    // ===== Ripple Island =====
    series: { save: "ripple-series", goals: [
      ["Play episode 1", 50, (s) => num(s.done) >= 1],
      ["Play the first 3 episodes", 100, (s) => num(s.done) >= 3],
      ["Finish season 1", 180, (s) => num(s.done) >= 6],
      ["Play all 12 episodes", 450, (s) => num(s.done) >= 12],
    ] },
    ripple: { save: "ripple-save", goals: [
      ["Put right 1 of the 7 small things", 50, (s) => size(s.known) >= 1],
      ["Put right 4 different small things", 120, (s) => size(s.known) >= 4],
      ["Put right all 7 small things", 200, (s) => size(s.known) >= 7],
      ["Save everybody and reach tomorrow", 400, (s) => num(s.wins) >= 1],
    ] },

    // ===== Dwarves =====
    coldforge: { save: "coldforge-save", goals: [
      ["Ride your own horse", 50, (s) => num(s.step) >= 8],
      ["Beat Warlord Skarn", 100, (s) => num(s.step) >= 11],
      ["Carry the second ember home", 160, (s) => num(s.step) >= 19],
      ["Face the Winter Giant", 200, (s) => num(s.step) >= 21],
      ["Finish the story", 450, (s) => yes(s.f, "end")],
    ] },
    coldforge2: { save: "coldforge2-save", goals: [
      ["Make your own armour", 60, (s) => num(s.step) >= 8],
      ["Save your clan from the wolves", 100, (s) => num(s.step) >= 10],
      ["Beat the Glass Serpent", 160, (s) => num(s.step) >= 18],
      ["Fight through to the gates of Coldforge", 200, (s) => num(s.step) >= 24],
      ["Finish the story", 450, (s) => yes(s.f, "end")],
    ] },
    deepgate: { save: "deepgate-save", goals: [
      ["Beat the stone soldiers in the workshop", 50, (s) => yes(s.f, "done:cellar")],
      ["Beat your first giant boss", 120, (s) => starts(s.f, "boss:") >= 1],
      ["Win all 3 runes", 200, (s) => ["root3", "deep3", "fire3"].every((k) => yes(s.f, "boss:" + k))],
      ["Beat the Hollow King", 400, (s) => yes(s.f, "won")],
    ] },
    deepgate2: { save: "deepgate2-save", goals: [
      ["Learn to throw your axe", 40, (s) => yes(s.f, "done:home")],
      ["Rescue Dad", 100, (s) => yes(s.f, "free:dad")],
      ["Beat 2 giant bosses", 150, (s) => starts(s.f, "boss:") >= 2],
      ["Win all 4 pieces of the moon", 200, (s) => ["temple3", "ice4", "tomb3", "sky3"].every((k) => yes(s.f, "boss:" + k))],
      ["Save the moon", 450, (s) => yes(s.f, "won")],
    ] },
    nutbolt: { save: "nutbolt-save", goals: [
      ["Keep level 1 safe", 50, (s) => num(s.stage) >= 1],
      ["Finish 5 levels", 100, (s) => num(s.stage) >= 5],
      ["Finish 10 levels", 180, (s) => num(s.stage) >= 10],
      ["Finish all 15 levels", 400, (s) => num(s.stage) >= 15],
    ] },
    bellguard: { save: "bellguard-save", goals: [
      ["Rescue a lost friend", 50, (s) => size(s.found) >= 1],
      ["Beat the first boss", 120, (s) => num(s.best) >= 6],
      ["Get to the third world", 180, (s) => num(s.best) >= 12],
      ["Ring the Great Bell", 400, (s) => num(s.wins) >= 1],
    ] },

    // ===== Building, digging and learning =====
    honeybrook: { save: "honeybrook-v1", goals: [
      ["Sell something from your farm", 50, (s) => !!s.stats && num(s.stats.shipped) > 0],
      ["Reach floor 10 of the mine", 100, (s) => num(s.deepest) >= 10],
      ["Light your first magic lantern", 150, (s) => lanterns(s) >= 1],
      ["Light 12 magic lanterns", 200, (s) => lanterns(s) >= 12],
      ["Beat the Hush and save the valley", 500, (s) => num(s.hush) >= 3],
    ] },
    brickpark: { save: "brickpark-v4", goals: [
      ["Become a Trainee Ranger", 50, (s) => num(s.rank) >= 1],
      ["Become a Raptor Trainer", 100, (s) => num(s.rank) >= 4],
      ["Become Head Ranger", 180, (s) => num(s.rank) >= 8],
      ["Become a Brick Legend", 450, (s) => num(s.rank) >= 14],
    ] },
    taekwondo: { save: "tkd-journey-v3", goals: [
      ["Learn your first move", 40, (s) => on(s.learned) >= 1],
      ["Pass your first grading", 80, (s) => num(s.belt) >= 1],
      ["Earn your blue belt", 140, (s) => num(s.belt) >= 4],
      ["Earn your 1st Dan black belt", 200, (s) => num(s.belt) >= 11],
      ["Become a 9th Dan Grand Master", 500, (s) => num(s.belt) >= 27],
    ] },
    digcrew: { save: "digcrew-save-3d", goals: [
      ["Dig up your first dinosaur", 50, (s) => dugUp(s) >= 1],
      ["Hire somebody for your crew", 80, (s) => size(s.team) >= 1],
      ["Dig up 8 kinds of dinosaur", 140, (s) => dugUp(s) >= 8],
      ["Buy the Reviver", 200, (s) => !!s.reviver],
      ["Dig up 30 kinds of dinosaur", 450, (s) => dugUp(s) >= 30],
    ] },
    doodleduel: { save: "doodleduel-save", goals: [
      ["Beat your first doodle monster", 50, (s) => num(s.round) >= 1],
      ["Beat 4 monsters in one tournament", 120, (s) => num(s.round) >= 4],
      ["Get all the way to the Scribble King", 180, (s) => num(s.round) >= 7],
      ["Beat the Scribble King", 300, winner, "academy-doodleduel"],
    ] },
    orerush: { save: "orerush-save", goals: [
      ["Sell some treasure in town", 40, (s) => num(s.earned) > 0],
      ["Buy a wooden hut", 80, (s) => num(s.house) >= 1],
      ["Buy a train ticket to a new mine", 120, (s) => on(s.tickets) >= 2],
      ["Move into a brick house", 200, (s) => num(s.house) >= 3],
      ["Move into the Gem Palace", 450, (s) => num(s.house) >= 5],
    ] },

    // ===== Treetop Island =====
    treetop: { save: "treetop-save", goals: [
      ["Make a stone axe", 50, (s) => yes(s.tools, "axe")],
      ["Climb up to your lookout", 100, (s) => !!s.climbed],
      ["Hatch a dinosaur pet", 150, (s) => size(s.pets) >= 1],
      ["Finish every job on the island", 400, (s) => !!s.won],
    ] },
    treetop2: { save: "treetop2-save", goals: [
      ["Make a stone axe", 50, (s) => yes(s.tools, "axe")],
      ["Walk into the snowy Tundra", 100, (s) => yes(s.entered, "tundra")],
      ["Take the Fire crystal from the volcano", 150, (s) => !!s.got && num(s.got.firecrystal) > 0],
      ["Fix the jeep and go for a drive", 190, (s) => !!s.drove],
      ["Finish every job on the island", 450, (s) => !!s.won],
    ] },
    treetop3: { save: "treetop3-save", goals: [
      ["Make a stone axe", 50, (s) => yes(s.tools, "axe")],
      ["Fix the radio and call for help", 100, (s) => s.radio === "called"],
      ["Get your Grand Treehouse built", 150, (s) => s.bea === "done"],
      ["Finish every job on the island", 200, (s) => !!s.won],
      ["Get the Treetop Castle built", 500, (s) => s.castle === "done"],
    ] },

    // ===== Space and puzzles =====
    groundforce: { save: "groundforce-save", goals: [
      ["Finish mission 1, Touchdown", 50, (s) => !!s.stars && num(s.stars[0]) > 0],
      ["Finish mission 2, Canyon Rescue", 100, (s) => !!s.stars && num(s.stars[1]) > 0],
      ["Finish mission 3, Power Down", 150, (s) => !!s.stars && num(s.stars[2]) > 0],
      ["Bring down the Iron Crawler", 300, (s) => !!s.stars && num(s.stars[3]) > 0],
    ] },
    nova: { save: "nova-save", goals: [
      ["Finish mission 1, First Flight", 50, (s) => !!s.stars && num(s.stars[0]) > 0],
      ["Finish mission 2, Rocks and Raiders", 100, (s) => !!s.stars && num(s.stars[1]) > 0],
      ["Finish mission 3, The Long Convoy", 150, (s) => !!s.stars && num(s.stars[2]) > 0],
      ["Destroy the Iron Dreadnought", 300, (s) => !!s.stars && num(s.stars[3]) > 0],
    ] },
    escape: { save: "puzzlehouse-save", goals: [
      ["Open the first door", 50, (s) => doors(s) >= 1],
      ["Open 8 doors", 120, (s) => doors(s) >= 8],
      ["Open 18 doors", 180, (s) => doors(s) >= 18],
      ["Escape from the Puzzle House", 400, winner, "academy-escape"],
    ] },
    campers: { save: "campers-save", goals: [
      ["Rest at the jungle trail campfire", 50, (s) => num(s.fire) >= 1],
      ["Rest at the campfire on the plains", 100, (s) => num(s.fire) >= 2],
      ["Rest at the Radio Hill campfire", 160, (s) => num(s.fire) >= 3],
      ["Get everybody onto the ferry", 300, winner, "academy-campers"],
    ] },
    clovercove: { save: "clovercove-save", goals: [
      ["Sell something at Thistle's stall", 50, (s) => num(s.sold) > 0],
      ["Do a favour for a neighbour", 80, (s) => num(s.favours) > 0],
      ["Pay off your first loan to Chip", 130, (s) => !!s.home && num(s.home.stage) >= 1],
      ["Give the museum 20 different things", 200, (s) => on(s.museum) >= 20],
      ["Move into the Golden house", 450, (s) => !!s.home && num(s.home.stage) >= 3],
    ] },

    // ===== Dinosaur parks and islands =====
    wildagain: { save: "wildagain-save", goals: [
      ["Scan your first dinosaur", 50, (s) => on(s.scanned) >= 1],
      ["Find the first data drive", 100, (s) => yes(s.drives, 0)],
      ["Find the drive in the broken aviary", 160, (s) => yes(s.drives, 1)],
      ["Get back to your ship with all 3 drives", 350, (s) => !!s.won],
    ] },
    dino100: { save: "dino100-save", goals: [
      ["Catch a runaway dinosaur", 50, (s) => num(s.caught) >= 1],
      ["Discover 15 kinds of dinosaur", 100, (s) => on(s.known) >= 15],
      ["Make a 3 star park", 150, (s) => num(s.best) >= 3],
      ["Discover 40 kinds of dinosaur", 200, (s) => on(s.known) >= 40],
      ["Discover every creature there is", 500, (s) => !!s.won],
    ] },
    fossilbay: { save: "fossilbay-save", goals: [
      ["Hatch your first dinosaur", 50, (s) => dinos(s) >= 1],
      ["Make a 2 star park", 100, (s) => num(s.best) >= 2],
      ["Make a 4 star park", 180, (s) => num(s.best) >= 4],
      ["Make a 5 star park and do every job", 350, (s) => !!s.won],
    ] },
    fossilbay2: { save: "fossilbay2-save", goals: [
      ["Hatch your first dinosaur", 50, (s) => dinos(s) >= 1],
      ["Find the DNA of a new dinosaur", 120, (s) => on(s.known) >= 3],
      ["Make a 3 star park", 180, (s) => num(s.best) >= 3],
      ["Make a 5 star park and do every job", 450, (s) => !!s.won],
    ] },
    fossilbay3: { save: "fossilbay3-save", goals: [
      ["Put a wild dinosaur to sleep", 50, (s) => num(s.slept) >= 1],
      ["Fly a dinosaur home to your park", 100, (s) => on(s.caughtFrom) >= 1],
      ["Catch a dinosaur from all 5 places", 200, (s) => on(s.caughtFrom) >= 5],
      ["Make a 5 star park and do every job", 450, (s) => !!s.won],
    ] },
    fossilescape: { save: "lightsout-save", goals: [
      ["Find the map in the Visitor Centre", 50, (s) => num(s.goal) >= 1],
      ["Find the rangers' car", 90, (s) => num(s.goal) >= 2],
      ["Fill the car up with fuel", 140, (s) => num(s.goal) >= 4],
      ["Switch on the helipad lights", 180, (s) => num(s.goal) >= 5],
      ["Escape from the island", 300, winner, "academy-fossilescape"],
    ] },
    rara: { save: "rara-save", goals: [
      ["Get out of your garden", 40, level(1)],
      ["Escape from the City", 80, level(2)],
      ["Escape from the Swamp", 120, level(3)],
      ["Get over the Mountains", 170, level(4)],
      ["Stop the giant stick bug", 300, winner, "academy-rara"],
    ] },

    // ===== Sea worlds =====
    farshore: { save: "farshore-save", goals: [
      ["Build the first room of your base", 50, (s) => size(s.cells) >= 1],
      ["Find a star stone", 100, (s) => on(s.stones) >= 1],
      ["Find 3 star stones", 180, (s) => on(s.stones) >= 3],
      ["Light the tower with all 5 star stones", 400, (s) => !!s.won],
    ] },
    trenchlight: { save: "trenchlight-save", goals: [
      ["Build the first piece of your base", 50, (s) => size(s.mods) >= 1],
      ["Find a power core", 120, (s) => size(s.cores) >= 1],
      ["Find 3 power cores", 200, (s) => size(s.cores) >= 3],
      ["Bring all 4 power cores to the Lift", 450, (s) => !!s.won],
    ] },
    deepwild: { save: "deepwildSave", goals: [
      ["Make your first piece of diving gear", 50, (s) => on(s.gear) >= 1],
      ["Build the first piece of your base", 90, (s) => size(s.base) >= 1],
      ["Read a Tide Tablet", 140, (s) => on(s.tablets) >= 1],
      ["Read all 4 Tide Tablets", 200, (s) => on(s.tablets) >= 4],
      ["Open the Great Shell", 450, (s) => !!s.won],
    ] },

    // ===== Catching creatures =====
    wind: { save: "windIslesSave", goals: [
      ["Catch your first Wildling", 50, caughtOne],
      ["Win your first Wind Chime", 100, (s) => num(s.chimes) >= 1],
      ["Win 3 Wind Chimes", 150, (s) => num(s.chimes) >= 3],
      ["Win all 6 Wind Chimes", 200, (s) => num(s.chimes) >= 6],
      ["Become the Wind Champion", 450, (s) => !!s.champion],
    ] },
    champion: { save: "championSave", goals: [
      ["Catch your first Wildling", 50, caughtOne],
      ["Climb up to Rank 90", 100, (s) => num(s.rank) >= 10],
      ["Climb up to Rank 50", 180, (s) => num(s.rank) >= 50],
      ["Become the Champion", 450, (s) => !!s.champion],
    ] },
    ride: { save: "thunderRideSave", goals: [
      ["Catch your first wild Wildling", 50, (s) => size(s.owned) >= 2],
      ["Beat Captain Skid", 100, (s) => num(s.story) >= 1],
      ["Beat Captain Burnout", 170, (s) => num(s.story) >= 3],
      ["Beat the boss of the Rust Riders", 400, (s) => num(s.story) >= 5],
    ] },
    horizon: { save: "wildHorizonSave", goals: [
      ["Catch your first Wildling", 50, caughtOne],
      ["Win a Trial Badge", 100, (s) => keys(s.badges).filter((b) => b !== "Champion").length >= 1],
      ["Win all 5 Trial Badges", 200, (s) => keys(s.badges).filter((b) => b !== "Champion").length >= 5],
      ["Become the Champion of Solara", 450, (s) => !!s.champion],
    ] },
    beasts: { save: "beastlingsSave", goals: [
      ["Choose your first Beastling", 40, (s) => yes(s.flags, "starter")],
      ["Win your first gym badge", 100, (s) => size(s.badges) >= 1],
      ["Win 3 gym badges", 150, (s) => size(s.badges) >= 3],
      ["Win all 5 gym badges", 200, (s) => size(s.badges) >= 5],
      ["Become the Champion of Kova", 450, (s) => yes(s.flags, "champion")],
    ] },
    neon: { save: "neonCitySave", goals: [
      ["Catch your first Wildling", 50, caughtOne],
      ["Win your first promotion match", 100, (s) => num(s.rank) >= 1],
      ["Climb up to Rank N", 180, (s) => num(s.rank) >= 4],
      ["Climb all the way to Rank A", 450, (s) => num(s.rank) >= 9],
    ] },
    wildlings: { save: "wildlingsSave", goals: [
      ["Catch your first Wildling", 50, caughtOne],
      ["Win a Guardian's badge", 100, (s) => on(s.badges) >= 1],
      ["Catch 40 kinds of Wildling", 180, (s) => keys(s.dex).filter((k) => s.dex[k] === 2).length >= 40],
      ["Beat all 27 Guardians", 450, (s) => on(s.badges) >= 27],
    ] },

    // ===== Stories and adventures =====
    jelly: { save: "jellyTownSave", goals: [
      ["Do a job for some coins", 40, (s) => num(s.jobs) >= 1],
      ["Find 5 hidden presents", 90, (s) => on(s.gifts) >= 5],
      ["Fix the Moon rocket", 140, (s) => ["nose", "fin", "engine"].every((part) => yes(s.rocket, part))],
      ["Open the secret treasure chest", 180, (s) => !!s.chest],
      ["Buy the mansion", 300, (s) => !!s.mansion],
    ] },
    lotr: { save: "ringQuestSave", goals: [
      ["Finish chapter 1, Bag End", 50, (s) => !!s.unlocked || num(s.level) >= 1],
      ["Finish 5 chapters", 100, (s) => !!s.unlocked || num(s.level) >= 5],
      ["Finish The Hobbit", 150, (s) => !!s.unlocked || num(s.level) >= 9],
      ["Get through the Mines of Moria", 200, (s) => !!s.unlocked || num(s.level) >= 16],
      ["Finish all 25 chapters", 500, (s) => !!s.unlocked],
    ] },
    rings: { save: "ringsOfPowerSave", goals: [
      ["Talk to Elrond", 40, (s) => !!s.met],
      ["Win back your first ring", 100, (s) => size(s.rings) >= 1],
      ["Win back 3 rings", 180, (s) => size(s.rings) >= 3],
      ["Win back all 5 rings", 350, (s) => !!s.won],
    ] },
    forest: { save: "nightwoodSave", goals: [
      ["Find a rune key", 50, (s) => size(s.keys) >= 1],
      ["Find 3 rune keys", 110, (s) => size(s.keys) >= 3],
      ["Find all 6 rune keys", 180, (s) => size(s.keys) >= 6],
      ["Escape from Nightwood", 300, winner, "academy-forest"],
    ] },
    space: { save: "spaceExplorersSave", goals: [
      ["Find a fuel crystal", 40, (s) => num(s.fuel) >= 1 || num(s.planet) >= 1],
      ["Fly to the second planet", 100, (s) => num(s.planet) >= 1],
      ["Fly to the third planet", 140, (s) => num(s.planet) >= 2],
      ["Fly to the last planet", 200, (s) => num(s.planet) >= 4],
      ["Get your crew safely home", 400, winner, "academy-space"],
    ] },
    cubewild: { save: "cubewildSave", goals: [
      ["Make a stone pick in Explorer mode", 50, pick(1)],
      ["Make an iron pick in Explorer mode", 100, pick(2)],
      ["Dig or build 500 blocks in one world", 150, (s) => blocks(s) >= 500],
      ["Make a skygem pick in Explorer mode", 200, pick(3)],
      ["Dig or build 3,000 blocks in one world", 350, (s) => blocks(s) >= 3000],
    ] },
    spark: { save: "sparkKnightsSave", goals: [
      ["Clear your first world", 50, (s) => size(s.cleared) >= 1],
      ["Clear 6 worlds", 100, (s) => size(s.cleared) >= 6],
      ["Clear 12 worlds", 150, (s) => size(s.cleared) >= 12],
      ["Clear all 24 worlds", 200, (s) => size(s.cleared) >= 24],
      ["Win the Battle of the Spark", 500, (s) => !!s.battleWon],
    ] },
    temple: { save: "templeGuardianSave", goals: [
      ["Craft something", 40, (s) => size(s.made) >= 1],
      ["Save a temple from the Gloom", 110, (s) => temples(s) >= 1],
      ["Save all 4 temples", 200, (s) => temples(s) >= 4],
      ["Beat the Gloom King", 350, (s) => !!s.kingDefeated],
    ] },
    mountain: { save: "pinecrestSave", goals: [
      ["Sell some treasure to Mabel", 40, (s) => num(s.totalEarned) > 0],
      ["Buy your first home", 100, (s) => num(s.homeLevel) >= 1 || !!s.ownsHouse],
      ["Mend the secret temple", 200, (s) => num(s.templeStage) >= 4],
      ["Buy the Mountain castle", 400, (s) => num(s.homeLevel) >= 5],
    ] },
    diamonds: { save: "diamondIslesSave", goals: [
      ["Find every diamond on Palm Island", 60, (s) => num(s.unlocked) >= 2],
      ["Find every diamond on Frost Island", 110, (s) => num(s.unlocked) >= 3],
      ["Find every diamond on Ember Island", 160, (s) => num(s.unlocked) >= 4],
      ["Find every diamond on Dusk Island", 300, (s) => !!s.found && size(s.found[3]) >= 14],
    ] },
    undying: { save: "undyingLandsSave2", goals: [
      ["Talk to Gandalf", 40, (s) => !!s.metGandalf],
      ["Help one of your friends", 80, (s) => friends(s) >= 1],
      ["Help all 5 of your friends", 150, (s) => friends(s) >= 5],
      ["Finish the story", 250, (s) => !!s.theEnd],
    ] },
    carpet: { save: "carpetPeopleSave", goals: [
      ["Finish all 10 levels", 60, (s) => !!s.freePlayUnlocked],
      ["Unlock 2 new characters", 100, (s) => size(s.unlocked) >= 3],
      ["Visit all 4 corners of the carpet", 150, (s) => size(s.corners) >= 4],
      ["Unlock every character", 300, (s) => size(s.unlocked) >= 10],
    ] },
  };
})();
