// 35 more neighbours, so 50 people live in and around Honeybrook. Seven families, in seven new houses.

Object.assign(BUILDINGS, {
  bluebell: { x: 39, y: 23, w: 5, h: 3, name: "Bluebell House", wall: "#d8e4f8", roof: "#4a6ac0", kind: "plaster" },
  thistle: { x: 39, y: 29, w: 5, h: 3, name: "Thistle House", wall: "#c8b8d8", roof: "#7a4a9a", kind: "beams" },
  plumcot: { x: 57, y: 23, w: 5, h: 3, name: "Plum Cottage", wall: "#f4d8c0", roof: "#8a3a6a", kind: "planks" },
  clovercot: { x: 57, y: 29, w: 5, h: 3, name: "Clover Cottage", wall: "#a8a0a8", roof: "#5a9a4a", kind: "stone" },
  reedhouse: { x: 40, y: 57, w: 5, h: 3, name: "Reed House", wall: "#e8dcb0", roof: "#c8a850", kind: "planks", top: "straw" },
  willowhouse: { x: 57, y: 57, w: 5, h: 3, name: "Willow House", wall: "#f8e0a0", roof: "#d87a3a", kind: "plaster" },
  acornlodge: { x: 88, y: 41, w: 5, h: 3, name: "Acorn Lodge", wall: "#a87848", roof: "#5a7a3a", kind: "logs" },
});
// Little paths from the new front doors: [x, y, squares wide, squares deep]
const LANES = [[46, 18, 1, 15], [41, 26, 5, 1], [41, 32, 5, 1], [54, 18, 1, 15], [55, 26, 5, 1], [55, 32, 5, 1], [42, 60, 1, 4], [59, 60, 1, 4], [80, 37, 2, 8], [82, 44, 9, 1]];
const laneSquares = LANES.flatMap(([x, y, w, h]) => Array.from({ length: w * h }, (_, i) => [x + i % w, y + Math.floor(i / w)]));
laneSquares.forEach(([x, y]) => { if (map[y][x] === "g") map[y][x] = "p"; });
LAMPS.push([45, 28], [55, 28], [45, 22], [55, 22], [43, 62], [60, 62], [87, 45]);

