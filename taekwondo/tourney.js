// Taekwondo Journey: tournaments against other schools.

const SCHOOLS = [
  { name: "Tiger Claw Taekwondo", color: "#e0802a" },
  { name: "Blue Dragon Dojang", color: "#2f62c8" },
  { name: "Iron Mountain TKD", color: "#6a6a7a" },
  { name: "Rising Sun Academy", color: "#e0b020" },
  { name: "Phoenix Martial Arts", color: "#d02a2a" },
  { name: "Silver Crane Dojang", color: "#8aa0b8" },
];
const RIVAL_NAMES = ["Mina", "Jae", "Sofia", "Leo", "Hana", "Kai", "Ruby", "Noah", "Yuna", "Eli", "Zara", "Finn", "Ari", "Maya", "Theo", "Ivy", "Ben", "Lily", "Sam", "Jin", "Omar", "Tess", "Ravi", "Coco"];
const TOURNEYS = [
  { id: "club", name: "Club Challenge", minBelt: 0, diff: 0, blurb: "A friendly competition at the community hall." },
  { id: "regional", name: "Regional Championships", minBelt: 3, diff: 1, blurb: "Schools from all over the region. From Blue Tip." },
  { id: "national", name: "National Championships", minBelt: 7, diff: 2, blurb: "The best in the country. From Red Belt." },
  { id: "world", name: "World Championships", minBelt: 11, diff: 3, blurb: "The whole world comes to compete. Black belts only!" },
];
const ROUNDS = ["Quarter-final", "Semi-final", "Final"];
const MEDAL = { gold: "🥇", silver: "🥈", bronze: "🥉" };
let tourney = null;

function divisionName(b) {
  return b <= 2 ? "White & Yellow belts" : b <= 4 ? "Blue belts" : b <= 7 ? "Red belts" : b <= 9 ? "Black tips" : "Black belts";
}
function mySchool() { return save.school || "Your Dojang"; }

// ================= The tournament hall =================

const arena = new THREE.Group();
arena.visible = false;
scene.add(arena);
const crowd = [];
let myBanner = null;
function schoolBannerTex(name, color) {
  return canvasTex(256, 384, (x, w, h) => {
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.fillStyle = "#ffffff"; x.textAlign = "center";
    x.font = "bold 34px Montserrat, sans-serif";
    name.split(" ").forEach((word, k, all) => x.fillText(word, w / 2, h / 2 - (all.length - 1) * 22 + k * 44));
    x.beginPath(); x.moveTo(0, h); x.lineTo(w / 2, h - 40); x.lineTo(w, h); x.fillStyle = "#e8dccb"; x.fill();
  });
}
{
  const seat = mat(0x3a4a6a, { roughness: 0.9 });
  [-1, 1].forEach(side => {
    for (let row = 0; row < 3; row++) {
      const x = side * (6.2 + row * 0.8);
      part(G.box, seat, 0.8, 0.45 + row * 0.45, 12, x, (0.45 + row * 0.45) / 2, 0, arena);
      for (let k = 0; k < 13; k++) {
        const p = new THREE.Group();
        p.position.set(x, 0.45 + row * 0.45, -5.6 + k * 0.93 + (row % 2) * 0.3);
        const shirt = ["#e05050", "#3a8ae0", "#ffd23a", "#3ab060", "#a050d0", "#ffffff", "#e0802a"][(k + row * 3 + (side > 0 ? 2 : 0)) % 7];
        part(G.cyl, mat(shirt), 0.15, 0.42, 0.12, 0, 0.21, 0, p);
        part(G.sph, mat([0xe8b890, 0xc89060, 0x8a5a3a, 0xf0c8a0][(k + row) % 4]), 0.1, 0.11, 0.1, 0, 0.52, 0, p);
        part(G.sph, mat([0x2b1d14, 0x6a4a2a, 0xd8b060, 0x1a1a1a][(k * 3 + row) % 4]), 0.105, 0.07, 0.105, 0, 0.57, -0.01, p);
        p.userData.phase = Math.random() * 6;
        arena.add(p);
        crowd.push(p);
      }
    }
  });
  // School banners along the back wall
  SCHOOLS.concat([{ name: "★ YOUR DOJANG ★", color: "#1e2a44" }]).forEach((sc, i) => {
    const tex = canvasTex(256, 384, (x, w, h) => {
      x.fillStyle = sc.color; x.fillRect(0, 0, w, h);
      x.fillStyle = "#ffffff"; x.textAlign = "center";
      x.font = "bold 34px Montserrat, sans-serif";
      sc.name.split(" ").forEach((word, k, all) => x.fillText(word, w / 2, h / 2 - (all.length - 1) * 22 + k * 44));
      x.beginPath(); x.moveTo(0, h); x.lineTo(w / 2, h - 40); x.lineTo(w, h); x.fillStyle = "#e8dccb"; x.fill();
    });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.35), new THREE.MeshStandardMaterial({ map: tex }));
    b.position.set(-6.3 + i * 2.1, 4.1, -ROOM_D / 2 + 0.05);
    arena.add(b);
    if (i === SCHOOLS.length) myBanner = b;
  });
}
function cheer(on) { crowd.forEach(p => p.userData.cheer = on ? 2.5 : 0); }
function updateCrowd(dt) {
  if (!arena.visible) return;
  const t = performance.now() / 1000;
  crowd.forEach(p => {
    const c = p.userData.cheer || 0;
    if (c > 0) p.userData.cheer -= dt;
    p.children[0].position.y = 0.21 + (c > 0 ? Math.abs(Math.sin(t * 9 + p.userData.phase)) * 0.12 : Math.sin(t * 1.5 + p.userData.phase) * 0.01);
    p.children[1].position.y = p.children[0].position.y + 0.31;
    p.children[2].position.y = p.children[0].position.y + 0.36;
  });
}

