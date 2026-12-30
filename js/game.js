
/* =====================================
   PIXEL DUNGEON - GAME ENGINE V2
   Mobile + Desktop Controls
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
    moving: false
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
    this.createMobileControls();

    window.addEventListener("resize", () => this.resize());

    console.log("Pixel Dungeon V2 initialized.");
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

      if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)) {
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

  createMobileControls() {
    const old = document.getElementById("pd-touch-controls");
    if (old) old.remove();

    const controls = document.createElement("div");
    controls.id = "pd-touch-controls";

    controls.innerHTML = `
      <style>
        #pd-touch-controls {
          position:fixed;
          bottom:25px;
          left:20px;
          z-index:20;
          display:grid;
          grid-template-columns:repeat(3,58px);
          grid-template-rows:repeat(2,58px);
          gap:6px;
          touch-action:none;
          user-select:none;
        }
        #pd-touch-controls button {
          border:1px solid #c3a16a;
          background:#17191ddd;
          color:#f2d5a0;
          border-radius:12px;
          font-size:25px;
          touch-action:none;
          -webkit-user-select:none;
        }
        #pd-touch-controls button:active {
          background:#80613b;
        }
        #pd-touch-controls .up {grid-column:2;grid-row:1}
        #pd-touch-controls .left {grid-column:1;grid-row:2}
        #pd-touch-controls .down {grid-column:2;grid-row:2}
        #pd-touch-controls .right {grid-column:3;grid-row:2}
        @media(min-width:800px) {
          #pd-touch-controls {opacity:.45}
        }
      </style>

      <button class="up" data-dir="up">▲</button>
      <button class="left" data-dir="left">◀</button>
      <button class="down" data-dir="down">▼</button>
      <button class="right" data-dir="right">▶</button>
    `;

    document.body.appendChild(controls);

    controls.querySelectorAll("button").forEach(button => {
      const dir = button.dataset.dir;

      const start = e => {
        e.preventDefault();
        this.input[dir] = true;
        button.setPointerCapture?.(e.pointerId);
      };

      const end = e => {
        e.preventDefault();
        this.input[dir] = false;
      };

      button.addEventListener("pointerdown", start);
      button.addEventListener("pointerup", end);
      button.addEventListener("pointercancel", end);
      button.addEventListener("lostpointercapture", end);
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

    const variation = this.random(x + 500, y + 500);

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

    const bob = this.player.moving
      ? Math.sin(this.animation * 0.5) * 3
      : 0;

    ctx.save();
    ctx.translate(screenX, screenY + bob);

    // Shadow
    ctx.fillStyle = "#00000080";
    ctx.beginPath();
    ctx.ellipse(0, 19, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cape
    ctx.fillStyle = "#42151c";
    ctx.beginPath();
    ctx.moveTo(-13, -7);
    ctx.lineTo(13, -7);
    ctx.lineTo(17, 16);
    ctx.lineTo(-17, 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#781f2b";
    ctx.fillRect(-11, -5, 22, 18);

    // Body
    ctx.fillStyle = "#25232a";
    ctx.fillRect(-10, -9, 20, 22);

    // Hood
    ctx.fillStyle = "#17151b";
    ctx.beginPath();
    ctx.arc(0, -12, 15, Math.PI, 0);
    ctx.lineTo(13, 3);
    ctx.lineTo(-13, 3);
    ctx.closePath();
    ctx.fill();

    // Face
    ctx.fillStyle = "#bd8976";
    ctx.fillRect(-7, -13, 14, 12);

    // Hair / hood shadow
    ctx.fillStyle = "#151217";
    ctx.fillRect(-8, -15, 16, 6);

    // Eyes
    ctx.fillStyle = "#e5b4a0";
    ctx.fillRect(-5, -7, 3, 2);
    ctx.fillRect(3, -7, 3, 2);

    // Red scarf
    ctx.fillStyle = "#8e1d2b";
    ctx.fillRect(-11, 0, 22, 5);

    // Boots
    ctx.fillStyle = "#171419";
    ctx.fillRect(-10, 12, 8, 7);
    ctx.fillRect(3, 12, 8, 7);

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

    // Atmospheric darkness around screen edges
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
  }
};
 