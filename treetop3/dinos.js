// Treetop Island: the dinosaurs.
// Every dinosaur belongs to a herd (in data.js), and the herd says how it behaves:
// shy ones run away, grumpy ones charge, thieves steal food, spitters spit, and hunters hunt.
// Your own raptors follow you about, and pterosaurs circle high above, waiting for a chance to swoop.

const dinos = [];       // { kind, herd, x, z, y, yaw, mood, goal, wait, hp, model, sign ... }
const spits = [];       // blobs of spit flying through the air
const rollDino = seeded(99);

function makeDinos() {
  for (const herd of HERDS) {
    for (let n = 0; n < herd.count; n++) {
      const spot = landSpot(herd.at, rollDino);
      dinos.push({ kind: herd.kind, herd: herd, x: spot.x, z: spot.z, y: groundAt(spot.x, spot.z), yaw: rollDino() * 6, mood: "roam", goal: null, wait: rollDino() * 4, hp: herd.hp || 2, stun: 0, fleeUntil: 0, fear: null, biteAt: 0, warn: 0, moving: 0, model: null, sign: null, id: dinos.length });
    }
  }
}

// A random dry spot inside a round place
function landSpot(place, roll) {
  for (let tries = 0; tries < 40; tries++) {
    const angle = roll() * 6.283;
    const far = Math.sqrt(roll()) * place.r;
    const x = place.x + Math.cos(angle) * far;
    const z = place.z + Math.sin(angle) * far;
    if (groundAt(x, z) > 0.8 && !blockedAt(x, z, 1)) return { x: x, z: z };
  }
  return { x: place.x, z: place.z };
}

// Turn towards a spot and walk at it. Dinosaurs won't go into deep water. Gives back how far away it still is.
function stepTo(d, x, z, speed, dt) {
  const dx = x - d.x;
  const dz = z - d.z;
  const far = Math.hypot(dx, dz);
  if (far < 0.05) return far;
  let turn = Math.atan2(-dx, -dz) - d.yaw;
  while (turn > Math.PI) turn -= Math.PI * 2;
  while (turn < -Math.PI) turn += Math.PI * 2;
  d.yaw += clamp(turn, -4 * dt, 4 * dt);
  const step = Math.min(far, speed * dt);
  let nx = d.x + dx / far * step;
  let nz = d.z + dz / far * step;
  if (groundAt(nx, nz) < -0.9) return far;      // the water is too deep
  if (blockedAt(nx, nz, 0.5)) {
    // An old wall is in the way: slide along it if it can
    if (!blockedAt(nx, d.z, 0.5)) nz = d.z;
    else if (!blockedAt(d.x, nz, 0.5)) nx = d.x;
    else return far;
  }
  d.x = nx;
  d.z = nz;
  d.moving = speed;
  return far - step;
}

// Wander about inside the herd's home
// ----- Decorations that keep dinosaurs away from your treehouse -----
const KEEP_FAR = 60;          // how far from your tree they keep away
const BIG_HUNTERS = ["rex", "allo", "carno", "spino", "nanuq", "cerato"];
// Does one of your decorations keep this dinosaur away from your tree?
function keptAway(d) {
  if (d.isPet) return false;
  const built = state.built;
  if (built.chimes && d.herd.act === "thief") return true;                       // Compsognathus hate the tinkling
  if (built.lights && RAPTOR_KINDS.includes(d.kind) && isNight()) return true;             // raptors don't like the lights
  if (built.cactuspot && d.kind === "dilo") return true;                         // Dilophosaurus keep clear of prickles
  if (built.obsdino && BIG_HUNTERS.includes(d.kind)) return true;                // big hunters think the statue is a rival
  return false;
}

function roam(d, dt) {
  if (d.wait > 0) {
    d.wait -= dt;
    return;
  }
  if (!d.goal && d.after) {
    // (it squeezed through the broken fence: now it goes where it was heading)
    d.goal = d.after;
    d.after = null;
  }
  if (!d.goal && d.herd.pen) {
    // A raptor in a paddock: mostly it wanders about inside... but sometimes it slips out through the
    // broken bit of fence to explore, and later it comes back in the same way
    const pen = penOf(d.herd.pen);
    const inside = inPen(pen, d.x, d.z);
    const out = inside ? Math.random() < 0.25 : Math.random() < 0.6;
    const goal = out ? landSpot({ x: pen.x + Math.cos(pen.gap) * (pen.r + 30), z: pen.z + Math.sin(pen.gap) * (pen.r + 30), r: 25 }, Math.random) : landSpot(d.herd.at, Math.random);
    if (inside !== inPen(pen, goal.x, goal.z)) {
      // through the gap first
      d.goal = { x: pen.x + Math.cos(pen.gap) * pen.r, z: pen.z + Math.sin(pen.gap) * pen.r };
      d.after = goal;
    } else d.goal = goal;
  }
  if (!d.goal) {
    let home = d.herd.night && isNight() ? d.herd.night : d.herd.at;
    if (d.kind === "rex") home = { x: 0, z: 0, r: 215 };       // the T. rex walks the whole island
    do {
      d.goal = landSpot(home, Math.random);
    } while ((d.kind === "rex" && gap(d.goal, HOME) < (isNight() ? 30 : 55)) || (keptAway(d) && gap(d.goal, HOME) < KEEP_FAR + 5 && Math.random() < 0.97));
  }
  if (stepTo(d, d.goal.x, d.goal.z, d.herd.walk, dt) < 1.5 || (d.stuck = (d.moving ? 0 : (d.stuck || 0) + dt)) > 2) {
    d.goal = null;
    d.stuck = 0;
    d.wait = d.kind === "rex" ? 2 : 1 + Math.random() * 6;
  }
}

// A stampeding dinosaur runs flat out, straight ahead, and anything in its way gets flattened
function stampede(d, dt) {
  const st = d.stampede, size = SPECIES[d.kind].size;
  const x0 = d.x, z0 = d.z;
  stepTo(d, d.x + Math.cos(st.dir) * 12, d.z + Math.sin(st.dir) * 12, d.herd.run * 1.25 + 2, dt);
  if (Math.hypot(d.x - x0, d.z - z0) < 0.001) st.dir += 0.6 + Math.random();      // (water or a wall in the way: it swerves)
  const far = gap(d, me);
  if (!me.up && !me.out && far < size * 0.3 + 1.4 && state.time > (d.trampleAt || 0)) {
    d.trampleAt = state.time + 1.5;
    hurt(12, d, "A stampeding " + SPECIES[d.kind].name + " knocks you flying! Get out of the way!");
    shake = 0.8;
  }
  if (!me.up && far < 50) shake = Math.max(shake, 0.22 * (1 - far / 50));        // the ground shakes!
  // The big ones flatten trees (but never the ones round your home)
  if (size >= 7 && st.felled < (size > 15 ? 3 : 1)) {
    for (const tree of treesNear(d.x, d.z)) {
      if (Math.hypot(tree.x - d.x, tree.z - d.z) < tree.r + size * 0.12 + 0.6 && gap(tree, HOME) > 32) {
        fellTree(tree, st.dir, d);
        st.felled++;
        break;
      }
    }
  }
}