// Judges' flags: blue in the right hand, red in the left
examiners.forEach(e => {
  e.flags = [["foreR", 0x2f62c8], ["foreL", 0xd02a2a]].map(([arm, col]) => {
    const f = part(G.box, mat(col, { side: THREE.DoubleSide }), 0.22, 0.16, 0.01, 0, -FA - 0.08, 0.12, e[arm]);
    f.visible = false;
    return f;
  });
});
function showJudges(on) {
  showExaminers(on, false);
  examiners.forEach(e => e.flags.forEach(f => f.visible = on));
}
function judgeVote(e, blue) {
  setPoseNow(e, mkPose(blue ? "overhead" : "ready", blue ? "ready" : "overhead", "kneel", "kneel"));
  e.hips.position.y = 0.55;
}

// The winners' podium and medals
const podium = new THREE.Group();
podium.visible = false;
scene.add(podium);
[[0, 0.6, "1"], [-1.1, 0.4, "2"], [1.1, 0.25, "3"]].forEach(([x, h, n]) => {
  part(G.box, mat(0xf4f4ee), 1, h, 0.9, x, h / 2, 0, podium);
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshStandardMaterial({ map: canvasTex(64, 48, x2 => { x2.fillStyle = "#f4f4ee"; x2.fillRect(0, 0, 64, 48); x2.fillStyle = "#1e2a44"; x2.font = "bold 40px Montserrat"; x2.textAlign = "center"; x2.fillText(n, 32, 40); }) }));
  num.position.set(x, h / 2, 0.452); podium.add(num);
});
podium.position.set(0, 0, -1.5);
let medalMesh = null;
function hangMedal(kind) {
  removeMedal();
  const col = { gold: 0xf0c040, silver: 0xd0d4dc, bronze: 0xc07a40 }[kind];
  const g = new THREE.Group();
  const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.008, 6, 24, Math.PI), mat(0xd02a2a));
  ribbon.rotation.z = Math.PI; ribbon.position.set(0, 0.5, 0.11); g.add(ribbon);
  part(G.cyl, mat(col, { metalness: 0.2, roughness: 0.3, emissive: col, emissiveIntensity: 0.25 }), 0.05, 0.012, 0.05, 0, 0.36, 0.16, g).rotation.x = Math.PI / 2;
  me.torso.add(g);
  medalMesh = g;
}
function removeMedal() { if (medalMesh) { me.torso.remove(medalMesh); medalMesh = null; } }

// ================= Menus =================

