// Nova Squadron: Ground Force. The game.
// Moving and aiming, your blaster, plasma blade and pulse bombs, the Armada's robots and
// turrets, the four missions, and the screen display.

// ===== 1. What the game remembers =====
const SAVE = "groundforce-save";
let saved = { unlocked: 0, armour: 0, blade: 0, stars: [0, 0, 0, 0] };
try {
  const old = JSON.parse(localStorage.getItem(SAVE));
  if (old) saved = Object.assign(saved, old);
} catch (problem) { /* no saving: fine */ }
function store() {
  try { localStorage.setItem(SAVE, JSON.stringify(saved)); } catch (problem) { /* never mind */ }
}

let mode = "intro";            // intro, brief, play, done, fail or won
let mission = 0;
let time = 0;
let wall = 0;
const keys = {};
let locked = false;
let mouseDown = false;
const tmp = new THREE.Vector3();
const tmp2 = new THREE.Vector3();

// ===== 2. Sounds and messages =====
function sound(make) { try { make(); } catch (problem) { /* no sound is fine */ } }
function soundShot() { sound(function () { playTone(0, 0.09, 1400, 400, 0.05); }); }
function soundEnemyShot() { sound(function () { playTone(0, 0.1, 600, 250, 0.035); }); }
function soundBoom(big) { sound(function () { playNoise(0, big ? 1 : 0.5, big ? 350 : 600, 60, big ? 0.35 : 0.22); }); }
function soundHurt() { sound(function () { playTone(0, 0.18, 320, 140, 0.15); }); }
function soundBlade() { sound(function () { playTone(0, 0.25, 220, 520, 0.08); playNoise(0, 0.2, 2500, 900, 0.05); }); }
function soundDeflect() { sound(function () { playTone(0, 0.1, 1800, 2400, 0.08); }); }

const el = function (id) { return document.getElementById(id); };
let toastUntil = 0;
function say(text, seconds) {
  el("toast").textContent = text;
  el("toast").hidden = false;
  toastUntil = wall + (seconds || 4);
}
function radio(who, text) {
  say(who + ": \"" + text + "\"", 5);
}
function setGoal(text) {
  el("goal").textContent = "Mission " + (mission + 1) + ": " + MISSIONS[mission].name + " · " + text;
}

// ===== 3. The buildings that are always there =====
(function () {
  const iron = paint(0x6a6a74);
  const dark = paint(0x3a3a44);
  const red = paint(0xd8442e, 0x3a0a0a);
  // The Armada outpost: a square of walls with gaps, two watchtowers, and crates
  for (const [x, z, w, d] of [[-10, 138, 12, 1], [10, 138, 12, 1], [-10, 162, 12, 1], [10, 162, 12, 1], [-16, 144, 1, 10], [-16, 158, 1, 6], [16, 144, 1, 10], [16, 158, 1, 6]]) wallAt(iron, x, z, w, d, 2.4);
  for (const [x, z] of [[-16, 138], [16, 162]]) {
    wallAt(dark, x, z, 2.4, 2.4, 6);
    box(scene, red, 3, 0.6, 3, x, heightAt(x, z) + 6.3, z);
  }
  const crate = paint(0x8a7a5a);
  for (const [x, z] of [[-5, 150], [-3.8, 151.2], [6, 145], [7, 155], [-9, 156]]) wallAt(crate, x, z, 1.6, 1.6, 1.6);
  // The factory: a high wall round the yard, a gate at the front, and the factory building at the back
  const wallH = 5;
  wallAt(iron, -23, -95, 34, 1.5, wallH);
  wallAt(iron, 23, -95, 34, 1.5, wallH);
  wallAt(iron, 0, -172, 80, 1.5, wallH);
  wallAt(iron, -40, -133, 1.5, 76, wallH);
  wallAt(iron, 40, -133, 1.5, 76, wallH);
  for (const x of [-7, 7]) {
    wallAt(dark, x, -95, 2.5, 2.5, 7.5);
    glow(scene, 0xff5a3a, 3, x, heightAt(x, -95) + 7.8, -95);
  }
  wallAt(dark, 0, -160, 36, 12, 14);
  box(scene, red, 36.2, 1.2, 12.2, 0, heightAt(0, -160) + 10, -160);
  box(scene, bright(0xffb06a), 6, 5, 0.2, 0, heightAt(0, -154) + 2.5, -153.9);    // the glowing factory door
  for (const [x, z] of [[-30, -110], [-28, -112], [33, -128], [-10, -132], [12, -108], [33, -158]]) wallAt(crate, x, z, 2, 2, 2);
  // A big Armada banner over the factory
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const pen = c.getContext("2d");
  pen.fillStyle = "#2a2a30";
  pen.fillRect(0, 0, 256, 128);
  pen.fillStyle = "#d8442e";
  pen.beginPath();
  pen.moveTo(128, 14);
  pen.lineTo(178, 64);
  pen.lineTo(128, 114);
  pen.lineTo(78, 64);
  pen.fill();
  pen.fillStyle = "#2a2a30";
  pen.fillRect(118, 40, 20, 48);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c) }));
  banner.position.set(0, heightAt(0, -153) + 11, -153.8);
  scene.add(banner);
  // Your fighter, landed in the meadow
  const ship = makeFighter(0x3a7ad8, 0xf4f4f4);
  ship.position.set(8, heightAt(8, 255) + 1.6, 255);
  ship.rotation.y = 0.4;
  scene.add(ship);
  solidPosts.push({ x: 8, z: 255, r: 3.5, top: heightAt(8, 255) + 3 });
})();

// ===== 4. You =====
const hero = { x: 0, z: 0, y: 0, vy: 0, yaw: 0, pitch: -0.1, ground: true, health: 100, hurtAt: -9, heat: 0, hot: false, shotAt: 0, bladeT: 0, bladeHits: [], bombs: 3, alive: true, moving: false, running: false };
let heroModel = null;
let pip = null;
function makeHeroModel() {
  if (heroModel) scene.remove(heroModel.group);
  heroModel = makeHero(ARMOUR[saved.armour], BLADE_COLOURS[saved.blade]);
  scene.add(heroModel.group);
  if (!pip) {
    pip = makePip();
    pip.scale.setScalar(0.7);
    scene.add(pip);
  }
}

