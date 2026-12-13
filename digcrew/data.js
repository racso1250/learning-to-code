// Dino Dig Crew: all the facts and numbers. No drawing happens in here.

// The dig site is a big grid of rock, like a giant scratch card
const GRID_W = 46, GRID_H = 28;

// How high the spine is at a spot along the dinosaur (used for ribs and sails)
function spineYAt(line, x) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    if (x <= b[0]) {
      const t = (x - a[0]) / ((b[0] - a[0]) || 1);
      return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, t));
    }
  }
  return line[line.length - 1][1];
}

// ---- Body plans ----
// Every dinosaur faces right. Points are [x, y, how thick the body is there].
// spine = tail tip to the back of the head. legs/arms = hip down to toes.
// The same plan is used for the buried bones AND for the living dinosaur.
const PLANS = {
  theropod(o) {
    const spine = [[0, 5, 0.3], [4, 5.3, 0.9], [8, 5.8, 1.8], [11, 6, 3.2], [14, 5.6, 3.6], [17, 5, 3], [19, 4.2, 1.8], [20.5, 3.6, 1.4]];
    const p = {
      spine,
      skull: { x: 22.5, y: 3.6, rx: 2.6, ry: 1.4 },
      legs: [
        [[10.4, 6.5, 2.2], [11.8, 9.4, 1.4], [10.4, 11.7, 0.8], [12.4, 12, 0.5]],
        [[11, 6.5, 2.2], [12.5, 9.2, 1.4], [11.2, 11.6, 0.8], [13.2, 12, 0.5]],
      ],
      arms: [[[17.2, 6.6, 0.6], [18.3, 7.6, 0.4], [18.9, 7.4, 0.25]]],
      ribs: [12, 13, 14, 15, 16], ribLen: 2.3, extras: [],
    };
    if (o.snout) p.skull = { x: 23.6, y: 3.9, rx: 3.4, ry: 0.95 };
    if (o.longArms) p.arms = [[[17.2, 6.6, 0.8], [18.8, 8.4, 0.55], [20.2, 8.8, 0.3]]];
    if (o.horns) p.extras.push({ t: "horn", pts: [[21.6, 2.6], [21.1, 1.1]], w: 0.55 });
    if (o.crest) p.extras.push({ t: "crest", pts: [[21.2, 2.5], [22.4, 1.3], [23.6, 2.5]], w: 0.4 });
    if (o.twinCrest) {
      p.extras.push({ t: "crest", pts: [[20.6, 2.7], [22, 1.2], [24.2, 2.6]], w: 0.35 });
      p.extras.push({ t: "crest", pts: [[21, 2.8], [22.5, 1.9], [24, 2.9]], w: 0.3 });
    }
    if (o.sail) {
      const pts = [];
      for (let x = 10; x <= 17; x++) pts.push([x, spineYAt(spine, x), 3.8 * Math.sin(Math.PI * (x - 9.5) / 8.5) + 0.6]);
      p.extras.push({ t: "sail", pts });
    }
    return p;
  },

  raptor(o) {
    return {
      spine: [[0, 4.5, 0.2], [4, 4.8, 0.5], [7, 5, 1], [9, 5, 1.8], [11, 4.8, 2], [13, 4.4, 1.6], [14.2, 3.4, 0.9], [15, 2.7, 0.8]],
      skull: { x: 16.5, y: 2.7, rx: 1.6, ry: 0.75 },
      legs: [
        [[8.6, 5.3, 1.2], [9.8, 7.1, 0.8], [8.9, 8.8, 0.5], [10.2, 9.2, 0.3]],
        [[9.2, 5.3, 1.2], [10.4, 7.2, 0.8], [9.5, 8.9, 0.5], [10.8, 9.2, 0.3]],
      ],
      arms: [[[12.8, 5.1, 0.5], [14, 6.2, 0.35], [14.9, 6.6, 0.25]]],
      ribs: [10, 11, 12], ribLen: 1.5,
      extras: [{ t: "claw", pts: [[10.4, 8.9], [10.8, 8.1]], w: 0.3 }],
      feathers: true,
    };
  },

  sauropod(o) {
    return {
      spine: [[0, 9, 0.3], [5, 8.5, 1], [9, 7.5, 2.4], [12, 7, 4], [16, 6.8, 4.2], [19, 6.5, 3.2], [21, 5, 1.6], [22.5, 3, 1.2], [23.5, 1, 1], [24.3, -0.5, 0.9]],
      skull: { x: 25.6, y: -0.6, rx: 1.4, ry: 0.8 },
      legs: [
        [[12, 8, 2], [12.4, 11, 1.6], [12.2, 13.5, 1.4]],
        [[18, 8, 1.8], [18.3, 11, 1.5], [18.1, 13.5, 1.3]],
        [[13, 8, 2], [13.6, 11, 1.6], [13.4, 13.5, 1.4]],
        [[19, 8, 1.8], [19.4, 11, 1.5], [19.2, 13.5, 1.3]],
      ],
      arms: [], ribs: [13, 14, 15, 16, 17, 18], ribLen: 3, extras: [],
    };
  },

  ceratops(o) {
    const p = {
      spine: [[0, 6, 0.3], [3, 5.6, 1], [6, 5.2, 2.2], [9, 5, 3.2], [12, 5.2, 3.4], [14, 5.6, 2.6]],
      skull: { x: 16, y: 5.4, rx: 2.2, ry: 1.5 },
      legs: [
        [[8, 6, 1.8], [8.4, 8.5, 1.4], [8, 10, 1.1]],
        [[12.4, 6.4, 1.5], [12.6, 8.5, 1.2], [12.4, 10, 1]],
        [[8.8, 6, 1.8], [9.3, 8.5, 1.4], [8.9, 10, 1.1]],
        [[13.2, 6.4, 1.5], [13.4, 8.5, 1.2], [13.2, 10, 1]],
      ],
      arms: [], ribs: [9, 10, 11, 12], ribLen: 2.5,
      extras: [{ t: "frill", x: 14.8, y: 4.6, r: o.smallFrill ? 1.7 : 2.5 }],
    };
    if (o.browHorns) p.extras.push({ t: "horn", pts: [[16.4, 4.1], [18.6, 2.4]], w: 0.55 });
    if (o.noseHorn) p.extras.push({ t: "horn", pts: [[17.6, 4.8], [18.4, 3.9]], w: 0.5 });
    if (o.boss) p.extras.push({ t: "club", x: 17.4, y: 4.6, r: 0.7 });
    return p;
  },

  stego(o) {
    const spine = [[0, 7, 0.3], [3, 6.2, 0.8], [6, 5, 1.8], [9, 4.3, 3], [12, 4.6, 3], [14.5, 5.8, 1.8], [16, 6.6, 1]];
    const p = {
      spine,
      skull: { x: 17.4, y: 6.8, rx: 1.2, ry: 0.7 },
      legs: [
        [[9, 5, 1.8], [9.3, 8, 1.4], [9, 10.2, 1.1]],
        [[13.5, 5.6, 1.3], [13.6, 8.2, 1], [13.4, 10.2, 0.9]],
        [[9.8, 5, 1.8], [10.2, 8, 1.4], [9.9, 10.2, 1.1]],
        [[14.2, 5.6, 1.3], [14.4, 8.2, 1], [14.2, 10.2, 0.9]],
      ],
      arms: [], ribs: [8, 9, 10, 11, 12], ribLen: 2.5,
      extras: [
        { t: "horn", pts: [[1.2, 6.6], [0.2, 5.0]], w: 0.4 },
        { t: "horn", pts: [[2.2, 6.4], [1.6, 4.8]], w: 0.4 },
      ],
    };
    for (let x = 3.5; x <= 14; x += 1.5) {
      const top = spineYAt(spine, x);
      const s = 0.9 + 1.4 * Math.sin(Math.PI * (x - 2.5) / 12);
      p.extras.push({ t: "plate", x, y: top - 0.6 - s * 0.3, s });
    }
    return p;
  },

  ankylo(o) {
    const spine = [[0, 5, 0.5], [3, 5, 0.7], [6, 4.8, 1.8], [9, 4.4, 3], [12, 4.4, 3], [14, 5, 2], [15, 5.4, 1.6]];
    const p = {
      spine,
      skull: { x: 16.4, y: 5.6, rx: 1.5, ry: 1 },
      legs: [
        [[8, 5.2, 1.6], [8.2, 7.4, 1.3], [8, 8.4, 1]],
        [[12.5, 5.2, 1.4], [12.6, 7.4, 1.2], [12.4, 8.4, 1]],
        [[8.8, 5.2, 1.6], [9.1, 7.4, 1.3], [8.9, 8.4, 1]],
        [[13.2, 5.2, 1.4], [13.4, 7.4, 1.2], [13.2, 8.4, 1]],
      ],
      arms: [], ribs: [7, 8, 9, 10, 11, 12], ribLen: 2,
      extras: [{ t: "club", x: 0, y: 5, r: 1.1 }],
    };
    for (let x = 6; x <= 13; x += 1.4) {
      const top = spineYAt(spine, x) - 1.3;
      p.extras.push({ t: "horn", pts: [[x, top + 0.2], [x - 0.3, top - 0.6]], w: 0.4 });
    }
    return p;
  },

  hadro(o) {
    const p = {
      spine: [[0, 6, 0.3], [4, 6, 0.9], [8, 5.6, 2], [11, 5.2, 3], [14, 5.6, 2.6], [16, 4.6, 1.4], [17, 3.4, 1]],
      skull: { x: 18.4, y: 3.4, rx: 1.7, ry: 0.8 },
      legs: [
        [[9.6, 5.8, 2], [10.6, 8.4, 1.4], [9.8, 10.6, 0.9], [11, 11, 0.5]],
        [[10.4, 5.8, 2], [11.4, 8.4, 1.4], [10.6, 10.6, 0.9], [11.8, 11, 0.5]],
      ],
      arms: [[[14, 6.4, 0.8], [14.6, 8.8, 0.6], [14.4, 10.8, 0.5]]],
      ribs: [9, 10, 11, 12, 13], ribLen: 2.2, extras: [],
    };
    if (o.crest) p.extras.push({ t: "crest", pts: [[18.2, 2.9], [16.6, 2.1], [15.2, 1.6]], w: 0.55 });
    if (o.bump) p.extras.push({ t: "club", x: 18.6, y: 2.7, r: 0.6 });
    return p;
  },

  ornitho(o) {
    const p = {
      spine: [[0, 5, 0.2], [4, 5.2, 0.6], [7, 5.4, 1.4], [9, 5.2, 2], [11, 4.6, 1.6], [12, 3, 0.8], [12.8, 1.4, 0.6]],
      skull: { x: 13.8, y: 1.2, rx: 1.2, ry: 0.6 },
      legs: [
        [[8.6, 5.6, 1.2], [9.8, 8.2, 0.8], [8.8, 10.6, 0.5], [10, 11, 0.3]],
        [[9.2, 5.6, 1.2], [10.4, 8.2, 0.8], [9.4, 10.6, 0.5], [10.6, 11, 0.3]],
      ],
      arms: [[[11, 5.2, 0.4], [12, 6.4, 0.3], [12.6, 6.6, 0.2]]],
      ribs: [8, 9, 10], ribLen: 1.6, extras: [], feathers: !!o.feathers,
    };
    if (o.crest) p.extras.push({ t: "crest", pts: [[13.6, 0.7], [14, -0.4], [14.6, 0.6]], w: 0.4 });
    if (o.bigClaws) {
      p.arms = [[[11, 5.2, 0.6], [12.4, 6.8, 0.45], [13.4, 7.4, 0.3]]];
      p.extras.push({ t: "claw", pts: [[13.4, 7.4], [15.2, 8.6]], w: 0.25 }, { t: "claw", pts: [[13.2, 7.3], [14.6, 9.0]], w: 0.25 });
    }
    return p;
  },

  ptero(o) {
    return {
      spine: [[4, 6, 0.3], [6, 5.8, 0.6], [8, 5.6, 1.2], [10, 5.4, 1.2], [11.5, 4.6, 0.6]],
      skull: { x: 13.6, y: 4.2, rx: 2.1, ry: 0.6 },
      legs: [[[7.8, 5.9, 0.4], [7.3, 7.2, 0.3], [7.6, 7.8, 0.2]]],
      arms: [[[9.5, 5.4, 0.45], [7, 2.5, 0.35], [3, 0.5, 0.25], [-2, 2, 0.15]]],
      ribs: [8, 9], ribLen: 0.9,
      extras: [
        { t: "wing", pts: [[9.5, 5.4], [7, 2.5], [3, 0.5], [-2, 2], [3, 4.6], [7.8, 6]] },
        { t: "crest", pts: [[12.6, 3.9], [10.6, 2.6]], w: o.bigCrest ? 0.7 : 0.45 },
      ],
    };
  },
};

