
/* =========================================
   PIXEL DUNGEON - FIXED SCREEN ENGINE V5
   Slower movement / stationary camera
   Mobile joystick + desktop keyboard
   ========================================= */

export const Game = {
  canvas: null,
  ctx: null,
  running: false,
  lastFrame: 0,
  animation: 0,
  frameId: null,
  keys: {},
  joystick: { x: 0, y: 0 },
  map: [],
  props: [],
  resizeHandler: null,
  keyDownHandler: null,
  keyUpHandler: null,
  blurHandler: null,

  settings: {
    tileSize: 48,
    cols: 0,
    rows: 0,
    width: 0,
    height: 0
  },

  player: {
    x: 0,
    y: 0,
    radius: 13,
    speed: 320,
    health: 100,
    maxHealth: 100,
    direction: "down",
    appearance: null
  },

  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.resize();
    this.generateWorld();
    this.setupControls();
    this.createJoystick();

    if (!this.resizeHandler) {
      this.resizeHandler = () => {
        this.resize();
        this.generateWorld();
      };

      window.addEventListener("resize", this.resizeHandler);
    }
  },

  resize() {
    if (!this.canvas || !this.ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(320, window.innerWidth);
    const height = Math.max(320, window.innerHeight);

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = width + "px";
    this.canvas.style.height = height + "px";

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.settings.width = width;
    this.settings.height = height;

    this.settings.cols = Math.max(6, Math.ceil(width / 48));
    this.settings.rows = Math.max(7, Math.ceil(height / 48));

    this.settings.tileSize = Math.min(
      width / this.settings.cols,
      height / this.settings.rows
    );

    this.settings.tileW = width / this.settings.cols;
    this.settings.tileH = height / this.settings.rows;

    this.player.x = width / 2;
    this.player.y = height / 2;
  },

  random(x, y, salt = 0) {
    const value = Math.sin(
      x * 127.1 + y * 311.7 + salt * 74.7
    ) * 43758.5453;

    return value - Math.floor(value);
  },

  generateWorld() {
    const { cols, rows } = this.settings;
    if (!cols || !rows) return;

    this.map = [];
    this.props = [];

    const cx = Math.floor(cols / 2);
    const cy = Math.floor(rows / 2);

    for (let y = 0; y < rows; y++) {
      const line = [];

      for (let x = 0; x < cols; x++) {
        const edge =
          x === 0 || y === 0 ||
          x === cols - 1 || y === rows - 1;

        const r = this.random(x, y, 1);
        let type = "floor";

        if (edge) {
          type = "wall";
        } else if (r > 0.94) {
          type = "moss";
        } else if (r > 0.87) {
          type = "rubble";
        } else if (r > 0.82) {
          type = "dark";
        } else if (r > 0.79) {
          type = "crystal";
        }

        if (
          Math.abs(x - cx) < 2 &&
          Math.abs(y - cy) < 2
        ) {
          type = "floor";
        }

        line.push(type);

        if (edge) continue;

        const chance = this.random(x, y, 8);

        if (chance > 0.965) {
          this.props.push({
            x, y, type: "crystal",
            size: 0.7 + this.random(x, y, 9) * 0.5
          });
        } else if (chance > 0.94) {
          this.props.push({
            x, y, type: "rock",
            size: 0.7 + this.random(x, y, 10) * 0.5
          });
        } else if (chance > 0.925) {
          this.props.push({
            x, y, type: "mushroom",
            size: 0.7 + this.random(x, y, 11) * 0.4
          });
        } else if (chance > 0.91) {
          this.props.push({
            x, y, type: "lantern",
            size: 1
          });
        }
      }

      this.map.push(line);
    }

    this.props.push({
      x: cx + 2, y: cy,
      type: "lantern", size: 1.1
    });

    this.props.push({
      x: cx - 2, y: cy,
      type: "crystal", size: 1.15
    });
  },

  setupControls() {
    if (this.keyDownHandler) {
      window.removeEventListener("keydown", this.keyDownHandler);
      window.removeEventListener("keyup", this.keyUpHandler);
      window.removeEventListener("blur", this.blurHandler);
    }

    this.keyDownHandler = (e) => {
      const key = e.key.toLowerCase();

      if (
        ["arrowup", "arrowdown", "arrowleft",
         "arrowright", " "].includes(key)
      ) {
        e.preventDefault();
      }

      this.keys[key] = true;
    };

    this.keyUpHandler = (e) => {
      this.keys[e.key.toLowerCase()] = false;
    };

    this.blurHandler = () => {
      this.keys = {};
      this.joystick.x = 0;
      this.joystick.y = 0;
    };

    window.addEventListener("keydown", this.keyDownHandler);
    window.addEventListener("keyup", this.keyUpHandler);
    window.addEventListener("blur", this.blurHandler);
  },

  createJoystick() {
    document.querySelectorAll(
      ".pd-touch-controls, #pd-touch-controls, #pd-fixed-controls"
    ).forEach(el => el.remove());

    document.getElementById("pd-fixed-controls-style")?.remove();

    const style = document.createElement("style");
    style.id = "pd-fixed-controls-style";

    style.textContent = `
      #pd-fixed-controls {
        position: fixed;
        left: 0;
        bottom: max(22px, env(safe-area-inset-bottom));
        width: 150px;
        height: 150px;
        z-index: 9999;
        touch-action: none;
        user-select: none;
      }

      #pd-fixed-controls .outer {
        position: absolute;
        inset: 8px;
        border-radius: 50%;
        background: rgba(12,18,20,.72);
        border: 2px solid rgba(160,190,170,.35);
        box-shadow: 0 5px 22px #0009,
                    inset 0 0 20px #0008;
      }

      #pd-fixed-controls .stick {
        position: absolute;
        width: 58px;
        height: 58px;
        left: 46px;
        top: 46px;
        border-radius: 50%;
        background: linear-gradient(145deg,#718779,#354b40);
        border: 2px solid #a0b7a5;
        box-shadow: 0 4px 12px #0009;
        pointer-events: none;
      }

      @media (min-width:850px) {
        #pd-fixed-controls { opacity:.65; }
      }
    `;

    document.head.appendChild(style);

    const control = document.createElement("div");
    control.id = "pd-fixed-controls";
    control.innerHTML = `
      <div class="outer"></div>
      <div class="stick"></div>
    `;

    document.body.appendChild(control);

    const stick = control.querySelector(".stick");
    let active = false;
    let pointerId = null;

    const move = (e) => {
      if (!active || e.pointerId !== pointerId) return;

      const rect = control.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      let dx = e.clientX - rect.left - centerX;
      let dy = e.clientY - rect.top - centerY;

      const max = 42;
      const length = Math.hypot(dx, dy);

      if (length > max) {
        dx = dx / length * max;
        dy = dy / length * max;
      }

      this.joystick.x = dx / max;
      this.joystick.y = dy / max;

      stick.style.transform = `translate(${dx}px,${dy}px)`;
    };

    const end = (e) => {
      if (e.pointerId !== pointerId) return;

      active = false;
      pointerId = null;
      this.joystick.x = 0;
      this.joystick.y = 0;
      stick.style.transform = "translate(0,0)";
    };

    control.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      active = true;
      pointerId = e.pointerId;
      control.setPointerCapture(pointerId);
      move(e);
    });

    control.addEventListener("pointermove", move);
    control.addEventListener("pointerup", end);
    control.addEventListener("pointercancel", end);
  },

  update(delta) {
    const k = this.keys;
    let dx = 0;
    let dy = 0;

    if (k["w"] || k["arrowup"]) dy -= 1;
    if (k["s"] || k["arrowdown"]) dy += 1;
    if (k["a"] || k["arrowleft"]) dx -= 1;
    if (k["d"] || k["arrowright"]) dx += 1;

    dx += this.joystick.x;
    dy += this.joystick.y;

    const length = Math.hypot(dx, dy);

    if (length > 1) {
      dx /= length;
      dy /= length;
    }

    // Slower movement: half of the base player speed.
    const movementSpeed = this.player.speed * 0.5;

    this.player.x += dx * movementSpeed * delta;
    this.player.y += dy * movementSpeed * delta;

    const margin = this.player.radius + 18;

    this.player.x = Math.max(
      margin,
      Math.min(this.settings.width - margin, this.player.x)
    );

    this.player.y = Math.max(
      margin,
      Math.min(this.settings.height - margin, this.player.y)
    );

    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx !== 0) {
        this.player.direction = dx > 0 ? "right" : "left";
      }
    } else if (dy !== 0) {
      this.player.direction = dy > 0 ? "down" : "up";
    }
  },

  drawFloor(x, y, w, h, gx, gy) {
    const ctx = this.ctx;
    const variation = this.random(gx, gy, 20);

    ctx.fillStyle = variation > 0.5 ? "#343b36" : "#303832";
    ctx.fillRect(x, y, w + 1, h + 1);

    for (let i = 0; i < 4; i++) {
      const px = x + this.random(gx, gy, 21 + i) * w;
      const py = y + this.random(gx, gy, 31 + i) * h;
      const size = 2 + this.random(gx, gy, 41 + i) * 7;

      ctx.fillStyle = i % 2 ? "#42483f" : "#272f2b";
      ctx.fillRect(px, py, size, size * 0.55);
    }

    if (variation > 0.73) {
      ctx.strokeStyle = "#202924";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.2, y + h * 0.3);
      ctx.lineTo(x + w * 0.42, y + h * 0.48);
      ctx.lineTo(x + w * 0.35, y + h * 0.75);
      ctx.stroke();
    }

    if (variation > 0.84) {
      ctx.fillStyle = "#53604a";
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(x + w * 0.7, y + h * 0.65, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  },

  drawWall(x, y, w, h, gx, gy) {
    const ctx = this.ctx;

    ctx.fillStyle = "#171f1c";
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = "#4a5148";
    ctx.fillRect(x + 2, y + 3, w - 4, h - 7);

    ctx.fillStyle = "#687064";
    ctx.fillRect(x + 3, y + 3, w - 6, 5);

    ctx.fillStyle = "#303a33";
    ctx.fillRect(x + 4, y + 10, w - 8, h - 17);

    for (let i = 0; i < 4; i++) {
      const px = x + this.random(gx, gy, 50 + i) * w;
      const py = y + this.random(gx, gy, 60 + i) * h;

      ctx.fillStyle = i % 2 ? "#222c27" : "#596054";
      ctx.fillRect(px, py, 5, 4);
    }

    ctx.fillStyle = "#101713";
    ctx.fillRect(x, y + h - 4, w, 4);
  },

  drawCrystal(x, y, size) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);

    ctx.shadowColor = "#56c9e8";
    ctx.shadowBlur = 17;

    ctx.fillStyle = "#176d83";
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(9, -4);
    ctx.lineTo(5, 12);
    ctx.lineTo(-5, 12);
    ctx.lineTo(-9, -4);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#62d7e8";
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(2, 3);
    ctx.lineTo(-5, 12);
    ctx.lineTo(-9, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#b0f4f4";
    ctx.fillRect(-1, -13, 2, 12);

    ctx.restore();
  },

  drawRock(x, y, size) {
    const ctx = this.ctx;

    ctx.fillStyle = "#151b18";
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 13 * size, 7 * size, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#62685c";
    ctx.beginPath();
    ctx.moveTo(x - 12 * size, y + 3);
    ctx.lineTo(x - 8 * size, y - 8 * size);
    ctx.lineTo(x + 2 * size, y - 12 * size);
    ctx.lineTo(x + 12 * size, y - 3 * size);
    ctx.lineTo(x + 9 * size, y + 6 * size);
    ctx.lineTo(x - 5 * size, y + 7 * size);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#858777";
    ctx.fillRect(x - 5 * size, y - 7 * size, 7 * size, 3 * size);
  },

  drawMushroom(x, y, size) {
    const ctx = this.ctx;

    ctx.fillStyle = "#b9c3a0";
    ctx.fillRect(x - 2 * size, y - 1 * size, 4 * size, 9 * size);

    ctx.fillStyle = "#a64d55";
    ctx.beginPath();
    ctx.ellipse(x, y, 8 * size, 5 * size, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = "#e5c9a0";
    ctx.fillRect(x - 3 * size, y - 3 * size, 2 * size, 2 * size);
    ctx.fillRect(x + 2 * size, y - 2 * size, 2 * size, 2 * size);
  },

  drawLantern(x, y, size) {
    const ctx = this.ctx;

    const glow = ctx.createRadialGradient(x, y, 2, x, y, 48 * size);
    glow.addColorStop(0, "rgba(255,190,92,.22)");
    glow.addColorStop(1, "rgba(255,150,50,0)");

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 48 * size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#191d18";
    ctx.fillRect(x - 5 * size, y - 9 * size, 10 * size, 17 * size);

    ctx.fillStyle = "#a56c35";
    ctx.fillRect(x - 4 * size, y - 8 * size, 8 * size, 12 * size);

    ctx.fillStyle = "#ffe0a0";
    ctx.fillRect(x - 2 * size, y - 6 * size, 4 * size, 7 * size);
  },

  drawPlayer() {
    const ctx = this.ctx;
    const p = this.player;
    const a = p.appearance || {};

    const skin = a.skin || "#c99573";
    const hair = a.hair || "#563522";
    const clothing = a.clothing || "#465d48";

    ctx.save();
    ctx.translate(p.x, p.y);

    ctx.fillStyle = "#080d0b";
    ctx.beginPath();
    ctx.ellipse(0, 10, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#29231d";
    ctx.fillRect(-9, 5, 7, 8);
    ctx.fillRect(3, 5, 7, 8);

    ctx.fillStyle = "#44372b";
    ctx.fillRect(-12, -5, 24, 15);

    ctx.fillStyle = "#1c2923";
    ctx.fillRect(-10, -7, 20, 19);

    ctx.fillStyle = clothing;
    ctx.fillRect(-8, -9, 16, 19);

    ctx.fillStyle = "#8b7953";
    ctx.fillRect(-8, 3, 16, 3);

    ctx.fillStyle = skin;
    ctx.fillRect(-7, -20, 14, 13);

    ctx.fillStyle = hair;
    ctx.fillRect(-8, -23, 16, 6);
    ctx.fillRect(-8, -19, 3, 7);
    ctx.fillRect(5, -19, 3, 7);

    ctx.fillStyle = "#29231f";

    if (p.direction === "down") {
      ctx.fillRect(-4, -15, 2, 2);
      ctx.fillRect(3, -15, 2, 2);
    } else if (p.direction === "left") {
      ctx.fillRect(-6, -15, 2, 2);
    } else if (p.direction === "right") {
      ctx.fillRect(4, -15, 2, 2);
    }

    ctx.fillStyle = "#87917a";
    ctx.fillRect(-10, -7, 3, 9);
    ctx.fillRect(7, -7, 3, 9);

    ctx.fillStyle = "#d5b66e";
    ctx.fillRect(-2, 2, 4, 4);

    if (a.accessory && a.accessory !== "None") {
      ctx.fillStyle = "#c9b16d";
      ctx.fillRect(-9, -23, 18, 3);
    }

    ctx.restore();
  },

  render() {
    const ctx = this.ctx;
    const {
      width, height, rows, cols, tileW, tileH
    } = this.settings;

    ctx.clearRect(0, 0, width, height);

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#1b2520");
    bg.addColorStop(1, "#101713");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * tileW;
        const py = y * tileH;
        const type = this.map[y]?.[x] || "floor";

        if (type === "wall") {
          this.drawWall(px, py, tileW, tileH, x, y);
        } else {
          this.drawFloor(px, py, tileW, tileH, x, y);

          if (type === "moss") {
            ctx.fillStyle = "rgba(91,119,72,.22)";
            ctx.beginPath();
            ctx.ellipse(
              px + tileW / 2,
              py + tileH / 2,
              tileW * .35,
              tileH * .22,
              .4, 0, Math.PI * 2
            );
            ctx.fill();
          }

          if (type === "dark") {
            ctx.fillStyle = "rgba(9,16,13,.28)";
            ctx.fillRect(px, py, tileW, tileH);
          }

          if (type === "rubble") {
            ctx.fillStyle = "#73776a";
            ctx.fillRect(px + 10, py + 13, 8, 5);
            ctx.fillRect(px + 27, py + 27, 5, 4);
          }

          if (type === "crystal") {
            this.drawCrystal(
              px + tileW / 2,
              py + tileH / 2,
              .65
            );
          }
        }
      }
    }

    const sorted = [...this.props].sort((a, b) => a.y - b.y);

    for (const prop of sorted) {
      const x = (prop.x + .5) * tileW;
      const y = (prop.y + .5) * tileH;

      if (prop.type === "crystal") {
        this.drawCrystal(x, y, prop.size);
      } else if (prop.type === "rock") {
        this.drawRock(x, y, prop.size);
      } else if (prop.type === "mushroom") {
        this.drawMushroom(x, y, prop.size);
      } else if (prop.type === "lantern") {
        this.drawLantern(x, y, prop.size);
      }
    }

    this.drawPlayer();

    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * .2,
      width / 2,
      height / 2,
      Math.max(width, height) * .72
    );

    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,.48)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  },

  frame(time) {
    if (!this.running) return;

    const delta = Math.min(
      (time - this.lastFrame) / 1000 || 0,
      0.04
    );

    this.lastFrame = time;

    this.update(delta);
    this.render();

    this.frameId = requestAnimationFrame(
      t => this.frame(t)
    );
  },

  start() {
    if (this.running) return;

    this.running = true;
    this.lastFrame = performance.now();

    this.frameId = requestAnimationFrame(
      t => this.frame(t)
    );
  },

  stop() {
    this.running = false;

    if (this.frameId) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }

    this.keys = {};
    this.joystick.x = 0;
    this.joystick.y = 0;

    document.getElementById("pd-fixed-controls")?.remove();
  }
};
