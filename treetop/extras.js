// ===== Extras shared by all three Treetop Island games =====
// (Treetop Island, Treetop Island 2 and Treetop Island 3 all load this one file.)
//   1. Months of the year, and the big celebrations you can decorate your treehouse for
//   2. Choosing which egg to put in a nest box
//
// The functions here use things from each game's own files (like state, say, give and
// rebuildHome). That works because they only run once the whole game has loaded.

// ===== 1. Months and celebrations =====
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTH_DAYS = 2;      // how many days each month lasts on the island (so a whole year is 24 days)

// The months that have a big celebration. Make the decorations at your workbench in that month,
// and they go up all round your treehouse. They come down at the end of the month, and you
// keep them for next year (then they go up all by themselves).
const CELEBRATIONS = [
  { id: "newyear", month: 0, name: "New Year", kit: "New Year decorations", needs: { wood: 2, vine: 3, berry: 3 },
    what: "Rainbow bunting, sparkly lights and a HAPPY NEW YEAR banner. At night there are fireworks over your tree!",
    lights: [0xff5a5a, 0xffd23a, 0x5ad8ff, 0x8aff5a, 0xff7aff], banner: "HAPPY NEW YEAR!", gift: ["berry", 4, "A New Year's breakfast basket of berries is waiting on your deck!"] },
  { id: "valentine", month: 1, name: "Valentine's Day", kit: "Valentine's decorations", needs: { vine: 3, berry: 6 },
    what: "Pink and red hearts hanging all round your railing, and heart-shaped lights",
    lights: [0xff4a7a, 0xff9ac8, 0xffffff], banner: "HAPPY VALENTINE'S DAY", gift: ["berry", 6, "Someone left a heart-shaped basket of berries for you. Your pets, maybe?"] },
  { id: "easter", month: 3, name: "Easter", kit: "Easter decorations", needs: { stick: 3, vine: 2, berry: 4 },
    what: "Painted eggs hidden round your deck, pots of spring flowers, and a little bunny",
    lights: [0xffd23a, 0xa8ff8a, 0xffa8e8, 0x8ad8ff], banner: "HAPPY EASTER", gift: ["meal", 2, "The Easter bunny came in the night! You find 2 chocolate eggs (they count as meals)."] },
  { id: "islandday", month: 6, name: "Island Day", kit: "Island Day flags", needs: { wood: 3, vine: 4 },
    what: "The island's own birthday! Flags on poles, floating balloons and bunting",
    lights: [0x3ad86a, 0xffd23a, 0x3a8aff], banner: "HAPPY ISLAND DAY", gift: ["wood", 4, "Happy Island Day! A crate of wood has washed up for your birthday building."] },
  { id: "halloween", month: 9, name: "Halloween", kit: "Halloween decorations", needs: { wood: 2, vine: 2, berry: 5 },
    what: "Glowing pumpkin lanterns, bats that flap round your tree, and spooky orange and purple lights",
    lights: [0xff8a1a, 0xa04aff, 0x6aff3a], banner: "HAPPY HALLOWEEN", gift: ["berry", 5, "Trick or treat! Someone filled your pumpkin with sweet berries."] },
  { id: "christmas", month: 11, name: "Christmas", kit: "Christmas decorations", needs: { wood: 4, vine: 4, stone: 2 },
    what: "A Christmas tree with a star on top, presents underneath, and twinkly lights all round",
    lights: [0xff3a3a, 0x3ad84a, 0xffd23a, 0x5ab8ff], banner: "MERRY CHRISTMAS", gift: ["meal", 3, "There are presents under the tree! Inside are 3 yummy Christmas dinners."] },
];

function monthOf(day) { return Math.floor((Math.max(1, day) - 1) / MONTH_DAYS) % 12; }
function celebrationFor(day) {
  const m = monthOf(day);
  return CELEBRATIONS.find(function (c) { return c.month === m; }) || null;
}
// The words for the clock at the top: "April (Easter!)"
function monthLabel() {
  const c = celebrationFor(state.day);
  return MONTHS[monthOf(state.day)] + (c ? " (" + c.name + "!)" : "");
}