// Can something stand here? Not inside walls, rocks or trees, and not up a cliff.
function blocked(x, z, pad, fromY, bolt) {
  for (const b of solidBoxes) {
    if (bolt && b.core) continue;          // (bolts check power cores separately)
    if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad && (fromY === undefined || fromY < b.top)) return true;
  }
  for (const p of solidPosts) {
    if (Math.hypot(x - p.x, z - p.z) < p.r + pad && (fromY === undefined || fromY < p.top)) return true;
  }
  if (bolt) return crawlerBody(x, z, fromY);      // (bolts are stopped by the Crawler's body, not the space round its treads)
  for (const s of crawlerBox()) {
    if (s.inside(x, z, pad)) return true;
  }
  return false;
}
// Is this spot inside the Crawler's body (or its treads)?
function crawlerBody(x, z, y) {
  if (!crawler) return false;
  const g = crawler.parts.group;
  const dx = x - g.position.x, dz = z - g.position.z;
  const c = Math.cos(-g.rotation.y), s = Math.sin(-g.rotation.y);
  const lx = Math.abs(dx * c - dz * s), lz = Math.abs(dx * s + dz * c);
  const up = y - g.position.y;
  return (lx < 4.3 && lz < 7.8 && up < 10) || (lx > 4.5 && lx < 7.9 && lz < 9 && up < 3.6);
}
function canWalk(fromX, fromZ, x, z, pad) {
  if (heightAt(x, z) - heightAt(fromX, fromZ) > 0.9) return false;     // too steep: a cliff
  return !blocked(x, z, pad);
}

function moveHero(dt) {
  const look = ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * 2.2 * dt;
  hero.yaw += look;
  hero.pitch = clamp(hero.pitch + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 1.4 * dt, -0.9, 0.7);
  const ahead = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  const side = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  hero.moving = !!(ahead || side);
  hero.running = hero.moving && (keys.ShiftLeft || keys.ShiftRight);
  if (hero.moving) {
    const speed = hero.running ? HERO.run : HERO.walk;
    const long = Math.hypot(ahead, side);
    const x = hero.x + (-Math.sin(hero.yaw) * ahead + Math.cos(hero.yaw) * side) / long * speed * dt;
    const z = hero.z + (-Math.cos(hero.yaw) * ahead - Math.sin(hero.yaw) * side) / long * speed * dt;
    if (canWalk(hero.x, hero.z, x, hero.z, 0.45)) hero.x = x;
    if (canWalk(hero.x, hero.z, hero.x, z, 0.45)) hero.z = z;
  }
  // Jumping and falling
  const floor = heightAt(hero.x, hero.z);
  if (keys.Space && hero.ground) {
    hero.vy = HERO.jump;
    hero.ground = false;
  }
  hero.vy -= 20 * dt;
  hero.y += hero.vy * dt;
  if (hero.y <= floor) {
    hero.y = floor;
    hero.vy = 0;
    hero.ground = true;
  }
  // Health comes back slowly. The blaster cools down.
  if (time - hero.hurtAt > 3) hero.health = Math.min(HERO.health, hero.health + HERO.healBack * dt);
  hero.heat = Math.max(0, hero.heat - HERO.coolDown * dt);
  if (hero.hot && hero.heat < 30) hero.hot = false;
  // Shooting: hold the mouse button (or J)
  if ((mouseDown || keys.KeyJ) && time > hero.shotAt && !hero.hot) {
    hero.shotAt = time + HERO.shotGap;
    hero.heat += HERO.heatPerShot;
    if (hero.heat >= 100) {
      hero.hot = true;
      say("Your blaster is too hot! Wait for it to cool down (or use your plasma blade: Q).", 3);
    }
    heroModel.muzzle.getWorldPosition(tmp);
    const aim = aimPoint();
    bolts.push({ pos: tmp.clone(), vel: aim.sub(tmp).normalize().multiplyScalar(HERO.shotSpeed), team: "mine", life: 1.4 });
    soundShot();
  }
  // The plasma blade swing
  if (hero.bladeT > 0) {
    hero.bladeT -= dt;
    for (const r of robots) {
      if (!r.alive || hero.bladeHits.includes(r)) continue;
      const dx = r.x - hero.x, dz = r.z - hero.z;
      const far = Math.hypot(dx, dz);
      const turn = Math.atan2(Math.sin(Math.atan2(-dx, -dz) - hero.yaw), Math.cos(Math.atan2(-dx, -dz) - hero.yaw));
      if (far < HERO.bladeReach + r.size * 0.3 && Math.abs(turn) < 1.2) {
        hero.bladeHits.push(r);
        hurtRobot(r, HERO.bladeHit, "blade");
      }
    }
    for (const thing of shootables()) {
      if (!hero.bladeHits.includes(thing) && thing.pos().distanceTo(tmp.set(hero.x, hero.y + 1.2, hero.z)) < HERO.bladeReach + thing.r) {
        hero.bladeHits.push(thing);
        thing.hit(HERO.bladeHit);
      }
    }
  }
}

// Where the middle of the screen is pointing: the first wall, rock or robot along that line
function aimPoint() {
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const start = camera.position.clone();
  for (let d = 4; d < 120; d += 1) {
    const p = start.clone().addScaledVector(dir, d);
    if (p.y < heightAt(p.x, p.z) || blocked(p.x, p.z, 0, p.y, true)) return p;
    for (const thing of shootables()) if (thing.pos().distanceTo(p) < thing.r) return p;
    for (const r of robots) {
      if (r.alive && Math.hypot(p.x - r.x, p.z - r.z) < r.size * 0.8 && p.y > r.y && p.y < r.y + r.height + 0.3) return p;      // (a little forgiving)
    }
  }
  return start.addScaledVector(dir, 120);
}

function swingBlade() {
  if (mode !== "play" || hero.bladeT > 0 || !hero.alive) return;
  hero.bladeT = HERO.bladeTime;
  hero.bladeHits = [];
  soundBlade();
}

function hurtHero(amount, text) {
  if (!hero.alive || mode !== "play") return;
  hero.health -= amount;
  hero.hurtAt = time;
  soundHurt();
  if (text) say(text, 2);
  if (hero.health <= 0) {
    hero.health = 0;
    hero.alive = false;
    boom(hero.x, hero.y + 1, hero.z, 4);
    setTimeout(function () { endMission(false, "You were knocked out! Pip flew you back to the ship."); }, 1400);
  }
}

