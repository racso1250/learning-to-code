// Treetop Island 3: Lost Park Main Street.
// The old park's grand avenue: shops and restaurants on both sides, lamp posts with banners, a fountain
// plaza, and the glass Discovery Dome, all leading up to the Lost Park gateway. The monorail runs right
// over the top. It's been empty for years, and vines are growing up the walls... but some things still work!

const FUN_FACTS = [
  "DID YOU KNOW? Quetzalcoatlus was as tall as a giraffe, and its wings were as wide as a small aeroplane's.",
  "DID YOU KNOW? Titanosaurs like Argentinosaurus could weigh as much as 10 elephants.",
  "DID YOU KNOW? Velociraptor was only about the size of a turkey, and it was covered in feathers.",
  "DID YOU KNOW? Therizinosaurus had claws nearly a metre long, but it probably used them to pull down branches to eat.",
  "DID YOU KNOW? Stegosaurus's brain was about the size of a lemon.",
  "DID YOU KNOW? Triceratops's frill may have been for showing off, like a peacock's tail.",
  "DID YOU KNOW? A Tyrannosaurus rex tooth could be as long as a banana.",
  "DID YOU KNOW? Pterosaurs weren't dinosaurs: they were their flying cousins.",
  "DID YOU KNOW? Birds ARE dinosaurs! The pigeon in the park is a distant cousin of the T. rex.",
  "DID YOU KNOW? Utahraptor was the biggest raptor, about 6 metres long.",
  "DID YOU KNOW? Spinosaurus probably spent lots of its time in the water, catching fish.",
];

