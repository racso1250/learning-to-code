// Taekwondo Journey: learning, patterns, gradings and belts.

const $ = id => document.getElementById(id);
const SAVE_KEY = "tkd-journey-v3";
let save = null;
let mode = "title";
let run = null;        // the pattern being done right now
let grading = null;    // the grading in progress
let learnT = null;     // the move being learned
let breakT = null;     // board breaking
let wait = null;       // timed steps: {t, fn}

// ================= Saving =================

function freshSave(name) { return { v: 1, name: name || "Student", belt: 0, learned: {}, practiced: {}, reviewed: {}, history: [] }; }
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private window */ } }
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) return Object.assign(freshSave(), s); } catch (e) { /* none */ }
  return null;
}

// ================= Sounds =================

const sfx = {
  whoosh() { playNoise(0, 0.16, 2400, 600, 0.12); },
  kick() { playNoise(0, 0.22, 1800, 300, 0.16); },
  good() { playTone(0, 0.09, 880, 880, 0.1); playTone(0.08, 0.12, 1320, 1320, 0.1); },
  bad() { playTone(0, 0.25, 220, 150, 0.12); },
  kihap() { playTone(0, 0.35, 420, 300, 0.22); playNoise(0, 0.3, 1500, 500, 0.12); },
  crack() { playNoise(0, 0.25, 3000, 400, 0.45); playBonk(); },
  ouch() { playBonk(); playTone(0, 0.3, 300, 180, 0.12); },
  gong() { playTone(0, 1.6, 140, 130, 0.25); playTone(0, 1.6, 281, 270, 0.1); },
  clap() { for (let i = 0; i < 14; i++) playNoise(i * 0.07 + Math.random() * 0.04, 0.05, 3000, 1500, 0.08); },
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => playTone(i * 0.14, 0.3, f, f, 0.14)); },
};

// ================= HUD helpers =================