function showTourneys() {
  const m = save.medals || { gold: 0, silver: 0, bronze: 0 };
  let h = "<h2>🏆 Tournaments</h2><p>Compete for <b>" + mySchool() + "</b> against other schools!</p>";
  h += '<div class="cabinet">' + MEDAL.gold + " " + m.gold + " &nbsp; " + MEDAL.silver + " " + m.silver + " &nbsp; " + MEDAL.bronze + " " + m.bronze + " &nbsp; 🏆 " + (save.trophies || []).length + "</div>";
  TOURNEYS.forEach(t => {
    const open = save.belt >= t.minBelt;
    h += '<button data-tour="' + t.id + '"' + (open ? "" : " disabled") + ">" + t.name + "<small>" + (open ? t.blurb : "From " + BELTS[t.minBelt].name) + "</small></button>";
  });
  if ((save.trophies || []).length) h += "<h3>Trophy cabinet</h3>" + save.trophies.slice(-8).reverse().map(t => "<p>" + t + "</p>").join("");
  h += '<button class="back" data-go="hub">← Back</button>';
  panel(h);
}

function startTourney(id) {
  const t = TOURNEYS.find(t => t.id === id);
  if (!save.school) {
    panel('<h2>Name your school</h2><p>What is your dojang called? You\'ll compete for it!</p><input id="school-name" maxlength="24" placeholder="e.g. Golden Tiger Taekwondo"><button id="school-ok">✔ That\'s our school</button><button class="back" data-go="hub">← Back</button>');
    $("school-ok").onclick = () => {
      save.school = ($("school-name").value || "").trim().slice(0, 24) || "Your Dojang";
      store();
      startTourney(id);
    };
    return;
  }
  mode = "tourney";
  setKeysVisible(true);
  const events = ["Patterns", "Sparring"].concat(save.belt >= 11 ? ["Power Breaking"] : []);
  tourney = { t, events, ei: -1, medals: [], diff: t.diff };
  arena.visible = true;
  if (myBanner) myBanner.material.map = schoolBannerTex("★ " + mySchool() + " ★", "#1e2a44");
  placePerson(me, 0, 2.4, Math.PI); setPoseNow(me, POSES.ready);
  placePerson(teacher, -4.6, 3.6, Math.PI * 0.8); setPoseNow(teacher, POSES.ready);
  camTo(0, 3, 9, 0, 1.2, -1);
  sfx.gong(); cheer(true);
  say("Welcome to the <b>" + t.name + "</b>! Good luck to everyone.", "Announcer");
  panel("<h2>" + t.name + '</h2><p class="muted">' + divisionName(save.belt) + " division</p><p>Competing for <b>" + mySchool() + "</b> in: <b>" + events.join(", ") + "</b>.</p><p>Win your matches to get through the quarter-final and semi-final to the final!</p>" +
    '<button class="grade" id="t-go">▶ Begin</button><button class="back" data-go="hub">Leave</button>');
  $("t-go").onclick = nextEvent;
}

function makeBracket() {
  const people = [{ name: save.name, school: mySchool(), me: true }];
  const names = RIVAL_NAMES.slice().sort(() => Math.random() - 0.5);
  for (let i = 0; i < 7; i++) {
    const sc = SCHOOLS[Math.floor(Math.random() * SCHOOLS.length)];
    people.push({ name: names[i], school: sc.name, color: sc.color, skill: tourney.diff + Math.random() * 1.2 });
  }
  return people;
}

function nextEvent() {
  tourney.ei++;
  removeMedal(); podium.visible = false;
  if (tourney.ei >= tourney.events.length) return finishTourney();
  const ev = tourney.events[tourney.ei];
  tourney.ev = ev;
  tourney.round = 0;
  tourney.alive = makeBracket();
  tourney.log = [];
  if (ev === "Power Breaking") return startPowerBreak();
  showBracket();
}