// Each family: name, room, then the people. A person is [id, name, job, look, loves, likes, birthday, where they go, lines, letter, story]
const lookOf = (skin, hair, style, top, legs, more) => ({ skin, hair, style, top, legs, ...more }), KID = { small: true };
const FAMILIES = {
  bluebell: [["#a8c4e8", "#4a6ac0"], [
    ["otis", "Otis", "Clock mender", lookOf("#8a5a3c", "#c8c0c0", "short", "#4a6ac0", "#3a3a4a", { glasses: true }), ["silverbar", "key", "pie"], ["copper", "silver", "chestnut"], [0, 13], ["smiths", "square", "inn"],
      ["Every clock in the village is mine to mend. That's why they all disagree.", "Tick is easy. It's the tock that goes wrong.", "I'm never late. I'm just early for tomorrow."],
      ["I found this inside a grandfather clock. It doesn't fit anything I own.", "key", 1],
      ["Otis is holding the big clock from the square.", "“It's stopped at ten past three, and I can't find out why!”", "Look inside", "A tiny mouse is asleep on the biggest wheel. You find it a softer bed, and off goes the clock.", "Give it a gentle tap", "TOCK! Out falls a biscuit. “So that's where I left it,” says Otis."]],
    ["fleur", "Fleur", "Flower seller", lookOf("#f6d0a8", "#c8503a", "long", "#e88ab0", "#5a8a5a"), ["poppy", "winterrose", "sunflower"], ["daffodil", "tulip", "aster"], [0, 21], ["fountain", "square", "lanewest"],
      ["A flower for every day of the year. That's my dream.", "Poppies are show-offs. I love them for it.", "Smell this one. No? Then this one!"],
      ["For your windowsill. Talk to them, they like it.", "tulip", 4],
      ["Fleur's flower cart has a wobbly wheel.", "“There's a wedding in an hour, and I'm stuck in the lane!”", "Carry the flowers", "You carry so many that you look like a walking hedge. The bride claps.", "Mend the wheel", "One stick, one bit of rope and a lot of hoping. It holds! Just."]],
    ["juno", "Juno", "Kite flyer, age 8", lookOf("#b07850", "#5a2a1a", "pigtails", "#ffc93a", "#4a6ac0", KID), ["kite", "icecream", "cherries"], ["feather", "bun", "strawberry"], [1, 11], ["playground", "laneeast", "beach"],
      ["My kite went so high that a goose got cross.", "Wind is free. That's the best thing about it.", "One day I'll build a kite big enough for Albie."],
      ["A bird gave me this. Well, it dropped it. It's for you.", "feather", 3],
      ["Juno's best kite is stuck at the top of a tall tree.", "“I can see its tail! Can you help?”", "Climb up", "You get the kite, two leaves and a surprised squirrel.", "Wait for the wind", "You sit and count clouds. At cloud nineteen, whoosh! The kite floats down by itself."]],
    ["albie", "Albie", "Mud pie chef, age 6", lookOf("#b07850", "#2a1a1a", "curly", "#e8583a", "#6a5030", KID), ["honeycake", "popcorn", "snowman"], ["bun", "egg", "potato"], [2, 14], ["playground", "pond", "lanewest"],
      ["Today's special is mud. Yesterday's special was also mud.", "I'm not dirty. I'm decorated.", "Juno says I can't cook. I've got four stars! I drew them."],
      ["THIS IS A REAL POTATO. NOT A MUD ONE. LOVE ALBIE.", "potato", 5],
      ["Albie has opened a café in a puddle.", "“You're my first customer! What would you like?”", "Order the soup", "It's brown and it has a worm in it. You pretend to eat it very politely. Albie bows.", "Order the cake", "It has a daisy on top. You say it's too pretty to eat, and Albie turns pink."]],
    ["bertie", "Grandpa Bert", "Puzzle maker", lookOf("#f0d0b0", "#f4f4f4", "beard", "#8a6a4a", "#4a4a5a", { glasses: true }), ["roast", "teacup", "amber"], ["pinewood", "cheese", "cocoa"], [3, 11], ["inn", "square", "inn"],
      ["What has legs but can't walk? A table! I've got nine hundred more.", "I lost the last piece of a puzzle in 1962. Still looking.", "A quiet afternoon and a hard puzzle. Bliss."],
      ["What gets wetter the more it dries? A towel! Here's a mug of something nice to drink while you groan.", "cocoa", 2],
      ["Grandpa Bert has a jigsaw with one piece missing.", "“A thousand pieces, and it's the cat's nose that's gone!”", "Search under the rug", "You find the nose, three buttons and a very old toffee.", "Carve a new nose", "It's a bit big. “Now it looks like me!” roars Bert."]],
  ]],
  thistle: [["#d8c0e8", "#7a4a9a"], [
    ["ines", "Ines", "Weaver", lookOf("#d89a70", "#2a1a2a", "long", "#8a4ac0", "#3a2a4a"), ["cloth", "darkwool", "grape"], ["wool", "fluff", "poppy"], [2, 21], ["square", "fountain", "lanewest"],
      ["Every blanket tells a story. This one's about soup.", "Purple is hard to make. That's why kings liked it.", "Give me wool and a rainy day, and I'm happy."],
      ["A little leftover from the big loom. It's too nice to waste.", "cloth", 1],
      ["Ines is in a huge tangle of purple thread.", "“I sneezed,” she says. “Just once!”", "Find the end", "It takes an hour. The end is in Ines's own pocket.", "Weave it as it is", "You weave the tangle into a wild, wonderful scarf. Everybody wants one."]],
    ["tamsin", "Tamsin", "Potter", lookOf("#f0c090", "#a85a2a", "bun", "#c87a4a", "#5a6a7a"), ["plantpot", "ruby", "tacos"], ["stone", "shell", "chilli"], [1, 22], ["smiths", "market", "river"],
      ["Wobbly pots have more personality.", "I made two hundred mugs and now I need two hundred friends.", "Clay remembers every finger."],
      ["I made this one thinking of your farm. It only wobbles a bit.", "plantpot", 1],
      ["Tamsin opens her oven, and every pot has come out blue.", "“I wanted green! What do I do with forty blue pots?”", "Paint fish on them", "They sell out in an afternoon. Captain Moss buys nine.", "Line the path with them", "Forty blue pots all along the lane. People walk that way just to look."]],
    ["dov", "Dov", "Carpenter", lookOf("#e0b088", "#5a3a20", "beard", "#c8503a", "#4a5a6a"), ["oakwood", "maplewood", "burger"], ["wood", "pinewood", "bread"], [0, 34], ["lanewest", "smiths", "woods"],
      ["Measure twice, cut once, then find out you measured the wrong bit.", "Every chair I make has a secret squeak.", "Felix builds them big. I build them comfy."],
      ["Good planks, these. I was saving them for somebody who'd use them well.", "oakwood", 6],
      ["Dov has built a boat in his front room.", "“It's perfect,” he says. “It's also wider than the door.”", "Take the window out", "Heave! The boat pops out like a cork, and Dov puts the window back.", "Keep it inside", "Dov fills it with cushions. It's now the best sofa in Honeybrook."]],
    ["wilf", "Wilf", "Inventor", lookOf("#c88a5a", "#e0a030", "wild", "#5aa88a", "#4a4a3a", { glasses: true }), ["skystone", "strawbot", "starbar"], ["copperbar", "button", "goo"], [3, 21], ["smiths", "square", "tower"],
      ["It isn't broken. It's surprising.", "My toaster can also sing. I don't know how to stop it.", "The bang was supposed to happen. The second one wasn't."],
      ["I made too many of these. They're from the machine that was meant to make buttons. Yes, it worked. I'm as shocked as you.", "button", 1],
      ["Wilf has made a machine that waters plants.", "“It works! But it's following me,” says Wilf, dripping.", "Turn it off", "You press the red button. It says “thank you” and has a nap.", "Run past the garden", "You both dash past the carrots. The carrots are delighted. You're soaked."]],
    ["odile", "Odile", "Dance teacher", lookOf("#8a5a3c", "#1d1220", "bun", "#e0508a", "#2a2a3a"), ["hibiscus", "fruitpop", "bell"], ["peach", "feather", "melon"], [1, 33], ["fountain", "green", "square"],
      ["Everybody can dance. Some people just haven't told their feet.", "One, two, three, and mind the duck!", "The village hall has the bounciest floor for miles."],
      ["Wear this on your ankle and you'll never miss a beat.", "bell", 1],
      ["Odile's dance show is tonight, and somebody is poorly.", "“I need one more dancer. You've got two feet. That will do!”", "Dance the part", "You go left when everybody goes right. The crowd thinks it's the best bit.", "Dress up your pet", "Your pet spins once, bows and gets a standing ovation."]],
  ]],
  plumcot: [["#f0c8a8", "#8a3a6a"], [
    ["priya", "Priya", "Map maker", lookOf("#a86a40", "#1d1220", "long", "#e8782a", "#5a3a6a"), ["gear_compass", "sapphire", "lemontart"], ["feather", "lemon", "leafprint"], [2, 32], ["tower", "beach", "laneeast"],
      ["I've mapped every path in the valley. The sheep keep making new ones.", "X marks the spot. The spot is usually lunch.", "Getting lost is just exploring by accident."],
      ["I found this on a walk and I've already drawn it twice.", "leafprint", 1],
      ["Priya's newest map has a big empty patch.", "“Nobody's ever told me what's there. Shall we look?”", "Go and explore", "You find a tiny meadow full of butterflies. Priya names it after you.", "Draw something silly", "You draw a dragon having tea. Visitors have been looking for it ever since."]],
    ["arjun", "Arjun", "Curry cook", lookOf("#a86a40", "#2a1a1a", "short", "#d8a030", "#6a3a2a", { beard: true }), ["chilli2", "chilli", "aubergine"], ["potato", "tomato", "peas"], [1, 40], ["market", "square", "laneeast"],
      ["If it doesn't make your ears warm, it needs more chilli.", "Mina does the tasting. Dev does the running away.", "Good food is just love that you can eat."],
      ["Plant these, then stand well back.", "chilli_seed", 8],
      ["Arjun has mixed up the sugar and the chilli powder.", "“I've made forty hot buns. Really, REALLY hot buns!”", "Hold a contest", "Boaz eats eleven. Smoke comes out of his ears, and he asks for one more.", "Pour on cream", "Cool, spicy, sweet. It's the best mistake Arjun ever made."]],
    ["mina", "Mina", "Star spotter, age 9", lookOf("#a86a40", "#1d1220", "pigtails", "#3a4a9a", "#e8c040", { ...KID, glasses: true }), ["star", "starsoup", "telescope"], ["crystal", "berries", "bun"], [3, 32], ["tower", "playground", "green"],
      ["That star is really a planet. I waved at it.", "I've counted six hundred stars. Then I fell asleep.", "Professor Quill lets me use the big telescope on Fridays."],
      ["It looks like a bit of the sky fell down, so I kept it for you.", "crystal", 1],
      ["Mina has found a star that isn't in any book.", "“Nobody believes me. Will you look?”", "Look through the telescope", "There it is, small and blue. Professor Quill writes it down: Mina's Star.", "Wait up with her", "At midnight it moves! It's a firefly on the glass. You both laugh until you hiccup."]],
    ["dev", "Dev", "Fastest runner, age 7", lookOf("#a86a40", "#2a1a1a", "curly", "#4ab04a", "#e8e8f0", KID), ["lemonade", "burger", "fruitpop"], ["apple", "carrot", "cheese"], [0, 41], ["playground", "green", "beach"],
      ["I can run to the bridge and back before you say “sausages”. Go on, say it!", "My shoes are faster than yours.", "I raced a duck once. We don't talk about it."],
      ["Apples make you fast. These are my second best ones.", "apple", 5],
      ["Dev wants to race you to the big tree.", "“If I win, you have to call me Lightning!”", "Run as fast as you can", "It's a tie! You're both called Lightning now. It's very confusing.", "Race him backwards", "You both fall over in the same flower bed. Hazel isn't pleased."]],
    ["lata", "Granny Lata", "Storyteller", lookOf("#a87048", "#e8e8f0", "bun", "#c83a5a", "#8a5a2a"), ["quilt", "honey", "peach"], ["cocoa", "milk", "cherries"], [2, 41], ["green", "inn", "laneeast"],
      ["Sit down. This story has a tiger in it. All the good ones do.", "I remember when the Great Tree was only a quite good tree.", "A story gets better every time you tell it. So does the tiger."],
      ["Every story needs something sweet at the end.", "honey", 2],
      ["Granny Lata has forgotten the end of her best story.", "“The tiger is at the door… and then what?”", "The tiger wants tea", "“Of course it does!” cries Lata. Every child in the village asks for that one now.", "The tiger is lost", "You help the tiger home, page by page. Lata wipes her eyes and says it's better than the old end."]],
  ]],
  clovercot: [["#b8d8a0", "#5a9a4a"], [
    ["finlay", "Finlay", "Shepherd", lookOf("#f6d0a8", "#d8702a", "beard", "#5a7a4a", "#8a7a5a"), ["fleece", "farmcheese", "peasoup"], ["wool", "clover", "potato"], [3, 41], ["laneeast", "ranch", "laneeast"],
      ["I count my sheep every night. I've never once got to the end.", "A good stick, a good dog, a good sandwich.", "Sheep are clever. They just don't want you to know."],
      ["Combed out this morning. The sheep says you're welcome.", "wool", 3],
      ["One of Finlay's lambs has gone missing.", "“She's only wee, and it's getting dark!”", "Follow the tiny footprints", "They go round the pond and into the bakery. The lamb is asleep beside Nani's oven.", "Call out “supper!”", "The lamb comes running. So do eleven other sheep, two hens and Dev."]],
    ["isla", "Isla", "Sea swimmer", lookOf("#f6d0a8", "#e8a050", "long", "#3aa0c0", "#2a4a6a"), ["seahorse", "lobster", "sushi"], ["shell", "clam", "lemon"], [1, 17], ["beach", "pier", "laneeast"],
      ["The sea is freezing! Come in, it's lovely.", "I met a seal today. He was very rude and very handsome.", "Salt in your hair means you've had a good day."],
      ["Picked up on this morning's swim. I had to dive for the big one.", "shell", 5],
      ["Isla has seen something shiny at the bottom of the bay.", "“It's too deep for one breath. Shall we try together?”", "Take turns diving", "On the ninth try, up comes a silver spoon. Isla eats her porridge with it every day.", "Borrow Moss's net", "You catch the shiny thing, a boot and a very cross crab."]],
    ["skye", "Skye", "Balloon pilot", lookOf("#e8c0a0", "#8a4a8a", "wild", "#e85a4a", "#3a4a6a", { hat: true }), ["hotballoon", "feather", "cloudbake"], ["cloth", "rope", "apple"], [2, 11], ["lanewest", "green", "square"],
      ["From up there, your farm looks like a blanket.", "Clouds taste of nothing. I was so disappointed.", "What goes up must come down. I've tested it."],
      ["Spare rope. A pilot can never have too much, but I've found I can.", "rope", 1],
      ["Skye's balloon is floating off without anybody in it!", "“Not again! Quick!”", "Grab the rope", "You go up, up, up… and come down gently on the bakery roof.", "Send your pet", "One big jump, one good bite. Your pet sits in the basket, looking very proud."]],
    ["hamish", "Hamish", "Bagpipe player", lookOf("#f0c090", "#e8e8f0", "beard", "#3a6a4a", "#c83a3a"), ["pie", "snowbell", "bread"], ["leek", "cheese", "beetroot"], [0, 50], ["river", "square", "laneeast"],
      ["They said play somewhere else. So I play everywhere else.", "It isn't out of tune. It's traditional.", "The geese love it. They sing along."],
      ["Baked this myself, between tunes. It's only a wee bit burnt.", "bread", 2],
      ["Hamish's bagpipes will only go “pfffft”.", "“The band starts in ten minutes!”", "Look inside the bag", "Out flies a very dizzy robin. The pipes roar, and the robin joins the band.", "Do the noises yourself", "You stand behind Hamish going “nyeeee”. Nobody notices. Well, Marlo does."]],
    ["morag", "Morag", "Champion knitter", lookOf("#f0d0b0", "#c8c0c0", "bun", "#4a8a8a", "#6a4a5a", { glasses: true }), ["darkwool", "mayo", "winterrose"], ["wool", "egg", "holly"], [3, 50], ["square", "inn", "green"],
      ["I knitted a hat for the scarecrow. He looks better than Hamish.", "Knit one, purl one, eat one biscuit.", "I could hear Hamish from the desert once."],
      ["Leftover from Hamish's ear muffs. No, they're for everybody ELSE.", "darkwool", 1],
      ["Morag is knitting the longest scarf in the world.", "“It goes to the bridge. I want it to reach the square!”", "Hold the end and walk", "You walk and she knits. It reaches the square, goes round the tree and comes back.", "Give everybody a bit", "On a cold morning, forty people wear one scarf. It's hard to walk, but very warm."]],
  ]],
  reedhouse: [["#d8e0b0", "#4a8a8a"], [
    ["sol", "Sol", "Riverboat rower", lookOf("#8a5a3c", "#2a1a1a", "short", "#e8b030", "#3a5a7a", { hat: true }), ["salmon", "bottleship", "corn"], ["trout", "bream", "bread"], [1, 49], ["river", "lake", "river"],
      ["The river knows the way. I just hold the oars.", "Row slowly and you see the kingfishers.", "I raced the train once. The train cheated."],
      ["Caught it before breakfast. The river sends its best.", "trout", 2],
      ["Sol's boat has a leak the size of a pea.", "“We're in the middle of the river, and my bucket's at home!”", "Plug it with a carrot", "It fits perfectly! It's still there today. Sol calls the boat Carrot.", "Row like mad", "You reach the bank up to your knees in water, laughing so hard you can't stand up."]],
    ["mei", "Mei", "Tea grower", lookOf("#f0c8a0", "#1d1220", "long", "#6ab07a", "#4a4a6a"), ["teacup", "jade", "teatable"], ["clover", "peach", "aster"], [0, 59], ["river", "market", "riverfar"],
      ["Good tea can't be hurried. Neither can I.", "I grow eleven kinds. The twelfth is a secret.", "Wen reads while I pour. We've done it for thirty years."],
      ["These were growing between my tea bushes. Lucky you!", "clover", 5],
      ["Mei has one leaf left of her secret tea.", "“I could make one last cup. Or I could plant it and hope.”", "Plant it", "You both check it every day. At last, one tiny green shoot!", "Share the last cup", "It tastes of rain and oranges. Wen finds a forgotten packet of seeds that very night."]],
    ["wen", "Wen", "Librarian", lookOf("#f0c8a0", "#8a8a98", "short", "#5a5a8a", "#3a3a4a", { glasses: true }), ["candle", "roseq", "mushroom"], ["feather", "aster", "chestnut"], [2, 50], ["school", "green", "riverfar"],
      ["Shhh. Sorry, force of habit.", "A book is overdue by forty-one years. I know who has it. It's me.", "There's a book for everybody. Yours has a goat on the cover."],
      ["For reading after dark. Don't tell anybody that I do it too.", "candle", 1],
      ["Wen has found a note inside an old library book.", "“It says: look under the third step. We've only got two steps!”", "Dig where a third would be", "You find a tin with a pressed flower and a letter from Great-Aunt Hattie to her best friend.", "Build a third step", "You and Dov build one and hide a new note under it, for somebody to find in a hundred years."]],
    ["lin", "Lin", "Frog expert, age 10", lookOf("#f0c8a0", "#1d1220", "pigtails", "#8ac04a", "#5a4a3a", KID), ["tadpole", "toadseat", "jewel"], ["minnow", "clover", "berries"], [3, 14], ["river", "pond", "playground"],
      ["That frog's called Kevin. So is that one. They like it.", "Frogs drink through their skin. I tried it. It doesn't work.", "Be quiet and you'll hear them say “knee-deep”."],
      ["I drew you a frog, but it hopped off. Have some berries.", "berries", 8],
      ["Lin's prize frog won't jump for the Great Frog Race.", "“He just looks at me!”", "Show him how to jump", "You hop. Lin hops. The frog watches, very interested, and wins the prize for Calmest Frog.", "Tell him a joke", "You whisper it. The frog leaps clean over the finish line. Nobody ever finds out the joke."]],
    ["bao", "Bao", "Dumpling maker", lookOf("#e8b888", "#2a1a1a", "short", "#e8e0d0", "#c8483c"), ["spaghetti", "squid", "sprouts"], ["leek", "egg", "crab"], [1, 58], ["market", "square", "river"],
      ["Fold, pinch, twist. Then eat the evidence.", "Lin named every dumpling. Now nobody can eat them.", "The best ones look a bit like ears."],
      ["The hens laid too many and I've run out of flour. You have them!", "egg", 5],
      ["Bao has made a dumpling as big as a pillow.", "“I got carried away. Now it won't fit in the pot!”", "Cook it in the bath", "It takes all day, and it feeds the whole village. The bath smells delicious for a week.", "Cut it into tiny ones", "A hundred little dumplings! Lin names them all Kevin."]],
  ]],
  willowhouse: [["#f8dca0", "#d87a3a"], [
    ["amara", "Amara", "Plant doctor", lookOf("#6a4028", "#1d1220", "curly", "#e86a3a", "#3a6a4a"), ["moonstone", "pineapple", "fruitsalad"], ["cauli", "spiral", "lemon"], [2, 59], ["green", "school", "riverfar"],
      ["Your leaves tell me everything. Not your leaves. The plants'.", "A yellow leaf means thirsty. Or grumpy.", "I once sat up all night with a poorly marrow."],
      ["A dose for the whole field. One spoonful each, no arguing.", "plantfood", 8],
      ["The oldest sunflower in the valley is drooping.", "“It's got no bugs and plenty of water. I think it's sad,” says Amara.", "Tell it a happy story", "You tell it about your very first radish. By sunset, its head is up.", "Plant a friend beside it", "Two sunflowers, leaning together. By the weekend you can't tell which was sad."]],
    ["kofi", "Kofi", "Drum maker", lookOf("#5a3420", "#1d1220", "short", "#ffb030", "#7a3a2a"), ["drum", "cocoa", "coconut"], ["birchwood", "cherrywood", "yam"], [0, 67], ["square", "river", "green"],
      ["Everything's a drum if you're brave enough.", "Bom, bom, tikka-tak. That's “good morning”.", "Hamish and I tried a duet. The windows are mended now."],
      ["Good, ringing wood. Knock on it! Hear that?", "birchwood", 6],
      ["Kofi can hear a drum in the woods, and nobody's there.", "“Bom-bom… bom. Who IS that?”", "Drum back", "You drum and it answers! A woodpecker hops out, looking very pleased.", "Creep up quietly", "It's an apple tree dropping apples on a hollow log. Kofi writes it down. “Best tune all year.”"]],
    ["zuri", "Zuri", "Treasure hunter, age 10", lookOf("#5a3420", "#1d1220", "wild", "#c83a8a", "#4a5a3a", KID), ["bottle", "jade", "tooth"], ["oldcoin", "shell", "copper"], [3, 58], ["beach", "woods", "playground"],
      ["I've dug forty holes. I've found thirty-nine holes and a spoon.", "Finders keepers! Unless it's yours. Is it yours?", "Pirates had terrible handwriting. Look at this map!"],
      ["I found TWO, so you can have one. That's the treasure hunter's code.", "oldcoin", 1],
      ["Zuri has a treasure map, and it points to your farm.", "“Ten steps from the door. Can I dig? Please?”", "Dig together", "Clunk! It's Hattie's old lunch box, with a note: “Well done. Now have some lunch.”", "Hide something first", "You bury a shiny button when she isn't looking. She wears it on a string and never takes it off."]],
    ["jojo", "Jojo", "Question asker, age 5", lookOf("#5a3420", "#2a1a1a", "curly", "#5ac0e8", "#e85a8a", KID), ["teddy", "pancakes", "strawberry"], ["bun", "milk", "cherries"], [1, 67], ["playground", "pond", "riverfar"],
      ["Why is the sky up? Why are you tall? Do fish get thirsty?", "I'm five AND A HALF.", "What's your favourite dinosaur? Mine's all of them."],
      ["Why do letters have corners? I saved you some cherries. From Jojo.", "cherries", 5],
      ["Jojo has a very important question.", "“Where does the sun go at night?”", "“To bed, like you”", "Jojo thinks hard. “Then who tucks it in?” You both decide that it's the sea.", "“Let's go and see!”", "You walk to the hill and wave goodbye to it together. “It waved back,” says Jojo. “I saw.”"]],
    ["nia", "Nia", "Bicycle racer", lookOf("#6a4028", "#8a2a4a", "short", "#3ac0a0", "#2a2a3a"), ["pizza", "lemonade", "pineapple"], ["peas", "melon", "peach"], [2, 68], ["square", "school", "beach"],
      ["Downhill is easy. It's stopping that takes practice.", "I've got a bell, two wheels and no brakes. Only joking! Mostly.", "Penn's flat tyre? I've mended it four times."],
      ["I won these at a race. I can't carry them all on the bike!", "melon", 1],
      ["Nia's big race is tomorrow, and her chain has snapped.", "“There isn't another one for miles!”", "Ask Boaz", "He makes a new one out of cave copper. It shines so brightly that she wins by a wheel.", "Use some ribbon", "Pink ribbon! It lasts exactly one race. She comes second and gets twice the cheers."]],
  ]],
  acornlodge: [["#c8a070", "#5a7a3a"], [
    ["bram", "Bram", "Tree planter", lookOf("#d89a70", "#4a2a1a", "beard", "#a83a2a", "#3a4a3a", { hat: true }), ["applewood", "syrup", "maplewood"], ["acorn", "pinecone", "bark"], [3, 67], ["woods", "woodsdeep", "woods"],
      ["Cut one, plant two. That's the rule in these woods.", "I know every tree here by name. That's Susan.", "Quiet, isn't it? Except for Linnet's whistling."],
      ["Pop these in the ground and wait forty years. Or feed them to a squirrel.", "acorn", 10],
      ["Susan, Bram's favourite tree, has lost a branch in the wind.", "“She's a hundred and four. Will she be all right?”", "Wrap her up", "You tie Morag's longest scarf round the trunk. Susan looks very smart.", "Plant her acorns", "Seven acorns in a ring around her. “A family,” says Bram, and blows his nose."]],
    ["sorrel", "Sorrel", "Herb gatherer", lookOf("#c88a5a", "#6a8a4a", "long", "#5a7a4a", "#6a4a3a"), ["truffle", "tonic", "beetcake"], ["mushroom", "clover", "goo"], [2, 67], ["woodsdeep", "woods", "market"],
      ["This one's for coughs. This one's for hiccups. This one's soup.", "Never eat a mushroom unless I've met it first.", "The woods give you things, if you ask nicely."],
      ["All safe ones. I checked each of them twice, and once more for luck.", "mushroom", 5],
      ["Sorrel is stirring something that keeps changing colour.", "“It was meant to be cough mixture. Now it's humming.”", "Add some honey", "It goes gold, stops humming and tastes of summer. Everybody pretends to have a cough.", "Pour it on a flower", "The flower grows as tall as the lodge overnight, and then says “ahem”."]],
    ["linnet", "Linnet", "Bird watcher", lookOf("#f0c090", "#b8862a", "short", "#7a9a5a", "#5a4a3a", { glasses: true }), ["birdhouse", "fanfeather", "trailmix"], ["feather", "berries", "peas"], [0, 77], ["woods", "pond", "woodsdeep"],
      ["Tweet-tiddly-tweet. That means “that's MY worm”.", "Don't move. There's a wren on your hat. No, there isn't. Made you look.", "I've seen a hundred kinds of bird. The hundred-and-first is shy."],
      ["For the birds! Or for you. I won't tell them.", "trailmix", 1],
      ["Linnet has found an egg on the path, still warm.", "“The nest must be close. We've got to be quick!”", "Look up", "There! You climb, holding your breath. The mother bird gives you a very hard look, and then a nod.", "Follow the cheeping", "Three loud beaks in a hedge. You slip the egg in beside them. By Friday there are four."]],
    ["barnaby", "Barnaby", "Bear expert", lookOf("#8a5a3c", "#3a2018", "wild", "#8a6a3a", "#3a3a2a", { beard: true }), ["honeycake", "salmon", "flowerhoney"], ["honey", "berries", "apple"], [1, 77], ["woodsdeep", "woods", "square"],
      ["Bears are just big dogs who like privacy.", "I've never seen a bear here. But they've seen me.", "Somebody ate my sandwiches. I'm choosing to believe it was a bear."],
      ["I left this out for the bears. They left it for you. That's bears for you.", "honey", 2],
      ["Barnaby has found a huge, round footprint.", "“A bear! A real bear! At last!”", "Follow the prints", "They lead to Odile, practising in enormous fluffy slippers. Barnaby laughs until he cries.", "Leave out some honey", "In the morning the jar is empty and washed up, with a flower in it. Barnaby keeps that flower forever."]],
    ["ivy", "Ivy", "Den builder, age 9", lookOf("#d89a70", "#4a2a1a", "long", "#4a8a5a", "#8a5a3a", KID), ["fairyhouse", "basket", "pizza"], ["twigs", "pinecone", "bun"], [3, 77], ["woods", "playground", "woodsdeep"],
      ["The password is “badger”. Forget I said that.", "My den has two rooms and a hedgehog.", "Zuri does the digging and I do the roof. We're a good team."],
      ["Den supplies! In case you ever need to build one in a hurry.", "twigs", 8],
      ["Rain is dripping right through the roof of Ivy's den.", "“My comics are getting wet! Help!”", "Weave in more leaves", "You work side by side until not one drop gets in. You're given your own password.", "Use your hat", "It fits the hole perfectly. Your hair's soaked, but the comics are saved."]],
  ]],
};
// Favourite spots. Everybody gets their own square as close as possible to where they like to be
const HAUNTS = { smiths: [90, 15], square: [84, 26], market: [78, 25], inn: [114, 22], fountain: [123, 26], green: [121, 21], playground: [130, 30], pond: [115, 32], school: [115, 14], tower: [100, 15], ranch: [97, 34], lanewest: [45, 24], laneeast: [57, 21], river: [44, 63], riverfar: [58, 63], lake: [30, 63], beach: [40, 81], pier: [60, 84], woods: [84, 43], woodsdeep: [92, 46] };
const FAMILY_THINGS = [["bed", 1, 2, 2, 2], ["stove", 3, 2], ["sink", 4, 2], ["fire", 5, 2, 2], ["shelf", 7, 2], ["bed", 8, 2, 2, 2], ["table", 1, 6, 2], ["plant", 9, 6]], FAMILY_SPOTS = [[2.4, 4.8], [4.3, 5.3], [6.2, 4.6], [7.6, 5.8], [8.8, 4.7]];
for (const [house, [[wall, rug], who]] of Object.entries(FAMILIES)) {
  ROOMS[house] = { wall, rug, win: [], spots: Object.fromEntries(who.map((p, i) => [p[0], FAMILY_SPOTS[i]])), things: FAMILY_THINGS };
  for (const [id, name, job, look, love, like, [season, day], haunts, lines, letter, [scene, says, a, a2, b, b2]] of who) {
    PEOPLE[id] = { name, job, home: house, look, love, like, haunts, plan: [], lines };
    BIRTHDAYS[id] = [season, day / 9]; LETTERS[id] = [letter]; STORIES[id] = [[scene, says], [a, a2], [b, b2]];
  }
}
// Which squares can you walk to from the village square?
function walkable() {
  const seen = new Set(["88,27"]), q = [[88, 27]];
  for (let i = 0; i < q.length; i++) for (const [a, b] of DIRS) { const x = q[i][0] + a, y = q[i][1] + b, k = key(x, y); if (seen.has(k) || !"gpkds".includes((map[y] || [])[x] || "c") || fixed[k]) continue; seen.add(k); q.push([x, y]); }
  return seen;
}
let showSpots = null;
function settlePeople() {
  if (showSpots) return; const can = walkable(), doors = Object.values(BUILDINGS).map(doorOf), taken = [];
  const free = (x, y) => can.has(key(x, y)) && DIRS.filter(d => can.has(key(x + d[0], y + d[1]))).length > 2 && !doors.some(d => Math.abs(d.x - x) < 2 && y >= d.y && y < d.y + 2);
  Object.values(PEOPLE).forEach(P => P.plan.forEach(p => taken.push([p[1], p[2]])));
  for (const P of Object.values(PEOPLE)) if (P.haunts) P.plan = P.haunts.map((h, i) => {
    const [cx, cy] = HAUNTS[h]; let best = null, d0 = 1e9; for (let y = cy - 9; y <= cy + 9; y++) for (let x = cx - 9; x <= cx + 9; x++) { const d = Math.hypot(x - cx, (y - cy) * 1.2) + hash(x, y) * 1.5; if (d < d0 && free(x, y) && !taken.some(o => Math.abs(o[0] - x) < 2 && Math.abs(o[1] - y) < 2)) { d0 = d; best = [x, y]; } }
    taken.push(best); return [[8, 12, 16][i], ...best];
  });
  // On Harvest Show day the whole valley stands about in the square
  showSpots = []; for (let y = 23; y < 29; y++) for (let x = 74 + y % 2; x < 111; x += 2) if (free(x, y) && Math.hypot(x - STALL.x, y - STALL.y) > 2) showSpots.push([x, y]);
  showSpots.sort((a, b) => Math.abs(a[0] - STALL.x) - Math.abs(b[0] - STALL.x));
}
const livesAt = id => S.mate === id ? "with you" : BUILDINGS[PEOPLE[id].home].name;
// Old farms may have wild things growing where the new paths go
function clearLanes() { const wild = ["tree", "weed", "rock", "log", "stump", "boulder", "forage"]; [...laneSquares, ...DEEP_PATH, ...Array.from({ length: 63 }, (_, i) => [109 + i % 9, 42 + Math.floor(i / 9)]), ...Object.values(PEOPLE).filter(P => P.haunts).flatMap(P => P.plan.map(p => [p[1], p[2]]))].forEach(([x, y]) => { const o = S.objs[key(x, y)]; if (o && wild.includes(o.k)) delete S.objs[key(x, y)]; }); }
