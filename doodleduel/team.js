// ===== Team Battle: 50 against 50! =====
// You and 49 computer teammates fight a team of 50 doodle monsters.
// You choose where (a meadow, the ocean or snowy mountains), what you are
// (your role), and what all 49 of your teammates are.
// It's still first person: you walk around (or fly, or sail) and see the
// battle through your own eyes. Every doodle is a flat picture that always
// faces you, a trick that old 3D games used too!

COLOURS.brown = { hex: "#8b5a2b" };
COLOURS.grey = { hex: "#94a3b8" };

const ROLES = {
  warrior: { name: "Warrior",   icon: "⚔️", tip: "Fights up close",                    hp: 100, power: 12, speed: 4.5, range: 2.2, cd: 0.9, ability: "Charge",      abilityCd: 4 },
  blaster: { name: "Blaster",   icon: "🎯", tip: "Shoots ink from far away",           hp: 70,  power: 8,  speed: 4,   range: 18,  cd: 1.3, ability: "Triple shot", abilityCd: 3 },
  healer:  { name: "Healer",    icon: "💚", tip: "Heals teammates",                    hp: 75,  power: 5,  speed: 4.3, range: 12,  cd: 1.4, ability: "Heal burst",  abilityCd: 5 },
  tank:    { name: "Tank",      icon: "🛡️", tip: "Loads of health, big hits, slow",    hp: 250, power: 15, speed: 2.8, range: 2.6, cd: 1.4, ability: "Shield",      abilityCd: 8 },
  jet:     { name: "Jet",       icon: "✈️", tip: "Flies fast and shoots from the sky", hp: 90,  power: 7,  speed: 17,  range: 28,  cd: 0.45, ability: "Bomb",       abilityCd: 1.5 },
  sub:     { name: "Submarine", icon: "⚓", tip: "Hides underwater, fires torpedoes",  hp: 150, power: 24, speed: 5,   range: 28,  cd: 3,   ability: "Dive",        abilityCd: 0.5 },
};
const ROLE_ORDER = ["warrior", "blaster", "healer", "tank", "jet", "sub"];

const SETTINGS = {
  meadow: { name: "Meadow",          icon: "🌳", tip: "Green fields and rolling hills",              g1: "#e8efcc", g2: "#c8dfa0", line: "rgba(90, 130, 60, 0.3)" },
  ocean:  { name: "Ocean",           icon: "🌊", tip: "Battle on boats, with submarines below!",     g1: "#a8dcf7", g2: "#4b9fdb", line: "rgba(255, 255, 255, 0.45)" },
  snow:   { name: "Snowy Mountains", icon: "❄️", tip: "Deep snow, icy peaks and falling snowflakes", g1: "#ffffff", g2: "#dce7f4", line: "rgba(110, 140, 190, 0.35)" },
};
const DIFFS = { easy: { name: "Easy", k: 0.7 }, normal: { name: "Normal", k: 0.88 }, hard: { name: "Hard", k: 1.15 } };

const ARENA = 60;        // the battlefield goes from -60 to 60 metres
const FOCAL = 520;       // how "zoomed in" the camera is
const HZ = 240;          // the horizon line on the screen
const PANO_W = Math.round(Math.PI * 2 * FOCAL);   // the sky picture wraps all the way round
const TEAMMATES = 49;

let flow = "duel";       // "duel" (the 8 monsters) or "team" (the big battle)
let T = null;            // everything about the team battle
let teamPlan = {
  setting: "meadow",
  myRole: "warrior",
  counts: { warrior: 15, blaster: 12, healer: 7, tank: 7, jet: 8, sub: 0 },
  diff: "normal",
};

// =====================================================================
// Drawings for the team: stick-figure soldiers, jets, subs and boats
// =====================================================================
function personStrokes(role, col) {
  const s = [
    ring(250, 115, 42, 42, col, 10),
    line([[250, 158], [250, 320]], col, 11),
    line([[250, 320], [200, 455]], col, 11),
    line([[250, 320], [300, 455]], col, 11),
    line([[250, 205], [185, 285]], col, 10),
    line([[250, 205], [325, 250]], col, 10),
    dot(236, 110, "black", 10),
    dot(264, 110, "black", 10),
  ];
  if (role === "warrior") s.push(line([[325, 250], [395, 95]], "black", 9), line([[298, 236], [354, 264]], "black", 9));
  if (role === "blaster") s.push(line([[300, 225], [445, 190], [452, 222], [308, 258], [300, 225]], "black", 8));
  if (role === "healer") s.push(line([[215, 250], [285, 250]], "green", 14), line([[250, 215], [250, 285]], "green", 14), ring(250, 58, 40, 12, "yellow", 6));
  if (role === "tank") s.push(ring(330, 285, 75, 95, "black", 12), line([[330, 205], [330, 365]], col, 8), line([[262, 285], [398, 285]], col, 8), line([[205, 75], [295, 75], [285, 40], [215, 40], [205, 75]], "black", 8));
  return handDrawn(s, role.length * 31);
}

function jetStrokes(col) {
  return handDrawn([
    line([[60, 258], [380, 244], [452, 260], [380, 286], [70, 290], [60, 258]], col, 10),
    line([[200, 272], [150, 362], [250, 362], [300, 276]], col, 10),
    line([[92, 262], [60, 168], [130, 168], [172, 255]], col, 10),
    ring(372, 252, 32, 16, "black", 6, Math.PI, Math.PI * 2),
    zig(14, 274, 54, 274, 2, 10, "yellow", 8),
  ], col.length * 7);
}

function subStrokes(col) {
  return handDrawn([
    ring(250, 300, 190, 60, col, 10),
    line([[195, 245], [210, 180], [290, 180], [305, 245]], col, 10),
    line([[262, 180], [262, 118], [302, 118]], "black", 7),
    line([[62, 276], [36, 246]], "black", 8),
    line([[62, 324], [36, 354]], "black", 8),
    ring(180, 300, 16, 16, "yellow", 6),
    ring(250, 300, 16, 16, "yellow", 6),
    ring(320, 300, 16, 16, "yellow", 6),
  ], col.length * 13);
}

function boatStrokes() {
  return handDrawn([
    line([[50, 300], [450, 300], [390, 385], [110, 385], [50, 300]], "brown", 12),
    line([[85, 335], [415, 335]], "yellow", 8),
  ], 99);
}

// =====================================================================
// The team picking page
// =====================================================================
function teamTotal() {
  return ROLE_ORDER.reduce((t, r) => t + teamPlan.counts[r], 0);
}

function openTeamSetup() {
  mode = "team-setup";
  flow = "team";
  document.getElementById("draw-screen").hidden = true;
  document.getElementById("battle-screen").hidden = true;
  document.getElementById("team-screen").hidden = false;
  if (game.strokes.length) document.getElementById("weapon-pic").src = makeSprites(game.strokes).imgs[0].toDataURL();
  renderTeamSetup();
  window.scrollTo(0, 0);
}

function renderTeamSetup() {
  const P = teamPlan;
  // No submarines away from the ocean: turn them into warriors
  if (P.setting !== "ocean") {
    P.counts.warrior += P.counts.sub;
    P.counts.sub = 0;
    if (P.myRole === "sub") P.myRole = "warrior";
  }
  const choice = (on, html, attrs) => `<button class="choice ${on ? "on" : ""}" ${attrs}>${html}</button>`;
  document.getElementById("settings").innerHTML = Object.entries(SETTINGS).map(([k, s]) =>
    choice(P.setting === k, `<span class="big-icon">${s.icon}</span><b>${s.name}</b><small>${s.tip}</small>`, `data-setting="${k}"`)).join("");
  document.getElementById("my-roles").innerHTML = ROLE_ORDER.map(r => {
    const R = ROLES[r];
    const off = r === "sub" && P.setting !== "ocean";
    return choice(P.myRole === r, `<span class="big-icon">${R.icon}</span><b>${R.name}</b><small>${off ? "Ocean only" : R.tip}</small>`, `data-role="${r}" ${off ? "disabled" : ""}`);
  }).join("");
  document.getElementById("team-rows").innerHTML = ROLE_ORDER.map(r => {
    const R = ROLES[r];
    const off = r === "sub" && P.setting !== "ocean";
    return `<div class="team-row ${off ? "off" : ""}"><span class="row-name">${R.icon} ${R.name}</span>
      <span class="row-tip">${off ? "Only in the ocean" : R.tip}</span>
      <span class="row-buttons">
        <button data-add="${r}" data-n="-5" ${off ? "disabled" : ""}>−5</button><button data-add="${r}" data-n="-1" ${off ? "disabled" : ""}>−</button>
        <b>${P.counts[r]}</b>
        <button data-add="${r}" data-n="1" ${off ? "disabled" : ""}>+</button><button data-add="${r}" data-n="5" ${off ? "disabled" : ""}>+5</button>
      </span></div>`;
  }).join("");
  const total = teamTotal();
  const tot = document.getElementById("team-total");
  tot.textContent = total === TEAMMATES ? `✔ ${total} teammates, ready!` :
    total < TEAMMATES ? `${total} / ${TEAMMATES}: add ${TEAMMATES - total} more` : `${total} / ${TEAMMATES}: that's ${total - TEAMMATES} too many`;
  tot.className = total === TEAMMATES ? "good" : "bad";
  document.getElementById("diffs").innerHTML = Object.entries(DIFFS).map(([k, d]) =>
    choice(P.diff === k, `<b>${d.name}</b>`, `data-diff="${k}"`)).join("");
  const go = document.getElementById("team-go");
  go.disabled = total !== TEAMMATES;
}

