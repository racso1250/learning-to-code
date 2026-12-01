// Nova Squadron: the game.
// Flying your fighter, lasers and missiles, the enemy (and friendly) pilots, the four missions,
// and the screen display: shields, radar, and target brackets.

// ===== 1. What the game remembers =====
const SAVE = "nova-save";
let saved = { unlocked: 0, paint: 0, stars: [0, 0, 0, 0] };
try {
  const old = JSON.parse(localStorage.getItem(SAVE));
  if (old) saved = Object.assign(saved, old);
} catch (problem) { /* no saving: that's fine */ }
function store() {
  try { localStorage.setItem(SAVE, JSON.stringify(saved)); } catch (problem) { /* never mind */ }
}

let mode = "intro";            // intro, brief, play, done, fail or won
let mission = 0;               // which mission you are on (0 to 3)
let time = 0;                  // seconds since the mission started
let wall = 0;                  // a clock that never stops (for animations)
const keys = {};
const stick = { x: 0, y: 0 };  // the mouse, steering like a joystick
let locked = false;

const FWD = new THREE.Vector3(0, 0, -1);
const UP = new THREE.Vector3(0, 1, 0);
const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpM = new THREE.Matrix4();
function forwardOf(obj, out) { return (out || new THREE.Vector3()).copy(FWD).applyQuaternion(obj.quaternion); }
function upOf(obj, out) { return (out || new THREE.Vector3()).copy(UP).applyQuaternion(obj.quaternion); }

// ===== 2. Sounds and messages =====
function sound(make) { try { make(); } catch (problem) { /* no sound is fine */ } }
function soundLaser() { sound(function () { playTone(0, 0.08, 1100, 300, 0.05); }); }
function soundEnemyLaser() { sound(function () { playTone(0, 0.1, 500, 200, 0.04); }); }
function soundBoom(big) { sound(function () { playNoise(0, big ? 1.2 : 0.6, big ? 300 : 500, 50, big ? 0.4 : 0.25); }); }
function soundHit() { sound(function () { playNoise(0, 0.15, 1200, 300, 0.2); }); }
function soundMissile() { sound(function () { playNoise(0, 0.6, 400, 1600, 0.15); }); }
function soundRing() { sound(function () { playTone(0, 0.12, 660, 660, 0.12); playTone(0.12, 0.2, 990, 990, 0.12); }); }

const el = function (id) { return document.getElementById(id); };
let toastUntil = 0;
function say(text, seconds) {
  el("toast").textContent = text;
  el("toast").hidden = false;
  toastUntil = wall + (seconds || 4);
}
// A message on the radio from someone in your squadron
function radio(who, text) {
  say(who + ": \"" + text + "\"", 5);
  sound(function () { playNoise(0, 0.08, 3000, 2000, 0.05); });
}
function setGoal(text) {
  el("goal").textContent = "Mission " + (mission + 1) + ": " + MISSIONS[mission].name + " · " + text;
}

// ===== 3. Everything in a mission =====
const player = { obj: null, speed: SHIP.cruise, throttle: 0.5, shields: 100, hull: 100, energy: 100, missiles: 6, hitAt: -9, laserAt: 0, gun: 1, alive: true, boosting: false, vel: new THREE.Vector3() };
let ships = [];                // every other fighter: { team, kind, obj, hp, speed, turn, ... }
let bolts = [];                // laser bolts flying: { pos, vel, team, life }
let missiles = [];             // { obj, pos, vel, target, life }
let rocks = [];                // asteroids: { obj, r, spin }
let rings = [];                // training rings: { obj, passed }
let freighters = [];           // { obj, hp, alive, arrived }
let world = [];                // everything else in the mission (to remove when it ends)
let carrier = null, gate = null, dread = null;
let task = {};                 // counters for the mission
let missionModels = [];

function addToWorld(obj) {
  scene.add(obj);
  world.push(obj);
  return obj;
}

function clearMission() {
  for (const obj of world) scene.remove(obj);
  for (const s of ships) scene.remove(s.obj);
  for (const m of missiles) scene.remove(m.obj);
  world = [];
  ships = [];
  bolts = [];
  missiles = [];
  rocks = [];
  rings = [];
  freighters = [];
  carrier = gate = dread = null;
}

function makePlayer() {
  if (player.obj) scene.remove(player.obj);
  const look = PAINTS[saved.paint];
  player.obj = makeFighter(look.main, look.trim);
  scene.add(player.obj);
}

// A fighter flown by the computer: an Armada ship, or one of your wingmen
function addShip(team, kind, x, y, z, name) {
  const friend = team === "friend";
  const look = friend ? null : ENEMIES[kind];
  const obj = friend ? makeFighter(0xe0e4ea, WINGMEN[kind].colour) : makeRaider(kind);
  obj.position.set(x, y, z);
  scene.add(obj);
  const ship = {
    team: team, kind: friend ? "wing" : kind, obj: obj, name: friend ? WINGMEN[kind].name : look.name,
    hp: friend ? 999 : look.hp, speed: friend ? 44 : look.speed, turn: friend ? 1.4 : look.turn,
    gap: friend ? 0.7 : look.gap, range: friend ? 260 : look.range, fireAt: time + 1 + Math.random() * 2,
    target: null, pickAt: 0, breakUntil: 0, breakTo: new THREE.Vector3(), alive: true, r: kind === "drone" ? 2.6 : 4.2,
  };
  ships.push(ship);
  return ship;
}

function placeAt(obj, x, y, z, lookX, lookY, lookZ) {
  obj.position.set(x, y, z);
  tmpM.lookAt(obj.position, tmp.set(lookX, lookY, lookZ), UP);
  obj.quaternion.setFromRotationMatrix(tmpM);
}