const mainStreet = (function () {
  const g = new THREE.Group();
  g.rotation.y = -PARK_ARM.a;          // (so a child at (r, y, c) sits at parkSpot(r, c))
  const Y = MAIN_ST.y, M = MAIN_ST;
  const len = M.r1 - M.r0 + 8, mid = (M.r0 + M.r1) / 2;
  const pave = paint(0xc8bca0), kerb = paint(0x9a9080), vine = paint(0x3a7a2a), dark = paint(0x1a2228);
  // The avenue: a wide paved walk, with kerbs and cracks
  box(g, pave, len, 0.14, M.w, mid, Y + 0.07, M.c);
  for (const s of [-1, 1]) box(g, kerb, len, 0.3, 0.4, mid, Y + 0.15, M.c + s * (M.w / 2 + 0.2));
  box(g, pave, len, 0.12, 6, mid, Y + 0.06, M.c - (M.w / 2 + 3.4));
  box(g, pave, len, 0.12, 6, mid, Y + 0.06, M.c + (M.w / 2 + 3.4));
  for (let k = 0; k < 10; k++) box(g, dark, 1.4 + (k % 3), 0.02, 0.06, M.r0 + 4 + k * 6.3, Y + 0.15, M.c - 4 + (k * 37 % 9)).rotation.y = k;
  // The plaza in the middle, with a fountain and a statue of a Brachiosaurus
  piece(g, new THREE.CylinderGeometry(MAIN_PLAZA.rad, MAIN_PLAZA.rad, 0.16, 28), pave, MAIN_PLAZA.r, Y + 0.08, MAIN_PLAZA.c);
  piece(g, new THREE.CylinderGeometry(4.2, 4.6, 0.9, 20), paint(0xb8b0a0), MAIN_PLAZA.r, Y + 0.5, MAIN_PLAZA.c);
  piece(g, new THREE.CylinderGeometry(3.9, 3.9, 0.1, 20), new THREE.MeshPhongMaterial({ color: 0x4a9a7a, shininess: 100 }), MAIN_PLAZA.r, Y + 0.85, MAIN_PLAZA.c);
  const statue = makeDino("brach");
  statue.group.traverse(function (p) { if (p.isMesh) p.material = paint(0xa8a090); });
  statue.group.scale.setScalar(0.22);
  statue.group.position.set(MAIN_PLAZA.r, Y + 0.9, MAIN_PLAZA.c);
  statue.group.rotation.y = Math.PI / 2;
  g.add(statue.group);
  for (let k = 0; k < 5; k++) box(g, vine, 0.6, 0.15, 0.25, MAIN_PLAZA.r + Math.cos(k * 1.3) * 4.4, Y + 0.95, MAIN_PLAZA.c + Math.sin(k * 1.3) * 4.4).rotation.y = k;
  // Lamp posts with hanging banners down both sides (a couple have fallen over)
  const banner = function (colour) {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 160;
    const pen = c.getContext("2d");
    pen.fillStyle = colour; pen.fillRect(0, 0, 64, 160);
    pen.fillStyle = "#ffd23a"; pen.font = "bold 18px sans-serif"; pen.textAlign = "center";
    pen.fillText("LOST", 32, 60); pen.fillText("PARK", 32, 84);
    pen.beginPath(); pen.arc(32, 120, 14, 0, Math.PI * 2); pen.fill();
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide });
  };
  const banners = [banner("#a8302a"), banner("#2a5a8a")];
  let n = 0;
  for (let r = M.r0; r <= M.r1; r += 10) {
    for (const s of [-1, 1]) {
      const lamp = new THREE.Group();
      lamp.position.set(r, Y, M.c + s * (M.w / 2 + 0.8));
      post(lamp, paint(0x2a3a2a), 0.12, 0.12, 5, 0, 2.5, 0);
      ball(lamp, bright(0xfff0c8), 0.3, 0.35, 0.3, 0, 5.2, 0);
      const flag = piece(lamp, new THREE.PlaneGeometry(0.8, 2), banners[n % 2], 0, 3.6, -s * 0.5);
      flag.rotation.y = Math.PI / 2;
      if (n % 7 === 3) { lamp.rotation.x = s * 1.2; lamp.position.y += 0.2; }        // (knocked over long ago)
      g.add(lamp);
      n++;
    }
  }
  // The shops and restaurants
  const sign = function (words, colour) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 96;
    const pen = c.getContext("2d");
    pen.fillStyle = "#f4ead0"; pen.fillRect(0, 0, 512, 96);
    pen.fillStyle = "#" + new THREE.Color(colour).multiplyScalar(0.7).getHexString();
    pen.font = "bold 50px sans-serif"; pen.textAlign = "center";
    pen.fillText(words, 256, 66);
    pen.fillStyle = "rgba(90, 70, 40, 0.35)";                 // (faded and stained)
    for (let k = 0; k < 14; k++) pen.fillRect(k * 38, 0, 4, 20 + (k * 31) % 70);
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide });
  };
  for (const shop of MAIN_SHOPS) {
    const c = shopC(shop.side), front = c - shop.side * 5;
    box(g, paint(shop.colour), 12, 6, 10, shop.r, Y + 3, c);
    box(g, paint(0xf0e8d8), 12.6, 0.6, 10.6, shop.r, Y + 6.2, c);
    box(g, new THREE.MeshPhongMaterial({ color: 0x6a9ab0, shininess: 80 }), 8, 2.6, 0.1, shop.r, Y + 1.7, front - shop.side * 0.05);
    box(g, dark, 1.6, 1.4, 0.12, shop.r + 2.4, Y + 1.5, front - shop.side * 0.08);      // (a broken window pane)
    box(g, paint(0x4a3a2a), 1.4, 2.4, 0.12, shop.r - 4.5, Y + 1.2, front - shop.side * 0.06);
    const s = piece(g, new THREE.PlaneGeometry(10, 1.8), sign(shop.name, shop.colour), shop.r, Y + 4.4, front - shop.side * 0.1);
    s.rotation.y = shop.side > 0 ? Math.PI : 0;          // (facing the street)
    const awning = box(g, paint(shop.side > 0 ? 0xf0f0f0 : 0xe84a3a), 9, 0.1, 1.8, shop.r, Y + 3.2, front - shop.side * 0.9);
    awning.rotation.x = -shop.side * 0.3;
    // Vines creeping up the walls
    for (let k = 0; k < 4; k++) box(g, vine, 0.5 + (k % 2) * 0.4, 2 + k * 0.7, 0.15, shop.r - 5 + k * 3.1, Y + 1 + k * 0.35, front - shop.side * 0.12);
  }
  // The Discovery Dome: a big glass dome on a ring of concrete, with a sign over the door
  const dc = M.c + DISCOVERY_DOME.side * (M.w / 2 + DISCOVERY_DOME.rad + 1);
  piece(g, new THREE.CylinderGeometry(DISCOVERY_DOME.rad + 0.4, DISCOVERY_DOME.rad + 0.6, 1.2, 28), paint(0xd8d4c8), DISCOVERY_DOME.r, Y + 0.6, dc);
  piece(g, new THREE.SphereGeometry(DISCOVERY_DOME.rad, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xa8d8e8, transparent: true, opacity: 0.45, shininess: 140, side: THREE.DoubleSide, depthWrite: false }), DISCOVERY_DOME.r, Y + 1.2, dc);
  for (let k = 0; k < 8; k++) {
    const rib = piece(g, new THREE.TorusGeometry(DISCOVERY_DOME.rad, 0.08, 4, 20, Math.PI), paint(0xd8d8d8), DISCOVERY_DOME.r, Y + 1.2, dc);
    rib.rotation.y = k * Math.PI / 8;
  }
  const domeSkeleton = makeDino("rex");
  domeSkeleton.group.traverse(function (p) { if (p.isMesh) p.material = paint(0xe8e0c8); });
  domeSkeleton.group.scale.setScalar(0.6);
  domeSkeleton.group.position.set(DISCOVERY_DOME.r, Y + 1.2, dc);
  g.add(domeSkeleton.group);
  const doorC = dc - DISCOVERY_DOME.side * (DISCOVERY_DOME.rad + 0.2);
  const ds = piece(g, new THREE.PlaneGeometry(9, 1.6), sign("DISCOVERY DOME", 0x2a6a9a), DISCOVERY_DOME.r, Y + 3.6, doorC - DISCOVERY_DOME.side * 0.6);
  ds.rotation.y = DISCOVERY_DOME.side > 0 ? Math.PI : 0;
  for (const s of [-1, 1]) post(g, paint(0xd8d4c8), 0.3, 0.3, 4.4, DISCOVERY_DOME.r + s * 4.6, Y + 2.2, doorC - DISCOVERY_DOME.side * 0.6);
  // A big welcome arch at the island end of the street
  for (const s of [-1, 1]) box(g, paint(0x9a8a6a), 1.4, 7, 1.4, M.r0 - 4, Y + 3.5, M.c + s * 8);
  const arch = piece(g, new THREE.PlaneGeometry(16, 2.2), sign("MAIN STREET", 0x6a4a2a), M.r0 - 4.8, Y + 6.2, M.c);
  arch.rotation.y = -Math.PI / 2;
  const arch2 = piece(g, new THREE.PlaneGeometry(16, 2.2), sign("MAIN STREET", 0x6a4a2a), M.r0 - 3.2, Y + 6.2, M.c);
  arch2.rotation.y = Math.PI / 2;
  box(g, paint(0x7a5a3a), 0.6, 2.4, 16.6, M.r0 - 4, Y + 6.2, M.c);
  // A rusty filing cabinet by the Discovery Dome's door (the old park files are inside!)
  const cab = new THREE.Group();
  cab.position.set(DISCOVERY_DOME.r + 6, Y, doorC - DISCOVERY_DOME.side * 1.2);
  box(cab, paint(0x7a8088), 0.9, 1.6, 0.7, 0, 0.8, 0);
  for (let k = 0; k < 3; k++) box(cab, paint(0x5a6068), 0.8, 0.4, 0.05, 0, 0.35 + k * 0.5, -DISCOVERY_DOME.side * 0.36);
  g.add(cab);
  shade(g);
  scene.add(g);
  return g;
})();