document.getElementById("team-screen").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  const P = teamPlan;
  if (b.dataset.setting) P.setting = b.dataset.setting;
  if (b.dataset.role) P.myRole = b.dataset.role;
  if (b.dataset.diff) P.diff = b.dataset.diff;
  if (b.dataset.add) {
    const r = b.dataset.add;
    let n = +b.dataset.n;
    if (n > 0) n = Math.min(n, TEAMMATES - teamTotal());   // never go over 49
    P.counts[r] = Math.max(0, P.counts[r] + n);
  }
  if (b.id === "mix-even") {
    const roles = ROLE_ORDER.filter(r => r !== "sub" || P.setting === "ocean");
    roles.forEach(r => (P.counts[r] = Math.floor(TEAMMATES / roles.length)));
    P.counts.warrior += TEAMMATES - teamTotal();
  }
  if (b.id === "mix-random") {
    ROLE_ORDER.forEach(r => (P.counts[r] = 0));
    const roles = ROLE_ORDER.filter(r => r !== "sub" || P.setting === "ocean");
    for (let i = 0; i < TEAMMATES; i++) P.counts[roles[Math.floor(Math.random() * roles.length)]]++;
  }
  if (b.id === "redraw-weapon") { openDraw(); return; }
  if (b.id === "team-back") { showTitle(); return; }
  if (b.id === "team-go") { startTeamBattle(); return; }
  renderTeamSetup();
});

// =====================================================================
// Setting up the battle
// =====================================================================
function makeUnit(team, role, x, z) {
  const R = ROLES[role];
  const k = team === 1 ? DIFFS[teamPlan.diff].k : 1;
  return {
    team, role, x, z,
    y: role === "jet" ? rand(12, 18) : 0,
    heading: team === 0 ? 0 : Math.PI,
    hp: R.hp * k, maxHp: R.hp * k,
    power: R.power * (team === 1 ? 0.6 + 0.4 * k : 1),
    speed: R.speed * rand(0.9, 1.1),
    range: R.range,
    cd: rand(0.5, 2), retarget: rand(0, 0.5), target: null,
    alive: true, deadT: 0, flash: 0, lunge: 0, shield: 0,
    dive: role === "sub", surfaceT: 0,
    monster: team === 1 ? Math.floor(Math.random() * OPPONENTS.length) : -1,
    bob: rand(0, 6),
  };
}

// Put a whole team on the battlefield in neat rows
function placeTeam(team, roles, skipFirst) {
  const side = team === 0 ? -1 : 1;
  const ground = roles.filter(r => r !== "jet" && r !== "sub");
  // tanks at the front, then warriors, then blasters, then healers at the back
  const rank = { tank: 0, warrior: 1, blaster: 2, healer: 3 };
  ground.sort((a, b) => rank[a] - rank[b]);
  const perRow = 12;
  ground.forEach((r, i) => {
    const row = Math.floor(i / perRow), col = i % perRow;
    let x = (col - (perRow - 1) / 2) * 6.5 + rand(-1, 1);
    if (skipFirst && i === 0) return;
    T.units.push(makeUnit(team, r, x, side * (40 + row * 4.5) + rand(-1, 1)));
  });
  roles.filter(r => r === "jet").forEach((r, i, a) => {
    T.units.push(makeUnit(team, r, (i - (a.length - 1) / 2) * 9, side * 58));
  });
  roles.filter(r => r === "sub").forEach((r, i, a) => {
    T.units.push(makeUnit(team, r, (i - (a.length - 1) / 2) * 12, side * 32));
  });
}

function enemyRoles() {
  const ocean = teamPlan.setting === "ocean";
  const mix = { tank: 6, healer: 6, blaster: 12, jet: 7, sub: ocean ? 6 : 0 };
  for (const r in mix) if (mix[r] > 0) mix[r] = Math.max(0, mix[r] + Math.floor(rand(-2, 3)));
  const roles = [];
  for (const r in mix) for (let i = 0; i < mix[r]; i++) roles.push(r);
  while (roles.length < 50) roles.push("warrior");
  return roles.slice(0, 50);
}

function makePanorama(setting) {
  const c = document.createElement("canvas");
  c.width = PANO_W;
  c.height = HZ;
  const g = c.getContext("2d");
  const sky = g.createLinearGradient(0, 0, 0, HZ);
  sky.addColorStop(0, setting === "snow" ? "#e6eef8" : "#fdfaf0");
  sky.addColorStop(1, setting === "ocean" ? "#eaf6fd" : "#fdfaf0");
  g.fillStyle = sky;
  g.fillRect(0, 0, PANO_W, HZ);
  g.strokeStyle = "#d4e3f5";
  g.lineWidth = 1.5;
  for (let y = 30; y < HZ; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(PANO_W, y); g.stroke(); }
  // sun
  const sx = PANO_W * 0.1;
  g.fillStyle = "rgba(250, 204, 21, 0.25)";
  g.beginPath(); g.arc(sx, 70, 40, 0, Math.PI * 2); g.fill();
  pencil(g, Array.from({ length: 30 }, (_, i) => [sx + Math.cos(i / 28 * 6.4) * 40, 70 + Math.sin(i / 28 * 6.4) * 40]), "#f5b301", 4);
  // clouds all the way round
  for (let n = 0; n < 9; n++) {
    const cx = (n + 0.5) / 9 * PANO_W + Math.sin(n * 7) * 80, cy = 50 + (n % 3) * 30, s = 0.7 + (n % 4) * 0.15;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const a = Math.PI + i / 40 * Math.PI;
      const bump = 1 + 0.18 * Math.abs(Math.sin(i / 40 * Math.PI * 4));
      pts.push([cx + Math.cos(a) * 70 * s * bump, cy + Math.sin(a) * 30 * s * bump]);
    }
    pts.push(pts[0]);
    g.fillStyle = "#ffffff";
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
    pencil(g, pts, "#9ca3af", 2.5, n);
  }
  // the far-away land
  const outline = [];
  for (let x = 0; x <= PANO_W; x += 10) {
    let h;
    if (setting === "snow") h = 60 + 55 * Math.abs(Math.sin(x * 0.004)) + 25 * Math.abs(Math.sin(x * 0.013));
    else if (setting === "ocean") h = Math.max(0, 40 * Math.sin(x * 0.0035) - 18) + Math.max(0, 25 * Math.sin(x * 0.009 + 2) - 15);
    else h = 25 + 22 * Math.sin(x * 0.006) + 12 * Math.sin(x * 0.017);
    outline.push([x, HZ - h]);
  }
  g.fillStyle = setting === "snow" ? "#f4f7fb" : setting === "ocean" ? "#cfe8b8" : "#c6e6b8";
  g.beginPath(); g.moveTo(0, HZ); outline.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(PANO_W, HZ); g.fill();
  pencil(g, outline, setting === "snow" ? "#64748b" : "#6b7280", 2.5, 2);
  if (setting === "snow") {
    // snowy peaks with grey rocky streaks
    for (let x = 60; x < PANO_W; x += 140) {
      const top = outline[Math.round(x / 10)][1];
      pencil(g, [[x - 20, top + 30], [x, top + 6], [x + 18, top + 32]], "#94a3b8", 2, x);
    }
  } else {
    // little trees (palm trees on the ocean islands)
    for (let x = 40; x < PANO_W; x += 90) {
      const top = outline[Math.round(x / 10)][1];
      if (HZ - top < 8) continue;
      pencil(g, [[x, top + 4], [x + 2, top - 22]], "#7c5a3a", 3, x);
      if (setting === "ocean") {
        for (let a = 0; a < 5; a++) pencil(g, [[x + 2, top - 22], [x + 2 + Math.cos(a * 1.3) * 16, top - 22 + Math.sin(a * 1.3) * 6 + 6]], "#4b7a3a", 3, a);
      } else {
        g.fillStyle = "#bfe3a8";
        g.beginPath(); g.arc(x + 2, top - 30, 12, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#4b7a3a"; g.lineWidth = 2; g.stroke();
      }
    }
  }
  return c;
}

