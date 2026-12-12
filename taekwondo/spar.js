// Taekwondo Journey: sparring (Matsogi).
// Below 1st Dan it's non-contact: techniques stop just short, and the referee gives points.
// For 1st Dan and above it's full contact, with head guards and chest protectors.

let spar = null;
let opp = null;
const SPAR_Z = 0.8;

function getOpp() {
  if (!opp) opp = makePerson({ belt: 0, hair: 0x5a3a1a, skin: 0xd8a070 });
  return opp;
}

// full = full contact? For a grading it depends on the belt you're going for.
function sparIsFull(how) {
  return how === "grading" ? grading.g.to >= 11 : save.belt >= 11;
}

function startSpar(how, onDone, opts) {
  opts = opts || {};
  mode = "spar";
  panel(null);
  $("prompt").hidden = true;
  const full = sparIsFull(how);
  const o = getOpp();
  o.root.visible = true;
  setBelt(o, opts.belt != null ? opts.belt : Math.min(BELTS.length - 1, save.belt + (Math.random() < 0.5 ? 0 : 1)));
  setGear(me, full ? "full" : "light", 0x2f62c8);
  setGear(o, full ? "full" : "light", 0xd02a2a);
  placePerson(me, -1.3, SPAR_Z, Math.PI / 2); setPoseNow(me, POSES.attention);
  placePerson(o, 1.3, SPAR_Z, -Math.PI / 2); setPoseNow(o, POSES.attention);
  placePerson(teacher, 0, -0.9, 0); setPoseNow(teacher, POSES.attention);
  if (how === "grading") showExaminers(true, grading.gm);
  camTo(0, 1.55, 5.4, 0, 0.95, 0.6);
  const lv = save.belt;
  spar = {
    how, full, onDone, t: 0, len: opts.len || 45, phase: "intro", oppName: opts.name || "Opponent",
    me: { f: me, x: -1.3, pts: 0, sta: 100, busy: 0, block: 0, dodge: 0, side: "R", dir: 1 },
    op: { f: o, x: 1.3, pts: 0, sta: 100, busy: 0, block: 0, dodge: 0, side: "R", dir: -1, think: 1.5, pending: null },
    hits: [],
    skill: opts.skill != null ? opts.skill : Math.min(1, lv / 27),
  };
  drawSparBoard();
  $("spar").hidden = false;
  say((full ? "<b>Full-contact sparring.</b> Gear on! " : "<b>Non-contact sparring.</b> Stop your techniques just short! ") + "Charyot! Kyungye!", "Referee");
  sfx.gong();
  wait = { t: 1.2, fn: () => {
    goToPose(me, POSES.bow, 0.3); goToPose(o, POSES.bow, 0.3);
    wait = { t: 0.9, fn: () => {
      goToPose(me, POSES.guard, 0.3); goToPose(o, POSES.guard, 0.3);
      say("Junbi … Sijak! (Begin)", "Referee");
      setPoseNow(teacher, mkPose("punchMid", "side", "stand", "stand"));
      wait = { t: 0.5, fn: () => { spar.phase = "fight"; goToPose(teacher, POSES.attention, 0.4); } };
    } };
  } };
}

function drawSparBoard() {
  const s = spar;
  let h = '<div class="side blue"><b>You</b><span>' + s.me.pts + "</span></div>";
  h += '<div class="clock">' + Math.max(0, Math.ceil(s.len - s.t)) + "<small>" + (s.full ? "Full contact" : "Non-contact") + "</small></div>";
  h += '<div class="side red"><span>' + s.op.pts + "</span><b>" + s.oppName + "</b></div>";
  if (s.full) {
    h += '<div class="stam blue"><div style="width:' + Math.max(0, s.me.sta) + '%"></div></div><div class="stam red"><div style="width:' + Math.max(0, s.op.sta) + '%"></div></div>';
  }
  h += '<div class="help"><b>J</b> punch (1) · <b>I</b> kick (2) · <b>K</b> block · <b>→</b> step in · <b>←</b> step back · <b>↓</b> dodge</div>';
  $("spar").innerHTML = h;
}

const dist = () => spar.op.x - spar.me.x;