// ----- What E does on Main Street -----
// A spot in front of a shop's door (on the street side)
function shopFront(shop) {
  return parkSpot(shop.r, shopC(shop.side) - shop.side * 6.2);
}
function mainStreetOffers(offer) {
  // In the Metal Dome: its hologram computer tells you all about your adventures
  if (me.up && state.built.dome) {
    const room = roomAt(me.x, me.z);
    if (room && room.id === "dome") offer(gap(me, { x: HOME.x + room.x, z: HOME.z + room.z }), 2, "Use the hologram computer", function () {
      sound(function () { for (let k = 0; k < 4; k++) playTone(k * 0.12, 0.12, 880 + k * 220, 880 + k * 220, 0.05); });
      const seen = Object.keys(state.seen || {}).length;
      say("BLEEP! The hologram glows: \"DAY " + state.day + " ON THE ISLAND. KINDS OF DINOSAUR SEEN: " + seen + ". PETS: " + state.pets.length + ". HYBRIDS MADE: " + ((state.hybrids || []).length) + ". DINOSAURS IN DINOVILLE: " + Object.values(state.mainland || {}).reduce(function (a, b) { return a + b; }, 0) + ". KEEP EXPLORING!\"", 8);
    });
  }
  // The Metal Dome's teleporter: beam down to the ground, or back up again
  if (state.built.dome) {
    const room = ROOMS_UP.find(function (r) { return r.id === "dome"; });
    const up = roomSpot(room, 0, roomHut(room) - 2), down = domeGroundPad();
    if (me.up && roomAt(me.x, me.z) === room) offer(gap(me, { x: HOME.x + up.x, z: HOME.z + up.z }), 1.4, "Step onto the teleporter: beam down to the ground", function () {
      me.up = false; me.grand = false; me.high = false; me.tower = false;
      me.x = down.x; me.z = down.z + 1.6;
      beamSound();
      say("ZZZWOOP! A column of blue light, a tingle all over... and you're standing on the ground below the Metal Dome!", 4);
    });
    if (!me.up && !me.under) offer(gap(me, down), 1.4, "Step onto the teleporter: beam up into the Metal Dome", function () {
      me.up = true; me.grand = false; me.high = false; me.tower = false;
      me.x = HOME.x + up.x; me.z = HOME.z + up.z;
      beamSound();
      say("ZZZWOOP! Blue light fizzes all round you... and you're up inside the Metal Dome!", 4);
    });
  }
  if (me.up || !onMainStreet(me.x, me.z)) return;
  for (const shop of MAIN_SHOPS) {
    const spot = shopFront(shop);
    const far = gap(me, spot);
    if (shop.what === "food") offer(far, 2.4, "An old vending machine is still humming! Press the button", function () {
      if (state.vendDay === state.day) return say("Clunk. Nothing comes out. The machine only has one meal left in it each day. Come back tomorrow!", 4);
      state.vendDay = state.day;
      give("meal", 1);
      sound(function () { playTone(0, 0.1, 800, 800, 0.08); playNoise(0.2, 0.3, 400, 150, 0.2); });
      say("Whirr... clunk! A " + (shop.name === "DINO BITES" ? "Dino Bites Bronto Burger" : "Fossil Grill Volcano Wrap") + " drops out of the old machine, still in its box. It's just about warm. Cooked meal +1", 5);
    });
    else if (shop.what === "gifts") offer(far, 2.4, state.giftShop ? "Look round the gift shop" : "Search the old gift shop", function () {
      if (state.giftShop) return say("Dusty shelves of toy dinosaurs, faded T-shirts, and a rack of postcards that say WISH YOU WERE HERE (BUT NOT EATEN).", 5);
      state.giftShop = true;
      give("scrap", 2);
      give("wire", 1);
      sound(playJingle);
      say("Behind the counter you find a box of old souvenir keyrings (scrap metal +2) and a coil of wire from the till (electrical wire +1). And a plush T. rex that squeaks when you squeeze it!", 6);
    });
    else if (shop.what === "coffee") offer(far, 2.4, "Peek into Raptor Roast Coffee", function () {
      say("The coffee machine is covered in cobwebs, and a sign on the counter says \"TRY OUR NEW RAPTOR ROAST: SO STRONG IT BITES BACK!\"", 5);
    });
    else if (shop.what === "arcade") offer(far, 2.4, "Play DINO DASH on the old arcade machine", function () {
      const score = 1000 + Math.floor(Math.random() * 90) * 100;
      const best = state.arcadeBest || 0;
      state.arcadeBest = Math.max(best, score);
      sound(function () { for (let k = 0; k < 6; k++) playTone(k * 0.1, 0.1, 400 + k * 150, 400 + k * 150, 0.06); });
      say("Bleep bloop! The screen flickers on. You jump over cacti as a little pixel T. rex... SCORE: " + score + "! " + (score > best ? "That's your best ever!" : "Your best is " + best + "."), 5);
    });
  }
  const cabinet = parkSpot(DISCOVERY_DOME.r + 6, MAIN_ST.c + DISCOVERY_DOME.side * (MAIN_ST.w / 2 - 0.4));
  offer(gap(me, cabinet), 2.2, state.gotFiles ? "An empty filing cabinet" : "Search the old filing cabinet", function () {
    if (state.gotFiles) return say("Just cobwebs and a squashed spider now. You already have the old park files.", 3);
    state.gotFiles = true;
    give("files", 1);
    sound(function () { playNoise(0, 0.5, 900, 300, 0.25); playTone(0.6, 0.3, 660, 880, 0.08); });
    say("Creeeak... the bottom drawer squeaks open. Inside is a thick folder stamped TOP SECRET: OLD PARK FILES! It's full of plans for the park's machines. Take it to your workbench: it'll make a brilliant upgrade!", 7);
  });
  const dome = parkSpot(DISCOVERY_DOME.r, MAIN_ST.c + DISCOVERY_DOME.side * (MAIN_ST.w / 2 + 1.2));
  offer(gap(me, dome), 3, "Read the exhibits at the Discovery Dome", function () {
    state.factN = ((state.factN || 0) + 1) % FUN_FACTS.length;
    say("A screen flickers into life beside the giant T. rex skeleton: " + FUN_FACTS[state.factN], 7);
  });
}

function beamSound() {
  sound(function () { playTone(0, 0.6, 200, 1600, 0.08); playNoise(0.1, 0.5, 3000, 1500, 0.1); playTone(0.5, 0.3, 1600, 2400, 0.05); });
}