function startTeamBattle() {
  mode = "team";
  flow = "team";
  getAudio();
  document.getElementById("team-screen").hidden = true;
  document.getElementById("draw-screen").hidden = true;
  document.getElementById("battle-screen").hidden = false;
  document.getElementById("title").hidden = true;
  document.getElementById("result").hidden = true;
  B = null;
  const setting = teamPlan.setting;
  T = {
    setting, S: SETTINGS[setting], units: [], shots: [], parts: [], texts: [], beams: [],
    t: 0, phase: "count", countT: 0, shake: 0, kos: 0, result: null, endT: 0, paused: false,
    respawn: 0, mouseDX: 0, hurt: 0,
    spr: {
      ally: {}, jet: [makeSprites(jetStrokes("blue")), makeSprites(jetStrokes("red"))],
      sub: [makeSprites(subStrokes("blue")), makeSprites(subStrokes("red"))],
      boat: makeSprites(boatStrokes()),
      monsters: OPPONENTS.map(o => makeSprites(o.strokes)),
    },
    weapon: makeSprites(game.strokes),
    pano: makePanorama(setting),
    deco: Array.from({ length: 220 }, () => [rand(-85, 85), rand(-85, 85), rand(0, 6)]),
    flakes: Array.from({ length: 120 }, () => [rand(0, W), rand(0, H), rand(20, 60), rand(1.5, 3.5)]),
  };
  ["warrior", "blaster", "healer", "tank"].forEach(r => (T.spr.ally[r] = makeSprites(personStrokes(r, "blue"))));

  // You!
  const st = analyse(game.strokes);
  const role = teamPlan.myRole;
  const me = makeUnit(0, role, role === "sub" ? 6 : role === "jet" ? 4 : 0, role === "sub" ? -32 : role === "jet" ? -58 : -47);
  me.isMe = true;
  me.st = st;
  me.maxHp = me.hp = Math.round(ROLES[role].hp * (0.7 + st.maxHp / 400));
  me.power = ROLES[role].power * (0.6 + st.power / 30);
  me.yaw = 0;
  me.swing = 0; me.swingHit = true; me.dash = 0; me.abilityCd = 0; me.cast = 0;
  me.air = 10;
  me.dive = false;
  if (role === "jet") me.y = 14;
  T.me = me;
  T.units.push(me);

  const mine = [];
  ROLE_ORDER.forEach(r => { for (let i = 0; i < teamPlan.counts[r]; i++) mine.push(r); });
  placeTeam(0, mine);
  placeTeam(1, enemyRoles());
  playTone(0, 0.3, 300, 600, 0.06);
}

// =====================================================================
// The battle: thinking, moving and fighting
// =====================================================================
const isAir = u => u.role === "jet";
const hidden = u => u.role === "sub" && u.dive;

// Can this unit be hit by that kind of attacker?
function canHit(attackerRole, t) {
  if (!t.alive || hidden(t)) return false;
  // Jets are too high to reach, unless they swoop down low
  if (isAir(t)) return attackerRole === "blaster" || attackerRole === "jet" || attackerRole === "healer" || (t.y < 9.5 && attackerRole !== "sub");
  return true;
}

function unitHeight(u) {
  if (u.role === "jet") return 2;
  if (u.role === "sub") return 1.6;
  if (u.role === "tank") return 2.6;
  return u.team === 1 ? 2.3 : 2;
}