// ----- Hunters catching their prey -----
// Every hunter eats 3 dinosaurs a day. It goes after a plant-eater, and if it catches it, it stays
// there eating for a while (you might see it!). The one that was eaten comes back later, as a new
// one in its herd. Hunters far away from you still eat their 3 meals: you just don't see it happen.
const carcasses = [];
let preySaidAt = -99;
const MEALS_A_DAY = 3;
// When is this hunter awake to hunt today? (Most hunt in the daytime; some hunt at night.)
function huntWindow(d) {
  const dayStart = Math.floor(state.time / DAY) * DAY;
  if (d.kind === "phantom" || d.kind === "nightfang") return { from: dayStart + DARK * DAY, to: dayStart + DAY };
  if (NIGHT_HUNTERS.includes(d.kind) || d.herd.night || d.kind === "eclipse") return { from: dayStart, to: dayStart + DAY };
  return { from: dayStart, to: dayStart + DARK * DAY };
}
// How many meals has it had today? (A new day: hungry again!)
function mealsToday(d) {
  const day = Math.floor(state.time / DAY);
  if (!d.meals || d.meals.day !== day) {
    d.meals = { day: day, n: 0 };
    d.huntAt = huntWindow(d).from + 3 + Math.random() * 12;
  }
  return d.meals.n;
}
// It just ate: when should it go hunting again? (Spread its meals out over the time it's awake.)
function ateMeal(d) {
  d.meals.n++;
  const left = MEALS_A_DAY - d.meals.n;
  if (left <= 0) { d.huntAt = Infinity; return; }
  const win = huntWindow(d);
  const wait = (win.to - state.time) / (left + 0.4) * (0.6 + Math.random() * 0.3);
  d.huntAt = state.time + Math.max(37, Math.min(wait, 150));
}
// The plant-eater nearest to it that isn't too big to catch
function findPrey(d, far, awayFromYou, bigger) {
  const size = SPECIES[d.kind].size;
  let best = null, bestGap = far;
  for (const o of dinos) {
    if (o.isPet || o.gone || o.herd.act === "hunter" || o.kind === "brach" || o.kind === "clubneck" || o.kind === "giga" || o.herd.town || BOSSES.includes(o.kind)) continue;
    if (SPECIES[o.kind].size > size * (bigger || 0.95)) continue;
    if (awayFromYou && gap(o, me) < (awayFromYou === true ? 180 : awayFromYou)) continue;
    const g = gap(o, d);
    if (g < bestGap) { bestGap = g; best = o; }
  }
  return best;
}
// A prey animal is eaten: it disappears, leaving a carcass, and a new one turns up in its herd later
function eatPrey(d, p) {
  p.gone = true;
  p.backAt = state.time + 70 + Math.random() * 70;
  p.prey = null;
  d.prey = null;
  d.feeding = { until: state.time + 35, kind: p.kind };
  if (carcasses.length > 30) { scene.remove(carcasses[0].model); carcasses.shift(); }
  carcasses.push({ model: makeCarcass(p), until: state.time + 120 });
  ateMeal(d);
}
// A hunter far away from you has its meal "off-screen" (if it's awake and it's time)
function farMeal(d, now) {
  if (d.feeding && state.time > d.feeding.until) d.feeding = null;      // (finished eating)
  if (d.isPet || d.herd.act !== "hunter" || d.gone || d.feeding || d.napping || sleepsNow(d)) return;
  if (mealsToday(d) >= MEALS_A_DAY || (state.time < d.huntAt && !now)) return;
  // (If there's nothing small enough nearby, a hungry hunter will go further, and take on bigger prey)
  const p = findPrey(d, 400, true) || findPrey(d, 900, true, 2.5) || findPrey(d, 900, 70, 2.5);
  if (p) eatPrey(d, p);
  else d.huntAt = state.time + 30;
}
function huntPrey(d, dt) {
  const size = SPECIES[d.kind].size;
  if (d.feeding) {
    d.moving = 0;
    if (gap(d, me) < 60 && state.time - preySaidAt > 40 && !me.up) {
      preySaidAt = state.time;
      say("Look! The " + SPECIES[d.kind].name + " has caught a " + SPECIES[d.feeding.kind].name + " and is eating it. Better not disturb it...", 5);
    }
    if (state.time > d.feeding.until) d.feeding = null;
    return true;
  }
  mealsToday(d);
  if (d.prey) {
    const p = d.prey;
    if (p.gone || state.time > d.preyUntil) {
      d.prey = null;
      d.huntAt = state.time + 5 + Math.random() * 10;        // (it got away! try again soon)
      return false;
    }
    scare(p, d, 2);
    d.mood = "roam";
    if (stepTo(d, p.x, p.z, Math.max(d.herd.run, p.herd.run) * 1.35, dt) < 2.2 + size * 0.12) {
      // Caught it!
      eatPrey(d, p);
      if (gap(d, me) < 80) sound(function () { playNoise(0, 0.4, 900, 200, 0.3); });
    }
    return true;
  }
  if (d.meals.n >= MEALS_A_DAY || state.time < d.huntAt) return false;
  const far = gap(d, me);
  if (huntWindow(d).to - state.time < 25) { farMeal(d, true); return false; }   // (running out of time: it grabs a meal somewhere you can't see)
  if (far > 170) { farMeal(d); return false; }                    // (too far away for you to see it)
  if (d.herd.pen && inPen(penOf(d.herd.pen), d.x, d.z)) { farMeal(d); return false; }     // (inside its paddock, it can't chase prey outside the fence)
  if (far < 35) { d.huntAt = state.time + 10; return false; }      // (it's keeping an eye on YOU)
  const best = findPrey(d, 220, false);
  if (!best) { farMeal(d); return false; }
  d.prey = best;
  d.preyUntil = state.time + 35;
  return true;
}
// The Thorn Rex's sneakiest attack: it runs to a tree near you, scrabbles up the trunk, crouches in the
// branches... and then leaps down on you from above! Gives back true while it's busy doing that.
function thornLeap(d, dt, far) {
  const j = d.leap;
  if (!j) {
    if (far < 12 || far > 34 || state.time < (d.leapAt || 0) || me.up) return false;
    d.leapAt = state.time + 14;
    // The best tree: one between it and you, not too far from either
    let best = null, bestScore = 1e9;
    for (const tree of treesNear(d.x + (me.x - d.x) * 0.25, d.z + (me.z - d.z) * 0.25)) {
      const score = gap(tree, d) + gap(tree, me) * 0.6;
      if (tree.high < 8 || gap(tree, me) < 7 || gap(tree, d) > 14) continue;
      if (score < bestScore) { bestScore = score; best = tree; }
    }
    if (!best) return false;
    d.leap = { tree: best, phase: "run", t: 0 };
    return true;
  }
  const tree = j.tree, top = Math.min(tree.high * 0.65, 9);
  if (j.phase === "run") {
    const before = gap(d, tree);
    stepTo(d, tree.x, tree.z, d.herd.run, dt);
    j.stuck = gap(d, tree) > before - 0.02 ? (j.stuck || 0) + dt : 0;
    if (j.stuck > 0.6) { d.leap = null; d.leapAt = state.time + 4; return false; }      // (something in the way: try again soon)
    if (gap(d, tree) < tree.r + 3) { j.phase = "climb"; j.t = 0; d.x = tree.x + (d.x - tree.x) * 0.5; d.z = tree.z + (d.z - tree.z) * 0.5; sound(function () { playNoise(0, 1.2, 1500, 600, 0.2); }); }
    else if (state.time > d.leapAt - 6) d.leap = null;          // (couldn't get there: give up)
  } else if (j.phase === "climb") {
    j.t += dt;
    d.hop = top * Math.min(1, j.t / 1.4);
    stepTo(d, me.x, me.z, 0.01, dt);                              // (turns to watch you)
    if (j.t > 1.4) {
      j.phase = "perch"; j.t = 0;
      say("Scritch scratch... the Thorn Rex has climbed up a tree! It's crouching in the branches, glaring at you... it's going to JUMP!", 3);
    }
  } else if (j.phase === "perch") {
    j.t += dt;
    stepTo(d, me.x, me.z, 0.01, dt);
    if (j.t > 1.2) {
      // Leap! It aims at where you are right now (so keep moving!)
      j.phase = "leap"; j.t = 0;
      j.from = { x: d.x, z: d.z, h: d.hop };
      j.to = { x: me.x, z: me.z };
      j.long = Math.max(0.6, gap(d, me) / 18);
      soundRoar();
    }
  } else if (j.phase === "leap") {
    j.t += dt;
    const k = Math.min(1, j.t / j.long);
    d.x = j.from.x + (j.to.x - j.from.x) * k;
    d.z = j.from.z + (j.to.z - j.from.z) * k;
    d.y = groundAt(d.x, d.z);
    d.hop = j.from.h * (1 - k) + Math.sin(k * Math.PI) * 4;
    d.moving = d.herd.run;
    if (k >= 1) {
      d.hop = 0;
      d.leap = null;
      shake = 0.7;
      sound(function () { playNoise(0, 0.5, 400, 60, 0.6); });
      if (gap(d, me) < 3.5 && !me.up) hurt(d.herd.bite || 22, d, "The Thorn Rex lands right on top of you! OOF!");
      else say("THUD! The Thorn Rex lands where you were standing. Phew, you dodged it!", 3);
    }
  }
  return true;
}
// ----- Predators fighting over territory -----
// Every so often a big hunter goes looking for a rival from a neighbouring territory. When they meet,
// they stare each other down and ROAR, circle round each other, then charge and clash, again and again,
// until one gives up and runs away. The winner gives a great victory roar. (Bigger ones usually win.)
const TERRITORIAL = ["rex", "allo", "carno", "spino", "bary", "cerato", "nanuq", "utah", "brute", "phantom", "thorn", "eclipse"];
let fightSaidAt = -99, sawFight = false;
function rivalFor(d, far) {
  return dinos.find(function (o) {
    return o !== d && !o.isPet && !o.gone && !o.napping && !o.fight && !o.leap && o.mood !== "chase" && o.kind !== d.kind && TERRITORIAL.includes(o.kind) && state.time > (o.fleeUntil || 0) && gap(o, d) < far;
  });
}
// (Called for a hunter that isn't busy: maybe it goes off to pick a fight. Gives back true if it's busy with that.)
function challengeRival(d, dt) {
  if (!TERRITORIAL.includes(d.kind) || d.herd.town) return false;
  if (d.rival) {
    const o = d.rival;
    if (o.gone || o.fight || o.mood === "chase" || o.napping || state.time > d.rivalUntil || gap(o, d) > 300) { d.rival = null; return false; }
    if (stepTo(d, o.x, o.z, d.herd.walk * 2, dt) < 14 + (SPECIES[d.kind].size + SPECIES[o.kind].size) * 0.35) startFight(d, o);
    return true;
  }
  if (!d.challengeAt) d.challengeAt = state.time + 30 + Math.random() * 120;
  if (state.time < d.challengeAt) return false;
  const o = rivalFor(d, 300);
  if (!o) { d.challengeAt = state.time + 30; return false; }        // (nobody to fight: look again soon)
  d.challengeAt = state.time + 150 + Math.random() * 150;
  d.rival = o;
  d.rivalUntil = state.time + 70;
  return true;
}
function startFight(a, b) {
  const f = { a: a, b: b, phase: "stare", t: 0, hits: 0, score: 0 };
  for (const d of [a, b]) { d.fight = f; d.rival = null; d.goal = null; d.prey = null; d.feeding = null; d.mood = "roam"; }
  const far = Math.min(gap(a, me), gap(b, me));
  if (far < 150 && state.time - fightSaidAt > 30) {
    fightSaidAt = state.time;
    say("Two predators are fighting over territory! The " + SPECIES[a.kind].name + " and the " + SPECIES[b.kind].name + " are glaring at each other... keep back and watch!", 6);
    sawFight = true;
  }
}
function endFight(f, winner) {
  for (const d of [f.a, f.b]) { d.fight = null; d.fightMove = 0; d.hop = 0; }
  if (!winner) return;
  const loser = winner === f.a ? f.b : f.a;
  scare(loser, winner, 45);
  winner.wait = 4;
  if (Math.min(gap(f.a, me), gap(f.b, me)) < 150) {
    soundRoar();
    shake = Math.max(shake, 0.5 * (1 - gap(winner, me) / 150));
    say("The " + SPECIES[winner.kind].name + " wins the fight! The " + SPECIES[loser.kind].name + " turns tail and runs away, and the " + SPECIES[winner.kind].name + " gives a huge victory ROAR. This is ITS territory now.", 7);
  }
}
function updateFight(f, dt) {
  const a = f.a, b = f.b;
  if (a.gone || b.gone || gap(a, b) > 70 || a.stun > 0 || b.stun > 0) return endFight(f, null);
  f.t += dt;
  const sa = SPECIES[a.kind].size, sb = SPECIES[b.kind].size;
  const touch = (sa + sb) * 0.3 + 2;
  const near = Math.min(gap(a, me), gap(b, me));
  const mid = { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 };
  const move = function (d, x, z, speed) { stepTo(d, x, z, speed, dt); d.fightMove = d.moving; };
  const face = function (d, o) { stepTo(d, o.x, o.z, 0.001, dt); d.fightMove = 0; };
  if (f.phase === "stare") {
    // Staring each other down, and roaring in turn
    face(a, b); face(b, a);
    if (gap(a, b) < touch + 6) { move(a, a.x + (a.x - b.x), a.z + (a.z - b.z), a.herd.walk); move(b, b.x + (b.x - a.x), b.z + (b.z - a.z), b.herd.walk); }
    if (!f.roar1 && f.t > 0.3) { f.roar1 = true; if (near < 150) { soundRoar(); shake = Math.max(shake, 0.4 * (1 - near / 150)); } }
    if (!f.roar2 && f.t > 2) { f.roar2 = true; if (near < 150) { soundRoar(); shake = Math.max(shake, 0.4 * (1 - near / 150)); } }
    if (f.t > 3.5) { f.phase = "circle"; f.t = 0; }
  } else if (f.phase === "circle") {
    // Circling round each other, looking for an opening
    const r = Math.max(touch + 4, gap(a, b) / 2);
    for (const [d, s] of [[a, 1], [b, 1]]) {
      const ang = Math.atan2(d.z - mid.z, d.x - mid.x) + s * 0.9;
      move(d, mid.x + Math.cos(ang) * r, mid.z + Math.sin(ang) * r, d.herd.walk * 1.3);
    }
    if (f.t > 3) { f.phase = "charge"; f.t = 0; }
  } else if (f.phase === "charge") {
    // CHARGE!
    move(a, b.x, b.z, a.herd.run * 0.8);
    move(b, a.x, a.z, b.herd.run * 0.8);
    if (gap(a, b) < touch || f.t > 4) {
      // CRASH! They slam together, jaws snapping
      f.hits++;
      f.score += sa * (0.6 + Math.random()) * (BOSSES.includes(a.kind) ? 1.3 : 1) - sb * (0.6 + Math.random()) * (BOSSES.includes(b.kind) ? 1.3 : 1);
      a.hop = b.hop = 0.8;
      if (near < 120) {
        sound(function () { playNoise(0, 0.5, 500, 80, 0.5 * (1 - near / 120)); playNoise(0.1, 0.3, 1500, 400, 0.3 * (1 - near / 120)); });
        shake = Math.max(shake, 0.6 * (1 - near / 120));
      }
      f.phase = "back"; f.t = 0;
    }
  } else if (f.phase === "back") {
    // Staggering back apart, ready to go again
    a.hop = b.hop = Math.max(0, 0.8 - f.t * 1.6);
    move(a, a.x + (a.x - b.x), a.z + (a.z - b.z), a.herd.walk);
    move(b, b.x + (b.x - a.x), b.z + (b.z - a.z), b.herd.walk);
    face(a, b); face(b, a);
    if (f.t > 1.4) {
      // After three clashes (or if one is clearly winning), one of them gives up
      if (f.hits >= 3 || Math.abs(f.score) > (sa + sb) * 0.9) return endFight(f, f.score >= 0 ? a : b);
      f.phase = "charge"; f.t = 0;
    }
  }
}
// A Skyclaw glides: it leaps along when it's chasing you, and flies up after you if you're in the air
function glide(d, dt, high) {
  let want = 0;
  if (high > 0.5) want = Math.max(0, high - 0.8);
  else if (d.mood === "chase") want = Math.abs(Math.sin(state.time * 2.2 + d.id)) * 2.5;
  d.hop = (d.hop || 0) + (want - (d.hop || 0)) * Math.min(1, dt * 3);
}
// What's left of a meal: a heap of meat, and some bones
function makeCarcass(p) {
  const g = new THREE.Group();
  const s = Math.max(0.5, SPECIES[p.kind].size * 0.18);
  g.position.set(p.x, groundAt(p.x, p.z), p.z);
  g.rotation.y = p.yaw;
  ball(g, paint(0x8a3a2a), s * 1.2, s * 0.4, s * 1.6, 0, s * 0.25, 0);
  const bone = paint(0xf0e8d4);
  for (let n = 0; n < 5; n++) {
    const rib = piece(g, new THREE.TorusGeometry(s * 0.6, s * 0.06, 4, 10, Math.PI), bone, 0, s * 0.35, -s * 0.8 + n * s * 0.4);
    rib.rotation.y = Math.PI / 2;
  }
  ball(g, bone, s * 0.35, s * 0.3, s * 0.5, 0, s * 0.2, s * 1.9);
  scene.add(g);
  return g;
}
function updateCarcasses() {
  for (let n = carcasses.length - 1; n >= 0; n--) {
    if (state.time > carcasses[n].until) { scene.remove(carcasses[n].model); carcasses.splice(n, 1); }
  }
}