// ---- The dinosaurs ----
// value = what the museum pays for a perfect fossil. Dino Kingdom pays 3 times that for a live one!
// size  = how big the bones are (cells per step). rare ones turn up less often.
const SPECIES = {
  velociraptor:   { name: "Velociraptor", plan: "raptor", size: 1.25, value: 150, color: "#8a6a3c", color2: "#4e3a20", raptor: true,
                    fact: "A turkey-sized hunter with a big curved claw on each foot." },
  triceratops:    { name: "Triceratops", plan: "ceratops", opts: { browHorns: true, noseHorn: true }, size: 1.6, value: 300, color: "#7c8a5a", color2: "#4f5a35",
                    fact: "Three horns and a giant bony frill. It munched on tough plants." },
  stegosaurus:    { name: "Stegosaurus", plan: "stego", size: 1.7, value: 260, color: "#6f8f6a", color2: "#c26a3a",
                    fact: "Big plates on its back and four spikes on its tail." },
  parasaurolophus:{ name: "Parasaurolophus", plan: "hadro", opts: { crest: true }, size: 1.6, value: 220, color: "#b88a48", color2: "#7a4f2a",
                    fact: "Its long hollow crest worked like a trumpet!" },
  trex:           { name: "Tyrannosaurus rex", plan: "theropod", size: 1.7, value: 700, color: "#6b5a44", color2: "#3d3226", rare: true,
                    fact: "The king of the dinosaurs, with teeth as long as bananas." },

  protoceratops:  { name: "Protoceratops", plan: "ceratops", opts: { smallFrill: true }, size: 1.1, value: 140, color: "#c9a46a", color2: "#8b6a3a",
                    fact: "A sheep-sized cousin of Triceratops with no big horns." },
  oviraptor:      { name: "Oviraptor", plan: "ornitho", opts: { crest: true, feathers: true }, size: 1.4, value: 160, color: "#9a6b9b", color2: "#4f3550",
                    fact: "A feathery dinosaur that sat on its nest like a bird." },
  gallimimus:     { name: "Gallimimus", plan: "ornitho", size: 1.6, value: 180, color: "#c8b07a", color2: "#7a6a42",
                    fact: "One of the fastest dinosaurs. It ran like an ostrich." },
  ankylosaurus:   { name: "Ankylosaurus", plan: "ankylo", size: 1.7, value: 350, color: "#8b7a5a", color2: "#5a4c33",
                    fact: "Covered in armour, with a heavy club on its tail." },
  spinosaurus:    { name: "Spinosaurus", plan: "theropod", opts: { sail: true, snout: true, longArms: true }, size: 1.6, value: 800, color: "#7a6046", color2: "#c0503a", rare: true,
                    fact: "A huge river hunter with a sail on its back that caught fish." },

  pachyrhinosaurus:{ name: "Pachyrhinosaurus", plan: "ceratops", opts: { boss: true }, size: 1.6, value: 300, color: "#7d8a92", color2: "#4a555c",
                    fact: "Instead of a nose horn it had a big bony bump." },
  cryolophosaurus:{ name: "Cryolophosaurus", plan: "theropod", opts: { crest: true }, size: 1.3, value: 420, color: "#5f7d8c", color2: "#c0a040",
                    fact: "It lived near the South Pole and had a crest like a fancy comb." },
  utahraptor:     { name: "Utahraptor", plan: "raptor", size: 1.8, value: 380, color: "#6f5a4c", color2: "#3a2e26", raptor: true,
                    fact: "The biggest raptor, as long as a car." },
  muttaburrasaurus:{ name: "Muttaburrasaurus", plan: "hadro", opts: { bump: true }, size: 1.6, value: 260, color: "#8c8a6a", color2: "#5a5840",
                    fact: "An Australian plant eater with a bump on its nose." },

  brachiosaurus:  { name: "Brachiosaurus", plan: "sauropod", size: 1.5, value: 900, color: "#7c8f8a", color2: "#4e5d59",
                    fact: "Taller than a three-storey house, it ate leaves from the treetops." },
  dilophosaurus:  { name: "Dilophosaurus", plan: "theropod", opts: { twinCrest: true }, size: 1.25, value: 320, color: "#8c8a3c", color2: "#c04a3a",
                    fact: "It had two thin crests on its head, like a double fin." },
  baryonyx:       { name: "Baryonyx", plan: "theropod", opts: { snout: true, longArms: true }, size: 1.35, value: 420, color: "#5c6f50", color2: "#34402c",
                    fact: "A fish-catcher with a long snout and a giant thumb claw." },
  deinonychus:    { name: "Deinonychus", plan: "raptor", size: 1.5, value: 300, color: "#5a4e6e", color2: "#2e2840", raptor: true,
                    fact: "A clever pack hunter. Its name means 'terrible claw'." },

  carnotaurus:    { name: "Carnotaurus", plan: "theropod", opts: { horns: true }, size: 1.45, value: 520, color: "#a0503a", color2: "#5a2a1e",
                    fact: "A fast hunter with two little horns like a bull." },
  giganotosaurus: { name: "Giganotosaurus", plan: "theropod", size: 1.8, value: 1000, color: "#6e5c56", color2: "#a0402e", rare: true,
                    fact: "Even longer than T. rex! One of the biggest hunters ever." },
  pteranodon:     { name: "Pteranodon", plan: "ptero", size: 1.6, value: 400, color: "#b88a6a", color2: "#c0503a",
                    fact: "A flying reptile with wings wider than a car." },
  pyroraptor:     { name: "Pyroraptor", plan: "raptor", size: 1.3, value: 340, color: "#b4552e", color2: "#5e2414", raptor: true,
                    fact: "Its name means 'fire thief'. It was found after a forest fire." },

  quetzalcoatlus: { name: "Quetzalcoatlus", plan: "ptero", opts: { bigCrest: true }, size: 1.9, value: 750, color: "#c8c0b0", color2: "#c04a3a",
                    fact: "As tall as a giraffe when it stood on the ground!" },
  therizinosaurus:{ name: "Therizinosaurus", plan: "ornitho", opts: { bigClaws: true, feathers: true }, size: 1.7, value: 800, color: "#8a7a5a", color2: "#4a3e2a",
                    fact: "It had claws as long as a baseball bat, but it only ate plants." },
  argentinosaurus:{ name: "Argentinosaurus", plan: "sauropod", size: 1.8, value: 1600, color: "#8a7f6e", color2: "#5a5244", rare: true,
                    fact: "One of the biggest animals ever to walk on land." },
  atrociraptor:   { name: "Atrociraptor", plan: "raptor", size: 1.35, value: 450, color: "#4a4a4a", color2: "#a03a2a", raptor: true,
                    fact: "A raptor with a short, strong snout and lots of teeth." },
};