function findTarget(u) {
  let best = null, bestD = Infinity;
  if (u.role === "healer") {
    // Look for the most hurt teammate nearby
    let worst = 0.92;
    for (const o of T.units) {
      if (o === u || o.team !== u.team || !o.alive) continue;
      const frac = o.hp / o.maxHp;
      if (frac < worst && Math.hypot(o.x - u.x, o.z - u.z) < 30) { worst = frac; best = o; }
    }
    if (best) return best;
  }
  for (const o of T.units) {
    if (o.team === u.team || !canHit(u.role, o)) continue;
    if (u.role === "sub" && isAir(o)) continue;
    const d = (o.x - u.x) ** 2 + (o.z - u.z) ** 2 + (isAir(o) && !isAir(u) ? 200 : 0);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

function addShot(u, kind, tx, ty, tz, speed, dmg) {
  const sy = u.role === "jet" ? u.y - 0.5 : u.role === "sub" ? 0.3 : 1.3;
  const dx = tx - u.x, dy = ty - sy, dz = tz - u.z;
  const d = Math.hypot(dx, dy, dz) || 1;
  T.shots.push({
    x: u.x, y: sy, z: u.z, vx: dx / d * speed, vy: dy / d * speed, vz: dz / d * speed,
    team: u.team, from: u, kind, dmg, life: kind === "torpedo" ? 3.5 : 2,
    col: kind === "torpedo" ? "#334155" : u.isMe ? COLOURS[u.st.dominant].hex : u.team === 0 ? "#3b82f6" : "#ef4444",
  });
}

function hurtUnit(t, dmg, from) {
  if (!t.alive) return;
  if (t.shield > 0) dmg *= 0.15;
  if (t.isMe) dmg *= 1 - t.st.defence * 0.6;
  t.hp -= dmg;
  t.flash = 0.2;
  if (from && from.isMe && from.st.has("purple")) from.hp = Math.min(from.maxHp, from.hp + dmg * from.st.share.purple * 0.4);
  if (t.isMe) {
    T.hurt = 0.45;
    T.shake = Math.min(16, T.shake + 6);
    playNoise(0, 0.2, 900, 120, 0.3);
  } else if (from && from.isMe) {
    teamSay("-" + Math.round(dmg), t, "#2b2b3a");
    playBonk();
  }
  if (t.hp <= 0) {
    t.hp = 0;
    t.alive = false;
    t.deadT = 0;
    poof(t);
    if (from && from.isMe) {
      T.kos++;
      teamSay("K.O.!", t, "#ef4444", 40);
    }
    if (t.isMe) {
      T.respawn = 5;
      playPoof();
    }
  }
}

function poof(u) {
  const col = u.team === 0 ? "#3b82f6" : "#ef4444";
  for (let i = 0; i < 14; i++) {
    T.parts.push({ x: u.x, y: u.y + unitHeight(u) / 2, z: u.z, vx: rand(-4, 4), vy: rand(1, 6), vz: rand(-4, 4), col: i % 2 ? col : "#2b2b3a", life: rand(0.5, 1), r: rand(0.12, 0.3) });
  }
}

// Words that float up from somewhere in the world
function teamSay(text, u, col, size = 30) {
  T.texts.push({ text, x: u.x, y: u.y + unitHeight(u) + 0.3, z: u.z, col, size, t: 0 });
}

function screenSay(text, col = "#2b2b3a", size = 36) {
  T.texts.push({ text, sx: W / 2, sy: 170, col, size, t: 0 });
}

function thinkGround(u, dt) {
  const t = u.target;
  let mx = 0, mz = 0;
  if (t) {
    const dx = t.x - u.x, dz = t.z - u.z, d = Math.hypot(dx, dz) || 1;
    const friend = t.team === u.team;
    const want = friend ? 5 : u.range * 0.75;
    if (d > want) { mx = dx / d; mz = dz / d; }
    else if (!friend && u.range > 5 && d < want * 0.5) { mx = -dx / d; mz = -dz / d; }
    u.heading = Math.atan2(dx, dz);
    if (u.cd <= 0 && d <= u.range + 0.6) {
      u.cd = ROLES[u.role].cd * rand(0.8, 1.25);
      if (friend) {
        // healing
        t.hp = Math.min(t.maxHp, t.hp + 12);
        T.beams.push({ a: u, b: t, t: 0.35 });
        if (t.isMe) screenSay("+12 healed", "#22c55e", 28);
      } else if (u.role === "warrior" || u.role === "tank") {
        if (Math.abs((t.y || 0) - u.y) < 3 || isAir(t)) {
          hurtUnit(t, u.power * rand(0.8, 1.2), u);
          u.lunge = 0.25;
        }
      } else {
        addShot(u, "ink", t.x, t.y + unitHeight(t) / 2, t.z, 24, u.power * rand(0.8, 1.2));
      }
    }
  } else {
    mz = u.team === 0 ? 1 : -1;
  }
  // Don't all stand in the same spot
  let sx = 0, sz = 0;
  for (const o of T.units) {
    if (o === u || !o.alive || isAir(o)) continue;
    const dx = u.x - o.x, dz = u.z - o.z, d2 = dx * dx + dz * dz;
    if (d2 < 2.4 && d2 > 0.0001) { const d = Math.sqrt(d2); sx += dx / d * (1.6 - d); sz += dz / d * (1.6 - d); }
  }
  u.x = clamp(u.x + (mx * u.speed + sx * 2) * dt, -ARENA, ARENA);
  u.z = clamp(u.z + (mz * u.speed + sz * 2) * dt, -ARENA, ARENA);
}

function turnTowards(u, want, rate, dt) {
  let diff = want - u.heading;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  u.heading += clamp(diff, -rate * dt, rate * dt);
  return Math.abs(diff);
}

function thinkJet(u, dt) {
  const t = u.target;
  let want = u.heading, low = false;
  const outside = Math.abs(u.x) > ARENA + 8 || Math.abs(u.z) > ARENA + 8;
  if (outside) want = Math.atan2(-u.x, -u.z);
  else if (t) want = Math.atan2(t.x - u.x, t.z - u.z);
  const off = turnTowards(u, want, 1.3, dt);
  if (t && !outside) {
    const d = Math.hypot(t.x - u.x, t.z - u.z);
    low = !isAir(t) && d < 45;
    if (u.cd <= 0 && d < u.range && off < 0.35) {
      u.cd = ROLES.jet.cd * rand(0.8, 1.3);
      addShot(u, "bullet", t.x + rand(-1, 1), t.y + unitHeight(t) / 2, t.z + rand(-1, 1), 50, u.power * rand(0.8, 1.2));
      if (Math.hypot(u.x - T.me.x, u.z - T.me.z) < 30 && Math.random() < 0.3) playNoise(0, 0.06, 3000, 1000, 0.05);
    }
  }
  u.y += ((low ? 8 : 16) + Math.sin(T.t + u.bob) - u.y) * Math.min(1, dt * 1.2);
  u.x += Math.sin(u.heading) * u.speed * dt;
  u.z += Math.cos(u.heading) * u.speed * dt;
}

function thinkSub(u, dt) {
  const t = u.target;
  u.surfaceT -= dt;
  if (u.surfaceT <= 0 && !u.dive && t) u.dive = true;
  if (!t) { u.dive = false; return; }   // nothing to chase: come up and look around
  const dx = t.x - u.x, dz = t.z - u.z, d = Math.hypot(dx, dz) || 1;
  u.heading = Math.atan2(dx, dz);
  if (d > 20 && u.dive) {
    u.x += dx / d * u.speed * 1.3 * dt;
    u.z += dz / d * u.speed * 1.3 * dt;
  }
  if (d < u.range && u.cd <= 0) {
    if (u.dive) {
      // come up to fire
      u.dive = false;
      u.surfaceT = 2.2;
      u.fireAt = T.t + 0.6;
    } else if (T.t >= u.fireAt) {
      u.cd = ROLES.sub.cd * rand(0.8, 1.3);
      addShot(u, "torpedo", t.x, 0.3, t.z, 17, u.power * rand(0.8, 1.2));
    }
  }
  u.x = clamp(u.x, -ARENA, ARENA);
  u.z = clamp(u.z, -ARENA, ARENA);
}

// ----- You -----
function myAttack() {
  const me = T.me;
  if (!me.alive || T.phase !== "fight" || me.cd > 0) return;
  const role = me.role;
  if (role === "jet") {
    me.cd = 0.12;
    const aim = jetAim();
    addShot(me, "bullet", aim.x + rand(-0.6, 0.6), 0.8, aim.z + rand(-0.6, 0.6), 55, me.power);
    playNoise(0, 0.05, 3500, 1500, 0.08);
  } else if (role === "sub") {
    if (me.dive) { screenSay("Come up first! (E)", "#3b82f6", 30); me.cd = 0.5; return; }
    me.cd = 1.4;
    addShot(me, "torpedo", me.x + Math.sin(me.yaw) * 40, 0.3, me.z + Math.cos(me.yaw) * 40, 18, me.power);
    playNoise(0, 0.4, 600, 100, 0.3);
  } else if (role === "blaster") {
    me.cd = 0.35;
    me.cast = 0.15;
    addShot(me, "ink", me.x + Math.sin(me.yaw) * 30, 1.2, me.z + Math.cos(me.yaw) * 30, 30, me.power * rand(0.9, 1.1));
    playTone(0, 0.08, 500, 250, 0.05);
  } else {
    me.cd = role === "tank" ? 0.65 : 0.45;
    me.swing = SWING;
    me.swingHit = false;
    playNoise(0, 0.15, 3000, 600, 0.12);
  }
}

function mySwingLands() {
  const me = T.me;
  const reach = 2.8 + me.st.size * 1.2;
  let hit = 0;
  for (const o of T.units) {
    if (o.team === 0 || !canHit("warrior", o)) continue;
    const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz);
    if (d > reach + (isAir(o) ? 2 : 0)) continue;
    let off = Math.atan2(dx, dz) - me.yaw;
    while (off > Math.PI) off -= Math.PI * 2;
    while (off < -Math.PI) off += Math.PI * 2;
    if (Math.abs(off) > 0.75) continue;
    const crit = Math.random() < 0.06 + me.st.share.yellow * 0.45;
    hurtUnit(o, me.power * rand(0.85, 1.15) * (crit ? 2 : 1), me);
    if (crit) teamSay("CRIT!", o, "#f59e0b", 34);
    hit++;
  }
  if (hit) T.shake = Math.min(12, T.shake + 4);
}

function myAbility() {
  const me = T.me;
  if (!me.alive || T.phase !== "fight" || me.abilityCd > 0) return;
  const role = me.role;
  me.abilityCd = ROLES[role].abilityCd;
  if (role === "warrior") {
    me.dash = 0.35;
    me.dashHit = new Set();
    screenSay("CHARGE!", "#ef4444");
    playNoise(0, 0.35, 2000, 300, 0.25);
  } else if (role === "blaster") {
    for (const a of [-0.15, 0, 0.15]) addShot(me, "ink", me.x + Math.sin(me.yaw + a) * 30, 1.2, me.z + Math.cos(me.yaw + a) * 30, 30, me.power * 1.2);
    me.cast = 0.2;
    playTone(0, 0.15, 700, 200, 0.07);
  } else if (role === "healer") {
    let n = 0;
    for (const o of T.units) {
      if (o.team !== 0 || !o.alive || Math.hypot(o.x - me.x, o.z - me.z) > 11) continue;
      o.hp = Math.min(o.maxHp, o.hp + (o.isMe ? 20 : 35));
      if (!o.isMe) { T.beams.push({ a: me, b: o, t: 0.5 }); n++; }
    }
    screenSay(`Healed ${n} teammate${n === 1 ? "" : "s"}!`, "#22c55e");
    playJingle();
  } else if (role === "tank") {
    me.shield = 3;
    screenSay("Shield up!", "#3b82f6");
    playTone(0, 0.3, 300, 700, 0.06);
  } else if (role === "jet") {
    T.shots.push({ x: me.x, y: me.y - 1, z: me.z, vx: Math.sin(me.yaw) * 16, vy: 0, vz: Math.cos(me.yaw) * 16, team: 0, from: me, kind: "bomb", dmg: me.power * 4, life: 6, col: "#2b2b3a" });
    playTone(0, 0.5, 900, 200, 0.05);
  } else if (role === "sub") {
    me.dive = !me.dive;
    screenSay(me.dive ? "Diving! Nothing can hit you" : "Up periscope!", "#3b82f6", 30);
    playNoise(0, 0.6, 800, 150, 0.25);
  }
}

// Where your jet's guns are pointing: a spot on the ground ahead
function jetAim() {
  const me = T.me;
  const ahead = 10 + me.y * 1.2;
  return { x: me.x + Math.sin(me.yaw) * ahead, z: me.z + Math.cos(me.yaw) * ahead };
}

function updateMe(dt) {
  const me = T.me;
  if (!me.alive) {
    T.respawn -= dt;
    if (T.respawn <= 0) {
      if (!T.units.some(u => u.team === 0 && u.alive && !u.isMe)) return;
      me.alive = true;
      me.hp = me.maxHp;
      me.x = rand(-10, 10);
      me.z = me.role === "sub" ? -32 : me.role === "jet" ? -58 : -50;
      me.yaw = 0;
      me.y = me.role === "jet" ? 14 : 0;
      me.dive = false;
      screenSay("Back in the battle!", "#22c55e");
    }
    return;
  }
  me.cd -= dt; me.abilityCd -= dt; me.shield -= dt; me.cast -= dt; me.flash -= dt;
  const turn = ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0));
  const fwd = ((keys.KeyW || keys.ArrowUp) ? 1 : 0) - ((keys.KeyS || keys.ArrowDown) ? 1 : 0);
  const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  me.yaw += T.mouseDX * 0.0035;
  T.mouseDX = 0;
  if (me.st.has("green")) me.hp = Math.min(me.maxHp, me.hp + me.maxHp * 0.006 * me.st.share.green * dt);

  if (me.role === "jet") {
    // Jets always fly forward. Turn with A/D or arrows, climb and dive with W/S.
    me.yaw += (turn + side) * 1.6 * dt;
    me.y = clamp(me.y + fwd * 8 * dt, 4, 30);
    const spd = 20;
    me.x += Math.sin(me.yaw) * spd * dt;
    me.z += Math.cos(me.yaw) * spd * dt;
    if (Math.abs(me.x) > ARENA + 15 || Math.abs(me.z) > ARENA + 15) {
      // gently turn back towards the battle
      let want = Math.atan2(-me.x, -me.z) - me.yaw;
      while (want > Math.PI) want -= Math.PI * 2;
      while (want < -Math.PI) want += Math.PI * 2;
      me.yaw += clamp(want, -1.5 * dt, 1.5 * dt);
    }
    me.heading = me.yaw;
    return;
  }
  if (me.role === "sub") {
    // Subs steer like boats: A/D turn, W/S forwards and backwards
    me.yaw += (turn + side) * 1.4 * dt;
    const spd = me.dive ? 7 : 5;
    me.x = clamp(me.x + Math.sin(me.yaw) * fwd * spd * dt, -ARENA, ARENA);
    me.z = clamp(me.z + Math.cos(me.yaw) * fwd * spd * dt, -ARENA, ARENA);
    if (me.dive) {
      me.air -= dt;
      if (me.air <= 0) { me.dive = false; screenSay("Out of air! Surfacing", "#ef4444", 30); }
    } else me.air = Math.min(10, me.air + dt * 2);
    me.heading = me.yaw;
    return;
  }
  me.yaw += turn * 2.4 * dt;
  let spd = ROLES[me.role].speed * 1.25 * (0.8 + me.st.speed * 0.25);
  let mx = Math.sin(me.yaw) * fwd + Math.cos(me.yaw) * side;
  let mz = Math.cos(me.yaw) * fwd - Math.sin(me.yaw) * side;
  const len = Math.hypot(mx, mz);
  if (len > 1) { mx /= len; mz /= len; }
  if (me.dash > 0) {
    me.dash -= dt;
    mx = Math.sin(me.yaw); mz = Math.cos(me.yaw);
    spd = 20;
    for (const o of T.units) {
      if (o.team === 0 || !canHit("warrior", o) || me.dashHit.has(o)) continue;
      if (Math.hypot(o.x - me.x, o.z - me.z) < 2.2) { me.dashHit.add(o); hurtUnit(o, me.power * 1.5, me); }
    }
  }
  me.x = clamp(me.x + mx * spd * dt, -ARENA, ARENA);
  me.z = clamp(me.z + mz * spd * dt, -ARENA, ARENA);
  me.walk = (me.walk || 0) + len * dt * 8;
  me.heading = me.yaw;
  if (me.swing > 0) {
    me.swing -= dt;
    if (!me.swingHit && me.swing < SWING * 0.55) { me.swingHit = true; mySwingLands(); }
  }
}