// ===== 5. Pulse bombs =====
let bombs = [];
function throwBomb() {
  if (mode !== "play" || !hero.alive) return;
  if (!hero.bombs) return say("No pulse bombs left!", 2);
  hero.bombs--;
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const obj = ball(scene, paint(0x3a3a48, 0x113355), 0.22, hero.x, hero.y + 1.6, hero.z);
  const light = glow(obj, 0x6af0ff, 1.2, 0, 0, 0);
  bombs.push({ obj: obj, light: light, vel: dir.multiplyScalar(17).add(tmp.set(0, 5, 0)), fuse: -1 });
}
function updateBombs(dt) {
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i];
    if (b.fuse < 0) {
      b.vel.y -= 20 * dt;
      b.obj.position.addScaledVector(b.vel, dt);
      const p = b.obj.position;
      if (p.y < heightAt(p.x, p.z) + 0.2 || blocked(p.x, p.z, 0.1, p.y)) {
        p.y = Math.max(p.y, heightAt(p.x, p.z) + 0.2);
        b.fuse = 0.9;
      }
    } else {
      b.fuse -= dt;
      b.light.scale.setScalar(1 + Math.sin(wall * 30) * 0.6);
      if (b.fuse <= 0) {
        const p = b.obj.position;
        boom(p.x, p.y, p.z, 14, 0x6af0ff);
        soundBoom(true);
        for (const r of robots) if (r.alive && Math.hypot(r.x - p.x, r.z - p.z) < 7) hurtRobot(r, 6, "bomb");
        for (const thing of shootables()) if (thing.pos().distanceTo(p) < 7 + thing.r) thing.hit(6);
        if (Math.hypot(hero.x - p.x, hero.z - p.z) < 4) hurtHero(10, "Ouch! Too close to your own bomb!");
        scene.remove(b.obj);
        bombs.splice(i, 1);
      }
    }
  }
}

// ===== 6. The Armada's robots and turrets =====
let robots = [];               // { kind, x, z, y, yaw, hp, model, home, ... }
let pickups = [];              // health pick-ups dropped by robots
function addRobot(kind, x, z, home) {
  const rule = ROBOTS[kind];
  const model = kind === "turret" ? makeTurret() : makeRobot(kind);
  scene.add(model.group);
  const r = { kind: kind, rule: rule, x: x, z: z, y: heightAt(x, z), yaw: Math.PI, hp: rule.hp, max: rule.hp, model: model, height: model.height, size: kind === "heavy" ? 1.4 : kind === "turret" ? 1.6 : 1, alive: true, alert: false, shotAt: time + 1 + Math.random() * 2, strafe: Math.random() < 0.5 ? 1 : -1, strafeAt: 0, home: home || { x: x, z: z }, wanderTo: null, step: Math.random() * 6 };
  if (kind === "turret") r.y = heightAt(x, z);
  robots.push(r);
  return r;
}

function hurtRobot(r, amount, how) {
  if (!r.alive) return;
  r.hp -= amount;
  r.alert = true;
  r.hitAt = time;
  boom(r.x, r.y + r.height * 0.6, r.z, 1.5, 0xffd890);
  if (r.hp > 0) return;
  r.alive = false;
  scene.remove(r.model.group);
  boom(r.x, r.y + r.height * 0.5, r.z, r.kind === "heavy" ? 7 : 5);
  soundBoom(false);
  // Sometimes they drop a health pick-up
  if (Math.random() < 0.35 && r.kind !== "turret") {
    const orb = ball(scene, bright(0x6aff8a), 0.3, r.x, r.y + 0.6, r.z);
    glow(orb, 0x6aff8a, 1.5, 0, 0, 0);
    pickups.push({ obj: orb, x: r.x, z: r.z });
  }
  robotDown(r);
}

// Can a robot see you? (Rocks and walls get in the way.)
function canSee(r) {
  const fromY = r.y + r.height * 0.8;
  const toY = hero.y + 1.4;
  const far = Math.hypot(hero.x - r.x, hero.z - r.z);
  for (let d = 1.5; d < far - 1; d += 1.5) {
    const t = d / far;
    const x = r.x + (hero.x - r.x) * t, z = r.z + (hero.z - r.z) * t, y = fromY + (toY - fromY) * t;
    if (y < heightAt(x, z) + 0.3 || blocked(x, z, 0, y)) return false;
  }
  return true;
}

function updateRobot(r, dt) {
  const dx = hero.x - r.x, dz = hero.z - r.z;
  const far = Math.hypot(dx, dz);
  if (!r.alert && hero.alive && far < r.rule.range && (far < 14 || canSee(r))) {
    r.alert = true;
    if (r.kind !== "turret" && Math.random() < 0.4) say("An Iron Trooper spots you: \"INTRUDER! ENGAGING!\"", 2);
  }
  if (r.alert && far > r.rule.range * 2.2) r.alert = false;
  const want = Math.atan2(-dx, -dz);
  if (r.kind === "turret") {
    if (r.alert) {
      r.yaw += clamp(Math.atan2(Math.sin(want - r.yaw), Math.cos(want - r.yaw)), -2 * dt, 2 * dt);
      r.model.head.rotation.y = r.yaw;
    }
  } else if (r.alert && hero.alive) {
    // Face you, keep at a good distance, and side-step so you can't line up a shot so easily
    r.yaw += clamp(Math.atan2(Math.sin(want - r.yaw), Math.cos(want - r.yaw)), -3 * dt, 3 * dt);
    if (time > r.strafeAt) {
      r.strafeAt = time + 1.5 + Math.random() * 2;
      r.strafe = -r.strafe;
    }
    let ahead = far > 20 ? 1 : far < 10 ? -0.8 : 0;
    const speed = r.rule.speed;
    const mx = (-Math.sin(r.yaw) * ahead + Math.cos(r.yaw) * r.strafe * 0.7) * speed * dt;
    const mz = (-Math.cos(r.yaw) * ahead - Math.sin(r.yaw) * r.strafe * 0.7) * speed * dt;
    moveRobot(r, mx, mz);
  } else {
    // Wander about near home
    if (!r.wanderTo || Math.hypot(r.wanderTo.x - r.x, r.wanderTo.z - r.z) < 1 || time > (r.wanderUntil || 0)) {
      r.wanderTo = { x: r.home.x + (Math.random() - 0.5) * 14, z: r.home.z + (Math.random() - 0.5) * 14 };
      r.wanderUntil = time + 6;
    }
    const wx = r.wanderTo.x - r.x, wz = r.wanderTo.z - r.z;
    const wf = Math.hypot(wx, wz);
    const turn = Math.atan2(-wx, -wz);
    r.yaw += clamp(Math.atan2(Math.sin(turn - r.yaw), Math.cos(turn - r.yaw)), -2 * dt, 2 * dt);
    if (wf > 0.5) moveRobot(r, wx / wf * 1.5 * dt, wz / wf * 1.5 * dt);
  }
  // Shoot when facing you and able to see you
  const facing = Math.abs(Math.atan2(Math.sin(want - r.yaw), Math.cos(want - r.yaw))) < 0.3;
  if (r.alert && hero.alive && facing && far < r.rule.range && time > r.shotAt) {
    r.shotAt = time + r.rule.gap * (0.8 + Math.random() * 0.5);
    if (canSee(r)) {
      const from = new THREE.Vector3(r.x - Math.sin(r.yaw) * 0.8, r.y + r.height * (r.kind === "turret" ? 0.82 : 0.62), r.z - Math.cos(r.yaw) * 0.8);
      const to = new THREE.Vector3(hero.x, hero.y + 1.2, hero.z);
      const dir = to.sub(from).normalize();
      dir.x += (Math.random() - 0.5) * r.rule.aim * 2;
      dir.y += (Math.random() - 0.5) * r.rule.aim * 2;
      dir.z += (Math.random() - 0.5) * r.rule.aim * 2;
      bolts.push({ pos: from, vel: dir.normalize().multiplyScalar(48), team: "theirs", life: 2, from: r });
      if (far < 40) soundEnemyShot();
    }
  }
}

