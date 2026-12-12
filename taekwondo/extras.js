// Taekwondo Journey: weapons, self-defence (Hosinsul), step sparring and theory.

// ================= Theory =================
// lv = the belt you need before it can be asked. a = the right answer, w = wrong answers.
const THEORY = [
  { lv: 0, q: "What does Taekwondo mean?", a: "The way of the foot and the fist", w: ["The art of flying", "Korean wrestling"] },
  { lv: 0, q: "What is the training hall called?", a: "Dojang", w: ["Dobok", "Tul"] },
  { lv: 0, q: "What is the Taekwondo uniform called?", a: "Dobok", w: ["Dojang", "Hogu"] },
  { lv: 0, q: "What does 'Charyot' mean?", a: "Attention", w: ["Bow", "Begin"] },
  { lv: 0, q: "What does 'Kyungye' mean?", a: "Bow", w: ["Stop", "Ready"] },
  { lv: 0, q: "Count to three in Korean:", a: "Hana, Dul, Set", w: ["Net, Dasot, Yosot", "Ilgop, Yodul, Ahop"] },
  { lv: 0, q: "What does the white belt stand for?", a: "Innocence: a beginner who is just starting", w: ["Danger", "Heaven"] },
  { lv: 1, q: "What does 'Sijak' mean?", a: "Begin", w: ["Stop", "Bow"] },
  { lv: 1, q: "What does 'Junbi' mean?", a: "Ready", w: ["Attention", "Kick"] },
  { lv: 1, q: "What does yellow stand for?", a: "Earth, where a plant puts down its roots", w: ["The sun", "Danger"] },
  { lv: 1, q: "What are the tenets of Taekwondo?", a: "Courtesy, Integrity, Perseverance, Self-Control, Indomitable Spirit", w: ["Speed, Power, Strength, Balance, Luck", "Kicking, Punching, Blocking, Jumping, Running"] },
  { lv: 2, q: "How many moves are in Chon-Ji?", a: "19", w: ["24", "21"] },
  { lv: 2, q: "What does Chon-Ji mean?", a: "Heaven and Earth", w: ["Flying tiger", "The great king"] },
  { lv: 2, q: "What does 'Makgi' mean?", a: "Block", w: ["Kick", "Punch"] },
  { lv: 2, q: "What does 'Jirugi' mean?", a: "Punch", w: ["Block", "Stance"] },
  { lv: 3, q: "What does 'Chagi' mean?", a: "Kick", w: ["Strike", "Bow"] },
  { lv: 3, q: "Who was Dan-Gun?", a: "The legendary founder of Korea", w: ["A famous monk", "A general"] },
  { lv: 3, q: "What does 'Goman' mean?", a: "Stop", w: ["Again", "Return"] },
  { lv: 4, q: "How many moves are in Do-San?", a: "24", w: ["19", "28"] },
  { lv: 4, q: "What does 'Baro' mean?", a: "Return to ready", w: ["Turn round", "Shout"] },
  { lv: 4, q: "What is a 'Tul'?", a: "A pattern", w: ["A belt", "A weapon"] },
  { lv: 5, q: "What does blue stand for?", a: "Heaven: the plant grows tall towards the sky", w: ["The sea", "Being sad"] },
  { lv: 5, q: "Who was Won-Hyo?", a: "A famous monk", w: ["A king", "An admiral"] },
  { lv: 6, q: "What is a 'Kihap'?", a: "A shout to focus your power", w: ["A kind of kick", "A belt knot"] },
  { lv: 6, q: "What is 'Sambo Matsogi'?", a: "Three-step sparring", w: ["Three kicks in a row", "A pattern"] },
  { lv: 7, q: "What does red stand for?", a: "Danger: a warning to stay careful and in control", w: ["Being angry", "Fire"] },
  { lv: 7, q: "What is 'Hosinsul'?", a: "Self-defence", w: ["A weapon", "A jump"] },
  { lv: 8, q: "Who was Toi-Gye?", a: "A great scholar", w: ["A sea captain", "A king"] },
  { lv: 8, q: "What does 'Matsogi' mean?", a: "Sparring", w: ["Breaking", "Bowing"] },
  { lv: 9, q: "What does black stand for?", a: "The opposite of white: maturity, skill and no fear of the dark", w: ["The night", "Being the strongest"] },
  { lv: 9, q: "Who founded ITF Taekwondo?", a: "General Choi Hong Hi", w: ["King Se-Jong", "Admiral Yi Soon-Sin"] },
  { lv: 10, q: "What does 'Kyokpa' mean?", a: "Breaking", w: ["Sparring", "Stretching"] },
  { lv: 10, q: "Choong-Moo is named after…", a: "Admiral Yi Soon-Sin, who built the turtle ship", w: ["King Kwang-Gae", "General Gae-Baek"] },
  { lv: 11, q: "In what year was the name Taekwondo chosen?", a: "1955", w: ["1910", "1988"] },
  { lv: 11, q: "What is a 1st to 3rd Dan called?", a: "Boosabum (assistant instructor)", w: ["Sahyun (master)", "Saseong (grand master)"] },
  { lv: 13, q: "What is a 4th to 6th Dan called?", a: "Sabum (instructor)", w: ["Boosabum", "Sahyun"] },
  { lv: 13, q: "How many patterns are there in ITF Taekwondo?", a: "24, like the 24 hours in a day", w: ["12, like the months", "100"] },
  { lv: 15, q: "What is a 7th or 8th Dan called?", a: "Sahyun (master)", w: ["Sabum", "Boosabum"] },
  { lv: 17, q: "What is a 9th Dan called?", a: "Saseong (grand master)", w: ["Sahyun", "Sabum"] },
  { lv: 19, q: "What did King Se-Jong invent?", a: "The Korean alphabet", w: ["The turtle ship", "Taekwondo"] },
  { lv: 19, q: "Which is the longest pattern?", a: "So-San (72 moves)", w: ["Chon-Ji", "Se-Jong"] },
];
const BELT_MEANINGS = [
  ["White", "Innocence, like a beginner who is just starting out."],
  ["Yellow", "The Earth, where a plant puts down its roots, as you build your foundation."],
  ["Blue", "Heaven, as the plant grows up into a tall tree."],
  ["Red", "Danger: a warning to stay careful and in control, and to the opponent to stay away."],
  ["Black", "The opposite of white: maturity and skill, and no fear of the darkness."],
];
const TERMS = [
  ["Dojang", "Training hall"], ["Dobok", "Uniform"], ["Ti", "Belt"], ["Sabum-nim", "Instructor"],
  ["Charyot", "Attention"], ["Kyungye", "Bow"], ["Junbi", "Ready"], ["Sijak", "Begin"], ["Goman", "Stop"], ["Baro", "Return to ready"],
  ["Tul", "Pattern"], ["Matsogi", "Sparring"], ["Hosinsul", "Self-defence"], ["Kyokpa", "Breaking"], ["Kihap", "Focusing shout"],
  ["Jirugi", "Punch"], ["Makgi", "Block"], ["Chagi", "Kick"], ["Taerigi", "Strike"], ["Tulgi", "Thrust"],
];