function updateShots(dt) {
  for (const s of T.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    s.life -= dt;
    if (s.kind === "bomb") {
      s.vy -= 12 * dt;
      if (s.y <= 0) {
        s.dead = true;
        for (const o of T.units) {
          if (o.team === s.team || !canHit("warrior", o)) continue;
          if (Math.hypot(o.x - s.x, o.z - s.z) < 5) hurtUnit(o, s.dmg, s.from);
        }
        for (let i = 0; i < 24; i++) T.parts.push({ x: s.x, y: 0.5, z: s.z, vx: rand(-6, 6), vy: rand(3, 9), vz: rand(-6, 6), col: i % 3 ? "#f97316" : "#2b2b3a", life: rand(0.5, 1.1), r: rand(0.2, 0.5) });
        if (Math.hypot(s.x - T.me.x, s.z - T.me.z) < 40) { playNoise(0, 0.5, 700, 60, 0.4); T.shake = Math.min(14, T.shake + 5); }
      }
      continue;
    }
    if (s.life <= 0 || s.y < -0.5) { s.dead = true; continue; }
    for (const o of T.units) {
      if (o.team === s.team || !o.alive || hidden(o)) continue;
      if (s.kind === "torpedo" && isAir(o)) continue;
      const r = isAir(o) ? 2.4 : o.role === "sub" ? 2.2 : 0.9;
      const dx = o.x - s.x, dz = o.z - s.z;
      if (dx * dx + dz * dz > r * r) continue;
      const base = isAir(o) ? o.y - 1 : 0;
      if (s.kind !== "torpedo" && (s.y < base - 0.3 || s.y > base + unitHeight(o) + 0.6)) continue;
      s.dead = true;
      hurtUnit(o, s.dmg, s.from);
      for (let i = 0; i < 6; i++) T.parts.push({ x: s.x, y: s.y, z: s.z, vx: rand(-3, 3), vy: rand(0, 4), vz: rand(-3, 3), col: s.col, life: 0.5, r: 0.15 });
      if (s.kind === "torpedo") {
        for (let i = 0; i < 12; i++) T.parts.push({ x: s.x, y: 0.3, z: s.z, vx: rand(-2, 2), vy: rand(3, 8), vz: rand(-2, 2), col: "#93c5fd", life: 0.9, r: 0.25 });
      }
      break;
    }
  }
  T.shots = T.shots.filter(s => !s.dead);
}

function teamUpdate(dt) {
  if (!T || T.paused) return;
  T.t += dt;
  if (T.phase === "count") {
    T.countT += dt;
    if (T.countT > 2.4) { T.phase = "fight"; playTone(0, 0.3, 880, 880, 0.08); }
  }
  if (T.phase === "end") {
    T.endT += dt;
    if (T.endT > 2.5 && document.getElementById("result").hidden) showTeamResult();
  }
  if (T.phase === "fight" || T.phase === "end") {
    for (const u of T.units) {
      if (!u.alive) { u.deadT += dt; continue; }
      if (u.isMe) continue;
      u.cd -= dt; u.flash -= dt; u.retarget -= dt; u.lunge -= dt; u.shield -= dt;
      if (u.retarget <= 0 || !u.target || !u.target.alive || (u.target.team !== u.team && !canHit(u.role, u.target))) {
        u.target = findTarget(u);
        u.retarget = rand(0.4, 0.9);
      }
      if (u.role === "jet") thinkJet(u, dt);
      else if (u.role === "sub") thinkSub(u, dt);
      else thinkGround(u, dt);
    }
    updateShots(dt);
    if (T.phase === "fight") {
      const blue = T.units.filter(u => u.team === 0 && u.alive).length;
      const red = T.units.filter(u => u.team === 1 && u.alive).length;
      const blueLeft = T.units.some(u => u.team === 0 && !u.isMe && u.alive);
      if (red === 0) endTeamBattle("win");
      else if (blue === 0 || (!blueLeft && !T.me.alive)) endTeamBattle("lose");
      else if (T.t > 300) endTeamBattle(blue >= red ? "win" : "lose");   // time's up! the bigger team wins
    }
  }
  if (T.phase !== "count") updateMe(dt);
  for (const p of T.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 12 * dt; p.life -= dt; }
  T.parts = T.parts.filter(p => p.life > 0);
  for (const t of T.texts) t.t += dt;
  T.texts = T.texts.filter(t => t.t < 1.1);
  for (const b of T.beams) b.t -= dt;
  T.beams = T.beams.filter(b => b.t > 0);
  T.units = T.units.filter(u => u.alive || u.isMe || u.deadT < 1);
  T.shake *= Math.pow(0.002, dt);
  T.hurt -= dt;
}