function moveRobot(r, mx, mz) {
  r.moving = Math.hypot(mx, mz) > 0.001;
  if (canWalk(r.x, r.z, r.x + mx, r.z, 0.5)) r.x += mx;
  if (canWalk(r.x, r.z, r.x, r.z + mz, 0.5)) r.z += mz;
}

function poseRobot(r, t) {
  const m = r.model;
  r.y += (heightAt(r.x, r.z) - r.y) * 0.4;
  m.group.position.set(r.x, r.y, r.z);
  if (r.kind === "turret") return;
  m.group.rotation.y = r.yaw;
  const stride = r.moving ? Math.sin(t * 8 + r.step) * 0.5 : 0;
  m.legs[0].rotation.x = stride;
  m.legs[1].rotation.x = -stride;
  m.head.rotation.y = Math.sin(t * 0.8 + r.step) * (r.alert ? 0 : 0.4);
  if (time - (r.hitAt || -9) < 0.15) m.body.rotation.z = 0.15;
  else m.body.rotation.z = 0;
}

// ===== 7. Laser bolts =====
let bolts = [];
// One small step of a bolt: did it hit something? (Gives back true when the bolt is used up.)
function boltStep(b) {
  if (b.pos.y < heightAt(b.pos.x, b.pos.z)) return true;
  if (b.team === "mine") {
    for (const r of robots) {
      if (r.alive && Math.hypot(b.pos.x - r.x, b.pos.z - r.z) < r.size * 0.75 && b.pos.y > r.y && b.pos.y < r.y + r.height + 0.3) {
        hurtRobot(r, 1, "shot");
        return true;
      }
    }
    for (const thing of shootables()) {
      if (thing.pos().distanceTo(b.pos) < thing.r) {
        thing.hit(1);
        return true;
      }
    }
  } else if (hero.alive) {
    const heroAt = tmp2.set(hero.x, hero.y + 1.1, hero.z);
    const near = b.pos.distanceTo(heroAt);
    // Your plasma blade knocks bolts straight back where they came from!
    if (hero.bladeT > 0 && near < 2.4) {
      const back = b.from && b.from.alive ? new THREE.Vector3(b.from.x, b.from.y + b.from.height * 0.6, b.from.z).sub(b.pos).normalize() : b.vel.clone().negate().normalize();
      b.vel.copy(back.multiplyScalar(70));
      b.team = "mine";
      b.life = 1.5;
      soundDeflect();
      if (!task.deflected) say("You knocked the bolt straight back with your plasma blade!", 3);
      task.deflected = true;
      return false;
    }
    if (Math.hypot(b.pos.x - hero.x, b.pos.z - hero.z) < 0.6 && b.pos.y > hero.y && b.pos.y < hero.y + 2) {
      hurtHero(b.from && b.from.kind === "heavy" ? 7 : 5);
      return true;
    }
  }
  // Walls, rocks, power-core frames and the Crawler's body stop bolts
  if (blocked(b.pos.x, b.pos.z, 0, b.pos.y, true)) return true;
  return cores.some(function (c) { return Math.abs(b.pos.x - c.model.position.x) < 1.3 && Math.abs(b.pos.z - c.model.position.z) < 1.3 && b.pos.y < c.model.position.y + 5.2; });
}