function showBracket() {
  mode = "tourney";
  showJudges(false);
  placePerson(me, 0, 2.4, Math.PI); setPoseNow(me, POSES.ready);
  getOpp().root.visible = false;
  camTo(0, 3, 9, 0, 1.2, -1);
  const tr = tourney, ev = tr.ev;
  const rival = tr.alive[1];
  let h = "<h2>" + ev + ' <small>' + ROUNDS[tr.round] + "</small></h2>";
  h += '<div class="bracket">';
  for (let i = 0; i < tr.alive.length; i += 2) {
    const a = tr.alive[i], b = tr.alive[i + 1];
    h += '<div class="match' + (i === 0 ? " mine" : "") + '"><span>' + a.name + "<small>" + a.school + "</small></span><b>vs</b><span>" + b.name + "<small>" + b.school + "</small></span></div>";
  }
  h += "</div>";
  tr.log.forEach(l => { h += '<p class="muted small">' + l + "</p>"; });
  h += '<button class="grade" id="t-match">' + (ev === "Patterns" ? "📜 Perform against " : "🥊 Spar against ") + rival.name + "</button>";
  h += '<button class="back" data-go="hub">Leave the tournament</button>';
  panel(h);
  say(ROUNDS[tr.round] + "! " + save.name + " (" + mySchool() + ") against " + rival.name + " (" + rival.school + ").", "Announcer");
  $("t-match").onclick = () => (ev === "Patterns" ? patternMatch : sparMatch)(rival);
}

// ---------- Patterns: the rival goes first, then you, then the judges vote ----------
function tourneyPattern() {
  const list = PATTERNS.filter(p => !p.weapon && p.lv <= save.belt);
  return list[list.length - 1].name;
}

function patternMatch(rival) {
  panel(null);
  const name = tourneyPattern();
  const o = getOpp();
  o.root.visible = true; setGear(o, null); setBelt(o, save.belt);
  showJudges(true);
  placePerson(me, -3.6, 3.2, Math.PI * 0.75); setPoseNow(me, POSES.ready);
  say(rival.name + " from " + rival.school + " performs <b>" + name + "</b> first.", "Announcer");
  wait = { t: 1.2, fn: () => startPattern(name, "rival", () => {
    const rivalScore = Math.max(40, Math.min(98, Math.round(56 + rival.skill * 9 + tourney.round * 4 + Math.random() * 12)));
    placePerson(o, 3.6, 3.2, -Math.PI * 0.75); setPoseNow(o, POSES.ready);
    say("Now it's your turn: <b>" + name + "</b>. No hints!", "Announcer");
    wait = { t: 1.4, fn: () => startPattern(name, "tourney", score => judgePatterns(rival, score, rivalScore)) };
  }) };
}

function judgePatterns(rival, mine, theirs) {
  run = null;
  mode = "tourney";
  placePerson(me, -1, 1.2, Math.PI); setPoseNow(me, POSES.attention);
  const o = getOpp();
  placePerson(o, 1, 1.2, Math.PI); setPoseNow(o, POSES.attention);
  camTo(0, 2.2, 5.5, 0, 1.2, -3);
  say("The judges decide…", "Announcer");
  let blue = 0;
  const votes = examiners.map(() => {
    const v = mine + (Math.random() - 0.5) * 10 > theirs + (Math.random() - 0.5) * 10;
    if (v) blue++;
    return v;
  });
  wait = { t: 1.2, fn: () => {
    votes.forEach((v, i) => judgeVote(examiners[i], v));
    playTone(0, 0.1, 700, 700, 0.1);
    const win = blue >= 2;
    matchResult(rival, win, "Judges: " + votes.map(v => v ? "🔵" : "🔴").join("") + " · you " + mine + "% vs " + theirs + "%");
  } };
}

// ---------- Sparring ----------
function sparMatch(rival) {
  panel(null);
  const skill = Math.min(1, 0.15 + rival.skill * 0.22 + tourney.round * 0.06);
  startSpar("tourney", res => {
    let win = res.win;
    let note = res.mine + "–" + res.theirs;
    if (!res.out && res.mine === res.theirs) { win = Math.random() < 0.5; note += " (draw: judges' decision)"; }
    mode = "tourney";
    showJudges(true);
    matchResult(rival, win, note);
  }, { name: rival.name, skill, len: 30, belt: Math.min(BELTS.length - 1, save.belt) });
}