// ================= Self-defence (Hosinsul) =================
// pose: what the partner does. tech: the move you answer with.
const SELF_DEF = [
  { lv: 1, name: "Wrist grab", pose: "grab", tech: "lowblock", q: "Someone grabs your wrist. What do you do?",
    a: "Twist your wrist out towards their thumb and step back", w: ["Pull straight back as hard as you can", "Stand still and wait"] },
  { lv: 2, name: "Punch to the face", pose: "punch", tech: "innerblock", q: "Someone throws a punch at your face. What do you do?",
    a: "Block with an inner forearm block and step to the side", w: ["Close your eyes", "Lean forward towards the punch"] },
  { lv: 3, name: "Shoulder grab", pose: "grab", tech: "outerblock", q: "Someone grabs your shoulder from the front. What do you do?",
    a: "Circle your arm over theirs and push it away with an outer forearm block", w: ["Turn your back on them", "Grab their shoulder too"] },
  { lv: 4, name: "Push", pose: "push", tech: "guardblock", q: "Someone pushes you hard. What do you do?",
    a: "Step back into an L-stance so you keep your balance, and guard", w: ["Fall over backwards", "Push them back as hard as you can"] },
  { lv: 5, name: "Collar grab", pose: "collar", tech: "wedgeblock", q: "Someone grabs your collar with both hands. What do you do?",
    a: "Push their arms apart with a wedging block and step away", w: ["Grab their wrists and pull", "Lean back and hope"] },
  { lv: 7, name: "Bear hug from behind", pose: "hug", tech: "sittingpunch", q: "Someone hugs you tightly from behind. What do you do?",
    a: "Drop your weight low into a sitting stance and slip out sideways", w: ["Stand on tiptoe", "Lean back into them"] },
  { lv: 9, name: "Stick attack", pose: "stick", tech: "xrising", q: "Someone swings a stick down at your head. What do you do?",
    a: "Step in close and stop their arm with an X-fist rising block", w: ["Try to catch the stick", "Stand still"], techFallback: "risingblock" },
  { lv: 11, name: "Two attackers", pose: "punch", tech: "sidekick", q: "Two people come at you. What's the best thing to do?",
    a: "Keep them both in front of you, then get away to safety and shout for help", w: ["Fight them both", "Stand between them"] },
];