function startMission(n) {
  mission = n;
  clearMission();
  makePlayer();
  time = 0;
  task = {};
  player.shields = SHIP.shields;
  player.hull = SHIP.hull;
  player.energy = SHIP.energy;
  player.missiles = SHIP.missiles;
  player.throttle = 0.5;
  player.speed = SHIP.cruise;
  player.alive = true;
  player.obj.visible = true;
  const p = MISSIONS[n].place;
  if (n === 0) {
    // Training: the carrier, a winding line of rings, and target drones beyond them
    carrier = addToWorld(makeCarrier());
    carrier.position.set(p.x + 60, p.y - 50, p.z + 200);
    placeAt(player.obj, p.x, p.y, p.z, p.x, p.y, p.z - 100);
    for (let i = 0; i < 8; i++) {
      const ring = addToWorld(makeRing());
      const at = new THREE.Vector3(p.x + Math.sin(i * 0.9) * 110, p.y + Math.sin(i * 0.6) * 50, p.z - 180 - i * 140);
      const next = new THREE.Vector3(p.x + Math.sin((i + 1) * 0.9) * 110, p.y + Math.sin((i + 1) * 0.6) * 50, p.z - 180 - (i + 1) * 140);
      placeAt(ring, at.x, at.y, at.z, next.x, next.y, next.z);
      rings.push({ obj: ring, passed: false });
    }
    task.drones = 0;
    setGoal("Fly through the rings: 0 of 8");
    radio("Captain Rhee", "Nice and easy, rookie. Follow the glowing rings.");
  } else if (n === 1) {
    // The asteroid field, with Raiders hiding in it
    for (let i = 0; i < 140; i++) {
      const r = 5 + Math.pow(Math.random(), 2) * 35;
      const rock = new THREE.Mesh(rockShapes[i % 3], rockPaint[i % 3]);
      const a = Math.random() * Math.PI * 2;
      const far = 120 + Math.random() * 650;
      rock.position.set(p.x + Math.cos(a) * far, p.y + (Math.random() - 0.5) * 260, p.z + Math.sin(a) * far);
      rock.scale.setScalar(r);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      addToWorld(rock);
      rocks.push({ obj: rock, r: r * 0.95, spin: (Math.random() - 0.5) * 0.4 });
    }
    placeAt(player.obj, p.x, p.y + 40, p.z + 900, p.x, p.y, p.z);
    addShip("friend", 0, p.x - 25, p.y + 45, p.z + 915);
    addShip("friend", 1, p.x + 25, p.y + 35, p.z + 915);
    task.killed = 0;
    task.sent = 0;
    for (let i = 0; i < 4; i++) sendRaider("raider", p, 500);
    setGoal("Shoot down the Raiders: 0 of 10");
    radio("Captain Rhee", "Stay close, and watch those rocks. Raiders ahead!");
  } else if (n === 2) {
    // The convoy: three freighters flying to the jump gate
    gate = addToWorld(makeGate());
    placeAt(gate, p.x, p.y, p.z - 2400, p.x, p.y, p.z);
    for (let i = 0; i < 3; i++) {
      const f = addToWorld(makeFreighter());
      placeAt(f, p.x + (i - 1) * 70, p.y + (i === 1 ? 20 : 0), p.z + (i === 1 ? -30 : 0), p.x + (i - 1) * 70, p.y, p.z - 2400);
      freighters.push({ obj: f, hp: 70, alive: true, arrived: false });
    }
    placeAt(player.obj, p.x, p.y + 30, p.z + 140, p.x, p.y, p.z - 400);
    addShip("friend", 0, p.x - 30, p.y + 40, p.z + 150);
    addShip("friend", 1, p.x + 30, p.y + 25, p.z + 150);
    task.waveAt = 15;
    task.waves = 0;
    setGoal("Guard the freighters on their way to the jump gate");
    radio("Tibs", "Three big slow freighters and a whole lot of space. What could go wrong?");
  } else {
    // The Iron Dreadnought
    dread = makeDreadnought();
    addToWorld(dread.group);
    dread.group.position.set(p.x, p.y, p.z);
    placeAt(player.obj, p.x + 60, p.y + 90, p.z + 1100, p.x, p.y, p.z);
    addShip("friend", 0, p.x + 30, p.y + 100, p.z + 1110);
    addShip("friend", 1, p.x + 90, p.y + 80, p.z + 1110);
    for (let i = 0; i < 3; i++) sendRaider("hunter", p, 600);
    task.shieldsDown = false;
    setGoal("Destroy the 4 shield generators (the glowing domes): 0 of 4");
    radio("Captain Rhee", "There she is. The Iron Dreadnought. Go for those shield domes!");
  }
  mode = "play";
  for (const id of ["brief", "intro", "result"]) el(id).hidden = true;
  el("hud-panel").hidden = false;
}

// An Armada fighter arrives from somewhere round the battle
function sendRaider(kind, centre, far) {
  const a = Math.random() * Math.PI * 2;
  const s = addShip("enemy", kind, centre.x + Math.cos(a) * far, centre.y + (Math.random() - 0.5) * 200, centre.z + Math.sin(a) * far);
  placeAt(s.obj, s.obj.position.x, s.obj.position.y, s.obj.position.z, centre.x, centre.y, centre.z);
  task.sent = (task.sent || 0) + 1;
  return s;
}

// ===== 4. Flying your fighter =====
function flyPlayer(dt) {
  const obj = player.obj;
  const pitch = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0) + stick.y;
  const yaw = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0) + stick.x;
  const roll = (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0);
  stick.x *= Math.pow(0.02, dt);       // (the mouse stick slowly springs back to the middle)
  stick.y *= Math.pow(0.02, dt);
  obj.quaternion.multiply(tmpQ.setFromAxisAngle(tmp.set(1, 0, 0), clamp(pitch, -1, 1) * SHIP.turn * dt));
  obj.quaternion.multiply(tmpQ.setFromAxisAngle(tmp.set(0, 1, 0), clamp(yaw, -1, 1) * SHIP.turn * dt));
  obj.quaternion.multiply(tmpQ.setFromAxisAngle(tmp.set(0, 0, 1), roll * SHIP.roll * dt));
  obj.quaternion.normalize();
  // W and S change your speed. Shift boosts, while you have energy.
  player.throttle = clamp(player.throttle + ((keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0)) * dt * 0.8, 0, 1);
  player.boosting = (keys.ShiftLeft || keys.ShiftRight) && player.energy > 1;
  if (player.boosting) player.energy = Math.max(0, player.energy - dt * 30);
  else player.energy = Math.min(SHIP.energy, player.energy + dt * 12);
  const want = player.boosting ? SHIP.boost : SHIP.slow + (SHIP.fast - SHIP.slow) * player.throttle;
  player.speed += (want - player.speed) * Math.min(1, dt * 2);
  // Too far from the battle? Your fighter turns back by itself.
  const centre = MISSIONS[mission].place;
  tmp.set(centre.x, centre.y, centre.z);
  if (obj.position.distanceTo(tmp) > 2800) {
    if (wall % 4 < dt) say("You're leaving the battle! Turning back...", 3);
    tmp.sub(obj.position).normalize();
    tmpM.lookAt(obj.position, tmp2.copy(obj.position).add(tmp), UP);
    obj.quaternion.rotateTowards(tmpQ.setFromRotationMatrix(tmpM), dt * 1.2);
  }
  forwardOf(obj, player.vel).multiplyScalar(player.speed);
  obj.position.addScaledVector(player.vel, dt);
  // Shields come back, a few seconds after the last hit
  if (time - player.hitAt > 3) player.shields = Math.min(SHIP.shields, player.shields + SHIP.shieldBack * dt);
  // Lasers: Space, or the mouse button held down
  if ((keys.Space || mouseDown) && time > player.laserAt) {
    player.laserAt = time + SHIP.laserGap;
    player.gun = -player.gun;               // left gun, then right gun
    // Both guns aim at the same spot, 150 metres ahead, under the aiming circle
    const muzzle = tmp.set(player.gun * 4.45, 0, -2).applyQuaternion(obj.quaternion).add(obj.position);
    const spot = forwardOf(obj, tmp2).multiplyScalar(150).add(obj.position);
    shoot(muzzle, spot.sub(muzzle), "mine", player.speed);
    soundLaser();
  }
}