// Is this dinosaur asleep right now? (Some of each herd stay awake, keeping watch.)
const NIGHT_HUNTERS = ["raptor", "troodon", "nanuq"];
function sleepsNow(d) {
  if (d.isPet) return false;
  if (d.kind === "phantom" || d.kind === "nightfang") return !isNight();
  if (d.kind === "eclipse" || NIGHT_HUNTERS.includes(d.kind) || d.herd.night) return false;      // (the Eclipse Rex never sleeps!)
  if (d.id % 4 === 3) return false;                          // (this one keeps watch)
  return isNight();
}

// The Oviraptor mothers in the pen walk from nest to nest, and sit on their eggs for a while
function sitOnNests(d, dt) {
  if (d.wait > 0) {
    d.wait -= dt;
    return;
  }
  d.sitting = false;
  if (!d.goal) {
    if (Math.random() < 0.65) {
      const nest = OVI_NESTS[Math.floor(Math.random() * OVI_NESTS.length)];
      d.goal = { x: nest.x + (Math.random() - 0.5) * 0.6, z: nest.z + (Math.random() - 0.5) * 0.6, nest: true };
    } else {
      d.goal = landSpot(d.herd.at, Math.random);
    }
  }
  if (stepTo(d, d.goal.x, d.goal.z, d.herd.walk, dt) < 0.6 || (d.stuck = (d.moving ? 0 : (d.stuck || 0) + dt)) > 2) {
    d.sitting = !!d.goal.nest;
    d.wait = d.sitting ? 5 + Math.random() * 10 : 1 + Math.random() * 3;
    d.goal = null;
    d.stuck = 0;
  }
}

function scare(d, from, seconds) {
  d.fleeUntil = state.time + seconds;
  d.fear = { x: from.x, z: from.z };
  d.mood = "roam";
  d.goal = null;
  d.warn = 0;
}

// How close you can get before a hunter notices you
function noticeRange(d) {
  if (d.kind === "rex") {
    if (me.still > 1.5) return 9;               // it can't see you if you don't move!
    return me.sneak ? 22 : 48;
  }
  // Nightfang and the Eclipse Rex can see in the dark
  let far = isNight() ? (d.kind === "nightfang" || d.kind === "eclipse" ? 55 : 36) : 28;
  if (me.sneak) far *= 0.5;
  if (state.lit) far *= 0.7;                    // raptors are wary of fire
  if (isNight() && petNear("pyro", me, 25)) far *= 0.6;      // (your Pyroraptor's bright red feathers warn them off)
  return far;
}

// Your grown-up raptors guard you. Is one of them near this spot?
function guardNear(thing, far) {
  return dinos.find(function (d) {
    return d.isPet && !state.locked && state.pets[d.pet] && RAPTOR_KINDS.concat(["tri", "steg"]).some(function (k) { return petIs(state.pets[d.pet], k); }) && state.pets[d.pet].grow >= 1 && d.course === undefined && gap(d, thing) < far;
  });
}