// ================= Weapons =================
const WEAPONS = [
  { id: "bong", name: "Long Staff", korean: "Bong", lv: 13, form: "Bong Form", count: 14 },
  { id: "danbong", name: "Short Stick", korean: "Dan Bong", lv: 15, form: "Dan Bong Form", count: 16 },
  { id: "nunchaku", name: "Nunchaku", korean: "Ssang Jeol Bong", lv: 17, form: "Ssang Jeol Bong Form", count: 18 },
  { id: "mokgeom", name: "Wooden Sword", korean: "Mok Geom", lv: 19, form: "Mok Geom Form", count: 20 },
  { id: "twin", name: "Twin Sticks", korean: "Ssang Dan Bong", lv: 21, form: "Ssang Dan Bong Form", count: 22 },
];
// Weapon moves (not part of normal gradings, so lv 99). label = what the key does with a weapon.
Object.assign(TECHS, {
  w_strike: { lv: 99, weapon: true, kind: "L", label: "Strike", tpl: "downStrike", st: "walk", name: "Overhead Strike", korean: "Naeryo Chigi" },
  w_side: { lv: 99, weapon: true, kind: "L", label: "Strike", tpl: "knifeOut", st: "sit", name: "Side Strike", korean: "Yop Chigi" },
  w_thrust: { lv: 99, weapon: true, kind: "U", label: "Thrust", tpl: "punchMid", st: "walk", name: "Thrust", korean: "Tulgi" },
  w_high: { lv: 99, weapon: true, kind: "K", label: "Block", tpl: "xHigh", st: "walk", name: "High Block", korean: "Nopunde Makgi" },
  w_low: { lv: 99, weapon: true, kind: "K", label: "Block", tpl: "lowBlock", st: "L", name: "Low Block", korean: "Najunde Makgi" },
  w_sweep: { lv: 99, weapon: true, kind: "J", label: "Sweep", tpl: "knifeIn", st: "sit", name: "Low Sweep", korean: "Hwi Duruki" },
  w_spin: { lv: 99, weapon: true, kind: "I", label: "Spin", tpl: "risingBlock", st: "close", name: "Spin", korean: "Dollyo", spin: true },
});
WEAPONS.forEach(w => PATTERNS.push({ name: w.form, lv: 99, count: w.count, weapon: w.id, meaning: "A form for the " + w.name.toLowerCase() + " (" + w.korean + "). Strike, thrust, block, sweep and spin!" }));