function shoot(from, dir, team, extra) {
  const speed = (team === "mine" || team === "friend" ? SHIP.laserSpeed : 190) + (extra || 0);
  bolts.push({ pos: from.clone(), vel: dir.clone().normalize().multiplyScalar(speed), team: team, life: 1.6 });
}

// Something hit you
function hurtPlayer(amount, why) {
  if (!player.alive) return;
  player.hitAt = time;
  shake = Math.max(shake, 0.4);
  soundHit();
  const fromShields = Math.min(player.shields, amount);
  player.shields -= fromShields;
  player.hull -= amount - fromShields;
  if (player.shields <= 0 && fromShields > 0) say("Shields down! Fly away and let them come back!", 3);
  if (player.hull <= 0) {
    player.hull = 0;
    player.alive = false;
    player.obj.visible = false;
    boom(player.obj.position.x, player.obj.position.y, player.obj.position.z, 20);
    soundBoom(true);
    setTimeout(function () { endMission(false, why || "Your fighter was destroyed."); }, 1600);
  }
}

// ===== 5. Missiles =====
// R fires a homing missile at whatever is nearest the middle of your screen
function lockTarget() {
  let best = null;
  let bestTurn = 0.35;
  const fwd = forwardOf(player.obj);
  for (const t of targets()) {
    tmp.copy(t.pos).sub(player.obj.position);
    const far = tmp.length();
    if (far > 900) continue;
    const turn = fwd.angleTo(tmp);
    if (turn < bestTurn) {
      best = t;
      bestTurn = turn;
    }
  }
  return best;
}

// Everything you can shoot at: enemy fighters, and parts of the Dreadnought
function targets() {
  const list = [];
  for (const s of ships) {
    if (s.team === "enemy" && s.alive) list.push({ pos: s.obj.position, ship: s });
  }
  if (dread) {
    for (const part of dread.domes.concat(task.shieldsDown ? dread.engines : [], dread.turrets)) {
      if (!part.dead) list.push({ pos: part.model.getWorldPosition(new THREE.Vector3()), part: part });
    }
  }
  return list;
}

function fireMissile() {
  if (mode !== "play" || !player.alive) return;
  if (!player.missiles) return say("Out of missiles!", 2);
  const target = lockTarget();
  if (!target) return say("No target! Point your nose at an enemy to lock on.", 2);
  player.missiles--;
  const obj = new THREE.Group();
  pipe(obj, paint(0xe0e0e8), 0.25, 0.25, 2, 0, 0, 0);
  glow(obj, 0xffb06a, 3, 0, 0, 1.2);
  obj.position.copy(player.obj.position).add(tmp.set(0, -1.2, 0).applyQuaternion(player.obj.quaternion));
  obj.quaternion.copy(player.obj.quaternion);
  scene.add(obj);
  missiles.push({ obj: obj, target: target, life: 6, speed: player.speed + 40 });
  soundMissile();
}

function updateMissiles(dt) {
  for (let i = missiles.length - 1; i >= 0; i--) {
    const m = missiles[i];
    m.life -= dt;
    m.speed = Math.min(150, m.speed + dt * 80);
    const t = m.target;
    const alive = t.ship ? t.ship.alive : !t.part.dead;
    const aim = t.ship ? t.ship.obj.position : t.part.model.getWorldPosition(tmp2);
    if (alive) {
      tmpM.lookAt(m.obj.position, aim, UP);
      m.obj.quaternion.rotateTowards(tmpQ.setFromRotationMatrix(tmpM), dt * 3);
    }
    m.obj.position.addScaledVector(forwardOf(m.obj, tmp), m.speed * dt);
    const hit = alive && m.obj.position.distanceTo(aim) < (t.ship ? t.ship.r + 2 : t.part.r);
    if (hit || m.life <= 0) {
      boom(m.obj.position.x, m.obj.position.y, m.obj.position.z, hit ? 14 : 6);
      if (hit) {
        if (t.ship) damageShip(t.ship, 4);
        else damagePart(t.part, 5);
      }
      scene.remove(m.obj);
      missiles.splice(i, 1);
    }
  }
}

// ===== 6. The computer's pilots =====
function damageShip(s, amount) {
  if (!s.alive || s.team === "friend") return;
  s.hp -= amount;
  boom(s.obj.position.x, s.obj.position.y, s.obj.position.z, 3, 0xffd890);
  if (s.hp > 0) return;
  s.alive = false;
  scene.remove(s.obj);
  boom(s.obj.position.x, s.obj.position.y, s.obj.position.z, 16);
  soundBoom(false);
  shipDown(s);
}

