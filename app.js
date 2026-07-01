(() => {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const overlay = document.getElementById("overlay");
  const hudLevel = document.getElementById("hudLevel");
  const hudScore = document.getElementById("hudScore");
  const hudStreak = document.getElementById("hudStreak");
  const pauseBtn = document.getElementById("pauseBtn");
  const muteBtn = document.getElementById("muteBtn");
  const touchControls = document.querySelector(".touch-controls");
  const touchUp = document.getElementById("touchUp");
  const touchDown = document.getElementById("touchDown");

  const STORE = "bouncer.save.v1";
  const DESIGN_TOP = 72;
  const DESIGN_BOTTOM = 560;
  const ARENA_TOP = 88;
  const ARENA_BOTTOM_PAD = 78;
  const settings = {
    player: "Ollie",
    topic: "multiplication",
    difficulty: "medium",
    facts: "12",
    sound: true,
    reducedMotion: false,
    musicVolume: 0.28,
    sfxVolume: 0.62
  };

  const save = normalizeSave(loadSave());
  const state = {
    screen: "menu",
    levelIndex: 0,
    score: 0,
    streak: 0,
    correct: 0,
    answered: 0,
    collectibles: 0,
    earnedStars: 0,
    cameraX: 0,
    elapsed: 0,
    paused: false,
    slowmo: 0,
    invincible: 0,
    magnet: 0,
    tiny: 0,
    boost: 0,
    message: "",
    messageTimer: 0,
    celebration: "",
    celebrationTimer: 0,
    particles: [],
    hazards: [],
    trampolines: [],
    collectiblesList: [],
    powerupsList: [],
    enemies: [],
    lasers: [],
    shootCooldown: 0,
    defeatedEnemies: 0,
    checkpoints: [],
    missed: {},
    activeQuestion: null,
    keys: new Set(),
    lastTime: performance.now()
  };

  const player = {
    x: 140,
    y: 310,
    r: 24,
    vy: 0,
    vx: 210,
    face: "smile",
    squash: 0,
    trail: []
  };

  const levels = [
    {
      name: "Lava Leap",
      subtitle: "Ollie's first arena",
      theme: "lava",
      length: 2700,
      colors: ["#2a0b10", "#60180d", "#ff8b35", "#ffd15a"],
      tramp: "#ffcd49",
      hazards: [
        { type: "lava", x: 380, y: 520, w: 260, h: 42, phase: 0 },
        { type: "spurt", x: 760, y: 508, w: 36, h: 110, phase: 0.4 },
        { type: "rock", x: 1040, y: 215, w: 64, h: 64, phase: 0.2 },
        { type: "lava", x: 1360, y: 115, w: 230, h: 38, phase: 0.7 },
        { type: "steam", x: 1700, y: 405, w: 48, h: 150, phase: 0.1 },
        { type: "crumbler", x: 2050, y: 285, w: 180, h: 28, phase: 0.8 }
      ],
      trampolines: [
        { x: 290, y: 190, w: 22, h: 130, dir: 1 },
        { x: 920, y: 72, w: 118, h: 22, dir: 2 },
        { x: 1540, y: 535, w: 128, h: 22, dir: 0 },
        { x: 2340, y: 188, w: 22, h: 128, dir: 1 }
      ]
    },
    {
      name: "Jungle Bounce",
      subtitle: "Leaves, logs, and sneaky vines",
      theme: "jungle",
      length: 3050,
      colors: ["#082518", "#154b29", "#31b56a", "#ffe06c"],
      tramp: "#8cf06f",
      hazards: [
        { type: "vine", x: 420, y: 90, w: 34, h: 250, phase: 0.2 },
        { type: "log", x: 760, y: 445, w: 90, h: 90, phase: 0.5 },
        { type: "plant", x: 1110, y: 330, w: 82, h: 82, phase: 0.1 },
        { type: "coconut", x: 1490, y: 105, w: 54, h: 54, phase: 0.6 },
        { type: "waterfall", x: 1860, y: 210, w: 80, h: 300, phase: 0.4 },
        { type: "log", x: 2300, y: 155, w: 86, h: 86, phase: 0.3 }
      ],
      trampolines: [
        { x: 330, y: 520, w: 130, h: 22, dir: 0 },
        { x: 1010, y: 120, w: 120, h: 22, dir: 2 },
        { x: 1640, y: 500, w: 140, h: 22, dir: 0 },
        { x: 2520, y: 240, w: 24, h: 130, dir: 1 }
      ]
    },
    {
      name: "Frozen Fortress",
      subtitle: "Slide through snow and sparks",
      theme: "ice",
      length: 3200,
      colors: ["#081f36", "#155d78", "#8eeaff", "#ffffff"],
      tramp: "#b8f4ff",
      hazards: [
        { type: "icicle", x: 430, y: 88, w: 52, h: 135, phase: 0.1 },
        { type: "snowball", x: 760, y: 435, w: 80, h: 80, phase: 0.8 },
        { type: "wind", x: 1160, y: 250, w: 230, h: 120, phase: 0.4 },
        { type: "icecrack", x: 1560, y: 510, w: 240, h: 34, phase: 0.2 },
        { type: "icicle", x: 2070, y: 85, w: 60, h: 148, phase: 0.6 },
        { type: "snowball", x: 2460, y: 170, w: 86, h: 86, phase: 0.3 }
      ],
      trampolines: [
        { x: 270, y: 315, w: 24, h: 124, dir: 1 },
        { x: 990, y: 510, w: 130, h: 22, dir: 0 },
        { x: 1780, y: 96, w: 120, h: 22, dir: 2 },
        { x: 2740, y: 485, w: 150, h: 22, dir: 0 }
      ]
    },
    {
      name: "Space Station",
      subtitle: "Low gravity, lasers, and asteroid lanes",
      theme: "space",
      length: 3400,
      colors: ["#070718", "#192056", "#7c83ff", "#76fff2"],
      tramp: "#9cc8ff",
      hazards: [
        { type: "laser", x: 460, y: 110, w: 44, h: 390, phase: 0.15 },
        { type: "asteroid", x: 820, y: 390, w: 92, h: 92, phase: 0.5 },
        { type: "satellite", x: 1220, y: 240, w: 145, h: 145, phase: 0.1 },
        { type: "gravity", x: 1640, y: 185, w: 210, h: 210, phase: 0.6 },
        { type: "door", x: 2150, y: 70, w: 70, h: 440, phase: 0.4 },
        { type: "asteroid", x: 2660, y: 145, w: 100, h: 100, phase: 0.2 }
      ],
      trampolines: [
        { x: 330, y: 520, w: 120, h: 22, dir: 0 },
        { x: 1040, y: 90, w: 130, h: 22, dir: 2 },
        { x: 1880, y: 520, w: 140, h: 22, dir: 0 },
        { x: 2910, y: 210, w: 24, h: 130, dir: 1 }
      ]
    },
    {
      name: "Clockwork Factory",
      subtitle: "Gears, pistons, and bright brass springs",
      theme: "factory",
      length: 3550,
      colors: ["#1e1811", "#4a3520", "#e7a84a", "#9ef0ff"],
      tramp: "#f0c36b",
      hazards: [
        { type: "gear", x: 460, y: 380, w: 110, h: 110, phase: 0.2 },
        { type: "piston", x: 850, y: 90, w: 76, h: 290, phase: 0.4 },
        { type: "conveyor", x: 1220, y: 515, w: 280, h: 34, phase: 0.1 },
        { type: "steam", x: 1700, y: 120, w: 58, h: 185, phase: 0.7 },
        { type: "gear", x: 2180, y: 165, w: 120, h: 120, phase: 0.5 },
        { type: "piston", x: 2740, y: 290, w: 76, h: 270, phase: 0.0 }
      ],
      trampolines: [
        { x: 310, y: 90, w: 120, h: 22, dir: 2 },
        { x: 1030, y: 520, w: 132, h: 22, dir: 0 },
        { x: 1940, y: 92, w: 120, h: 22, dir: 2 },
        { x: 3070, y: 450, w: 24, h: 130, dir: 1 }
      ]
    },
    {
      name: "Storm Castle",
      subtitle: "Thunder warnings and wind tunnels",
      theme: "storm",
      length: 3700,
      colors: ["#10152a", "#33405c", "#6bd5ff", "#ffe36f"],
      tramp: "#b2ccff",
      hazards: [
        { type: "lightning", x: 470, y: 70, w: 72, h: 470, phase: 0.2 },
        { type: "wind", x: 780, y: 210, w: 250, h: 135, phase: 0.6 },
        { type: "weatherVane", x: 1220, y: 330, w: 118, h: 118, phase: 0.4 },
        { type: "wall", x: 1680, y: 90, w: 76, h: 390, phase: 0.1 },
        { type: "lightning", x: 2220, y: 70, w: 72, h: 470, phase: 0.7 },
        { type: "cloud", x: 2850, y: 175, w: 160, h: 92, phase: 0.3 }
      ],
      trampolines: [
        { x: 270, y: 510, w: 138, h: 22, dir: 0 },
        { x: 1080, y: 110, w: 120, h: 22, dir: 2 },
        { x: 2020, y: 500, w: 140, h: 22, dir: 0 },
        { x: 3180, y: 175, w: 24, h: 130, dir: 1 }
      ]
    },
    {
      name: "Ollie's Imagination",
      subtitle: "A sketchbook finale",
      theme: "sketch",
      length: 4100,
      colors: ["#f5f1df", "#4b4540", "#ffbf3f", "#61b7ff"],
      tramp: "#ffdf57",
      hazards: [
        { type: "doodle", x: 430, y: 350, w: 110, h: 110, phase: 0.1 },
        { type: "paperPlane", x: 850, y: 130, w: 120, h: 80, phase: 0.7 },
        { type: "pencil", x: 1270, y: 450, w: 180, h: 46, phase: 0.2 },
        { type: "math", x: 1760, y: 210, w: 100, h: 100, phase: 0.4 },
        { type: "eraser", x: 2300, y: 390, w: 132, h: 70, phase: 0.5 },
        { type: "doodle", x: 2920, y: 160, w: 130, h: 130, phase: 0.0 },
        { type: "paperPlane", x: 3450, y: 470, w: 130, h: 80, phase: 0.25 }
      ],
      trampolines: [
        { x: 300, y: 185, w: 24, h: 130, dir: 1 },
        { x: 1020, y: 515, w: 140, h: 22, dir: 0 },
        { x: 1940, y: 95, w: 128, h: 22, dir: 2 },
        { x: 2780, y: 510, w: 150, h: 22, dir: 0 },
        { x: 3640, y: 195, w: 24, h: 140, dir: 1 }
      ]
    }
  ];

  levels[0].length = 2250;
  levels[0].hazards = levels[0].hazards.slice(0, 5);
  levels.push(
    {
      name: "Crystal Caverns",
      subtitle: "Tight gaps and shiny echoes",
      theme: "ice",
      length: 3850,
      colors: ["#071a2b", "#123f57", "#6fe6ff", "#ffd86f"],
      tramp: "#9ff5ff",
      hazards: [
        { type: "icicle", x: 430, y: 72, w: 58, h: 165, phase: 0.2 },
        { type: "rock", x: 790, y: 405, w: 96, h: 96, phase: 0.45 },
        { type: "laser", x: 1180, y: 120, w: 38, h: 390, phase: 0.15 },
        { type: "icecrack", x: 1580, y: 506, w: 270, h: 36, phase: 0.1 },
        { type: "snowball", x: 2080, y: 150, w: 94, h: 94, phase: 0.55 },
        { type: "gravity", x: 2590, y: 220, w: 210, h: 210, phase: 0.3 },
        { type: "icicle", x: 3180, y: 86, w: 64, h: 185, phase: 0.8 }
      ],
      trampolines: [
        { x: 300, y: 510, w: 132, h: 22, dir: 0 },
        { x: 980, y: 92, w: 126, h: 22, dir: 2 },
        { x: 1880, y: 515, w: 140, h: 22, dir: 0 },
        { x: 2940, y: 190, w: 24, h: 130, dir: 1 }
      ]
    },
    {
      name: "Dragon Ridge",
      subtitle: "Hot lanes with fast rebounds",
      theme: "lava",
      length: 4050,
      colors: ["#24070d", "#6b1712", "#ff8b35", "#fff06a"],
      tramp: "#ffcf45",
      hazards: [
        { type: "spurt", x: 430, y: 430, w: 44, h: 120, phase: 0.1 },
        { type: "lava", x: 760, y: 512, w: 260, h: 44, phase: 0.3 },
        { type: "rock", x: 1190, y: 135, w: 80, h: 80, phase: 0.7 },
        { type: "spurt", x: 1550, y: 100, w: 42, h: 150, phase: 0.6 },
        { type: "steam", x: 2020, y: 365, w: 55, h: 185, phase: 0.35 },
        { type: "lava", x: 2450, y: 112, w: 250, h: 42, phase: 0.2 },
        { type: "rock", x: 3060, y: 395, w: 96, h: 96, phase: 0.9 },
        { type: "spurt", x: 3520, y: 375, w: 46, h: 160, phase: 0.05 }
      ],
      trampolines: [
        { x: 320, y: 170, w: 24, h: 130, dir: 1 },
        { x: 1080, y: 520, w: 126, h: 22, dir: 0 },
        { x: 1820, y: 92, w: 126, h: 22, dir: 2 },
        { x: 2810, y: 520, w: 146, h: 22, dir: 0 },
        { x: 3660, y: 190, w: 24, h: 140, dir: 1 }
      ]
    },
    {
      name: "Neon Circuit",
      subtitle: "Lasers, doors, and speed lines",
      theme: "space",
      length: 4300,
      colors: ["#070718", "#1a1958", "#a879ff", "#72fff1"],
      tramp: "#a8c7ff",
      hazards: [
        { type: "laser", x: 460, y: 90, w: 42, h: 430, phase: 0.15 },
        { type: "door", x: 820, y: 105, w: 72, h: 390, phase: 0.5 },
        { type: "asteroid", x: 1240, y: 405, w: 98, h: 98, phase: 0.2 },
        { type: "satellite", x: 1710, y: 160, w: 145, h: 145, phase: 0.1 },
        { type: "laser", x: 2220, y: 130, w: 46, h: 390, phase: 0.75 },
        { type: "gravity", x: 2700, y: 200, w: 220, h: 220, phase: 0.3 },
        { type: "door", x: 3330, y: 70, w: 76, h: 440, phase: 0.1 },
        { type: "asteroid", x: 3800, y: 180, w: 110, h: 110, phase: 0.55 }
      ],
      trampolines: [
        { x: 320, y: 520, w: 130, h: 22, dir: 0 },
        { x: 1030, y: 90, w: 130, h: 22, dir: 2 },
        { x: 1970, y: 515, w: 145, h: 22, dir: 0 },
        { x: 3050, y: 92, w: 130, h: 22, dir: 2 },
        { x: 3920, y: 220, w: 24, h: 138, dir: 1 }
      ]
    },
    {
      name: "Thunder Gauntlet",
      subtitle: "A late-game storm test",
      theme: "storm",
      length: 4550,
      colors: ["#0d1127", "#303b5a", "#6bd5ff", "#ffe36f"],
      tramp: "#b9cfff",
      hazards: [
        { type: "lightning", x: 430, y: 70, w: 76, h: 480, phase: 0.05 },
        { type: "wind", x: 760, y: 195, w: 260, h: 140, phase: 0.65 },
        { type: "wall", x: 1180, y: 90, w: 80, h: 410, phase: 0.2 },
        { type: "cloud", x: 1600, y: 155, w: 170, h: 94, phase: 0.4 },
        { type: "lightning", x: 2050, y: 70, w: 76, h: 480, phase: 0.55 },
        { type: "weatherVane", x: 2500, y: 365, w: 128, h: 128, phase: 0.15 },
        { type: "wind", x: 3040, y: 230, w: 275, h: 140, phase: 0.1 },
        { type: "wall", x: 3660, y: 100, w: 84, h: 410, phase: 0.6 },
        { type: "lightning", x: 4140, y: 70, w: 76, h: 480, phase: 0.9 }
      ],
      trampolines: [
        { x: 300, y: 512, w: 140, h: 22, dir: 0 },
        { x: 1060, y: 112, w: 128, h: 22, dir: 2 },
        { x: 1900, y: 510, w: 144, h: 22, dir: 0 },
        { x: 2860, y: 96, w: 132, h: 22, dir: 2 },
        { x: 3980, y: 175, w: 24, h: 145, dir: 1 }
      ]
    },
    {
      name: "Master Bounce",
      subtitle: "Everything Ollie has learned",
      theme: "sketch",
      length: 4850,
      colors: ["#f5f1df", "#4b4540", "#ffbf3f", "#61b7ff"],
      tramp: "#ffe063",
      hazards: [
        { type: "doodle", x: 420, y: 350, w: 120, h: 120, phase: 0.1 },
        { type: "paperPlane", x: 820, y: 120, w: 130, h: 84, phase: 0.65 },
        { type: "pencil", x: 1230, y: 450, w: 190, h: 48, phase: 0.2 },
        { type: "math", x: 1680, y: 205, w: 110, h: 110, phase: 0.4 },
        { type: "laser", x: 2130, y: 120, w: 42, h: 390, phase: 0.2 },
        { type: "eraser", x: 2580, y: 405, w: 142, h: 74, phase: 0.5 },
        { type: "gear", x: 3060, y: 160, w: 122, h: 122, phase: 0.0 },
        { type: "paperPlane", x: 3600, y: 470, w: 140, h: 86, phase: 0.25 },
        { type: "doodle", x: 4180, y: 155, w: 136, h: 136, phase: 0.75 }
      ],
      trampolines: [
        { x: 300, y: 185, w: 24, h: 130, dir: 1 },
        { x: 1010, y: 515, w: 140, h: 22, dir: 0 },
        { x: 1880, y: 95, w: 128, h: 22, dir: 2 },
        { x: 2760, y: 510, w: 150, h: 22, dir: 0 },
        { x: 3540, y: 95, w: 132, h: 22, dir: 2 },
        { x: 4380, y: 195, w: 24, h: 140, dir: 1 }
      ]
    }
  );

  const skins = [
    { id: "classic", name: "Classic Smiley", cost: 0, fill: "#ffd83f", glow: "#ffd85a", ink: "#211500", trail: "#fff06a" },
    { id: "blue", name: "Blue Comet", cost: 18, fill: "#75d7ff", glow: "#78f2ff", ink: "#061923", trail: "#9ff5ff" },
    { id: "green", name: "Lime Legend", cost: 28, fill: "#90f26d", glow: "#b7ff7a", ink: "#08210c", trail: "#b7ff7a" },
    { id: "pink", name: "Bubblegum", cost: 38, fill: "#ff8fc7", glow: "#ffc1de", ink: "#34101e", trail: "#ffc1de" },
    { id: "ninja", name: "Night Ninja", cost: 52, fill: "#282d3a", glow: "#88a2ff", ink: "#f8fbff", trail: "#8ba6ff" },
    { id: "gold", name: "Golden Ollie", cost: 75, fill: "#ffcf32", glow: "#fff06a", ink: "#3a2600", trail: "#fff06a" },
    { id: "mystery1", name: "Prism Pop", cost: 110, mystery: true, fill: "#b979ff", glow: "#f0d6ff", ink: "#210037", trail: "#e7b6ff", power: "Stars count double." },
    { id: "mystery2", name: "Ghost Glide", cost: 150, mystery: true, fill: "#d8f8ff", glow: "#ffffff", ink: "#16313a", trail: "#eaffff", power: "Starts every level with a long shield." },
    { id: "mystery3", name: "Comet Dash", cost: 205, mystery: true, fill: "#ff6f3f", glow: "#ffd0a8", ink: "#2c0b00", trail: "#ffb36f", power: "Extra forward speed." },
    { id: "mystery4", name: "Magnet Mint", cost: 270, mystery: true, fill: "#64ffc9", glow: "#b9ffe8", ink: "#00291e", trail: "#a8ffe2", power: "Starts with star magnet power." },
    { id: "mystery5", name: "Chrono Cherry", cost: 350, mystery: true, fill: "#ff4f77", glow: "#ffc0d0", ink: "#330511", trail: "#ff9db4", power: "Laser hits trigger slow motion." },
    { id: "mystery6", name: "Rainbow Nova", cost: 450, mystery: true, fill: "#ffffff", glow: "#fff6a8", ink: "#1d1740", trail: "#9ef0ff", power: "Five-way rainbow laser spread." }
  ];

  levels.push({
    name: "Secret Laser Lair",
    subtitle: "Golden Ollie's hidden showdown",
    theme: "space",
    secret: true,
    length: 6400,
    colors: ["#050414", "#21134d", "#ffcf32", "#69f7ff"],
    tramp: "#fff06a",
    hazards: [
      { type: "laser", x: 620, y: 95, w: 38, h: 430, phase: 0.1 },
      { type: "gravity", x: 1220, y: 220, w: 230, h: 230, phase: 0.2 },
      { type: "asteroid", x: 1780, y: 410, w: 100, h: 100, phase: 0.45 },
      { type: "door", x: 2320, y: 85, w: 78, h: 430, phase: 0.65 },
      { type: "laser", x: 3040, y: 115, w: 42, h: 410, phase: 0.7 },
      { type: "gravity", x: 3780, y: 185, w: 230, h: 230, phase: 0.55 },
      { type: "asteroid", x: 4540, y: 160, w: 115, h: 115, phase: 0.3 }
    ],
    trampolines: [
      { x: 310, y: 520, w: 140, h: 22, dir: 0 },
      { x: 1080, y: 95, w: 132, h: 22, dir: 2 },
      { x: 1920, y: 515, w: 150, h: 22, dir: 0 },
      { x: 2780, y: 95, w: 140, h: 22, dir: 2 },
      { x: 3620, y: 520, w: 150, h: 22, dir: 0 },
      { x: 4720, y: 190, w: 24, h: 150, dir: 1 }
    ],
    enemies: [
      { x: 520, y: 270, r: 28, amp: 125, drift: 30, speed: 1.7, phase: 0 },
      { x: 980, y: 380, r: 30, amp: 150, drift: 55, speed: 2.1, phase: 1.4 },
      { x: 1510, y: 230, r: 32, amp: 120, drift: 50, speed: 1.9, phase: 2.5 },
      { x: 2140, y: 360, r: 34, amp: 165, drift: 65, speed: 2.3, phase: 0.7 },
      { x: 2720, y: 230, r: 34, amp: 145, drift: 70, speed: 2.4, phase: 1.8 },
      { x: 3380, y: 385, r: 36, amp: 150, drift: 75, speed: 2.2, phase: 2.8 },
      { x: 4080, y: 235, r: 38, amp: 165, drift: 85, speed: 2.6, phase: 0.4 },
      { x: 4680, y: 360, r: 40, amp: 150, drift: 90, speed: 2.8, phase: 1.2 }
    ]
  });

  levels.push(...Array.from({ length: 12 }, (_, i) => makeBadGuyGauntletLevel(i)));

  const MASTER_LEVEL_INDEX = levels.findIndex((level) => level.name === "Master Bounce");
  const SECRET_LEVEL_INDEX = levels.findIndex((level) => level.name === "Secret Laser Lair");

  const powerupTypes = [
    { id: "shield", label: "Shield", color: "#7ff5bf" },
    { id: "slow", label: "Slow", color: "#9cc8ff" },
    { id: "magnet", label: "Magnet", color: "#ffe66a" },
    { id: "tiny", label: "Tiny", color: "#ff9bd2" },
    { id: "boost", label: "Boost", color: "#ffb347" }
  ];

  function makeBadGuyGauntletLevel(i) {
    const names = [
      "Bubble Barrage",
      "Vortex Ambush",
      "Meteor Mash",
      "Prism Panic",
      "Turbo Tunnels",
      "Comet Crushers",
      "Shadow Speedway",
      "Plasma Pinball",
      "Boss Rush Bridge",
      "Nebula Nightmare",
      "Hyper Bounce Lab",
      "Ollie's Omega Run"
    ];
    const themes = ["space", "storm", "factory", "ice", "lava", "sketch"];
    const palettes = [
      ["#070718", "#22165f", "#ff8fc7", "#69f7ff"],
      ["#0d1127", "#303b5a", "#6bd5ff", "#ffe36f"],
      ["#1e1811", "#4a3520", "#e7a84a", "#9ef0ff"],
      ["#071a2b", "#123f57", "#6fe6ff", "#ffd86f"],
      ["#24070d", "#6b1712", "#ff8b35", "#fff06a"],
      ["#f5f1df", "#4b4540", "#ffbf3f", "#61b7ff"]
    ];
    const theme = themes[i % themes.length];
    const length = 6800 + i * 620;
    const enemyCount = Math.min(10 + i, 20);
    const hazards = [];
    for (let h = 0; h < 7 + Math.floor(i / 2); h++) {
      const x = 500 + h * ((length - 980) / (6 + Math.floor(i / 2)));
      const kind = ["laser", "asteroid", "door", "gravity", "spurt", "gear", "lightning"][h % 7];
      if (kind === "laser" || kind === "lightning") hazards.push({ type: kind, x, y: 85 + (h % 2) * 35, w: 42 + i * 0.8, h: 410, phase: h * 0.17 });
      else if (kind === "gravity") hazards.push({ type: "gravity", x, y: 180 + (h % 3) * 30, w: 220, h: 220, phase: h * 0.21 });
      else if (kind === "door") hazards.push({ type: "door", x, y: 85, w: 76, h: 430, phase: h * 0.25 });
      else if (kind === "spurt") hazards.push({ type: "spurt", x, y: 380, w: 44, h: 150, phase: h * 0.18 });
      else hazards.push({ type: kind, x, y: 145 + ((h * 79) % 280), w: 96 + i * 2, h: 96 + i * 2, phase: h * 0.19 });
    }
    const trampolines = Array.from({ length: 6 }, (_, t) => ({
      x: 330 + t * ((length - 730) / 5),
      y: t % 2 ? 95 : 520,
      w: t === 5 ? 24 : 136,
      h: t === 5 ? 145 : 22,
      dir: t === 5 ? 1 : t % 2 ? 2 : 0
    }));
    const enemies = Array.from({ length: enemyCount }, (_, e) => ({
      x: 480 + e * ((length - 900) / Math.max(1, enemyCount - 1)),
      y: 180 + ((e * 101 + i * 43) % 300),
      r: 27 + Math.min(15, Math.floor(i / 2) + (e % 3) * 2),
      amp: 115 + i * 8 + (e % 4) * 12,
      drift: 40 + i * 6 + (e % 5) * 9,
      speed: 1.9 + i * 0.18 + (e % 4) * 0.28,
      phase: e * 0.74 + i * 0.31
    }));
    return {
      name: names[i],
      subtitle: "A faster bad-guy gauntlet",
      theme,
      secret: true,
      length,
      colors: palettes[i % palettes.length],
      tramp: i % 2 ? "#9ef0ff" : "#fff06a",
      hazards,
      trampolines,
      enemies
    };
  }

  const questionBank = {
    science: [
      ["What do plants need to make food?", ["Sunlight", "Moon rocks", "Sand only", "Plastic"], 0],
      ["Which force pulls things toward Earth?", ["Gravity", "Static", "Echoes", "Friction only"], 0],
      ["Water freezes at what temperature?", ["32 F / 0 C", "90 F", "150 F", "212 F"], 0],
      ["Which body part helps you breathe?", ["Lungs", "Elbows", "Teeth", "Hair"], 0],
      ["What gas do people breathe in?", ["Oxygen", "Helium", "Smoke", "Steam"], 0],
      ["Which is a source of light?", ["Flashlight", "Blanket", "Chair", "Spoon"], 0],
      ["What do magnets pull most strongly?", ["Iron", "Wood", "Paper", "Water"], 0],
      ["What tool measures temperature?", ["Thermometer", "Ruler", "Compass", "Scale"], 0],
      ["Which change makes ice melt?", ["Warming it", "Coloring it", "Counting it", "Folding it"], 0],
      ["What do roots take from soil?", ["Water", "Moonlight", "Plastic", "Smoke"], 0]
    ],
    animals: [
      ["Which animal is a mammal?", ["Dolphin", "Lizard", "Frog", "Goldfish"], 0],
      ["What do bees make?", ["Honey", "Bread", "Glass", "Snow"], 0],
      ["A baby goat is called a...", ["Kid", "Cub", "Calf", "Chick"], 0],
      ["Which animal has a trunk?", ["Elephant", "Penguin", "Rabbit", "Seal"], 0],
      ["Which animal is known for stripes?", ["Zebra", "Chicken", "Whale", "Mouse"], 0],
      ["What does a caterpillar become?", ["Butterfly", "Shark", "Horse", "Snail"], 0],
      ["Which animal lays eggs?", ["Chicken", "Dog", "Cow", "Cat"], 0],
      ["Which animal lives in a hive?", ["Bee", "Tiger", "Frog", "Horse"], 0],
      ["Which animal can change color?", ["Chameleon", "Goat", "Eagle", "Bear"], 0],
      ["What do pandas mostly eat?", ["Bamboo", "Pizza", "Rocks", "Grasshoppers"], 0]
    ],
    geography: [
      ["What is the largest ocean?", ["Pacific", "Atlantic", "Indian", "Arctic"], 0],
      ["Which is a continent?", ["Africa", "Utah", "Paris", "Nile"], 0],
      ["A map key helps you understand...", ["Symbols", "Weather only", "Music", "Recipes"], 0],
      ["The equator is an imaginary line around...", ["Earth", "The Moon", "A car", "A book"], 0],
      ["Which is a desert?", ["Sahara", "Amazon", "Pacific", "Everest"], 0],
      ["What do we call a very tall landform?", ["Mountain", "Island", "River", "Valley"], 0],
      ["Which direction is opposite north?", ["South", "East", "West", "Up"], 0],
      ["Which is a city?", ["Paris", "Africa", "Pacific", "Sahara"], 0],
      ["What is water flowing across land called?", ["River", "Hill", "Cave", "Road"], 0],
      ["A globe is a model of...", ["Earth", "A house", "The Sun", "A car"], 0]
    ],
    space: [
      ["What planet do we live on?", ["Earth", "Mars", "Jupiter", "Venus"], 0],
      ["The Sun is a...", ["Star", "Planet", "Comet", "Moon"], 0],
      ["Which planet has rings?", ["Saturn", "Mercury", "Earth", "Mars"], 0],
      ["Astronauts travel to space in a...", ["Rocket", "Submarine", "Tractor", "Skateboard"], 0],
      ["What orbits Earth?", ["The Moon", "A toaster", "A tree", "A bicycle"], 0],
      ["Which planet is red?", ["Mars", "Neptune", "Earth", "Saturn"], 0],
      ["What do we call a rock from space?", ["Meteor", "Island", "Cloud", "Cave"], 0],
      ["Which is farthest from Earth?", ["A star", "A kite", "A mountain", "A plane"], 0],
      ["What helps astronauts breathe in space?", ["Space suit", "Backpack only", "Umbrella", "Helmet sticker"], 0],
      ["What is a group of stars called?", ["Constellation", "Continent", "Recipe", "Compass"], 0]
    ],
    vocabulary: [
      ["Which word means very big?", ["Huge", "Tiny", "Quiet", "Late"], 0],
      ["A synonym for fast is...", ["Quick", "Slow", "Cold", "Small"], 0],
      ["The opposite of brave is...", ["Afraid", "Happy", "Loud", "Round"], 0],
      ["Which is a noun?", ["Castle", "Jumping", "Bright", "Quickly"], 0],
      ["Which word means not noisy?", ["Quiet", "Huge", "Wet", "Fast"], 0],
      ["A synonym for happy is...", ["Glad", "Angry", "Tiny", "Late"], 0],
      ["The opposite of empty is...", ["Full", "Small", "Soft", "Round"], 0],
      ["Which is an action word?", ["Run", "Blue", "Table", "Silent"], 0],
      ["Which word means to look closely?", ["Inspect", "Ignore", "Drop", "Melt"], 0],
      ["The opposite of above is...", ["Below", "Before", "Beside", "Behind"], 0]
    ],
    general: [
      ["How many days are in a week?", ["7", "5", "9", "12"], 0],
      ["Which shape has three sides?", ["Triangle", "Square", "Circle", "Hexagon"], 0],
      ["What do you use to tell time?", ["Clock", "Fork", "Pillow", "Crayon"], 0],
      ["Which season is usually snowy?", ["Winter", "Summer", "Spring", "Fall"], 0],
      ["How many cents are in a dollar?", ["100", "10", "25", "60"], 0],
      ["Which tool cuts paper?", ["Scissors", "Spoon", "Pillow", "Clock"], 0],
      ["Which shape is round?", ["Circle", "Triangle", "Square", "Star"], 0],
      ["What color do red and yellow make?", ["Orange", "Purple", "Green", "Blue"], 0],
      ["Which meal is usually in the morning?", ["Breakfast", "Dinner", "Dessert", "Snack"], 0],
      ["How many wheels are on most bicycles?", ["2", "1", "3", "4"], 0]
    ]
  };

  function loadSave() {
    try {
      return JSON.parse(localStorage.getItem(STORE)) || defaultSave();
    } catch {
      return defaultSave();
    }
  }

  function normalizeSave(raw) {
    const base = defaultSave();
    const next = { ...base, ...(raw || {}) };
    next.completed = next.completed || {};
    next.badges = next.badges || {};
    next.sessions = Array.isArray(next.sessions) ? next.sessions : [];
    next.topicStats = next.topicStats || {};
    next.missed = next.missed || {};
    next.bestTimes = next.bestTimes || {};
    next.unlockedSkins = next.unlockedSkins || { classic: true };
    next.currentSkin = next.unlockedSkins[next.currentSkin] ? next.currentSkin : "classic";
    next.stars = Number.isFinite(next.stars) ? next.stars : 0;
    next.lifetimeStars = Number.isFinite(next.lifetimeStars) ? next.lifetimeStars : 0;
    next.lastPrompts = next.lastPrompts || {};
    next.seenTutorial = Boolean(next.seenTutorial);
    next.secretUnlocked = Boolean(next.secretUnlocked);
    return next;
  }

  function defaultSave() {
    return {
      maxLevel: 0,
      completed: {},
      badges: {},
      sessions: [],
      answered: 0,
      correct: 0,
      topicStats: {},
      missed: {},
      bestTimes: {},
      stars: 0,
      lifetimeStars: 0,
      unlockedSkins: { classic: true },
      currentSkin: "classic",
      lastPrompts: {},
      seenTutorial: false,
      secretUnlocked: false
    };
  }

  function persist() {
    localStorage.setItem(STORE, JSON.stringify(save));
  }

  function resize() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function showMenu() {
    state.screen = "menu";
    setTouchControls(false);
    overlay.classList.remove("hidden");
    overlay.innerHTML = document.getElementById("menuTemplate").innerHTML;
    overlay.querySelector(".button-row").insertAdjacentHTML("beforebegin", `<div class="wallet">Stars: <strong>${save.stars}</strong> · Skin: <strong>${escapeHtml(currentSkin().name)}</strong></div>`);
    bindMenu();
  }

  function bindMenu() {
    const $ = (id) => overlay.querySelector("#" + id);
    $("playerName").value = settings.player;
    $("topicSelect").value = settings.topic;
    $("difficultySelect").value = settings.difficulty;
    $("factsSelect").value = settings.facts;
    $("soundToggle").checked = settings.sound;
    $("motionToggle").checked = settings.reducedMotion;
    $("musicVolume").value = settings.musicVolume;
    $("sfxVolume").value = settings.sfxVolume;
    $("continueGame").disabled = save.maxLevel <= 0;
    $("startGame").addEventListener("click", () => {
      readSettings();
      startLevel(0, true);
    });
    $("continueGame").addEventListener("click", () => {
      readSettings();
      startLevel(nextRecommendedLevel(), true);
    });
    $("shopBtn").addEventListener("click", showShop);
    $("dashboardBtn").addEventListener("click", showDashboard);
    $("creditsBtn").addEventListener("click", showCredits);
    overlay.querySelectorAll("input,select").forEach((el) => el.addEventListener("change", readSettings));
    function readSettings() {
      settings.player = $("playerName").value.trim() || "Ollie";
      settings.topic = $("topicSelect").value;
      settings.difficulty = $("difficultySelect").value;
      settings.facts = $("factsSelect").value;
      settings.sound = $("soundToggle").checked;
      settings.reducedMotion = $("motionToggle").checked;
      settings.musicVolume = Number($("musicVolume").value);
      settings.sfxVolume = Number($("sfxVolume").value);
      muteBtn.textContent = settings.sound ? "♪" : "x";
      muteBtn.setAttribute("aria-label", settings.sound ? "Sound on" : "Sound off");
    }
  }

  function showDashboard() {
    setTouchControls(false);
    const accuracy = save.answered ? Math.round((save.correct / save.answered) * 100) : 0;
    const missed = Object.entries(save.missed).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const shownLevels = visibleLevels();
    const completedVisible = shownLevels.filter((item) => save.completed[item.index]).length;
    overlay.innerHTML = `
      <section class="panel">
        <h2>Parent Dashboard</h2>
        <p class="small">Everything is stored locally in this browser. Nothing is sent to a server.</p>
        <div class="stat-grid">
          <div class="stat"><span>Answered</span><strong>${save.answered}</strong></div>
          <div class="stat"><span>Accuracy</span><strong>${accuracy}%</strong></div>
          <div class="stat"><span>Levels</span><strong>${completedVisible}/${shownLevels.length}</strong></div>
          <div class="stat"><span>Stars</span><strong>${save.stars}</strong></div>
        </div>
        <h3>Progress Map</h3>
        <div class="map">${shownLevels.map(({ level, index, label }) => `<button type="button" data-level="${index}" class="${save.completed[index] ? "complete" : ""}">${label}<br>${level.name}</button>`).join("")}</div>
        <h3>Practice Again</h3>
        <p>${missed.length ? missed.map(([q, n]) => `${q} (${n})`).join("<br>") : "No missed questions yet."}</p>
        <div class="button-row">
          <button id="shopBtn" type="button">Shop</button>
          <button id="downloadCsv" type="button">Download CSV</button>
          <button id="resetProgress" type="button">Reset Progress</button>
          <button id="backMenu" class="primary" type="button">Back</button>
        </div>
      </section>`;
    overlay.querySelector("#backMenu").addEventListener("click", showMenu);
    overlay.querySelector("#shopBtn").addEventListener("click", showShop);
    overlay.querySelector("#resetProgress").addEventListener("click", () => {
      if (confirm("Reset Bouncer progress on this browser?")) {
        Object.assign(save, defaultSave());
        persist();
        showDashboard();
      }
    });
    overlay.querySelector("#downloadCsv").addEventListener("click", downloadCsv);
    overlay.querySelectorAll("[data-level]").forEach((btn) => btn.addEventListener("click", () => startLevel(Number(btn.dataset.level), true)));
  }

  function showShop() {
    state.screen = "shop";
    setTouchControls(false);
    overlay.classList.remove("hidden");
    overlay.innerHTML = `
      <section class="panel">
        <div class="shop-header">
          <div>
            <p class="eyebrow">Star shop</p>
            <h2>Unlock Bouncer Skins</h2>
          </div>
          <div class="wallet">Stars: <strong>${save.stars}</strong></div>
        </div>
        <div class="shop-grid">
          ${skins.map((skin) => {
            const owned = Boolean(save.unlockedSkins[skin.id]);
            const active = save.currentSkin === skin.id;
            const mysteryAvailable = !skin.mystery || owned || nextMysterySkin()?.id === skin.id;
            const canBuy = save.stars >= skin.cost && mysteryAvailable;
            const displayName = skin.mystery && !owned ? mysteryLabel(skin) : skin.name;
            const powerText = skin.mystery ? (owned ? skin.power : mysteryAvailable ? "Mystery power unlocks after purchase." : "Unlock previous mystery skins first.") : "";
            return `
              <article class="skin-card ${skin.id} ${active ? "active" : ""} ${skin.mystery && !owned ? "mystery" : ""}">
                <div class="skin-preview" style="--skin:${skin.fill};--glow:${skin.glow};--ink:${skin.ink}"></div>
                <h3>${escapeHtml(displayName)}</h3>
                <p class="small">${owned ? "Unlocked" : `${skin.cost} stars`}${powerText ? `<br>${escapeHtml(powerText)}` : ""}</p>
                <button type="button" data-skin="${skin.id}" ${!owned && !canBuy ? "disabled" : ""}>${active ? "Equipped" : owned ? "Equip" : mysteryAvailable ? "Buy" : "Locked"}</button>
              </article>`;
          }).join("")}
        </div>
        <p class="small">Collect stars in levels. Finish a level to bank the stars you picked up.</p>
        <div class="button-row"><button id="backMenu" class="primary" type="button">Back</button></div>
      </section>`;
    overlay.querySelector("#backMenu").addEventListener("click", showMenu);
    overlay.querySelectorAll("[data-skin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const skin = skins.find((item) => item.id === btn.dataset.skin);
        if (!skin) return;
        if (!save.unlockedSkins[skin.id]) {
          if (save.stars < skin.cost) return;
          save.stars -= skin.cost;
          save.unlockedSkins[skin.id] = true;
          save.badges["First Shop Unlock"] = true;
        }
        save.currentSkin = skin.id;
        persist();
        showShop();
      });
    });
  }

  function showCredits() {
    setTouchControls(false);
    overlay.innerHTML = `
      <section class="panel sketch">
        <img src="assets/ollie-level-sketch.jpg" alt="Ollie's hand-drawn Bouncer level sketch">
        <div>
          <p class="eyebrow">Special credit</p>
          <h2>Original game idea by Ollie, age 8</h2>
          <p>Level 1, Lava Leap, is based on this drawing: a rounded arena, orange hazards, wall bumpers, and one determined yellow smiley.</p>
          <p class="small">The final level turns the whole game into a living sketchbook as a nod to the original idea.</p>
          <div class="button-row"><button id="backMenu" class="primary" type="button">Back</button></div>
        </div>
      </section>`;
    overlay.querySelector("#backMenu").addEventListener("click", showMenu);
  }

  function startLevel(index, resetRun) {
    if (!canPlayLevel(index)) {
      showMenu();
      return;
    }
    if (!save.seenTutorial && index === 0 && resetRun) {
      showTutorial(index, resetRun);
      return;
    }
    audio.unlock();
    state.screen = "playing";
    setTouchControls(true);
    state.levelIndex = index;
    state.cameraX = 0;
    state.elapsed = 0;
    state.paused = false;
    state.slowmo = 0;
    const skin = currentSkin();
    state.invincible = skin.id === "mystery2" ? 7.5 : 1.8;
    state.magnet = skin.id === "mystery4" ? 8 : 0;
    state.tiny = 0;
    state.boost = 0;
    state.message = levels[index].name;
    state.messageTimer = 2.2;
    state.celebration = "";
    state.celebrationTimer = 0;
    state.particles.length = 0;
    const level = levels[index];
    state.hazards = level.hazards.map((h) => ({ ...mapRectY(h), hitFlash: 0 }));
    state.trampolines = level.trampolines.map((t) => ({ ...mapRectY(t), spring: 0 }));
    state.enemies = (level.enemies || []).map((enemy, i) => ({
      ...enemy,
      baseX: enemy.x,
      y: mapY(enemy.y),
      r: Math.max(22, mapSize(enemy.r) * 0.78),
      amp: mapSize(enemy.amp),
      baseY: mapY(enemy.y),
      alive: true,
      hitFlash: 0,
      id: i
    }));
    state.lasers = [];
    state.shootCooldown = 0;
    state.defeatedEnemies = 0;
    state.collectiblesList = Array.from({ length: 18 }, (_, i) => ({
      x: 260 + i * ((level.length - 560) / 17),
      y: mapY(120 + ((i * 97) % 360)),
      r: Math.max(9, mapSize(11) * 0.82),
      got: false,
      spin: i
    }));
    state.powerupsList = Array.from({ length: Math.min(5, 2 + Math.floor(index / 2)) }, (_, i) => {
      const type = powerupTypes[(i + index) % powerupTypes.length];
      return {
        ...type,
        x: 520 + i * ((level.length - 1050) / Math.max(1, Math.min(5, 2 + Math.floor(index / 2)) - 1)),
        y: mapY(125 + ((i * 131 + index * 41) % 330)),
        r: Math.max(15, mapSize(18) * 0.82),
        got: false,
        pulse: i
      };
    });
    state.checkpoints = [0, level.length * 0.28, level.length * 0.56, level.length * 0.78];
    player.x = 130;
    player.y = innerHeight * 0.52;
    player.vy = 0;
    player.vx = speedForLevel(index);
    player.r = 24;
    player.face = "ready";
    player.trail.length = 0;
    state.collectibles = 0;
    state.earnedStars = 0;
    if (resetRun) {
      state.score = 0;
      state.streak = 0;
      state.correct = 0;
      state.answered = 0;
    }
    overlay.classList.add("hidden");
    overlay.innerHTML = "";
    audio.music(level.theme);
    if (level.secret) {
      state.celebration = currentSkin().id === "pink" ? "Space fires bubble spread!" : "Space shoots lasers!";
      state.celebrationTimer = 2.4;
    }
    updateHud();
  }

  function showTutorial(index, resetRun) {
    state.screen = "tutorial";
    setTouchControls(false);
    overlay.classList.remove("hidden");
    overlay.innerHTML = `
      <section class="panel tutorial-panel">
        <p class="eyebrow">Training bounce</p>
        <h2>How to Play</h2>
        <div class="tutorial-grid">
          <div><strong>Move</strong><span>Use up/down keys, W/S, or the big touch buttons.</span></div>
          <div><strong>Dodge</strong><span>Hazards ask a question and rewind you to a checkpoint.</span></div>
          <div><strong>Collect</strong><span>Stars buy skins. Bubbles give short power-ups.</span></div>
          <div><strong>Win</strong><span>Reach the finish line to bank your stars and unlock harder levels.</span></div>
        </div>
        <div class="button-row"><button id="tutorialStart" class="primary" type="button">Start Bouncing</button></div>
      </section>`;
    overlay.querySelector("#tutorialStart").addEventListener("click", () => {
      save.seenTutorial = true;
      persist();
      startLevel(index, resetRun);
    });
  }

  function speedForLevel(index) {
    const base = settings.difficulty === "easy" ? 205 : settings.difficulty === "hard" ? 285 : 245;
    return base + index * 18 + (currentSkin().id === "mystery3" ? 95 : 0);
  }

  function update(time) {
    const rawDt = Math.min(0.033, (time - state.lastTime) / 1000 || 0.016);
    state.lastTime = time;
    const dt = state.paused ? 0 : rawDt * (state.slowmo > 0 ? 0.35 : 1);
    if (state.screen === "playing") stepGame(dt, rawDt);
    draw(rawDt);
    requestAnimationFrame(update);
  }

  function stepGame(dt, rawDt) {
    const level = levels[state.levelIndex];
    state.elapsed += dt;
    state.slowmo = Math.max(0, state.slowmo - rawDt);
    state.invincible = Math.max(0, state.invincible - rawDt);
    state.magnet = Math.max(0, state.magnet - rawDt);
    state.tiny = Math.max(0, state.tiny - rawDt);
    state.boost = Math.max(0, state.boost - rawDt);
    state.shootCooldown = Math.max(0, state.shootCooldown - rawDt);
    state.celebrationTimer = Math.max(0, state.celebrationTimer - rawDt);
    if (state.celebrationTimer <= 0) state.celebration = "";
    state.messageTimer = Math.max(0, state.messageTimer - rawDt);
    if (state.messageTimer <= 0) state.message = "";
    player.r = state.tiny > 0 ? 17 : 24;

    const up = state.keys.has("ArrowUp") || state.keys.has("KeyW");
    const down = state.keys.has("ArrowDown") || state.keys.has("KeyS");
    const accel = (settings.difficulty === "hard" ? 880 : settings.difficulty === "easy" ? 700 : 780) + state.levelIndex * 7;
    if (up) player.vy -= accel * dt;
    if (down) player.vy += accel * dt;
    player.vy *= Math.pow(0.82, dt * 10);
    player.vy = clamp(player.vy, -620, 620);
    const boostSpeed = state.boost > 0 ? 70 : 0;
    player.x += (player.vx + boostSpeed) * dt;
    player.y += player.vy * dt;
    player.squash = Math.max(0, player.squash - dt * 5);
    if (player.y < 88 + player.r) bounceVertical(1);
    if (player.y > innerHeight - 78 - player.r) bounceVertical(-1);
    state.cameraX = Math.max(0, player.x - innerWidth * 0.3);
    if (!settings.reducedMotion) {
      player.trail.unshift({ x: player.x, y: player.y, life: 1 });
      player.trail = player.trail.filter((p, i) => i < 14 && (p.life -= dt * 2.8) > 0);
    }

    for (const t of state.trampolines) {
      t.spring = Math.max(0, t.spring - dt * 6);
      if (circleRect(player, t)) {
        t.spring = 1;
        player.squash = 1;
        if (t.dir === 0) player.vy = -520;
        if (t.dir === 2) player.vy = 520;
        if (t.dir === 1) {
          player.vx = Math.max(player.vx, speedForLevel(state.levelIndex) + 70);
          player.vy += (player.y < t.y + t.h / 2 ? -160 : 160);
        }
        state.score += 35;
        burst(player.x, player.y, level.tramp, 12);
        audio.sfx("bounce");
        player.face = "wow";
      }
    }

    for (const c of state.collectiblesList) {
      if (!c.got && state.magnet > 0 && dist(player.x, player.y, c.x, c.y) < 190) {
        c.x += (player.x - c.x) * dt * 3.2;
        c.y += (player.y - c.y) * dt * 3.2;
      }
      c.spin += dt * 4;
      if (!c.got && dist(player.x, player.y, c.x, c.y) < player.r + c.r) {
        c.got = true;
        state.collectibles++;
        const starValue = currentSkin().id === "mystery1" ? 2 : 1;
        state.earnedStars += starValue;
        state.score += 50 * starValue;
        audio.sfx("coin");
        burst(c.x, c.y, "#ffe66a", 10);
      }
    }

    for (const p of state.powerupsList) {
      p.pulse += dt * 4;
      if (!p.got && dist(player.x, player.y, p.x, p.y) < player.r + p.r) {
        p.got = true;
        applyPowerup(p.id);
        state.score += 90;
        audio.sfx("power");
        burst(p.x, p.y, p.color, 22);
      }
    }

    updateLasersAndEnemies(dt);

    for (const h of state.hazards) {
      h.hitFlash = Math.max(0, h.hitFlash - dt);
      applyHazardForces(h, dt);
      if (state.invincible <= 0 && hazardHit(h)) {
        h.hitFlash = 0.6;
        triggerQuestion(h);
        return;
      }
    }

    if (player.x > level.length) completeLevel();
    state.particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.life -= dt;
    });
    state.particles = state.particles.filter((p) => p.life > 0);
    updateHud();
  }

  function updateLasersAndEnemies(dt) {
    if (!state.enemies.length) return;
    for (const laser of state.lasers) {
      laser.x += laser.vx * dt;
      laser.y += (laser.vy || 0) * dt;
      laser.life -= dt;
    }
    state.lasers = state.lasers.filter((laser) => laser.life > 0 && laser.x - state.cameraX < innerWidth + 90);

    for (const enemy of state.enemies) {
      if (!enemy.alive) continue;
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      enemy.x = enemy.baseX + Math.sin(state.elapsed * enemy.speed * 0.62 + enemy.phase) * enemy.drift;
      enemy.y = enemy.baseY + Math.sin(state.elapsed * enemy.speed + enemy.phase) * enemy.amp;

      for (const laser of state.lasers) {
        if (laser.hit || dist(laser.x, laser.y, enemy.x, enemy.y) > enemy.r + 12) continue;
        laser.hit = true;
        enemy.alive = false;
        state.defeatedEnemies++;
        state.score += 180;
        state.celebration = ["Zap!", "Bad guy bounced!", "Laser hit!"][state.defeatedEnemies % 3];
        state.celebrationTimer = 1;
        if (currentSkin().id === "mystery5") state.slowmo = Math.max(state.slowmo, 1.6);
        audio.sfx("laserHit");
        burst(enemy.x, enemy.y, "#69f7ff", 28);
        break;
      }

      if (state.invincible <= 0 && dist(player.x, player.y, enemy.x, enemy.y) < player.r + enemy.r) {
        enemy.hitFlash = 0.6;
        triggerQuestion({ type: "badGuy", x: enemy.x - enemy.r, y: enemy.y - enemy.r, w: enemy.r * 2, h: enemy.r * 2 });
        return;
      }
    }
    state.lasers = state.lasers.filter((laser) => !laser.hit);
  }

  function applyHazardForces(h, dt) {
    if ((h.type === "wind" || h.type === "waterfall") && rectNearPlayer(h, 70)) {
      player.vy += (h.type === "waterfall" ? 260 : Math.sin(state.elapsed * 4 + h.phase * 5) * 420) * verticalScale() * dt;
    }
    if (h.type === "gravity") {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const d = Math.max(80, dist(player.x, player.y, cx, cy));
      if (d < 260) {
        player.vy += ((cy - player.y) / d) * 540 * dt;
        player.vx += ((cx - player.x) / d) * 95 * dt;
      }
    }
  }

  function triggerQuestion(hazard) {
    state.screen = "question";
    setTouchControls(false);
    state.slowmo = 2;
    player.face = "oops";
    audio.sfx("hit");
    burst(player.x, player.y, "#ff7d9d", 26);
    const q = makeQuestion();
    state.activeQuestion = { ...q, hazard };
    overlay.classList.remove("hidden");
    overlay.innerHTML = `
      <section class="panel">
        <p class="eyebrow">Nice dodge practice</p>
        <h2>Answer to bounce back</h2>
        <div class="question-text">${escapeHtml(q.prompt)}</div>
        <div class="answers">${q.answers.map((a, i) => `<button type="button" data-answer="${i}">${escapeHtml(a)}</button>`).join("")}</div>
        <p class="small">Mistakes are practice. A correct answer gives ${q.reward}.</p>
      </section>`;
    overlay.querySelectorAll("[data-answer]").forEach((btn) => {
      btn.addEventListener("click", () => answerQuestion(Number(btn.dataset.answer)));
    });
  }

  function answerQuestion(index) {
    const q = state.activeQuestion;
    state.answered++;
    save.answered++;
    save.topicStats[settings.topic] = save.topicStats[settings.topic] || { answered: 0, correct: 0 };
    save.topicStats[settings.topic].answered++;
    if (index === q.correct) {
      state.correct++;
      save.correct++;
      save.topicStats[settings.topic].correct++;
      state.streak++;
      state.score += 240 + state.streak * 15;
      save.badges["First Bounce"] = true;
      if (state.streak >= 10) save.badges["Ten Correct Answers"] = true;
      if (settings.topic === "multiplication" && state.streak >= 5) save.badges["Multiplication Master"] = true;
      reward(q.reward);
      persist();
      state.message = ["Great bounce!", "Correct!", "Smiley saved!", "Clean rebound!"][Math.floor(Math.random() * 4)];
      state.messageTimer = 1.6;
      player.face = "happy";
      audio.sfx("correct");
      burst(player.x, player.y, "#7ff5bf", 34);
      resumeFromCheckpoint();
    } else {
      state.streak = 0;
      save.missed[q.prompt] = (save.missed[q.prompt] || 0) + 1;
      persist();
      audio.sfx("wrong");
      const right = q.answers[q.correct];
      overlay.querySelector(".small").textContent = `Almost. Hint: the answer is ${right}. Try again and keep bouncing.`;
    }
  }

  function reward(kind) {
    if (kind === "a shield") state.invincible = 4.5;
    if (kind === "slow motion") state.slowmo = 4;
    if (kind === "a speed boost") player.vx += 70;
    if (kind === "a bigger bounce") player.vy = -520;
  }

  function applyPowerup(kind) {
    if (kind === "shield") {
      state.invincible = Math.max(state.invincible, 6);
      state.celebration = "Shield bubble!";
    }
    if (kind === "slow") {
      state.slowmo = Math.max(state.slowmo, 5);
      state.celebration = "Slow bubble!";
    }
    if (kind === "magnet") {
      state.magnet = 7;
      state.celebration = "Star magnet!";
    }
    if (kind === "tiny") {
      state.tiny = 7;
      state.celebration = "Tiny bounce!";
    }
    if (kind === "boost") {
      state.boost = 6;
      state.celebration = "Speed boost!";
    }
    state.celebrationTimer = 1.8;
  }

  function shootLaser() {
    const level = levels[state.levelIndex];
    if (state.screen !== "playing" || !state.enemies.length || state.shootCooldown > 0) return;
    const skin = currentSkin();
    const bubblegum = skin.id === "pink";
    const rainbow = skin.id === "mystery6";
    state.shootCooldown = bubblegum ? 0.08 : rainbow ? 0.12 : 0.16;
    const spread = bubblegum ? [-210, 0, 210] : rainbow ? [-280, -140, 0, 140, 280] : [0];
    for (let i = 0; i < spread.length; i++) {
      const vy = spread[i];
      state.lasers.push({
        x: player.x + player.r + 8,
        y: player.y,
        vx: bubblegum ? 880 : rainbow ? 930 : 960,
        vy,
        life: bubblegum ? 1.05 : rainbow ? 1.12 : 1.18,
        color: bubblegum ? "#ff8fc7" : rainbow ? ["#ff4f77", "#ffcf32", "#64ffc9", "#69f7ff", "#b979ff"][i] : skin.id === "gold" ? "#fff06a" : "#69f7ff",
        bubble: bubblegum,
        hit: false
      });
    }
    player.face = "wow";
    audio.sfx(bubblegum ? "bubbleShot" : rainbow ? "novaShot" : "laserShot");
    burst(player.x + player.r, player.y, skin.glow, 6);
  }

  function resumeFromCheckpoint() {
    const cp = state.checkpoints.filter((x) => x < player.x).pop() || 0;
    player.x = Math.max(130, cp + 80);
    player.y = innerHeight * 0.5;
    player.vy = 0;
    player.vx = speedForLevel(state.levelIndex);
    state.cameraX = Math.max(0, player.x - innerWidth * 0.3);
    state.screen = "playing";
    setTouchControls(true);
    state.celebration = "Checkpoint rebound!";
    state.celebrationTimer = 1.2;
    overlay.classList.add("hidden");
    overlay.innerHTML = "";
  }

  function completeLevel() {
    const level = levels[state.levelIndex];
    save.completed[state.levelIndex] = true;
    save.maxLevel = Math.max(save.maxLevel, state.levelIndex + 1);
    save.bestTimes[state.levelIndex] = Math.min(save.bestTimes[state.levelIndex] || Infinity, Math.round(state.elapsed));
    save.stars += state.earnedStars;
    save.lifetimeStars += state.earnedStars;
    save.badges[level.name === "Lava Leap" ? "Lava Legend" : "Curious Explorer"] = true;
    if (state.collectibles >= 14) save.badges["Perfect Level"] = true;
    if (save.lifetimeStars >= 50) save.badges["Star Collector"] = true;
    const secretJustUnlocked = state.levelIndex === MASTER_LEVEL_INDEX && save.unlockedSkins.gold && !save.secretUnlocked;
    if (secretJustUnlocked) {
      save.secretUnlocked = true;
      save.badges["Secret Laser Lair"] = true;
      save.maxLevel = Math.max(save.maxLevel, SECRET_LEVEL_INDEX);
    }
    save.sessions.unshift({
      date: new Date().toISOString(),
      player: settings.player,
      topic: settings.topic,
      level: level.name,
      correct: state.correct,
      answered: state.answered,
      score: state.score,
      stars: state.earnedStars
    });
    save.sessions = save.sessions.slice(0, 12);
    persist();
    state.screen = "complete";
    setTouchControls(false);
    overlay.classList.remove("hidden");
    const nextPlayable = canPlayLevel(state.levelIndex + 1);
    const final = !nextPlayable;
    audio.sfx(final ? "win" : "level");
    overlay.innerHTML = `
      <section class="panel level-card">
        <div>
          <p class="eyebrow">${secretJustUnlocked ? "Secret unlocked" : final ? "Final victory" : "Level complete"}</p>
          <h2>${escapeHtml(level.name)}</h2>
          <p>${secretJustUnlocked ? "Golden Ollie revealed the hidden bad-guy gauntlet." : final ? "The full bad-guy gauntlet is complete." : "Ready for the next bounce?"}</p>
          <div class="stat-grid">
            <div class="stat"><span>Score</span><strong>${state.score}</strong></div>
            <div class="stat"><span>Stars Banked</span><strong>${state.earnedStars}</strong></div>
            <div class="stat"><span>Correct</span><strong>${state.correct}</strong></div>
            <div class="stat"><span>${level.secret ? "Bad Guys" : "Time"}</span><strong>${level.secret ? `${state.defeatedEnemies}/${state.enemies.length}` : `${Math.round(state.elapsed)}s`}</strong></div>
          </div>
          <p class="small">Wallet: ${save.stars} stars · ${Object.keys(save.unlockedSkins).length}/${skins.length} skins unlocked</p>
        </div>
        <div class="button-row">
          ${nextPlayable ? `<button id="nextLevel" class="primary" type="button">${secretJustUnlocked ? "Play Secret Level" : "Next Level"}</button>` : ""}
          <button id="replayLevel" type="button">Replay</button>
          <button id="menuBtn" type="button">Menu</button>
        </div>
      </section>`;
    const next = overlay.querySelector("#nextLevel");
    if (next) next.addEventListener("click", () => startLevel(state.levelIndex + 1, false));
    overlay.querySelector("#replayLevel").addEventListener("click", () => startLevel(state.levelIndex, true));
    overlay.querySelector("#menuBtn").addEventListener("click", showMenu);
  }

  function makeQuestion() {
    const rewards = ["a shield", "slow motion", "a speed boost", "a bigger bounce"];
    const reward = rewards[Math.floor(Math.random() * rewards.length)];
    let topic = settings.topic === "surprise" ? pick(["multiplication", "addsub", "division", "science", "animals", "geography", "space", "vocabulary", "general"]) : settings.topic;
    if (topic === "mixed") topic = pick(["multiplication", "addsub", "division"]);
    if (topic === "multiplication") {
      const max = settings.facts === "5" ? 5 : settings.facts === "10" ? 10 : 12;
      for (let tries = 0; tries < 18; tries++) {
        const a = rand(1, max);
        const b = rand(1, max);
        const prompt = `${a} x ${b} = ?`;
        if (prompt !== save.lastPrompts.multiplication || tries > 10) return numericQuestion(prompt, a * b, reward, "multiplication");
      }
    }
    if (topic === "addsub") {
      const hard = settings.difficulty === "hard";
      let prompt = "";
      let correct = 0;
      for (let tries = 0; tries < 10; tries++) {
        const a = rand(6, hard ? 80 : 30);
        const b = rand(2, hard ? 40 : 18);
        const sub = Math.random() > 0.5;
        prompt = sub ? `${a} - ${Math.min(a, b)} = ?` : `${a} + ${b} = ?`;
        correct = sub ? a - Math.min(a, b) : a + b;
        if (prompt !== save.lastPrompts.addsub || tries > 6) break;
      }
      return numericQuestion(prompt, correct, reward, "addsub");
    }
    if (topic === "division") {
      let prompt = "";
      let ans = 0;
      for (let tries = 0; tries < 10; tries++) {
        const b = rand(2, settings.difficulty === "hard" ? 12 : 9);
        ans = rand(2, settings.difficulty === "hard" ? 12 : 8);
        prompt = `${b * ans} / ${b} = ?`;
        if (prompt !== save.lastPrompts.division || tries > 6) break;
      }
      return numericQuestion(prompt, ans, reward, "division");
    }
    const row = chooseStaticQuestion(topic);
    const correctText = row[1][row[2]];
    const answers = shuffle(row[1].slice());
    save.lastPrompts[topic] = row[0];
    return { prompt: row[0], answers, correct: answers.indexOf(correctText), reward, topic };
  }

  function chooseStaticQuestion(topic) {
    const rows = questionBank[topic] || questionBank.general;
    const missed = rows.filter((row) => save.missed[row[0]]);
    const pool = missed.length && Math.random() < 0.35 ? missed : rows;
    for (let tries = 0; tries < 10; tries++) {
      const row = pick(pool);
      if (row[0] !== save.lastPrompts[topic] || tries > 6) return row;
    }
    return pick(rows);
  }

  function numericQuestion(prompt, correct, reward, topic) {
    const choices = new Set([correct]);
    while (choices.size < 4) choices.add(Math.max(0, correct + rand(-10, 10) || correct + 3));
    const answers = shuffle([...choices].map(String));
    save.lastPrompts[topic] = prompt;
    return { prompt, answers, correct: answers.indexOf(String(correct)), reward, topic };
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function draw(dt) {
    const level = levels[state.levelIndex] || levels[0];
    drawBackground(level, dt);
    drawArena(level);
    drawCollectibles();
    drawPowerups();
    drawTrampolines(level);
    drawHazards(level);
    drawEnemies();
    drawLasers();
    drawPlayer(level);
    drawFinish(level);
    drawParticles();
    drawPowerupStatus();
    drawMessage();
    if (state.paused) drawPause();
  }

  function drawBackground(level) {
    const g = ctx.createLinearGradient(0, 0, 0, innerHeight);
    g.addColorStop(0, level.colors[0]);
    g.addColorStop(0.58, level.colors[1]);
    g.addColorStop(1, "#05070b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    const t = state.elapsed;
    for (let layer = 0; layer < 3; layer++) {
      ctx.globalAlpha = 0.07 + layer * 0.045;
      ctx.fillStyle = layer === 0 ? level.colors[2] : level.colors[3];
      for (let i = 0; i < 20; i++) {
        const x = ((i * 260 - state.cameraX * (0.18 + layer * 0.12) + Math.sin(t + i) * 18) % (innerWidth + 280)) - 120;
        const y = 92 + ((i * 83 + layer * 70) % (innerHeight - 200));
        blob(x, y, 44 + layer * 28, 18 + layer * 12);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawArena(level) {
    const x = -state.cameraX + 35;
    const w = level.length + 120;
    ctx.save();
    ctx.lineWidth = level.theme === "sketch" ? 5 : 3;
    ctx.strokeStyle = level.theme === "sketch" ? "#403936" : "rgba(255,255,255,0.34)";
    ctx.fillStyle = level.theme === "sketch" ? "rgba(255,248,220,0.76)" : "rgba(255,255,255,0.05)";
    roundedArena(x, 74, w, innerHeight - 150, 100);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawTrampolines(level) {
    for (const t of state.trampolines) {
      const x = t.x - state.cameraX;
      const pulse = 1 + t.spring * 0.24;
      ctx.save();
      ctx.translate(x + t.w / 2, t.y + t.h / 2);
      ctx.scale(t.dir === 1 ? pulse : 1, t.dir === 1 ? 1 : pulse);
      ctx.fillStyle = level.tramp;
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 3;
      roundRect(-t.w / 2, -t.h / 2, t.w, t.h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(0,0,0,0.34)";
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        if (t.w > t.h) {
          ctx.moveTo(-t.w / 2 + 18 + i * 20, -t.h / 2 + 3);
          ctx.lineTo(-t.w / 2 + 36 + i * 20, t.h / 2 - 3);
        } else {
          ctx.moveTo(-t.w / 2 + 3, -t.h / 2 + 18 + i * 20);
          ctx.lineTo(t.w / 2 - 3, -t.h / 2 + 36 + i * 20);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawHazards(level) {
    for (const h of state.hazards) {
      const x = h.x - state.cameraX;
      const y = animatedY(h);
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 10;
      ctx.globalAlpha = h.hitFlash > 0 ? 0.55 : 1;
      if (["lava", "spurt", "lightning", "laser"].includes(h.type)) drawWarning(h, x, y);
      switch (h.type) {
        case "lava": drawLava(x, y, h.w, h.h); break;
        case "spurt": drawSpurt(x, y, h.w, h.h); break;
        case "rock": drawRock(x, y, h.w, h.h, level.colors[3]); break;
        case "steam": drawSteam(x, y, h.w, h.h); break;
        case "crumbler": drawCrumbler(x, y, h.w, h.h); break;
        case "vine": drawVine(x, y, h.w, h.h); break;
        case "log": drawLog(x, y, h.w, h.h); break;
        case "plant": drawPlant(x, y, h.w, h.h); break;
        case "coconut": drawCoconut(x, y, h.w, h.h); break;
        case "waterfall": drawWaterfall(x, y, h.w, h.h); break;
        case "icicle": drawIcicle(x, y, h.w, h.h); break;
        case "snowball": drawSnowball(x, y, h.w, h.h); break;
        case "wind": drawWind(x, y, h.w, h.h); break;
        case "icecrack": drawIceCrack(x, y, h.w, h.h); break;
        case "laser": drawLaser(x, y, h.w, h.h); break;
        case "asteroid": drawRock(x, y, h.w, h.h, "#9c8b80"); break;
        case "satellite": drawSatellite(x, y, h.w, h.h); break;
        case "gravity": drawGravity(x, y, h.w, h.h); break;
        case "door": drawDoor(x, y, h.w, h.h); break;
        case "gear": drawGear(x, y, h.w, h.h); break;
        case "piston": drawPiston(x, y, h.w, h.h); break;
        case "conveyor": drawConveyor(x, y, h.w, h.h); break;
        case "lightning": drawLightning(x, y, h.w, h.h); break;
        case "weatherVane": drawGear(x, y, h.w, h.h, true); break;
        case "wall": drawDoor(x, y, h.w, h.h); break;
        case "cloud": drawCloud(x, y, h.w, h.h); break;
        case "doodle": drawDoodle(x, y, h.w, h.h); break;
        case "paperPlane": drawPlane(x, y, h.w, h.h); break;
        case "pencil": drawPencil(x, y, h.w, h.h); break;
        case "math": drawMath(x, y, h.w, h.h); break;
        case "eraser": drawEraser(x, y, h.w, h.h); break;
      }
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,248,220,0.22)";
      ctx.lineWidth = 2;
      if (!["wind", "waterfall", "gravity"].includes(h.type)) {
        roundRect(x - 3, y - 3, h.w + 6, h.h + 6, 10);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawEnemies() {
    for (const enemy of state.enemies) {
      if (!enemy.alive) continue;
      const x = enemy.x - state.cameraX;
      if (x < -80 || x > innerWidth + 80) continue;
      ctx.save();
      ctx.translate(x, enemy.y);
      const pulse = 1 + Math.sin(state.elapsed * 6 + enemy.phase) * 0.05;
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "#ff4d7a";
      ctx.shadowBlur = enemy.hitFlash > 0 ? 28 : 16;
      ctx.fillStyle = enemy.hitFlash > 0 ? "#fff06a" : "#8f1d4b";
      circle(0, 0, enemy.r);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffd2df";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#fff8dc";
      triangle(-enemy.r * 0.5, -enemy.r * 0.65, -enemy.r * 0.05, -enemy.r * 0.25, -enemy.r * 0.72, -enemy.r * 0.12);
      ctx.fill();
      triangle(enemy.r * 0.5, -enemy.r * 0.65, enemy.r * 0.05, -enemy.r * 0.25, enemy.r * 0.72, -enemy.r * 0.12);
      ctx.fill();
      ctx.fillStyle = "#12020a";
      circle(-enemy.r * 0.32, -enemy.r * 0.1, 4);
      circle(enemy.r * 0.32, -enemy.r * 0.1, 4);
      ctx.fill();
      ctx.strokeStyle = "#12020a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, enemy.r * 0.32, enemy.r * 0.28, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawLasers() {
    for (const laser of state.lasers) {
      const x = laser.x - state.cameraX;
      if (x < -40 || x > innerWidth + 80) continue;
      ctx.save();
      if (laser.bubble) {
        ctx.fillStyle = "rgba(255,143,199,0.74)";
        ctx.strokeStyle = "#ffe0f0";
        ctx.shadowColor = "#ff8fc7";
        ctx.shadowBlur = 14;
        circle(x, laser.y, 11);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.72)";
        circle(x - 3, laser.y - 4, 3);
        ctx.fill();
        ctx.restore();
        continue;
      }
      ctx.strokeStyle = laser.color;
      ctx.shadowColor = laser.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 18, laser.y);
      ctx.lineTo(x + 30, laser.y);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x - 10, laser.y);
      ctx.lineTo(x + 20, laser.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCollectibles() {
    for (const c of state.collectiblesList) {
      if (c.got) continue;
      const x = c.x - state.cameraX;
      if (x < -40 || x > innerWidth + 40) continue;
      ctx.save();
      ctx.translate(x, c.y);
      ctx.rotate(c.spin);
      ctx.fillStyle = "#ffe66a";
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      star(0, 0, 5, c.r, c.r * 0.45);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPowerups() {
    for (const p of state.powerupsList) {
      if (p.got) continue;
      const x = p.x - state.cameraX;
      if (x < -60 || x > innerWidth + 60) continue;
      ctx.save();
      ctx.translate(x, p.y);
      const pulse = 1 + Math.sin(p.pulse) * 0.08;
      ctx.scale(pulse, pulse);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = p.color;
      circle(0, 0, p.r);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.86)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#071018";
      ctx.font = "900 13px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.label[0], 0, 1);
      ctx.restore();
    }
  }

  function drawPlayer(level) {
    const skin = currentSkin();
    for (const p of player.trail) {
      ctx.globalAlpha = p.life * 0.28;
      ctx.fillStyle = skin.trail || level.colors[3];
      circle(p.x - state.cameraX, p.y, player.r * p.life);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const x = player.x - state.cameraX;
    const squash = player.squash;
    ctx.save();
    ctx.translate(x, player.y);
    ctx.scale(1 + squash * 0.18, 1 - squash * 0.13);
    ctx.shadowColor = skin.glow;
    ctx.shadowBlur = state.invincible > 0 ? 28 : 16;
    ctx.fillStyle = skin.fill;
    circle(0, 0, player.r);
    ctx.fill();
    if (skin.id === "gold") {
      drawGoldShimmer(player.r);
    }
    ctx.shadowBlur = 0;
    ctx.strokeStyle = skin.ink;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = skin.ink;
    circle(-8, -7, 3.8);
    circle(8, -7, 3.8);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (player.face === "oops") ctx.arc(0, 10, 9, Math.PI * 1.12, Math.PI * 1.88);
    else if (player.face === "wow") ctx.arc(0, 8, 6, 0, Math.PI * 2);
    else ctx.arc(0, 6, 12, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawGoldShimmer(radius) {
    const t = state.elapsed * 2.8;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = "rgba(255,255,255,0.78)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const a = t + i * 2.1;
      const x = Math.cos(a) * radius * 0.42;
      const y = Math.sin(a * 1.3) * radius * 0.42;
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
    }
    const sweep = (Math.sin(t) + 1) / 2;
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(-radius * 0.45 + sweep * radius * 0.9, -radius * 0.2, radius * 0.18, radius * 0.9, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFinish(level) {
    const x = level.length - state.cameraX;
    ctx.save();
    ctx.fillStyle = "rgba(127,245,191,0.28)";
    ctx.fillRect(x, 104, 24, innerHeight - 208);
    ctx.fillStyle = "#7ff5bf";
    ctx.font = "900 18px system-ui";
    ctx.fillText("FINISH", x - 18, 94);
    ctx.restore();
  }

  function drawParticles() {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      circle(p.x - state.cameraX, p.y, p.size * Math.max(0.2, p.life));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMessage() {
    if (!state.message) return;
    const y = innerWidth < 600 ? 164 : 104;
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.messageTimer);
    ctx.fillStyle = "rgba(5, 11, 16, 0.68)";
    roundRect(innerWidth / 2 - 190, y, 380, 62, 8);
    ctx.fill();
    ctx.fillStyle = "#fff8dc";
    ctx.textAlign = "center";
    ctx.font = "900 28px system-ui";
    ctx.fillText(state.message, innerWidth / 2, y + 40);
    ctx.restore();
  }

  function drawPowerupStatus() {
    const active = [
      state.invincible > 0 && `Shield ${Math.ceil(state.invincible)}`,
      state.slowmo > 0 && `Slow ${Math.ceil(state.slowmo)}`,
      state.magnet > 0 && `Magnet ${Math.ceil(state.magnet)}`,
      state.tiny > 0 && `Tiny ${Math.ceil(state.tiny)}`,
      state.boost > 0 && `Boost ${Math.ceil(state.boost)}`
    ].filter(Boolean);
    if (!active.length && !state.celebration) return;
    ctx.save();
    ctx.font = "800 14px system-ui";
    ctx.textAlign = "left";
    let y = innerWidth < 600 ? 212 : 82;
    for (const label of active) {
      ctx.fillStyle = "rgba(5, 11, 16, 0.72)";
      roundRect(18, y, 118, 30, 8);
      ctx.fill();
      ctx.fillStyle = "#fff8dc";
      ctx.fillText(label, 30, y + 20);
      y += 36;
    }
    if (state.celebration) {
      ctx.globalAlpha = Math.min(1, state.celebrationTimer);
      ctx.fillStyle = "rgba(5, 11, 16, 0.76)";
      const cy = innerWidth < 600 ? 258 : 172;
      roundRect(innerWidth / 2 - 160, cy, 320, 48, 8);
      ctx.fill();
      ctx.fillStyle = "#7ff5bf";
      ctx.textAlign = "center";
      ctx.font = "900 22px system-ui";
      ctx.fillText(state.celebration, innerWidth / 2, cy + 31);
    }
    ctx.restore();
  }

  function drawPause() {
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "#fff8dc";
    ctx.textAlign = "center";
    ctx.font = "900 48px system-ui";
    ctx.fillText("Paused", innerWidth / 2, innerHeight / 2);
  }

  function hazardHit(h) {
    const y = animatedY(h);
    if (["gravity", "waterfall", "wind"].includes(h.type)) return false;
    return circleRect(player, { ...h, y });
  }

  function animatedY(h) {
    const t = state.elapsed + h.phase * Math.PI * 2;
    const s = verticalScale();
    if (["coconut", "icicle"].includes(h.type)) return h.y + Math.max(0, Math.sin(t * 1.7)) * 120 * s;
    if (["log", "snowball", "asteroid", "paperPlane"].includes(h.type)) return h.y + Math.sin(t * 2) * 70 * s;
    if (["piston", "door", "wall"].includes(h.type)) return h.y + Math.sin(t * 2.2) * 85 * s;
    if (["lightning", "laser", "spurt"].includes(h.type)) return h.y;
    return h.y + Math.sin(t) * 12 * s;
  }

  function circleRect(c, r) {
    const cx = clamp(c.x, r.x, r.x + r.w);
    const cy = clamp(c.y, r.y, r.y + r.h);
    return dist(c.x, c.y, cx, cy) < c.r;
  }

  function rectNearPlayer(r, pad) {
    return player.x > r.x - pad && player.x < r.x + r.w + pad && player.y > r.y - pad && player.y < r.y + r.h + pad;
  }

  function bounceVertical(dir) {
    player.y = clamp(player.y, 88 + player.r, innerHeight - 78 - player.r);
    player.vy = Math.abs(player.vy) * dir * 0.72;
    player.squash = 0.7;
    audio.sfx("wall");
  }

  function burst(x, y, color, count) {
    if (settings.reducedMotion) count = Math.ceil(count * 0.35);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rand(60, 260);
      state.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, gravity: 180, life: Math.random() * 0.7 + 0.35, size: rand(3, 8), color });
    }
  }

  function updateHud() {
    const level = levels[state.levelIndex];
    hudLevel.textContent = `${state.levelIndex + 1}. ${level.name}`;
    hudScore.textContent = `${state.score} pts · ${state.earnedStars} stars`;
    hudStreak.textContent = level.secret ? `${state.defeatedEnemies}/${state.enemies.length} zapped` : `${state.streak} streak`;
  }

  function downloadCsv() {
    const rows = [["date", "player", "topic", "level", "correct", "answered", "score", "stars"]].concat(
      save.sessions.map((s) => [s.date, s.player, s.topic, s.level, s.correct, s.answered, s.score, s.stars || 0])
    );
    const csv = rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "bouncer-progress.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const audio = {
    ctx: null,
    musicTimer: null,
    unlock() {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume();
    },
    sfx(kind) {
      if (!settings.sound || !this.ctx) return;
      const map = {
        bounce: [220, 420, 0.12],
        coin: [680, 920, 0.1],
        hit: [90, 55, 0.22],
        correct: [520, 760, 0.2],
        wrong: [180, 120, 0.18],
        wall: [160, 220, 0.08],
        level: [380, 680, 0.4],
        win: [440, 880, 0.7],
        power: [360, 980, 0.24],
        laserShot: [760, 1240, 0.09],
        laserHit: [900, 360, 0.16],
        bubbleShot: [620, 980, 0.07],
        novaShot: [540, 1280, 0.12]
      };
      const [a, b, dur] = map[kind] || map.coin;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = kind === "hit" ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(a, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, b), now + dur);
      gain.gain.setValueAtTime(settings.sfxVolume * 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    music(theme) {
      if (this.musicTimer) clearInterval(this.musicTimer);
      if (!settings.sound || !this.ctx) return;
      const scale = {
        lava: [196, 247, 294, 392],
        jungle: [220, 262, 330, 392],
        ice: [294, 370, 440, 587],
        space: [196, 294, 392, 523],
        factory: [165, 220, 330, 440],
        storm: [147, 220, 294, 392],
        sketch: [262, 330, 392, 523]
      }[theme] || [220, 330, 440];
      let i = 0;
      this.musicTimer = setInterval(() => {
        if (state.paused || state.screen === "question" || !settings.sound) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = scale[i++ % scale.length];
        gain.gain.setValueAtTime(settings.musicVolume * 0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        osc.connect(gain).connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      }, 520);
    }
  };

  function drawWarning(h, x, y) {
    const on = Math.sin((state.elapsed + h.phase) * 8) > 0;
    if (!on) return;
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(x - 6, y - 6, h.w + 12, h.h + 12, 10);
    ctx.fill();
  }

  function drawLava(x, y, w, h) { ctx.fillStyle = "#ff6b24"; waveRect(x, y, w, h, "#ffd35a"); }
  function drawSpurt(x, y, w, h) { ctx.fillStyle = "#ff7b2c"; flame(x, y, w, h); }
  function drawRock(x, y, w, h, color) { ctx.fillStyle = color; blob(x + w / 2, y + h / 2, w / 2, h / 2); }
  function drawSteam(x, y, w, h) { ctx.strokeStyle = "rgba(235,250,255,0.55)"; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 14, y + h); ctx.bezierCurveTo(x - 40, y + h * 0.7, x + 70, y + h * 0.4, x + i * 12, y); ctx.stroke(); } }
  function drawCrumbler(x, y, w, h) { ctx.fillStyle = "#9b5a35"; roundRect(x, y, w, h, 6); ctx.fill(); ctx.strokeStyle = "#ffc18a"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x + i * 28, y + 3); ctx.lineTo(x + i * 22 + 14, y + h - 3); ctx.stroke(); } }
  function drawVine(x, y, w, h) { ctx.strokeStyle = "#69d36c"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.quadraticCurveTo(x - 80, y + h / 2, x + w / 2, y + h); ctx.stroke(); }
  function drawLog(x, y, w, h) { ctx.fillStyle = "#8d5429"; circle(x + w / 2, y + h / 2, w / 2); ctx.fill(); ctx.strokeStyle = "#ffd08a"; ctx.stroke(); }
  function drawPlant(x, y, w, h) { ctx.fillStyle = "#2fbd55"; blob(x + w / 2, y + h / 2, w / 2, h / 2); ctx.fillStyle = "#ff7d9d"; circle(x + w * 0.55, y + h * 0.48, w * 0.18); ctx.fill(); }
  function drawCoconut(x, y, w, h) { ctx.fillStyle = "#9b602d"; circle(x + w / 2, y + h / 2, w / 2); ctx.fill(); }
  function drawWaterfall(x, y, w, h) { ctx.fillStyle = "rgba(90,210,255,0.55)"; roundRect(x, y, w, h, 14); ctx.fill(); }
  function drawIcicle(x, y, w, h) { ctx.fillStyle = "#baf6ff"; triangle(x, y, x + w, y, x + w / 2, y + h); ctx.fill(); }
  function drawSnowball(x, y, w, h) { ctx.fillStyle = "#f4fdff"; circle(x + w / 2, y + h / 2, w / 2); ctx.fill(); ctx.strokeStyle = "#7fd7ff"; ctx.stroke(); }
  function drawWind(x, y, w, h) { ctx.strokeStyle = "rgba(220,250,255,0.65)"; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + 20 + i * 22); ctx.bezierCurveTo(x + w * 0.3, y - 10 + i * 30, x + w * 0.7, y + 58 + i * 12, x + w, y + 20 + i * 22); ctx.stroke(); } }
  function drawIceCrack(x, y, w, h) { ctx.fillStyle = "rgba(160,240,255,0.28)"; roundRect(x, y, w, h, 8); ctx.fill(); ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x + 10, y + h / 2); for (let i = 0; i < 8; i++) ctx.lineTo(x + 20 + i * 27, y + (i % 2 ? 4 : h - 4)); ctx.stroke(); }
  function drawLaser(x, y, w, h) { ctx.fillStyle = "rgba(255,70,120,0.76)"; roundRect(x, y, w, h, 8); ctx.fill(); }
  function drawSatellite(x, y, w, h) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(state.elapsed); ctx.fillStyle = "#c9d4e8"; roundRect(-22, -22, 44, 44, 6); ctx.fill(); ctx.fillRect(-w / 2, -8, w, 16); ctx.restore(); }
  function drawGravity(x, y, w, h) { ctx.strokeStyle = "rgba(150,130,255,0.55)"; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 28 + i * 24, 0, Math.PI * 2); ctx.stroke(); } }
  function drawDoor(x, y, w, h) { ctx.fillStyle = "#647083"; roundRect(x, y, w, h, 8); ctx.fill(); ctx.strokeStyle = "#b9d0e9"; ctx.stroke(); }
  function drawGear(x, y, w, h) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(state.elapsed * 1.6); ctx.fillStyle = "#d7a247"; star(0, 0, 12, w / 2, w / 2 - 18); ctx.fill(); ctx.fillStyle = "#17202c"; circle(0, 0, w * 0.18); ctx.fill(); ctx.restore(); }
  function drawPiston(x, y, w, h) { ctx.fillStyle = "#c8ccd2"; roundRect(x, y, w, h, 6); ctx.fill(); ctx.fillStyle = "#49505c"; ctx.fillRect(x - 24, y + h - 30, w + 48, 30); }
  function drawConveyor(x, y, w, h) { ctx.fillStyle = "#303742"; roundRect(x, y, w, h, 8); ctx.fill(); ctx.fillStyle = "#f0c36b"; for (let i = 0; i < w; i += 34) ctx.fillRect(x + i + ((state.elapsed * 80) % 34), y + 7, 18, h - 14); }
  function drawLightning(x, y, w, h) { ctx.fillStyle = "#ffe36f"; ctx.beginPath(); ctx.moveTo(x + w * 0.58, y); ctx.lineTo(x + w * 0.28, y + h * 0.46); ctx.lineTo(x + w * 0.52, y + h * 0.46); ctx.lineTo(x + w * 0.38, y + h); ctx.lineTo(x + w * 0.78, y + h * 0.37); ctx.lineTo(x + w * 0.52, y + h * 0.37); ctx.closePath(); ctx.fill(); }
  function drawCloud(x, y, w, h) { ctx.fillStyle = "#748ba8"; blob(x + w * 0.38, y + h * 0.58, w * 0.36, h * 0.35); blob(x + w * 0.62, y + h * 0.48, w * 0.42, h * 0.4); }
  function drawDoodle(x, y, w, h) { ctx.strokeStyle = "#403936"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 1.7); ctx.stroke(); ctx.fillStyle = "#ff8b35"; ctx.fillRect(x + w * 0.34, y + w * 0.34, w * 0.32, h * 0.32); }
  function drawPlane(x, y, w, h) { ctx.fillStyle = "#ffffff"; triangle(x, y + h / 2, x + w, y, x + w * 0.7, y + h); ctx.fill(); ctx.strokeStyle = "#4b4540"; ctx.stroke(); }
  function drawPencil(x, y, w, h) { ctx.fillStyle = "#ffbf3f"; roundRect(x, y, w, h, 6); ctx.fill(); ctx.fillStyle = "#403936"; triangle(x + w, y, x + w + 38, y + h / 2, x + w, y + h); ctx.fill(); }
  function drawMath(x, y, w, h) { ctx.fillStyle = "#403936"; ctx.font = `900 ${Math.floor(w * 0.5)}px system-ui`; ctx.fillText("+", x + 8, y + h * 0.6); ctx.fillText("x", x + w * 0.55, y + h * 0.75); }
  function drawEraser(x, y, w, h) { ctx.fillStyle = "#ff8aac"; roundRect(x, y, w, h, 12); ctx.fill(); ctx.fillStyle = "#f4f1de"; ctx.fillRect(x + w * 0.62, y, w * 0.2, h); }

  function roundedArena(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : (ctx.rect(x, y, w, h)); }
  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function triangle(x1, y1, x2, y2, x3, y3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); }
  function blob(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, Math.sin(x + y), 0, Math.PI * 2); ctx.fill(); }
  function star(x, y, points, outer, inner) { ctx.beginPath(); for (let i = 0; i < points * 2; i++) { const r = i % 2 ? inner : outer; const a = -Math.PI / 2 + i * Math.PI / points; const px = x + Math.cos(a) * r; const py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }
  function waveRect(x, y, w, h, hi) { ctx.fillRect(x, y, w, h); ctx.fillStyle = hi; for (let i = 0; i < w; i += 34) { ctx.beginPath(); ctx.arc(x + i + ((state.elapsed * 40) % 34), y + h * 0.35, 9, 0, Math.PI * 2); ctx.fill(); } }
  function flame(x, y, w, h) { ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.bezierCurveTo(x - w, y + h * 0.42, x + w * 2, y + h * 0.62, x + w / 2, y + h); ctx.closePath(); ctx.fill(); }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function dist(x1, y1, x2, y2) { return Math.hypot(x1 - x2, y1 - y2); }
  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function verticalScale() { return Math.max(0.82, (innerHeight - ARENA_TOP - ARENA_BOTTOM_PAD) / (DESIGN_BOTTOM - DESIGN_TOP)); }
  function mapY(y) { return ARENA_TOP + (y - DESIGN_TOP) * verticalScale(); }
  function mapSize(value) { return value * verticalScale(); }
  function mapRectY(item) { return { ...item, y: mapY(item.y), h: mapSize(item.h) }; }
  function currentSkin() { return skins.find((skin) => skin.id === save.currentSkin) || skins[0]; }
  function mysterySkins() { return skins.filter((skin) => skin.mystery); }
  function mysteryLabel(skin) { return `Mystery Skin ${mysterySkins().findIndex((item) => item.id === skin.id) + 1}`; }
  function nextMysterySkin() { return mysterySkins().find((skin) => !save.unlockedSkins[skin.id]); }
  function canPlayLevel(index) { return levels[index] && (!levels[index].secret || save.secretUnlocked); }
  function visibleLevels() {
    return levels
      .map((level, index) => ({ level, index, label: index + 1 }))
      .filter(({ level }) => !level.secret || save.secretUnlocked);
  }
  function nextRecommendedLevel() {
    const visible = visibleLevels();
    const firstOpen = visible.find(({ index }) => !save.completed[index]);
    return firstOpen ? firstOpen.index : visible[visible.length - 1].index;
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  addEventListener("resize", resize);
  addEventListener("keydown", (e) => {
    state.keys.add(e.code);
    if (["ArrowUp", "ArrowDown", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "Space") shootLaser();
    if (e.code === "Escape" || e.code === "KeyP") togglePause();
  });
  addEventListener("keyup", (e) => state.keys.delete(e.code));
  pauseBtn.addEventListener("click", togglePause);
  muteBtn.addEventListener("click", () => {
    settings.sound = !settings.sound;
    muteBtn.textContent = settings.sound ? "♪" : "x";
    if (settings.sound) audio.unlock();
  });
  bindTouch(touchUp, "ArrowUp");
  bindTouch(touchDown, "ArrowDown");

  function bindTouch(btn, code) {
    const down = (e) => { e.preventDefault(); state.keys.add(code); };
    const up = (e) => { e.preventDefault(); state.keys.delete(code); };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    btn.addEventListener("pointerleave", up);
  }

  function setTouchControls(active) {
    touchControls.classList.toggle("active", Boolean(active));
  }

  function togglePause() {
    if (!["playing", "question"].includes(state.screen)) return;
    state.paused = !state.paused;
    pauseBtn.textContent = state.paused ? ">" : "||";
  }

  resize();
  showMenu();
  requestAnimationFrame(update);
})();