// A grown-up pet of one kind, near a spot (if there is one)
function petNear(kind, thing, far) {
  return dinos.find(function (d) {
    return d.isPet && !state.locked && state.pets[d.pet] && petIs(state.pets[d.pet], kind) && state.pets[d.pet].grow >= 1 && me.riding !== d.pet && gap(d, thing) < far;
  });
}

function updateDinos(dt) {
  updateCarcasses();
  trackUnder();
  for (const d of dinos) {
    d.moving = d.fight ? d.fightMove || 0 : 0;
    if (d.gone) {
      // Eaten! A new one turns up in its herd after a while
      if (state.time < d.backAt) continue;
      d.gone = false;
      const spot = landSpot(d.herd.at, Math.random);
      d.x = spot.x; d.z = spot.z; d.y = groundAt(d.x, d.z);
    }
    if (d.isPet) {
      updatePet(d, dt);
      continue;
    }
    // A hunter that's run out of time for its 3 meals today grabs one somewhere you can't see
    if (d.herd.act === "hunter" && d.mood !== "chase" && mealsToday(d) < MEALS_A_DAY && huntWindow(d).to - state.time < 25) { d.feeding = null; d.prey = null; farMeal(d, true); }
    if (d.stampede) {
      // Spooked by the thunder: STAMPEDE!
      if (state.time > d.stampede.until) {
        d.stampede = null;
        d.goal = null;
        d.wait = 2;
      } else {
        stampede(d, dt);
        continue;
      }
    }
    if (d.stun > 0) {
      d.stun -= dt;
      continue;
    }
    if (state.time < (d.sleepUntil || 0)) continue;             // fast asleep (hit by a sleepy dart)
    if (gap(d, HOME) < KEEP_FAR && keptAway(d)) {
      // Too close to your decorated treehouse: it turns round and goes away
      const away = Math.atan2(d.x - HOME.x, d.z - HOME.z);
      if (d.mood === "chase" && gap(d, me) < 30) say("The " + SPECIES[d.kind].name + " stops, stares at your treehouse... and turns back!", 3);
      d.mood = "roam";
      d.goal = null;
      stepTo(d, d.x + Math.sin(away) * 10, d.z + Math.cos(away) * 10, d.herd.walk * 1.5, dt);
      continue;
    }
    if (d.mood === "sleep") {
      d.mood = "roam";
      d.wait = 2;
    }
    const far = gap(d, me);
    const act = d.herd.act;
    if (far > 260 && d.mood !== "chase") {      // too far away to matter: let it stand
      farMeal(d);                                  // (but hunters still have their meals)
      continue;
    }
    if (state.time < d.fleeUntil) {
      // Running away from whatever frightened it
      const away = Math.atan2(d.x - d.fear.x, d.z - d.fear.z);
      stepTo(d, d.x + Math.sin(away) * 10, d.z + Math.cos(away) * 10, d.herd.run, dt);
      continue;
    }
    const high = me.fly ? me.flyH - groundAt(me.x, me.z) : 0;
    // (Skyclaws can glide up and catch you in the air, unless you fly REALLY high)
    const reach = !me.up && !me.out && !me.under && !me.boat && !me.gyro && !me.gondola && !me.jet && (high < 3 || (d.kind === "skyclaw" && high < 16));
    if (d.kind === "skyclaw") glide(d, dt, reach && d.mood === "chase" ? high : 0);
    if (d.kind === "thorn" && (d.mood !== "chase" || !reach) && (d.leap || d.hop)) { d.leap = null; d.hop = 0; }     // (gave up the chase: down from the tree)      // can it get at you at all? (not up a tree, or high in the air)
    // Sleepy time: at night most dinosaurs lie down and go to sleep (raptors, Troodons and Nanuqsaurus
    // stay awake to hunt; the Phantom Rex does it the other way round, and naps in the daytime).
    // Creep past with C to sneak. Run near them, and they wake up!
    if (sleepsNow(d) && d.mood !== "chase" && state.time > (d.wokeUntil || 0)) {
      const wakeAt = me.sneak ? 2.2 : me.running ? 15 : 6;
      if (reach && far < wakeAt) {
        d.napping = false;
        d.wokeUntil = state.time + 40;
        if (far < 30) say("The " + SPECIES[d.kind].name + " wakes up with a snort!" + (act === "hunter" ? " Uh oh..." : ""), 3);
        if (act === "hunter") startChase(d);
        continue;
      }
      d.napping = true;
      continue;
    }
    d.napping = false;
    // Fighting a rival over territory (too busy to notice you!)
    if (d.fight) {
      if (d.fight.a === d) updateFight(d.fight, dt);
      continue;
    }
    // A burning flare! Hunters go and stare at it. Small creatures and shy ones keep away from it.
    const lure = flareNear(d, act === "hunter" ? 55 : 14);
    if (lure && act === "hunter") {
      d.mood = "lured";
      d.goal = null;
      const near = d.kind === "rex" ? 7 : 3.5;
      const slot = d.id * 1.3;
      if (stepTo(d, lure.x + Math.cos(slot) * near, lure.z + Math.sin(slot) * near, d.herd.run * 0.8, dt) < 0.5) stepTo(d, lure.x, lure.z, 0.01, dt);
      continue;
    }
    if (lure && (act === "thief" || act === "spitter" || act === "shy")) {
      scare(d, lure, 6);
      continue;
    }
    if (d.mood === "lured") d.mood = "roam";
    if (act === "shy") {
      if (reach && far < 11) scare(d, me, 3);
      else roam(d, dt);
    } else if (act === "calm") {
      roam(d, dt);
    } else if (act === "mother") {
      // You took one of their eggs! They chase you out of the pen, pecking
      if (reach && state.time < (d.angryUntil || 0) && far < 24 && gap(me, OVI_PEN) < OVI_PEN.r + 8) {
        d.mood = "chase";
        d.sitting = false;
        if (stepTo(d, me.x, me.z, d.herd.run, dt) < 1.3 && state.time > d.biteAt) {
          d.biteAt = state.time + 1.3;
          hurt(4, d, "Peck! Peck! The Oviraptor mothers want you OUT of their pen!");
        }
      } else {
        d.mood = "roam";
        sitOnNests(d, dt);
      }
    } else if (act === "grumpy") {
      if (reach && (far < 7 || (state.time < (d.angryUntil || 0) && far < 45))) {
        if (state.time < (d.angryUntil || 0)) d.warn = 9;      // (you took its egg!)
        // It warns you first (a "?" over its head), and then it charges
        d.warn += dt;
        d.mood = d.warn > 1.5 || far < 4 ? "chase" : "warn";
        if (d.mood === "chase") {
          if (stepTo(d, me.x, me.z, d.herd.run, dt) < 2 + SPECIES[d.kind].size * 0.15) {
            hurt(18, d, "The " + SPECIES[d.kind].name + " knocks you flying! Keep away from it.");
            scare(d, me, 4);
          }
        } else {
          stepTo(d, me.x, me.z, 0.01, dt);              // (just turns to face you)
        }
      } else {
        d.warn = Math.max(0, d.warn - dt);
        d.mood = "roam";
        roam(d, dt);
      }
    } else if (act === "thief") {
      const guard = guardNear(d, 12);
      if (guard) scare(d, guard, 8);
      else if (reach && state.lit && far < 8) scare(d, me, 6);
      else if (reach && far < 14 && foodCount() > 0) {
        d.mood = "chase";
        if (stepTo(d, me.x, me.z, d.herd.run * 0.75, dt) < 1.2) {
          stealFood(d);
          scare(d, me, 9);
        }
      } else {
        d.mood = "roam";
        roam(d, dt);
      }
    } else if (act === "spitter") {
      const whack = petNear("steg", d, 10);
      if (whack) scare(d, whack, 8);
      else if (reach && state.lit && far < 7) scare(d, me, 8);
      else if (reach && far < 22) {
        d.mood = "chase";
        if (far > 11) stepTo(d, me.x, me.z, d.herd.run * 0.6, dt);
        else stepTo(d, me.x, me.z, 0.01, dt);
        if (far < 14 && state.time > d.biteAt) {
          d.biteAt = state.time + 3.5;
          const high = SPECIES.dilo.size * 0.5;
          spits.push({ x: d.x, y: d.y + high, z: d.z, vx: (me.x - d.x) / far * 16, vy: (me.y - d.y - high) / far * 16 + 2.2, vz: (me.z - d.z) / far * 16, life: 2 });
          soundSpit();
        }
      } else {
        d.mood = "roam";
        roam(d, dt);
      }
    } else if (d.mood !== "chase") {
      // A hunter that has not seen you yet
      if (reach && far < noticeRange(d) && state.time > state.safeUntil) {
        startChase(d);
        // The rest of the pack joins in
        for (const mate of dinos) {
          if (mate.herd === d.herd && mate !== d && gap(mate, d) < 45 && state.time > mate.fleeUntil) mate.mood = "chase", mate.chaseUntil = d.chaseUntil;
        }
      } else if (!challengeRival(d, dt) && !huntPrey(d, dt)) {
        roam(d, dt);
      }
    } else {
      // A hunter that is after you
      const lost = d.kind === "rex" && me.still > 2.5 && far > 10;
      if (!reach || far > 80 || state.time > d.chaseUntil || lost) {
        d.mood = "roam";
        d.goal = null;
        d.wait = 2;
        if (me.up && far < 30) say("The " + SPECIES[d.kind].name + " can't reach you up here!", 3);
        else if (lost) say("You kept still, and the T. rex lost sight of you.", 4);
        continue;
      }
      const spitter = d.kind !== "rex" && !BOSSES.includes(d.kind) && petNear("dilo", d, 15);
      if (spitter && state.time > (spitter.spitAt || 0)) {
        // Your Dilophosaurus spits in its eyes!
        spitter.spitAt = state.time + 5;
        scare(d, spitter, 30);
        d.stun = 1;
        soundSpit();
        say(state.pets[spitter.pet].name + " spreads its frill and spits in the " + SPECIES[d.kind].name + "'s eyes! It runs off, blinking.", 4);
        continue;
      }
      const titanGuard = petNear("titan", d, 35);
      if (titanGuard) {
        // Your Titan Rex charges. NOTHING stands up to it.
        titanGuard.goal = { x: d.x, z: d.z };
        titanGuard.goalUntil = state.time + 5;
        scare(d, titanGuard, 60);
        soundRoar();
        say(state.pets[titanGuard.pet].name + " the Titan Rex charges, horns lowered and jaws wide! The " + SPECIES[d.kind].name + " doesn't stand a chance, and flees!", 4);
        continue;
      }
      const tri = !BOSSES.includes(d.kind) && petNear("tri", d, 22);
      if (tri) {
        // Your Triceratops charges, horns first. Even a T. rex backs off!
        tri.goal = { x: d.x, z: d.z };
        tri.goalUntil = state.time + 5;
        scare(d, tri, 40);
        soundGrowl();
        say(state.pets[tri.pet].name + " lowers its horns and charges! The " + SPECIES[d.kind].name + " runs away!", 4);
        continue;
      }
      const guard = RAPTOR_KINDS.includes(d.kind) && SPECIES[d.kind].size < 5 && guardNear(d, 16);
      if (guard) {
        // Your grown-up raptor sees it off
        guard.goal = { x: d.x, z: d.z };
        guard.goalUntil = state.time + 6;
        scare(d, guard, 40);
        say(state.pets[guard.pet].name + " chases the " + SPECIES[d.kind].name + " away!", 3);
        soundGrowl();
        continue;
      }
      // The Thorn Rex climbs up a tree... and LEAPS down at you!
      if (d.kind === "thorn" && thornLeap(d, dt, far)) continue;
      // The Thorn Rex and the Eclipse Rex shoot glowing quills at you from a distance
      if (QUILLERS.includes(d.kind) && far > 7 && far < 26 && state.time > (d.quillAt || 0)) {
        d.quillAt = state.time + 3;
        const up = SPECIES[d.kind].size * 0.45;
        spits.push({ quill: true, x: d.x, y: d.y + up, z: d.z, vx: (me.x - d.x) / far * 22, vy: (me.y - d.y - up) / far * 22 + 1.6, vz: (me.z - d.z) / far * 22, life: 2 });
        sound(function () { playNoise(0, 0.15, 3000, 1500, 0.12); playTone(0.02, 0.2, 900, 300, 0.1); });
      }
      const bite = d.herd.reach || (d.kind === "rex" ? 5 : 1.7);
      if (stepTo(d, me.x, me.z, d.herd.run, dt) < bite && state.time > d.biteAt) {
        d.biteAt = state.time + (d.kind === "rex" ? 2.5 : d.herd.bite ? 2 : 1.3);
        hurt(d.kind === "rex" ? 40 : d.herd.bite || 9, d, d.herd.bite ? "The " + SPECIES[d.kind].name + " bites you!" : "");
      }
    }
  }

  // Spit flies in a curve, and splats if it hits you
  for (let n = spits.length - 1; n >= 0; n--) {
    const s = spits[n];
    s.life -= dt;
    s.vy -= 6 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    if (Math.hypot(s.x - me.x, s.y - me.y, s.z - me.z) < 1.1) {
      if (s.quill) {
        // A sleepy quill: you go slow and wobbly for a while
        if (state.time > (state.sleepy || 0)) say("OUCH! A glowing quill! You feel all sleepy and slow... Get away from it!", 4);
        state.sleepy = state.time + 6;
        hurt(7, null, "");
      } else {
        state.blind = state.time + 4;
        hurt(6, null, "Yuck! Spit in your eyes!");
      }
      s.life = 0;
    }
    if (s.life <= 0 || s.y < groundAt(s.x, s.z)) spits.splice(n, 1);
  }
}

