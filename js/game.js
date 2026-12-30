
/* =====================================
   PIXEL DUNGEON - GAME ENGINE
   ===================================== */

export const Game = {
  canvas: null,
  ctx: null,
  running: false,
  lastFrame: 0,

  settings: {
    tileSize: 32,
    worldWidth: 180,
    worldHeight: 180,
    pixelScale: 2
  },

  player: {
    x: 0,
    y: 0,
    speed: 3,
    health: 100,
    maxHealth: 100,
    direction: "down",
    moving: false
  },

  world: {
    seed: Math.floor(Math.random() * 999999),
    tiles: [],
    enemies: [],
    chests: [],
    buildings: []
  },

  inventory: {
    wood: 0,
    stone: 0,
    crystals: 0,
    coins: 0,
    items: []
  },

  input: {
    up: false,
    down: false,
    left: false,
    right: false
  },

  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.resize();
    window.addEventListener("resize", () => this.resize());

    this.generateWorld();
    this.setupControls();

    console.log("Pixel Dungeon engine initialized.");
  },

  resize() {
    if (!this.canvas) return;

    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  generateWorld() {
    const width = this.settings.worldWidth;
    const height = this.settings.worldHeight;

    this.world.tiles = [];

    for (let y = 0; y < height; y++) {
      const row = [];

      for (let x = 0; x < width; x++) {
        row.push(this.generateTile(x, y));
      }

      this.world.tiles.push(row);
    }
  },

  random(x, y) {
    const n = Math.sin(
      x * 127.1 +
      y * 311.7 +
      this.world.seed
    ) * 43758.5453;

    return n - Math.floor(n);
  },

  generateTile(x, y) {
    const value = this.random(x, y);

    if (value < 0.025) return "crystal";
    if (value < 0.07) return "stone";
    if (value < 0.11) return "moss";
    if (value < 0.14) return "rubble";

    return "floor";
  },

  setupControls() {
    window.addEventListener("keydown", event => {
      const key = event.key.toLowerCase();

      if (key === "w" || key === "arrowup") {
        this.input.up = true;
      }

      if (key === "s" || key === "arrowdown") {
        this.input.down = true;
      }

      if (key === "a" || key === "arrowleft") {
        this.input.left = true;
      }

      if (key === "d" || key === "arrowright") {
        this.input.right = true;
      }
    });

    window.addEventListener("keyup", event => {
      const key = event.key.toLowerCase();

      if (key === "w" || key === "arrowup") {
        this.input.up = false;
      }

      if (key === "s" || key === "arrowdown") {
        this.input.down = false;
      }

      if (key === "a" || key === "arrowleft") {
        this.input.left = false;
      }

      if (key === "d" || key === "arrowright") {
        this.input.right = false;
      }
    });
  },

  update(delta) {
    let dx = 0;
    let dy = 0;

    if (this.input.up) dy--;
    if (this.input.down) dy++;
    if (this.input.left) dx--;
    if (this.input.right) dx++;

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
  },

  drawTile(x, y, type) {
    const ctx = this.ctx;
    const size = this.settings.tileSize;

    const colors = {
      floor: "#343a36",
      stone: "#555650",
      moss: "#394b3b",
      rubble: "#48433c",
      crystal: "#275b62"
    };

    ctx.fillStyle = colors[type] || colors.floor;
    ctx.fillRect(x * size, y * size, size, size);

    ctx.strokeStyle = "#ffffff0a";
    ctx.strokeRect(x * size, y * size, size, size);
  },

  render() {
    if (!this.ctx) return;

    const ctx = this.ctx;
    const size = this.settings.tileSize;

    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const cameraX = this.player.x - this.canvas.width / 2;
    const cameraY = this.player.y - this.canvas.height / 2;

    const startX = Math.floor(cameraX / size);
    const startY = Math.floor(cameraY / size);

    const endX = startX + Math.ceil(this.canvas.width / size) + 2;
    const endY = startY + Math.ceil(this.canvas.height / size) + 2;

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const tile = this.world.tiles[y]?.[x] || "floor";

        ctx.save();
        ctx.translate(-cameraX, -cameraY);
        this.drawTile(x, y, tile);
        ctx.restore();
      }
    }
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
  }
};
