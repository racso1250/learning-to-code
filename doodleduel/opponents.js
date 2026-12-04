// The doodle monsters you battle, one after another.
// Each one is made of pen strokes, just like your own drawing, so the game
// works out their powers in exactly the same way it works out yours.
// Everything is drawn in a 500 by 500 box, with the feet near the bottom.

// ----- Little helpers for drawing shapes out of points -----

// An oval (or part of one, from angle a0 to a1)
function ring(cx, cy, rx, ry, c, w, a0 = 0, a1 = Math.PI * 2) {
  const p = [];
  const len = Math.abs(a1 - a0) * (rx + ry) / 2;
  const n = Math.max(6, Math.ceil(len / 6));
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return { c, w, p };
}

// Straight lines joining a list of points, with extra points in between
function line(pts, c, w) {
  const p = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6));
    for (let j = 1; j <= n; j++) p.push([x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n]);
  }
  return { c, w, p };
}

// A single blob of ink
function dot(x, y, c, w) {
  return { c, w, p: [[x, y]] };
}

// A star with n points
function star(cx, cy, r1, r2, n, c, w) {
  const pts = [];
  for (let i = 0; i <= n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n;
    const r = i % 2 ? r2 : r1;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return line(pts, c, w);
}

// A zigzag from one point to another
function zig(x1, y1, x2, y2, n, amp, c, w) {
  const pts = [];
  for (let i = 0; i <= n * 2; i++) {
    const k = i / (n * 2);
    const up = i % 2 ? -amp : 0;
    pts.push([x1 + (x2 - x1) * k, y1 + (y2 - y1) * k + up]);
  }
  return line(pts, c, w);
}

// Real drawings are never perfect! This makes the lines a little wobbly,
// as if someone drew them by hand.
function handDrawn(strokes, seed) {
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return strokes.map(st => {
    const ph1 = rand() * 6, ph2 = rand() * 6;
    const sx = (rand() - 0.5) * 4, sy = (rand() - 0.5) * 4;
    let d = 0;
    return {
      c: st.c,
      w: st.w,
      p: st.p.map((pt, i) => {
        if (i > 0) d += Math.hypot(pt[0] - st.p[i - 1][0], pt[1] - st.p[i - 1][1]);
        return [pt[0] + sx + Math.sin(d * 0.045 + ph1) * 2.5, pt[1] + sy + Math.cos(d * 0.05 + ph2) * 2.5];
      }),
    };
  });
}

const PI = Math.PI;

// ----- The monsters, from easiest to hardest -----
// mult makes them tougher: more health and harder hits.
const OPPONENTS = [
  {
    name: "Wobbles",
    title: "the slime",
    taunt: "Wobbles wobbles at you in a friendly but very sticky way.",
    mult: 0.75,
    draw: () => [
      ring(250, 340, 120, 100, "green", 9),
      ring(200, 290, 25, 18, "green", 5, PI, PI * 1.6),
      line([[250, 240], [245, 200]], "green", 6),
      dot(245, 192, "green", 18),
      ring(210, 320, 16, 20, "black", 6),
      ring(290, 320, 16, 20, "black", 6),
      dot(214, 326, "black", 12),
      dot(294, 326, "black", 12),
      ring(250, 370, 30, 18, "black", 6, PI * 0.15, PI * 0.85),
      line([[165, 415], [165, 455]], "green", 9),
      line([[330, 420], [330, 450]], "green", 9),
    ],
  },
  {
    name: "Pointy Pete",
    title: "the spiky one",
    taunt: "Pointy Pete is all spikes and no manners. Watch out for those points!",
    mult: 0.9,
    draw: () => [
      star(250, 310, 150, 75, 9, "black", 8),
      ring(215, 300, 14, 14, "black", 5),
      ring(285, 300, 14, 14, "black", 5),
      dot(218, 303, "black", 10),
      dot(282, 303, "black", 10),
      line([[193, 272], [232, 288]], "black", 7),
      line([[307, 272], [268, 288]], "black", 7),
      zig(222, 350, 278, 350, 5, 8, "red", 6),
    ],
  },
  {
    name: "Sizzle",
    title: "the fire lizard",
    taunt: "Sizzle is hot-headed. Really. Their head is actually on fire. Dodge the fireballs!",
    mult: 1.05,
    draw: () => [
      ring(240, 350, 120, 65, "red", 9),
      ring(370, 280, 55, 48, "red", 9),
      line([[122, 350], [80, 330], [60, 290], [75, 258]], "red", 9),
      zig(170, 292, 310, 292, 6, 25, "red", 7),
      line([[180, 408], [175, 462]], "black", 8),
      line([[300, 408], [305, 462]], "black", 8),
      dot(388, 268, "black", 14),
      zig(428, 285, 492, 270, 4, 12, "yellow", 8),
      zig(428, 302, 492, 312, 4, 12, "red", 6),
    ],
  },
  {
    name: "Captain Bubbles",
    title: "the fish",
    taunt: "Captain Bubbles has a bubble shield, so hits don't hurt as much. Keep swinging!",
    mult: 1.2,
    draw: () => [
      ring(250, 320, 130, 85, "blue", 9),
      line([[122, 320], [50, 260], [50, 380], [122, 320]], "blue", 9),
      line([[225, 238], [268, 188], [300, 240]], "blue", 8),
      ring(330, 300, 18, 18, "black", 6),
      dot(334, 302, "black", 14),
      ring(372, 340, 14, 9, "black", 5, 0, PI),
      line([[200, 252], [200, 388]], "green", 8),
      line([[260, 240], [260, 402]], "green", 8),
      ring(420, 240, 12, 12, "blue", 5),
      ring(445, 195, 8, 8, "blue", 4),
      ring(402, 168, 15, 15, "blue", 5),
    ],
  },
  {
    name: "Zappy",
    title: "the lightning kid",
    taunt: "Zappy calls down lightning where you're standing. When the ground glows yellow, MOVE!",
    mult: 1.35,
    draw: () => [
      line([[270, 135], [205, 272], [272, 272], [220, 420]], "yellow", 18),
      ring(275, 110, 40, 40, "yellow", 9),
      dot(262, 105, "black", 10),
      dot(290, 105, "black", 10),
      line([[238, 220], [160, 180]], "black", 7),
      line([[256, 240], [340, 200]], "black", 7),
      line([[220, 420], [190, 465]], "black", 7),
      line([[224, 420], [262, 465]], "black", 7),
      zig(122, 165, 170, 130, 3, 10, "yellow", 6),
      zig(350, 188, 402, 158, 3, 10, "yellow", 6),
    ],
  },
  {
    name: "Mystic Mo",
    title: "the wizard",
    taunt: "Mystic Mo shoots magic stars that follow you. Block them, or swing to pop them!",
    mult: 1.5,
    draw: () => [
      line([[180, 190], [250, 40], [320, 190], [180, 190]], "purple", 9),
      star(250, 140, 18, 8, 5, "yellow", 5),
      ring(250, 225, 48, 40, "black", 6),
      dot(232, 218, "black", 10),
      dot(268, 218, "black", 10),
      line([[210, 245], [228, 322], [250, 272], [272, 322], [290, 245]], "black", 6),
      line([[200, 262], [150, 452], [350, 452], [300, 262]], "purple", 9),
      star(228, 382, 16, 7, 5, "yellow", 5),
      star(290, 342, 12, 5, 5, "yellow", 5),
      line([[338, 332], [420, 252]], "black", 8),
      star(426, 240, 28, 12, 5, "yellow", 7),
    ],
  },
  {
    name: "Robo-Rex",
    title: "the robot dinosaur",
    taunt: "Robo-Rex is built from boxes and bad ideas. Their antenna fizzes with lightning.",
    mult: 1.65,
    draw: () => [
      line([[150, 250], [340, 250], [340, 400], [150, 400], [150, 250]], "black", 9),
      line([[290, 140], [440, 140], [440, 230], [290, 230], [290, 140]], "black", 9),
      line([[312, 230], [312, 250]], "black", 9),
      dot(400, 175, "red", 24),
      zig(300, 215, 430, 215, 6, 10, "black", 5),
      line([[362, 140], [362, 92]], "yellow", 7),
      dot(362, 84, "red", 20),
      line([[180, 280], [262, 280], [262, 352], [180, 352], [180, 280]], "blue", 7),
      dot(302, 290, "yellow", 16),
      dot(302, 332, "green", 16),
      line([[180, 400], [180, 460], [222, 460], [222, 400]], "black", 9),
      line([[270, 400], [270, 460], [312, 460], [312, 400]], "black", 9),
      line([[150, 322], [72, 362], [40, 338]], "black", 9),
      line([[340, 300], [392, 322], [404, 298]], "black", 7),
    ],
  },
  {
    name: "The Scribble King",
    title: "ruler of the notebook",
    taunt: "The Scribble King uses every colour. This is the final battle. Good luck!",
    mult: 1.85,
    draw: () => [
      ring(250, 320, 170, 140, "purple", 16),
      line([[150, 172], [150, 90], [196, 136], [250, 70], [304, 136], [350, 90], [350, 172], [150, 172]], "yellow", 12),
      dot(250, 140, "red", 18),
      dot(196, 156, "blue", 14),
      dot(304, 156, "green", 14),
      ring(200, 290, 25, 30, "black", 8),
      ring(300, 290, 25, 30, "black", 8),
      dot(205, 298, "black", 20),
      dot(295, 298, "black", 20),
      line([[168, 248], [226, 266]], "black", 10),
      line([[332, 248], [274, 266]], "black", 10),
      zig(190, 382, 310, 382, 8, 14, "red", 8),
      line([[82, 270], [36, 252], [80, 310], [34, 326], [86, 360], [46, 392]], "red", 9),
      line([[418, 270], [464, 252], [420, 310], [466, 326], [414, 360], [454, 392]], "red", 9),
      ring(250, 320, 160, 128, "blue", 10, PI * 0.2, PI * 0.8),
      line([[94, 300], [28, 214]], "green", 10),
      line([[406, 300], [472, 214]], "green", 10),
    ],
  },
];

// Make each monster's strokes once, with a hand-drawn wobble
OPPONENTS.forEach((o, i) => {
  o.strokes = handDrawn(o.draw(), 1234 + i * 777);
});