function startChase(d) {
  // Your grown-up Titan Rex: its roar sends EVERY hunter running, even the wild T. rex
  const titan = !me.up && petNear("titan", me, 45);
  if (titan) {
    let count = 0;
    for (const other of dinos) {
      if (!other.isPet && other.herd.act === "hunter" && gap(other, me) < 70) { scare(other, titan, 45); count++; }
    }
    if (state.time > (titan.roarAt || 0)) {
      titan.roarAt = state.time + 12;
      soundRoar();
      shake = 0.9;
      say(state.pets[titan.pet].name + " the Titan Rex lets out a ROAR so loud the ground shakes! " + (count === 1 ? "The " + SPECIES[d.kind].name + " runs" : count + " hunters run") + " for their lives!", 5);
    }
    return;
  }
  // Your grown-up T. rex roars, and the hunters think twice
  const roarer = d.kind !== "rex" && !BOSSES.includes(d.kind) && !me.up && petNear("rex", me, 30);
  if (roarer && state.time > (roarer.roarAt || 0)) {
    roarer.roarAt = state.time + 20;
    let count = 0;
    for (const other of dinos) {
      if (!other.isPet && other.herd.act === "hunter" && other.kind !== "rex" && !BOSSES.includes(other.kind) && gap(other, me) < 55) {
        scare(other, roarer, 35);
        count++;
      }
    }
    soundRoar();
    shake = 0.6;
    say(state.pets[roarer.pet].name + " gives a mighty ROAR! " + count + " hunter" + (count === 1 ? " runs" : "s run") + " for their lives!", 5);
    return;
  }
  const para = petNear("para", me, 40);
  if (para && !me.up) {
    sound(function () { playTone(0, 0.7, 260, 240, 0.25); playTone(0.8, 0.9, 260, 230, 0.25); });
    say(state.pets[para.pet].name + " honks a warning! A " + SPECIES[d.kind].name + " is coming! RUN!", 4);
  }
  d.mood = "chase";
  d.goal = null;
  d.chaseUntil = state.time + (d.kind === "rex" ? 24 : 30);
  if (d.kind === "rex") {
    soundRoar();
    shake = 0.8;
    say("The T. REX has seen you! Run, or stand perfectly still!", 4);
  } else if (d.kind === "phantom") {
    soundRoar();
    shake = 1;
    say("Something HUGE and pale was standing right there, invisible against the rocks... it's the PHANTOM REX! RUN! (Only a Titan Rex scares it.)", 6);
  } else if (d.kind === "nightfang") {
    soundRoar();
    shake = 0.4;
    say("Two red eyes glint in the dark... then a flash of gold stripes. It's NIGHTFANG! RUN! (Only a Titan Rex scares it.)", 6);
  } else if (d.kind === "thorn") {
    soundRoar();
    shake = 0.5;
    say("The THORN REX rattles its glowing quills at you! Keep moving, or its quills will make you sleepy!", 6);
  } else if (d.kind === "brute") {
    soundRoar();
    shake = 1.2;
    say("The ground shakes... out of the fog stomps the BRUTE REX, all four arms reaching for you! RUN!", 6);
  } else if (d.kind === "eclipse") {
    soundRoar();
    shake = 1.4;
    say("The air shimmers, and a monster appears out of nowhere: black and gold, with glowing quills... THE ECLIPSE REX! RUN FOR YOUR LIFE!", 7);
  } else if (d.kind === "skyclaw") {
    soundScreech();
    say("Skyclaws! Bat-winged raptors! They can glide up after you, even if you fly with your Jet wings, unless you go REALLY high!", 5);
  } else if (d.herd.bite) {
    soundGrowl();
    say("A" + (/^[AEIOU]/.test(SPECIES[d.kind].name) ? "n " : " ") + SPECIES[d.kind].name + " has seen you! RUN, or throw a flare!", 4);
  } else {
    soundGrowl();
  }
}

// ----- Your raptors -----
// state.pets is the list of your raptors: { name, grow, fedAt, skill, trainedAt, fetchAt }.
// Each one also has a dinosaur on the island, with isPet set and "pet" saying which one it is.
function addPets() {
  let raptors = 0;
  state.pets.forEach(function (p, n) {
    // Raptors take turns at the four raptor colours. Other kinds have a look of their own.
    const look = p.kind === "raptor" ? (raptors % 4 ? "pet" + (raptors % 4) : "pet") : "pet" + p.kind;
    if (p.kind === "raptor") raptors++;
    if (dinos.some(function (d) { return d.isPet && d.pet === n; })) return;
    const foot = homeSpot("foot");
    dinos.push({ kind: look, isPet: true, pet: n, herd: { walk: 3, run: 9.5, act: "pet" }, x: foot.x + 2 + n, z: foot.z + 2, y: 0, yaw: 0, mood: "roam", goal: null, wait: 0, stun: 0, fleeUntil: 0, moving: 0, model: null, sign: null, id: 999 + n });
  });
}

