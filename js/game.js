
/* =====================================
   PIXEL DUNGEON - GAME ENGINE V3
   Custom Character + Mobile + Desktop
   ===================================== */

export const Game = {
  canvas: null,
  ctx: null,
  running: false,
  lastFrame: 0,
  animation: 0,

  settings: {
    tileSize: 48,
    worldWidth: 180,
    worldHeight: 180
  },

  player: {
    x: 4320,
    y: 4320,
    speed: 3,
    health: 100,
    maxHealth: 100,
    direction: "down",
    moving: false,
    appearance: null
  },

  world: {
    seed: Math.floor(Math.random() * 999999),
    tiles: []
  },

  input: {
    up: false,
    down: false,
    left: false,
    right: false
  },

  keys: {},

  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.resize();
    this.generateWorld();
    this.setupControls();

    // Mobile controls are created by main.js only.
    const oldControls = document.getElementById("pd-touch-controls");
    if (oldControls) oldControls.remove();

    window.addEventListener("resize", () => this.resize());

    console.log("Pixel Dungeon V3 initialized.");
  },

  resize() {
    if (!this.canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  random(x, y) {
    const n = Math.sin(
      x * 127.1 + y * 311.7 + this.world.seed
    ) * 43758.5453;

    return n - Math.floor(n);
  },

  generateWorld() {
    const w = this.settings.worldWidth;
    const h = this.settings.worldHeight;

    this.world.tiles = [];

    for (let y = 0; y < h; y++) {
      const row = [];

      for (let x = 0; x < w; x++) {
        const n = this.random(x, y);

        let tile = "floor";

        if (n < 0.025) tile = "crystal";
        else if (n < 0.075) tile = "stone";
        else if (n < 0.13) tile = "moss";
        else if (n < 0.18) tile = "rubble";

        row.push(tile);
      }

      this.world.tiles.push(row);
    }
  },

  setupControls() {
    window.addEventListener("keydown", e => {
      const k = e.key.toLowerCase();

      if (
        ["w", "a", "s", "d", "arrowup", "arrowdown",
         "arrowleft", "arrowright"].includes(k)
      ) {
        e.preventDefault();
        this.keys[k] = true;
      }
    });

    window.addEventListener("keyup", e => {
      this.keys[e.key.toLowerCase()] = false;
    });

    window.addEventListener("blur", () => {
      this.keys = {};
      this.input = {
        up: false,
        down: false,
        left: false,
        right: false
      };
    });
  },

  update(delta) {
    let dx = 0;
    let dy = 0;

    if (this.keys.w || this.keys.arrowup || this.input.up) dy--;
    if (this.keys.s || this.keys.arrowdown || this.input.down) dy++;
    if (this.keys.a || this.keys.arrowleft || this.input.left) dx--;
    if (this.keys.d || this.keys.arrowright || this.input.right) dx++;

    const length = Math.hypot(dx, dy);

    if (length > 0) {
      dx /= length;
      dy /= length;

      this.player.x += dx * this.player.speed * delta;
      this.player.y += dy * this.player.speed * delta;

      this.player.moving = true;

      if (Math.abs(dx) > Math.abs(dy)) {
        this.player.direction = dx > 0 ? "right" : "left";
      } else {
        this.player.direction = dy > 0 ? "down" : "up";
      }
    } else {
      this.player.moving = false;
    }

    const maxX = this.settings.worldWidth * this.settings.tileSize;
    const maxY = this.settings.worldHeight * this.settings.tileSize;

    this.player.x = Math.max(24, Math.min(maxX - 24, this.player.x));
    this.player.y = Math.max(24, Math.min(maxY - 24, this.player.y));

    this.animation += delta;
  },

  drawTile(x, y, type, sx, sy) {
    const ctx = this.ctx;
    const size = this.settings.tileSize;

    const colors = {
      floor: "#292d2c",
      stone: "#454642",
      moss: "#303e34",
      rubble: "#38332e",
      crystal: "#174d55"
    };

    ctx.fillStyle = colors[type] || colors.floor;
    ctx.fillRect(sx, sy, size, size);

    ctx.fillStyle = "#ffffff08";
    ctx.fillRect(sx + 5, sy + 5, size - 10, 2);

    if (type === "stone" || type === "rubble") {
      ctx.fillStyle = "#00000025";
      ctx.fillRect(sx + 9, sy + 12, 15, 5);
      ctx.fillRect(sx + 28, sy + 30, 9, 4);
    }

    if (type === "moss") {
      ctx.fillStyle = "#78905a35";
      ctx.fillRect(sx + 9, sy + 13, 18, 7);
      ctx.fillRect(sx + 28, sy + 29, 10, 5);
    }

    if (type === "crystal") {
      ctx.fillStyle = "#55d5e080";
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#39bccc";
      ctx.fillRect(sx + 15, sy + 15, 17, 17);
      ctx.shadowBlur = 0;
    }

    ctx.strokeStyle = "#00000035";
    ctx.strokeRect(sx, sy, size, size);
  },

  drawPlayer(screenX, screenY) {
    const ctx = this.ctx;
    const p = this.player;

    const appearance = p.appearance || {
      skin: "#c99573",
      hair: "#563522",
      eyes: "#5795bd",
      clothing: "#465d48",
      hairstyle: "Short",
      accessory: "None",
      gender: "Neutral"
    };

    const skin = appearance.skin || "#c99573";
    const hair = appearance.hair || "#563522";
    const eyes = appearance.eyes || "#5795bd";
    const clothing = appearance.clothing || "#465d48";
    const hairstyle = appearance.hairstyle || "Short";
    const accessory = appearance.accessory || "None";

    const bob = p.moving
      ? Math.sin(this.animation * 0.5) * 2
      : 0;

    ctx.save();
    ctx.translate(Math.round(screenX), Math.round(screenY + bob));

    // Ground shadow
    ctx.fillStyle = "#00000080";
    ctx.beginPath();
    ctx.ellipse(0, 16, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots
    ctx.fillStyle = "#211c1b";
    ctx.fillRect(-11, 9, 9, 10);
    ctx.fillRect(3, 9, 9, 10);

    // Legs
    ctx.fillStyle = "#343039";
    ctx.fillRect(-10, 5, 8, 10);
    ctx.fillRect(3, 5, 8, 10);

    // Body / clothing
    ctx.fillStyle = clothing;
    ctx.fillRect(-12, -9, 24, 19);

    // Clothing shading
    ctx.fillStyle = "#00000030";
    ctx.fillRect(-12, 3, 24, 5);
    ctx.fillStyle = "#ffffff20";
    ctx.fillRect(-9, -7, 4, 11);

    // Arms
    ctx.fillStyle = skin;
    ctx.fillRect(-16, -7, 5, 12);
    ctx.fillRect(11, -7, 5, 12);

    // Head
    ctx.fillStyle = skin;
    ctx.fillRect(-9, -24, 18, 17);

    // Ears
    ctx.fillRect(-12, -20, 4, 6);
    ctx.fillRect(8, -20, 4, 6);

    // Hair
    if (hairstyle !== "Bald") {
      ctx.fillStyle = hair;

      // Main hair cap
      ctx.fillRect(-10, -27, 20, 7);

      if (hairstyle === "Long") {
        ctx.fillRect(-11, -21, 5, 19);
        ctx.fillRect(6, -21, 5, 19);
      }

      if (hairstyle === "Spiky") {
        ctx.fillRect(-9, -32, 5, 8);
        ctx.fillRect(-3, -35, 6, 11);
        ctx.fillRect(4, -32, 5, 8);
      }

      if (hairstyle === "Messy") {
        ctx.fillRect(-13, -30, 7, 8);
        ctx.fillRect(-4, -33, 7, 9);
        ctx.fillRect(5, -30, 8, 8);
      }

      if (hairstyle === "Short") {
        ctx.fillRect(-10, -23, 4, 5);
        ctx.fillRect(6, -23, 4, 5);
      }
    }

    // Eyes and facing direction
    ctx.fillStyle = eyes;

    if (p.direction === "up") {
      ctx.fillRect(-5, -18, 4, 2);
      ctx.fillRect(2, -18, 4, 2);
    } else if (p.direction === "left") {
      ctx.fillRect(-7, -17, 3, 3);
    } else if (p.direction === "right") {
      ctx.fillRect(4, -17, 3, 3);
    } else {
      ctx.fillRect(-6, -17, 4, 3);
      ctx.fillRect(2, -17, 4, 3);
    }

    // Nose
    if (p.direction === "down") {
      ctx.fillStyle = "#00000030";
      ctx.fillRect(-1, -12, 2, 2);
    }

    // Hood accessory
    if (accessory === "Hood") {
      ctx.strokeStyle = "#29232f";
      ctx.lineWidth = 5;
      ctx.strokeRect(-12, -29, 24, 23);
    }

    // Crown accessory
    if (accessory === "Crown") {
      ctx.fillStyle = "#e5bd52";
      ctx.fillRect(-10, -34, 20, 5);
      ctx.fillRect(-9, -39, 5, 7);
      ctx.fillRect(-2, -41, 5, 9);
      ctx.fillRect(5, -39, 5, 7);
      ctx.fillStyle = "#a83d45";
      ctx.fillRect(-1, -36, 3, 2);
    }

    // Headband accessory
    if (accessory === "Headband") {
      ctx.fillStyle = "#a52e35";
      ctx.fillRect(-10, -22, 20, 4);
    }

    // Glasses accessory
    if (accessory === "Glasses") {
      ctx.strokeStyle = "#d6b77b";
      ctx.lineWidth = 2;
      ctx.strokeRect(-8, -19, 7, 6);
      ctx.strokeRect(1, -19, 7, 6);
      ctx.beginPath();
      ctx.moveTo(-1, -16);
      ctx.lineTo(1, -16);
      ctx.stroke();
    }

    ctx.restore();
  },

  render() {
    if (!this.ctx) return;

    const ctx = this.ctx;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const size = this.settings.tileSize;

    ctx.clearRect(0, 0, width, height);

    const cameraX = this.player.x - width / 2;
    const cameraY = this.player.y - height / 2;

    const startX = Math.floor(cameraX / size);
    const startY = Math.floor(cameraY / size);

    const endX = startX + Math.ceil(width / size) + 2;
    const endY = startY + Math.ceil(height / size) + 2;

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const tile = this.world.tiles[y]?.[x] || "stone";

        const sx = x * size - cameraX;
        const sy = y * size - cameraY;

        this.drawTile(x, y, tile, sx, sy);
      }
    }

    this.drawPlayer(width / 2, height / 2);

    // Atmospheric darkness
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 100,
      width / 2, height / 2, Math.max(width, height) * 0.75
    );

    gradient.addColorStop(0, "transparent");
    gradient.addColorStop(1, "#050608a8");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  },

  frame(timestamp) {
    if (!this.running) return;

    const delta = Math.min(
      (timestamp - this.lastFrame) / 16.67,
      2
    );

    this.lastFrame = timestamp;

    this.update(delta);
    this.render();

    requestAnimationFrame(time => this.frame(time));
  },

  start() {
    if (this.running) return;

    this.running = true;
    this.lastFrame = performance.now();

    requestAnimationFrame(time => this.frame(time));
  },

  stop() {
    this.running = false;

    const controls = document.getElementById("pd-touch-controls");
    if (controls) controls.remove();

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    this.keys = {};
  }
};