// ----- What happens each morning -----
// Called by the game at the end of newDay()
function festiveMorning(day) {
  if (!state.festive) state.festive = {};
  const now = celebrationFor(day), before = celebrationFor(day - 1);
  const newMonth = monthOf(day) !== monthOf(day - 1);
  if (newMonth) {
    let words = "It's " + MONTHS[monthOf(day)] + "! ";
    if (before && state.festive[before.id]) words += "Your " + before.name + " decorations are packed away until next year. ";
    if (now && state.festive[now.id]) words += "Out come your " + now.name + " decorations from last year!";
    else if (now) words += "It's " + now.name + " this month! Make " + now.kit + " at your workbench to decorate your treehouse.";
    say(words, 9);
    rebuildHome();
  }
  // A little present each morning while your decorations are up
  if (now && state.festive[now.id] && !newMonth) {
    const [type, count, words] = now.gift;
    give(type, count);
    say(words, 7);
  }
}

// ----- The workbench -----
function festiveBench() {
  const c = celebrationFor(state.day);
  const month = MONTHS[monthOf(state.day)];
  if (!c) {
    // Which celebration comes next?
    let m = monthOf(state.day), next = null;
    for (let n = 1; n <= 12 && !next; n++) next = CELEBRATIONS.find(function (one) { return one.month === (m + n) % 12; });
    return '<h3 class="bench-title">It is ' + month + '. The next celebration is ' + next.name + ', in ' + MONTHS[next.month] + '.</h3>';
  }
  const have = state.festive[c.id];
  const needs = Object.keys(c.needs).map(function (type) {
    return '<span class="' + (state.bag[type] >= c.needs[type] ? "got" : "need") + '">' + ITEMS[type].name + " " + c.needs[type] + "</span>";
  }).join(", ");
  return '<h3 class="bench-title">It is ' + month + ': ' + c.name + '! Decorate your treehouse</h3>' +
    '<button data-festive="1"' + (have || !canPay(c.needs) ? " disabled" : "") + "><b>" + c.kit + "</b>" + (have ? ' <span class="got">(they are up!)</span>' : "") + "<br>" + c.what + "." + (have ? "" : "<br>Needs: " + needs) + "</button>" +
    '<h3 class="bench-title">Things to make</h3>';
}
function makeFestive() {
  const c = celebrationFor(state.day);
  if (!c || state.festive[c.id] || !canPay(c.needs)) return soundNo();
  for (const type in c.needs) state.bag[type] -= c.needs[type];
  state.festive[c.id] = true;
  rebuildHome();
  soundMake();
  drawMake();
  say("You put up your " + c.kit + "! Your treehouse looks amazing. (You keep them, so next year they go up by themselves.)", 7);
  save();
}

// ----- The decorations themselves (3D) -----
let festive = null;      // the decorations up right now: { group, update }
function addFestive() {
  festive = null;
  if (!state.festive) state.festive = {};
  const c = celebrationFor(state.day);
  if (!c || !state.festive[c.id] || !homeModel) return;
  festive = makeDecorations(c);
  homeModel.add(festive.group);
}
function updateFestive(dt) {
  if (festive) festive.update(dt, timeOfDay() > DARK - 0.04 || timeOfDay() < 0.03);
}

// Shapes and colours, made just for the decorations
function festivePaint(hex) { return new THREE.MeshLambertMaterial({ color: hex }); }
function festiveGlow(hex) { return new THREE.MeshBasicMaterial({ color: hex }); }
function festiveMesh(group, shape, material, x, y, z) {
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}
// A banner with words on it, made by drawing on a little canvas
function festiveBanner(words, colour) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 96;
  const g = c.getContext("2d");
  g.fillStyle = "#" + colour.toString(16).padStart(6, "0");
  g.fillRect(0, 0, 512, 96);
  g.fillStyle = "#ffffff";
  g.font = "bold 52px sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(words, 256, 50, 490);
  const texture = new THREE.CanvasTexture(c);
  return new THREE.MeshBasicMaterial({ map: texture });     // (one side only, so the words never show backwards)
}