// The weapons themselves, held in the right hand (twin sticks: one in each hand)
function setWeapon(f, id) {
  (f.weaponParts || []).forEach(m => m.parent && m.parent.remove(m));
  f.weaponParts = [];
  f.weaponSpin = 0;
  if (!id) return;
  const wood = mat(0x8a5a2a, { roughness: 0.6 }), dark = mat(0x2b1d14), light = mat(0xd8b070, { roughness: 0.5 });
  const make = fore => {
    const g = new THREE.Group(); g.position.y = -FA; fore.add(g); f.weaponParts.push(g);
    return g;
  };
  const g = make(f.foreR);
  f.weaponMain = g;
  if (id === "bong") {
    part(G.cyl, wood, 0.02, 1.7, 0.02, 0, 0.25, 0, g).rotation.x = Math.PI / 2;
    g.children[0].position.set(0, 0, 0.25);
  }
  if (id === "danbong" || id === "twin") {
    const s = part(G.cyl, wood, 0.022, 0.6, 0.022, 0, 0, 0.22, g); s.rotation.x = Math.PI / 2;
    if (id === "twin") { const g2 = make(f.foreL); const s2 = part(G.cyl, wood, 0.022, 0.6, 0.022, 0, 0, 0.22, g2); s2.rotation.x = Math.PI / 2; }
  }
  if (id === "nunchaku") {
    const s = part(G.cyl, dark, 0.02, 0.3, 0.02, 0, 0, 0.12, g); s.rotation.x = Math.PI / 2;
    const swing = new THREE.Group(); swing.position.z = 0.29; g.add(swing);
    part(G.cyl, mat(0x999999, { metalness: 0.7 }), 0.005, 0.08, 0.005, 0, -0.04, 0, swing);
    part(G.cyl, dark, 0.02, 0.3, 0.02, 0, -0.23, 0, swing);
    f.weaponSwing = swing;
  }
  if (id === "mokgeom") {
    part(G.cyl, dark, 0.02, 0.22, 0.02, 0, 0, 0.02, g).rotation.x = Math.PI / 2;
    part(G.cyl, wood, 0.06, 0.015, 0.05, 0, 0, 0.13, g).rotation.x = Math.PI / 2;
    part(G.box, light, 0.045, 0.012, 0.8, 0, 0, 0.54, g);
  }
}
function updateWeapons(dt) {
  [me, teacher].forEach(f => {
    if (!f.weaponParts || !f.weaponParts.length) return;
    if (f.weaponSpin > 0) {
      f.weaponSpin -= dt;
      f.weaponParts.forEach(g => g.rotation.y += dt * 22);
    } else f.weaponParts.forEach(g => g.rotation.y *= 0.8);
    if (f.weaponSwing) f.weaponSwing.rotation.x = Math.sin(performance.now() / 120) * 0.5 + (f.weaponSpin > 0 ? 1.5 : 0);
  });
}
const weaponsUnlocked = () => WEAPONS.filter(w => save.belt >= w.lv);
const weaponsLearned = () => WEAPONS.filter(w => (save.practiced[w.form] || 0) >= 60);

// ================= Step sparring (Sambo / Ibo / Ilbo Matsogi) =================
let stepS = null;
// Which step sparring a grading tests, by the belt you have now (null = none yet)
function stepCount(target) {
  const b = target - 1;
  return b < 1 ? null : b <= 2 ? 3 : b <= 4 ? 2 : b <= 7 ? 1 : 0;
}
// The step sparring you'd practise now
function stepNow() { return stepCount(save.belt + 1) == null ? 3 : stepCount(save.belt + 1); }
const STEP_NAMES = { 3: "Three-step sparring (Sambo Matsogi)", 2: "Two-step sparring (Ibo Matsogi)", 1: "One-step sparring (Ilbo Matsogi)", 0: "Sitting sparring (Anjaso Matsogi)" };
const STEP_UNLOCK = { 3: 1, 2: 3, 1: 5, 0: 8 };
// Kneeling upright on the mat, for sitting sparring
const KNEEL = { t: [-0.1, -1, 0.06], s: [0, -0.1, -1] };
function kneelFrames(frames) {
  frames.forEach(fr => { fr.p.lR = { t: KNEEL.t.slice(), s: KNEEL.s.slice() }; fr.p.lL = mirLimb(KNEEL); fr.p.twist = 0; fr.p.yaw = 0; fr.p.lift = 0; });
  return frames;
}
const kneelPose = arms => kneelFrames([{ p: mkPose(arms, arms, "stand", "stand") }])[0].p;