function say(text, who) {
  const c = $("caption");
  if (!text) { c.hidden = true; return; }
  c.hidden = false;
  c.innerHTML = (who ? "<b>" + who + ":</b> " : "") + text;
}
let toastTimer = null;
function toast(text) {
  const t = $("toast"); t.textContent = text; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
function beltChip(i) {
  const b = BELTS[i];
  const tip = b.tip ? '<i style="background:' + b.tip + '"></i>' + (b.tips === 2 ? '<i class="second" style="background:' + b.tip + '"></i>' : "") : "";
  const stripe = b.stripe ? '<u></u>' : "";
  const bars = b.bars ? '<em>' + "|".repeat(b.bars) + "</em>" : "";
  const bg = b.half ? "linear-gradient(" + b.half + " 50%, " + b.color + " 50%)" : b.color;
  return '<span class="chip" style="background:' + bg + '">' + stripe + tip + bars + "</span>";
}
function updateBeltCard() {
  const b = BELTS[save.belt];
  $("belt-card").innerHTML = beltChip(save.belt) + '<div><b>' + save.name + '</b><span>' + b.name + " · " + b.grade + (b.dan && !b.prov ? " · " + danTitle(b.dan) : "") + "</span></div>";
}
function panel(html) {
  const p = $("panel");
  if (!html) { p.hidden = true; return; }
  p.innerHTML = html; p.hidden = false;
}
function setKeysVisible(on) { $("keys").hidden = !on; }

// ================= What do I need for my next grading? =================

const nextGrading = () => save.belt < BELTS.length - 1 ? gradingFor(save.belt) : null;
function learnedAll(g) { return g.techs.every(k => save.learned[k]); }
function patternsReady(g) {
  if (g.review) return Object.keys(save.reviewed).length >= 3;
  return g.patterns.every(n => (save.practiced[n] || 0) >= 60);
}
function knownTechs() { return Object.keys(TECHS).filter(k => save.learned[k]); }
function knownPatterns() { return PATTERNS.filter(p => p.lv <= save.belt); }

// ================= The main menu =================

function goHub() {
  mode = "hub";
  run = null; grading = null; learnT = null; breakT = null; wait = null;
  stepS = null; sd = null; quiz = null;
  if (typeof endTourney === "function") endTourney();
  setWeapon(me, null); setWeapon(teacher, null);
  if (typeof spar !== "undefined") { spar = null; $("spar").hidden = true; if (opp) { opp.root.visible = false; setGear(opp, null); } setGear(me, null); alertSprite.visible = false; }
  showExaminers(false); clearBits();
  $("prompt").hidden = true; $("meter").hidden = true;
  setKeysVisible(true);
  placePerson(me, 0, 1.2, Math.PI); setPoseNow(me, POSES.ready);
  placePerson(teacher, 0, -1.6, 0); setPoseNow(teacher, POSES.ready);
  camTo(3.6, 2.3, 4.2, 0, 1.0, -0.2);
  updateBeltCard();
  const g = nextGrading();
  let h = '<h2>' + BELTS[save.belt].name + ' <small>' + BELTS[save.belt].grade + "</small></h2>";
  if (!g) {
    h += '<p class="big">🏆 You are a <b>9th Dan Grand Master</b>! There are no more belts. Keep practising your patterns!</p>';
    h += '<button data-go="old">🔁 Practise patterns</button><button data-go="more">🎯 More training</button><button data-go="tourneys">🏆 Tournaments</button><button data-go="uniforms">👕 Uniforms</button><button data-go="journey">🌈 My belt journey</button>';
    panel(h);
    say("Congratulations, Grand Master. You have walked the whole path of Taekwondo.", "Sabum-nim");
    return;
  }
  const next = BELTS[g.to];
  h += '<p>Next: ' + beltChip(g.to) + " <b>" + next.name + "</b> (" + next.grade + ")" + (g.breaking ? " · 🪵 board breaking" : "") + (next.prov ? " · provisional, no breaking" : "") + "</p>";
  if (g.techs.length) {
    const n = g.techs.filter(k => save.learned[k]).length;
    h += '<button data-go="learn">🥋 Learn new moves <span class="pill' + (n === g.techs.length ? " done" : "") + '">' + n + "/" + g.techs.length + "</span></button>";
  }
  if (g.review) {
    h += '<button data-go="old">📜 Review your patterns <span class="pill' + (patternsReady(g) ? " done" : "") + '">' + Math.min(3, Object.keys(save.reviewed).length) + "/3</span></button>";
  } else {
    g.patterns.forEach(n => {
      const best = save.practiced[n] || 0;
      h += '<button data-go="pattern" data-p="' + n + '">📜 Pattern: ' + n + ' <span class="pill' + (best >= 60 ? " done" : "") + '">' + (best ? best + "%" : "new") + "</span></button>";
    });
  }
  const needWeapon = g.to >= 14 && weaponsLearned().length === 0;
  const ready = learnedAll(g) && patternsReady(g) && !needWeapon;
  if (gmGrading(g)) h += '<p class="gm">🎖️ Your grading for ' + BELTS[g.to].name + " will be with <b>Grand Master Soo Sung Lee</b>!</p>";
  h += '<button class="grade" data-go="grading"' + (ready ? "" : " disabled") + ">🏅 Take your grading</button>";
  if (!ready) h += '<p class="muted">' + (needWeapon ? "Gradings after 2nd Dan need a weapon form: learn one in More training → Weapons. " : "") + (learnedAll(g) ? "" : "Learn all the new moves. ") + (patternsReady(g) ? "" : g.review ? "Practise any 3 patterns (60% or more)." : "Practise your pattern until you score 60% or more.") + "</p>";
  h += '<button data-go="more">🎯 More training <small>sparring · self-defence · weapons · theory</small></button>';
  h += '<div class="row"><button data-go="tourneys">🏆 Tournaments</button><button data-go="uniforms">👕 Uniforms</button></div>';
  h += '<div class="row"><button data-go="old">🔁 Old patterns</button><button data-go="journey">🌈 Belt journey</button></div>';
  h += '<p class="muted small">Free training: press J K L U I to do any move you know.</p>';
  panel(h);
  say(ready ? "You are ready for your grading. Do your best!" : "Welcome to the dojang, " + save.name + ". What shall we train today?", "Sabum-nim");
}

$("panel").addEventListener("click", e => {
  const b = e.target.closest("button[data-go]");
  if (!b || b.disabled) return;
  getAudio();
  const go = b.dataset.go;
  if (go === "hub") goHub();
  if (go === "learn") showLearnList();
  if (go === "learnTech") startLearn(b.dataset.t);
  if (go === "pattern") showPatternMenu(b.dataset.p);
  if (go === "watch") startPattern(b.dataset.p, "watch");
  if (go === "practise") startPattern(b.dataset.p, "practice");
  if (go === "old") showOldPatterns();
  if (go === "journey") showJourney();
  if (go === "grading") startGrading();
  if (go === "spar") startSpar("practice");
  if (go === "more") showMore();
  if (go === "tourneys") showTourneys();
  if (go === "uniforms") showUniforms();
  if (go === "breaking") showBreakPractice();
  if (go === "stepspar") startStepSpar("practice", null, b.dataset.n != null ? +b.dataset.n : null);
  if (go === "selfdef") startSelfDef("practice");
  if (go === "weapons") showWeapons();
  if (go === "theory") showTheoryBook();
  if (go === "quiz") startQuiz("practice", 5);
  if (go === "cert") showCertificate();
});

function showLearnList() {
  const g = nextGrading();
  let h = '<h2>New moves</h2><p>Your instructor shows you each move. Then you copy it three times.</p>';
  g.techs.forEach(k => {
    const t = TECHS[k], kd = KINDS[t.kind];
    h += '<button data-go="learnTech" data-t="' + k + '">' + (save.learned[k] ? "✅ " : "⬜ ") + t.name + '<small>' + t.korean + '</small><kbd style="background:' + kd.color + '">' + t.kind + "</kbd></button>";
  });
  h += '<button class="back" data-go="hub">← Back</button>';
  panel(h);
}

function showPatternMenu(name) {
  const p = PATTERNS.find(p => p.name === name);
  const best = save.practiced[name] || 0;
  let h = "<h2>" + p.name + " <small>" + movesOf(p).length + " moves</small></h2><p>" + p.meaning + "</p>";
  h += '<button data-go="watch" data-p="' + name + '">👀 Watch Sabum-nim do it</button>';
  h += '<button data-go="practise" data-p="' + name + '">🥋 Practise it' + (best ? ' <span class="pill' + (best >= 60 ? " done" : "") + '">best ' + best + "%</span>" : "") + "</button>";
  h += '<button class="back" data-go="hub">← Back</button>';
  panel(h);
}

function showOldPatterns() {
  let h = "<h2>Your patterns</h2><p>Practise any pattern you know.</p><div class=\"grid\">";
  knownPatterns().forEach(p => {
    const best = save.practiced[p.name] || 0;
    h += '<button data-go="pattern" data-p="' + p.name + '">' + p.name + (best ? ' <span class="pill' + (best >= 60 ? " done" : "") + '">' + best + "%</span>" : "") + "</button>";
  });
  h += '</div><button class="back" data-go="hub">← Back</button>';
  panel(h);
}

function showJourney() {
  let h = '<h2>Belt journey</h2><div class="journey">';
  BELTS.forEach((b, i) => {
    h += '<div class="step' + (i === save.belt ? " now" : i < save.belt ? " done" : "") + '">' + beltChip(i) + "<span><b>" + b.name + "</b> " + b.grade + "</span></div>";
  });
  h += '</div><button class="back" data-go="hub">← Back</button>';
  panel(h);
}

// ================= Learning a move =================

function startLearn(k) {
  mode = "learn";
  panel(null);
  const t = TECHS[k], kd = KINDS[t.kind];
  learnT = { k, done: 0, ready: false, side: "R" };
  placePerson(teacher, -1.1, 0.4, Math.PI); setPoseNow(teacher, POSES.ready);
  placePerson(me, 0.9, 0.4, Math.PI); setPoseNow(me, POSES.ready);
  camTo(-0.1, 1.7, -3.4, -0.1, 0.95, 0.4);
  say("Watch carefully: <b>" + t.name + "</b> (" + t.korean + ").", "Sabum-nim");
  showPromptLearn();
  wait = { t: 0.8, fn: () => {
    doTech(teacher, k, "R");
    wait = { t: 1.4, fn: () => {
      doTech(teacher, k, "L");
      wait = { t: 1.4, fn: () => {
        setPoseNow(teacher, POSES.ready);
        learnT.ready = true;
        say("Your turn! Press <kbd style=\"background:" + kd.color + "\">" + t.kind + "</kbd> for a " + kd.name.toLowerCase() + ". Do it three times.", "Sabum-nim");
        showPromptLearn();
      } };
    } };
  } };
}

function showPromptLearn() {
  const t = TECHS[learnT.k], kd = KINDS[t.kind];
  const p = $("prompt");
  p.hidden = false;
  p.innerHTML = '<div class="count">Learning</div><h3>' + t.name + '</h3><div class="ko">' + t.korean + '</div>' +
    '<div class="need"><kbd style="background:' + kd.color + '">' + t.kind + "</kbd> " + kd.name + " (" + kd.korean + ")</div>" +
    '<div class="dots">' + [0, 1, 2].map(i => i < learnT.done ? "●" : "○").join(" ") + "</div>";
}

function learnInput(kind) {
  if (!learnT || !learnT.ready || me.anim) return;
  const t = TECHS[learnT.k];
  if (kind !== t.kind) {
    sfx.bad();
    say("Not quite! That's a " + KINDS[kind].name.toLowerCase() + ". A " + t.name + " is a " + KINDS[t.kind].name.toLowerCase() + ": press " + t.kind + ".", "Sabum-nim");
    return;
  }
  doTech(me, learnT.k, learnT.side);
  learnT.side = learnT.side === "R" ? "L" : "R";
  learnT.done++;
  sfx.good();
  showPromptLearn();
  if (learnT.done >= 3) {
    learnT.ready = false;
    save.learned[learnT.k] = true; store();
    say("Excellent! You've learned the <b>" + t.name + "</b>.", "Sabum-nim");
    wait = { t: 1.4, fn: () => { $("prompt").hidden = true; goHub(); showLearnList(); } };
  } else say(["Good!", "Again!", "Great power!"][learnT.done - 1] + " " + (3 - learnT.done) + " more.", "Sabum-nim");
}

function doTech(f, k, side) {
  const t = TECHS[k];
  playFrames(f, techFrames(k, side));
  if (t.kind === "I") sfx.kick(); else sfx.whoosh();
}

// ================= Patterns =================

function seeded(str) {
  let h = 1779033703;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

// The real first patterns have their moves written out; the rest are built from the moves of that level
function movesOf(p) {
  if (p.moves) return p.moves;
  if (p._built) return p._built;
  const rnd = seeded(p.name);
  const pool = p.weapon ? Object.keys(TECHS).filter(k => TECHS[k].weapon) : Object.keys(TECHS).filter(k => TECHS[k].lv <= p.lv);
  const fresh = pool.filter(k => TECHS[k].lv >= p.lv - 1);
  const moves = [];
  let x = 0, z = 0, dir = 0;
  const pick = () => rnd() < 0.55 && fresh.length ? fresh[Math.floor(rnd() * fresh.length)] : pool[Math.floor(rnd() * pool.length)];
  let side = "L";
  while (moves.length < p.count) {
    const line = 2 + Math.floor(rnd() * 3);
    for (let k = 0; k < line && moves.length < p.count; k++) {
      let turn = 0, step = 1;
      if (k === 0) { turn = moves.length === 0 ? 1 : [1, -1, 2, 1, -1][Math.floor(rnd() * 5)]; step = 0; }
      else if (rnd() < 0.2) step = 0;
      dir = (dir + (turn === 2 ? 2 : turn === 1 ? 1 : turn === -1 ? 3 : 0)) % 4;
      const nx = x + [0, -1, 0, 1][dir] * step, nz = z + [-1, 0, 1, 0][dir] * step;
      if (Math.abs(nx) > 3 || Math.abs(nz) > 3) step = 0; else { x = nx; z = nz; }
      side = turn ? (turn === -1 ? "R" : "L") : (side === "R" ? "L" : "R");
      moves.push({ turn, tech: pick(), side, step });
    }
  }
  p._built = moves;
  return moves;
}

function startPattern(name, how, onDone) {
  mode = "pattern";
  panel(null);
  const p = PATTERNS.find(p => p.name === name);
  const who = how === "watch" ? teacher : how === "rival" ? getOpp() : me;
  const other = who === me ? teacher : me;
  run = { p, moves: how === "rival" ? movesOf(p).slice(0, 8) : movesOf(p), how, auto: how === "watch" || how === "rival", who, i: -1, timer: 0, win: windowFor(), turnDone: false, results: [], phase: "intro", onDone };
  placePerson(who, 0, 2, Math.PI); setPoseNow(who, POSES.attention);
  setWeapon(me, null); setWeapon(teacher, null);
  if (p.weapon) setWeapon(who, p.weapon);
  if (how === "practice" || how === "watch") { placePerson(other, -5.2, -3.5, Math.PI / 4); setPoseNow(other, POSES.ready); }
  followCam(true);
  say((how === "watch" ? "Watch me do <b>" : "<b>") + p.name + "</b>. " + (how === "watch" ? "" : "Charyot! (Attention)"), speakerFor(how));
  $("prompt").hidden = true;
  wait = { t: 1.2, fn: () => {
    goToPose(who, POSES.ready, 0.4);
    say("Junbi! (Ready) … Sijak! (Begin)", speakerFor(how));
    sfx.gong();
    wait = { t: 1.0, fn: () => nextMove() };
  } };
}

// The camera follows whoever is doing the pattern
function followCam(snap) {
  if (!run) return;
  const p = run.who.root.position;
  camTo(p.x + 3.0, 2.7, p.z + 4.2, p.x * 0.8, 0.55, p.z * 0.8 - 0.4, snap);
}

function speakerFor(how) { return how === "grading" ? examinerName() : how === "tourney" || how === "rival" ? "Referee" : "Sabum-nim"; }

function windowFor() { return Math.max(1.7, 3.2 - save.belt * 0.06); }

function nextMove() {
  run.i++;
  run.turnDone = false;
  run.timer = 0;
  if (run.i >= run.moves.length) {
    run.phase = "kihap";
    showMovePrompt();
    if (run.auto) wait = { t: 0.6, fn: () => kihap() };
    return;
  }
  run.phase = "move";
  showMovePrompt();
  if (run.auto) wait = { t: run.how === "rival" ? 0.25 : 0.5, fn: () => { run.turnDone = true; performMove(true, 1); } };
}

const TURN_TXT = { 1: "⬅ Turn left", "-1": "➡ Turn right", 2: "⬇ Turn round" };
const TURN_KEY = { 1: "L", "-1": "R", 2: "B" };

function showMovePrompt() {
  const p = $("prompt");
  p.hidden = false;
  const n = run.i + 1;
  const count = n <= 10 ? COUNT[n - 1] : n;
  if (run.phase === "kihap") {
    p.innerHTML = '<div class="count">Last move!</div><h3>KIHAP!</h3><div class="need"><kbd class="wide">Space</kbd> Shout with power!</div><div class="timer"><div id="timer-fill"></div></div>';
    return;
  }
  const m = run.moves[run.i], t = TECHS[m.tech], kd = KINDS[t.kind];
  const hints = run.how !== "grading" && run.how !== "tourney";
  let h = '<div class="count">' + run.p.name + " · Move " + n + " of " + run.moves.length + " · <b>" + count + "</b></div>";
  if (m.turn) h += '<div class="turn' + (run.turnDone ? " done" : "") + '">' + TURN_TXT[m.turn] + (hints ? ' <kbd>' + ({ 1: "←", "-1": "→", 2: "↓" })[m.turn] + "</kbd>" : "") + "</div>";
  else if (m.step === -1) h += '<div class="turn info">Step back</div>';
  h += "<h3>" + t.name + "</h3><div class=\"ko\">" + t.korean + "</div>";
  if (hints) h += '<div class="need"><kbd style="background:' + kd.color + '">' + t.kind + "</kbd> " + (t.label || kd.name) + "</div>";
  h += '<div class="timer"><div id="timer-fill"></div></div>';
  p.innerHTML = h;
}

function patternInput(kind, turnKey) {
  if (!run || run.auto || run.phase === "intro" || run.phase === "done") return;
  if (run.phase === "kihap") { if (turnKey === "SPACE") kihap(); return; }
  if (run.phase !== "move" || run.busy) return;
  const m = run.moves[run.i];
  if (turnKey) {
    if (!m.turn) return;
    if (TURN_KEY[m.turn] === turnKey) { run.turnDone = true; sfx.good(); showMovePrompt(); }
    else { run.wrongTurn = true; sfx.bad(); toast("Wrong way!"); }
    return;
  }
  const t = TECHS[m.tech];
  let quality;
  if (m.turn && !run.turnDone) { quality = 0; toast("Turn first!"); }
  else if (kind !== t.kind) { quality = 0; toast("That's a " + KINDS[kind].name.toLowerCase() + "! It was a " + KINDS[t.kind].name.toLowerCase() + "."); }
  else quality = run.wrongTurn ? 0.5 : run.timer < run.win * 0.55 ? 1 : 0.75;
  run.wrongTurn = false;
  if (quality === 0) sfx.bad(); else if (quality === 1) sfx.good();
  performMove(false, quality);
}

function performMove(auto, quality) {
  const m = run.moves[run.i];
  const f = run.who;
  run.busy = true;
  if (!auto || run.auto) run.results.push(quality);
  const yaw = f.yaw + (m.turn === 1 ? Math.PI / 2 : m.turn === -1 ? -Math.PI / 2 : m.turn === 2 ? Math.PI : 0);
  const dist = m.step === 1 ? 0.75 : m.step === -1 ? -0.75 : m.turn ? 0.3 : 0;
  let x = f.root.position.x + Math.sin(yaw) * dist, z = f.root.position.z + Math.cos(yaw) * dist;
  if (Math.abs(x) > 3.6 || Math.abs(z - 0.6) > 3.6) { x = f.root.position.x; z = f.root.position.z; }
  playFrames(f, techFrames(m.tech, m.side), { x, z, yaw });
  if (TECHS[m.tech].spin) f.weaponSpin = 0.7;
  if (TECHS[m.tech].kind === "I") sfx.kick(); else sfx.whoosh();
  if (!run.auto) {
    const label = quality === 1 ? "Perfect!" : quality >= 0.75 ? "Good" : quality > 0 ? "OK" : auto ? "Too slow" : "Oops";
    flashResult(label, quality);
  }
  wait = { t: run.how === "rival" ? 0.55 : run.auto ? 1.0 : 0.75, fn: () => { run.busy = false; nextMove(); } };
}

function flashResult(label, q) {
  const r = $("result");
  r.textContent = label;
  r.className = "show " + (q >= 1 ? "perfect" : q >= 0.75 ? "good" : q > 0 ? "ok" : "miss");
  clearTimeout(r._t); r._t = setTimeout(() => r.className = "", 600);
}

function kihap() {
  if (run.phase !== "kihap") return;
  run.phase = "done";
  sfx.kihap();
  if (!run.auto) run.results.push(run.timer < 2 ? 1 : 0.5);
  sparks(run.who.root.position.x, 1.6, run.who.root.position.z, 0xffffff, 12);
  say("KIHAP! … Baro! (Return)", speakerFor(run.how));
  $("prompt").hidden = true;
  wait = { t: 0.8, fn: () => {
    goToPose(run.who, POSES.ready, 0.5);
    wait = { t: 0.8, fn: finishPattern };
  } };
}

function finishPattern() {
  const score = run.results.length ? Math.round(100 * run.results.reduce((a, b) => a + b, 0) / run.results.length) : 0;
  const r = run;
  if (r.how === "grading" || r.how === "tourney" || r.how === "rival") { r.onDone(score); return; }
  setWeapon(me, null); setWeapon(teacher, null);
  if (r.how === "watch") { goHub(); showPatternMenu(r.p.name); say("Now you try!", "Sabum-nim"); return; }
  const old = save.practiced[r.p.name] || 0;
  save.practiced[r.p.name] = Math.max(old, score);
  const g = nextGrading();
  if (g && g.review && score >= 60) save.reviewed[r.p.name] = true;
  store();
  goHub();
  sfx[score >= 60 ? "clap" : "bad"]();
  panel("<h2>" + r.p.name + ": " + score + "%</h2><p>" + (score >= 85 ? "Superb! Sharp and powerful." : score >= 60 ? "Well done! That's good enough for your grading." : "Keep practising. Try to press the keys a bit sooner, and turn the right way first.") + "</p>" +
    (score > old ? '<p class="big">⭐ New best!</p>' : "") +
    '<button data-go="practise" data-p="' + r.p.name + '">🔁 Try again</button><button class="back" data-go="hub">← Back</button>');
}

// ================= Grading =================

// Who's running the grading: Grand Master Soo Sung Lee for Cho Dan Bo and all black belts
const gmGrading = g => g && g.to >= 10;
function examinerName() { return grading && grading.gm ? GM_NAME : "Examiner"; }

function startGrading() {
  const g = nextGrading();
  if (!g) return;
  mode = "grading";
  panel(null);
  grading = { gm: gmGrading(g), g, techScore: 0, techs: [], step: 0, breaks: g.breaking ? breaksFor(BELTS[g.to].dan) : [], breakOk: [] };
  showExaminers(true, grading.gm);
  placePerson(me, 0, 0.4, Math.PI); setPoseNow(me, POSES.ready);
  placePerson(teacher, -4, -2.5, Math.PI / 2); setPoseNow(teacher, POSES.ready);
  camTo(3.8, 2.6, 3.6, 0, 1, -2.2);
  sfx.gong();
  say((grading.gm ? "I am Grand Master Soo Sung Lee. " : "") + "Welcome to your grading for <b>" + BELTS[g.to].name + "</b>. Charyot!", examinerName());
  setPoseNow(me, POSES.attention);
  $("prompt").hidden = false;
  $("prompt").innerHTML = '<div class="count">Grading</div><h3>Kyungye! (Bow)</h3><div class="need"><kbd class="wide">B</kbd> Bow to the examiners</div>';
  grading.phase = "bow";
}

function gradingInput(kind, turnKey) {
  if (!grading) return;
  if (grading.phase === "bow" && turnKey === "BOW") {
    grading.phase = "wait";
    goToPose(me, POSES.bow, 0.4);
    examiners.concat([grandMaster]).forEach(e => e.head.rotation.x = 0.3);
    say("Thank you. Let's begin.", examinerName());
    wait = { t: 1.2, fn: () => {
      examiners.concat([grandMaster]).forEach(e => e.head.rotation.x = 0);
      goToPose(me, POSES.ready, 0.4);
      $("prompt").hidden = true;
      startQuiz("grading", 3, res => {
        grading.theory = res;
        mode = "grading";
        panel(null);
        say("Now, your techniques.", examinerName());
        grading.techs = pickTechs();
        grading.i = -1;
        wait = { t: 0.8, fn: nextGradeTech };
      });
    } };
    return;
  }
  if (grading.phase === "tech" && kind && !me.anim) {
    const k = grading.techs[grading.i];
    const ok = kind === TECHS[k].kind;
    if (ok) { grading.techScore++; sfx.good(); flashResult("Correct", 1); } else { sfx.bad(); flashResult("Wrong move", 0); }
    grading.phase = "wait";
    doTech(me, k, grading.i % 2 ? "L" : "R");
    wait = { t: 1.3, fn: () => { goToPose(me, POSES.ready, 0.3); nextGradeTech(); } };
  }
  if (grading.phase === "break" && turnKey === "SPACE") hitBreak();
}

function pickTechs() {
  const known = knownTechs();
  const out = [];
  while (out.length < Math.min(5, known.length)) {
    const k = known[Math.floor(Math.random() * known.length)];
    if (!out.includes(k)) out.push(k);
  }
  return out;
}

function nextGradeTech() {
  grading.i++;
  if (grading.i >= grading.techs.length) return gradePattern();
  grading.phase = "tech";
  grading.timer = 0;
  const t = TECHS[grading.techs[grading.i]];
  say("Show me: <b>" + t.name + "</b>!", examinerName());
  $("prompt").hidden = false;
  $("prompt").innerHTML = '<div class="count">Techniques · ' + (grading.i + 1) + " of " + grading.techs.length + "</div><h3>" + t.name + '</h3><div class="ko">' + t.korean + '</div><div class="need">Which key? (no hints in a grading!)</div><div class="timer"><div id="timer-fill"></div></div>';
}

function gradePattern() {
  const g = grading.g;
  const name = g.patterns[Math.floor(Math.random() * g.patterns.length)];
  grading.pattern = name;
  grading.phase = "pattern";
  $("prompt").hidden = true;
  say("Now your pattern: <b>" + name + "</b>.", examinerName());
  wait = { t: 1.4, fn: () => startPattern(name, "grading", score => {
    grading.patternScore = score;
    run = null;
    mode = "grading";
    afterPattern();
  }) };
}

// After the pattern: step sparring, self-defence, free sparring, a weapon form, then breaking
function afterPattern() {
  const g = grading.g;
  const back = () => {
    mode = "grading";
    run = null;
    panel(null);
    placePerson(me, 0, 0.4, Math.PI); setPoseNow(me, POSES.ready);
    placePerson(teacher, -4, -2.5, Math.PI / 2); setPoseNow(teacher, POSES.ready);
    camTo(3.8, 2.6, 3.6, 0, 1, -2.2);
  };
  const stages = [];
  if (stepCount(g.to) != null) stages.push(next => { say("Now <b>" + STEP_NAMES[stepCount(g.to)] + "</b>.", examinerName()); wait = { t: 1.2, fn: () => startStepSpar("grading", pct => { grading.stepScore = pct; back(); next(); }) }; });
  if (g.to >= 2) stages.push(next => { say("Now <b>self-defence</b>.", examinerName()); wait = { t: 1.2, fn: () => startSelfDef("grading", res => { grading.selfdef = res; back(); next(); }) }; });
  stages.push(next => { say("Now <b>" + (g.to >= 11 ? "full-contact" : "non-contact") + " sparring</b>!", examinerName()); wait = { t: 1.2, fn: () => startSpar("grading", res => { grading.spar = res; back(); next(); }) }; });
  if (g.to >= 14) stages.push(next => {
    const learned = weaponsLearned();
    const w = learned[Math.floor(Math.random() * learned.length)];
    grading.weaponName = w.name;
    say("Now show us your <b>" + w.name + " (" + w.korean + ")</b> form.", examinerName());
    wait = { t: 1.4, fn: () => startPattern(w.form, "grading", score => { grading.weapon = score; setWeapon(me, null); back(); next(); }) };
  });
  stages.push(() => { if (grading.breaks.length) startBreaks(); else gradeResult(); });
  let k = 0;
  const go = () => { const s = stages[k++]; if (s) s(go); };
  go();
}

// ---------- Breaking ----------

function startBreaks() {
  grading.bi = -1;
  say("Now, <b>breaking</b>. Show us your power!", examinerName());
  wait = { t: 1.4, fn: nextBreak };
}

function nextBreak() {
  grading.bi++;
  clearBits();
  if (grading.bi >= grading.breaks.length) { stand.visible = false; return gradeResult(); }
  const br = grading.breaks[grading.bi];
  const t = TECHS[br.tech];
  const kick = t.kind === "I";
  setupBoards(br.boards, kick && !/front/i.test(t.tpl));
  const dist = kick ? (/back/i.test(t.tpl) ? 1.05 : 0.95) : 0.62;
  placePerson(me, 0, 0.4, Math.PI);
  stand.position.set(0, 0, 0.4 - dist);
  stand.rotation.y = 0;
  setPoseNow(me, POSES.guard);
  camTo(2.6, 1.6, -0.3, 0, 1.0, -0.2);
  grading.phase = "break";
  grading.tries = 0;
  breakT = { x: 0, dir: 1, speed: 0.9 + br.boards * 0.25, zone: Math.max(0.1, 0.3 - br.boards * 0.035), center: 0.35 + Math.random() * 0.4 };
  say("<b>" + t.name + "</b> through <b>" + br.boards + " board" + (br.boards > 1 ? "s" : "") + "</b>. Press Space when the power is in the green!", examinerName());
  drawMeter();
  $("meter").hidden = false;
  $("prompt").hidden = true;
}

function drawMeter() {
  const m = $("meter");
  const b = breakT;
  m.innerHTML = '<div class="label">POWER</div><div class="track"><div class="zone" style="left:' + ((b.center - b.zone / 2) * 100) + "%;width:" + (b.zone * 100) + '%"></div><div class="needle" id="needle"></div></div><div class="label small">Space!</div>';
}

function hitBreak() {
  if (!breakT || breakT.hit) return;
  const b = breakT;
  b.hit = true;
  const ok = Math.abs(b.x - b.center) <= b.zone / 2;
  const br = grading.breaks[grading.bi];
  const t = TECHS[br.tech];
  const kickYaw = KICKS[t.tpl] ? KICKS[t.tpl][2] : 0;
  playFrames(me, techFrames(br.tech, "R"));
  sfx.kihap();
  const hitTime = KICKS[t.tpl] ? 0.42 : 0.33;
  wait = { t: hitTime, fn: () => {
    if (ok) {
      breakBoards(); sfx.crack(); flashResult("CRACK!", 1);
      grading.breakOk.push(true);
      say("Excellent power!", examinerName());
      wait = { t: 1.6, fn: () => { breakT = null; $("meter").hidden = true; nextBreak(); } };
    } else {
      sfx.ouch(); flashResult("Not enough power", 0);
      grading.tries++;
      if (grading.tries < 2) {
        say("The boards held! Take a breath and try once more.", examinerName());
        wait = { t: 1.4, fn: () => { setPoseNow(me, POSES.guard); breakT.hit = false; breakT.x = 0; breakT.dir = 1; } };
      } else {
        grading.breakOk.push(false);
        say("The boards didn't break this time.", examinerName());
        wait = { t: 1.6, fn: () => { breakT = null; $("meter").hidden = true; nextBreak(); } };
      }
    }
  } };
  void kickYaw;
}

// ---------- The result ----------

function gradeResult() {
  grading.phase = "result";
  clearBits();
  placePerson(me, 0, 0.4, Math.PI); setPoseNow(me, POSES.attention);
  camTo(3.8, 2.6, 3.6, 0, 1, -2.2);
  const g = grading.g;
  const techPct = grading.techs.length ? Math.round(100 * grading.techScore / grading.techs.length) : 100;
  const pat = grading.patternScore;
  const brokeAll = grading.breakOk.every(Boolean);
  const sp = grading.spar;
  const sparOk = !sp || sp.pass;
  const th = grading.theory, sdr = grading.selfdef;
  const thOk = !th || th.score >= Math.ceil(th.n * 0.6);
  const stepOk = grading.stepScore == null || grading.stepScore >= 50;
  const sdOk = !sdr || sdr.score >= Math.ceil(sdr.n / 2);
  const wOk = grading.weapon == null || grading.weapon >= 60;
  const pass = pat >= 70 && techPct >= 60 && brokeAll && sparOk && thOk && stepOk && sdOk && wOk;
  say("The examiners are talking quietly…", "");
  examiners.forEach((e, i) => e.head.rotation.y = (i - 1) * -0.4);
  wait = { t: 2, fn: () => {
    examiners.forEach(e => e.head.rotation.y = 0);
    let h = "<h2>" + (pass ? "🎉 You passed!" : "Not this time") + "</h2>";
    h += '<table class="score">';
    if (th) h += "<tr><td>Theory</td><td>" + th.score + "/" + th.n + "</td><td>" + (thOk ? "✅" : "❌") + "</td></tr>";
    h += '<tr><td>Techniques</td><td>' + grading.techScore + "/" + grading.techs.length + "</td><td>" + (techPct >= 60 ? "✅" : "❌") + "</td></tr>";
    h += "<tr><td>Pattern: " + grading.pattern + "</td><td>" + pat + "%</td><td>" + (pat >= 70 ? "✅" : "❌") + "</td></tr>";
    if (grading.stepScore != null) h += "<tr><td>" + STEP_NAMES[stepCount(g.to)].split(" (")[0] + "</td><td>" + grading.stepScore + "%</td><td>" + (stepOk ? "✅" : "❌") + "</td></tr>";
    if (sdr) h += "<tr><td>Self-defence</td><td>" + sdr.score + "/" + sdr.n + "</td><td>" + (sdOk ? "✅" : "❌") + "</td></tr>";
    if (sp) h += "<tr><td>" + (sp.full ? "Full-contact" : "Non-contact") + " sparring</td><td>" + sp.mine + "–" + sp.theirs + (sp.out === "op" ? " (KO)" : "") + "</td><td>" + (sp.pass ? "✅" : "❌") + "</td></tr>";
    if (grading.weapon != null) h += "<tr><td>Weapon: " + grading.weaponName + "</td><td>" + grading.weapon + "%</td><td>" + (wOk ? "✅" : "❌") + "</td></tr>";
    if (grading.breaks.length) h += "<tr><td>Breaking</td><td>" + grading.breakOk.filter(Boolean).length + "/" + grading.breaks.length + "</td><td>" + (brokeAll ? "✅" : "❌") + "</td></tr>";
    h += "</table>";
    if (pass) {
      h += '<button class="grade" data-go="cert">🥋 Receive your new belt</button>';
      sfx.clap();
      save.history.push({ belt: g.to, day: new Date().toLocaleDateString() });
      save.belt = g.to; save.reviewed = {};
      store();
    } else {
      h += "<p>You need to pass every part: 70% on your pattern, 3 out of 5 techniques, most theory questions, half your step sparring and self-defence, " + (sp && sp.full ? "to not lose your sparring (and not run out of puff)" : "to score at least as many sparring points as your partner (or 4 points)") + (grading.breaks.length ? ", and every board broken" : "") + ". Keep training and try again!</p>";
      h += '<button class="back" data-go="hub">← Back to training</button>';
      sfx.bad();
    }
    say(pass ? "Congratulations. You have passed your grading!" : "Keep training hard. We'll see you at the next grading.", examinerName());
    panel(h);
    $("prompt").hidden = true;
  } };
}

function showCertificate() {
  panel(null);
  showExaminers(false);
  const b = BELTS[save.belt];
  const gm = save.belt >= 10;
  const giver = gm ? grandMaster : teacher;
  const giverName = gm ? GM_NAME : "Sabum-nim";
  giver.root.visible = true;
  placePerson(giver, 0, -0.5, 0); setPoseNow(giver, POSES.ready);
  if (gm) { placePerson(teacher, -1.6, -1.2, 0.5); setPoseNow(teacher, POSES.attention); }
  placePerson(me, 0, 0.5, Math.PI); setPoseNow(me, POSES.attention);
  camTo(3.4, 1.9, 2.8, 0, 1.05, 0);
  say(gm ? "You have shown great spirit. Here is your new belt: wear it with pride, and keep the tenets in your heart." : "Here is your new belt. Wear it with pride.", giverName);
  goToPose(giver, mkPose("punchMid", "punchMid", "close", "close", { lean: 0.15 }), 0.6);
  wait = { t: 1.1, fn: () => {
    setBelt(me, save.belt);
    sparks(0, 1.0, 0.5, 0xffd23a, 40);
    sfx.fanfare();
    goToPose(giver, POSES.ready, 0.5);
    wait = { t: 0.8, fn: () => {
      goToPose(me, POSES.cheer, 0.4);
      updateBeltCard();
      const name = save.name;
      $("cert").hidden = false;
      $("cert").innerHTML = '<div class="paper"><div class="seal">🥋</div><h2>Certificate of Rank</h2><p>This is to certify that</p><h1>' + name + "</h1><p>has been promoted to</p><h3>" + beltChip(save.belt) + " " + b.name + "</h3><p class=\"grade\">" + b.grade + (b.dan && !b.prov ? " · " + danTitle(b.dan) : "") + '</p><p class="date">' + new Date().toLocaleDateString() + '</p>' + (gm ? '<div class="sign"><span>Grand Master Soo Sung Lee</span>Grand Master</div>' : '<div class="sign"><span>Sabum-nim</span>Instructor</div>') + '<div class="tenets">' + TENETS.join(" · ") + '</div><button id="cert-ok">🙇 Bow and continue</button></div>';
      $("cert-ok").onclick = () => {
        $("cert").hidden = true;
        goToPose(me, POSES.bow, 0.4);
        wait = { t: 1, fn: () => { grandMaster.root.visible = false; goHub(); } };
      };
    } };
  } };
}

// ================= Badges =================
// Back badge: after your first grading. Red heart badge: win a tournament medal. Black heart badge: black belts.
const BADGES = [
  { id: "back", name: "Back badge", where: "on the back of your dobok", has: () => save.belt >= 1, how: "Pass your first grading" },
  { id: "red", name: "Red heart badge", where: "over your heart", has: () => !!(save.medals && (save.medals.gold + save.medals.silver + save.medals.bronze) > 0), how: "Win a medal at a tournament" },
  { id: "black", name: "Black heart badge", where: "over your heart", has: () => save.belt >= 10, how: "Black belts only (Cho Dan Bo and higher)" },
];
function wearBadges() {
  const w = save.badges || {};
  const back = w.back && BADGES[0].has();
  let heart = w.heart;
  if (heart === "black" && !BADGES[2].has()) heart = null;
  if (heart === "red" && !BADGES[1].has()) heart = null;
  setBadges(me, back, heart);
}

// ================= Uniforms =================

function showUniforms() {
  let h = "<h2>👕 Uniforms</h2><p>Choose what to wear in the dojang, at gradings and at tournaments.</p>";
  UNIFORMS.forEach(u => {
    const open = save.belt >= u.minBelt;
    const on = (me.uniform || "standard") === u.id;
    h += '<button data-uni="' + u.id + '"' + (open ? "" : " disabled") + ">" + (on ? "✅ " : "") + u.name + "<small>" + (open ? u.desc : "🔒 From " + BELTS[u.minBelt].name) + "</small></button>";
  });
  h += "<h3>Badges</h3>";
  const w = save.badges || {};
  BADGES.forEach(b => {
    const got = b.has();
    const on = b.id === "back" ? !!w.back : w.heart === b.id;
    h += '<button data-badge="' + b.id + '"' + (got ? "" : " disabled") + ">" + (on ? "✅ " : "") + b.name + "<small>" + (got ? "Goes " + b.where : "🔒 " + b.how) + "</small></button>";
  });
  h += '<button class="back" data-go="hub">← Back</button>';
  panel(h);
  camTo(1.6, 1.5, 3.4, 0, 1.0, 1.2);
}
$("panel").addEventListener("click", e => {
  const bd = e.target.closest("[data-badge]");
  if (bd && !bd.disabled) {
    save.badges = save.badges || {};
    const id = bd.dataset.badge;
    if (id === "back") save.badges.back = !save.badges.back;
    else save.badges.heart = save.badges.heart === id ? null : id;
    store(); wearBadges(); sfx.good();
    // Turn round so you can see the back badge
    if (id === "back" && save.badges.back) { goToPose(me, mkPose("ready", "ready", "stand", "stand", { yaw: Math.PI }), 0.5); wait = { t: 1.6, fn: () => goToPose(me, POSES.ready, 0.5) }; }
    showUniforms();
    return;
  }
  const b = e.target.closest("[data-uni]");
  if (!b || b.disabled) return;
  save.uniform = b.dataset.uni; store();
  setUniform(me, save.uniform);
  sparks(me.root.position.x, 1.2, me.root.position.z, 0xffd23a, 20);
  sfx.good();
  goToPose(me, POSES.cheer, 0.3);
  wait = { t: 0.9, fn: () => goToPose(me, POSES.ready, 0.3) };
  showUniforms();
});

// ================= Controls =================

const KEYMAP = { KeyJ: "J", KeyK: "K", KeyL: "L", KeyU: "U", KeyI: "I" };
const TURNMAP = { ArrowLeft: "L", KeyA: "L", ArrowRight: "R", KeyD: "R", ArrowDown: "B", KeyS: "B", Space: "SPACE", KeyB: "BOW" };

function input(kind, turnKey) {
  getAudio();
  if (mode === "hub" && kind && !me.anim) {
    const list = knownTechs().filter(k => TECHS[k].kind === kind);
    if (!list.length) { toast("You haven't learned a " + KINDS[kind].name.toLowerCase() + " yet!"); return; }
    const k = list[Math.floor(Math.random() * list.length)];
    doTech(me, k, Math.random() < 0.5 ? "R" : "L");
    toast(TECHS[k].name);
    wait = { t: 1.1, fn: () => { if (mode === "hub" && !me.anim) goToPose(me, POSES.ready, 0.3); } };
  }
  if (mode === "learn" && kind) learnInput(kind);
  if (mode === "pattern") patternInput(kind, turnKey);
  if (mode === "grading") gradingInput(kind, turnKey);
  if (mode === "spar") sparInput(kind, turnKey);
  if (mode === "step" && kind) stepInput(kind);
  if (mode === "tbreak" && turnKey === "SPACE") powerHit();
  if (mode === "pbreak" && turnKey === "SPACE") practiceHit();
}

document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  if (e.repeat) return;
  if (KEYMAP[e.code]) { input(KEYMAP[e.code], null); e.preventDefault(); }
  else if (TURNMAP[e.code]) { input(null, TURNMAP[e.code]); e.preventDefault(); }
});
$("keys").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.k) input(b.dataset.k, null);
  if (b.dataset.t) input(null, b.dataset.t);
});