function aiShip(s, dt) {
  const pos = s.obj.position;
  if (s.kind === "drone") {
    s.obj.rotation.y += dt;
    return;
  }
  // Pick something to chase, every couple of seconds
  if (time > s.pickAt || !s.target || !targetAlive(s.target)) {
    s.pickAt = time + 2;
    s.target = pickTarget(s);
  }
  if (!s.target) {
    pos.addScaledVector(forwardOf(s.obj, tmp), s.speed * dt);
    return;
  }
  const tpos = targetPos(s.target);
  const far = pos.distanceTo(tpos);
  // Too close? Break away and loop round for another go.
  if (far < 35 && time > s.breakUntil) {
    s.breakUntil = time + 2.2;
    s.breakTo.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(220).add(pos);
  }
  let aim;
  if (time < s.breakUntil) aim = s.breakTo;
  else aim = tmp2.copy(tpos).addScaledVector(targetVel(s.target), far / 260);    // (aim a little ahead of where it's going)
  tmpM.lookAt(pos, aim, upOf(s.obj, tmp));
  s.obj.quaternion.rotateTowards(tmpQ.setFromRotationMatrix(tmpM), s.turn * dt);
  pos.addScaledVector(forwardOf(s.obj, tmp), s.speed * dt);
  // Fire when the target is in front
  if (time > s.fireAt && time > s.breakUntil && far < s.range) {
    const fwd = forwardOf(s.obj, tmp);
    if (fwd.angleTo(tmp2.copy(tpos).sub(pos)) < 0.14) {
      s.fireAt = time + s.gap * (0.7 + Math.random() * 0.6);
      // (The computer's pilots aren't perfect shots: each bolt wobbles off a little)
      const wobble = s.team === "enemy" ? 0.035 : 0.01;
      fwd.x += (Math.random() - 0.5) * wobble * 2;
      fwd.y += (Math.random() - 0.5) * wobble * 2;
      fwd.z += (Math.random() - 0.5) * wobble * 2;
      shoot(pos.clone().addScaledVector(fwd, 4), fwd, s.team === "friend" ? "friend" : "theirs", s.speed);
      if (s.team === "enemy" && far < 400) soundEnemyLaser();
    }
  }
}

// Who to chase: enemies go for you, your wingmen, or the freighters. Wingmen go for enemies.
function pickTarget(s) {
  const pos = s.obj.position;
  let best = null;
  let bestFar = 1e9;
  const consider = function (thing, far) {
    if (far < bestFar) {
      best = thing;
      bestFar = far;
    }
  };
  if (s.team === "enemy") {
    if (player.alive) consider({ player: true }, pos.distanceTo(player.obj.position) * 0.8);
    for (const o of ships) if (o.team === "friend") consider({ ship: o }, pos.distanceTo(o.obj.position));
    for (const f of freighters) if (f.alive && !f.arrived) consider({ freighter: f }, pos.distanceTo(f.obj.position) * 1.1);
  } else {
    for (const o of ships) if (o.team === "enemy" && o.alive && o.kind !== "drone") consider({ ship: o }, pos.distanceTo(o.obj.position));
  }
  return best;
}
function targetAlive(t) { return t.player ? player.alive : t.ship ? t.ship.alive : t.freighter.alive && !t.freighter.arrived; }
function targetPos(t) { return t.player ? player.obj.position : t.ship ? t.ship.obj.position : t.freighter.obj.position; }
function targetVel(t) {
  if (t.player) return player.vel;
  if (t.ship) return forwardOf(t.ship.obj, new THREE.Vector3()).multiplyScalar(t.ship.speed);
  return forwardOf(t.freighter.obj, new THREE.Vector3()).multiplyScalar(14);
}

// ===== 7. Laser bolts =====
const boltHelper = new THREE.Object3D();
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.life -= dt;
    b.pos.addScaledVector(b.vel, dt);
    let gone = b.life <= 0;
    if (!gone && (b.team === "mine" || b.team === "friend")) {
      // Hitting an Armada fighter?
      for (const s of ships) {
        if (s.team === "enemy" && s.alive && b.pos.distanceTo(s.obj.position) < s.r + 1.5) {
          damageShip(s, 1);
          gone = true;
          break;
        }
      }
      // Hitting the Dreadnought?
      if (!gone && dread && b.team === "mine") gone = boltHitsDreadnought(b);
    } else if (!gone) {
      // An Armada bolt: hitting you, a wingman (who shrugs it off), or a freighter?
      if (player.alive && b.pos.distanceTo(player.obj.position) < 3.6) {
        hurtPlayer(5);
        gone = true;
      }
      for (const f of freighters) {
        if (!gone && f.alive && !f.arrived && b.pos.distanceTo(f.obj.position) < 22) {
          f.hp -= 1;
          boom(b.pos.x, b.pos.y, b.pos.z, 3, 0xffd890);
          gone = true;
          if (f.hp <= 0) freighterLost(f);
        }
      }
      for (const s of ships) {
        if (!gone && s.team === "friend" && b.pos.distanceTo(s.obj.position) < 3.6) gone = true;
      }
    }
    // Rocks stop bolts too
    if (!gone) {
      for (const r of rocks) {
        if (Math.abs(b.pos.x - r.obj.position.x) < r.r && b.pos.distanceTo(r.obj.position) < r.r) {
          gone = true;
          break;
        }
      }
    }
    if (gone) bolts.splice(i, 1);
  }
  // Draw them
  const counts = { mine: 0, theirs: 0 };
  for (const b of bolts) {
    const which = b.team === "theirs" ? "theirs" : "mine";
    if (counts[which] >= 200) continue;
    boltHelper.position.copy(b.pos);
    boltHelper.lookAt(tmp.copy(b.pos).add(b.vel));
    boltHelper.updateMatrix();
    boltMeshes[which].setMatrixAt(counts[which]++, boltHelper.matrix);
  }
  for (const k in boltMeshes) {
    boltMeshes[k].count = counts[k];
    boltMeshes[k].instanceMatrix.needsUpdate = true;
  }
}