// ---------- After each match ----------
function matchResult(rival, win, note) {
  const tr = tourney;
  if (win) { sfx.clap(); cheer(true); flashResult("WIN!", 1); }
  else { sfx.bad(); flashResult("Lost", 0); }
  say((win ? "🔵 " + save.name + " wins! " : "🔴 " + rival.name + " wins. ") + note, "Announcer");
  wait = { t: 2.6, fn: () => {
    examiners.forEach(e => { setPoseNow(e, mkPose("ready", "ready", "kneel", "kneel")); e.hips.position.y = 0.55; });
    if (!win) {
      const medal = tr.round === 2 ? "silver" : tr.round === 1 ? "bronze" : null;
      return eventOver(medal);
    }
    if (tr.round === 2) return eventOver("gold");
    // Everyone else's matches
    const next = [tr.alive[0]];
    for (let i = 2; i < tr.alive.length; i += 2) {
      const a = tr.alive[i], b = tr.alive[i + 1];
      const w = a.skill + Math.random() > b.skill + Math.random() ? a : b;
      tr.log.push(w.name + " (" + w.school + ") beat " + (w === a ? b.name : a.name) + ".");
      next.push(w);
    }
    tr.alive = next;
    tr.round++;
    showBracket();
  } };
}

function eventOver(medal) {
  const tr = tourney;
  tr.medals.push({ ev: tr.ev, medal });
  getOpp().root.visible = false;
  showJudges(false);
  if (!medal) {
    say("Bad luck this time. You'll get them next time!", "Sabum-nim");
    panel("<h2>" + tr.ev + "</h2><p>You didn't get a medal in this event, but you fought with indomitable spirit!</p>" + '<button class="grade" id="t-next">Next ▶</button>');
    $("t-next").onclick = nextEvent;
    return;
  }
  podiumCeremony(medal, tr.ev);
}

function podiumCeremony(medal, ev) {
  save.medals = save.medals || { gold: 0, silver: 0, bronze: 0 };
  save.medals[medal]++;
  save.trophies = save.trophies || [];
  save.trophies.push(MEDAL[medal] + " " + tourney.t.name + ": " + ev);
  store();
  podium.visible = true;
  const spot = { gold: [0, 0.6], silver: [-1.1, 0.4], bronze: [1.1, 0.25] }[medal];
  placePerson(me, spot[0], -1.5, 0); setPoseNow(me, POSES.attention);
  me.root.position.y = spot[1];
  camTo(0, 1.8, 3.2, 0, 1.2, -1.5);
  hangMedal(medal);
  sfx.fanfare(); cheer(true);
  sparks(spot[0], spot[1] + 1.4, -1.5, 0xffd23a, 30);
  say("A <b>" + medal + " medal</b> in " + ev + " for " + save.name + " of " + mySchool() + "!", "Announcer");
  wait = { t: 1.2, fn: () => goToPose(me, POSES.cheer, 0.4) };
  panel("<h2>" + MEDAL[medal] + " " + medal[0].toUpperCase() + medal.slice(1) + " medal!</h2><p>" + ev + " · " + tourney.t.name + '</p><button class="grade" id="t-next">Next ▶</button>');
  $("t-next").onclick = () => { me.root.position.y = 0; nextEvent(); };
}

// ---------- Power breaking (black belts) ----------
function startPowerBreak() {
  const tr = tourney;
  tr.pb = { boards: 2, best: 0, rivals: [] };
  for (let i = 0; i < 5; i++) {
    const sc = SCHOOLS[Math.floor(Math.random() * SCHOOLS.length)];
    tr.pb.rivals.push({ name: RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)], school: sc.name, boards: 2 + Math.floor(Math.random() * (3 + tr.diff)) });
  }
  say("<b>Power breaking!</b> Each success adds another board. How many can you break?", "Announcer");
  nextPowerBoard();
}
function nextPowerBoard() {
  const pb = tourney.pb;
  mode = "tbreak";
  clearBits();
  setupBoards(pb.boards, true);
  placePerson(me, 0, 0.4, Math.PI);
  stand.position.set(0, 0, 0.4 - 0.95);
  setPoseNow(me, POSES.guard);
  camTo(2.6, 1.6, -0.3, 0, 1.0, -0.2);
  breakT = { x: 0, dir: 1, speed: 0.9 + pb.boards * 0.22, zone: Math.max(0.07, 0.3 - pb.boards * 0.03), center: 0.3 + Math.random() * 0.4, power: true };
  drawMeter();
  $("meter").hidden = false;
  panel("<h2>Power breaking</h2><p>Side kick through <b>" + pb.boards + " boards</b>. Press Space in the green!</p><p class=\"muted\">Your best so far: " + pb.best + "</p>");
}
function powerHit() {
  const b = breakT;
  if (!b || b.hit) return;
  b.hit = true;
  const ok = Math.abs(b.x - b.center) <= b.zone / 2;
  playFrames(me, techFrames("sidekick", "R"));
  sfx.kihap();
  wait = { t: 0.42, fn: () => {
    const pb = tourney.pb;
    if (ok) {
      breakBoards(); sfx.crack(); flashResult(pb.boards + " boards!", 1); cheer(true);
      pb.best = pb.boards; pb.boards++;
      wait = { t: 1.5, fn: () => { breakT = null; pb.boards > 9 ? powerDone() : nextPowerBoard(); } };
    } else {
      sfx.ouch(); flashResult("They held!", 0);
      wait = { t: 1.5, fn: () => { breakT = null; powerDone(); } };
    }
  } };
}
function powerDone() {
  const pb = tourney.pb;
  $("meter").hidden = true;
  clearBits();
  const all = pb.rivals.concat([{ name: save.name, school: mySchool(), boards: pb.best, me: true }]).sort((a, b) => b.boards - a.boards || (a.me ? -1 : 1));
  const place = all.findIndex(x => x.me);
  mode = "tourney";
  placePerson(me, 0, 2.4, Math.PI); setPoseNow(me, POSES.ready);
  say("Results are in! " + all.map((x, i) => (i + 1) + ". " + x.name + " " + x.boards).join(" · "), "Announcer");
  const medal = ["gold", "silver", "bronze"][place] || null;
  wait = { t: 2.2, fn: () => eventOver(medal) };
}