// ================= Each frame =================

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt);
  requestAnimationFrame(frame);
}

function tick(dt) {
  if (wait) {
    wait.t -= dt;
    if (wait.t <= 0) { const fn = wait.fn; wait = null; fn(); }
  }
  // Timers for moves
  if (run && (run.phase === "move" || run.phase === "kihap") && !run.busy && !run.auto) {
    run.timer += dt;
    const lim = run.phase === "kihap" ? 3 : run.win;
    const fill = $("timer-fill");
    if (fill) fill.style.width = Math.max(0, 100 - 100 * run.timer / lim) + "%";
    if (run.timer >= lim) {
      if (run.phase === "kihap") { run.results.push(0); run.phase = "kihap"; kihap(); }
      else { sfx.bad(); performMove(true, 0); }
    }
  }
  if (grading && grading.phase === "tech") {
    grading.timer += dt;
    const fill = $("timer-fill");
    if (fill) fill.style.width = Math.max(0, 100 - 100 * grading.timer / 4) + "%";
    if (grading.timer >= 4) {
      grading.phase = "wait"; sfx.bad(); flashResult("Too slow", 0);
      say("Too slow!", examinerName());
      wait = { t: 0.8, fn: nextGradeTech };
    }
  }
  if (breakT && !breakT.hit) {
    breakT.x += breakT.dir * breakT.speed * dt;
    if (breakT.x > 1) { breakT.x = 1; breakT.dir = -1; }
    if (breakT.x < 0) { breakT.x = 0; breakT.dir = 1; }
    const n = $("needle");
    if (n) n.style.left = (breakT.x * 100) + "%";
  }
  if (mode === "pattern" && run) followCam(false);
  if (spar) updateSpar(dt);
  else if (!$("spar").hidden) $("spar").hidden = true;
  if (stepS) updateStep(dt);
  updateWeapons(dt);
  if (opp) updatePerson(opp, dt);
  updatePerson(grandMaster, dt);
  updateCrowd(dt);
  // Idle breathing so people look alive
  const tt = performance.now() / 1000;
  if (!teacher.anim && mode !== "pattern") teacher.torso.position.y = Math.sin(tt * 2) * 0.004;
  renderScene(dt);
}