function startStepSpar(how, onDone, force) {
  mode = "step";
  panel(null);
  const n = force != null ? force : how === "grading" ? stepCount(grading.g.to) : stepNow();
  const sit = n === 0;
  const o = getOpp();
  o.root.visible = true; setGear(o, null); setBelt(o, save.belt);
  placePerson(me, -0.5, SPAR_Z, Math.PI / 2); setPoseNow(me, sit ? kneelPose("ready") : POSES.ready);
  placePerson(o, sit ? 1.0 : 1.4, SPAR_Z, -Math.PI / 2); setPoseNow(o, POSES.ready);
  placePerson(teacher, -2.8, -1.2, Math.PI / 4); setPoseNow(teacher, POSES.ready);
  if (how === "grading") showExaminers(true, grading.gm);
  camTo(0.4, 1.5, 4.4, 0.4, 0.95, 0.6);
  const attacks = n || 1;
  stepS = { n, attacks, sit, i: 0, how, onDone, phase: "intro", score: 0, total: attacks + 1, t: 0, mx: -0.5, ox: sit ? 1.0 : 1.4, blocked: false };
  say("<b>" + STEP_NAMES[n] + "</b>. " + (sit ? "You stay kneeling on the mat! " : "") + "Your partner attacks " + attacks + " time" + (attacks > 1 ? "s" : "") + ": block each one with <kbd>K</kbd> when you see the !, then counter-attack with <kbd>J</kbd> or <kbd>I</kbd>.", "Sabum-nim");
  wait = { t: 2.4, fn: () => { goToPose(me, sit ? kneelPose("guard") : POSES.guard, 0.3); nextStepAttack(); } };
}

function nextStepAttack() {
  const s = stepS;
  if (s.i >= s.attacks) {
    s.phase = "counter"; s.t = 0;
    say("Now <b>counter-attack</b>! Press <kbd>J</kbd> or <kbd>I</kbd>.", "Sabum-nim");
    return;
  }
  s.phase = "attack"; s.t = 0; s.blocked = false;
  if (!s.sit) s.ox -= 0.42;
  playFrames(getOpp(), techFrames(s.sit ? "downknife" : s.i % 2 ? "highpunch" : "punch", s.i % 2 ? "L" : "R"));
  getOpp().anim.t = -0.35;
}

function stepInput(kind) {
  const s = stepS;
  if (!s) return;
  if (s.phase === "attack" && kind === "K" && !s.blocked) {
    if (s.t > 0.15 && s.t < 0.8) {
      s.blocked = true;
      const fr = techFrames(s.sit ? "risingblock" : s.i % 2 ? "risingblock" : "innerblock", s.i % 2 ? "L" : "R");
      playFrames(me, s.sit ? kneelFrames(fr) : fr);
      playTone(0, 0.06, 900, 600, 0.12);
    } else { s.early = true; toast("Too early!"); }
  }
  if (s.phase === "counter" && (kind === "J" || kind === "I")) {
    s.phase = "done";
    s.score++;
    if (s.sit) { playFrames(me, kneelFrames(techFrames("punch", "R"))); sfx.whoosh(); }
    else { s.mx += 0.3; doTech(me, kind === "I" ? "frontkick" : "punch", "R"); }
    flashResult("Counter!", 1);
    finishStepSoon();
    setTimeout(() => goToPose(getOpp(), mkPose("guard", "guard", "lFront", "lBack", { lean: -0.3 }), 0.1), 350);
  }
}

function updateStep(dt) {
  const s = stepS;
  if (!s) return;
  const o = getOpp();
  me.root.position.x += (s.mx - me.root.position.x) * Math.min(1, dt * 8);
  o.root.position.x += (s.ox - o.root.position.x) * Math.min(1, dt * 8);
  alertSprite.visible = s.phase === "attack" && s.t < 0.75 && !s.blocked;
  alertSprite.position.set(o.root.position.x, 2.15, SPAR_Z);
  if (s.phase === "attack") {
    s.t += dt;
    if (s.t >= 0.9) {
      if (s.blocked) { s.score++; flashResult("Blocked!", 1); sfx.good(); }
      else { flashResult("Missed the block", 0); sfx.bad(); }
      s.i++;
      if (!s.sit) s.mx -= 0.42;
      s.phase = "wait";
      wait = { t: 0.6, fn: () => { goToPose(me, s.sit ? kneelPose("guard") : POSES.guard, 0.2); nextStepAttack(); } };
    }
  }
  if (s.phase === "counter") {
    s.t += dt;
    if (s.t > 1.8) { s.phase = "done"; flashResult("Too slow", 0); finishStepSoon(); }
  }
}