// ===== 8. Bumping into things =====
let shake = 0;
// Crashing hurts, but only once a second (so scraping along a ship doesn't wreck you at once)
let crashAt = -9;
function crashHurt(amount, why, words) {
  if (time - crashAt < 1) return;
  crashAt = time;
  hurtPlayer(amount, why);
  if (player.alive) say(words, 2);
}
function crashes(dt) {
  const pos = player.obj.position;
  for (const r of rocks) {
    const far = pos.distanceTo(r.obj.position);
    if (far < r.r + 3) {
      tmp.copy(pos).sub(r.obj.position).normalize();
      pos.copy(r.obj.position).addScaledVector(tmp, r.r + 3.2);
      player.speed *= 0.3;
      crashHurt(20, "You crashed into an asteroid.", "CRUNCH! Watch out for the rocks!");
    }
  }
  // Big ships are boxes you can't fly through
  const solid = [];
  if (carrier) solid.push({ obj: carrier, half: [32, 14, 112] });
  if (dread) solid.push({ obj: dread.group, half: [48, 30, 300] });
  for (const f of freighters) if (f.alive) solid.push({ obj: f.obj, half: [10, 7, 28] });
  for (const s of solid) {
    s.obj.updateMatrixWorld();          // (make sure it knows where the ship really is, even on the first moment)
    const local = s.obj.worldToLocal(tmp.copy(pos));
    if (Math.abs(local.x) < s.half[0] && Math.abs(local.y) < s.half[1] && Math.abs(local.z) < s.half[2]) {
      // Pushed back out of the side you are closest to
      const gaps = [s.half[0] - Math.abs(local.x), s.half[1] - Math.abs(local.y), s.half[2] - Math.abs(local.z)];
      const axis = gaps.indexOf(Math.min(gaps[0], gaps[1], gaps[2]));
      const key = ["x", "y", "z"][axis];
      local[key] = Math.sign(local[key] || 1) * (s.half[axis] + 1);
      pos.copy(s.obj.localToWorld(local));
      player.speed *= 0.3;
      crashHurt(15, "You crashed into a big ship.", "BUMP! Careful, pilot!");
    }
  }
}

// ===== 9. Each mission's own rules =====
function shipDown(s) {
  if (mission === 0 && s.kind === "drone") {
    task.drones++;
    setGoal("Shoot the target drones: " + task.drones + " of 6");
    if (task.drones >= 6) endMission(true);
  } else if (mission === 1) {
    task.killed++;
    setGoal("Shoot down the Raiders: " + task.killed + " of 10");
    if (task.killed === 3) radio("Tibs", "Three down! You're a natural!");
    if (task.killed === 7) radio("Captain Rhee", "Nearly there. Keep it up!");
    if (task.killed >= 10) endMission(true);
    else if (ships.filter(function (o) { return o.team === "enemy" && o.alive; }).length < 3 && task.sent < 10) {
      for (let i = 0; i < 2 && task.sent < 10; i++) sendRaider("raider", MISSIONS[1].place, 600);
    }
  } else if (mission === 2) {
    task.killed = (task.killed || 0) + 1;
  } else if (mission === 3) {
    task.killed = (task.killed || 0) + 1;
  }
}

function freighterLost(f) {
  f.alive = false;
  boom(f.obj.position.x, f.obj.position.y, f.obj.position.z, 50);
  soundBoom(true);
  f.obj.visible = false;
  const left = freighters.filter(function (o) { return o.alive; }).length;
  radio("Captain Rhee", left ? "We lost a freighter! Protect the others!" : "No... the convoy is gone.");
  if (!left) setTimeout(function () { endMission(false, "All three freighters were destroyed."); }, 1500);
}

function boltHitsDreadnought(b) {
  for (const part of dread.domes.concat(dread.engines, dread.turrets)) {
    if (part.dead) continue;
    if (b.pos.distanceTo(part.model.getWorldPosition(tmp)) < part.r) {
      damagePart(part, 1);
      return true;
    }
  }
  dread.group.updateMatrixWorld();
  const local = dread.group.worldToLocal(tmp.copy(b.pos));
  return Math.abs(local.x) < 48 && Math.abs(local.y) < 30 && Math.abs(local.z) < 300;
}