const boltHelper = new THREE.Object3D();
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    b.life -= dt;
    // Bolts are fast, so they move in small steps (less than a metre each). Otherwise a bolt
    // could jump right over a robot between one moment and the next, and miss it.
    const steps = Math.max(1, Math.ceil(b.vel.length() * dt / 0.8));
    let gone = b.life <= 0;
    for (let s = 0; s < steps && !gone; s++) {
      b.pos.addScaledVector(b.vel, dt / steps);
      gone = boltStep(b);
    }
    if (gone) bolts.splice(i, 1);
  }
  const counts = { mine: 0, theirs: 0 };
  for (const b of bolts) {
    const which = b.team === "mine" ? "mine" : "theirs";
    if (counts[which] >= boltMeshes[which].instanceMatrix.count) continue;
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

// ===== 8. Missions =====
let task = {};
let things = [];               // models made for this mission (to remove after)
let cages = [], cores = [], crawler = null, shells = [];

// Things you can shoot that aren't robots: power cores and the Crawler's vents
function shootables() {
  const list = [];
  for (const c of cores) {
    if (c.dead) continue;
    list.push({ r: 1.4, pos: function () { return new THREE.Vector3(c.model.position.x, c.model.position.y + 2.6, c.model.position.z); }, hit: function (n) { hitCore(c, n); } });
  }
  if (crawler) {
    for (const v of crawler.parts.vents) {
      if (v.dead) continue;
      list.push({ r: 1.8, pos: function () { return v.model.getWorldPosition(new THREE.Vector3()); }, hit: function (n) { hitVent(v, n); } });
    }
  }
  return list;
}

// The Crawler is a big box you can't walk through
function crawlerBox() {
  if (!crawler) return [];
  const g = crawler.parts.group;
  return [{ inside: function (x, z, pad) {
    const dx = x - g.position.x, dz = z - g.position.z;
    const c = Math.cos(-g.rotation.y), s = Math.sin(-g.rotation.y);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.abs(lx) < 8 + pad && Math.abs(lz) < 9.5 + pad;
  } }];
}

function clearMission() {
  for (const r of robots) scene.remove(r.model.group);
  for (const p of pickups) scene.remove(p.obj);
  for (const b of bombs) scene.remove(b.obj);
  for (const s of shells) scene.remove(s.obj, s.ring);
  for (const t of things) scene.remove(t);
  robots = [];
  pickups = [];
  bombs = [];
  bolts = [];
  shells = [];
  things = [];
  cages = [];
  cores = [];
  crawler = null;
}

function startMission(n) {
  mission = n;
  clearMission();
  makeHeroModel();
  time = 0;
  task = {};
  const m = MISSIONS[n];
  hero.x = m.start.x;
  hero.z = m.start.z;
  hero.y = heightAt(hero.x, hero.z);
  hero.vy = 0;
  hero.yaw = Math.atan2(-(m.look.x - m.start.x), -(m.look.z - m.start.z));
  hero.pitch = -0.1;
  hero.health = HERO.health;
  hero.heat = 0;
  hero.hot = false;
  hero.bombs = HERO.bombs;
  hero.alive = true;
  heroModel.group.visible = true;
  if (n === 0) {
    for (const [kind, x, z] of [["trooper", -6, 146], ["trooper", 5, 148], ["trooper", -2, 156], ["trooper", 10, 158], ["heavy", 0, 151], ["trooper", -11, 160]]) addRobot(kind, x, z);
    task.left = 6;
    setGoal("Defeat the Iron Troopers: 0 of 6");
    radio("Captain Rhee", "You're down safely. Pip will show you the way. Go clear that outpost!");
  } else if (n === 1) {
    for (const [x, z] of [[-14, 70], [15, 25], [-11, -32]]) {
      const cage = makeCage();
      cage.position.set(x, heightAt(x, z), z);
      scene.add(cage);
      things.push(cage);
      const person = makeColonist();
      person.position.copy(cage.position);
      scene.add(person);
      things.push(person);
      cages.push({ model: cage, person: person, x: x, z: z, free: false, run: 0 });
    }
    for (const [kind, x, z] of [["trooper", -6, 85], ["trooper", 8, 78], ["trooper", 4, 40], ["heavy", -4, 30], ["trooper", 12, 12], ["trooper", -8, -10], ["heavy", 6, -28], ["trooper", -14, -45]]) addRobot(kind, x, z);
    // Turrets up on the canyon's cliff tops
    for (const [side, z] of [[-1, 55], [1, 0], [-1, -50]]) {
      const x = side * (canyonWidth(z) + 6);
      addRobot("turret", x, z);
    }
    task.freed = 0;
    setGoal("Free the colonists from their cages: 0 of 3");
    radio("Captain Rhee", "The colonists are in cages down the canyon. Free them all!");
  } else if (n === 2) {
    for (const [x, z] of [[-26, -120], [26, -120], [-24, -145], [24, -145]]) {
      const core = makeCore();
      core.position.set(x, heightAt(x, z), z);
      scene.add(core);
      things.push(core);
      cores.push({ model: core, hp: 10, dead: false });
      solidBoxes.push({ x0: x - 1.3, z0: z - 1.3, x1: x + 1.3, z1: z + 1.3, top: heightAt(x, z) + 5.2, core: true });
    }
    for (const [kind, x, z] of [["turret", -9, -100], ["turret", 9, -100], ["turret", 0, -138], ["trooper", -12, -115], ["trooper", 12, -118], ["heavy", 0, -128], ["trooper", -18, -140], ["trooper", 18, -138]]) addRobot(kind, x, z);
    task.cores = 0;
    task.nextWave = 20;
    setGoal("Destroy the factory's power cores: 0 of 4");
    radio("Captain Rhee", "That's the factory. Get through the gate and blast those glowing power cores!");
  } else {
    const parts = makeCrawler();
    scene.add(parts.group);
    things.push(parts.group);
    crawler = { parts: parts, angle: 0, shotAt: 4, dropAt: 12, x: 0, z: -265 };
    for (const [kind, x, z] of [["trooper", -10, -235], ["trooper", 12, -238], ["heavy", 0, -245]]) addRobot(kind, x, z);
    task.vents = 0;
    setGoal("Destroy the Crawler's 3 glowing vents: 0 of 3");
    radio("Captain Rhee", "That's the Iron Crawler! Hit the glowing vents on its sides and back. And keep moving!");
  }
  mode = "play";
  for (const id of ["brief", "intro", "result"]) el(id).hidden = true;
  el("hud").hidden = false;
}

function robotDown(r) {
  if (mission === 0) {
    task.left--;
    setGoal("Defeat the Iron Troopers: " + (6 - task.left) + " of 6");
    if (task.left === 3) radio("Pip", "Beep boop! Halfway there!");
    if (task.left <= 0) endMission(true);
  }
}

function hitCore(c, n) {
  if (c.dead) return;
  c.hp -= n;
  const p = c.model.position;
  boom(p.x, p.y + 2.6, p.z, 2, 0xaef0ff);
  if (c.hp > 0) return;
  c.dead = true;
  boom(p.x, p.y + 2.6, p.z, 14, 0x6af0ff);
  soundBoom(true);
  c.model.userData.core.visible = false;
  c.model.userData.shine.visible = false;
  task.cores++;
  setGoal("Destroy the factory's power cores: " + task.cores + " of 4");
  radio("Pip", task.cores === 4 ? "All the power is off! The factory has stopped!" : "Core destroyed! " + (4 - task.cores) + " to go!");
  if (task.cores >= 4) setTimeout(function () { endMission(true); }, 1500);
}

function hitVent(v, n) {
  if (v.dead) return;
  v.hp -= n;
  const p = v.model.getWorldPosition(new THREE.Vector3());
  boom(p.x, p.y, p.z, 2.5, 0xffd890);
  if (v.hp > 0) return;
  v.dead = true;
  v.model.visible = false;
  boom(p.x, p.y, p.z, 16);
  soundBoom(true);
  task.vents++;
  setGoal("Destroy the Crawler's 3 glowing vents: " + task.vents + " of 3");
  if (task.vents < 3) radio("Captain Rhee", task.vents === 1 ? "Direct hit! Two vents left!" : "One more vent!");
  else {
    radio("Captain Rhee", "It's going to blow! Get clear!");
    const g = crawler.parts.group;
    for (let i = 0; i < 8; i++) {
      setTimeout(function () {
        if (!crawler) return;
        boom(g.position.x + (Math.random() - 0.5) * 14, 6 + Math.random() * 6, g.position.z + (Math.random() - 0.5) * 16, 18 + Math.random() * 10);
        soundBoom(true);
      }, i * 300);
    }
    setTimeout(function () { endMission(true); }, 2800);
  }
}

function missionRules(dt) {
  if (mission === 1) {
    // Freeing colonists: press E at a cage's control panel
    for (const c of cages) {
      if (c.free) {
        // The freed colonist waves, then runs off towards the landing zone
        c.run += dt;
        if (c.run > 1.5) c.person.position.z += dt * 8;
        c.person.rotation.y = Math.PI;
        if (c.run > 6) c.person.visible = false;
      }
    }
  } else if (mission === 2) {
    // More troopers march out of the factory door while its power is still on
    if (time > task.nextWave && task.cores < 4 && robots.filter(function (r) { return r.alive && r.kind !== "turret"; }).length < 6) {
      task.nextWave = time + 20;
      for (let i = 0; i < 2; i++) {
        const r = addRobot(i ? "heavy" : "trooper", (i - 0.5) * 4, -151);
        r.alert = true;
      }
      say("The factory door opens... two more robots march out!", 3);
    }
    for (const c of cores) if (!c.dead) c.model.userData.shine.scale.setScalar(6 + Math.sin(wall * 4) * 1.2);
  } else if (mission === 3 && crawler) {
    // The Crawler rolls round in a big circle, aims its cannon at you, and fires shells
    const g = crawler.parts.group;
    if (task.vents < 3) {
      crawler.angle += dt * 0.06;
      g.position.set(Math.cos(crawler.angle) * 26, heightAt(0, -265), -265 + Math.sin(crawler.angle) * 26);
      g.rotation.y = -crawler.angle;
      const want = Math.atan2(-(hero.x - g.position.x), -(hero.z - g.position.z)) - g.rotation.y;
      crawler.parts.turret.rotation.y += clamp(Math.atan2(Math.sin(want - crawler.parts.turret.rotation.y), Math.cos(want - crawler.parts.turret.rotation.y)), -dt, dt);
      if (time > crawler.shotAt && hero.alive) {
        crawler.shotAt = time + 3.4;
        fireShell(g);
      }
      if (time > crawler.dropAt) {
        crawler.dropAt = time + 18;
        if (robots.filter(function (r) { return r.alive; }).length < 5) {
          for (let i = 0; i < 2; i++) {
            const back = new THREE.Vector3((i - 0.5) * 5, 0, 12).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position);
            addRobot("trooper", back.x, back.z).alert = true;
          }
          say("A hatch opens at the back of the Crawler, and two troopers jump out!", 3);
        }
      }
    }
    for (const v of crawler.parts.vents) if (!v.dead) v.shine.scale.setScalar(4 + Math.sin(wall * 6) * 1.2);
  }
  // Health pick-ups
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    p.obj.position.y = heightAt(p.x, p.z) + 0.6 + Math.sin(wall * 3) * 0.15;
    if (Math.hypot(p.x - hero.x, p.z - hero.z) < 1.4) {
      hero.health = Math.min(HERO.health, hero.health + 25);
      sound(function () { playTone(0, 0.15, 600, 1200, 0.1); });
      scene.remove(p.obj);
      pickups.splice(i, 1);
    }
  }
}