function finishStepSoon() {
  const s = stepS;
  wait = { t: 1.3, fn: () => {
    const pct = Math.round(100 * s.score / s.total);
    alertSprite.visible = false;
    stepS = null;
    getOpp().root.visible = false;
    if (s.how === "grading") { s.onDone(pct); return; }
    goHub();
    sfx[pct >= 50 ? "clap" : "bad"]();
    panel("<h2>" + STEP_NAMES[s.n] + ": " + pct + "%</h2><p>" + (pct >= 75 ? "Great blocking and a strong counter!" : "Press K just as the ! appears, then counter quickly.") + '</p><button data-go="stepspar" data-n="' + s.n + '">🔁 Again</button><button class="back" data-go="more">← Back</button>');
  } };
}

// ================= Self-defence =================
let sd = null;
function startSelfDef(how, onDone) {
  mode = "selfdef";
  panel(null);
  const lvl = how === "grading" ? grading.g.to - 1 : save.belt;
  let list = SELF_DEF.filter(x => x.lv <= Math.max(1, lvl));
  list = list.sort(() => Math.random() - 0.5).slice(0, how === "grading" ? 2 : 3);
  const o = getOpp();
  o.root.visible = true; setGear(o, null); setBelt(o, Math.min(27, save.belt + 2));
  placePerson(teacher, -2.8, -1.2, Math.PI / 4); setPoseNow(teacher, POSES.ready);
  if (how === "grading") showExaminers(true, grading.gm);
  sd = { list, i: -1, how, onDone, score: 0 };
  say("<b>Self-defence (Hosinsul).</b> Choose the right way to escape. Remember: the best self-defence is to stay calm, get away and tell a grown-up.", "Sabum-nim");
  wait = { t: 2.2, fn: nextScenario };
}

function nextScenario() {
  sd.i++;
  const o = getOpp();
  if (sd.i >= sd.list.length) return finishSelfDef();
  const sc = sd.list[sd.i];
  placePerson(me, -0.4, SPAR_Z, Math.PI / 2); setPoseNow(me, POSES.ready);
  const behind = sc.pose === "hug";
  placePerson(o, behind ? -0.85 : 0.25, SPAR_Z, Math.PI / 2 * (behind ? 1 : -1)); setPoseNow(o, POSES.ready);
  camTo(0.2, 1.5, 3.4, -0.1, 1.0, SPAR_Z);
  const poses = {
    grab: mkPose("punchMid", "side", "walkFront", "walkBack", { lean: 0.1 }),
    punch: mkPose("punchHigh", "hip", "walkFront", "walkBack"),
    push: mkPose("palmPush", "palmPush", "walkFront", "walkBack", { lean: 0.15 }),
    collar: mkPose("punchHigh", "punchHigh", "walkFront", "walkBack"),
    hug: mkPose("across", "across", "stand", "stand"),
    stick: mkPose("overhead", "hip", "walkFront", "walkBack"),
  };
  goToPose(o, poses[sc.pose] || poses.grab, 0.35);
  if (sc.pose === "stick") setWeapon(o, "danbong");
  if (sc.pose === "push") me.root.position.x -= 0.15;
  const opts = [sc.a].concat(sc.w).sort(() => Math.random() - 0.5);
  sd.opts = opts;
  sd.answered = false;
  say("<b>" + sc.name + "!</b>", "Sabum-nim");
  let h = "<h2>" + sc.q + "</h2>";
  opts.forEach((t, k) => { h += '<button data-sd="' + k + '"><kbd>' + (k + 1) + "</kbd> " + t + "</button>"; });
  panel(h);
}