// ---- The dig sites ----
const SITES = {
  badlands: { name: "Red Rock Badlands", cost: 0, hard: 1,
              layers: ["#d9905a", "#c4743f", "#a85a2e", "#874424"], boulder: "#8d7f75", dug: "#3b2418", top: "#d49a62",
              species: ["velociraptor", "triceratops", "stegosaurus", "parasaurolophus", "trex"],
              blurb: "Red cliffs and dusty canyons. A great place to start." },
  dunes:    { name: "Whispering Dunes", cost: 800, hard: 1.1,
              layers: ["#f2d48a", "#e3bd6a", "#cfa250", "#b0853c"], boulder: "#9a8f80", dug: "#4a3518", top: "#f7e3a8",
              species: ["protoceratops", "oviraptor", "gallimimus", "ankylosaurus", "spinosaurus"],
              blurb: "Hot sand that hides feathery dinosaurs and armoured tanks." },
  frost:    { name: "Frostbite Cliffs", cost: 2500, hard: 1.35,
              layers: ["#eef6fb", "#b8cfdc", "#8aa7b9", "#647f92"], boulder: "#566472", dug: "#1f2c38", top: "#ffffff",
              species: ["pachyrhinosaurus", "cryolophosaurus", "utahraptor", "muttaburrasaurus"],
              blurb: "Frozen rock that's hard to dig. Bring warm socks." },
  jungle:   { name: "Riverbend Jungle", cost: 5000, hard: 1.3,
              layers: ["#7a8f46", "#7a5a36", "#644729", "#4d351e"], boulder: "#6d6f63", dug: "#20160d", top: "#3f7a2a",
              species: ["brachiosaurus", "dilophosaurus", "baryonyx", "deinonychus"],
              blurb: "Muddy riverbanks where the giants sleep." },
  ash:      { name: "Ashfall Ridge", cost: 9000, hard: 1.7,
              layers: ["#6e6460", "#4f4644", "#3b3331", "#2a2322"], boulder: "#1c1818", dug: "#120c0a", top: "#8a7f78", glow: true,
              species: ["carnotaurus", "giganotosaurus", "pteranodon", "pyroraptor"],
              blurb: "Old volcano rock with glowing cracks. Very hard!" },
  amber:    { name: "Amber Caves", cost: 15000, hard: 1.6,
              layers: ["#e8a33c", "#c9822a", "#a8651e", "#834b15"], boulder: "#5e4630", dug: "#2a1706", top: "#f2c060",
              species: ["quetzalcoatlus", "therizinosaurus", "argentinosaurus", "atrociraptor"],
              blurb: "Golden caves full of the rarest dinosaurs of all." },
};