const FETCH_WORDS = { stick: "a stick", stone: "a stone", vine: "a vine", berry: "a berry" };

// Each raptor follows you about, a little to one side so they don't bump into each other.
// When you are up in the treehouse, they wait at the bottom. When told to stay, they stay.
// ----- Your raptors follow you down into the maintenance tunnels -----
// The tunnels are just big enough for raptors. Your other pets don't fit, so they wait up top.
// Down there, your raptors follow the path you walked (so they stay inside the tunnels).
const underTrail = [];
let wasUnder = false;
function raptorPet(p) {
  return RAPTOR_KINDS.some(function (k) { return petIs(p, k); });
}
function trackUnder() {
  if (me.under && !wasUnder) {
    underTrail.length = 0;
    const raptors = dinos.filter(function (d) { return d.isPet && !state.locked && !state.stay && state.pets[d.pet] && raptorPet(state.pets[d.pet]) && gap(d, me) < 60; });
    const others = dinos.filter(function (d) { return d.isPet && !state.locked && state.pets[d.pet] && !raptorPet(state.pets[d.pet]) && gap(d, me) < 40; });
    for (const d of raptors) { d.followUnder = true; d.x = me.x; d.z = me.z; }
    if (raptors.length) say(raptors.map(function (d) { return state.pets[d.pet].name; }).join(" and ") + (raptors.length > 1 ? " scramble" : " scrambles") + " down the ladder after you!" + (others.length ? " (Your bigger pets are too big for the tunnels, so they wait up top.)" : ""), 4);
  }
  if (!me.under && wasUnder) {
    // Back up: your raptors pop out of the hatch beside you
    for (const d of dinos) {
      if (!d.followUnder) continue;
      d.followUnder = false;
      d.under = false;
      d.x = me.x + (Math.random() - 0.5) * 3;
      d.z = me.z + 1.5 + Math.random() * 2;
      d.y = groundAt(d.x, d.z);
    }
  }
  wasUnder = me.under;
  if (!me.under) return;
  const last = underTrail[underTrail.length - 1];
  if (!last || Math.hypot(me.x - last.x, me.z - last.z) > 0.6) {
    underTrail.push({ x: me.x, z: me.z });
    if (underTrail.length > 80) underTrail.shift();
  }
}
function followUnder(d, dt) {
  d.under = true;
  d.y = UNDER_Y;
  // Each raptor keeps its own place in the line behind you
  const place = dinos.filter(function (o) { return o.followUnder; }).indexOf(d);
  const back = 4 + place * 4;
  const spot = underTrail[Math.max(0, underTrail.length - 1 - back)] || { x: me.x, z: me.z };
  const far = Math.hypot(spot.x - d.x, spot.z - d.z);
  if (far > 15) { d.x = spot.x; d.z = spot.z; d.moving = 0; return; }      // (you took a ladder: it catches up)
  if (far < 0.3) { d.moving = 0; return; }
  const step = Math.min(far, (far > 4 ? 10 : 5) * dt);
  d.x += (spot.x - d.x) / far * step;
  d.z += (spot.z - d.z) / far * step;
  d.yaw = Math.atan2(-(spot.x - d.x), -(spot.z - d.z));
  d.moving = step / dt;
}
function updatePet(d, dt) {
  const p = state.pets[d.pet];
  d.hop = 0;
  if (me.under) {
    if (d.followUnder && !state.locked) return followUnder(d, dt);
    d.moving = 0;              // (waiting up top for you to come back)
    return;
  }
  // (Your Titan Rex, darted asleep by the hunters, or carried off in their cage)
  if (p.kind === "titan" && p.away) { d.x = 99999; d.z = 99999; return; }
  if (p.kind === "titan" && state.raid && state.raid.asleep) { d.moving = 0; return; }
  if (d.course !== undefined) return runCourse(d, p, dt);
  if (state.locked) {
    // Locked in the barn, fast asleep
    d.x = HOME.x + BARN.x;
    d.z = HOME.z + BARN.z;
    d.moving = 0;
    return;
  }
  if (me.riding === d.pet) {
    // You are riding it: it goes wherever you go
    d.x = me.x;
    d.z = me.z;
    d.yaw = me.yaw;
    d.moving = me.moving ? (me.running ? 11 : 7) : 0;
    return;
  }
  // A grown-up Compsognathus sniffs out berries for you
  if (p.kind === "compy" && p.grow >= 1 && !me.up && !state.stay && gap(d, me) < 14) {
    if (!p.fetchAt) p.fetchAt = state.time + 30;
    else if (state.time > p.fetchAt) {
      p.fetchAt = state.time + 35 + Math.random() * 15;
      give("berry", 2);
      soundPick();
      say(p.name + " scampers back with two berries in its mouth!", 3);
    }
  }
  // A grown-up Oviraptor pecks about in the bushes and brings you fruit
  if (p.kind === "ovi" && p.grow >= 1 && !me.up && !state.stay && gap(d, me) < 14) {
    if (!p.fetchAt) p.fetchAt = state.time + 30;
    else if (state.time > p.fetchAt) {
      p.fetchAt = state.time + 40 + Math.random() * 20;
      const banana = Math.random() < 0.5;
      give(banana ? "banana" : "berry", 2);
      soundPick();
      say(p.name + " pecks about in the bushes and proudly brings you two " + (banana ? "bananas" : "berries") + "!", 3);
    }
  }
  if (d.goal) {
    // Seeing off a dinosaur
    if (stepTo(d, d.goal.x, d.goal.z, d.herd.run, dt) < 3 || gap(d, me) > 50 || state.time > (d.goalUntil || 0)) d.goal = null;
    return;
  }
  // Trained to fetch: every so often it brings you something
  if (p.skill >= 2 && p.grow >= 1 && !me.up && !state.stay && gap(d, me) < 14) {
    if (!p.fetchAt) p.fetchAt = state.time + 40;
    else if (state.time > p.fetchAt) {
      p.fetchAt = state.time + 45 + Math.random() * 25;
      const type = ["stick", "stone", "vine", "berry"][Math.floor(Math.random() * 4)];
      give(type, 1);
      soundPick();
      say(p.name + " trots up and drops " + FETCH_WORDS[type] + " at your feet. Good raptor!", 3);
    }
  }
  // A grown-up Brachiosaurus snaps branches off the treetops for you
  if (p.kind === "brach" && p.grow >= 1 && !me.up && !state.stay && gap(d, me) < 18) {
    if (!p.fetchAt) p.fetchAt = state.time + 35;
    else if (state.time > p.fetchAt) {
      p.fetchAt = state.time + 40 + Math.random() * 20;
      d.rearUntil = state.time + 5;        // (it stands up on its back legs to reach)
      const vine = Math.random() < 0.4;
      give(vine ? "vine" : "wood", vine ? 2 : 1);
      soundChop();
      say(p.name + " stretches up, snaps " + (vine ? "some vines" : "a branch") + " off a tall tree, and drops " + (vine ? "them" : "it") + " beside you.", 4);
    }
  }
  if (state.stay) return;
  const base = me.up ? homeSpot("foot") : me;
  const slot = d.pet * 0.785 + 2.3 + Math.floor(d.pet / 8) * 0.39;
  const away = 2.2 + SPECIES[d.kind].size * 0.45 + Math.floor(d.pet / 8) * 3;   // (big pets walk a bit further off, and a big gang walks in rings)
  const to = { x: base.x + Math.cos(slot) * away, z: base.z + Math.sin(slot) * away };
  const far = gap(d, to);
  if (far > 60) {
    // Left far behind: it catches up in a flash
    d.x = to.x;
    d.z = to.z;
  } else if (far > 1.2) {
    stepTo(d, to.x, to.z, far > 9 ? d.herd.run : d.herd.walk, dt);
  }
}

// ----- The training course -----
// The raptor runs to the start, then races round the yard, jumping over the three logs.
const COURSE_TIME = 9;
function coursePoint(t) {
  const a = YARD.gate + 0.9 + t * 1.15;
  let hop = 0;
  for (const log of YARD_LOGS) {
    const turn = Math.atan2(Math.sin(a - log), Math.cos(a - log));
    if (Math.abs(turn) < 0.3) hop = Math.max(hop, Math.cos(turn / 0.3 * Math.PI / 2) * 1.2);
  }
  return { x: HOME.x + YARD.x + Math.cos(a) * YARD_RUN, z: HOME.z + YARD.z + Math.sin(a) * YARD_RUN, hop: hop };
}

function runCourse(d, p, dt) {
  if (d.course < 0) {
    // Getting to the start line
    const start = coursePoint(0);
    if (stepTo(d, start.x, start.z, d.herd.run, dt) < 0.6) d.course = 0;
    return;
  }
  d.course += dt;
  if (d.course >= COURSE_TIME) {
    d.course = undefined;
    p.skill++;
    p.trainedAt = state.time;
    sound(playJingle);
    say(p.name + " finished the course and learnt a new trick: " + TRICKS[p.skill] + ".", 10);
    checkGoals();
    save();
    return;
  }
  const now = coursePoint(d.course);
  const next = coursePoint(d.course + 0.05);
  d.x = now.x;
  d.z = now.z;
  d.hop = now.hop;
  d.yaw = Math.atan2(-(next.x - now.x), -(next.z - now.z));
  d.moving = 9;
}

