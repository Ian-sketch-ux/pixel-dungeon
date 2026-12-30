
/* =====================================
   PIXEL DUNGEON - GAME ENGINE V4
   Crystal Cavern + Virtual Joystick
   ===================================== */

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
    this.createJoystick();

    window.addEventListener("resize", () => this.resize());

    console.log("Pixel Dungeon V4 initialized.");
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
        const edge = Math.min(x, y, w - 1 - x, h - 1 - y);

        let tile = "floor";

        if (edge < 3) {
          tile = "wall";
        } else if (n < 0.035) {
          tile = "crystal";
        } else if (n < 0.10) {
          tile = "rock";
        } else if (n < 0.17) {
          tile = "moss";
        } else if (n < 0.23) {
          tile = "rubble";
        } else if (n < 0.255) {
          tile = "dark";
        }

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
      this.joystick.x = 0;
      this.joystick.y = 0;
      this.joystick.active = false;
      this.input = {
        up: false,
        down: false,
        left: false,
        right: false
      };
    });
  },

  createJoystick() {
    // Remove the old arrow pad from main.js.
    document.querySelectorAll(".pd-touch-controls").forEach(el => el.remove());

    const old = document.getElementById("pd-touch-controls");
    if (old) old.remove();

    const style = document.createElement("style");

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
        background: radial-gradient(circle, #252e3cdd, #111722ee);
        border: 2px solid #9b8b72;
        box-shadow: 0 5px 22px #0009, inset 0 0 18px #0009;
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
        background: linear-gradient(145deg, #b8b2a5, #565b64);
        border: 2px solid #e0d0ac;
        box-shadow: 0 4px 12px #000b, inset 0 2px 5px #ffffff55;
        pointer-events: none;
        transform: translate(0, 0);
      }

      .pd-joystick::after {
        content: "";
        position: absolute;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #d6c7a8;
        opacity: .4;
        pointer-events: none;
      }

      @media (max-width: 600px) {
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
    joystick.setAttribute("aria-label", "Movement joystick");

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

      const deadZone = 5;

      this.joystick.x = Math.abs(dx) < deadZone ? 0 : dx / maxDistance;
      this.joystick.y = Math.abs(dy) < deadZone ? 0 : dy / maxDistance;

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
      const normalizedLength = Math.max(1, length);

      dx /= normalizedLength;
      dy /= normalizedLength;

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
    const n = this.random(x + 1000, y + 1000);

    const palettes = {
      floor: ["#242638", "#292c43", "#303149"],
      rock: ["#34334a", "#3d3a55", "#48425d"],
      moss: ["#293b3d", "#304748", "#36504a"],
      rubble: ["#34313e", "#403a4a", "#494354"],
      crystal: ["#202d49", "#263451", "#293a5c"],
      dark: ["#171b2c", "#1c2033", "#20243a"],
      wall: ["#171827", "#202036", "#29263e"]
    };

    const colors = palettes[type] || palettes.floor;

    ctx.fillStyle = colors[Math.floor(n * colors.length)];
    ctx.fillRect(sx, sy, size, size);

    // Uneven rocky ground texture.
    ctx.fillStyle = "#080b192e";
    ctx.fillRect(sx + 5, sy + 8, 16, 5);
    ctx.fillRect(sx + 27, sy + 30, 13, 6);

    ctx.fillStyle = "#9b9dc01c";
    ctx.fillRect(sx + 7, sy + 5, 10, 2);
    ctx.fillRect(sx + 28, sy + 17, 9, 2);

    // Small scattered stones.
    if (n > 0.35) {
      ctx.fillStyle = "#77748d55";
      ctx.fillRect(sx + 9, sy + 27, 5, 4);
      ctx.fillRect(sx + 34, sy + 9, 4, 3);
    }

    if (type === "moss") {
      ctx.fillStyle = "#6b9b8060";
      ctx.fillRect(sx + 8, sy + 12, 19, 8);
      ctx.fillRect(sx + 25, sy + 28, 14, 7);

      ctx.fillStyle = "#a1bd8b55";
      ctx.fillRect(sx + 13, sy + 14, 5, 3);
    }

    if (type === "rock" || type === "rubble" || type === "wall") {
      ctx.fillStyle = "#10132288";
      ctx.fillRect(sx + 5, sy + 12, 16, 9);
      ctx.fillRect(sx + 25, sy + 30, 17, 8);

      ctx.fillStyle = "#89839b55";
      ctx.fillRect(sx + 7, sy + 11, 12, 2);
      ctx.fillRect(sx + 28, sy + 29, 11, 2);
    }

    if (type === "crystal") {
      this.drawCrystal(
        sx + 24,
        sy + 27,
        0.35 + n * 0.35,
        n > 0.5 ? "#8ccaff" : "#8b8bfa"
      );
    }

    if (type === "wall") {
      ctx.fillStyle = "#080b18aa";
      ctx.fillRect(sx, sy, size, size);

      ctx.fillStyle = "#77718f55";
      ctx.fillRect(sx + 4, sy + 5, 18, 5);
      ctx.fillRect(sx + 26, sy + 18, 17, 4);
    }

    // Avoid visible square grid outlines.
  },

  drawCrystal(x, y, scale, color) {
    const ctx = this.ctx;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.shadowColor = color;
    ctx.shadowBlur = 20;

    ctx.fillStyle = "#344f91";
    ctx.beginPath();
    ctx.moveTo(0, -27);
    ctx.lineTo(13, -7);
    ctx.lineTo(9, 16);
    ctx.lineTo(0, 23);
    ctx.lineTo(-11, 12);
    ctx.lineTo(-13, -8);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#9edcff";
    ctx.beginPath();
    ctx.moveTo(0, -27);
    ctx.lineTo(4, -5);
    ctx.lineTo(0, 13);
    ctx.lineTo(-7, 7);
    ctx.lineTo(-8, -8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#e0f5ff";
    ctx.fillRect(-2, -19, 3, 10);

    ctx.restore();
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
    const gender = appearance.gender || "Neutral";

    const bob = p.moving
      ? Math.sin(this.animation * 0.5) * 2
      : 0;

    const feminine = gender === "Female";
    const masculine = gender === "Male";

    ctx.save();
    ctx.translate(Math.round(screenX), Math.round(screenY + bob));

    // Ground shadow.
    ctx.fillStyle = "#050713aa";
    ctx.beginPath();
    ctx.ellipse(0, 17, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots.
    ctx.fillStyle = "#171923";
    ctx.fillRect(-11, 10, 9, 10);
    ctx.fillRect(3, 10, 9, 10);

    // Legs.
    ctx.fillStyle = "#343344";
    ctx.fillRect(-10, 5, 8, 10);
    ctx.fillRect(3, 5, 8, 10);

    // Clothing silhouette.
    ctx.fillStyle = clothing;

    if (feminine) {
      ctx.fillRect(-10, -10, 20, 14);
      ctx.fillRect(-13, -7, 26, 9);
      ctx.fillRect(-15, 0, 30, 7);
    } else if (masculine) {
      ctx.fillRect(-13, -10, 26, 20);
      ctx.fillRect(-15, -7, 30, 10);
    } else {
      ctx.fillRect(-12, -10, 24, 20);
    }

    // Clothing highlights.
    ctx.fillStyle = "#ffffff22";
    ctx.fillRect(-9, -8, 4, 12);

    ctx.fillStyle = "#00000040";
    ctx.fillRect(-12, 5, 24, 4);

    // Belt.
    ctx.fillStyle = "#574332";
    ctx.fillRect(-11, 4, 22, 3);

    ctx.fillStyle = "#d0b17a";
    ctx.fillRect(-2, 4, 4, 3);

    // Arms.
    ctx.fillStyle = skin;
    ctx.fillRect(-16, -7, 5, 12);
    ctx.fillRect(11, -7, 5, 12);

    // Sleeves.
    ctx.fillStyle = clothing;
    ctx.fillRect(-17, -8, 6, 6);
    ctx.fillRect(11, -8, 6, 6);

    // Head and neck.
    ctx.fillStyle = skin;
    ctx.fillRect(-4, -9, 8, 5);

    if (feminine) {
      ctx.fillRect(-8, -25, 16, 18);
      ctx.fillRect(-10, -20, 2, 7);
      ctx.fillRect(8, -20, 2, 7);
    } else {
      ctx.fillRect(-9, -25, 18, 18);
      ctx.fillRect(-11, -20, 2, 7);
      ctx.fillRect(9, -20, 2, 7);
    }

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

      if (hairstyle === "Short") {
        ctx.fillRect(-10, -24, 4, 5);
        ctx.fillRect(6, -24, 4, 5);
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

    // Face details.
    if (p.direction === "down") {
      ctx.fillStyle = "#6b3e3b";
      ctx.fillRect(-2, -11, 4, 2);
    }

    // Hood.
    if (accessory === "Hood") {
      ctx.strokeStyle = "#29233f";
      ctx.lineWidth = 5;
      ctx.strokeRect(-12, -30, 24, 24);
    }

    // Crown.
    if (accessory === "Crown") {
      ctx.fillStyle = "#e5bd52";
      ctx.fillRect(-10, -34, 20, 5);
      ctx.fillRect(-9, -39, 5, 7);
      ctx.fillRect(-2, -41, 5, 9);
      ctx.fillRect(5, -39, 5, 7);

      ctx.fillStyle = "#a83d65";
      ctx.fillRect(-1, -36, 3, 2);
    }

    // Headband.
    if (accessory === "Headband") {
      ctx.fillStyle = "#a52e55";
      ctx.fillRect(-10, -23, 20, 4);
    }

    // Glasses.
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
        const tile = this.world.tiles[y]?.[x] || "wall";

        const sx = x * size - cameraX;
        const sy = y * size - cameraY;

        this.drawTile(x, y, tile, sx, sy);
      }
    }

    this.drawPlayer(width / 2, height / 2);

    // Blue crystal-cavern atmosphere.
    const glow = ctx.createRadialGradient(
      width / 2,
      height / 2,
      70,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );

    glow.addColorStop(0, "#536bb51a");
    glow.addColorStop(0.55, "#202b5b20");
    glow.addColorStop(1, "#050612d9");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Subtle cool light around the player.
    const light = ctx.createRadialGradient(
      width / 2,
      height / 2,
      10,
      width / 2,
      height / 2,
      230
    );

    light.addColorStop(0, "#9bc9ff12");
    light.addColorStop(1, "transparent");

    ctx.fillStyle = light;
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

    this.joystickElement = null;
    this.joystick = { x: 0, y: 0, active: false };

    this.input = {
      up: false,
      down: false,
      left: false,
      right: false
    };

    this.keys = {};
  }
};