// ---- Tools ----
// power = how much rock one hit removes. r = how wide it digs. crack = chance of cracking a bone it hits.
const PICKS = [
  { name: "Old Pickaxe",      power: 2, r: 0, every: 0.25, crack: 0.45, cost: 0 },
  { name: "Steel Pickaxe",    power: 3, r: 0, every: 0.22, crack: 0.4,  cost: 300 },
  { name: "Jackhammer",       power: 3, r: 1, every: 0.15, crack: 0.35, cost: 1500 },
  { name: "Mega Jackhammer",  power: 5, r: 1, every: 0.12, crack: 0.3,  cost: 4500 },
];
const BRUSHES = [
  { name: "Paintbrush",  power: 0.5, r: 0, cost: 0 },
  { name: "Wide Brush",  power: 0.5, r: 1, cost: 400 },
  { name: "Air Blaster", power: 1.1, r: 1, cost: 2200 },
];

// ---- Your crew ----
const CREW = [
  { id: "mia",   name: "Mia",   cost: 250,  shirt: "#e85d75", hat: "#e8c06a", job: "Keen digger" },
  { id: "jonah", name: "Jonah", cost: 700,  shirt: "#4f8fe0", hat: "#c8a060", job: "Bone expert" },
  { id: "ravi",  name: "Ravi",  cost: 1500, shirt: "#5ab06a", hat: "#e0e0d0", job: "Rock breaker" },
  { id: "lena",  name: "Lena",  cost: 3000, shirt: "#a070d0", hat: "#d07040", job: "Super speedy" },
];
const MAX_LEVEL = 5;
const MAX_PACK = 3;      // raptors of EACH kind that can join your crew