// ----- Pterosaurs -----
// They circle high over the island. Now and then one dives at you, if it can see you:
// out in the open, or up in your treehouse. Under thick trees you are hidden.
const flyers = [];
let pteroAt = 0;              // when the next attack may happen
const rollFly = seeded(77);

function makeFlyers() {
  for (const f of flyers) {
    if (f.model) scene.remove(f.model.group);
  }
  flyers.length = 0;
  for (let n = 0; n < 4; n++) {
    const home = n < 2 ? RIDGE : { x: 0, z: 0, r: 190 };
    const spot = landSpot(home, rollFly);
    flyers.push({ kind: "ptero", id: n, x: spot.x, y: 58, z: spot.z, cx: spot.x, cz: spot.z, aim: null, angle: rollFly() * 6.28, turn: n % 2 ? 1 : -1, mode: "circle", until: 0, passes: 0, vx: 0, vy: 0, vz: 0, model: null });
  }
  pteroAt = state.time + 90;
}

// Can the pterosaurs see you (and get at you)? Not under thick trees, and not close to a burning flare.
// (In Treetop Island 2 they never come for you in your treehouse, or anywhere near a bird scarer)
function inTheOpen() {
  if (state.built.icedino && gap(me, HOME) < KEEP_FAR) return false;    // (they think the ice dinosaur is a monster)
  return !me.up && forestAt(me.x, me.z) < 0.3 && !flareNear(me, 18) && !petNear("ptero", me, 30) && !scarerNear(me);
}

function scareFlyer(f, seconds) {
  f.mode = "flee";
  f.until = state.time + seconds;
  f.passes = 0;
}

// Move a flyer in a straight line towards a spot, at a speed. Gives back how far away it still is.
function flyTo(f, x, y, z, speed, dt) {
  const dx = x - f.x, dy = y - f.y, dz = z - f.z;
  const far = Math.hypot(dx, dy, dz);
  if (far < 0.01) return 0;
  const step = Math.min(far, speed * dt);
  f.vx = dx / far * speed;
  f.vy = dy / far * speed;
  f.vz = dz / far * speed;
  f.x += dx / far * step;
  f.y += dy / far * step;
  f.z += dz / far * step;
  return far - step;
}

function updateFlyers(dt) {
  const safeUp = me.up && state.built.scarer;
  const busy = flyers.some(function (f) { return f.mode === "dive" || f.mode === "climb"; });
  const angry = state.time < (state.pteroAngry || 0);         // (you took a pterosaur egg!)
  if (!busy && state.time > pteroAt && ((timeOfDay() < DUSK && state.day >= 2) || angry) && inTheOpen() && !safeUp && !me.out) {
    // Time for an attack! The nearest pterosaur dives.
    pteroAt = state.time + 70 + Math.random() * 60;
    const f = flyers.slice().sort(function (a, b) { return gap(a, me) - gap(b, me); })[0];
    if (f && gap(f, me) < 260) {
      f.mode = "dive";
      f.passes = 2;
      soundScreech();
      say("SCREEEECH! A pterosaur is diving at you! Jab it with your spear (Space), or hide under the trees.", 6);
    }
  }
  for (const f of flyers) {
    if (f.mode === "circle") {
      // Glide in big slow circles, and drift across the island
      if (!f.aim || Math.hypot(f.cx - f.aim.x, f.cz - f.aim.z) < 5) f.aim = landSpot({ x: 0, z: 0, r: 380 }, Math.random);
      const dx = f.aim.x - f.cx, dz = f.aim.z - f.cz;
      const far = Math.hypot(dx, dz);
      f.cx += dx / far * 3 * dt;
      f.cz += dz / far * 3 * dt;
      f.angle += f.turn * 0.32 * dt;
      const x = f.cx + Math.cos(f.angle) * 26;
      const z = f.cz + Math.sin(f.angle) * 26;
      flyTo(f, x, 58 + Math.sin(f.angle * 2) * 5, z, 14, dt);
    } else if (f.mode === "dive") {
      if (!inTheOpen() || safeUp) {
        scareFlyer(f, 6);
        if (me.up) say("The pterosaur can't get at you in your treehouse!", 3);
        else if (scarerNear(me)) say("The bird scarer's flashing blades frighten the pterosaur away!", 3);
        else if (flareNear(me, 18)) say("The pterosaur swerves away from the flare!", 3);
        else if (!inTheOpen()) say("The pterosaur can't see you under the trees.", 3);
        continue;
      }
      const far = flyTo(f, me.x, me.y - 0.35, me.z, 19, dt);
      if (state.lit && far < 10) {
        scareFlyer(f, 8);
        say("The pterosaur swerves away from your torch!", 3);
        continue;
      }
      const guard = dinos.find(function (d) { return d.isPet && !state.locked && state.pets[d.pet].skill >= 3 && state.pets[d.pet].grow >= 1 && Math.hypot(d.x - f.x, d.z - f.z) < 5 && f.y - d.y < 5; });
      if (guard) {
        scareFlyer(f, 12);
        guard.hop = 1;
        soundGrowl();
        say(state.pets[guard.pet].name + " leaps up and snaps at the pterosaur. It flaps away!", 4);
        continue;
      }
      if (far < 1.4) {
        hurt(8, f, "A pterosaur swoops down and pecks you!");
        if (Math.random() < 0.4) stealFood(f);
        f.passes--;
        f.mode = "climb";
        f.until = state.time + 3.5;
        f.aim = { x: f.x + f.vx * 3, z: f.z + f.vz * 3 };
      }
    } else {
      // Climbing away after a swoop, or fleeing after being hit
      const away = f.mode === "flee" ? Math.atan2(f.x - me.x, f.z - me.z) : Math.atan2(f.aim.x - f.x, f.aim.z - f.z);
      flyTo(f, f.x + Math.sin(away) * 20, Math.max(f.y + 4, 60), f.z + Math.cos(away) * 20, f.mode === "flee" ? 16 : 12, dt);
      if (state.time > f.until) {
        if (f.mode === "climb" && f.passes > 0 && inTheOpen() && !safeUp && !state.lit) {
          f.mode = "dive";
          soundScreech();
        } else {
          // Back to circling, carrying on from here
          f.mode = "circle";
          f.angle = Math.atan2(f.z - f.cz, f.x - f.cx);
          f.cx = f.x - Math.cos(f.angle) * 26;
          f.cz = f.z - Math.sin(f.angle) * 26;
        }
      }
    }
  }
}

function poseFlyers(t) {
  for (const f of flyers) {
    const far = Math.hypot(f.x - camera.position.x, f.z - camera.position.z);
    if (!f.model) {
      if (far > 330) continue;
      f.model = makeFlyer();
      scene.add(f.model.group);
    }
    const m = f.model;
    m.group.visible = far < 350;
    if (!m.group.visible) continue;
    m.group.position.set(f.x, f.y, f.z);
    const level = Math.hypot(f.vx, f.vz);
    if (level > 0.1) m.group.rotation.y = Math.atan2(-f.vx, -f.vz);
    m.group.rotation.x = Math.atan2(f.vy, Math.max(level, 0.1)) * 0.8;
    m.group.rotation.z = f.mode === "circle" ? -f.turn * 0.35 : 0;
    // Flap hard when climbing, glide when circling, wings back when diving
    let flap = f.mode === "circle" ? 0.08 + Math.max(0, Math.sin(t * 0.7 + f.id)) * Math.sin(t * 5) * 0.35 : f.mode === "dive" ? -0.25 : Math.sin(t * 7 + f.id) * 0.55;
    m.wings[0].rotation.z = -flap;
    m.wings[1].rotation.z = flap;
    m.tips[0].rotation.y = f.mode === "dive" ? -0.7 : 0;
    m.tips[1].rotation.y = f.mode === "dive" ? 0.7 : 0;
  }
}