// Spots round the edge of your deck that are free of other things (as turns round the tree)
const FESTIVE_SPOTS = [0.32, 1.05, 1.95, -0.4, -1.2, -2.0, 2.95];

function makeDecorations(c) {
  const g = new THREE.Group();
  const twinkle = [];            // lights that twinkle
  const spin = [];               // things that sway or flap
  const rail = DECK_R - 0.12, railY = DECK + 1.12;

  // A string of lights all the way round the railing, drooping a little between the posts
  const bulb = new THREE.SphereGeometry(0.075, 6, 5);
  for (let n = 0; n < 72; n++) {
    const a = n * Math.PI * 2 / 72;
    const droop = Math.sin((n % 6) / 6 * Math.PI) * 0.16;
    const material = festiveGlow(c.lights[n % c.lights.length]);
    twinkle.push({ mesh: festiveMesh(g, bulb, material, Math.cos(a) * rail, railY - droop, Math.sin(a) * rail), hex: c.lights[n % c.lights.length], n: n });
  }

  // A banner over the top of the way up (on the east side), on two poles
  const pole = festivePaint(0x8a6238);
  for (const side of [-1.5, 1.5]) festiveMesh(g, new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6), pole, DECK_R - 0.25, DECK + 1.4, side);
  const banner = festiveMesh(g, new THREE.PlaneGeometry(3, 0.55), festiveBanner(c.banner, c.lights[0] === 0xffffff ? 0xff4a7a : c.lights[0]), DECK_R - 0.27, DECK + 2.5, 0);
  banner.rotation.y = -Math.PI / 2;
  // (the back of the banner shows the words the right way round too)
  const back = festiveMesh(g, new THREE.PlaneGeometry(3, 0.55), festiveBanner(c.banner, c.lights[0] === 0xffffff ? 0xff4a7a : c.lights[0]), DECK_R - 0.23, DECK + 2.5, 0);
  back.rotation.y = Math.PI / 2;

  const spot = function (n, far) { const a = FESTIVE_SPOTS[n % FESTIVE_SPOTS.length]; return { x: Math.cos(a) * (far || DECK_R - 0.75), z: Math.sin(a) * (far || DECK_R - 0.75), a: a }; };
  let fireworks = null, bats = null;

  if (c.id === "newyear") {
    // Rainbow pennants hanging from the railing
    for (let n = 0; n < 40; n++) {
      const a = n * Math.PI * 2 / 40 + 0.04;
      const flag = festiveMesh(g, new THREE.ConeGeometry(0.16, 0.36, 3), festivePaint(c.lights[n % c.lights.length]), Math.cos(a) * (rail + 0.05), railY - 0.3, Math.sin(a) * (rail + 0.05));
      flag.rotation.x = Math.PI;
    }
    fireworks = makeFireworks(g);
  }
  if (c.id === "valentine") {
    const heart = new THREE.Shape();
    heart.moveTo(0, -0.25);
    heart.bezierCurveTo(-0.35, 0.02, -0.25, 0.32, 0, 0.16);
    heart.bezierCurveTo(0.25, 0.32, 0.35, 0.02, 0, -0.25);
    const shape = new THREE.ShapeGeometry(heart);
    for (let n = 0; n < 16; n++) {
      const a = n * Math.PI * 2 / 16 + 0.1;
      const h = festiveMesh(g, shape, new THREE.MeshLambertMaterial({ color: n % 2 ? 0xff3a6a : 0xff9ac8, side: THREE.DoubleSide }), Math.cos(a) * (rail + 0.12), railY - 0.42, Math.sin(a) * (rail + 0.12));
      h.rotation.y = Math.PI / 2 - a;
      spin.push({ mesh: h, sway: 0.25, speed: 1.4, n: n });
    }
    // A big glowing heart above the banner
    const big = festiveMesh(g, shape, festiveGlow(0xff4a7a), DECK_R - 0.3, DECK + 3.3, 0);
    big.scale.set(2.2, 2.2, 2.2);
    big.rotation.y = -Math.PI / 2;
    const bigBack = festiveMesh(g, shape, festiveGlow(0xff4a7a), DECK_R - 0.32, DECK + 3.3, 0);
    bigBack.scale.set(2.2, 2.2, 2.2);
    bigBack.rotation.y = Math.PI / 2;
  }
  if (c.id === "easter") {
    const egg = new THREE.SphereGeometry(0.16, 10, 8);
    const colours = [0xff7ab8, 0x7ad8ff, 0xffe04a, 0xa8ff7a, 0xc88aff, 0xff9a4a];
    for (let n = 0; n < 7; n++) {
      const s = spot(n);
      for (let k = 0; k < 3; k++) {
        const e = festiveMesh(g, egg, festivePaint(colours[(n + k) % colours.length]), s.x + Math.cos(k * 2.1) * 0.25, DECK + 0.2, s.z + Math.sin(k * 2.1) * 0.25);
        e.scale.y = 1.35;
        festiveMesh(g, new THREE.TorusGeometry(0.155, 0.025, 4, 12), festivePaint(0xffffff), e.position.x, DECK + 0.2, e.position.z).rotation.x = Math.PI / 2;
      }
    }
    // Pots of spring flowers on the railing
    for (let n = 0; n < 12; n++) {
      const a = n * Math.PI * 2 / 12 + 0.26;
      festiveMesh(g, new THREE.SphereGeometry(0.11, 6, 5), festivePaint(colours[n % colours.length]), Math.cos(a) * rail, railY + 0.08, Math.sin(a) * rail);
    }
    // A little bunny, sitting by the banner
    const b = new THREE.Group();
    b.position.set(DECK_R - 1.1, DECK, 1.1);
    b.rotation.y = -Math.PI / 2;
    const fur = festivePaint(0xf4f0ea);
    festiveMesh(b, new THREE.SphereGeometry(0.3, 10, 8), fur, 0, 0.3, 0).scale.y = 1.1;
    festiveMesh(b, new THREE.SphereGeometry(0.2, 10, 8), fur, 0, 0.68, 0.12);
    for (const s of [-0.08, 0.08]) {
      const ear = festiveMesh(b, new THREE.SphereGeometry(0.06, 6, 5), fur, s, 0.98, 0.1);
      ear.scale.y = 3;
      spin.push({ mesh: ear, sway: 0.2, speed: 3, n: s * 30 });
    }
    festiveMesh(b, new THREE.SphereGeometry(0.03, 5, 4), festivePaint(0xff8ab0), 0, 0.68, 0.32);
    festiveMesh(b, new THREE.SphereGeometry(0.09, 6, 5), festivePaint(0xffffff), 0, 0.28, -0.3);
    g.add(b);
  }
  if (c.id === "islandday") {
    // Flags on tall poles round the deck
    for (let n = 0; n < 6; n++) {
      const s = spot(n, DECK_R - 0.35);
      festiveMesh(g, new THREE.CylinderGeometry(0.05, 0.05, 3, 6), festivePaint(0xdadada), s.x, DECK + 1.5, s.z);
      const flag = festiveMesh(g, new THREE.PlaneGeometry(0.9, 0.55), new THREE.MeshLambertMaterial({ color: c.lights[n % 3], side: THREE.DoubleSide }), s.x, DECK + 2.7, s.z);
      flag.geometry.translate(0.45, 0, 0);
      spin.push({ mesh: flag, sway: 0.5, speed: 2.2, n: n, turn: s.a });
    }
    // Balloons floating up on strings
    for (let n = 0; n < 9; n++) {
      const a = n * Math.PI * 2 / 9 + 0.5;
      const x = Math.cos(a) * rail, z = Math.sin(a) * rail;
      festiveMesh(g, new THREE.CylinderGeometry(0.01, 0.01, 1.4, 3), festivePaint(0xffffff), x, railY + 0.7, z);
      const balloon = festiveMesh(g, new THREE.SphereGeometry(0.3, 10, 8), festivePaint([0xff4a4a, 0xffd23a, 0x4a8aff, 0x4ad86a, 0xff7ad8][n % 5]), x, railY + 1.6, z);
      balloon.scale.y = 1.2;
      spin.push({ mesh: balloon, bob: true, n: n, y: railY + 1.6 });
    }
  }
  if (c.id === "halloween") {
    // Pumpkin lanterns round the deck, with glowing faces
    for (let n = 0; n < 7; n++) {
      const s = spot(n);
      const p = new THREE.Group();
      p.position.set(s.x, DECK, s.z);
      p.rotation.y = Math.atan2(s.x, s.z) + Math.PI;     // (the face looks in at the middle of the deck)
      const body = festiveMesh(p, new THREE.SphereGeometry(0.38, 12, 8), festivePaint(0xff8a1a), 0, 0.32, 0);
      body.scale.y = 0.8;
      festiveMesh(p, new THREE.CylinderGeometry(0.04, 0.06, 0.18, 5), festivePaint(0x3a6a2a), 0, 0.68, 0);
      const face = festiveGlow(0xffe04a);
      for (const side of [-0.13, 0.13]) festiveMesh(p, new THREE.ConeGeometry(0.07, 0.1, 3), face, side, 0.4, 0.34).rotation.x = -0.2;
      festiveMesh(p, new THREE.BoxGeometry(0.28, 0.06, 0.05), face, 0, 0.22, 0.34);
      g.add(p);
    }
    // Bats flying round the tree
    bats = [];
    const wing = new THREE.Shape();
    wing.moveTo(0, 0); wing.lineTo(0.5, 0.18); wing.lineTo(0.42, 0.02); wing.lineTo(0.3, 0.08); wing.lineTo(0.2, -0.04); wing.lineTo(0, 0);
    const wingShape = new THREE.ShapeGeometry(wing);
    const black = new THREE.MeshLambertMaterial({ color: 0x1a1420, side: THREE.DoubleSide });
    for (let n = 0; n < 6; n++) {
      const bat = new THREE.Group();
      festiveMesh(bat, new THREE.SphereGeometry(0.1, 6, 5), black, 0, 0, 0);
      const left = festiveMesh(bat, wingShape, black, 0, 0, 0);
      const right = festiveMesh(bat, wingShape, black, 0, 0, 0);
      right.scale.x = -1;
      g.add(bat);
      bats.push({ group: bat, left: left, right: right, n: n });
    }
  }
  if (c.id === "christmas") {
    // A Christmas tree with a star, baubles and presents
    const s = spot(3, DECK_R - 1.3);
    const tree = new THREE.Group();
    tree.position.set(s.x, DECK, s.z);
    festiveMesh(tree, new THREE.CylinderGeometry(0.1, 0.12, 0.4, 6), festivePaint(0x6a4428), 0, 0.2, 0);
    for (let n = 0; n < 3; n++) festiveMesh(tree, new THREE.ConeGeometry(0.85 - n * 0.22, 0.95, 10), festivePaint(0x1f7a3a), 0, 0.75 + n * 0.55, 0);
    const star = festiveMesh(tree, new THREE.OctahedronGeometry(0.17), festiveGlow(0xffe04a), 0, 2.45, 0);
    spin.push({ mesh: star, turnSpeed: 1.5 });
    for (let n = 0; n < 12; n++) {
      const h = 0.55 + (n % 4) * 0.42, r = 0.75 - (n % 4) * 0.17, a = n * 2.4;
      twinkle.push({ mesh: festiveMesh(tree, new THREE.SphereGeometry(0.06, 6, 5), festiveGlow(c.lights[n % 4]), Math.cos(a) * r, h, Math.sin(a) * r), hex: c.lights[n % 4], n: n * 7 });
    }
    for (let n = 0; n < 4; n++) {
      const a = n * 1.6 + 0.4;
      const size = 0.25 + (n % 2) * 0.1;
      festiveMesh(tree, new THREE.BoxGeometry(size, size, size), festivePaint([0xd83a3a, 0x3a7ad8, 0xffd23a, 0x9a4ad8][n]), Math.cos(a) * 0.95, size / 2, Math.sin(a) * 0.95);
      festiveMesh(tree, new THREE.BoxGeometry(size + 0.02, size + 0.02, 0.05), festivePaint(0xffffff), Math.cos(a) * 0.95, size / 2, Math.sin(a) * 0.95);
    }
    g.add(tree);
    // Red bows on the railing
    for (let n = 0; n < 10; n++) {
      const a = n * Math.PI * 2 / 10 + 0.3;
      festiveMesh(g, new THREE.TorusGeometry(0.1, 0.035, 5, 10), festivePaint(0xd82a2a), Math.cos(a) * (rail + 0.08), railY - 0.12, Math.sin(a) * (rail + 0.08)).rotation.y = Math.PI / 2 - a;
    }
  }

  // Make everything move: twinkling lights, swaying hearts and flags, bats and fireworks
  let time = 0;
  function update(dt, night) {
    time += dt;
    for (const t of twinkle) {
      const on = Math.sin(time * 3 + t.n * 1.7) > -0.3;
      t.mesh.material.color.setHex(on ? t.hex : 0x333333);
    }
    for (const s of spin) {
      if (s.turnSpeed) s.mesh.rotation.y = time * s.turnSpeed;
      else if (s.bob) s.mesh.position.y = s.y + Math.sin(time * 1.3 + s.n) * 0.12;
      else if (s.turn !== undefined) s.mesh.rotation.y = -s.turn + Math.sin(time * s.speed + s.n) * s.sway;
      else s.mesh.rotation.z = Math.sin(time * s.speed + s.n) * s.sway;
    }
    if (bats) {
      for (const b of bats) {
        const a = time * 0.7 + b.n * 1.05;
        const far = 7 + Math.sin(time * 0.5 + b.n) * 1.5;
        b.group.position.set(Math.cos(a) * far, DECK + 4 + Math.sin(time * 1.3 + b.n * 2) * 1.2, Math.sin(a) * far);
        b.group.rotation.y = -a;
        const flap = Math.sin(time * 14 + b.n) * 0.7;
        b.left.rotation.y = flap;
        b.right.rotation.y = -flap;
      }
    }
    if (fireworks) fireworks(dt, night);
  }
  return { group: g, update: update };
}