function sparAct(s, act) {
  if (!spar || spar.phase !== "fight" || s.busy > 0) return;
  const f = s.f;
  const other = s === spar.me ? spar.op : spar.me;
  if (act === "punch" || act === "kick") {
    let tech;
    if (act === "punch") tech = Math.random() < 0.7 ? "punch" : (s === spar.me && save.learned.highpunch ? "highpunch" : "punch");
    else {
      const kicks = ["frontkick", "turningkick", "sidekick"].filter(k => s !== spar.me || save.learned[k]);
      tech = kicks[Math.floor(Math.random() * kicks.length)] || "frontkick";
    }
    s.side = s.side === "R" ? "L" : "R";
    const frames = techFrames(tech, act === "kick" ? "R" : s.side);
    playFrames(f, frames);
    s.busy = act === "kick" ? 0.85 : 0.45;
    spar.hits.push({ at: act === "kick" ? 0.5 : 0.24, from: s, kind: act });
    if (act === "kick") sfx.kick(); else sfx.whoosh();
    // The other fighter might try to block
    // The other fighter might try to block (more likely if you've just hit them: they're watching for it!)
    const alert = spar.op.alert > 0 ? 0.3 : 0;
    if (s === spar.me && spar.op.busy <= 0 && Math.random() < 0.15 + spar.skill * 0.4 + alert) {
      spar.hits.push({ at: 0.1, from: null, kind: "opBlock" });
    }
    return;
  }
  if (act === "block") {
    s.busy = 0.4; s.block = 0.5;
    playFrames(f, techFrames(Math.random() < 0.5 ? "innerblock" : "lowblock", s.side));
    return;
  }
  if (act === "fwd" || act === "back") {
    s.busy = 0.18;
    s.x += (act === "fwd" ? 0.38 : -0.38) * s.dir;
    s.x = Math.max(-3.4, Math.min(3.4, s.x));
    if (Math.abs(spar.op.x - spar.me.x) < 0.8) s.x = other.x - 0.8 * s.dir;
    return;
  }
  if (act === "dodge") {
    s.busy = 0.45; s.dodge = 0.42;
    s.x -= 0.25 * s.dir;
    goToPose(f, mkPose("guard", "guard", "lFront", "lBack", { twist: -0.4, lean: -0.35 }), 0.12);
  }
}

function resolveHit(ev) {
  if (ev.kind === "opBlock") { sparAct(spar.op, "block"); return; }
  const att = ev.from, def = att === spar.me ? spar.op : spar.me;
  const d = Math.abs(dist());
  const reach = ev.kind === "kick" ? 1.6 : 1.1;
  const mine = att === spar.me;
  if (d > reach) { if (mine) flashResult("Too far", 0); return; }
  if (def.dodge > 0) { flashResult(mine ? "Dodged!" : "You dodged!", mine ? 0 : 1); return; }
  if (def.block > 0) { playTone(0, 0.06, 900, 600, 0.12); flashResult(mine ? "Blocked" : "Blocked!", mine ? 0 : 1); return; }
  const pts = ev.kind === "kick" ? 2 : 1;
  att.pts += pts;
  def.alert = 1.8;
  const who = mine ? save.name : spar.oppName;
  if (spar.full) {
    def.sta -= ev.kind === "kick" ? 22 : 12;
    def.x -= 0.3 * def.dir;
    def.x = Math.max(-3.4, Math.min(3.4, def.x));
    playNoise(0, 0.12, 700, 200, 0.35);
    const p = def.f.root.position;
    sparks(p.x, 1.15, p.z, 0xffffff, 10);
    goToPose(def.f, mkPose("guard", "guard", "lFront", "lBack", { twist: -0.4, lean: -0.3 }), 0.08);
    def.busy = Math.max(def.busy, 0.35);
    say((mine ? "Good contact! " : "Ooof! ") + who + " +" + pts, "Referee");
  } else {
    sfx.good();
    say("Point! " + who + " +" + pts, "Referee");
  }
  flashResult((mine ? "+" : "−") + pts + (ev.kind === "kick" ? " Kick!" : " Punch!"), mine ? 1 : 0);
  drawSparBoard();
}

function sparInput(kind, turnKey) {
  if (!spar || spar.phase !== "fight") return;
  if (kind === "J" || kind === "L" || kind === "U") sparAct(spar.me, "punch");
  if (kind === "I") sparAct(spar.me, "kick");
  if (kind === "K") sparAct(spar.me, "block");
  if (turnKey === "R") sparAct(spar.me, "fwd");
  if (turnKey === "L") sparAct(spar.me, "back");
  if (turnKey === "B") sparAct(spar.me, "dodge");
}

