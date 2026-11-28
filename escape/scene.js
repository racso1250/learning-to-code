// The Puzzle House: the scene.
// Twenty-eight rooms, their furniture, and the pictures on the walls. Everything you can use is
// "hot": it is put on a list, so the game can tell what you are looking at.

// ===== 1. Setting up =====
const canvas = document.getElementById("game");
const testing = location.search.includes("test");
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setClearColor(0x0a0c14);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(66, 1.5, 0.08, 120);
camera.rotation.order = "YXZ";
scene.add(camera);
// Add ?plain to the address to switch shadows off (if the game runs slowly)
const shadows = !location.search.includes("plain");
renderer.shadowMap.enabled = shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

function fit() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== w || size.y !== h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
}

scene.add(new THREE.HemisphereLight(0xfff4e0, 0x4a4038, 0.55));

// ===== 2. Little helpers =====
function paint(colour, glow) {
  return new THREE.MeshPhongMaterial({ color: colour, emissive: glow || 0x000000, shininess: 12, flatShading: true });
}

function bright(colour) {
  return new THREE.MeshBasicMaterial({ color: colour });
}

function piece(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function box(parent, material, w, h, d, x, y, z) {
  return piece(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}

function tube(parent, material, top, bottom, high, x, y, z) {
  return piece(parent, new THREE.CylinderGeometry(top, bottom, high, 14), material, x, y, z);
}

function ball(parent, material, size, x, y, z) {
  return piece(parent, new THREE.SphereGeometry(size, 14, 10), material, x, y, z);
}

// Things you can use. hot(thing, "drawer") puts a model on the list under that name.
const hots = [];
const things = {};
function hot(thing, id) {
  thing.traverse(function (part) { part.userData.hot = id; });
  hots.push(thing);
  things[id] = thing;
  return thing;
}

// Solid things you can't walk through: boxes on the floor, each { x0, z0, x1, z1 }
const solids = [];
function solid(x0, z0, x1, z1) {
  solids.push({ x0: x0, z0: z0, x1: x1, z1: z1 });
}

// ===== 3. Pictures =====
// Notes, paintings and posters are drawn on little canvases. The same picture is used twice:
// on the wall in the 3D room, and big on the screen when you look at it closely.
const pictures = {};
function picture(id, wide, high, draw) {
  const c = document.createElement("canvas");
  c.width = wide;
  c.height = high;
  draw(c.getContext("2d"), wide, high);
  pictures[id] = c;
  return c;
}

function hang(id, wide, high) {
  return new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pictures[id]) }));
}

const HEX = { R: "#d8442e", B: "#4a8ad8", G: "#4aa84a", Y: "#ffd23a" };
function css(colour) {
  return "#" + colour.toString(16).padStart(6, "0");
}

// The bookcase: three shelves of coloured books
picture("books", 480, 420, function (pen, w, h) {
  pen.fillStyle = "#6a4a2a";
  pen.fillRect(0, 0, w, h);
  SHELVES.forEach(function (row, n) {
    const y = 20 + n * 132;
    pen.fillStyle = "#3a2412";
    pen.fillRect(16, y, w - 32, 116);
    pen.fillStyle = "#8a6238";
    pen.fillRect(10, y + 116, w - 20, 12);
    row.split("").forEach(function (letter, m) {
      const tall = 84 + ((m * 7 + n * 5) % 4) * 7;
      const x = 40 + m * 82 + (n % 2) * 14;
      pen.fillStyle = HEX[letter];
      pen.fillRect(x, y + 116 - tall, 58, tall);
      pen.fillStyle = "rgba(0, 0, 0, 0.25)";
      pen.fillRect(x, y + 116 - tall + 12, 58, 6);
      pen.fillRect(x, y + 116 - 20, 58, 6);
    });
  });
});

// The note on the desk
picture("desk", 420, 300, function (pen, w, h) {
  pen.fillStyle = "#fff8e0";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#3a3020";
  pen.font = "italic 30px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("How many of each?", w / 2, 80);
  pen.font = "bold 34px Georgia, serif";
  [["RED", "#d8442e"], ["BLUE", "#4a8ad8"], ["GREEN", "#4aa84a"], ["YELLOW", "#c8a01a"]].forEach(function (word, n) {
    pen.fillStyle = word[1];
    pen.fillText(word[0], 70 + n * 96, 180, 90);
  });
  pen.fillStyle = "#3a3020";
  pen.font = "italic 22px Georgia, serif";
  pen.fillText("(in that order)", w / 2, 240);
});

// A clock face with its two hands. (Used for the painting, and for the grandfather clock.)
function drawClock(pen, cx, cy, size, hour, minute) {
  pen.fillStyle = "#fff8e0";
  pen.strokeStyle = "#3a2412";
  pen.lineWidth = size * 0.07;
  pen.beginPath();
  pen.arc(cx, cy, size, 0, Math.PI * 2);
  pen.fill();
  pen.stroke();
  pen.fillStyle = "#3a2412";
  pen.font = "bold " + Math.round(size * 0.22) + "px Georgia, serif";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  for (let n = 1; n <= 12; n++) pen.fillText(n, cx + Math.sin(n * Math.PI / 6) * size * 0.78, cy - Math.cos(n * Math.PI / 6) * size * 0.78);
  pen.textBaseline = "alphabetic";
  const hand = function (turn, long, wide) {
    pen.lineWidth = wide;
    pen.beginPath();
    pen.moveTo(cx, cy);
    pen.lineTo(cx + Math.sin(turn) * long, cy - Math.cos(turn) * long);
    pen.stroke();
  };
  if (hour !== null) hand((hour % 12 + (minute || 0) / 60) * Math.PI / 6, size * 0.5, size * 0.08);
  if (minute !== null) hand(minute * Math.PI / 30, size * 0.74, size * 0.05);
  pen.beginPath();
  pen.arc(cx, cy, size * 0.07, 0, Math.PI * 2);
  pen.fill();
}

// The painting: a teapot, a cup, and a clock at a quarter past four
picture("painting", 520, 380, function (pen, w, h) {
  pen.fillStyle = "#c89a4a";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#e8dcc0";
  pen.fillRect(22, 22, w - 44, h - 44);
  pen.fillStyle = "#8a5a3a";
  pen.fillRect(22, 262, w - 44, 96);
  // The teapot
  pen.fillStyle = "#4a8ad8";
  pen.beginPath();
  pen.ellipse(170, 222, 82, 62, 0, 0, Math.PI * 2);
  pen.fill();
  pen.fillRect(140, 150, 60, 20);
  pen.beginPath();
  pen.moveTo(246, 210);
  pen.lineTo(300, 170);
  pen.lineTo(290, 232);
  pen.fill();
  pen.lineWidth = 12;
  pen.strokeStyle = "#4a8ad8";
  pen.beginPath();
  pen.arc(86, 220, 34, Math.PI * 0.5, Math.PI * 1.5);
  pen.stroke();
  drawClock(pen, 400, 150, 84, TEA_TIME.hour, TEA_TIME.minute);
});