// Fireworks: bursts of coloured sparks high above your tree, only at night
function makeFireworks(g) {
  const bursts = [];
  const sparks = 60;
  for (let n = 0; n < 3; n++) {
    const positions = new Float32Array(sparks * 3);
    const shape = new THREE.BufferGeometry();
    shape.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: 0xffffff, size: 0.7, transparent: true, depthWrite: false });
    const points = new THREE.Points(shape, material);
    points.visible = false;
    points.frustumCulled = false;
    g.add(points);
    const dirs = [];
    for (let k = 0; k < sparks; k++) {
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      dirs.push([Math.cos(a) * r, u, Math.sin(a) * r]);
    }
    bursts.push({ points: points, dirs: dirs, t: n * 1.1, x: 0, y: 0, z: 0 });
  }
  const colours = [0xff5a5a, 0xffd23a, 0x5ad8ff, 0x8aff5a, 0xff7aff, 0xffffff];
  return function (dt, night) {
    for (const b of bursts) {
      b.t -= dt;
      if (b.t <= 0) {
        b.t = 2.4 + Math.random() * 1.5;
        b.x = Math.random() * 30 - 15; b.y = DECK + 26 + Math.random() * 12; b.z = Math.random() * 30 - 15;
        b.points.material.color.setHex(colours[Math.floor(Math.random() * colours.length)]);
        if (night) sound(function () { playNoise(0, 0.5, 1500, 100, 0.12); });
      }
      const age = 2.4 - b.t;            // how long since it went bang
      b.points.visible = night && age < 2;
      if (!b.points.visible) continue;
      const spread = Math.min(age, 1.2) * 7;
      const p = b.points.geometry.attributes.position;
      b.dirs.forEach(function (d, k) {
        p.setXYZ(k, b.x + d[0] * spread, b.y + d[1] * spread - age * age * 1.2, b.z + d[2] * spread);
      });
      p.needsUpdate = true;
      b.points.material.opacity = Math.max(0, 1 - age / 2);
    }
  };
}