// Crawler shells fly in a high arc. A red ring on the ground shows where they will land: run!
function fireShell(g) {
  const muzzle = new THREE.Vector3(0, 9.4, -10).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y + crawler.parts.turret.rotation.y).add(g.position);
  const land = new THREE.Vector3(hero.x + (Math.random() - 0.5) * 3, 0, hero.z + (Math.random() - 0.5) * 3);
  land.y = heightAt(land.x, land.z);
  const flight = 2.2;
  const vel = new THREE.Vector3((land.x - muzzle.x) / flight, (land.y - muzzle.y + 0.5 * 20 * flight * flight) / flight, (land.z - muzzle.z) / flight);
  const obj = ball(scene, bright(0xffa03a), 0.7, muzzle.x, muzzle.y, muzzle.z);
  glow(obj, 0xff6a1a, 4, 0, 0, 0);
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.3, 4, 24), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(land.x, land.y + 0.15, land.z);
  scene.add(ring);
  shells.push({ obj: obj, ring: ring, vel: vel, land: land });
  boom(muzzle.x, muzzle.y, muzzle.z, 4);
  sound(function () { playNoise(0, 0.5, 200, 80, 0.3); });
}
function updateShells(dt) {
  for (let i = shells.length - 1; i >= 0; i--) {
    const s = shells[i];
    s.vel.y -= 20 * dt;
    s.obj.position.addScaledVector(s.vel, dt);
    s.ring.material.opacity = 0.4 + Math.sin(wall * 14) * 0.3;
    if (s.obj.position.y <= heightAt(s.obj.position.x, s.obj.position.z)) {
      const p = s.obj.position;
      boom(p.x, p.y + 1, p.z, 12);
      soundBoom(true);
      if (Math.hypot(hero.x - p.x, hero.z - p.z) < 4) hurtHero(22, "BOOM! A cannon shell! Keep moving!");
      for (const r of robots) if (r.alive && Math.hypot(r.x - p.x, r.z - p.z) < 4) hurtRobot(r, 6, "shell");
      scene.remove(s.obj, s.ring);
      shells.splice(i, 1);
    }
  }
}

// E: free a colonist
function useThing() {
  if (mode !== "play") return;
  for (const c of cages) {
    if (c.free) continue;
    const px = c.x + 2.1, pz = c.z;
    if (Math.hypot(hero.x - px, hero.z - pz) < 2.6) {
      c.free = true;
      c.model.userData.field.visible = false;
      c.model.userData.light.material.color.setHex(0x6aff8a);
      task.freed++;
      sound(playJingle);
      setGoal("Free the colonists from their cages: " + task.freed + " of 3");
      say(["Thank you! I'll run back to the landing zone!", "You saved me! The Armada locked us up for days!", "Hooray! Nova Squadron to the rescue!"][task.freed - 1], 4);
      if (task.freed >= 3) setTimeout(function () { endMission(true); }, 2500);
      return;
    }
  }
}
function nearCage() {
  return cages.find(function (c) { return !c.free && Math.hypot(hero.x - c.x - 2.1, hero.z - c.z) < 2.6; });
}