function damagePart(part, amount) {
  const engine = dread.engines.includes(part);
  if (engine && !task.shieldsDown) {
    if (wall - (task.deflectAt || -9) > 3) {
      task.deflectAt = wall;
      say("The engine's shield bounces your shots off! Knock out the shield domes first.", 3);
    }
    return;
  }
  part.hp -= amount;
  const at = part.model.getWorldPosition(new THREE.Vector3());
  boom(at.x, at.y, at.z, 4, 0xffd890);
  if (part.hp > 0) return;
  part.dead = true;
  part.model.visible = false;
  boom(at.x, at.y, at.z, engine ? 70 : dread.domes.includes(part) ? 40 : 20);
  soundBoom(true);
  const domesLeft = dread.domes.filter(function (d) { return !d.dead; }).length;
  const enginesLeft = dread.engines.filter(function (d) { return !d.dead; }).length;
  if (dread.domes.includes(part)) {
    if (domesLeft) {
      setGoal("Destroy the 4 shield generators (the glowing domes): " + (4 - domesLeft) + " of 4");
      radio("Tibs", domesLeft === 3 ? "One dome down! Three to go!" : domesLeft === 2 ? "Halfway there!" : "Just one shield dome left!");
    } else {
      task.shieldsDown = true;
      setGoal("The shields are down! Destroy the 3 engines at the back: 0 of 3");
      radio("Captain Rhee", "Its shields are DOWN! Now hit the engines at the back!");
    }
  } else if (engine) {
    setGoal("Destroy the 3 engines at the back: " + (3 - enginesLeft) + " of 3");
    if (!enginesLeft) {
      // The end of the Dreadnought: explosions all along it
      for (let i = 0; i < 10; i++) {
        setTimeout(function () {
          if (!dread) return;
          const z = -280 + Math.random() * 560;
          const spot = dread.group.localToWorld(new THREE.Vector3((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 40, z));
          boom(spot.x, spot.y, spot.z, 60 + Math.random() * 40);
          soundBoom(true);
        }, i * 280);
      }
      radio("Captain Rhee", "It's breaking up! We did it! Halcyon is safe!");
      setTimeout(function () { endMission(true); }, 3200);
    }
  }
}

function missionRules(dt) {
  if (mission === 0) {
    // Fly through the rings in order
    const next = rings.find(function (r) { return !r.passed; });
    rings.forEach(function (r) { r.obj.children[0].material.color.setHex(r.passed ? 0x3a6a4a : r === next ? 0xffe14a : 0x6af0ff); });
    if (next) {
      next.obj.updateMatrixWorld();
      const local = next.obj.worldToLocal(tmp.copy(player.obj.position));
      if (Math.abs(local.z) < 5 && Math.hypot(local.x, local.y) < 13) {
        next.passed = true;
        soundRing();
        const done = rings.filter(function (r) { return r.passed; }).length;
        setGoal("Fly through the rings: " + done + " of 8");
        if (done === 8) {
          radio("Captain Rhee", "Great flying! Now shoot those yellow target drones. Space fires your lasers.");
          setGoal("Shoot the target drones: 0 of 6");
          const p = MISSIONS[0].place;
          for (let i = 0; i < 6; i++) addShip("enemy", "drone", p.x + (i - 2.5) * 45, p.y + Math.sin(i) * 25, p.z - 1400 - (i % 2) * 60);
        }
      }
    }
  } else if (mission === 2) {
    // Freighters fly to the gate. Waves of Armada fighters come after them.
    const p = MISSIONS[2].place;
    for (const f of freighters) {
      if (!f.alive || f.arrived) continue;
      f.obj.position.addScaledVector(forwardOf(f.obj, tmp), 14 * dt);
      if (f.obj.position.z < p.z - 2380) {
        f.arrived = true;
        f.obj.visible = false;
        boom(f.obj.position.x, f.obj.position.y, f.obj.position.z, 40, 0x6af0ff);
        radio("Tibs", "A freighter made it through the gate!");
      }
    }
    if (time > task.waveAt) {
      task.waves++;
      task.waveAt = time + 30;
      const lead = freighters.find(function (f) { return f.alive && !f.arrived; });
      if (lead) {
        const count = 2 + Math.min(2, task.waves);
        for (let i = 0; i < count; i++) sendRaider(task.waves > 2 && i === 0 ? "hunter" : "raider", lead.obj.position, 450);
        radio(task.waves % 2 ? "Captain Rhee" : "Tibs", task.waves === 1 ? "Here they come! Protect those freighters!" : "More Armada fighters incoming!");
      }
    }
    const going = freighters.filter(function (f) { return f.alive && !f.arrived; }).length;
    const made = freighters.filter(function (f) { return f.arrived; }).length;
    setGoal("Guard the freighters: " + made + " safe, " + going + " still flying, " + (3 - made - going) + " lost");
    if (!going && made) endMission(true);
  } else if (mission === 3) {
    // The Dreadnought's turrets shoot at you, and more Hunters keep coming
    for (const t of dread.turrets) {
      if (t.dead) continue;
      const at = t.model.getWorldPosition(tmp);
      const far = at.distanceTo(player.obj.position);
      tmpM.lookAt(at, player.obj.position, UP);
      t.gun.quaternion.setFromRotationMatrix(tmpM).premultiply(tmpQ.copy(dread.group.quaternion).invert());
      if (player.alive && far < 650 && time > t.shotAt) {
        t.shotAt = time + 2.2 + Math.random();
        const aim = tmp2.copy(player.obj.position).addScaledVector(player.vel, far / 190).sub(at);
        shoot(at.clone(), aim, "theirs");
      }
    }
    const hunters = ships.filter(function (s) { return s.team === "enemy" && s.alive; }).length;
    if (hunters < 3 && time > (task.nextHunter || 0)) {
      task.nextHunter = time + 10;
      sendRaider("hunter", MISSIONS[3].place, 700);
    }
    // The engine glow flickers
    dread.engines.forEach(function (e) { e.fire.scale.setScalar(60 + Math.sin(wall * 12 + e.model.position.x) * 8); });
  }
  if (gate) gate.userData.swirl.rotation.z += dt;
}

// ===== 10. The end of a mission =====
function endMission(won, why) {
  if (mode !== "play") return;
  mode = won ? (mission === MISSIONS.length - 1 ? "won" : "done") : "fail";
  if (document.exitPointerLock) document.exitPointerLock();
  el("hud-panel").hidden = true;
  if (won) {
    const stars = player.hull > 70 ? 3 : player.hull > 35 ? 2 : 1;
    saved.stars[mission] = Math.max(saved.stars[mission], stars);
    saved.unlocked = Math.max(saved.unlocked, Math.min(MISSIONS.length - 1, mission + 1));
    store();
    sound(playJingle);
    el("result-title").textContent = mission === MISSIONS.length - 1 ? "Victory!" : "Mission complete!";
    el("result-text").textContent = (mission === MISSIONS.length - 1 ? "The Iron Dreadnought is destroyed, and the Armada flees from the Halcyon system! Captain Rhee pins a golden star to your flight suit. You are a true hero of Nova Squadron." : "Well flown, pilot!") + "\n\n" + "★".repeat(stars) + "☆".repeat(3 - stars) + "  (keep more of your hull to earn more stars)";
    el("result-next").hidden = mission === MISSIONS.length - 1;
  } else {
    el("result-title").textContent = "Mission failed";
    el("result-text").textContent = why + "\n\nDon't give up! Try again.";
    el("result-next").hidden = true;
  }
  el("result-retry").textContent = won ? "Fly it again" : "Try again";
  el("result").hidden = false;
}

function showBriefing(n) {
  mission = n;
  mode = "brief";
  for (const id of ["intro", "result"]) el(id).hidden = true;
  el("brief-title").textContent = "Mission " + (n + 1) + ": " + MISSIONS[n].name;
  el("brief-text").textContent = MISSIONS[n].brief;
  el("brief").hidden = false;
}

// ===== 11. The display =====
const hud = el("hud");
const pen = hud.getContext("2d");
function project(v) {
  tmp.copy(v).project(camera);
  return { x: (tmp.x + 1) / 2 * hud.width, y: (1 - tmp.y) / 2 * hud.height, behind: tmp.z > 1 };
}

function drawHud() {
  if (hud.width !== hud.clientWidth || hud.height !== hud.clientHeight) {
    hud.width = hud.clientWidth;
    hud.height = hud.clientHeight;
  }
  pen.clearRect(0, 0, hud.width, hud.height);
  if (mode !== "play" || !player.alive) return;
  const W = hud.width, H = hud.height;
  // The aiming circle, out in front of your fighter
  const aim = project(tmp2.copy(player.obj.position).addScaledVector(forwardOf(player.obj, new THREE.Vector3()), 150));
  pen.strokeStyle = "rgba(120,240,255,0.9)";
  pen.lineWidth = 2;
  pen.beginPath();
  pen.arc(aim.x, aim.y, 12, 0, Math.PI * 2);
  pen.moveTo(aim.x - 20, aim.y);
  pen.lineTo(aim.x - 8, aim.y);
  pen.moveTo(aim.x + 8, aim.y);
  pen.lineTo(aim.x + 20, aim.y);
  pen.stroke();
  // Brackets round things: red for enemies, green for friends, yellow for things to do
  const lock = lockTarget();
  const bracket = function (pos, colour, size, label) {
    const p = project(pos);
    if (p.behind || p.x < 0 || p.y < 0 || p.x > W || p.y > H) {
      // Off the screen: a little arrow at the edge, pointing the way
      const local = player.obj.worldToLocal(tmp2.copy(pos));
      const a = Math.atan2(-local.y, local.x);
      const ex = W / 2 + Math.cos(a) * (Math.min(W, H) * 0.42), ey = H / 2 + Math.sin(a) * (Math.min(W, H) * 0.42);
      pen.fillStyle = colour;
      pen.beginPath();
      pen.moveTo(ex + Math.cos(a) * 10, ey + Math.sin(a) * 10);
      pen.lineTo(ex + Math.cos(a + 2.4) * 8, ey + Math.sin(a + 2.4) * 8);
      pen.lineTo(ex + Math.cos(a - 2.4) * 8, ey + Math.sin(a - 2.4) * 8);
      pen.fill();
      return;
    }
    const s = Math.max(8, size);
    pen.strokeStyle = colour;
    pen.lineWidth = 2;
    pen.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pen.moveTo(p.x + sx * s, p.y + sy * s * 0.4);
      pen.lineTo(p.x + sx * s, p.y + sy * s);
      pen.lineTo(p.x + sx * s * 0.4, p.y + sy * s);
    }
    pen.stroke();
    if (label) {
      pen.fillStyle = colour;
      pen.font = "9px 'Press Start 2P', monospace";
      pen.textAlign = "center";
      pen.fillText(label, p.x, p.y - s - 5);
    }
  };
  for (const s of ships) {
    if (!s.alive) continue;
    const far = s.obj.position.distanceTo(player.obj.position);
    if (s.team === "friend") bracket(s.obj.position, "rgba(110,255,140,0.8)", 12, s.name);
    else bracket(s.obj.position, "rgba(255,90,70,0.9)", 600 / Math.max(far, 30) + 6, far < 300 ? s.name : null);
  }
  const ring = rings.find(function (r) { return !r.passed; });
  if (ring) bracket(ring.obj.position, "rgba(255,225,74,0.95)", 18, "RING");
  for (const f of freighters) if (f.alive && !f.arrived) bracket(f.obj.position, "rgba(110,255,140,0.8)", 18, "FREIGHTER " + Math.max(0, Math.round(f.hp / 70 * 100)) + "%");
  if (gate && freighters.some(function (f) { return f.alive && !f.arrived; })) bracket(gate.position, "rgba(110,220,255,0.7)", 30, "JUMP GATE");
  if (dread) {
    for (const part of task.shieldsDown ? dread.engines : dread.domes) if (!part.dead) bracket(part.model.getWorldPosition(new THREE.Vector3()), "rgba(255,225,74,0.95)", 20, task.shieldsDown ? "ENGINE" : "SHIELD DOME");
  }
  if (lock) {
    const p = project(lock.pos);
    if (!p.behind) {
      pen.strokeStyle = "rgba(255,60,60,1)";
      pen.lineWidth = 2;
      pen.beginPath();
      pen.arc(p.x, p.y, 22 + Math.sin(wall * 10) * 2, 0, Math.PI * 2);
      pen.stroke();
    }
  }
  // The radar, bottom left: you are in the middle, facing up
  const rx = 70, ry = H - 70, rr = 55;
  pen.fillStyle = "rgba(0,20,40,0.7)";
  pen.strokeStyle = "rgba(120,240,255,0.6)";
  pen.beginPath();
  pen.arc(rx, ry, rr, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  const blip = function (pos, colour, size) {
    const local = player.obj.worldToLocal(tmp2.copy(pos));
    const far = Math.min(rr - 3, Math.hypot(local.x, local.z) / 18);
    const a = Math.atan2(local.z, local.x);
    pen.fillStyle = colour;
    pen.fillRect(rx + Math.cos(a) * far - size / 2, ry + Math.sin(a) * far - size / 2, size, size);
  };
  for (const s of ships) if (s.alive) blip(s.obj.position, s.team === "friend" ? "#6eff8c" : "#ff5a46", 4);
  for (const f of freighters) if (f.alive && !f.arrived) blip(f.obj.position, "#6eff8c", 7);
  if (ring) blip(ring.obj.position, "#ffe14a", 5);
  if (dread) blip(dread.group.position, "#ffe14a", 9);
  if (gate) blip(gate.position, "#6ad8ff", 7);
  pen.fillStyle = "#fff";
  pen.fillRect(rx - 2, ry - 2, 4, 4);
  // Bars: shields, hull, boost energy
  const bar = function (y, label, value, colour) {
    pen.fillStyle = "rgba(0,20,40,0.7)";
    pen.fillRect(10, y, 150, 12);
    pen.fillStyle = colour;
    pen.fillRect(11, y + 1, 148 * Math.max(0, value) / 100, 10);
    pen.fillStyle = "#fff";
    pen.font = "8px 'Press Start 2P', monospace";
    pen.textAlign = "left";
    pen.fillText(label, 166, y + 10);
  };
  bar(10, "SHIELDS", player.shields, "#5ac8ff");
  bar(28, "HULL", player.hull, player.hull > 35 ? "#6eff8c" : "#ff5a46");
  bar(46, "BOOST", player.energy, "#ffd23a");
  pen.fillStyle = "#fff";
  pen.font = "8px 'Press Start 2P', monospace";
  pen.textAlign = "right";
  pen.fillText("SPEED " + Math.round(player.speed), W - 12, 22);
  pen.fillText("MISSILES " + player.missiles + (lock ? "  LOCKED!" : ""), W - 12, 38);
  // A red glow round the edge when you are hit
  if (time - player.hitAt < 0.3) {
    pen.strokeStyle = player.shields > 0 ? "rgba(90,200,255,0.5)" : "rgba(255,40,40,0.6)";
    pen.lineWidth = 24;
    pen.strokeRect(0, 0, W, H);
  }
}

// ===== 12. One step of the game =====
let mouseDown = false;
function tick(dt) {
  time += dt;
  if (player.alive) {
    flyPlayer(dt);
    crashes(dt);
  }
  for (const s of ships) if (s.alive) aiShip(s, dt);
  updateBolts(dt);
  updateMissiles(dt);
  missionRules(dt);
  for (const r of rocks) r.obj.rotation.y += r.spin * dt;
}

const camFwd = new THREE.Vector3();
const camUp = new THREE.Vector3();
let spin = 0;
function draw(dt) {
  wall += dt;
  shake = Math.max(0, shake - dt);
  sky.position.copy(camera.position);
  stars.position.copy(camera.position);
  updateBooms(dt);
  if (mode === "play" || mode === "done" || mode === "fail" || mode === "won") {
    // The camera follows behind your fighter, and leans when you roll
    const obj = player.obj;
    forwardOf(obj, camFwd);
    upOf(obj, camUp);
    tmp.copy(obj.position).addScaledVector(camFwd, -17).addScaledVector(camUp, 5);
    camera.position.lerp(tmp, Math.min(1, dt * 6));
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake;
    camera.up.lerp(camUp, Math.min(1, dt * 5)).normalize();
    camera.lookAt(tmp2.copy(obj.position).addScaledVector(camFwd, 30));
    const fov = player.boosting ? 82 : 70;
    if (Math.abs(camera.fov - fov) > 0.1) {
      camera.fov += (fov - camera.fov) * Math.min(1, dt * 4);
      camera.updateProjectionMatrix();
    }
  } else {
    // On the title screen: circle slowly round your fighter, with the carrier behind
    spin += dt * 0.25;
    const obj = player.obj;
    obj.position.set(0, 0, 0);
    obj.rotation.set(0.1, spin * 0.3, Math.sin(spin) * 0.2);
    camera.up.set(0, 1, 0);
    camera.position.set(Math.sin(spin) * 22, 6, Math.cos(spin) * 22);
    camera.lookAt(0, 0, 0);
  }
  drawHud();
  if (!el("toast").hidden && wall > toastUntil) el("toast").hidden = true;
}

// ===== 13. Keys, mouse and buttons =====
window.addEventListener("keydown", function (e) {
  keys[e.code] = true;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (mode === "play" && (e.code === "KeyR" || e.code === "KeyM")) fireMissile();
  if (mode === "brief" && (e.code === "Enter" || e.code === "Space")) startMission(mission);
});
window.addEventListener("keyup", function (e) { keys[e.code] = false; });
window.addEventListener("blur", function () {
  for (const code in keys) keys[code] = false;
  mouseDown = false;
});
canvas.addEventListener("mousedown", function () {
  if (mode !== "play") return;
  if (!locked && canvas.requestPointerLock) canvas.requestPointerLock();
  else mouseDown = true;
});
window.addEventListener("mouseup", function () { mouseDown = false; });
document.addEventListener("pointerlockchange", function () { locked = document.pointerLockElement === canvas; });
document.addEventListener("mousemove", function (e) {
  if (!locked || mode !== "play") return;
  stick.x = clamp(stick.x - e.movementX * 0.012, -1, 1);
  stick.y = clamp(stick.y - e.movementY * 0.012, -1, 1);
});

// The title screen: pick a colour for your fighter, and a mission
function drawIntro() {
  let html = "";
  PAINTS.forEach(function (p, n) {
    html += '<button class="swatch' + (saved.paint === n ? " on" : "") + '" data-paint="' + n + '" title="' + p.name + '" style="background:#' + p.main.toString(16).padStart(6, "0") + ";border-color:#" + p.trim.toString(16).padStart(6, "0") + '"></button>';
  });
  el("paints").innerHTML = html;
  html = "";
  MISSIONS.forEach(function (m, n) {
    const open = n <= saved.unlocked;
    html += '<button data-mission="' + n + '"' + (open ? "" : " disabled") + ">" + (n + 1) + ". " + m.name + "<br><span class=\"stars\">" + (open ? "★".repeat(saved.stars[n]) + "☆".repeat(3 - saved.stars[n]) : "locked") + "</span></button>";
  });
  el("missions").innerHTML = html;
}
el("paints").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (!b) return;
  saved.paint = Number(b.dataset.paint);
  store();
  makePlayer();
  drawIntro();
});
el("missions").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (b && !b.disabled) showBriefing(Number(b.dataset.mission));
});
el("brief-go").addEventListener("click", function () { startMission(mission); });
el("result-retry").addEventListener("click", function () { el("result").hidden = true; showBriefing(mission); });
el("result-next").addEventListener("click", function () { el("result").hidden = true; showBriefing(mission + 1); });
el("result-menu").addEventListener("click", function () {
  el("result").hidden = true;
  clearMission();
  mode = "intro";
  drawIntro();
  el("intro").hidden = false;
});

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// ===== 14. Go! =====
makePlayer();
drawIntro();
let lastTime = 0;
let frameCount = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ms - lastTime) / 1000 || 0.016);
  lastTime = ms;
  frameCount++;
  fit();
  if (mode === "play") tick(dt);
  else if (mode !== "intro" && mode !== "brief") {
    // (after a mission ends, things keep drifting and exploding for a moment)
    for (const s of ships) if (s.alive) aiShip(s, dt);
    updateBolts(dt);
  }
  draw(dt);
  renderer.render(scene, camera);
}

if (testing) {
  window.NS = {
    player: player, keys: keys, stick: stick,
    ships: function () { return ships; }, bolts: function () { return bolts; }, rings: function () { return rings; }, freighters: function () { return freighters; }, rocks: function () { return rocks; },
    dread: function () { return dread; }, task: function () { return task; }, mode: function () { return mode; }, mission: function () { return mission; }, frames: function () { return frameCount; },
    startMission: startMission, showBriefing: showBriefing, fireMissile: fireMissile, lockTarget: lockTarget, damagePart: damagePart, damageShip: damageShip, hurtPlayer: hurtPlayer, endMission: endMission, saved: function () { return saved; },
    step: function (n) { for (let i = 0; i < n; i++) if (mode === "play") tick(0.05); },
  };
}
requestAnimationFrame(frame);