// ---- Things the 3D printer can make ----
const PRINTS = {
  chamber: { name: "Raptor Resonating Chamber", cost: 300, time: 12, once: true,
             desc: "A curved horn that makes the low hoot raptors listen to. Trained raptors are worth way more, and you can keep them in your crew!" },
  cast:    { name: "Bone Cast", cost: 120, time: 6,
             desc: "A printed copy of a broken bone. Fixes a cracked fossil (+30% condition)." },
  toy:     { name: "Dino Toy", cost: 30, time: 4,
             desc: "A little dinosaur toy. The museum gift shop buys them for $80." },
};
const TOY_PRICE = 80;
const REVIVE_COST = 150;
const REVIVE_MIN = 50;   // a fossil needs at least this condition to be revived
const PARK_TIMES = 3;    // Dino Kingdom pays this many times the museum price
const TRAINED_TIMES = 5; // ...and this many for a raptor trained with the chamber

// ================= More places and more dinosaurs =================
Object.assign(SPECIES, {
  iguanodon:      { name: "Iguanodon", plan: "hadro", size: 1.6, value: 280, color: "#7a8a5a", color2: "#4a5a35", fact: "It had a spiky thumb, like a built-in dagger!" },
  maiasaura:      { name: "Maiasaura", plan: "hadro", opts: { bump: true }, size: 1.5, value: 260, color: "#9a8a6a", color2: "#6a5a40", fact: "Its name means 'good mother lizard': it looked after its babies." },
  compsognathus:  { name: "Compsognathus", plan: "ornitho", size: 0.9, value: 150, color: "#7a9a5a", color2: "#4a6a35", fact: "One of the smallest dinosaurs, about the size of a chicken." },
  microraptor:    { name: "Microraptor", plan: "raptor", size: 1.0, value: 320, color: "#2a2a3a", color2: "#4a6aa0", raptor: true, fact: "A tiny raptor with feathers on its arms AND legs, like four wings!" },
  suchomimus:     { name: "Suchomimus", plan: "theropod", opts: { snout: true, longArms: true }, size: 1.45, value: 480, color: "#6a7a5a", color2: "#3a4a30", fact: "'Crocodile mimic': it had a long snout for catching fish." },
  kentrosaurus:   { name: "Kentrosaurus", plan: "stego", size: 1.4, value: 380, color: "#8a7a4a", color2: "#c08a3a", fact: "A smaller cousin of Stegosaurus with sharp spikes down its back." },
  pachycephalosaurus: { name: "Pachycephalosaurus", plan: "hadro", opts: { bump: true }, size: 1.4, value: 420, color: "#8a6a5a", color2: "#5a3a2a", fact: "It had a super-thick dome of bone on top of its head." },
  allosaurus:     { name: "Allosaurus", plan: "theropod", size: 1.6, value: 650, color: "#8a6a4a", color2: "#5a3a2a", fact: "The top hunter of the Jurassic, long before T. rex." },
  ceratosaurus:   { name: "Ceratosaurus", plan: "theropod", opts: { horns: true }, size: 1.45, value: 560, color: "#7a5a4a", color2: "#c05a3a", fact: "A hunter with a horn on its nose and bumps over its eyes." },
  styracosaurus:  { name: "Styracosaurus", plan: "ceratops", opts: { noseHorn: true }, size: 1.6, value: 540, color: "#8a7a5a", color2: "#5a4a30", fact: "It had a long nose horn and big spikes all round its frill." },
  diplodocus:     { name: "Diplodocus", plan: "sauropod", size: 1.7, value: 1100, color: "#7a8a8a", color2: "#4a5a5a", fact: "Super long, with a tail it could crack like a whip!" },
  mamenchisaurus: { name: "Mamenchisaurus", plan: "sauropod", size: 1.75, value: 1300, color: "#8a8a7a", color2: "#5a5a4a", fact: "It had one of the longest necks of any animal ever." },
  edmontosaurus:  { name: "Edmontosaurus", plan: "hadro", size: 1.7, value: 600, color: "#6a7a8a", color2: "#3a4a5a", fact: "A big duck-billed dinosaur that lived in huge herds." },
  nodosaurus:     { name: "Nodosaurus", plan: "ankylo", size: 1.6, value: 640, color: "#7a6a5a", color2: "#4a3a2a", fact: "An armoured dinosaur covered in bony bumps." },
  tarbosaurus:    { name: "Tarbosaurus", plan: "theropod", size: 1.75, value: 1100, color: "#6a5a5a", color2: "#3a2a2a", rare: true, fact: "T. rex's close cousin from Asia." },
  titanosaurus:   { name: "Titanosaurus", plan: "sauropod", size: 1.8, value: 2200, color: "#8a7a6a", color2: "#5a4a3a", rare: true, fact: "A true titan: one of the heaviest animals that ever lived." },
  tyrannotitan:   { name: "Tyrannotitan", plan: "theropod", size: 1.8, value: 1700, color: "#5a4a4a", color2: "#8a2a2a", rare: true, fact: "Its name means 'tyrant titan'. A giant hunter!" },
  dakotaraptor:   { name: "Dakotaraptor", plan: "raptor", size: 1.8, value: 700, color: "#5a4a3a", color2: "#c08a3a", raptor: true, fact: "A giant feathered raptor that lived alongside T. rex." },
  sinoceratops:   { name: "Sinoceratops", plan: "ceratops", opts: { noseHorn: true, smallFrill: true }, size: 1.6, value: 800, color: "#7a6a5a", color2: "#a04a3a", fact: "A horned dinosaur from China with curly hooks on its frill." },
});
Object.assign(SITES, {
  fern:      { name: "Fern Gully", cost: 7000, hard: 1.25, layers: ["#6a8a4a", "#5a4a30", "#4a3a26", "#3a2c1c"], boulder: "#5a6050", dug: "#1c140c", top: "#5a9a3a",
               species: ["iguanodon", "maiasaura", "compsognathus", "microraptor"], blurb: "A misty valley full of giant ferns." },
  swamp:     { name: "Sunken Swamp", cost: 20000, hard: 1.55, layers: ["#5a6a3a", "#4a4a2a", "#3a3a22", "#2a2a18"], boulder: "#4a5040", dug: "#14140a", top: "#4a6a30",
               species: ["suchomimus", "kentrosaurus", "pachycephalosaurus"], blurb: "Squelchy mud and spooky dead trees." },
  canyon:    { name: "Thunder Canyon", cost: 28000, hard: 1.8, layers: ["#c06a3a", "#a04a2a", "#7a3420", "#5a2418"], boulder: "#6a4a3a", dug: "#2a1208", top: "#d08a5a",
               species: ["allosaurus", "ceratosaurus", "styracosaurus", "diplodocus"], blurb: "Towering red cliffs where Jurassic giants are buried." },
  crystal:   { name: "Crystal Peaks", cost: 40000, hard: 2.0, layers: ["#e8f0f8", "#a8b8d0", "#7888a8", "#58688a"], boulder: "#6a7a9a", dug: "#1a2030", top: "#f4f8ff",
               species: ["mamenchisaurus", "edmontosaurus", "nodosaurus", "tarbosaurus"], blurb: "Snowy mountains sparkling with blue crystals." },
  graveyard: { name: "Dino Graveyard", cost: 60000, hard: 2.2, layers: ["#9a9080", "#7a7060", "#5a5248", "#3a3430"], boulder: "#4a4440", dug: "#16120e", top: "#b0a890",
               species: ["titanosaurus", "tyrannotitan", "dakotaraptor", "sinoceratops"], blurb: "Giant bones everywhere. The rarest dinosaurs of all!" },
});
// The places sit side by side in this order, cheapest first
const SITE_ORDER = ["badlands", "dunes", "frost", "jungle", "fern", "ash", "amber", "swamp", "canyon", "crystal", "graveyard"];
SITE_ORDER.forEach(k => { const v = SITES[k]; delete SITES[k]; SITES[k] = v; });
const ZONE_W = 60;
const zoneX = id => SITE_ORDER.indexOf(id) * ZONE_W;