function sdAnswer(k) {
  if (!sd || sd.answered || sd.opts[k] == null) return;
  sd.answered = true;
  const sc = sd.list[sd.i];
  const o = getOpp();
  panel(null);
  if (sd.opts[k] === sc.a) {
    sd.score++;
    const tech = TECHS[sc.tech] ? sc.tech : sc.techFallback;
    doTech(me, tech, "R");
    sfx.good();
    flashResult("Escaped!", 1);
    wait = { t: 0.4, fn: () => {
      goToPose(o, mkPose("side", "side", "lFront", "lBack", { lean: -0.3 }), 0.2);
      o.root.position.x += sc.pose === "hug" ? -0.5 : 0.6;
      say("Well done! " + sc.a + ".", "Sabum-nim");
      wait = { t: 2.2, fn: () => { setWeapon(o, null); nextScenario(); } };
    } };
  } else {
    sfx.bad();
    flashResult("Not the best choice", 0);
    say("Not quite. The best answer: <b>" + sc.a + "</b>.", "Sabum-nim");
    wait = { t: 3, fn: () => { setWeapon(o, null); nextScenario(); } };
  }
}

function finishSelfDef() {
  const s = sd;
  sd = null;
  getOpp().root.visible = false;
  const pct = Math.round(100 * s.score / s.list.length);
  if (s.how === "grading") { s.onDone({ score: s.score, n: s.list.length }); return; }
  goHub();
  sfx[pct >= 50 ? "clap" : "bad"]();
  panel("<h2>Self-defence: " + s.score + "/" + s.list.length + "</h2><p>" + (pct === 100 ? "Perfect! You know how to keep yourself safe." : "Keep learning! Real self-defence is about staying calm and getting away.") + '</p><button data-go="selfdef">🔁 Again</button><button class="back" data-go="more">← Back</button>');
}

// ================= Theory quiz =================
let quiz = null;
function startQuiz(how, n, onDone) {
  const lvl = how === "grading" ? grading.g.to - 1 : save.belt;
  const pool = THEORY.filter(q => q.lv <= lvl).sort(() => Math.random() - 0.5).slice(0, n);
  quiz = { pool, i: -1, score: 0, how, onDone };
  mode = "quiz";
  nextQuestion();
}
function nextQuestion() {
  quiz.i++;
  if (quiz.i >= quiz.pool.length) {
    const q = quiz; quiz = null;
    if (q.how === "grading") { q.onDone({ score: q.score, n: q.pool.length }); return; }
    goHub();
    sfx[q.score >= q.pool.length * 0.6 ? "clap" : "bad"]();
    panel("<h2>Theory quiz: " + q.score + "/" + q.pool.length + "</h2><p>" + (q.score === q.pool.length ? "Perfect! You know your stuff." : "Read the Theory Book and try again!") + '</p><button data-go="quiz">🔁 New quiz</button><button data-go="theory">📚 Theory Book</button><button class="back" data-go="more">← Back</button>');
    return;
  }
  const q = quiz.pool[quiz.i];
  quiz.opts = [q.a].concat(q.w).sort(() => Math.random() - 0.5);
  quiz.answered = false;
  let h = '<div class="count">' + (quiz.how === "grading" ? "Grading theory · " : "Theory quiz · ") + "Question " + (quiz.i + 1) + " of " + quiz.pool.length + "</div><h2>" + q.q + "</h2>";
  quiz.opts.forEach((t, k) => { h += '<button data-qz="' + k + '"><kbd>' + (k + 1) + "</kbd> " + t + "</button>"; });
  panel(h);
  say(quiz.how === "grading" ? "Theory question!" : "Let's see what you know.", quiz.how === "grading" ? examinerName() : "Sabum-nim");
}
function quizAnswer(k) {
  if (!quiz || quiz.answered || quiz.opts[k] == null) return;
  quiz.answered = true;
  const q = quiz.pool[quiz.i];
  const ok = quiz.opts[k] === q.a;
  if (ok) { quiz.score++; sfx.good(); flashResult("Correct!", 1); }
  else { sfx.bad(); flashResult("Wrong", 0); }
  document.querySelectorAll("#panel [data-qz]").forEach(b => {
    const t = quiz.opts[+b.dataset.qz];
    b.classList.add(t === q.a ? "right" : (+b.dataset.qz === k ? "wrong" : "dim"));
  });
  wait = { t: 1.3, fn: nextQuestion };
}