// ---------- The end: team points ----------
function finishTourney() {
  const tr = tourney;
  const pts = {};
  pts[mySchool()] = 0;
  SCHOOLS.forEach(s => pts[s.name] = 0);
  const val = { gold: 5, silver: 3, bronze: 1 };
  tr.medals.forEach(m => {
    if (m.medal) pts[mySchool()] += val[m.medal];
    // Other schools win the other medals in each event
    ["gold", "silver", "bronze", "bronze"].forEach(k => {
      if (k === m.medal) return;
      const s = SCHOOLS[Math.floor(Math.random() * SCHOOLS.length)];
      pts[s.name] += val[k] * (0.8 + Math.random() * 0.4 * (1 + tr.diff * 0.2));
    });
  });
  const table = Object.keys(pts).map(k => ({ k, p: Math.round(pts[k]) })).sort((a, b) => b.p - a.p);
  const champs = table[0].k === mySchool();
  if (champs) {
    save.trophies = save.trophies || [];
    save.trophies.push("🏆 " + tr.t.name + ": Team Champions!");
    store();
    sfx.fanfare(); cheer(true);
    goToPose(me, POSES.cheer, 0.4);
  }
  let h = "<h2>" + (champs ? "🏆 Team Champions!" : "Team results") + "</h2><table class=\"score\">";
  table.forEach((r, i) => { h += "<tr" + (r.k === mySchool() ? ' class="mine"' : "") + "><td>" + (i + 1) + ".</td><td>" + r.k + "</td><td>" + r.p + " pts</td></tr>"; });
  h += "</table><p>Your medals: " + (tr.medals.filter(m => m.medal).map(m => MEDAL[m.medal] + " " + m.ev).join(", ") || "none this time") + "</p>";
  h += '<button class="back" data-go="hub">← Back to the dojang</button>';
  panel(h);
  say(champs ? "And the team trophy goes to… <b>" + mySchool() + "</b>!" : "Well done everyone! The team trophy goes to " + table[0].k + ".", "Announcer");
}

function endTourney() {
  tourney = null;
  arena.visible = false;
  podium.visible = false;
  removeMedal();
  me.root.position.y = 0;
  showJudges(false);
}

document.getElementById("panel").addEventListener("click", e => {
  const b = e.target.closest("[data-tour]");
  if (b && !b.disabled) startTourney(b.dataset.tour);
});

// ================= Board breaking practice =================
const BREAK_TECHS = ["punch", "knifestrike", "backfist", "elbowfront", "downknife", "frontkick", "sidekick", "turningkick", "backkick", "flyingside", "reverseturn"];
let pbreak = { tech: "punch", boards: 1 };