function endTeamBattle(result) {
  T.phase = "end";
  T.result = result;
  T.endT = 0;
  if (result === "win") playJingle();
  else playPoof();
}

function showTeamResult() {
  const box = document.getElementById("result");
  const blue = T.units.filter(u => u.team === 0 && u.alive).length;
  const S = T.S;
  box.innerHTML = (T.result === "win"
    ? `<h2 class="logo">🏆 Your team wins! 🏆</h2><p>The blue team beat all 50 doodle monsters in the ${S.name}! ${blue} of your team were still standing.</p>`
    : `<h2 class="logo">The monsters win this time!</h2><p>Your whole team got scribbled out. Try a different mix of roles: more healers keep everyone going, tanks protect the front, and jets can attack from the sky.</p>`) +
    `<p>You knocked out <b>${T.kos}</b> monster${T.kos === 1 ? "" : "s"} yourself.</p>
    <div><button id="team-again" class="big">Play again</button><button id="team-change">Change team</button></div>
    <p><button id="to-title2">Back to the start</button></p>`;
  box.hidden = false;
  document.getElementById("team-again").onclick = startTeamBattle;
  document.getElementById("team-change").onclick = openTeamSetup;
  document.getElementById("to-title2").onclick = showTitle;
}

// =====================================================================
// Drawing the team battle
// =====================================================================
function eyeHeight() {
  const me = T.me;
  if (me.role === "jet") return me.y;
  if (me.role === "sub") return me.dive ? 0.25 : 0.9;
  return 1.6 + (me.walk ? Math.sin(me.walk) * 0.04 : 0);
}

// Turn a point in the world into a point on the screen
function proj(x, y, z) {
  const dx = x - T.me.x, dz = z - T.me.z;
  const rz = dx * T.sin + dz * T.cos;
  if (rz < 0.3) return null;
  const rx = dx * T.cos - dz * T.sin;
  return { x: W / 2 + rx / rz * FOCAL, y: HZ - (y - T.eye) / rz * FOCAL, s: FOCAL / rz, rz };
}

// Draw a line along the ground, cutting off any part behind you
function groundLine(x1, z1, x2, z2) {
  const cam = (x, z) => { const dx = x - T.me.x, dz = z - T.me.z; return [dx * T.cos - dz * T.sin, dx * T.sin + dz * T.cos]; };
  let [ax, az] = cam(x1, z1), [bx, bz] = cam(x2, z2);
  const near = 0.5;
  if (az < near && bz < near) return;
  if (az < near) { const k = (near - az) / (bz - az); ax += (bx - ax) * k; az = near; }
  if (bz < near) { const k = (near - bz) / (az - bz); bx += (ax - bx) * k; bz = near; }
  const sy = y => HZ + T.eye / y * FOCAL;
  ctx.beginPath();
  ctx.moveTo(W / 2 + ax / az * FOCAL, sy(az));
  ctx.lineTo(W / 2 + bx / bz * FOCAL, sy(bz));
  ctx.stroke();
}

