// Treetop Island 3: the old raptor paddocks.
// Each of the new kinds of raptor lives in one: a ring of tall concrete pillars with thick electric
// cables strung between them, warning lights on top, a massive gate, a feeding crane that reaches over
// the fence, and a lookout tower. The power has been off for years, and one part of every fence has
// crashed down. Wires dangle and fizz with sparks, and the raptors come and go as they please.

const penSparks = [];
(function () {
  const concrete = paint(0xa8a49a), dark = paint(0x2a2a2a), steel = paint(0x6a7078), stripe = paint(0xffc81a);
  const warn = function (words, bg, fg) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    const pen = c.getContext("2d");
    pen.fillStyle = bg; pen.fillRect(0, 0, 256, 128);
    pen.fillStyle = fg; pen.textAlign = "center"; pen.font = "bold 26px sans-serif";
    words.split("\n").forEach(function (line, n, all) { pen.fillText(line, 128, 64 + (n - (all.length - 1) / 2) * 32 + 9); });
    return new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(c), side: THREE.DoubleSide });
  };
  for (const pen of RAPTOR_PENS) {
    const g = new THREE.Group();
    const name = SPECIES[pen.kind].name;
    const at = function (a, r) { return { x: pen.x + Math.cos(a) * r, z: pen.z + Math.sin(a) * r }; };
    const count = 28;
    const spots = [];
    for (let n = 0; n < count; n++) {
      const a = n / count * Math.PI * 2;
      const broken = Math.abs(turnGap(a, pen.gap)) < PEN_GAP + 0.08;
      const p = at(a, pen.r), y = groundAt(p.x, p.z);
      spots.push({ a: a, x: p.x, y: y, z: p.z, broken: broken });
      if (broken) {
        // a pillar that's crashed down, lying across the ground
        const fallen = box(g, concrete, 0.9, 7, 0.9, p.x + Math.cos(a) * 3, y + 0.45, p.z + Math.sin(a) * 3);
        fallen.rotation.set(Math.PI / 2, 0, 0);
        fallen.rotation.y = -a;
        continue;
      }
      box(g, concrete, 0.9, 7, 0.9, p.x, y + 3.5, p.z).rotation.y = -a;
      box(g, concrete, 1.2, 0.4, 1.2, p.x, y + 7.1, p.z).rotation.y = -a;
      ball(g, bright(n % 2 ? 0xff9a2a : 0xff3a2a), 0.15, 0.15, 0.15, p.x, y + 7.45, p.z);
    }
    // The thick electric cables between the pillars (sagging and snapped at the broken part)
    for (let n = 0; n < count; n++) {
      const a = spots[n], b = spots[(n + 1) % count];
      if (a.broken && b.broken) continue;
      for (let k = 0; k < 4; k++) {
        const h = 1.6 + k * 1.5;
        let from = new THREE.Vector3(a.x, a.y + h, a.z), to = new THREE.Vector3(b.x, b.y + h, b.z);
        if (a.broken) from = new THREE.Vector3(b.x + (a.x - b.x) * 0.4, b.y + 0.2 + k * 0.1, b.z + (a.z - b.z) * 0.4);    // (dangling down)
        if (b.broken) to = new THREE.Vector3(a.x + (b.x - a.x) * 0.4, a.y + 0.2 + k * 0.1, a.z + (b.z - a.z) * 0.4);
        const long = from.distanceTo(to);
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, long, 5), dark);
        cable.position.copy(from).add(to).multiplyScalar(0.5);
        cable.lookAt(to);
        cable.rotateX(Math.PI / 2);
        g.add(cable);
        if ((a.broken || b.broken) && k % 2 === 0) penSparks.push({ x: (a.broken ? from : to).x, y: (a.broken ? from : to).y, z: (a.broken ? from : to).z, mesh: null });
      }
    }
    // The gate: two huge pillars and a pair of heavy steel doors (shut tight, with hazard stripes)
    const ga = pen.gate;
    const gp = at(ga, pen.r), gy = groundAt(gp.x, gp.z);
    const gate = new THREE.Group();
    gate.position.set(gp.x, gy, gp.z);
    gate.rotation.y = -ga + Math.PI / 2;                // (its face looks out from the paddock)
    for (const s of [-1, 1]) {
      box(gate, concrete, 2, 10, 2, s * 4.2, 5, 0);
      box(gate, concrete, 2.4, 0.6, 2.4, s * 4.2, 10.2, 0);
      box(gate, steel, 3.2, 7.5, 0.4, s * 1.65, 3.75, 0);
      for (let k = 0; k < 3; k++) box(gate, stripe, 3.2, 0.3, 0.42, s * 1.65, 1 + k * 2.6, 0);
    }
    box(gate, concrete, 10.4, 1.4, 2, 0, 10.9, 0);
    const sign = piece(gate, new THREE.PlaneGeometry(8, 1.3), warn(name.toUpperCase() + " PADDOCK", "#2a3a2a", "#ffd23a"), 0, 10.9, 1.02);
    const sign2 = piece(gate, new THREE.PlaneGeometry(2.4, 1.2), warn("DANGER!\nELECTRIC FENCE", "#ffc81a", "#1a1a1a"), 3, 4.5, 1.25);
    // The feeding crane: a tall tower beside the gate, with an arm that swings out over the fence
    const cp = at(ga + 0.3, pen.r + 4), cy = groundAt(cp.x, cp.z);
    const crane = new THREE.Group();
    crane.position.set(cp.x, cy, cp.z);
    crane.rotation.y = -(ga + 0.3) + Math.PI;
    for (const sx of [-0.6, 0.6]) for (const sz of [-0.6, 0.6]) post(crane, steel, 0.12, 0.12, 12, sx, 6, sz);
    for (let k = 1; k < 6; k++) box(crane, steel, 1.4, 0.1, 1.4, 0, k * 2.2, 0);
    box(crane, stripe, 0.5, 0.5, 11, 0, 12.2, 4.5);
    box(crane, paint(0x3a3a3a), 1.6, 1.4, 1.6, 0, 12.4, -1);
    post(crane, dark, 0.04, 0.04, 5, 0, 9.5, 9.5);
    box(crane, steel, 1.2, 1, 1.2, 0, 6.6, 9.5);                // (the old meat cage on the end of the cable)
    g.add(crane);
    // The lookout tower: legs, a platform with a rail, and a little roof
    const tp = at(ga - 0.35, pen.r + 6), ty = groundAt(tp.x, tp.z);
    const tower = new THREE.Group();
    tower.position.set(tp.x, ty, tp.z);
    for (const sx of [-1.4, 1.4]) for (const sz of [-1.4, 1.4]) post(tower, steel, 0.15, 0.15, 8, sx, 4, sz);
    box(tower, paint(0x8a7a5a), 3.6, 0.2, 3.6, 0, 8, 0);
    for (const s of [-1, 1]) { box(tower, steel, 3.6, 0.8, 0.08, 0, 8.5, s * 1.78); box(tower, steel, 0.08, 0.8, 3.6, s * 1.78, 8.5, 0); }
    piece(tower, new THREE.ConeGeometry(2.8, 1.4, 4), paint(0x4a5a4a), 0, 10, 0).rotation.y = Math.PI / 4;
    g.add(tower);
    g.add(gate);
    // A warning sign that's fallen over by the gap
    const gapP = at(pen.gap, pen.r + 3);
    const fallenSign = piece(g, new THREE.PlaneGeometry(2, 1), warn("KEEP OUT!\nRAPTORS", "#ffc81a", "#1a1a1a"), gapP.x, groundAt(gapP.x, gapP.z) + 0.1, gapP.z);
    fallenSign.rotation.x = -Math.PI / 2;
    fallenSign.rotation.z = pen.gap;
    shade(g);
    scene.add(g);
  }
  // Sparks: little flashes where the snapped cables lie on the ground
  for (const s of penSparks) {
    s.mesh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: 0xbfe8ff }));
    s.mesh.position.set(s.x, s.y, s.z);
    scene.add(s.mesh);
  }
})();

// Every frame: the sparks fizz, and you hear them if you're close
function updatePens() {
  for (const s of penSparks) {
    const on = Math.sin(wall * 23 + s.x) > 0.6 && Math.sin(wall * 3.7 + s.z) > 0.2;
    s.mesh.visible = on;
    s.mesh.scale.setScalar(0.6 + Math.random() * 1.4);
  }
  if (wall > (updatePens.buzzAt || 0)) {
    updatePens.buzzAt = wall + 0.9;
    const pen = RAPTOR_PENS.find(function (p) { return Math.hypot(me.x - (p.x + Math.cos(p.gap) * p.r), me.z - (p.z + Math.sin(p.gap) * p.r)) < 25; });
    if (pen && !me.under) sound(function () { playNoise(0, 0.15, 4000, 2500, 0.05); playNoise(0.3, 0.1, 3500, 2000, 0.04); });
  }
}