// ================= Super rare and legendary dinosaurs =================
// Legendary fossils turned into something amazing underground, like real fossils that turn to opal or "fool's gold".
// bone = what their bones look like in the ground.
Object.assign(SPECIES, {
  kosmoceratops:  { name: "Kosmoceratops", plan: "ceratops", opts: { browHorns: true, noseHorn: true }, size: 1.55, value: 1400, color: "#a07a4a", color2: "#c05a2a", superRare: true, fact: "It had 15 horns: the most of any dinosaur!" },
  deinocheirus:   { name: "Deinocheirus", plan: "ornitho", opts: { bigClaws: true }, size: 1.8, value: 1500, color: "#8a6a5a", color2: "#5a3a2a", superRare: true, fact: "'Terrible hand': its arms alone were taller than a grown-up." },
  yutyrannus:     { name: "Yutyrannus", plan: "theropod", size: 1.6, value: 1600, color: "#9a8a7a", color2: "#d0c0a0", superRare: true, fact: "A giant tyrant covered in fluffy feathers to keep warm." },
  irritator:      { name: "Irritator", plan: "theropod", opts: { snout: true, longArms: true }, size: 1.45, value: 1500, color: "#5a7a5a", color2: "#c0a040", superRare: true, fact: "Named because its fossil was so annoying to put back together!" },
  gigantoraptor:  { name: "Gigantoraptor", plan: "ornitho", opts: { crest: true, feathers: true }, size: 1.8, value: 1700, color: "#7a5a8a", color2: "#c05a5a", superRare: true, fact: "A feathery giant as tall as a giraffe's shoulders." },
  carcharodontosaurus: { name: "Carcharodontosaurus", plan: "theropod", size: 1.8, value: 2000, color: "#7a6a5a", color2: "#4a3a2a", superRare: true, fact: "'Shark-toothed lizard': its teeth were shaped like a great white's." },
  concavenator:   { name: "Concavenator", plan: "theropod", opts: { sail: true }, size: 1.3, value: 1800, color: "#8a5a3a", color2: "#d08a3a", superRare: true, fact: "It had a strange little hump on its back." },
  nigersaurus:    { name: "Nigersaurus", plan: "sauropod", size: 1.4, value: 1900, color: "#8a8a6a", color2: "#5a5a3a", superRare: true, fact: "Its mouth was like a vacuum cleaner, with 500 teeth!" },
  regaliceratops: { name: "Regaliceratops", plan: "ceratops", opts: { noseHorn: true }, size: 1.6, value: 2100, color: "#6a7a5a", color2: "#d0a030", superRare: true, fact: "Its frill looked like a king's crown, so it was nicknamed 'Hellboy'." },
  zuul:           { name: "Zuul", plan: "ankylo", size: 1.7, value: 2300, color: "#5a5a4a", color2: "#3a3a2a", superRare: true, fact: "Named after a movie monster, with a spiky club tail." },
  daspletosaurus: { name: "Daspletosaurus", plan: "theropod", size: 1.75, value: 2600, color: "#6a4a3a", color2: "#3a2a1a", superRare: true, fact: "'Frightful lizard': a fierce cousin of T. rex." },

  goldenrex:      { name: "Golden Rex", plan: "theropod", size: 1.8, value: 9000, color: "#c8a040", color2: "#8a6a20", legendary: true,
                    bone: { color: "#f0c040", metal: 0.85, glow: "#6a4a00" }, fact: "A T. rex whose bones turned into shining gold-coloured pyrite!" },
  opalraptor:     { name: "Opal Raptor", plan: "raptor", size: 1.4, value: 8000, color: "#a0d0e0", color2: "#e0a0d0", raptor: true, legendary: true,
                    bone: { color: "#e8f4ff", opal: true, glow: "#304050" }, fact: "Its bones turned into rainbow opal. Every bone shimmers a different colour!" },
  icecrown:       { name: "Ice Crown", plan: "theropod", opts: { crest: true }, size: 1.5, value: 9500, color: "#a0c8e8", color2: "#ffffff", legendary: true,
                    bone: { color: "#bfe8ff", metal: 0.2, glow: "#2a6aa0", see: true }, fact: "A crested hunter frozen in glittering ice for millions of years." },
  jadebrachio:    { name: "Jade Brachiosaurus", plan: "sauropod", size: 1.6, value: 12000, color: "#4a9a6a", color2: "#2a6a4a", legendary: true,
                    bone: { color: "#4ac08a", metal: 0.3, glow: "#0a4a2a" }, fact: "A giant whose bones turned to smooth green jade." },
  moonstego:      { name: "Moonstone Stegosaurus", plan: "stego", size: 1.7, value: 11000, color: "#c8d0e8", color2: "#8090c0", legendary: true,
                    bone: { color: "#e0e8ff", metal: 0.4, glow: "#4a5aa0" }, fact: "Its bones glow softly blue, like moonlight." },
  obsidiangiga:   { name: "Obsidian Giganotosaurus", plan: "theropod", size: 1.8, value: 14000, color: "#2a2228", color2: "#ff5a20", legendary: true,
                    bone: { color: "#2a2228", metal: 0.6, glow: "#c02a00" }, fact: "Black volcanic glass bones with glowing lava cracks!" },
  amberquetz:     { name: "Amber Quetzalcoatlus", plan: "ptero", opts: { bigCrest: true }, size: 1.9, value: 13000, color: "#e0a040", color2: "#c06a20", legendary: true,
                    bone: { color: "#ffb040", metal: 0.1, glow: "#a05000", see: true }, fact: "Trapped in golden amber, every bone glows like honey." },
  rubyspino:      { name: "Ruby Spinosaurus", plan: "theropod", opts: { sail: true, snout: true, longArms: true }, size: 1.7, value: 16000, color: "#c02a3a", color2: "#ff6a6a", legendary: true,
                    bone: { color: "#e0203a", metal: 0.5, glow: "#600010" }, fact: "Its bones turned into deep red ruby crystal." },
  stormallo:      { name: "Storm Allosaurus", plan: "theropod", size: 1.7, value: 17000, color: "#3a4a6a", color2: "#80d0ff", legendary: true,
                    bone: { color: "#a0e0ff", metal: 0.3, glow: "#2a8aff" }, fact: "Struck by lightning long ago, its bones still crackle with blue light." },
  crystaltitan:   { name: "Crystal Titan", plan: "sauropod", size: 1.8, value: 22000, color: "#c0e0ff", color2: "#ffffff", legendary: true,
                    bone: { color: "#d8f0ff", metal: 0.2, glow: "#5aa0e0", see: true }, fact: "A gigantic sauropod made entirely of clear crystal." },
  spirittitan:    { name: "Spirit Titanosaurus", plan: "sauropod", size: 1.8, value: 30000, color: "#a0ffc0", color2: "#ffffff", legendary: true,
                    bone: { color: "#c8ffd8", metal: 0.1, glow: "#30e070", see: true }, fact: "The legend of the Dino Graveyard: bones that glow a ghostly green." },
});
const MORE = {
  badlands: ["kosmoceratops", "goldenrex"], dunes: ["deinocheirus", "opalraptor"], frost: ["yutyrannus", "icecrown"],
  jungle: ["irritator", "jadebrachio"], fern: ["gigantoraptor", "moonstego"], ash: ["carcharodontosaurus", "obsidiangiga"],
  amber: ["concavenator", "amberquetz"], swamp: ["nigersaurus", "rubyspino"], canyon: ["regaliceratops", "stormallo"],
  crystal: ["zuul", "crystaltitan"], graveyard: ["daspletosaurus", "spirittitan"],
};
Object.keys(MORE).forEach(k => SITES[k].species.push(...MORE[k]));

// How rare each dinosaur is
function rarityOf(sp) { return sp.legendary ? "legendary" : sp.superRare ? "super" : sp.rare ? "rare" : "common"; }
const RARITY = {
  common: { weight: 3, label: "", badge: "" },
  rare: { weight: 1, label: "Rare", badge: "⭐" },
  super: { weight: 0.3, label: "Super rare", badge: "✨" },
  legendary: { weight: 0.08, label: "LEGENDARY", badge: "🌟" },
};
