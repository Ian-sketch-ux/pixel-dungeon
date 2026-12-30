
/* ==========================================
   PIXEL DUNGEON - GAME ENGINE V5
   Crystal Cavern - Enhanced Environment
   ========================================== */

export const Game = {
  canvas: null,
  ctx: null,
  running: false,
  lastFrame: 0,
  animation: 0,

  joystick: { x: 0, y: 0, active: false },
  joystickElement: null,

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
    tiles: [],
    decorations: []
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
    this.createJoystick();

    if (this.resizeHandler) {
      window.removeEventListener("resize", this.resizeHandler);
    }

    this.resizeHandler = () => this.resize();
    window.addEventListener("resize", this.resizeHandler);

    console.log("Pixel Dungeon V5 initialized.");
  },

  resize() {
    if (!this.canvas || !this.ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  },

  random(x, y, salt = 0) {
    const n = Math.sin(
      x * 127.1 +
      y * 311.7 +
      this.world.seed +
      salt * 74.7
    ) * 43758.5453;

    return n - Math.floor(n);
  },

  generateWorld() {
    const w = this.settings.worldWidth;
    const h = this.settings.worldHeight;

    this.world.tiles = [];
    this.world.decorations = [];

    for (let y = 0; y < h; y++) {
      const row = [];

      for (let x = 0; x < w; x++) {
        const n = this.random(x, y, 1);
        const broad = this.random(
          Math.floor(x / 5),
          Math.floor(y / 5),
          2
        );

        const edge = Math.min(
          x, y, w - 1 - x, h - 1 - y
        );

        let tile = "floor";

        if (edge < 3) {
          tile = "wall";
        } else if (broad > 0.88 && n > 0.35) {
          tile = "wall";
        } else if (broad < 0.08 && n > 0.3) {
          tile = "water";
        } else if (n < 0.055) {
          tile = "crystal";
        } else if (n < 0.13) {
          tile = "rock";
        } else if (n < 0.21) {
          tile = "moss";
        } else if (n < 0.26) {
          tile = "rubble";
        } else if (n < 0.29) {
          tile = "dark";
        }

        // Keep the starting area open.
        const distance = Math.hypot(x - 90, y - 90);

        if (distance < 7) {
          tile = "floor";
        }

        // A winding stone path leading away from spawn.
        const pathY = 90 + Math.sin(x * 0.075) * 5;

        if (
          x > 88 &&
          x < 116 &&
          Math.abs(y - pathY) < 2.2
        ) {
          tile = "floor";
        }

        row.push(tile);
      }

      this.world.tiles.push(row);
    }

    this.generateDecorations();
  },

  generateDecorations() {
    const w = this.settings.worldWidth;
    const h = this.settings.worldHeight;

    for (let y = 4; y < h - 4; y++) {
      for (let x = 4; x < w - 4; x++) {
        const n = this.random(x, y, 5);
        const tile = this.world.tiles[y][x];

        if (tile === "wall") {
          if (n > 0.965) {
            this.world.decorations.push({
              x, y, type: "wallCrystal",
              scale: 0.7 + n * 0.6
            });
          }
          continue;
        }

        if (tile === "water") {
          if (n > 0.93) {
            this.world.decorations.push({
              x, y, type: "waterfall"
            });
          }
          continue;
        }

        if (tile === "crystal") {
          this.world.decorations.push({
            x, y, type: "crystal",
            scale: 0.8 + n * 0.8,
            color: n > 0.5 ? "blue" : "purple"
          });
          continue;
        }

        if (n > 0.985) {
          this.world.decorations.push({
            x, y, type: "lantern"
          });
        } else if (n > 0.96) {
          this.world.decorations.push({
            x, y, type: "rock"
          });
        } else if (n > 0.94 && tile === "moss") {
          this.world.decorations.push({
            x, y, type: "mushroom"
          });
        } else if (n > 0.92 && tile === "rubble") {
          this.world.decorations.push({
            x, y, type: "ruin"
          });
        }
      }
    }

    // Decorative starting camp.
    this.world.decorations.push(
      { x: 87, y: 87, type: "campfire" },
      { x: 94, y: 86, type: "tent" },
      { x: 85, y: 94, type: "crate" },
      { x: 96, y: 94, type: "lantern" },
      { x: 91, y: 83, type: "ruin" }
    );

    // A wooden bridge across a nearby pool.
    for (let i = 0; i < 6; i++) {
      this.world.decorations.push({
        x: 109 + i,
        y: 104,
        type: "bridge"
      });
    }

    // Large crystal clusters.
    this.world.decorations.push(
      { x: 76, y: 79, type: "largeCrystal", scale: 1.5 },
      { x: 104, y: 76, type: "largeCrystal", scale: 1.8 },
      { x: 118, y: 92, type: "largeCrystal", scale: 1.3 },
      { x: 72, y: 106, type: "largeCrystal", scale: 1.7 }
    );
  },

  setupControls() {
    if (this.keyDownHandler) {
      window.removeEventListener("keydown", this.keyDownHandler);
      window.removeEventListener("keyup", this.keyUpHandler);
      window.removeEventListener("blur", this.blurHandler);
    }

    this.keyDownHandler = e => {
      const k = e.key.toLowerCase();

      if ([
        "w", "a", "s", "d",
        "arrowup", "arrowdown",
        "arrowleft", "arrowright"
      ].includes(k)) {
        e.preventDefault();
        this.keys[k] = true;
      }
    };

    this.keyUpHandler = e => {
      this.keys[e.key.toLowerCase()] = false;
    };

    this.blurHandler = () => {
      this.keys = {};
      this.joystick.x = 0;
      this.joystick.y = 0;
      this.joystick.active = false;

      this.input = {
        up: false,
        down: false,
        left: false,
        right: false
      };
    };

    window.addEventListener("keydown", this.keyDownHandler);
    window.addEventListener("keyup", this.keyUpHandler);
    window.addEventListener("blur", this.blurHandler);
  },

  createJoystick() {
    document.querySelectorAll(".pd-touch-controls").forEach(
      el => el.remove()
    );

    const old = document.getElementById("pd-touch-controls");
    if (old) old.remove();

    const oldStyle = document.getElementById("pd-joystick-style");
    if (oldStyle) oldStyle.remove();

    const style = document.createElement("style");
    style.id = "pd-joystick-style";

    style.textContent = `
      * {
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }

      .pd-joystick {
        position: fixed;
        left: 25px;
        bottom: 28px;
        width: 142px;
        height: 142px;
        border-radius: 50%;
        background: radial-gradient(circle, #303b4b, #101722);
        border: 2px solid #b29a70;
        box-shadow: 0 5px 22px #000b, inset 0 0 18px #000b;
        touch-action: none;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 20;
      }

      .pd-joystick-knob {
        width: 58px;
        height: 58px;
        border-radius: 50%;
        position: absolute;
        left: 40px;
        top: 40px;
        background: linear-gradient(145deg, #d2c7b1, #555d6a);
        border: 2px solid #e7d5ae;
        box-shadow: 0 4px 12px #000b;
        pointer-events: none;
      }

      @media(max-width:600px) {
        .pd-joystick {
          width: 132px;
          height: 132px;
          left: 18px;
          bottom: 22px;
        }

        .pd-joystick-knob {
          left: 36px;
          top: 36px;
        }
      }
    `;

    document.head.appendChild(style);

    const joystick = document.createElement("div");
    joystick.id = "pd-touch-controls";
    joystick.className = "pd-joystick";

    const knob = document.createElement("div");
    knob.className = "pd-joystick-knob";

    joystick.appendChild(knob);
    document.body.appendChild(joystick);

    this.joystickElement = joystick;

    const move = event => {
      const rect = joystick.getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = event.clientX - centerX;
      let dy = event.clientY - centerY;

      const maxDistance = rect.width * 0.31;
      const distance = Math.hypot(dx, dy);

      if (distance > maxDistance) {
        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;
      }

      this.joystick.x = Math.abs(dx) < 5 ? 0 : dx / maxDistance;
      this.joystick.y = Math.abs(dy) < 5 ? 0 : dy / maxDistance;
      this.joystick.active = true;

      knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };

    const release = () => {
      this.joystick.x = 0;
      this.joystick.y = 0;
      this.joystick.active = false;
      knob.style.transform = "translate(0, 0)";
    };

    joystick.addEventListener("pointerdown", event => {
      event.preventDefault();
      joystick.setPointerCapture(event.pointerId);
      move(event);
    });

    joystick.addEventListener("pointermove", event => {
      if (this.joystick.active) {
        event.preventDefault();
        move(event);
      }
    });

    joystick.addEventListener("pointerup", release);
    joystick.addEventListener("pointercancel", release);
    joystick.addEventListener("lostpointercapture", release);
  },

  update(delta) {
    let dx = 0;
    let dy = 0;

    if (this.keys.w || this.keys.arrowup || this.input.up) dy--;
    if (this.keys.s || this.keys.arrowdown || this.input.down) dy++;
    if (this.keys.a || this.keys.arrowleft || this.input.left) dx--;
    if (this.keys.d || this.keys.arrowright || this.input.right) dx++;

    dx += this.joystick.x;
    dy += this.joystick.y;

    const length = Math.hypot(dx, dy);

    if (length > 0.08) {
      const divisor = Math.max(1, length);

      dx /= divisor;
      dy /= divisor;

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

  polygon(points, fill, stroke = null) {
    const ctx = this.ctx;

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);

    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i][0], points[i][1]);
    }

    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  },

  drawTile(x, y, type, sx, sy) {
    const ctx = this.ctx;
    const size = this.settings.tileSize;
    const n = this.random(x, y, 10);

    const palettes = {
      floor: ["#302d3b", "#373343", "#3d3746", "#343441"],
      rock: ["#49404d", "#514755", "#413b4b"],
      moss: ["#293f3c", "#304a43", "#385349"],
      rubble: ["#38313d", "#453b49", "#504453"],
      crystal: ["#252e49", "#303956", "#27334d"],
      dark: ["#171a2a", "#202033", "#252439"],
      wall: ["#211f30", "#292539", "#302a40"],
      water: ["#152b45", "#1b3853", "#21445e"]
    };

    const colors = palettes[type] || palettes.floor;

    ctx.fillStyle = colors[Math.floor(n * colors.length)];
    ctx.fillRect(sx, sy, size + 1, size + 1);

    if (type === "water") {
      this.drawWater(sx, sy, n);
      return;
    }

    // Irregular ground patches.
    ctx.fillStyle = "#090b182b";
    ctx.beginPath();
    ctx.ellipse(
      sx + 15 + n * 12,
      sy + 19,
      17 + n * 8,
      9 + n * 5,
      n,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Natural stone cracks.
    ctx.strokeStyle = "#11111e77";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 7, sy + 10);
    ctx.lineTo(sx + 15, sy + 17);
    ctx.lineTo(sx + 12, sy + 23);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sx + 34, sy + 24);
    ctx.lineTo(sx + 29, sy + 31);
    ctx.lineTo(sx + 39, sy + 39);
    ctx.stroke();

    // Small reflective stone details.
    ctx.fillStyle = "#aaa0ad33";
    ctx.fillRect(sx + 7 + n * 10, sy + 7, 7, 2);
    ctx.fillRect(sx + 30, sy + 37, 9, 2);

    if (type === "moss") {
      ctx.fillStyle = "#527a6255";
      ctx.beginPath();
      ctx.ellipse(sx + 23, sy + 24, 17, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#91b17b66";
      ctx.fillRect(sx + 14, sy + 20, 5, 3);
      ctx.fillRect(sx + 28, sy + 27, 7, 3);
    }

    if (type === "rock" || type === "rubble" || type === "wall") {
      this.polygon([
        [sx + 4, sy + 28],
        [sx + 11, sy + 15],
        [sx + 24, sy + 17],
        [sx + 30, sy + 29],
        [sx + 21, sy + 40],
        [sx + 8, sy + 39]
      ], "#181a2b88");

      ctx.fillStyle = "#9990a044";
      ctx.fillRect(sx + 11, sy + 17, 10, 2);
      ctx.fillRect(sx + 27, sy + 31, 7, 2);
    }

    if (type === "wall") {
      ctx.fillStyle = "#090b1b66";
      ctx.fillRect(sx, sy + 35, size, 13);

      this.polygon([
        [sx + 2, sy + 3],
        [sx + 18, sy + 0],
        [sx + 26, sy + 12],
        [sx + 16, sy + 25],
        [sx + 3, sy + 19]
      ], "#49405288");
    }

    if (type === "dark") {
      ctx.fillStyle = "#090b1877";
      ctx.fillRect(sx, sy, size, size);
    }

    if (type === "crystal") {
      ctx.fillStyle = "#7288ba33";
      ctx.fillRect(sx + 5, sy + 5, 30, 35);
    }
  },

  drawWater(x, y, n) {
    const ctx = this.ctx;
    const size = this.settings.tileSize;

    ctx.fillStyle = "#101d36";
    ctx.fillRect(x, y, size, size);

    ctx.fillStyle = "#28527488";
    ctx.beginPath();
    ctx.ellipse(
      x + 24,
      y + 24,
      21,
      15,
      n,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.strokeStyle = "#8dc9df55";
    ctx.lineWidth = 2;

    const wave = Math.sin(this.animation * 0.04 + n * 8) * 3;

    ctx.beginPath();
    ctx.moveTo(x + 7, y + 15 + wave);
    ctx.quadraticCurveTo(x + 23, y + 9 + wave, x + 39, y + 15 + wave);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 12, y + 34 - wave);
    ctx.quadraticCurveTo(x + 25, y + 28 - wave, x + 36, y + 34 - wave);
    ctx.stroke();
  },

  drawCrystal(x, y, scale = 1, color = "blue") {
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const main = color === "purple" ? "#6554b7" : "#397cb4";
    const light = color === "purple" ? "#c4a3ff" : "#a6e8ff";
    const dark = color === "purple" ? "#30275e" : "#173c6c";

    // Ground shadow.
    ctx.fillStyle = "#05081699";
    ctx.beginPath();
    ctx.ellipse(0, 5, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back crystal.
    this.polygon([
      [-20, 0], [-16, -31], [-7, -48],
      [0, -12], [-6, 3]
    ], dark);

    // Main crystal.
    ctx.shadowColor = light;
    ctx.shadowBlur = 18;

    this.polygon([
      [-12, 3], [-14, -25], [-3, -62],
      [12, -29], [13, 2], [0, 12]
    ], main);

    ctx.shadowBlur = 0;

    this.polygon([
      [-3, -62], [2, -28], [0, 12],
      [-12, 3], [-14, -25]
    ], light);

    this.polygon([
      [-3, -62], [12, -29], [2, -28]
    ], "#e0f6ff");

    // Smaller side shard.
    this.polygon([
      [10, 2], [17, -20], [28, -36],
      [30, -4], [21, 8]
    ], dark);

    this.polygon([
      [17, -20], [28, -36], [24, -8]
    ], light);

    // Tiny glint.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-5, -48, 3, 9);

    ctx.restore();
  },

  drawDecoration(item, cameraX, cameraY) {
    const ctx = this.ctx;
    const size = this.settings.tileSize;

    const x = item.x * size - cameraX + size / 2;
    const y = item.y * size - cameraY + size / 2;

    if (
      x < -150 || y < -150 ||
      x > window.innerWidth + 150 ||
      y > window.innerHeight + 150
    ) return;

    ctx.save();

    if (item.type === "crystal" || item.type === "largeCrystal") {
      this.drawCrystal(
        x,
        y,
        item.scale || 1,
        item.color || "blue"
      );
    }

    if (item.type === "wallCrystal") {
      this.drawCrystal(x, y + 8, item.scale || 0.8, "purple");
    }

    if (item.type === "rock") {
      ctx.fillStyle = "#101321";
      ctx.beginPath();
      ctx.ellipse(x, y + 8, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      this.polygon([
        [x - 17, y + 5],
        [x - 10, y - 10],
        [x + 5, y - 15],
        [x + 18, y - 3],
        [x + 13, y + 8],
        [x - 8, y + 12]
      ], "#575064");

      ctx.fillStyle = "#aaa0ad66";
      ctx.fillRect(x - 7, y - 8, 10, 3);
    }

    if (item.type === "lantern") {
      ctx.fillStyle = "#100d13";
      ctx.fillRect(x - 4, y - 5, 9, 18);

      ctx.shadowColor = "#ffb65d";
      ctx.shadowBlur = 24;

      ctx.fillStyle = "#ffd18a";
      ctx.fillRect(x - 4, y - 7, 8, 10);

      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#987348";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 7, y - 11, 14, 17);
    }

    if (item.type === "campfire") {
      ctx.fillStyle = "#11101a";
      ctx.beginPath();
      ctx.ellipse(x, y + 12, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#826045";
      ctx.lineWidth = 5;

      ctx.beginPath();
      ctx.moveTo(x - 14, y + 8);
      ctx.lineTo(x + 13, y + 15);
      ctx.moveTo(x + 13, y + 8);
      ctx.lineTo(x - 13, y + 15);
      ctx.stroke();

      const flicker = Math.sin(this.animation * 0.2) * 3;

      ctx.shadowColor = "#ff8b39";
      ctx.shadowBlur = 25;

      this.polygon([
        [x, y - 23 - flicker],
        [x + 12, y + 5],
        [x, y + 10],
        [x - 10, y + 5]
      ], "#f18a3d");

      this.polygon([
        [x, y - 13],
        [x + 5, y + 4],
        [x - 5, y + 4]
      ], "#ffe2a0");

      ctx.shadowBlur = 0;
    }

    if (item.type === "mushroom") {
      ctx.fillStyle = "#d7c6a1";
      ctx.fillRect(x - 3, y - 3, 6, 11);

      ctx.fillStyle = "#a45e91";
      ctx.beginPath();
      ctx.ellipse(x, y - 4, 10, 6, 0, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = "#f3c9e8";
      ctx.fillRect(x - 3, y - 8, 3, 2);
    }

    if (item.type === "ruin") {
      ctx.fillStyle = "#171827";
      ctx.fillRect(x - 17, y - 2, 34, 17);

      ctx.fillStyle = "#696071";
      ctx.fillRect(x - 16, y - 8, 12, 22);
      ctx.fillRect(x + 5, y - 14, 11, 28);
      ctx.fillRect(x - 21, y - 15, 42, 7);

      ctx.fillStyle = "#9c91a0";
      ctx.fillRect(x - 15, y - 8, 3, 17);
      ctx.fillRect(x + 7, y - 14, 3, 20);
    }

    if (item.type === "crate") {
      ctx.fillStyle = "#281d1b";
      ctx.fillRect(x - 15, y - 12, 30, 25);

      ctx.fillStyle = "#795039";
      ctx.fillRect(x - 13, y - 10, 26, 21);

      ctx.strokeStyle = "#c49a63";
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 13, y - 10, 26, 21);

      ctx.beginPath();
      ctx.moveTo(x - 11, y - 9);
      ctx.lineTo(x + 11, y + 9);
      ctx.moveTo(x + 11, y - 9);
      ctx.lineTo(x - 11, y + 9);
      ctx.stroke();
    }

    if (item.type === "tent") {
      ctx.fillStyle = "#161622";
      ctx.beginPath();
      ctx.ellipse(x, y + 14, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      this.polygon([
        [x - 30, y + 13],
        [x, y - 29],
        [x + 30, y + 13]
      ], "#57433b", "#a1825b");

      this.polygon([
        [x - 2, y - 25],
        [x + 2, y + 10],
        [x + 25, y + 12]
      ], "#876447");

      ctx.fillStyle = "#241d24";
      ctx.fillRect(x - 7, y + 1, 14, 12);
    }

    if (item.type === "bridge") {
      ctx.fillStyle = "#191720";
      ctx.fillRect(x - 25, y - 15, 50, 35);

      ctx.fillStyle = "#68472e";
      ctx.fillRect(x - 23, y - 11, 46, 25);

      ctx.strokeStyle = "#a77b4c";
      ctx.lineWidth = 3;

      for (let i = -16; i <= 16; i += 11) {
        ctx.beginPath();
        ctx.moveTo(x + i, y - 11);
        ctx.lineTo(x + i, y + 14);
        ctx.stroke();
      }

      ctx.fillStyle = "#c19a65";
      ctx.fillRect(x - 23, y - 13, 46, 3);
    }

    if (item.type === "waterfall") {
      ctx.fillStyle = "#3c83aa99";
      ctx.fillRect(x - 9, y - 24, 18, 48);

      ctx.fillStyle = "#b4eaff99";
      ctx.fillRect(x - 3, y - 21, 4, 41);

      ctx.fillStyle = "#d9f5ff88";
      ctx.fillRect(x + 4, y - 15, 2, 29);
    }

    ctx.restore();
  },

  drawPlayer(screenX, screenY) {
    const ctx = this.ctx;
    const p = this.player;

    const a = p.appearance || {};

    const skin = a.skin || "#c99573";
    const hair = a.hair || "#563522";
    const eyes = a.eyes || "#5795bd";
    const clothing = a.clothing || "#465d48";
    const hairstyle = a.hairstyle || "Short";
    const accessory = a.accessory || "None";

    const bob = p.moving
      ? Math.sin(this.animation * 0.5) * 2
      : 0;

    ctx.save();
    ctx.translate(
      Math.round(screenX),
      Math.round(screenY + bob)
    );

    // Shadow.
    ctx.fillStyle = "#050611bb";
    ctx.beginPath();
    ctx.ellipse(0, 17, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots.
    ctx.fillStyle = "#201b23";
    ctx.fillRect(-11, 11, 9, 10);
    ctx.fillRect(3, 11, 9, 10);

    ctx.fillStyle = "#70543c";
    ctx.fillRect(-10, 11, 7, 3);
    ctx.fillRect(4, 11, 7, 3);

    // Legs.
    ctx.fillStyle = "#343344";
    ctx.fillRect(-10, 5, 8, 10);
    ctx.fillRect(3, 5, 8, 10);

    // Main clothing.
    ctx.fillStyle = clothing;
    ctx.fillRect(-12, -10, 24, 19);
    ctx.fillRect(-15, -7, 30, 10);

    ctx.fillStyle = "#ffffff30";
    ctx.fillRect(-9, -8, 4, 12);

    ctx.fillStyle = "#00000044";
    ctx.fillRect(-12, 5, 24, 4);

    // Belt.
    ctx.fillStyle = "#59402d";
    ctx.fillRect(-11, 4, 22, 3);

    ctx.fillStyle = "#d8b777";
    ctx.fillRect(-2, 4, 4, 3);

    // Arms.
    ctx.fillStyle = skin;
    ctx.fillRect(-16, -6, 5, 12);
    ctx.fillRect(11, -6, 5, 12);

    ctx.fillStyle = clothing;
    ctx.fillRect(-17, -8, 6, 7);
    ctx.fillRect(11, -8, 6, 7);

    // Head.
    ctx.fillStyle = skin;
    ctx.fillRect(-9, -25, 18, 18);
    ctx.fillRect(-4, -9, 8, 5);

    ctx.fillStyle = "#ffffff22";
    ctx.fillRect(-7, -23, 3, 10);

    // Hair.
    if (hairstyle !== "Bald") {
      ctx.fillStyle = hair;
      ctx.fillRect(-10, -29, 20, 8);

      if (hairstyle === "Long") {
        ctx.fillRect(-11, -23, 5, 27);
        ctx.fillRect(6, -23, 5, 27);
      }

      if (hairstyle === "Spiky") {
        ctx.fillRect(-9, -34, 5, 9);
        ctx.fillRect(-3, -37, 6, 12);
        ctx.fillRect(4, -34, 5, 9);
      }

      if (hairstyle === "Messy") {
        ctx.fillRect(-13, -32, 7, 9);
        ctx.fillRect(-4, -35, 7, 10);
        ctx.fillRect(5, -32, 8, 9);
      }
    }

    // Eyes.
    ctx.fillStyle = eyes;

    if (p.direction === "up") {
      ctx.fillRect(-5, -19, 4, 2);
      ctx.fillRect(2, -19, 4, 2);
    } else if (p.direction === "left") {
      ctx.fillRect(-7, -17, 3, 3);
    } else if (p.direction === "right") {
      ctx.fillRect(4, -17, 3, 3);
    } else {
      ctx.fillRect(-6, -17, 4, 3);
      ctx.fillRect(2, -17, 4, 3);
    }

    // Accessories.
    if (accessory === "Crown") {
      ctx.fillStyle = "#e5bd52";
      ctx.fillRect(-10, -34, 20, 5);
      ctx.fillRect(-9, -39, 5, 7);
      ctx.fillRect(-2, -41, 5, 9);
      ctx.fillRect(5, -39, 5, 7);
    }

    if (accessory === "Hood") {
      ctx.strokeStyle = "#29233f";
      ctx.lineWidth = 5;
      ctx.strokeRect(-12, -30, 24, 24);
    }

    if (accessory === "Headband") {
      ctx.fillStyle = "#a52e55";
      ctx.fillRect(-10, -23, 20, 4);
    }

    if (accessory === "Glasses") {
      ctx.strokeStyle = "#d6b77b";
      ctx.lineWidth = 2;
      ctx.strokeRect(-8, -19, 7, 6);
      ctx.strokeRect(1, -19, 7, 6);
    }

    ctx.restore();
  },

  drawLighting(width, height) {
    const ctx = this.ctx;

    // Dark cave edges.
    const darkness = ctx.createRadialGradient(
      width / 2,
      height / 2,
      80,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.75
    );

    darkness.addColorStop(0, "#08091a00");
    darkness.addColorStop(0.55, "#08091a35");
    darkness.addColorStop(1, "#050611e8");

    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, width, height);

    // Player's ambient light.
    const light = ctx.createRadialGradient(
      width / 2,
      height / 2,
      5,
      width / 2,
      height / 2,
      250
    );

    light.addColorStop(0, "#9acbff24");
    light.addColorStop(0.5, "#527bc51b");
    light.addColorStop(1, "transparent");

    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);

    // Campfire glow near the starting camp.
    const cameraX = this.player.x - width / 2;
    const cameraY = this.player.y - height / 2;

    const fireX = 87 * this.settings.tileSize + 24 - cameraX;
    const fireY = 87 * this.settings.tileSize + 24 - cameraY;

    const fire = ctx.createRadialGradient(
      fireX, fireY, 5,
      fireX, fireY, 170
    );

    fire.addColorStop(0, "#ffad4b30");
    fire.addColorStop(1, "transparent");

    ctx.fillStyle = fire;
    ctx.fillRect(0, 0, width, height);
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

    const startX = Math.max(0, Math.floor(cameraX / size) - 2);
    const startY = Math.max(0, Math.floor(cameraY / size) - 2);

    const endX = Math.min(
      this.settings.worldWidth,
      startX + Math.ceil(width / size) + 5
    );

    const endY = Math.min(
      this.settings.worldHeight,
      startY + Math.ceil(height / size) + 5
    );

    // Draw ground.
    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const tile = this.world.tiles[y]?.[x] || "wall";

        const sx = x * size - cameraX;
        const sy = y * size - cameraY;

        this.drawTile(x, y, tile, sx, sy);
      }
    }

    // Draw environmental objects.
    for (const item of this.world.decorations) {
      if (
        item.x >= startX - 3 &&
        item.x <= endX + 3 &&
        item.y >= startY - 3 &&
        item.y <= endY + 3
      ) {
        this.drawDecoration(item, cameraX, cameraY);
      }
    }

    this.drawPlayer(width / 2, height / 2);
    this.drawLighting(width, height);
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

    this.joystickElement = null;
    this.joystick = { x: 0, y: 0, active: false };

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    this.keys = {};

    if (this.resizeHandler) {
      window.removeEventListener("resize", this.resizeHandler);
    }

    if (this.keyDownHandler) {
      window.removeEventListener("keydown", this.keyDownHandler);
      window.removeEventListener("keyup", this.keyUpHandler);
      window.removeEventListener("blur", this.blurHandler);
    }
  }
};