function endMission(won, why) {
  if (mode !== "play") return;
  mode = won ? (mission === MISSIONS.length - 1 ? "won" : "done") : "fail";
  if (document.exitPointerLock) document.exitPointerLock();
  el("hud").hidden = true;
  if (won) {
    const stars = hero.health > 70 ? 3 : hero.health > 35 ? 2 : 1;
    saved.stars[mission] = Math.max(saved.stars[mission], stars);
    saved.unlocked = Math.max(saved.unlocked, Math.min(MISSIONS.length - 1, mission + 1));
    store();
    sound(playJingle);
    el("result-title").textContent = mission === MISSIONS.length - 1 ? "Victory!" : "Mission complete!";
    el("result-text").textContent = (mission === MISSIONS.length - 1 ? "The Iron Crawler lies in pieces, and the Armada's army on Verdant is beaten! The colonists cheer as you walk back to your ship. Captain Rhee says you're the bravest soldier Nova Squadron has ever had." : "Great work, soldier!") + "\n\n" + "★".repeat(stars) + "☆".repeat(3 - stars) + "  (finish with more health for more stars)";
    el("result-next").hidden = mission === MISSIONS.length - 1;
  } else {
    el("result-title").textContent = "Mission failed";
    el("result-text").textContent = why + "\n\nDon't give up! Try again. (Tip: hide behind rocks while your health comes back.)";
    el("result-next").hidden = true;
  }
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

// Where Pip says to go next
function objective() {
  if (mission === 0) {
    const r = robots.find(function (o) { return o.alive; });
    return r ? { x: r.x, z: r.z, y: r.y + 2.5 } : null;
  }
  if (mission === 1) {
    const c = cages.find(function (o) { return !o.free; });
    return c ? { x: c.x + 2.1, z: c.z, y: heightAt(c.x, c.z) + 2 } : null;
  }
  if (mission === 2) {
    const c = cores.find(function (o) { return !o.dead; });
    return c ? { x: c.model.position.x, z: c.model.position.z, y: c.model.position.y + 6 } : null;
  }
  if (crawler) {
    const v = crawler.parts.vents.find(function (o) { return !o.dead; });
    if (v) {
      const p = v.model.getWorldPosition(new THREE.Vector3());
      return { x: p.x, z: p.z, y: p.y + 2 };
    }
  }
  return null;
}

// ===== 9. The display =====
const hud = el("hud");
const pen = hud.getContext("2d");
function project(x, y, z) {
  tmp.set(x, y, z).project(camera);
  return { x: (tmp.x + 1) / 2 * hud.width, y: (1 - tmp.y) / 2 * hud.height, behind: tmp.z > 1 };
}
function drawHud() {
  if (hud.width !== hud.clientWidth || hud.height !== hud.clientHeight) {
    hud.width = hud.clientWidth;
    hud.height = hud.clientHeight;
  }
  const W = hud.width, H = hud.height;
  pen.clearRect(0, 0, W, H);
  if (mode !== "play") return;
  // The crosshair
  pen.strokeStyle = hero.hot ? "rgba(255,90,70,0.9)" : "rgba(255,255,255,0.9)";
  pen.lineWidth = 2;
  pen.beginPath();
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    pen.moveTo(W / 2 + a * 5, H / 2 + b * 5);
    pen.lineTo(W / 2 + a * 13, H / 2 + b * 13);
  }
  pen.stroke();
  // Health bars over robots that have been hurt or have seen you
  for (const r of robots) {
    if (!r.alive || (!r.alert && r.hp === r.max)) continue;
    const p = project(r.x, r.y + r.height + 0.5, r.z);
    if (p.behind) continue;
    pen.fillStyle = "rgba(0,0,0,0.6)";
    pen.fillRect(p.x - 20, p.y, 40, 5);
    pen.fillStyle = "#ff5a46";
    pen.fillRect(p.x - 20, p.y, 40 * r.hp / r.max, 5);
  }
  // Pip's marker: where to go next (or an arrow at the edge of the screen)
  const goal = objective();
  if (goal) {
    const p = project(goal.x, goal.y, goal.z);
    const far = Math.round(Math.hypot(goal.x - hero.x, goal.z - hero.z));
    if (!p.behind && p.x > 0 && p.x < W && p.y > 0 && p.y < H) {
      pen.fillStyle = "#ffe14a";
      pen.beginPath();
      pen.moveTo(p.x, p.y + 10);
      pen.lineTo(p.x - 8, p.y - 4);
      pen.lineTo(p.x + 8, p.y - 4);
      pen.fill();
      pen.font = "8px 'Press Start 2P', monospace";
      pen.textAlign = "center";
      pen.fillText(far + "m", p.x, p.y - 10);
    } else {
      const local = new THREE.Vector3(goal.x, goal.y, goal.z).applyMatrix4(camera.matrixWorldInverse);
      const a = Math.atan2(-local.y, local.x);
      const ex = W / 2 + Math.cos(a) * Math.min(W, H) * 0.4, ey = H / 2 + Math.sin(a) * Math.min(W, H) * 0.4;
      pen.fillStyle = "#ffe14a";
      pen.beginPath();
      pen.moveTo(ex + Math.cos(a) * 12, ey + Math.sin(a) * 12);
      pen.lineTo(ex + Math.cos(a + 2.4) * 9, ey + Math.sin(a + 2.4) * 9);
      pen.lineTo(ex + Math.cos(a - 2.4) * 9, ey + Math.sin(a - 2.4) * 9);
      pen.fill();
    }
  }
  // Bars: health and blaster heat. And how many bombs you have.
  const bar = function (y, label, value, colour) {
    pen.fillStyle = "rgba(0,0,0,0.55)";
    pen.fillRect(10, y, 150, 12);
    pen.fillStyle = colour;
    pen.fillRect(11, y + 1, 148 * clamp(value, 0, 100) / 100, 10);
    pen.fillStyle = "#fff";
    pen.font = "8px 'Press Start 2P', monospace";
    pen.textAlign = "left";
    pen.fillText(label, 166, y + 10);
  };
  bar(10, "HEALTH", hero.health, hero.health > 35 ? "#6eff8c" : "#ff5a46");
  bar(28, hero.hot ? "TOO HOT!" : "BLASTER HEAT", hero.heat, hero.hot ? "#ff5a46" : "#ffb02a");
  pen.textAlign = "right";
  pen.fillText("PULSE BOMBS " + hero.bombs, W - 12, 20);
  const cage = nearCage();
  if (cage) {
    pen.textAlign = "center";
    pen.fillStyle = "#ffe14a";
    pen.font = "10px 'Press Start 2P', monospace";
    pen.fillText("E: open the cage", W / 2, H - 40);
  }
  if (time - hero.hurtAt < 0.3) {
    pen.strokeStyle = "rgba(255,40,40,0.55)";
    pen.lineWidth = 26;
    pen.strokeRect(0, 0, W, H);
  }
  if (!locked) {
    pen.textAlign = "center";
    pen.fillStyle = "rgba(255,255,255,0.7)";
    pen.font = "8px 'Press Start 2P', monospace";
    pen.fillText("Click the game to aim with the mouse (or use the arrow keys)", W / 2, H - 14);
  }
}

// ===== 10. One step, and drawing =====
function tick(dt) {
  time += dt;
  if (hero.alive) moveHero(dt);
  for (const r of robots) if (r.alive) updateRobot(r, dt);
  updateBolts(dt);
  updateBombs(dt);
  updateShells(dt);
  missionRules(dt);
}