// Walking and running like a real dinosaur. Each step swings a leg forward while the other pushes
// back; the knees bend; the body bobs up and down twice a stride; big dinosaurs take slow, heavy
// steps, and little ones scurry. Running, two-legged dinosaurs lean forward with their tails held
// out stiff behind them, and four-legged ones trot with their legs moving in diagonal pairs.
function walkCycle(d, m, t, big) {
  const dt = Math.min(0.1, t - (d.walkAt || t));
  d.walkAt = t;
  const sp = SPECIES[d.kind], plan = PLANS[sp.plan];
  const legLong = Math.max(0.3, plan.hip * sp.size * BIG * big);
  const speed = d.moving || 0;
  const walk = d.herd.walk || 2, run = d.herd.run || walk * 3;
  const fast = speed > 0 ? clamp((speed - walk) / Math.max(0.5, run - walk), 0, 1) : 0;
  // how far round the stride it is (one full turn = two steps)
  d.stride = (d.stride || d.id) + dt * speed / (legLong * (1.3 + 0.7 * fast)) * Math.PI;
  const go = Math.min(1, speed / Math.max(0.5, walk));        // (from standing still up to walking)
  const swing = (0.38 + 0.3 * fast) * go;
  m.legs.forEach(function (leg, n) {
    const arm = !plan.quad && (n % 2 === 1 || n >= 4);       // (n >= 4: the Brute Rex's extra arms)
    const phase = d.stride + (n === 0 || n === 3 ? 0 : Math.PI);
    if (arm) {
      leg.rotation.x = Math.sin(phase) * 0.15 * go - 0.2 * fast;      // little arms tucked up when running
      if (sp.feats.includes("fourarms")) leg.rotation.x = 0.9 + Math.sin(t * 2 + n) * 0.15 + 0.3 * fast;     // (the Brute Rex reaches out with all four arms)
      return;
    }
    leg.rotation.x = Math.sin(phase) * swing;
    // The knee folds while the foot is lifted and swinging forward
    const lift = Math.max(0, Math.cos(phase)) * go;
    if (leg.userData.knee) leg.userData.knee.rotation.x = plan.quad ? -lift * (0.35 + 0.3 * fast) : lift * (0.6 + 0.5 * fast);
  });
  // The body bobs up and down, and rolls a little from side to side
  const bob = Math.abs(Math.sin(d.stride)) * legLong * (0.035 + 0.05 * fast) * go;
  m.group.position.y += bob;
  m.group.rotation.z += Math.sin(d.stride) * 0.025 * go;
  if (!plan.quad) m.group.rotation.x = -0.12 * fast;          // leaning forward when running
  // The tail swings in time with the steps (and is held out stiff when running), or sways gently
  m.tail.rotation.y = speed > 0 ? Math.sin(d.stride) * (0.14 - 0.08 * fast) : Math.sin(t * 1.2 + d.id) * 0.2;
  m.tail.rotation.x = plan.quad ? 0 : 0.1 * fast;
  // The head stays steady while the body bobs (like a bird's)
  m.head.rotation.x = -Math.abs(Math.sin(d.stride)) * 0.06 * go + 0.12 * fast * (plan.quad ? 0 : 1);
  // Standing still: breathing slowly
  if (!speed) m.group.scale.y = big * (1 + Math.sin(t * 1.6 + d.id) * 0.012);
}

// A Brachiosaurus sometimes stands up on its back legs to reach the leaves at the very top of the trees.
// The whole body tips back around its back feet, the neck stretches up, and the front legs dangle.
let sawRearing = false;
function rearUp(d, m, t, big) {
  const dt = Math.min(0.1, t - (d.poseAt || t));
  d.poseAt = t;
  const standing = !d.moving && !d.napping && d.mood === "roam" && Math.sin(t * 0.22 + d.id * 2.3) > 0.3;
  const want = standing || state.time < (d.rearUntil || 0) ? 1 : 0;
  d.rear = (d.rear || 0) + clamp(want - (d.rear || 0), -dt * 0.5, dt * 0.5);
  const k = d.rear * d.rear * (3 - 2 * d.rear);           // smooth in, smooth out
  const tip = 0.8 * k;                                    // how far it leans back
  const L = SPECIES[d.kind].size * BIG * big;
  const back = PLANS.S.body[2] * L * 0.55;                // where its back feet are
  // Tip back, but keep the back feet in the same place on the ground
  const slide = back * (1 - Math.cos(tip));
  m.group.rotation.x = tip;
  m.group.position.y += back * Math.sin(tip);
  m.group.position.x += slide * Math.sin(d.yaw);
  m.group.position.z += slide * Math.cos(d.yaw);
  m.tail.rotation.x = -0.65 * tip;
  if (k > 0.01) {
    m.head.rotation.x = -0.6 * k + (k > 0.9 ? Math.sin(t * 4 + d.id) * 0.06 : 0);     // (munching)
    m.legs[0].rotation.x = m.legs[2].rotation.x = -0.6 * k;
  }
  if (k > 0.9 && !sawRearing && !d.isPet && gap(d, me) < 45 && !me.up) {
    sawRearing = true;
    say("Look! The Brachiosaurus is standing up on its back legs to reach the leaves at the very top of the trees!", 5);
  }
}

function camouflage(d, m, want) {
  if (!m.seeThrough) {
    m.seeThrough = [];
    m.group.traverse(function (part) {
      if (part.isMesh) {
        part.material = part.material.clone();
        part.material.transparent = true;
        m.seeThrough.push(part.material);
      }
    });
  }
  d.camo = (d.camo === undefined ? 1 : d.camo) + (want - (d.camo === undefined ? 1 : d.camo)) * 0.05;
  for (const mat of m.seeThrough) mat.opacity = d.camo;
}

// ----- Drawing -----
const spitMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshBasicMaterial({ color: 0x9aff3a }), 12);
spitMesh.frustumCulled = false;
scene.add(spitMesh);

// Put every dinosaur's model where the dinosaur is, and make it move
function poseDinos(t) {
  for (const d of dinos) {
    const far = Math.hypot(d.x - camera.position.x, d.z - camera.position.z);
    if (!d.model) {
      if (far > 210) continue;                 // models are only built when you first get near
      d.model = SPECIES[d.kind].plan === "F" ? makeFlyer(d.kind) : makeDino(d.kind);
      d.model.group.rotation.order = "YXZ";
      d.sign = new THREE.Sprite(SIGNS.hunt);
      scene.add(d.model.group, d.sign);
    }
    const m = d.model;
    m.group.visible = far < 230 && !(d.isPet && state.locked) && !d.gone;     // (pets asleep in the barn are out of sight)
    d.sign.visible = false;
    if (!m.group.visible) continue;
    const big = d.isPet ? 0.3 + 0.7 * state.pets[d.pet].grow : 1;
    if (d.under) d.y = UNDER_Y;
    else d.y += (groundAt(d.x, d.z) - d.y) * 0.3;
    m.group.scale.setScalar(big);
    m.group.position.set(d.x, (d.under ? d.y : Math.max(d.y, -0.6)) + (d.hop || 0), d.z);
    m.group.rotation.set(0, d.yaw, d.mood === "sleep" ? 1.2 : d.stun > 0 ? 0.25 : 0);       // (asleep: lying on its side)
    if (m.wings) {
      // A pet pterosaur flutters along over your head
      m.group.scale.setScalar(big * 0.8);
      m.group.position.y = Math.max(d.y, 0) + 3 + big * 2.5 + Math.sin(t * 1.4 + d.id) * 0.5;
      const flap = Math.sin(t * (d.moving ? 7 : 4) + d.id) * 0.5;
      m.wings[0].rotation.z = -flap;
      m.wings[1].rotation.z = flap;
      continue;
    }
    walkCycle(d, m, t, big);
    const angry = (d.mood === "chase" || !!d.fight) && d.herd.act !== "thief";
    if (d.mood === "roam" && !d.moving && d.id % 2 && SPECIES[d.kind].diet === "plants") m.head.rotation.x = -0.45 + Math.sin(t * 3 + d.id) * 0.06;      // (grazing)
    // An Oviraptor sitting on its nest snuggles down over the eggs
    if (d.sitting && !d.moving) {
      m.group.position.y -= SPECIES[d.kind].size * BIG * 0.2;
      m.head.rotation.x = Math.sin(t * 2 + d.id) * 0.08;
    }
    if (SPECIES[d.kind].plan === "S") rearUp(d, m, t, big);
    if (m.jaw) m.jaw.rotation.x = angry ? -0.4 - Math.sin(t * 6) * 0.15 : -0.05;
    // Asleep for the night: lying down with its legs tucked under, and its head down
    if (d.napping && !m.wings) {
      const sp = SPECIES[d.kind];
      m.group.position.y -= PLANS[sp.plan].hip * sp.size * BIG * big * 0.62;
      m.legs.forEach(function (leg, n) { leg.rotation.x = PLANS[sp.plan].quad ? (n % 2 ? -1.0 : 1.0) : (n % 2 ? 0.6 : -1.4); });
      m.head.rotation.x = -0.35 + Math.sin(t * 0.8 + d.id) * 0.04;
      m.tail.rotation.y = 0.5;
    }
    // Eating its prey: head down, jaws chomping
    if (d.feeding) {
      m.head.rotation.x = -0.65 + Math.sin(t * 5 + d.id) * 0.12;
      if (m.jaw) m.jaw.rotation.x = -0.25 - Math.sin(t * 7) * 0.2;
    }
    // The Phantom Rex camouflages itself: almost invisible until it charges
    if (d.kind === "phantom" || d.kind === "eclipse") camouflage(d, m, d.mood === "chase" || d.napping ? 1 : 0.14);
    // A Skyclaw gliding spreads its bat wings out wide
    if (d.kind === "skyclaw") {
      const spread = 0.35 + Math.min(1, (d.hop || 0) / 1.5) * 1.0;
      m.legs[1].rotation.z = -spread;
      m.legs[3].rotation.z = spread;
    }
    const sign = d.mood === "sleep" || d.napping ? "zzz" : angry ? "hunt" : d.mood === "warn" || d.mood === "lured" ? "look" : d.isPet && petHungry(state.pets[d.pet]) ? "love" : null;
    if (sign) {
      d.sign.visible = true;
      d.sign.material = SIGNS[sign];
      d.sign.position.set(d.x, d.y + SPECIES[d.kind].size * 0.6 * big + 1.4, d.z);
      d.sign.scale.setScalar(far * 0.05 + 0.6);
    }
  }
  poseFlyers(t);
  spits.forEach(function (s, n) {
    if (n >= 12) return;
    helper.position.set(s.x, s.y, s.z);
    helper.rotation.set(0, 0, 0);
    helper.scale.set(1, 1, 1);
    helper.updateMatrix();
    spitMesh.setMatrixAt(n, helper.matrix);
  });
  spitMesh.count = Math.min(12, spits.length);
  spitMesh.instanceMatrix.needsUpdate = true;
}