// ================= Starting =================

function start(s) {
  save = s;
  $("title").hidden = true;
  $("hud").hidden = false;
  setBelt(me, save.belt);
  const u = UNIFORMS.find(u => u.id === save.uniform);
  setUniform(me, u && save.belt >= u.minBelt ? u.id : "standard");
  wearBadges();
  resize();
  goHub();
}

const saved = loadSave();
if (saved) { $("continue").hidden = false; $("continue").textContent = "▶ Continue as " + saved.name + " (" + BELTS[saved.belt].name + ")"; }
$("continue").onclick = () => { getAudio(); start(saved); };
$("new").onclick = () => {
  getAudio();
  const name = ($("name").value || "").trim().slice(0, 18) || "Student";
  start(freshSave(name));
};
placePerson(me, 0.7, 0.5, Math.PI - 0.5); setPoseNow(me, POSES.guard);
placePerson(teacher, -0.8, -0.4, Math.PI + 0.4); setPoseNow(teacher, POSES.ready);
showExaminers(false);
camTo(0, 1.5, -3.2, 0, 1.0, 0.2, true);
resize();
requestAnimationFrame(frame);

window.TK = { get stepS() { return stepS; }, get sd() { return sd; }, get quiz() { return quiz; }, afterPattern, get spar() { return spar; }, sparAct, endSpar, hitBreak, startBreaks, gradeResult, nextBreak, get save() { return save; }, set save(v) { save = v; }, tick, input, start, freshSave, goHub, startPattern, startGrading, startLearn, movesOf, me, teacher, get run() { return run; }, get grading() { return grading; }, get breakT() { return breakT; }, get mode() { return mode; } };