let spin = 0;
function draw(dt) {
  wall += dt;
  updateBooms(dt);
  const m = heroModel;
  // You and your animations
  m.group.position.set(hero.x, hero.y, hero.z);
  m.group.rotation.y = hero.yaw;
  m.group.visible = hero.alive || mode === "intro";
  const stride = hero.moving && hero.ground ? Math.sin(wall * (hero.running ? 13 : 9)) * 0.6 : 0;
  m.legs[0].rotation.x = stride;
  m.legs[1].rotation.x = -stride;
  m.gunArm.rotation.x = mode === "play" ? hero.pitch * 0.8 : 0;
  const swing = hero.bladeT > 0 ? 1 - hero.bladeT / HERO.bladeTime : 0;
  m.bladeArm.rotation.set(swing ? -1.6 + Math.sin(swing * Math.PI) * 0.3 : 0.3, 0, swing ? 1.6 - swing * 3.2 : 0);
  m.blade.userData.glow.scale.setScalar(swing ? 2.2 : 1.4);
  for (const r of robots) if (r.alive) poseRobot(r, wall);
  // Pip hovers over your shoulder
  if (pip) {
    // (over your LEFT shoulder, so it isn't in the way of the camera)
    const px = hero.x - Math.cos(hero.yaw) * 1.2 + Math.sin(hero.yaw) * 0.4;
    const pz = hero.z + Math.sin(hero.yaw) * 1.2 + Math.cos(hero.yaw) * 0.4;
    pip.position.lerp(tmp.set(px, hero.y + 2.4 + Math.sin(wall * 2) * 0.12, pz), Math.min(1, dt * 4));
    pip.rotation.y = hero.yaw;
    pip.userData.rotor.rotation.y += dt * 30;
  }
  // The camera: over your right shoulder, looking where you aim
  if (mode === "intro" || mode === "brief") {
    spin += dt * 0.3;
    camera.position.set(hero.x + Math.sin(spin) * 6, hero.y + 2.5, hero.z + Math.cos(spin) * 6);
    camera.lookAt(hero.x, hero.y + 1.4, hero.z);
  } else {
    const back = 4.6, right = 1.1;
    const cx = hero.x + Math.sin(hero.yaw) * back * Math.cos(hero.pitch) + Math.cos(hero.yaw) * right;
    const cz = hero.z + Math.cos(hero.yaw) * back * Math.cos(hero.pitch) - Math.sin(hero.yaw) * right;
    let cy = hero.y + 2.2 - Math.sin(hero.pitch) * back;
    cy = Math.max(cy, heightAt(cx, cz) + 0.6);
    camera.position.set(cx, cy, cz);
    camera.lookAt(cx - Math.sin(hero.yaw) * Math.cos(hero.pitch) * 30, cy + Math.sin(hero.pitch) * 30, cz - Math.cos(hero.yaw) * Math.cos(hero.pitch) * 30);
  }
  sunLight.position.set(hero.x + 40, hero.y + 80, hero.z + 30);
  sunLight.target.position.set(hero.x, hero.y, hero.z);
  // Bolts are drawn in updateBolts. The HUD:
  drawHud();
  if (!el("toast").hidden && wall > toastUntil) el("toast").hidden = true;
}

// ===== 11. Keys, mouse and buttons =====
window.addEventListener("keydown", function (e) {
  keys[e.code] = true;
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (mode === "brief" && (e.code === "Enter" || e.code === "Space")) return startMission(mission);
  if (mode !== "play") return;
  if (e.code === "KeyQ") swingBlade();
  else if (e.code === "KeyG") throwBomb();
  else if (e.code === "KeyE") useThing();
});
window.addEventListener("keyup", function (e) { keys[e.code] = false; });
window.addEventListener("blur", function () {
  for (const code in keys) keys[code] = false;
  mouseDown = false;
});
canvas.addEventListener("mousedown", function (e) {
  if (mode !== "play") return;
  if (!locked && canvas.requestPointerLock) canvas.requestPointerLock();
  else if (e.button === 2) swingBlade();
  else mouseDown = true;
});
canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });
window.addEventListener("mouseup", function () { mouseDown = false; });
document.addEventListener("pointerlockchange", function () { locked = document.pointerLockElement === canvas; });
document.addEventListener("mousemove", function (e) {
  if (!locked || mode !== "play") return;
  hero.yaw -= e.movementX * 0.0025;
  hero.pitch = clamp(hero.pitch - e.movementY * 0.0025, -0.9, 0.7);
});

function drawIntro() {
  let html = "";
  ARMOUR.forEach(function (a, n) {
    html += '<button class="swatch' + (saved.armour === n ? " on" : "") + '" data-armour="' + n + '" title="' + a.name + '" style="background:#' + a.main.toString(16).padStart(6, "0") + ";border-color:#" + a.trim.toString(16).padStart(6, "0") + '"></button>';
  });
  el("armours").innerHTML = html;
  html = "";
  BLADE_COLOURS.forEach(function (c, n) {
    html += '<button class="swatch blade' + (saved.blade === n ? " on" : "") + '" data-blade="' + n + '" style="background:#' + c.toString(16).padStart(6, "0") + '"></button>';
  });
  el("blades").innerHTML = html;
  html = "";
  MISSIONS.forEach(function (m, n) {
    const open = n <= saved.unlocked;
    html += '<button data-mission="' + n + '"' + (open ? "" : " disabled") + ">" + (n + 1) + ". " + m.name + '<br><span class="stars">' + (open ? "★".repeat(saved.stars[n]) + "☆".repeat(3 - saved.stars[n]) : "locked") + "</span></button>";
  });
  el("missions").innerHTML = html;
}
el("armours").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (!b) return;
  saved.armour = Number(b.dataset.armour);
  store();
  makeHeroModel();
  drawIntro();
});
el("blades").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (!b) return;
  saved.blade = Number(b.dataset.blade);
  store();
  makeHeroModel();
  drawIntro();
});
el("missions").addEventListener("click", function (e) {
  const b = e.target.closest("button");
  if (b && !b.disabled) showBriefing(Number(b.dataset.mission));
});
el("brief-go").addEventListener("click", function () { startMission(mission); });
el("result-retry").addEventListener("click", function () { showBriefing(mission); });
el("result-next").addEventListener("click", function () { showBriefing(mission + 1); });
el("result-menu").addEventListener("click", function () {
  el("result").hidden = true;
  clearMission();
  mode = "intro";
  hero.x = 0;
  hero.z = 250;
  hero.y = heightAt(0, 250);
  drawIntro();
  el("intro").hidden = false;
});

// ===== 12. Go! =====
hero.x = 0;
hero.z = 250;
hero.y = heightAt(0, 250);
makeHeroModel();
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
  else updateBolts(dt);
  draw(dt);
  renderer.render(scene, camera);
}
if (testing) {
  window.GF = {
    hero: hero, keys: keys,
    robots: function () { return robots; }, cages: function () { return cages; }, cores: function () { return cores; }, crawler: function () { return crawler; }, bolts: function () { return bolts; }, shells: function () { return shells; },
    task: function () { return task; }, mode: function () { return mode; }, frames: function () { return frameCount; }, saved: function () { return saved; },
    startMission: startMission, showBriefing: showBriefing, swingBlade: swingBlade, throwBomb: throwBomb, useThing: useThing, hurtRobot: hurtRobot, hitVent: hitVent, hitCore: hitCore, aimPoint: aimPoint, canSee: canSee,
    step: function (n) { for (let i = 0; i < n; i++) if (mode === "play") tick(0.05); },
  };
}
requestAnimationFrame(frame);