// Pip's poster: a parrot and a carrot
picture("poster", 420, 480, function (pen, w, h) {
  pen.fillStyle = "#fff4d0";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#3a8a4a";
  pen.beginPath();
  pen.ellipse(150, 200, 70, 100, 0.2, 0, Math.PI * 2);
  pen.fill();
  pen.beginPath();
  pen.arc(170, 96, 52, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#ffd23a";
  pen.beginPath();
  pen.moveTo(214, 86);
  pen.lineTo(262, 108);
  pen.lineTo(212, 122);
  pen.fill();
  pen.fillStyle = "#1a1a1a";
  pen.beginPath();
  pen.arc(186, 86, 8, 0, Math.PI * 2);
  pen.fill();
  // The carrot
  pen.fillStyle = "#ff8a2a";
  pen.beginPath();
  pen.moveTo(290, 190);
  pen.lineTo(350, 210);
  pen.lineTo(300, 330);
  pen.fill();
  pen.fillStyle = "#4aa84a";
  pen.fillRect(306, 160, 10, 40);
  pen.fillRect(322, 166, 10, 38);
  pen.fillStyle = "#3a3020";
  pen.font = "bold 30px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("PIP THE CLOCKWORK PARROT", w / 2, 384, 390);
  pen.font = "italic 21px Georgia, serif";
  pen.fillText("only drinks the colour of a carrot.", w / 2, 420);
  pen.fillText("Mix it, and he gives you a present!", w / 2, 450);
});

// Four birds on a wire: looking up, down, up, up
picture("birds", 560, 300, function (pen, w, h) {
  pen.fillStyle = "#cfe8f4";
  pen.fillRect(0, 0, w, h);
  pen.strokeStyle = "#3a3a44";
  pen.lineWidth = 4;
  pen.beginPath();
  pen.moveTo(0, 190);
  pen.lineTo(w, 190);
  pen.stroke();
  LEVERS.forEach(function (up, n) {
    const x = 90 + n * 128;
    pen.fillStyle = ["#d8442e", "#4a8ad8", "#ffb02a", "#8a5ac8"][n];
    pen.beginPath();
    pen.ellipse(x, 150, 34, 44, 0, 0, Math.PI * 2);
    pen.fill();
    // The head tips right back to look up at the sky, or right down to look at the ground
    const hy = up ? 86 : 196;
    pen.beginPath();
    pen.arc(x + 24, hy, 26, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#ffd23a";
    pen.beginPath();
    pen.moveTo(x + 36, hy + (up ? -22 : 22));
    pen.lineTo(x + 46, hy + (up ? -54 : 54));
    pen.lineTo(x + 14, hy + (up ? -24 : 24));
    pen.fill();
    pen.fillStyle = "#1a1a1a";
    pen.beginPath();
    pen.arc(x + 32, hy + (up ? -4 : 4), 5, 0, Math.PI * 2);
    pen.fill();
  });
  pen.fillStyle = "#3a3020";
  pen.font = "italic 26px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("Do as the birds do.", w / 2, 276);
});

// The music: six coloured notes on five lines
picture("sheet", 560, 280, function (pen, w, h) {
  pen.fillStyle = "#fff8e0";
  pen.fillRect(0, 0, w, h);
  pen.strokeStyle = "#8a8070";
  pen.lineWidth = 2;
  for (let n = 0; n < 5; n++) {
    pen.beginPath();
    pen.moveTo(30, 70 + n * 28);
    pen.lineTo(w - 30, 70 + n * 28);
    pen.stroke();
  }
  TUNE.forEach(function (colour, n) {
    const y = 84 + (CHIMES.indexOf(colour) % 4) * 28;
    pen.fillStyle = css(COLOURS[colour]);
    pen.beginPath();
    pen.ellipse(84 + n * 78, y, 22, 17, -0.3, 0, Math.PI * 2);
    pen.fill();
    pen.fillRect(102 + n * 78, y - 70, 5, 70);
  });
  pen.fillStyle = "#3a3020";
  pen.font = "italic 24px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("The Explorer's Lullaby (play from left to right)", w / 2, 250, 520);
});

// The calendar, with the 9th ringed
picture("calendar", 420, 420, function (pen, w, h) {
  pen.fillStyle = "#ffffff";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#d8442e";
  pen.fillRect(0, 0, w, 76);
  pen.fillStyle = "#ffffff";
  pen.font = "bold 40px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("JUNE", w / 2, 54);
  pen.fillStyle = "#3a3020";
  pen.font = "26px Georgia, serif";
  for (let day = 1; day <= 30; day++) {
    const x = 42 + ((day - 1) % 7) * 56;
    const y = 126 + Math.floor((day - 1) / 7) * 62;
    pen.fillText(day, x, y);
    if (day === Number(SAFE_CODE[1])) {
      pen.strokeStyle = "#d8442e";
      pen.lineWidth = 5;
      pen.beginPath();
      pen.arc(x, y - 9, 26, 0, Math.PI * 2);
      pen.stroke();
    }
  }
});

// What you see through the telescope: a lighthouse with a big number on it
picture("lighthouse", 480, 480, function (pen, w, h) {
  pen.fillStyle = "#0a1430";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#ffffff";
  for (let n = 0; n < 40; n++) pen.fillRect((n * 97) % w, (n * 61) % 250, 3, 3);
  pen.fillStyle = "#12284a";
  pen.fillRect(0, 380, w, 100);
  pen.fillStyle = "#3a3a44";
  pen.fillRect(150, 400, 180, 30);
  pen.fillStyle = "#f4f4f4";
  pen.beginPath();
  pen.moveTo(196, 400);
  pen.lineTo(214, 150);
  pen.lineTo(266, 150);
  pen.lineTo(284, 400);
  pen.fill();
  pen.fillStyle = "#d8442e";
  pen.fillRect(206, 250, 68, 36);
  pen.fillRect(200, 330, 80, 36);
  pen.fillStyle = "#ffe14a";
  pen.fillRect(212, 110, 56, 40);
  pen.fillStyle = "rgba(255, 225, 74, 0.25)";
  pen.beginPath();
  pen.moveTo(240, 130);
  pen.lineTo(0, 60);
  pen.lineTo(0, 190);
  pen.fill();
  pen.fillStyle = "#3a3a44";
  pen.beginPath();
  pen.moveTo(200, 110);
  pen.lineTo(240, 76);
  pen.lineTo(280, 110);
  pen.fill();
  pen.fillStyle = "#1a1a1a";
  pen.font = "bold 62px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText(SAFE_CODE[0], 240, 226);
  // The round edge of the telescope
  pen.strokeStyle = "#000000";
  pen.lineWidth = 120;
  pen.beginPath();
  pen.arc(240, 240, 296, 0, Math.PI * 2);
  pen.stroke();
});

// The recipe card in the kitchen
picture("recipe", 420, 420, function (pen, w, h) {
  pen.fillStyle = "#fff8e0";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "#c83a5a";
  pen.beginPath();
  pen.arc(60, 50, 26, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#3a3020";
  pen.textAlign = "center";
  pen.font = "bold 28px Georgia, serif";
  pen.fillText("CAPTAIN FINCH'S", w / 2 + 20, 50);
  pen.fillText("PANCAKES", w / 2 + 20, 86);
  pen.font = "26px Georgia, serif";
  RECIPE.forEach(function (thing, n) {
    pen.fillText(["First the ", "Then the ", "Then the ", "Last of all, the "][n] + thing.toUpperCase(), w / 2, 160 + n * 52);
  });
  pen.font = "italic 20px Georgia, serif";
  pen.fillText("(Never salt. I learnt that the hard way.)", w / 2, 388);
});

// The stained-glass window in the greenhouse: four coloured panes
picture("glass", 560, 340, function (pen, w, h) {
  pen.fillStyle = "#2a2a30";
  pen.fillRect(0, 0, w, h);
  GLASS.forEach(function (colour, n) {
    pen.fillStyle = css(COLOURS[colour]);
    pen.fillRect(22 + n * 132, 22, 120, h - 44);
    pen.fillStyle = "rgba(255, 255, 255, 0.35)";
    pen.beginPath();
    pen.arc(82 + n * 132, 120, 40, 0, Math.PI * 2);
    pen.fill();
    pen.fillRect(40 + n * 132, 210, 84, 12);
    pen.fillRect(40 + n * 132, 240, 84, 12);
  });
});

// The treasure map in the map room: a dotted path of steps from the X
picture("map", 520, 420, function (pen, w, h) {
  pen.fillStyle = "#e8d0a0";
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = "rgba(120, 90, 40, 0.3)";
  for (let n = 0; n < 12; n++) pen.fillRect((n * 83) % w, (n * 57) % h, 60, 5);
  // A compass in the corner, so you know which way is north
  pen.fillStyle = "#3a3020";
  pen.font = "bold 24px Georgia, serif";
  pen.textAlign = "center";
  pen.fillText("N", 460, 46);
  pen.fillText("S", 460, 126);
  pen.fillText("E", 500, 86);
  pen.fillText("W", 420, 86);
  pen.fillRect(458, 54, 4, 46);
  pen.fillRect(434, 76, 52, 4);
  let x = 130;
  let y = 290;
  pen.font = "bold 44px Georgia, serif";
  pen.fillStyle = "#d8442e";
  pen.fillText("X", x, y + 16);
  pen.strokeStyle = "#3a3020";
  pen.lineWidth = 6;
  pen.setLineDash([12, 10]);
  PATH.forEach(function (way, n) {
    const nx = x + { N: 0, S: 0, E: 90, W: -90 }[way];
    const ny = y + { N: -90, S: 90, E: 0, W: 0 }[way];
    // (Each step is nudged a little, so a step back does not hide the step before it)
    pen.beginPath();
    pen.moveTo(x + n * 3, y + n * 3);
    pen.lineTo(nx + n * 3, ny + n * 3);
    pen.stroke();
    pen.fillStyle = "#3a3020";
    pen.font = "bold 22px Georgia, serif";
    pen.fillText(n + 1, (x + nx) / 2 + n * 3 + (way === "N" || way === "S" ? 18 : 0), (y + ny) / 2 + n * 3 + (way === "E" || way === "W" ? -12 : 8));
    x = nx;
    y = ny;
  });
  pen.setLineDash([]);
  pen.fillStyle = "#ffd23a";
  pen.beginPath();
  pen.arc(x + 18, y + 18, 16, 0, Math.PI * 2);
  pen.fill();
});

// The note in the bedroom, in mirror writing. And the same note, seen in the mirror.
function drawMirrorNote(pen, w, h, flipped) {
  pen.fillStyle = "#fff8e0";
  pen.fillRect(0, 0, w, h);
  pen.save();
  if (flipped) {
    pen.translate(w, 0);
    pen.scale(-1, 1);
  }
  pen.fillStyle = "#3a3020";
  pen.textAlign = "center";
  pen.font = "italic 30px Georgia, serif";
  pen.fillText("The wardrobe opens with", w / 2, 110);
  pen.font = "bold 80px Georgia, serif";
  pen.fillText(MIRROR_CODE.split("").join(" "), w / 2, 220);
  pen.restore();
}
picture("mirrornote", 480, 300, function (pen, w, h) { drawMirrorNote(pen, w, h, true); });
picture("mirror", 480, 300, function (pen, w, h) { drawMirrorNote(pen, w, h, false); });

// ===== 4. The rooms =====
const doors = {};            // every door: { hinge (a group that swings), open }
// One lamp lights whichever room you are in. (A lamp in every room, all casting shadows, would be very slow.)
const roomLight = new THREE.PointLight(0xffe0a8, 0.9, 18);
roomLight.castShadow = shadows;
roomLight.shadow.mapSize.set(1024, 1024);
scene.add(roomLight);

function makeRoom(n) {
  const room = ROOMS[n];
  const x0 = roomX(n);
  const mx = x0 + ROOM_WIDE / 2;
  const mz = ROOM_DEEP / 2;
  const wall = paint(room.walls);
  box(scene, paint(room.floor), ROOM_WIDE, 0.2, ROOM_DEEP, mx, -0.1, mz);
  box(scene, paint(0xf0e8d8), ROOM_WIDE, 0.2, ROOM_DEEP, mx, ROOM_HIGH + 0.1, mz);
  box(scene, wall, ROOM_WIDE + WALL * 2, ROOM_HIGH, WALL, mx, ROOM_HIGH / 2, -WALL / 2);
  box(scene, wall, ROOM_WIDE + WALL * 2, ROOM_HIGH, WALL, mx, ROOM_HIGH / 2, ROOM_DEEP + WALL / 2);
  // The east wall has a doorway in the middle. (The first room also needs a west wall.)
  if (n === 0) box(scene, wall, WALL, ROOM_HIGH, ROOM_DEEP, x0 - WALL / 2, ROOM_HIGH / 2, mz);
  const ex = x0 + ROOM_WIDE + WALL / 2;
  box(scene, wall, WALL, ROOM_HIGH, 2.9, ex, ROOM_HIGH / 2, 1.45);
  box(scene, wall, WALL, ROOM_HIGH, 2.9, ex, ROOM_HIGH / 2, ROOM_DEEP - 1.45);
  box(scene, wall, WALL, ROOM_HIGH - 2.2, 1.2, ex, 2.2 + (ROOM_HIGH - 2.2) / 2, mz);
  // A skirting board, and a lamp hanging from the ceiling
  const trim = paint(0x5a3a1a);
  box(scene, trim, ROOM_WIDE, 0.16, 0.04, mx, 0.08, 0.02);
  box(scene, trim, ROOM_WIDE, 0.16, 0.04, mx, 0.08, ROOM_DEEP - 0.02);
  tube(scene, paint(0x3a3a44), 0.02, 0.02, 0.5, mx, ROOM_HIGH - 0.25, mz);
  tube(scene, bright(room.lamp), 0.12, 0.3, 0.26, mx, ROOM_HIGH - 0.6, mz).castShadow = false;
  // The door in the east wall. It swings on a hinge at its north edge.
  const hinge = new THREE.Group();
  hinge.position.set(ex, 0, mz - 0.6);
  const last = n === ROOMS.length - 1;       // the last door of all is the big red front door
  box(hinge, paint(last ? 0x8a2a2a : 0x6a4a2a), 0.1, 2.2, 1.2, 0, 1.1, 0.6);
  ball(hinge, paint(0xffd23a), 0.06, -0.1, 1.05, 1.05);
  for (const y of [0.55, 1.6]) box(hinge, paint(last ? 0x6a1a1a : 0x5a3a1a), 0.12, 0.7, 0.8, 0, y, 0.6);
  scene.add(hinge);
  const id = last ? "exit" : "door" + (n + 1);
  hot(hinge, id);
  doors[id] = { hinge: hinge, open: false };
}
for (let n = 0; n < ROOMS.length; n++) makeRoom(n);

// A picture in a frame on the north wall (z = 0), the south wall, or the west wall of a room
function frame(id, wide, high, x, y, z, turn) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = turn;
  box(g, paint(0x5a3a1a), wide + 0.12, high + 0.12, 0.04, 0, 0, -0.02);
  const face = hang(id, wide, high);
  face.position.z = 0.005;
  g.add(face);
  scene.add(g);
  return hot(g, id);
}

// ----- Room 1: the study -----
(function () {
  const wood = paint(0x7a4a2a);
  const dark = paint(0x5a3a1a);
  // A rug, and an armchair
  box(scene, paint(0x8a2a3a), 4, 0.02, 2.6, 4.5, 0.01, 3.9).castShadow = false;
  box(scene, paint(0xc8a04a), 3.6, 0.025, 2.2, 4.5, 0.012, 3.9).castShadow = false;
  const chair = new THREE.Group();
  chair.position.set(6.3, 0, 5.4);
  chair.rotation.y = -2.4;
  box(chair, paint(0x4a6a3a), 0.9, 0.4, 0.8, 0, 0.3, 0);
  box(chair, paint(0x4a6a3a), 0.9, 0.9, 0.2, 0, 0.75, -0.4);
  for (const s of [-1, 1]) box(chair, paint(0x3a5a2e), 0.18, 0.3, 0.8, s * 0.45, 0.6, 0);
  scene.add(chair);
  solid(5.8, 4.9, 6.8, 5.9);
  // The desk, with a drawer, a lamp and a note
  box(scene, wood, 2.2, 0.08, 0.9, 4.5, 0.82, 0.55);
  for (const x of [3.5, 5.5]) box(scene, dark, 0.12, 0.8, 0.8, x, 0.4, 0.55);
  const drawer = new THREE.Group();
  drawer.position.set(4.5, 0.62, 0.95);
  box(drawer, dark, 1.2, 0.26, 0.1, 0, 0, 0);
  ball(drawer, paint(0xffd23a), 0.045, 0, 0, 0.07);
  for (let n = 0; n < 4; n++) box(drawer, bright(0xf4ecd8), 0.09, 0.1, 0.02, -0.2 + n * 0.13, 0.03, 0.06);
  scene.add(drawer);
  hot(drawer, "drawer");
  const note = hang("desk", 0.42, 0.3);
  note.rotation.x = -Math.PI / 2;
  note.position.set(4, 0.865, 0.6);
  scene.add(note);
  hot(note, "desk");
  tube(scene, paint(0x3a3a44), 0.03, 0.09, 0.4, 5.3, 1.06, 0.4);
  tube(scene, bright(0xffe9a0), 0.1, 0.18, 0.2, 5.3, 1.32, 0.4).castShadow = false;
  solid(3.3, 0, 5.7, 1.05);
  // The bookcase on the west wall
  const shelf = new THREE.Group();
  shelf.position.set(0.28, 0, 3.5);
  box(shelf, dark, 0.5, 2.3, 2.7, 0, 1.15, 0);
  const face = hang("books", 2.5, 2.1);
  face.rotation.y = Math.PI / 2;
  face.position.set(0.26, 1.16, 0);
  shelf.add(face);
  scene.add(shelf);
  hot(shelf, "books");
  solid(0, 2.1, 0.6, 4.9);
  // A little locked cabinet on the wall beside it
  const cabinet = new THREE.Group();
  cabinet.position.set(0.2, 1.5, 5.9);
  box(cabinet, wood, 0.34, 0.7, 0.8, 0, 0, 0);
  things.cabinetDoor = box(cabinet, dark, 0.04, 0.6, 0.7, 0.18, 0, 0);
  ball(cabinet, paint(0xffd23a), 0.035, 0.22, 0, 0.25);
  scene.add(cabinet);
  hot(cabinet, "cabinet");
  // The painting and the letter
  frame("painting", 1.5, 1.1, 7.2, 1.7, 0.03, 0);
  // The grandfather clock in the corner. Its face is a picture that is drawn again when the hands move.
  const clock = new THREE.Group();
  clock.position.set(8.2, 0, 6.5);
  clock.rotation.y = Math.PI;
  box(clock, wood, 0.7, 2.4, 0.45, 0, 1.2, 0);
  box(clock, dark, 0.8, 0.14, 0.52, 0, 2.46, 0);
  picture("clockface", 256, 256, function (pen) { drawClock(pen, 128, 128, 112, 10, null); });
  things.clockFace = hang("clockface", 0.56, 0.56);
  things.clockFace.position.set(0, 1.95, 0.24);
  clock.add(things.clockFace);
  things.pendulum = new THREE.Group();
  things.pendulum.position.set(0, 1.5, 0.24);
  tube(things.pendulum, paint(0xffd23a), 0.012, 0.012, 0.7, 0, -0.35, 0);
  tube(things.pendulum, paint(0xffd23a), 0.09, 0.09, 0.02, 0, -0.72, 0).rotation.x = Math.PI / 2;
  clock.add(things.pendulum);
  things.clockHatch = box(clock, dark, 0.5, 0.36, 0.04, 0, 0.3, 0.24);
  scene.add(clock);
  hot(clock, "clock");
  solid(7.7, 6.1, 8.7, 7);
  // A globe on a stand
  const globe = new THREE.Group();
  globe.position.set(1.6, 0, 1.2);
  tube(globe, dark, 0.04, 0.2, 0.9, 0, 0.45, 0);
  things.globeBall = ball(globe, paint(0x4a8ad8), 0.32, 0, 1.2, 0);
  for (let n = 0; n < 5; n++) ball(things.globeBall, paint(0x4aa84a), 0.14, Math.cos(n * 1.4) * 0.24, Math.sin(n * 2.2) * 0.2, Math.sin(n * 1.4) * 0.24);
  scene.add(globe);
  hot(globe, "globe");
  solid(1.25, 0.85, 1.95, 1.55);
})();

// ----- Room 2: the laboratory -----
(function () {
  const x0 = roomX(1);
  const steel = paint(0xa8b4c0);
  const dark = paint(0x4a5a6a);
  // The workbench along the north wall, with three flasks of paint and a mixing bowl
  box(scene, steel, 4.4, 0.08, 0.9, x0 + 3.6, 0.9, 0.5);
  box(scene, dark, 4.2, 0.86, 0.8, x0 + 3.6, 0.43, 0.5);
  solid(x0 + 1.3, 0, x0 + 5.9, 1.05);
  const flasks = new THREE.Group();
  flasks.position.set(x0 + 2.6, 0.94, 0.5);
  ["red", "yellow", "blue"].forEach(function (colour, n) {
    tube(flasks, new THREE.MeshPhongMaterial({ color: COLOURS[colour], transparent: true, opacity: 0.85, shininess: 90 }), 0.05, 0.14, 0.3, n * 0.36, 0.15, 0);
    tube(flasks, paint(0xd8e4ec), 0.045, 0.045, 0.12, n * 0.36, 0.36, 0);
  });
  tube(flasks, paint(0xf4f4f4), 0.2, 0.12, 0.16, 1.3, 0.08, 0.05);
  things.bowlPaint = tube(flasks, bright(0xf4f4f4), 0.17, 0.17, 0.02, 1.3, 0.15, 0.05);
  scene.add(flasks);
  hot(flasks, "flasks");
  // Brass weights at the other end of the bench
  const weights = new THREE.Group();
  weights.position.set(x0 + 5, 0.94, 0.5);
  things.weightModels = [1, 3, 4].map(function (kg, n) {
    return tube(weights, paint(0xd8a83a), 0.05 + kg * 0.012, 0.06 + kg * 0.014, 0.08 + kg * 0.025, n * 0.24, 0.04 + kg * 0.0125, 0);
  });
  scene.add(weights);
  hot(weights, "weights");
  frame("poster", 1.1, 1.25, x0 + 3.6, 1.95, 0.03, 0);
  // Pip the clockwork parrot, on a perch with a little cup
  const pip = new THREE.Group();
  pip.position.set(x0 + 7.4, 0, 0.9);
  tube(pip, dark, 0.04, 0.25, 1.3, 0, 0.65, 0);
  box(pip, dark, 0.7, 0.05, 0.05, 0, 1.3, 0);
  tube(pip, paint(0xd8e4ec), 0.09, 0.06, 0.1, 0.32, 1.37, 0);
  things.pipBody = new THREE.Group();
  things.pipBody.position.set(-0.1, 1.33, 0);
  const green = paint(0x3aa84a);
  ball(things.pipBody, green, 0.16, 0, 0.2, 0).scale.set(0.9, 1.3, 0.9);
  ball(things.pipBody, green, 0.12, 0, 0.44, 0.03);
  piece(things.pipBody, new THREE.ConeGeometry(0.05, 0.14, 6), paint(0xffd23a), 0, 0.42, 0.16).rotation.x = Math.PI / 2 + 0.4;
  for (const s of [-1, 1]) ball(things.pipBody, bright(0x1a1a1a), 0.02, s * 0.07, 0.48, 0.1);
  piece(things.pipBody, new THREE.ConeGeometry(0.07, 0.4, 5), paint(0xd8442e), 0, 0, -0.16).rotation.x = -2.5;
  tube(things.pipBody, paint(0xd8a83a), 0.03, 0.03, 0.08, 0, 0.2, -0.16).rotation.x = Math.PI / 2;
  pip.add(things.pipBody);
  scene.add(pip);
  hot(pip, "parrot");
  solid(x0 + 7, 0.5, x0 + 7.8, 1.3);
  // The scales, on a table by the south wall: a golden idol sits in the left pan
  box(scene, steel, 1.8, 0.08, 0.8, x0 + 2.6, 0.8, 6.5);
  box(scene, dark, 1.6, 0.76, 0.7, x0 + 2.6, 0.38, 6.5);
  solid(x0 + 1.6, 6, x0 + 3.6, 7);
  const scales = new THREE.Group();
  scales.position.set(x0 + 2.6, 0.84, 6.5);
  tube(scales, paint(0xd8a83a), 0.03, 0.12, 0.7, 0, 0.35, 0);
  things.beam = new THREE.Group();
  things.beam.position.y = 0.7;
  box(things.beam, paint(0xd8a83a), 1.2, 0.04, 0.04, 0, 0, 0);
  for (const s of [-1, 1]) {
    tube(things.beam, paint(0x8a8a90), 0.006, 0.006, 0.4, s * 0.56, -0.2, 0);
    tube(things.beam, paint(0xd8a83a), 0.2, 0.12, 0.04, s * 0.56, -0.4, 0);
  }
  ball(things.beam, new THREE.MeshPhongMaterial({ color: 0xffd23a, shininess: 100 }), 0.1, 0.56, -0.26, 0).scale.set(1, 1.5, 1);
  things.panWeights = WEIGHTS.map(function (kg, n) {
    const w = tube(things.beam, paint(0xd8a83a), 0.03 + kg * 0.006, 0.04 + kg * 0.006, 0.05 + kg * 0.012, -0.56 + (n % 2 ? 0.07 : -0.07), -0.35, n < 2 ? -0.06 : 0.07);
    w.visible = false;
    return w;
  });
  scales.add(things.beam);
  scales.rotation.y = Math.PI;
  scene.add(scales);
  hot(scales, "scales");
  // A cupboard that springs open when the scales balance
  const cupboard = new THREE.Group();
  cupboard.position.set(x0 + 6, 0, 6.6);
  box(cupboard, dark, 1, 1.6, 0.6, 0, 0.8, 0);
  things.cupboardDoor = new THREE.Group();
  things.cupboardDoor.position.set(-0.5, 0.8, -0.32);
  box(things.cupboardDoor, steel, 1, 1.5, 0.04, 0.5, 0, 0);
  cupboard.add(things.cupboardDoor);
  things.handle = tube(cupboard, paint(0xd8442e), 0.03, 0.03, 0.5, 0, 0.9, -0.15);
  things.handle.rotation.z = 0.5;
  things.handle.visible = false;
  scene.add(cupboard);
  hot(cupboard, "cupboard");
  solid(x0 + 5.4, 6.2, x0 + 6.6, 7);
  // The birds picture on the south wall, and the panel of four levers beside the east door
  frame("birds", 1.6, 0.86, x0 + 7.6, 1.75, ROOM_DEEP - 0.03, Math.PI);
  const panel = new THREE.Group();
  panel.position.set(x0 + ROOM_WIDE - 0.06, 1.4, 2.1);
  box(panel, dark, 0.08, 0.7, 1.1, 0, 0, 0);
  things.leverModels = [0, 1, 2, 3].map(function (n) {
    const lever = new THREE.Group();
    lever.position.set(-0.05, 0, -0.39 + n * 0.26);
    tube(lever, paint(0xd8442e), 0.02, 0.02, 0.26, -0.1, 0, 0).rotation.z = Math.PI / 2;
    ball(lever, paint(0xd8442e), 0.04, -0.23, 0, 0);
    panel.add(lever);
    return lever;
  });
  things.leverModels[3].visible = false;       // the fourth handle is missing, until you find it
  things.panelLight = ball(panel, bright(0xff3a2a), 0.05, -0.05, 0.27, 0);
  scene.add(panel);
  hot(panel, "levers");
})();

// ----- Room 3: the kitchen -----
(function () {
  const x0 = roomX(2);
  const white = paint(0xf4f4f4);
  const wood = paint(0xa8763e);
  // A fridge, a long counter with five jars, and a big pot on the stove
  box(scene, white, 0.9, 1.9, 0.8, x0 + 0.9, 0.95, 0.5);
  box(scene, paint(0xc8d0d8), 0.06, 0.5, 0.04, x0 + 1.25, 1.2, 0.92);
  solid(x0 + 0.3, 0, x0 + 1.5, 1.05);
  frame("recipe", 0.9, 0.9, x0 + 2.4, 1.75, 0.03, 0);
  box(scene, wood, 4.2, 0.08, 0.9, x0 + 5.6, 0.9, 0.5);
  box(scene, white, 4, 0.86, 0.8, x0 + 5.6, 0.43, 0.5);
  solid(x0 + 3.4, 0, x0 + 7.8, 1.05);
  const jars = new THREE.Group();
  jars.position.set(x0 + 4, 0.94, 0.5);
  JARS.forEach(function (name, n) {
    tube(jars, paint(JAR_COLOURS[name]), 0.1, 0.1, 0.26, n * 0.36, 0.13, 0);
    tube(jars, paint(0x8a5a2e), 0.11, 0.11, 0.04, n * 0.36, 0.28, 0);
  });
  // The stove and the pot
  box(jars, paint(0x3a3a44), 0.9, 0.04, 0.7, 2.6, 0.02, 0);
  tube(jars, paint(0xd8442e), 0.3, 0.26, 0.34, 2.6, 0.21, 0);
  things.potMix = tube(jars, bright(0xf4e4c0), 0.27, 0.27, 0.02, 2.6, 0.36, 0);
  scene.add(jars);
  hot(jars, "jars");
  // A table and two stools
  tube(scene, wood, 0.8, 0.8, 0.06, x0 + 4.5, 0.78, 4.6);
  tube(scene, wood, 0.08, 0.3, 0.76, x0 + 4.5, 0.38, 4.6);
  solid(x0 + 3.8, 3.9, x0 + 5.2, 5.3);
  for (const s of [-1, 1]) tube(scene, paint(0xd8442e), 0.2, 0.2, 0.5, x0 + 4.5 + s * 1.3, 0.25, 4.6);
})();

// ----- Room 4: the greenhouse -----
(function () {
  const x0 = roomX(3);
  frame("glass", 2.4, 1.45, x0 + 4.5, 1.8, 0.03, 0);
  // Pots of plants along the walls
  for (let n = 0; n < 7; n++) {
    const px = x0 + 0.8 + n * 1.2;
    const pz = n % 2 ? 6.4 : 0.6;
    if (pz < 1 && px > x0 + 3 && px < x0 + 6) continue;
    tube(scene, paint(0xc8743a), 0.28, 0.2, 0.4, px, 0.2, pz);
    for (let m = 0; m < 4; m++) ball(scene, paint([0x3fa84a, 0x4ab85a, 0x349a40][m % 3]), 0.3, px + Math.cos(m * 1.6) * 0.16, 0.62 + m * 0.2, pz + Math.sin(m * 1.6) * 0.16).scale.set(1, 1.3, 1);
    ball(scene, paint([0xff5a8a, 0xffd23a, 0xc87aff, 0xff8a3a][n % 4]), 0.12, px, 1.5, pz);
    solid(px - 0.35, pz - 0.35, px + 0.35, pz + 0.35);
  }
  // A little fountain in the middle
  tube(scene, paint(0xb8b8b0), 0.9, 1, 0.4, x0 + 4.5, 0.2, 3.9);
  tube(scene, new THREE.MeshPhongMaterial({ color: 0x5ac8ff, shininess: 120 }), 0.78, 0.78, 0.04, x0 + 4.5, 0.42, 3.9);
  solid(x0 + 3.5, 2.9, x0 + 5.5, 4.9);
  // The colour lock beside the door: four dials that each show a colour
  const lock = new THREE.Group();
  lock.position.set(x0 + ROOM_WIDE - 0.06, 1.4, 2.1);
  box(lock, paint(0x4a5a6a), 0.08, 0.5, 1.1, 0, 0, 0);
  things.dialModels = [0, 1, 2, 3].map(function (n) {
    const dial = tube(lock, bright(COLOURS.red), 0.1, 0.1, 0.04, -0.06, 0, -0.39 + n * 0.26);
    dial.rotation.z = Math.PI / 2;
    return dial;
  });
  scene.add(lock);
  hot(lock, "colourlock");
})();

// ----- Room 5: the map room -----
(function () {
  const x0 = roomX(4);
  const wood = paint(0x6a4a2a);
  frame("map", 1.7, 1.37, x0 + 4.5, 1.8, 0.03, 0);
  // A brass compass on a stone pedestal, in the middle of the room
  const compass = new THREE.Group();
  compass.position.set(x0 + 4.5, 0, 3.8);
  tube(compass, paint(0xb8b8b0), 0.35, 0.45, 0.9, 0, 0.45, 0);
  tube(compass, paint(0xd8a83a), 0.42, 0.42, 0.06, 0, 0.93, 0);
  things.needle = box(compass, paint(0xd8442e), 0.06, 0.02, 0.6, 0, 0.98, 0);
  scene.add(compass);
  hot(compass, "compass");
  solid(x0 + 4, 3.3, x0 + 5, 4.3);
  // Shelves of rolled-up maps, and a model ship
  box(scene, wood, 2.4, 2, 0.4, x0 + 1.5, 1, 6.75);
  for (let n = 0; n < 9; n++) tube(scene, paint(0xe8d0a0), 0.07, 0.07, 0.36, x0 + 0.6 + (n % 5) * 0.45, 0.6 + Math.floor(n / 5) * 0.7, 6.6).rotation.x = Math.PI / 2;
  solid(x0 + 0.3, 6.4, x0 + 2.7, 7);
  box(scene, wood, 1.2, 0.8, 0.6, x0 + 7.6, 0.4, 6.5);
  box(scene, paint(0x8a5a2e), 0.8, 0.16, 0.24, x0 + 7.6, 0.9, 6.5);
  tube(scene, wood, 0.015, 0.015, 0.6, x0 + 7.6, 1.26, 6.5);
  box(scene, paint(0xf4f4f4), 0.4, 0.34, 0.02, x0 + 7.6, 1.3, 6.5);
  solid(x0 + 7, 6.1, x0 + 8.2, 7);
})();

// ----- Room 6: the games room -----
(function () {
  const x0 = roomX(5);
  // A card table, with twelve cards laid face down
  const table = new THREE.Group();
  table.position.set(x0 + 4.5, 0, 3.6);
  box(table, paint(0x2f6a3a), 2, 0.08, 1.4, 0, 0.82, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(table, paint(0x5a3a1a), 0.1, 0.8, 0.1, sx * 0.9, 0.4, sz * 0.6);
  for (let n = 0; n < 12; n++) box(table, paint(0xd8442e), 0.2, 0.01, 0.28, -0.66 + (n % 6) * 0.264, 0.87, -0.2 + Math.floor(n / 6) * 0.4);
  scene.add(table);
  hot(table, "cards");
  solid(x0 + 3.4, 2.8, x0 + 5.6, 4.4);
  // A dartboard, and a tower of toy blocks
  tube(scene, paint(0x2a2a30), 0.45, 0.45, 0.04, x0 + 2, 1.7, 0.04).rotation.x = Math.PI / 2;
  tube(scene, paint(0xf4ecd8), 0.33, 0.33, 0.045, x0 + 2, 1.7, 0.04).rotation.x = Math.PI / 2;
  tube(scene, paint(0xd8442e), 0.1, 0.1, 0.05, x0 + 2, 1.7, 0.04).rotation.x = Math.PI / 2;
  for (let n = 0; n < 5; n++) box(scene, paint([0xd8442e, 0xffd23a, 0x4a8ad8, 0x4aa84a, 0x9a5ac8][n]), 0.4, 0.4, 0.4, x0 + 7.4 + (n % 2) * 0.1, 0.2 + n * 0.4, 6.2).rotation.y = n * 0.3;
  solid(x0 + 7, 5.8, x0 + 8, 6.6);
})();

// ----- Room 7: the bedroom -----
(function () {
  const x0 = roomX(6);
  const wood = paint(0x8a5a2e);
  // The bed, with a note on the pillow
  box(scene, wood, 1.6, 0.4, 2.3, x0 + 2, 0.2, 1.3);
  box(scene, paint(0x4a8ad8), 1.5, 0.2, 1.6, x0 + 2, 0.5, 1.6);
  box(scene, paint(0xffffff), 1.1, 0.16, 0.5, x0 + 2, 0.52, 0.5);
  box(scene, wood, 1.6, 1, 0.12, x0 + 2, 0.5, 0.12);
  solid(x0 + 1.1, 0, x0 + 2.9, 2.5);
  const note = hang("mirrornote", 0.4, 0.25);
  note.rotation.x = -Math.PI / 2;
  note.position.set(x0 + 2, 0.61, 0.52);
  scene.add(note);
  hot(note, "mirrornote");
  // A mirror in a gold frame on the south wall
  const mirror = new THREE.Group();
  mirror.position.set(x0 + 2.4, 1.6, ROOM_DEEP - 0.04);
  box(mirror, paint(0xd8a83a), 1, 1.5, 0.05, 0, 0, 0);
  box(mirror, new THREE.MeshPhongMaterial({ color: 0xcfe8f4, shininess: 140, specular: 0xffffff }), 0.84, 1.34, 0.02, 0, 0, -0.03);
  scene.add(mirror);
  hot(mirror, "mirror");
  // The wardrobe, with a number lock
  const wardrobe = new THREE.Group();
  wardrobe.position.set(x0 + 6.6, 0, 0.45);
  box(wardrobe, wood, 1.6, 2.2, 0.7, 0, 1.1, 0);
  things.wardrobeDoor = new THREE.Group();
  things.wardrobeDoor.position.set(-0.8, 1.1, 0.36);
  box(things.wardrobeDoor, paint(0x7a4a2a), 1.56, 2.1, 0.05, 0.78, 0, 0);
  for (let n = 0; n < 3; n++) box(things.wardrobeDoor, bright(0xf4ecd8), 0.1, 0.12, 0.02, 0.62 + n * 0.14, 0.1, 0.04);
  wardrobe.add(things.wardrobeDoor);
  things.silverKey = box(wardrobe, paint(0xd8e4ec), 0.3, 0.04, 0.1, 0, 0.5, 0.1);
  scene.add(wardrobe);
  hot(wardrobe, "wardrobe");
  solid(x0 + 5.7, 0, x0 + 7.5, 0.95);
  // A rug and a toy box
  box(scene, paint(0xff8ab8), 2.6, 0.02, 1.8, x0 + 5, 0.01, 4.4).castShadow = false;
  box(scene, paint(0xffd23a), 0.9, 0.5, 0.6, x0 + 7.8, 0.25, 6.4);
  solid(x0 + 7.3, 6, x0 + 8.3, 6.8);
})();

// ----- Room 8: the cellar -----
(function () {
  const x0 = roomX(7);
  // Three big barrels, each with a riddle chalked on it
  const barrels = new THREE.Group();
  barrels.position.set(x0 + 4.5, 0, 0.75);
  for (let n = 0; n < 3; n++) {
    tube(barrels, paint(0x8a5a2e), 0.5, 0.5, 1.2, -1.6 + n * 1.6, 0.6, 0);
    for (const y of [0.25, 0.95]) tube(barrels, paint(0x3a3a44), 0.52, 0.52, 0.06, -1.6 + n * 1.6, y, 0);
    box(barrels, bright(0xf4f4f4), 0.3, 0.3, 0.02, -1.6 + n * 1.6, 0.62, 0.5);
  }
  scene.add(barrels);
  hot(barrels, "barrels");
  solid(x0 + 2.3, 0.2, x0 + 6.7, 1.3);
  // Crates, a broom, and a cobweb in the corner
  for (let n = 0; n < 4; n++) box(scene, paint(n % 2 ? 0x9a7a52 : 0x8a6a42), 0.8, 0.7, 0.8, x0 + 0.7 + (n % 2) * 0.9, 0.35 + Math.floor(n / 2) * 0.7, 6.3);
  solid(x0 + 0.2, 5.8, x0 + 2.1, 6.8);
  tube(scene, paint(0x8a5a2e), 0.02, 0.02, 1.6, x0 + 8.5, 0.8, 6.6).rotation.z = 0.2;
  const web = piece(scene, new THREE.CircleGeometry(0.9, 8, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.5 }), x0 + 0.02, ROOM_HIGH - 0.02, 0.05);
  web.rotation.x = Math.PI;
  web.castShadow = false;
})();

// ===== 5. The nineteen rooms in the middle =====
// These are all built by the same code, from the EXTRA list in data.js: a clue picture on the
// north wall, a puzzle box beside the door, and a few pieces of furniture.

// Draw one little shape (for the counting pictures)
function drawShape(pen, kind, x, y, s) {
  pen.save();
  pen.translate(x, y);
  if (kind === "star") {
    pen.fillStyle = "#ffd23a";
    pen.beginPath();
    for (let n = 0; n < 10; n++) {
      const far = n % 2 ? s * 0.45 : s;
      pen.lineTo(Math.sin(n * Math.PI / 5) * far, -Math.cos(n * Math.PI / 5) * far);
    }
    pen.fill();
  } else if (kind === "moon") {
    // A full circle, with a bite taken out of it in the colour of the night sky
    pen.fillStyle = "#e8ecff";
    pen.beginPath();
    pen.arc(0, 0, s, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#1a2a4a";
    pen.beginPath();
    pen.arc(s * 0.45, -s * 0.2, s * 0.85, 0, Math.PI * 2);
    pen.fill();
  } else if (kind === "sun") {
    pen.fillStyle = "#ff8a2a";
    for (let n = 0; n < 8; n++) {
      pen.rotate(Math.PI / 4);
      pen.fillRect(-s * 0.1, -s * 1.15, s * 0.2, s * 0.5);
    }
    pen.beginPath();
    pen.arc(0, 0, s * 0.65, 0, Math.PI * 2);
    pen.fill();
  } else if (kind === "fish") {
    pen.fillStyle = "#ff9a3a";
    pen.beginPath();
    pen.ellipse(-s * 0.15, 0, s * 0.8, s * 0.5, 0, 0, Math.PI * 2);
    pen.fill();
    pen.beginPath();
    pen.moveTo(s * 0.5, 0);
    pen.lineTo(s * 1.1, -s * 0.5);
    pen.lineTo(s * 1.1, s * 0.5);
    pen.fill();
    pen.fillStyle = "#1a1a1a";
    pen.beginPath();
    pen.arc(-s * 0.5, -s * 0.12, s * 0.1, 0, Math.PI * 2);
    pen.fill();
  } else if (kind === "leaf") {
    pen.fillStyle = "#4aa84a";
    pen.rotate(-0.6);
    pen.beginPath();
    pen.ellipse(0, 0, s * 0.5, s, 0, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#2f7a32";
    pen.fillRect(-s * 0.04, -s * 0.9, s * 0.08, s * 2.1);
  } else if (kind === "drop") {
    pen.fillStyle = "#8fd8ff";
    pen.beginPath();
    pen.moveTo(0, -s);
    pen.bezierCurveTo(s * 1.2, s * 0.3, s * 0.6, s, 0, s);
    pen.bezierCurveTo(-s * 0.6, s, -s * 1.2, s * 0.3, 0, -s);
    pen.fill();
  } else {
    // An apple
    pen.fillStyle = "#d8442e";
    pen.beginPath();
    pen.arc(0, s * 0.1, s * 0.8, 0, Math.PI * 2);
    pen.fill();
    pen.fillStyle = "#5a3a1a";
    pen.fillRect(-s * 0.06, -s, s * 0.12, s * 0.45);
    pen.fillStyle = "#4aa84a";
    pen.beginPath();
    pen.ellipse(s * 0.3, -s * 0.8, s * 0.3, s * 0.14, -0.5, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();
}

// Draw the clue picture for one of the middle rooms
function drawClue(pen, w, h, room, seed) {
  const type = room.type;
  if (type === "count") {
    // Shapes scattered over a grid of 24 spaces, shuffled so that the kinds are all mixed up
    pen.fillStyle = room.id === "pantry" ? "#f4e8c8" : "#1a2a4a";
    pen.fillRect(0, 0, w, h);
    const list = [];
    for (const one of room.shapes) {
      for (let n = 0; n < one[1]; n++) list.push(one[0]);
    }
    const spaces = [];
    for (let n = 0; n < 24; n++) spaces.push(n);
    let roll = seed * 7 + 13;
    for (let n = spaces.length - 1; n > 0; n--) {
      roll = (roll * 9301 + 49297) % 233280;
      const swap = roll % (n + 1);
      const keep = spaces[n];
      spaces[n] = spaces[swap];
      spaces[swap] = keep;
    }
    list.forEach(function (kind, n) {
      const space = spaces[n];
      drawShape(pen, kind, 52 + (space % 6) * 88 + (space * 13) % 20, 50 + Math.floor(space / 6) * 84 + (space * 7) % 16, 24);
    });
  } else if (type === "sums") {
    pen.fillStyle = "#2a4a3a";
    pen.fillRect(0, 0, w, h);
    pen.strokeStyle = "#8a5a2e";
    pen.lineWidth = 16;
    pen.strokeRect(0, 0, w, h);
    pen.fillStyle = "#f4f4f4";
    pen.font = "56px Georgia, serif";
    pen.textAlign = "center";
    room.sums.forEach(function (sum, n) { pen.fillText(sum[0] + " = ?", w / 2, 106 + n * 100); });
  } else if (type === "word") {
    pen.fillStyle = "#fff8e0";
    pen.fillRect(0, 0, w, h);
    pen.textAlign = "left";
    room.poem.forEach(function (line, n) {
      // The first letter of each line is big and red
      pen.font = "bold 54px Georgia, serif";
      pen.fillStyle = "#c8242e";
      pen.fillText(line[0], 50, 92 + n * 84);
      const wide = pen.measureText(line[0]).width;
      pen.font = "italic 30px Georgia, serif";
      pen.fillStyle = "#3a3020";
      pen.fillText(line.slice(1), 54 + wide, 92 + n * 84);
    });
  } else if (type === "colours" || type === "dials") {
    pen.fillStyle = type === "dials" ? "#3a3040" : "#e8dcc0";
    pen.fillRect(0, 0, w, h);
    const wide = (w - 60) / room.order.length;
    room.order.forEach(function (colour, n) {
      pen.fillStyle = css(COLOURS[colour]);
      const x = 30 + n * wide;
      if (room.id === "vault") {
        // A jewel: a diamond shape
        pen.beginPath();
        pen.moveTo(x + wide / 2, 90);
        pen.lineTo(x + wide - 12, h / 2);
        pen.lineTo(x + wide / 2, h - 90);
        pen.lineTo(x + 12, h / 2);
        pen.fill();
      } else if (type === "dials") {
        // A painting in a gold frame
        pen.fillRect(x + 8, 70, wide - 16, h - 140);
        pen.strokeStyle = "#d8a83a";
        pen.lineWidth = 8;
        pen.strokeRect(x + 8, 70, wide - 16, h - 140);
      } else {
        pen.fillRect(x + 8, 110, wide - 16, h - 220);
        pen.fillStyle = "#3a3020";
        pen.fillRect(x + 8, h - 104, wide - 16, 10);
      }
      pen.fillStyle = type === "dials" ? "#f4f4f4" : "#3a3020";
      pen.font = "bold 22px Georgia, serif";
      pen.textAlign = "center";
      pen.fillText(n + 1, x + wide / 2, h - 30);
    });
  } else if (type === "arrows") {
    pen.fillStyle = "#cfe8f4";
    pen.fillRect(0, 0, w, h);
    const wide = (w - 60) / room.order.length;
    room.order.forEach(function (way, n) {
      pen.save();
      pen.translate(30 + n * wide + wide / 2, h / 2);
      pen.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[way]);
      pen.fillStyle = "#3a3a5a";
      pen.beginPath();
      pen.moveTo(0, -wide * 0.42);
      pen.lineTo(wide * 0.34, 0);
      pen.lineTo(wide * 0.12, 0);
      pen.lineTo(wide * 0.12, wide * 0.42);
      pen.lineTo(-wide * 0.12, wide * 0.42);
      pen.lineTo(-wide * 0.12, 0);
      pen.lineTo(-wide * 0.34, 0);
      pen.fill();
      pen.restore();
      pen.fillStyle = "#3a3020";
      pen.font = "bold 22px Georgia, serif";
      pen.textAlign = "center";
      pen.fillText(n + 1, 30 + n * wide + wide / 2, h - 30);
    });
  } else if (type === "switches") {
    pen.fillStyle = "#2a2a34";
    pen.fillRect(0, 0, w, h);
    room.lamps.forEach(function (on, n) {
      const x = 60 + n * 110;
      pen.fillStyle = "#6a6a70";
      pen.fillRect(x - 5, 30, 10, 110);
      pen.fillStyle = on ? "#ffe14a" : "#4a4a54";
      pen.beginPath();
      pen.arc(x, 180, 40, 0, Math.PI * 2);
      pen.fill();
      if (on) {
        pen.strokeStyle = "#ffe14a";
        pen.lineWidth = 6;
        for (let beam = 0; beam < 8; beam++) {
          pen.beginPath();
          pen.moveTo(x + Math.cos(beam * 0.785) * 46, 180 + Math.sin(beam * 0.785) * 46);
          pen.lineTo(x + Math.cos(beam * 0.785) * 54, 180 + Math.sin(beam * 0.785) * 54);
          pen.stroke();
        }
      }
      pen.fillStyle = "#f4f4f4";
      pen.font = "bold 22px Georgia, serif";
      pen.textAlign = "center";
      pen.fillText(n + 1, x, h - 60);
    });
  }
}

// Furniture for the middle rooms. Each piece is put at a spot (x, z) and may be tinted.
const DECOR = {
  shelf: function (x, z, tint) {
    box(scene, paint(0x5a3a1a), 1.8, 2.1, 0.4, x, 1.05, z);
    for (let n = 0; n < 18; n++) box(scene, paint([0xd8442e, 0x4a8ad8, 0x4aa84a, 0xffd23a, 0x9a5ac8, tint][n % 6]), 0.14, 0.36 + (n % 3) * 0.04, 0.24, x - 0.72 + (n % 9) * 0.18, 0.58 + Math.floor(n / 9) * 0.72, z - 0.1);
    solid(x - 0.9, z - 0.3, x + 0.9, z + 0.3);
  },
  chair: function (x, z, tint) {
    box(scene, paint(tint), 0.9, 0.4, 0.8, x, 0.3, z);
    box(scene, paint(tint), 0.9, 0.9, 0.2, x, 0.75, z + 0.3);
    solid(x - 0.5, z - 0.45, x + 0.5, z + 0.45);
  },
  rug: function (x, z, tint) {
    box(scene, paint(tint), 3.4, 0.02, 2.2, x, 0.01, 3.6).castShadow = false;
  },
  piano: function (x, z) {
    box(scene, paint(0x2a2a30), 1.7, 1, 0.6, x, 0.5, z);
    box(scene, paint(0xf4f4f4), 1.5, 0.05, 0.22, x, 0.86, z - 0.36);
    box(scene, paint(0x2a2a30), 1.7, 0.1, 0.3, x, 0.78, z - 0.36);
    solid(x - 0.9, z - 0.55, x + 0.9, z + 0.35);
  },
  barrels: function (x, z) {
    for (const dx of [-0.5, 0.5]) {
      tube(scene, paint(0x8a5a2e), 0.42, 0.42, 1, x + dx, 0.5, z);
      tube(scene, paint(0x3a3a44), 0.44, 0.44, 0.06, x + dx, 0.75, z);
    }
    solid(x - 1, z - 0.45, x + 1, z + 0.45);
  },
  crates: function (x, z) {
    for (let n = 0; n < 3; n++) box(scene, paint(n % 2 ? 0x9a7a52 : 0x8a6a42), 0.75, 0.65, 0.75, x + (n === 2 ? 0 : n * 0.8 - 0.4), n === 2 ? 0.98 : 0.325, z).rotation.y = n * 0.2;
    solid(x - 0.85, z - 0.45, x + 0.85, z + 0.45);
  },
  statue: function (x, z, tint) {
    box(scene, paint(0xb8b8b0), 0.6, 0.9, 0.6, x, 0.45, z);
    ball(scene, paint(tint), 0.26, x, 1.45, z).scale.set(1, 1.2, 1);
    tube(scene, paint(tint), 0.12, 0.26, 0.4, x, 1.05, z);
    solid(x - 0.4, z - 0.4, x + 0.4, z + 0.4);
  },
  bench: function (x, z) {
    box(scene, paint(0x8a5a2e), 1.8, 0.1, 0.5, x, 0.5, z);
    for (const dx of [-0.75, 0.75]) box(scene, paint(0x5a3a1a), 0.12, 0.5, 0.45, x + dx, 0.25, z);
    solid(x - 0.95, z - 0.3, x + 0.95, z + 0.3);
  },
  trophies: function (x, z) {
    box(scene, paint(0x5a3a1a), 1.6, 1, 0.5, x, 0.5, z);
    for (let n = 0; n < 4; n++) {
      tube(scene, new THREE.MeshPhongMaterial({ color: 0xffd23a, shininess: 100 }), 0.13, 0.05, 0.26, x - 0.54 + n * 0.36, 1.2, z);
      tube(scene, paint(0x3a3a44), 0.08, 0.08, 0.06, x - 0.54 + n * 0.36, 1.04, z);
    }
    solid(x - 0.85, z - 0.3, x + 0.85, z + 0.3);
  },
  bed: function (x, z, tint) {
    box(scene, paint(0x8a5a2e), 1.9, 0.4, 1, x, 0.2, z);
    box(scene, paint(tint), 1.4, 0.18, 0.94, x + 0.2, 0.48, z);
    box(scene, paint(0xffffff), 0.4, 0.16, 0.7, x - 0.7, 0.5, z);
    solid(x - 1, z - 0.55, x + 1, z + 0.55);
  },
  blocks: function (x, z) {
    for (let n = 0; n < 6; n++) box(scene, paint([0xd8442e, 0xffd23a, 0x4a8ad8, 0x4aa84a, 0x9a5ac8, 0xff8ab8][n]), 0.38, 0.38, 0.38, x + (n % 3) * 0.42 - 0.42, 0.19 + Math.floor(n / 3) * 0.38, z).rotation.y = n * 0.25;
    solid(x - 0.7, z - 0.3, x + 0.7, z + 0.3);
  },
  tank: function (x, z) {
    box(scene, paint(0x3a3a44), 1.5, 0.7, 0.6, x, 0.35, z);
    box(scene, new THREE.MeshPhongMaterial({ color: 0x4ac8ff, emissive: 0x1a5a7a, transparent: true, opacity: 0.75 }), 1.4, 0.8, 0.5, x, 1.1, z).castShadow = false;
    for (let n = 0; n < 3; n++) ball(scene, bright([0xff8a2a, 0xffd23a, 0xff5a8a][n]), 0.07, x - 0.4 + n * 0.4, 0.95 + n * 0.14, z).scale.set(1.6, 1, 0.6);
    solid(x - 0.8, z - 0.35, x + 0.8, z + 0.35);
  },
  plants: function (x, z, tint) {
    for (const dx of [-0.5, 0.5]) {
      tube(scene, paint(0xc8743a), 0.26, 0.18, 0.38, x + dx, 0.19, z);
      for (let m = 0; m < 3; m++) ball(scene, paint([0x3fa84a, 0x4ab85a, 0x349a40][m]), 0.28, x + dx + Math.cos(m * 2.1) * 0.12, 0.6 + m * 0.22, z + Math.sin(m * 2.1) * 0.12).scale.set(1, 1.3, 1);
      ball(scene, paint(tint), 0.1, x + dx, 1.36, z);
    }
    solid(x - 0.85, z - 0.35, x + 0.85, z + 0.35);
  },
  pipes: function (x, z) {
    tube(scene, paint(0xb8743a), 0.5, 0.5, 1.6, x, 0.8, z);
    ball(scene, paint(0xb8743a), 0.5, x, 1.6, z);
    for (let n = 0; n < 3; n++) tube(scene, paint(0x8a8a90), 0.06, 0.06, 1.6, x + 0.2, 2.5 - n * 0.2, z + 0.3).rotation.z = Math.PI / 2;
    ball(scene, bright(0xff5a2a), 0.07, x, 1, z - 0.5);
    solid(x - 0.6, z - 0.6, x + 0.6, z + 0.6);
  },
  clocks: function (x, z) {
    for (let n = 0; n < 5; n++) {
      const face = tube(scene, paint(0xfff8e0), 0.22 + (n % 2) * 0.08, 0.22 + (n % 2) * 0.08, 0.05, x - 1 + n * 0.5, 1.3 + (n % 3) * 0.4, ROOM_DEEP - 0.05);
      face.rotation.x = Math.PI / 2;
      box(scene, paint(0x3a2412), 0.03, 0.2, 0.02, x - 1 + n * 0.5, 1.36 + (n % 3) * 0.4, ROOM_DEEP - 0.09).rotation.z = n;
    }
  },
  table: function (x, z) {
    tube(scene, paint(0x8a5a2e), 0.75, 0.75, 0.06, x, 0.78, z);
    tube(scene, paint(0x5a3a1a), 0.08, 0.28, 0.76, x, 0.38, z);
    box(scene, paint(0xf4ecd8), 0.4, 0.02, 0.3, x + 0.1, 0.82, z);
    solid(x - 0.8, z - 0.8, x + 0.8, z + 0.8);
  },
};

for (let n = FIRST_ROOMS.length; n < ROOMS.length - 1; n++) {
  const room = ROOMS[n];
  const x0 = roomX(n);
  // The clue on the north wall (memory games and riddles don't need one)
  if (room.type !== "memory" && room.type !== "riddles") {
    picture("clue" + n, 560, 380, function (pen, w, h) { drawClue(pen, w, h, room, n); });
    frame("clue" + n, 2, 1.36, x0 + 4.5, 1.8, 0.03, 0);
  }
  // The puzzle box: a stand by the east door, with a sloping brass top
  const stand = new THREE.Group();
  stand.position.set(x0 + ROOM_WIDE - 0.55, 0, 1.9);
  box(stand, paint(0x4a3a5a), 0.6, 1, 0.7, 0, 0.5, 0);
  box(stand, new THREE.MeshPhongMaterial({ color: 0xd8a83a, shininess: 90 }), 0.56, 0.06, 0.66, -0.03, 1.06, 0).rotation.z = 0.35;
  for (let m = 0; m < 4; m++) ball(stand, bright([0xd8442e, 0xffd23a, 0x4aa84a, 0x4a8ad8][m]), 0.045, -0.12, 1.12, -0.21 + m * 0.14);
  scene.add(stand);
  hot(stand, "puzzle" + n);
  solid(x0 + ROOM_WIDE - 0.9, 1.5, x0 + ROOM_WIDE, 2.3);
  // Furniture: along the south wall, from west to east (a rug goes in the middle of the floor)
  let slot = 0;
  for (const kind of room.decor) {
    if (kind === "rug") DECOR.rug(x0 + 4.5, 0, [0x9a3a4a, 0x3a5a8a, 0x3a7a5a, 0x9a6a2a, 0x6a4a8a][n % 5]);
    else {
      DECOR[kind](x0 + 1.5 + slot * 2.9, 6.3, [0xd8442e, 0x4a8ad8, 0x4aa84a, 0xffb02a, 0x9a5ac8][n % 5]);
      slot++;
    }
  }
}

// ----- The last room: the great hall -----
(function () {
  const x0 = roomX(ROOMS.length - 1);
  const wood = paint(0x6a4a2a);
  // Five chimes hanging in a frame, and a music stand
  const chimes = new THREE.Group();
  chimes.position.set(x0 + 2.4, 0, 0.5);
  for (const s of [-1, 1]) box(chimes, wood, 0.08, 1.7, 0.08, s * 0.9, 0.85, 0);
  box(chimes, wood, 1.9, 0.08, 0.08, 0, 1.7, 0);
  things.chimeBars = CHIMES.map(function (colour, n) {
    const bar = tube(chimes, new THREE.MeshPhongMaterial({ color: COLOURS[colour], shininess: 90 }), 0.045, 0.045, 0.9 - n * 0.1, -0.64 + n * 0.32, 1.2 + n * 0.05, 0);
    bar.userData.chime = colour;
    return bar;
  });
  scene.add(chimes);
  hot(chimes, "chimes");
  solid(x0 + 1.4, 0.2, x0 + 3.4, 0.8);
  const stand = new THREE.Group();
  stand.position.set(x0 + 4.3, 0, 0.7);
  tube(stand, paint(0x3a3a44), 0.025, 0.2, 1.2, 0, 0.6, 0);
  const sheet = hang("sheet", 0.7, 0.35);
  sheet.position.set(0, 1.36, 0.02);
  sheet.rotation.x = -0.3;
  stand.add(sheet);
  scene.add(stand);
  hot(stand, "sheet");
  // The toy chest
  const chest = new THREE.Group();
  chest.position.set(x0 + 6.6, 0, 0.7);
  box(chest, paint(0x4a6ad8), 1.1, 0.5, 0.7, 0, 0.25, 0);
  things.chestLid = new THREE.Group();
  things.chestLid.position.set(0, 0.5, -0.35);
  box(things.chestLid, paint(0xd8442e), 1.14, 0.14, 0.74, 0, 0.07, 0.35);
  chest.add(things.chestLid);
  ball(chest, paint(0xffd23a), 0.05, 0, 0.42, 0.36);
  scene.add(chest);
  hot(chest, "chest");
  solid(x0 + 6, 0.3, x0 + 7.2, 1.1);
  // A window full of night sky in the south wall, with a telescope pointing out of it
  box(scene, bright(0x0a1430), 1.6, 1.2, 0.04, x0 + 4.5, 1.7, ROOM_DEEP - 0.02).castShadow = false;
  for (let n = 0; n < 9; n++) box(scene, bright(0xffffff), 0.02, 0.02, 0.01, x0 + 3.9 + (n * 0.37) % 1.3, 1.3 + (n * 0.29) % 0.9, ROOM_DEEP - 0.045).castShadow = false;
  box(scene, wood, 1.7, 0.06, 0.08, x0 + 4.5, 1.7, ROOM_DEEP - 0.04);
  box(scene, wood, 0.06, 1.3, 0.08, x0 + 4.5, 1.7, ROOM_DEEP - 0.04);
  const scope = new THREE.Group();
  scope.position.set(x0 + 4.5, 0, 5.9);
  for (let n = 0; n < 3; n++) tube(scope, wood, 0.02, 0.03, 1.3, Math.cos(n * 2.1) * 0.22, 0.62, Math.sin(n * 2.1) * 0.22).rotation.set(Math.sin(n * 2.1) * 0.34, 0, -Math.cos(n * 2.1) * 0.34);
  const barrel = tube(scope, paint(0xd8a83a), 0.07, 0.05, 0.9, 0, 1.36, 0.1);
  barrel.rotation.x = Math.PI / 2 - 0.25;
  things.lens = tube(scope, new THREE.MeshPhongMaterial({ color: 0x9fe8ff, shininess: 120 }), 0.075, 0.075, 0.03, 0, 1.47, 0.54);
  things.lens.rotation.x = Math.PI / 2 - 0.25;
  things.lens.visible = false;
  scene.add(scope);
  hot(scope, "telescope");
  solid(x0 + 4.1, 5.5, x0 + 4.9, 6.3);
  // The calendar on the north wall, and a shelf with four candles
  frame("calendar", 0.8, 0.8, x0 + 5.3, 1.75, 0.03, 0);
  const shelf = new THREE.Group();
  shelf.position.set(x0 + 8.1, 1.4, 0.16);
  box(shelf, wood, 1.3, 0.05, 0.3, 0, 0, 0);
  for (let n = 0; n < Number(SAFE_CODE[2]); n++) {
    const tall = 0.16 + ((n * 3) % 4) * 0.06;
    tube(shelf, paint(0xf4ecd8), 0.035, 0.035, tall, -0.45 + n * 0.3, tall / 2 + 0.03, 0);
    piece(shelf, new THREE.ConeGeometry(0.022, 0.07, 6), bright(0xffb02a), -0.45 + n * 0.3, tall + 0.07, 0).castShadow = false;
  }
  scene.add(shelf);
  hot(shelf, "candles");
  // The safe, against the east wall
  const safe = new THREE.Group();
  safe.position.set(x0 + 8.5, 0, 5.6);
  safe.rotation.y = -Math.PI / 2;
  box(safe, paint(0x4a4a54), 0.9, 1.1, 0.8, 0, 0.55, 0);
  things.safeDoor = new THREE.Group();
  things.safeDoor.position.set(-0.4, 0.55, 0.4);
  box(things.safeDoor, paint(0x5a5a64), 0.8, 1, 0.06, 0.4, 0, 0);
  tube(things.safeDoor, paint(0xd8a83a), 0.12, 0.12, 0.05, 0.4, 0, 0.05).rotation.x = Math.PI / 2;
  for (let n = 0; n < 3; n++) box(things.safeDoor, bright(0xf4ecd8), 0.12, 0.14, 0.02, 0.2 + n * 0.2, 0.32, 0.04);
  safe.add(things.safeDoor);
  things.bigKey = box(safe, paint(0xffd23a), 0.3, 0.04, 0.1, 0, 0.3, 0);
  scene.add(safe);
  hot(safe, "safe");
  solid(x0 + 8, 5.1, x0 + 9, 6.1);
  // Dusty boxes and an old rocking horse, just for looks
  box(scene, paint(0xc8a878), 0.9, 0.7, 0.8, x0 + 0.7, 0.35, 6.2);
  box(scene, paint(0xb89868), 0.7, 0.5, 0.6, x0 + 0.8, 0.95, 6.3);
  solid(x0 + 0.2, 5.7, x0 + 1.25, 6.7);
  box(scene, paint(0xc8a878), 0.8, 0.6, 0.7, x0 + 1.9, 0.3, 6.4);
  solid(x0 + 1.4, 6, x0 + 2.4, 6.8);
})();
