
/* =========================================
   PIXEL DUNGEON - ENVIRONMENT ENGINE V8
   Sprite atlas graphics
   Fixed screen / slow movement
   Mobile joystick + desktop keyboard
   ========================================= */

export const Game = {
  canvas: null,
  ctx: null,
  running: false,
  lastFrame: 0,
  frameId: null,

  keys: {},
  joystick: { x: 0, y: 0 },

  map: [],
  props: [],

  atlas: null,
  atlasReady: false,

  resizeHandler: null,
  keyDownHandler: null,
  keyUpHandler: null,
  blurHandler: null,

  settings: {
    cols: 0,
    rows: 0,
    width: 0,
    height: 0,
    tileW: 0,
    tileH: 0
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

  // Coordinates refer to the 1536 x 1024 artwork atlas.
  sprites: {
    floors: [
      [5, 5, 125, 130],
      [145, 5, 115, 130],
      [275, 5, 115, 130],
      [400, 5, 115, 130],
      [525, 5, 115, 130],
      [5, 145, 125, 120],
      [145, 145, 115, 120],
      [275, 145, 115, 120]
    ],

    walls: [
      [650, 5, 135, 135],
      [790, 5, 130, 135],
      [925, 5, 125, 135],
      [1055, 5, 125, 135],
      [1185, 5, 125, 135],
      [1310, 5, 220, 135]
    ],

    crystalBlue: [5, 525, 145, 155],
    crystalPurple: [260, 525, 125, 145],
    rocks: [650, 385, 260, 175],
    mushrooms: [520, 535, 130, 135],
    foliage: [680, 565, 190, 120],
    lantern: [875, 575, 100, 155],
    torch: [1120, 575, 100, 155],
    chest: [1010, 850, 130, 145],
    portal: [1350, 790, 175, 225]
  },

  initialize(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.loadAtlas();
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

  loadAtlas() {
    this.atlas = new Image();

    this.atlas.onload = () => {
      this.atlasReady = true;
      console.log("Pixel Dungeon environment atlas loaded.");
    };

    this.atlas.onerror = () => {
      this.atlasReady = false;
      console.error("Could not load environment atlas.");
    };

    this.atlas.src = new URL(
      "../assets/environment/tiles/D2356913-1CB5-490B-9624-B62ABD4750D3.png",
      import.meta.url
    ).href;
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

    this.settings.cols = Math.max(6, Math.ceil(width / 64));
    this.settings.rows = Math.max(7, Math.ceil(height / 64));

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
        } else if (r > 0.88) {
          type = "rubble";
        } else if (r > 0.83) {
          type = "dark";
        } else if (r > 0.79) {
          type = "crystal";
        }

        // Keep the spawn area clear.
        if (
          Math.abs(x - cx) < 2 &&
          Math.abs(y - cy) < 2
        ) {
          type = "floor";
        }

        line.push(type);

        if (edge) continue;

        const chance = this.random(x, y, 8);

        if (chance > 0.978) {
          this.props.push({
            x, y, type: "crystal",
            size: 0.8 + this.random(x, y, 9) * 0.3
          });
        } else if (chance > 0.958) {
          this.props.push({
            x, y, type: "rock",
            size: 0.7 + this.random(x, y, 10) * 0.4
          });
        } else if (chance > 0.94) {
          this.props.push({
            x, y, type: "mushroom",
            size: 0.7 + this.random(x, y, 11) * 0.4
          });
        } else if (chance > 0.923) {
          this.props.push({
            x, y, type: "foliage",
            size: 0.8
          });
        } else if (chance > 0.91) {
          this.props.push({
            x, y, type: "lantern",
            size: 0.8
          });
        }
      }

      this.map.push(line);
    }

    this.props.push({
      x: cx + 2,
      y: cy - 2,
      type: "lantern",
      size: 0.85
    });

    this.props.push({
      x: cx - 2,
      y: cy + 2,
      type: "crystal",
      size: 0.9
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

      let dx = e.clientX - rect.left - rect.width / 2;
      let dy = e.clientY - rect.top - rect.height / 2;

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

    // Keep the existing slow movement.
    const movementSpeed = this.player.speed * 0.2;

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

  drawSprite(rect, x, y, w, h) {
    if (!this.atlasReady || !rect) return false;

    const [sx, sy, sw, sh] = rect;

    this.ctx.drawImage(
      this.atlas,
      sx, sy, sw, sh,
      x, y, w, h
    );

    return true;
  },

  drawFloor(x, y, w, h, gx, gy) {
    const index = Math.floor(
      this.random(gx, gy, 20) * this.sprites.floors.length
    );

    if (
      this.drawSprite(
        this.sprites.floors[index],
        x, y, w + 1, h + 1
      )
    ) return;

    this.ctx.fillStyle = "#343b36";
    this.ctx.fillRect(x, y, w + 1, h + 1);
  },

  drawWall(x, y, w, h, gx, gy) {
    const index = Math.floor(
      this.random(gx, gy, 25) * this.sprites.walls.length
    );

    if (
      this.drawSprite(
        this.sprites.walls[index],
        x, y, w, h
      )
    ) return;

    this.ctx.fillStyle = "#303a33";
    this.ctx.fillRect(x, y, w, h);
  },

  drawFallbackProp(x, y, size, color) {
    const ctx = this.ctx;

    ctx.fillStyle = "#101713";
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 12 * size, 6 * size, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 9 * size, 0, Math.PI * 2);
    ctx.fill();
  },

  drawProp(prop, x, y, tileW, tileH) {
    const size = prop.size;

    let rect = null;
    let drawW = tileW;
    let drawH = tileH;

    if (prop.type === "crystal") {
      rect = this.sprites.crystalBlue;
      drawW = tileW * 1.15;
      drawH = tileH * 1.15;
    } else if (prop.type === "rock") {
      rect = this.sprites.rocks;
      drawW = tileW * 1.3;
      drawH = tileH * 1.1;
    } else if (prop.type === "mushroom") {
      rect = this.sprites.mushrooms;
      drawW = tileW * 1.15;
      drawH = tileH * 1.15;
    } else if (prop.type === "lantern") {
      rect = this.sprites.lantern;
      drawW = tileW * 0.9;
      drawH = tileH * 1.25;
    } else if (prop.type === "foliage") {
      rect = this.sprites.foliage;
      drawW = tileW * 1.2;
      drawH = tileH;
    }

    if (rect && this.atlasReady) {
      this.drawSprite(
        rect,
        x - drawW * size / 2,
        y - drawH * size / 2,
        drawW * size,
        drawH * size
      );
      return;
    }

    const colors = {
      crystal: "#38bde8",
      rock: "#62685c",
      mushroom: "#a64d55",
      lantern: "#e7a84d",
      foliage: "#4c7540"
    };

    this.drawFallbackProp(
      x, y, size, colors[prop.type] || "#596054"
    );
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

    ctx.restore();
  },

  render() {
    const ctx = this.ctx;
    const {
      width, height, rows, cols, tileW, tileH
    } = this.settings;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#101713";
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

          if (type === "dark") {
            ctx.fillStyle = "rgba(5,9,14,.25)";
            ctx.fillRect(px, py, tileW, tileH);
          }

          if (type === "moss") {
            ctx.fillStyle = "rgba(70,120,48,.18)";
            ctx.fillRect(px, py, tileW, tileH);
          }

          if (type === "rubble") {
            ctx.fillStyle = "rgba(10,12,18,.20)";
            ctx.fillRect(px, py, tileW, tileH);
          }

          if (type === "crystal") {
            this.drawProp(
              { type: "crystal", size: 0.65 },
              px + tileW / 2,
              py + tileH / 2,
              tileW,
              tileH
            );
          }
        }
      }
    }

    const sorted = [...this.props].sort(
      (a, b) => a.y - b.y
    );

    for (const prop of sorted) {
      const x = (prop.x + 0.5) * tileW;
      const y = (prop.y + 0.5) * tileH;

      this.drawProp(prop, x, y, tileW, tileH);
    }

    this.drawPlayer();

    // Dark cinematic edge lighting.
    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.2,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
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