function updateSpar(dt) {
  const s = spar;
  if (!s) return;
  // Slide the fighters to where they should be
  [s.me, s.op].forEach(c => {
    const p = c.f.root.position;
    p.x += (c.x - p.x) * Math.min(1, dt * 12);
    p.z = SPAR_Z;
  });
  if (s.phase !== "fight") return;
  s.t += dt;
  [s.me, s.op].forEach(c => {
    const was = c.busy;
    c.busy -= dt; c.block -= dt; c.dodge -= dt; c.alert = (c.alert || 0) - dt;
    if (was > 0 && c.busy <= 0 && !c.f.anim) goToPose(c.f, POSES.guard, 0.15);
  });
  s.hits.forEach(h => h.at -= dt);
  s.hits.filter(h => h.at <= 0).forEach(resolveHit);
  s.hits = s.hits.filter(h => h.at > 0);

  // The opponent thinks
  const o = s.op;
  if (o.pending) {
    o.pending.t -= dt;
    const p = o.f.root.position;
    alertSprite.position.set(p.x, 2.15, p.z);
    alertSprite.visible = true;
    if (o.pending.t <= 0) { const k = o.pending.kind; o.pending = null; alertSprite.visible = false; o.busy = 0; sparAct(o, k); }
  } else {
    alertSprite.visible = false;
    o.think -= dt;
    if (o.think <= 0 && o.busy <= 0) {
      const d = dist();
      const r = Math.random();
      const aggro = 0.38 + s.skill * 0.3;
      if (d > 1.6) sparAct(o, "fwd");
      else if (d < 0.9 && r < 0.5) sparAct(o, "back");
      else if (r < aggro) {
        const kind = d > 1.15 || Math.random() < 0.5 ? "kick" : "punch";
        o.pending = { kind, t: lerp(0.55, 0.3, s.skill) };
        o.busy = 1;
      } else if (r < aggro + 0.25) sparAct(o, Math.random() < 0.6 ? "fwd" : "back");
      o.think = lerp(1.3, 0.6, s.skill) + Math.random() * 0.6;
    }
  }

  if (Math.floor(s.t * 4) !== Math.floor((s.t - dt) * 4)) drawSparBoard();
  const out = s.full && (s.me.sta <= 0 || s.op.sta <= 0);
  if (s.t >= s.len || out) endSpar();
}

function endSpar() {
  const s = spar;
  s.phase = "end";
  alertSprite.visible = false;
  s.hits = [];
  const out = s.full ? (s.me.sta <= 0 ? "me" : s.op.sta <= 0 ? "op" : null) : null;
  sfx.gong();
  say("Goman! (Stop) " + (out === "op" ? "Your opponent is out of puff!" : out === "me" ? "You're out of puff!" : ""), "Referee");
  s.me.x = -1.3; s.op.x = 1.3;
  goToPose(me, POSES.attention, 0.4); goToPose(s.op.f, POSES.attention, 0.4);
  drawSparBoard();
  const res = { mine: s.me.pts, theirs: s.op.pts, full: s.full, out };
  res.win = out === "op" || (out !== "me" && res.mine > res.theirs);
  res.pass = s.full ? out !== "me" && res.mine >= res.theirs : res.mine >= res.theirs || res.mine >= 4;
  wait = { t: 1.3, fn: () => {
    goToPose(me, POSES.bow, 0.3); goToPose(s.op.f, POSES.bow, 0.3);
    setPoseNow(teacher, mkPose(res.win ? "side" : "punchHigh", res.win ? "punchHigh" : "side", "stand", "stand"));
    say(res.win ? "Winner: " + save.name + "! 🔵" : res.mine === res.theirs ? "It's a draw!" : "Winner: " + s.oppName + " 🔴", "Referee");
    wait = { t: 1.6, fn: () => finishSpar(res) };
  } };
}

function finishSpar(res) {
  const s = spar;
  spar = null;
  $("spar").hidden = true;
  setGear(me, null); setGear(opp, null);
  opp.root.visible = false;
  setPoseNow(teacher, POSES.ready);
  if (s.how !== "practice") { s.onDone(res); return; }
  goHub();
  sfx[res.win ? "clap" : "bad"]();
  panel("<h2>Sparring: " + res.mine + " – " + res.theirs + "</h2><p>" + (res.win ? "You won! Great timing." : res.mine === res.theirs ? "A draw! Close match." : "Your opponent won this time.") +
    " " + (s.full ? "Watch for the yellow ! and block (K) or step back (←)." : "Score with kicks for 2 points, and block when you see the yellow !") + "</p>" +
    '<button data-go="spar">🥊 Spar again</button><button class="back" data-go="hub">← Back</button>');
}