function showBreakPractice() {
  const known = BREAK_TECHS.filter(k => save.learned[k]);
  if (!known.includes(pbreak.tech)) pbreak.tech = known[0] || "punch";
  let h = "<h2>🪵 Board breaking</h2><p>Choose a technique and how many boards. Press <b>Space</b> when the power needle is in the green!</p><h3>Technique</h3><div class=\"grid\">";
  (known.length ? known : ["punch"]).forEach(k => { h += '<button data-bt="' + k + '"' + (pbreak.tech === k ? ' class="sel"' : "") + ">" + TECHS[k].name + "</button>"; });
  h += "</div><h3>Boards</h3><div class=\"grid\">";
  for (let n = 1; n <= 6; n++) h += '<button data-bn="' + n + '"' + (pbreak.boards === n ? ' class="sel"' : "") + ">" + "🪵".repeat(Math.min(n, 3)) + " " + n + "</button>";
  h += '</div><button class="grade" id="pb-go">💥 Break!</button><button class="back" data-go="more">← Back</button>';
  panel(h);
  $("pb-go").onclick = startBreakPractice;
}
document.getElementById("panel").addEventListener("click", e => {
  const t = e.target.closest("[data-bt]"); if (t) { pbreak.tech = t.dataset.bt; showBreakPractice(); }
  const n = e.target.closest("[data-bn]"); if (n) { pbreak.boards = +n.dataset.bn; showBreakPractice(); }
});

function startBreakPractice() {
  mode = "pbreak";
  panel(null);
  clearBits();
  const t = TECHS[pbreak.tech];
  const kick = t.kind === "I";
  setupBoards(pbreak.boards, kick && !/front/i.test(t.tpl));
  placePerson(me, 0, 0.4, Math.PI);
  placePerson(teacher, -1.6, -0.6, Math.PI / 2 + 0.6); setPoseNow(teacher, POSES.ready);
  stand.position.set(0, 0, 0.4 - (kick ? (/back/i.test(t.tpl) ? 1.05 : 0.95) : 0.62));
  setPoseNow(me, POSES.guard);
  camTo(2.6, 1.6, -0.3, 0, 1.0, -0.2);
  const b = pbreak.boards;
  breakT = { x: 0, dir: 1, speed: 0.8 + b * 0.25, zone: Math.max(0.08, 0.32 - b * 0.035), center: 0.3 + Math.random() * 0.4 };
  drawMeter();
  $("meter").hidden = false;
  say("<b>" + t.name + "</b> through <b>" + b + " board" + (b > 1 ? "s" : "") + "</b>. Focus… and Space!", "Sabum-nim");
}
function practiceHit() {
  const b = breakT;
  if (!b || b.hit) return;
  b.hit = true;
  const ok = Math.abs(b.x - b.center) <= b.zone / 2;
  const t = TECHS[pbreak.tech];
  playFrames(me, techFrames(pbreak.tech, "R"));
  sfx.kihap();
  wait = { t: KICKS[t.tpl] ? 0.42 : 0.33, fn: () => {
    if (ok) { breakBoards(); sfx.crack(); flashResult("CRACK!", 1); say("Excellent! " + pbreak.boards + " board" + (pbreak.boards > 1 ? "s" : "") + " broken!", "Sabum-nim"); }
    else { sfx.ouch(); flashResult("The boards held!", 0); say("Ouch! Not enough power. Focus on the green and try again.", "Sabum-nim"); }
    if (ok) { save.bestBreak = Math.max(save.bestBreak || 0, pbreak.boards); store(); }
    wait = { t: 1.6, fn: () => {
      breakT = null;
      $("meter").hidden = true;
      panel("<h2>" + (ok ? "💥 CRACK!" : "The boards held") + "</h2><p>" + t.name + " · " + pbreak.boards + " board" + (pbreak.boards > 1 ? "s" : "") + "</p><p class=\"muted\">Your record: " + (save.bestBreak || 0) + " boards</p>" +
        '<button class="grade" id="pb-again">🔁 Again</button>' + (ok && pbreak.boards < 6 ? '<button id="pb-more">➕ Try ' + (pbreak.boards + 1) + " boards</button>" : "") + '<button data-go="breaking">Change technique</button><button class="back" data-go="more">← Back</button>');
      $("pb-again").onclick = startBreakPractice;
      if ($("pb-more")) $("pb-more").onclick = () => { pbreak.boards++; startBreakPractice(); };
    } };
  } };
}