function drawWorldBack() {
  // The sky turns as you turn
  let off = -(T.me.yaw * FOCAL) % PANO_W;
  if (off > 0) off -= PANO_W;
  ctx.drawImage(T.pano, off, 0);
  ctx.drawImage(T.pano, off + PANO_W, 0);
  // The ground
  const S = T.S;
  const grd = ctx.createLinearGradient(0, HZ, 0, H);
  grd.addColorStop(0, S.g2);
  grd.addColorStop(1, S.g1);
  ctx.fillStyle = grd;
  ctx.fillRect(0, HZ, W, H - HZ);
  ctx.strokeStyle = S.line;
  ctx.lineWidth = 1.5;
  for (let k = -90; k <= 90; k += 10) {
    groundLine(k, -90, k, 90);
    groundLine(-90, k, 90, k);
  }
  // The edge of the battlefield
  ctx.strokeStyle = "rgba(239, 68, 68, 0.5)";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  groundLine(-ARENA, -ARENA, ARENA, -ARENA);
  groundLine(ARENA, -ARENA, ARENA, ARENA);
  groundLine(ARENA, ARENA, -ARENA, ARENA);
  groundLine(-ARENA, ARENA, -ARENA, -ARENA);
  ctx.setLineDash([]);
  // Little details on the ground: grass, waves or snow lumps
  for (const [x, z, ph] of T.deco) {
    const p = proj(x, 0, z);
    if (!p || p.rz > 55 || p.x < -20 || p.x > W + 20) continue;
    const s = p.s * 0.35;
    ctx.lineWidth = Math.max(1, s * 0.12);
    if (T.setting === "ocean") {
      const bob = Math.sin(T.t * 2 + ph) * s * 0.2;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(p.x - s * 0.5, p.y + bob, s * 0.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.arc(p.x + s * 0.5, p.y + bob, s * 0.5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (T.setting === "snow") {
      ctx.fillStyle = "rgba(200, 215, 235, 0.7)";
      ctx.beginPath(); ctx.ellipse(p.x, p.y, s, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = "#6a9a4a";
      ctx.beginPath();
      ctx.moveTo(p.x - s * 0.4, p.y - s * 0.6); ctx.lineTo(p.x, p.y); ctx.lineTo(p.x + s * 0.4, p.y - s * 0.6);
      ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - s * 0.8);
      ctx.stroke();
    }
  }
}

function spriteFor(u) {
  if (u.role === "jet") return T.spr.jet[u.team];
  if (u.role === "sub") return T.spr.sub[u.team];
  if (u.team === 1) return T.spr.monsters[u.monster];
  return T.spr.ally[u.role];
}

function drawUnit(u, p) {
  const spr = spriteFor(u);
  let ww, wh;
  if (u.role === "jet" || u.role === "sub") { ww = u.role === "jet" ? 5.5 : 6; wh = ww * spr.h / spr.w; }
  else { wh = unitHeight(u); ww = wh * spr.w / spr.h; }
  const sw = ww * p.s, sh = wh * p.s;
  if (sh < 3 || p.x < -sw || p.x > W + sw) return;
  const frame = Math.floor(T.t * 7 + u.bob) % 3;
  ctx.save();
  let x = p.x, y = p.y;
  const ocean = T.setting === "ocean";
  if (ocean && u.role !== "jet") y += Math.sin(T.t * 2 + u.bob) * 0.08 * p.s;
  if (!u.alive) {
    ctx.globalAlpha = Math.max(0, 1 - u.deadT);
    y += u.deadT * sh * 0.5;
  }
  if (u.flash > 0 && Math.floor(u.flash * 30) % 2 === 0) ctx.globalAlpha *= 0.4;
  // shadows on the ground (not on water)
  if (!ocean && u.alive) {
    const g = proj(u.x, 0, u.z);
    if (g) {
      ctx.fillStyle = "rgba(60, 50, 30, 0.15)";
      ctx.beginPath(); ctx.ellipse(g.x, g.y, sw * 0.35, Math.max(2, sw * 0.08), 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (u.role === "sub" && u.dive) {
    // only the periscope pokes out of the water
    ctx.strokeStyle = "#2b2b3a";
    ctx.lineWidth = Math.max(1, p.s * 0.08);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - p.s * 0.9); ctx.lineTo(x + p.s * 0.3, y - p.s * 0.9); ctx.stroke();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.beginPath(); ctx.ellipse(x, y, p.s * 0.6, p.s * 0.15, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    return;
  }
  // Jets and subs face the way they're going
  let flip = false;
  if (u.role === "jet" || u.role === "sub") {
    const vr = Math.sin(u.heading) * T.cos - Math.cos(u.heading) * T.sin;
    flip = vr < 0;
  }
  if (u.lunge > 0) { y -= sh * 0.05; }
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  const img = pickImg(spr, frame, sw);
  if (u.role === "sub") ctx.drawImage(img, -sw / 2, -sh * 0.6, sw, sh);
  else ctx.drawImage(img, -sw / 2, -sh, sw, sh);
  if (flip) ctx.scale(-1, 1);
  // Soldiers on the ocean ride little boats
  if (ocean && u.role !== "jet" && u.role !== "sub") {
    const bw = 3 * p.s, bh = bw * T.spr.boat.h / T.spr.boat.w;
    ctx.drawImage(pickImg(T.spr.boat, frame, bw), -bw / 2, -bh * 0.55, bw, bh);
  }
  if (u.shield > 0) {
    ctx.strokeStyle = "rgba(59, 130, 246, 0.6)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -sh / 2, sh * 0.6, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  // health bar for hurt doodles that are close enough
  if (u.alive && u.hp < u.maxHp && p.rz < 32) {
    const bw = Math.max(24, sw * 0.7);
    const top = (u.role === "sub" ? y - sh * 0.6 : y - sh) - 8;
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillRect(x - bw / 2, top - 5, bw, 5);
    ctx.fillStyle = u.team === 0 ? "#3b82f6" : "#ef4444";
    ctx.fillRect(x - bw / 2, top - 5, bw * u.hp / u.maxHp, 5);
  }
}

function drawShot(s, p) {
  const r = clamp((s.kind === "bullet" ? 0.12 : s.kind === "bomb" ? 0.4 : 0.28) * p.s, 2, 30);
  if (s.kind === "torpedo") {
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 2, r * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + r, r * 3, r, 0, 0, Math.PI * 2); ctx.stroke();
    return;
  }
  ctx.fillStyle = s.kind === "bullet" ? "#2b2b3a" : s.col;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  if (s.kind === "ink") {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = Math.max(1, r * 0.3);
    ctx.stroke();
  }
}

// Your weapon in your hand (for the walking roles)
function drawHeld() {
  const me = T.me;
  const spr = T.weapon;
  const frame = Math.floor(T.t * 7) % 3;
  const hs = Math.min(300 / spr.h, 340 / spr.w, 1);
  const w = spr.w * hs, h = spr.h * hs;
  let px = W * 0.74, py = H - 22 + Math.abs(Math.sin(me.walk || 0)) * 8, ang = -0.28 + Math.sin(T.t * 2.2) * 0.03;
  if (me.role === "blaster") { ang = -0.75; px = W * 0.68; }
  if (me.swing > 0) {
    const k = 1 - me.swing / SWING;
    const out = k < 0.6 ? k / 0.6 : 1 - (k - 0.6) / 0.4 * 0.5;
    ang = -0.28 - 1.5 * out;
    px -= 300 * out;
    py -= 60 * Math.sin(out * Math.PI * 0.5);
  }
  if (me.dash > 0) { ang = -1.1; px = W * 0.6; }
  if (me.cast > 0) py += 30;
  if (!me.alive) py += 400;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(ang);
  ctx.drawImage(spr.imgs[frame], -w / 2, -h, w, h);
  ctx.fillStyle = "#60a5fa";
  ctx.strokeStyle = "#2b2b3a";
  ctx.lineWidth = 4;
  roundRect(-46, 10, 92, 120, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd3ad";
  roundRect(-40, -38, 80, 66, 26); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-32, -10 + i * 16); ctx.lineTo(-10, -10 + i * 16); ctx.stroke(); }
  ctx.restore();
}

function drawCockpit() {
  const me = T.me;
  // where your bullets will land
  const aim = jetAim();
  const a = proj(aim.x, 0, aim.z);
  if (a) {
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(a.x, a.y, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(a.x - 26, a.y); ctx.lineTo(a.x - 8, a.y); ctx.moveTo(a.x + 8, a.y); ctx.lineTo(a.x + 26, a.y); ctx.stroke();
  }
  // the window frame and dashboard
  ctx.strokeStyle = "#2b2b3a";
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(120, H); ctx.lineTo(300, 20); ctx.moveTo(W - 120, H); ctx.lineTo(W - 300, 20); ctx.stroke();
  ctx.fillStyle = "#64748b";
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, H - 70); ctx.quadraticCurveTo(W / 2, H - 140, W, H - 70); ctx.lineTo(W, H);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.stroke();
  // dials
  [[W / 2 - 120, "ALT", Math.round(me.y) + "m"], [W / 2 + 120, "SPEED", "20"]].forEach(([x, label, v]) => {
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x, H - 48, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    smallText(label, x, H - 54, 14, "#2b2b3a");
    smallText(v, x, H - 36, 16, "#2b2b3a");
  });
  // your drawing as a sticker on the dashboard
  const spr = T.weapon;
  const hs = 70 / Math.max(spr.w, spr.h);
  ctx.save();
  ctx.translate(W / 2, H - 60);
  ctx.rotate(-0.15);
  ctx.drawImage(spr.imgs[0], -spr.w * hs / 2, -spr.h * hs / 2, spr.w * hs, spr.h * hs);
  ctx.restore();
}

function drawPeriscope() {
  const me = T.me;
  if (me.dive) {
    ctx.fillStyle = "rgba(30, 90, 160, 0.6)";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 80 + i * 70 + Math.sin(x * 0.02 + T.t * 3 + i) * 8);
      ctx.stroke();
    }
    bigText("Diving...", W / 2, 140, 44, "#1e3a8a");
    smallText("Nothing can hit you down here. Press E to come up and fire!", W / 2, 175, 22, "#ffffff");
    bar(W / 2 - 120, 190, 240, 16, me.air / 10, me.air > 3 ? "#93c5fd" : "#ef4444");
    smallText("Air", W / 2, 228, 18, "#ffffff");
    return;
  }
  // the round periscope window
  ctx.save();
  ctx.fillStyle = "#1f2937";
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.arc(W / 2, H / 2 - 10, 250, 0, Math.PI * 2, true);
  ctx.fill("evenodd");
  ctx.strokeStyle = "#2b2b3a";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(W / 2, H / 2 - 10, 250, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(43, 43, 58, 0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - 250, H / 2 - 10); ctx.lineTo(W / 2 + 250, H / 2 - 10); ctx.moveTo(W / 2, H / 2 - 260); ctx.lineTo(W / 2, H / 2 + 240); ctx.stroke();
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 50, H / 2 - 18); ctx.lineTo(W / 2 + i * 50, H / 2 - 2); ctx.stroke(); }
  ctx.restore();
}

function drawRadar() {
  const cx = W - 85, cy = H - 85, r = 68;
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = 3; ctx.stroke();
  const k = r / (ARENA * 1.15);
  for (const u of T.units) {
    if (!u.alive || u.isMe) continue;
    if (u.team === 1 && hidden(u)) continue;
    ctx.fillStyle = u.team === 0 ? "#3b82f6" : "#ef4444";
    const x = cx + u.x * k, y = cy - u.z * k;
    if (isAir(u)) { ctx.fillRect(x - 2.5, y - 2.5, 5, 5); continue; }
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  const me = T.me;
  ctx.save();
  ctx.translate(cx + me.x * k, cy - me.z * k);
  ctx.rotate(me.yaw);
  ctx.fillStyle = "#2b2b3a";
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6, 6); ctx.lineTo(-6, 6); ctx.fill();
  ctx.restore();
}

function drawTeamHud() {
  const me = T.me;
  const R = ROLES[me.role];
  ctx.textAlign = "left";
  ctx.font = "22px 'Gochi Hand', cursive";
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText(`${R.icon} ${game.name || "You"} the ${R.name}`, 22, 32, 270);
  bar(20, 40, 280, 20, me.hp / me.maxHp, me.hp / me.maxHp > 0.3 ? "#22c55e" : "#ef4444");
  smallText(`${Math.ceil(me.hp)} / ${me.maxHp}`, 160, 56, 16, "#2b2b3a");
  const blue = T.units.filter(u => u.team === 0 && u.alive).length;
  const red = T.units.filter(u => u.team === 1 && u.alive).length;
  ctx.textAlign = "center";
  ctx.font = "26px 'Gochi Hand', cursive";
  ctx.fillStyle = "#3b82f6";
  ctx.fillText(`Blue team ${blue}`, W / 2 - 90, 32);
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText("vs", W / 2, 32);
  ctx.fillStyle = "#ef4444";
  ctx.fillText(`${red} Red team`, W / 2 + 90, 32);
  ctx.textAlign = "right";
  ctx.font = "22px 'Gochi Hand', cursive";
  ctx.fillStyle = "#2b2b3a";
  ctx.fillText(`Your K.O.s: ${T.kos}`, W - 22, 32);
  // your special ability (E)
  if (me.role !== "jet") {
    const ready = me.abilityCd <= 0;
    const y0 = H - 92;
    ctx.fillStyle = ready ? "#ffffff" : "#e5e1d3";
    roundRect(20, y0, 72, 72, 16); ctx.fill();
    ctx.strokeStyle = ready ? "#f59e0b" : "#9ca3af"; ctx.lineWidth = 4; ctx.stroke();
    if (!ready) {
      ctx.fillStyle = "rgba(43, 43, 58, 0.25)";
      const frac = clamp(me.abilityCd / R.abilityCd, 0, 1);
      ctx.fillRect(22, y0 + 2 + 68 * (1 - frac), 68, 68 * frac);
    }
    ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#2b2b3a";
    ctx.fillText(R.icon, 56, y0 + 48);
    smallText("E", 82, y0 + 66, 18, "#2b2b3a");
    ctx.textAlign = "left"; ctx.font = "20px 'Patrick Hand', sans-serif"; ctx.fillStyle = "#2b2b3a";
    ctx.fillText(me.role === "sub" ? (me.dive ? "Surface" : "Dive") : R.ability, 102, y0 + 44);
  } else {
    smallText(`E: drop a bomb ${me.abilityCd > 0 ? "(reloading)" : "(ready!)"}`, W / 2, H - 10, 18, "#ffffff");
  }
  drawRadar();
  if (T.t < 14 && T.phase === "fight") {
    const help = {
      jet: "A / D: turn   ·   W / S: climb and dive   ·   Space: shoot   ·   E: bomb",
      sub: "A / D: turn   ·   W / S: forwards and back   ·   Space: torpedo   ·   E: dive and surface",
    }[me.role] || "W A S D: move   ·   ← → or mouse: turn   ·   Space or click: attack   ·   E: " + R.ability;
    smallText(help, W / 2, 88, 18, me.role === "sub" ? "#ffffff" : "#4b4f63");
  }
}

function teamDraw() {
  if (!T) return;
  const me = T.me;
  T.sin = Math.sin(me.yaw);
  T.cos = Math.cos(me.yaw);
  T.eye = eyeHeight();
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (T.shake > 0.5) ctx.translate(rand(-T.shake, T.shake), rand(-T.shake, T.shake));
  drawWorldBack();

  // Everything in the world, sorted so far-away things are drawn first
  const list = [];
  for (const u of T.units) {
    if (u.isMe) continue;
    const p = proj(u.x, u.y, u.z);
    if (p) list.push([p.rz, 0, u, p]);
  }
  for (const s of T.shots) {
    if (s.from === me && s.kind !== "bomb" && Math.hypot(s.x - me.x, s.z - me.z) < 1.2) continue;
    const p = proj(s.x, s.y, s.z);
    if (p) list.push([p.rz, 1, s, p]);
  }
  for (const q of T.parts) {
    const p = proj(q.x, q.y, q.z);
    if (p) list.push([p.rz, 2, q, p]);
  }
  list.sort((a, b) => b[0] - a[0]);
  for (const [, kind, thing, p] of list) {
    if (kind === 0) drawUnit(thing, p);
    else if (kind === 1) drawShot(thing, p);
    else {
      ctx.globalAlpha = Math.min(1, thing.life * 2);
      ctx.fillStyle = thing.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, clamp(thing.r * p.s, 1.5, 22), 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // healing beams
  for (const b of T.beams) {
    const a = proj(b.a.x, b.a.y + 1.2, b.a.z), c = b.b.isMe ? { x: W / 2, y: H } : proj(b.b.x, b.b.y + 1.2, b.b.z);
    if (!a || !c) continue;
    ctx.globalAlpha = Math.min(1, b.t * 4);
    pencil(ctx, [[a.x, a.y], [(a.x + c.x) / 2, (a.y + c.y) / 2 - 10], [c.x, c.y]], "#22c55e", 4, 1);
    ctx.globalAlpha = 1;
  }
  if (T.setting === "snow") {
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    for (const f of T.flakes) {
      const x = (f[0] + Math.sin(T.t + f[2]) * 20 - me.yaw * 300) % W;
      const y = (f[1] + T.t * f[2]) % H;
      ctx.beginPath(); ctx.arc(x < 0 ? x + W : x, y, f[3], 0, Math.PI * 2); ctx.fill();
    }
  }
  if (me.role === "jet") drawCockpit();
  else if (me.role === "sub") drawPeriscope();
  else {
    if (me.role === "blaster") {
      ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2, HZ + T.eye / 30 * FOCAL * 0.4, 10, 0, Math.PI * 2); ctx.stroke();
    }
    drawHeld();
  }
  ctx.restore();

  if (me.shield > 0) {
    ctx.strokeStyle = `rgba(59, 130, 246, ${0.35 + 0.15 * Math.sin(T.t * 8)})`;
    ctx.lineWidth = 26;
    roundRect(10, 10, W - 20, H - 20, 60);
    ctx.stroke();
  }
  if (T.hurt > 0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.9);
    g.addColorStop(0, "rgba(239, 68, 68, 0)");
    g.addColorStop(1, `rgba(239, 68, 68, ${T.hurt})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // floating words
  for (const t of T.texts) {
    let x = t.sx, y = t.sy;
    if (x === undefined) {
      const p = proj(t.x, t.y, t.z);
      if (!p) continue;
      x = p.x; y = p.y;
    }
    ctx.globalAlpha = Math.min(1, (1.1 - t.t) * 3);
    bigText(t.text, x, y - t.t * 40, t.size, t.col);
  }
  ctx.globalAlpha = 1;
  drawTeamHud();
  if (!me.alive && T.phase === "fight") {
    ctx.fillStyle = "rgba(253, 250, 240, 0.6)";
    ctx.fillRect(0, 0, W, H);
    bigText("Knocked out!", W / 2, H / 2 - 10, 70, "#ef4444");
    smallText(`Your team keeps fighting. Back in ${Math.max(1, Math.ceil(T.respawn))}...`, W / 2, H / 2 + 34, 26);
  }
  if (T.phase === "count") {
    const n = Math.floor(T.countT / 0.6);
    const word = ["3", "2", "1", "CHARGE!"][Math.min(3, n)];
    bigText(word, W / 2, H / 2 + 20, 120, n >= 3 ? "#ef4444" : "#2b2b3a");
    smallText(`${T.S.icon} ${T.S.name}: 50 against 50!`, W / 2, H / 2 + 70, 28, "#2b2b3a");
  }
  if (T.phase === "end") bigText(T.result === "win" ? "VICTORY!" : "Defeat...", W / 2, H / 2, 100, T.result === "win" ? "#22c55e" : "#ef4444");
  if (T.paused) {
    ctx.fillStyle = "rgba(253, 250, 240, 0.75)";
    ctx.fillRect(0, 0, W, H);
    bigText("Paused", W / 2, H / 2, 80, "#2b2b3a");
    smallText("Press P to keep fighting", W / 2, H / 2 + 50, 24);
  }
}

// ----- Controls for the team battle -----
function teamKeyDown(e) {
  if (["Space", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.code)) e.preventDefault();
  if (e.code === "KeyP") { T.paused = !T.paused; return; }
  if (T.paused) return;
  if (e.code === "Space") myAttack();
  if (e.code === "KeyE") myAbility();
}

function teamPointer(e) {
  if (T.paused) { T.paused = false; return; }
  // Lock the mouse so moving it turns you around (press Esc to get it back)
  if (canvas.requestPointerLock && document.pointerLockElement !== canvas) {
    try { canvas.requestPointerLock(); } catch (err) { /* not allowed here */ }
  }
  if (e.button === 2) myAbility();
  else myAttack();
}

document.addEventListener("mousemove", e => {
  if (mode === "team" && T && document.pointerLockElement === canvas) T.mouseDX += e.movementX;
});