function showTheoryBook() {
  let h = "<h2>📚 Theory Book</h2><h3>The tenets</h3><p>" + TENETS.join(" · ") + "</p>";
  h += "<h3>What the belt colours mean</h3>";
  BELT_MEANINGS.forEach(([c, m]) => { h += "<p><b>" + c + ":</b> " + m + "</p>"; });
  h += "<h3>Korean words</h3><div class=\"terms\">";
  TERMS.forEach(([k, e]) => { h += "<span><b>" + k + "</b> " + e + "</span>"; });
  h += "</div><h3>Counting</h3><p>" + COUNT.map((c, i) => (i + 1) + " " + c).join(" · ") + "</p>";
  h += "<h3>Your patterns</h3>";
  PATTERNS.filter(p => p.lv <= save.belt + 1 && !p.weapon).forEach(p => { h += "<p><b>" + p.name + "</b> (" + p.count + " moves): " + p.meaning + "</p>"; });
  h += '<button data-go="quiz">❓ Quiz me</button><button class="back" data-go="more">← Back</button>';
  panel(h);
}

function showMore() {
  let h = "<h2>More training</h2>";
  h += '<button data-go="spar">🥊 Free sparring <span class="pill">' + (save.belt >= 11 ? "full contact" : "non-contact") + "</span></button>";
  [3, 2, 1, 0].forEach(n => {
    const open = save.belt >= STEP_UNLOCK[n];
    h += '<button data-go="stepspar" data-n="' + n + '"' + (open ? "" : " disabled") + ">🤝 " + STEP_NAMES[n] + (open ? "" : " <small>from " + BELTS[STEP_UNLOCK[n]].name + "</small>") + "</button>";
  });
  h += '<button data-go="selfdef"' + (save.belt >= 1 ? "" : " disabled") + '>🛡️ Self-defence (Hosinsul)' + (save.belt >= 1 ? "" : " <small>from Yellow Tip</small>") + "</button>";
  h += '<button data-go="weapons"' + (save.belt >= 13 ? "" : " disabled") + '>⚔️ Weapons' + (save.belt >= 13 ? "" : " <small>from 2nd Dan</small>") + "</button>";
  h += '<button data-go="breaking">🪵 Board breaking</button>';
  h += '<button data-go="theory">📚 Theory Book</button><button data-go="quiz">❓ Theory quiz</button>';
  h += '<button class="back" data-go="hub">← Back</button>';
  panel(h);
}

function showWeapons() {
  let h = "<h2>⚔️ Weapons</h2><p>Each weapon has a form to learn. Weapon keys: <b>L</b> strike · <b>U</b> thrust · <b>K</b> block · <b>J</b> sweep · <b>I</b> spin.</p>";
  WEAPONS.forEach(w => {
    const open = save.belt >= w.lv;
    const best = save.practiced[w.form] || 0;
    h += '<button data-go="pattern" data-p="' + w.form + '"' + (open ? "" : " disabled") + ">" + w.name + "<small>" + w.korean + (open ? "" : " · from " + BELTS[w.lv].name) + "</small>" + (open && best ? '<span class="pill' + (best >= 60 ? " done" : "") + '">' + best + "%</span>" : "") + "</button>";
  });
  h += '<p class="muted">Gradings after 2nd Dan include a weapon form, so learn at least one before your Sam Dan Bo grading!</p><button class="back" data-go="more">← Back</button>';
  panel(h);
}

document.getElementById("panel").addEventListener("click", e => {
  const a = e.target.closest("[data-sd]"); if (a) sdAnswer(+a.dataset.sd);
  const q = e.target.closest("[data-qz]"); if (q) quizAnswer(+q.dataset.qz);
});
document.addEventListener("keydown", e => {
  const k = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code];
  if (k == null) return;
  if (mode === "selfdef") sdAnswer(k);
  if (mode === "quiz") quizAnswer(k);
});