// ===== 2. Choosing which egg to put in a nest box =====
// The eggs in your bag that could hatch (skipping kinds you have enough of already)
function eggChoices() {
  if (raptorCount() >= MAX_PETS) return [];
  return EGG_ORDER.filter(function (type) { return state.bag[type] > 0 && kindCount(eggKind(type)) < PET_KINDS[eggKind(type)].max; });
}
// What the hint says at a nest box
function eggOfferWords(place) {
  const list = eggChoices();
  return list.length > 1 ? "Choose which egg to put in " + place + " (you have " + list.length + " kinds)" : "Put your " + eggWords(list[0]) + " in " + place;
}
// If you have more than one kind of egg, a window pops up so you can pick one
let eggChosen = null;
function chooseEgg(done) {
  const list = eggChoices();
  if (!list.length) return;
  if (list.length === 1) return done(list[0]);
  eggChosen = done;
  mode = "eggs";
  for (const code in keys) keys[code] = false;
  document.getElementById("egg-list").innerHTML = list.map(function (type, n) {
    const kind = PET_KINDS[eggKind(type)];
    const words = eggWords(type);
    return '<button data-egg="' + type + '"><b>' + (n + 1) + ". " + words.charAt(0).toUpperCase() + words.slice(1) + "</b> (you have " + state.bag[type] + ")<br>When it grows up: " + kind.power.charAt(0).toLowerCase() + kind.power.slice(1) + "</button>";
  }).join("");
  document.getElementById("eggs").hidden = false;
  if (document.exitPointerLock) document.exitPointerLock();
}
function pickEgg(type) {
  document.getElementById("eggs").hidden = true;
  mode = "play";
  const done = eggChosen;
  eggChosen = null;
  if (document.activeElement) document.activeElement.blur();
  if (type && done) done(type);
}
document.getElementById("egg-list").addEventListener("click", function (e) {
  const button = e.target.closest("button");
  if (button) pickEgg(button.dataset.egg);
});
document.getElementById("egg-cancel").addEventListener("click", function () { pickEgg(null); });
// Number keys pick an egg, and Escape (or E) closes the window.
// (This runs before the game's own keys, and stops them, so E doesn't open the window again.)
window.addEventListener("keydown", function (e) {
  if (mode !== "eggs") return;
  e.stopImmediatePropagation();
  if (e.code === "Escape" || e.code === "KeyE") return pickEgg(null);
  const digit = /^(Digit|Numpad)([1-9])$/.exec(e.code);
  const n = digit ? Number(digit[2]) - 1 : -1;
  const buttons = document.querySelectorAll("#egg-list button");
  if (n >= 0 && n < buttons.length) pickEgg(buttons[n].dataset.egg);
});
