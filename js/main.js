import { Game } from "./game.js";
import { CharacterSystem } from "./character.js";

const ART = "assets/characters/DD88E652-CDC0-4575-B37A-6B2A0B874D9C.png";

document.head.insertAdjacentHTML("beforeend", `
<style>
*{box-sizing:border-box}
body{margin:0;background:#090b10;color:#eee;font-family:Georgia,serif}
button,input,select{font:inherit}
.pd-screen{min-height:100vh;background:radial-gradient(ellipse at center,#25212b,#090b10 75%);padding:16px;display:flex;align-items:center;justify-content:center}
.pd-panel{width:min(900px,100%);max-height:94vh;overflow:auto;background:#151820;border:1px solid #806744;border-radius:14px;padding:22px;box-shadow:0 20px 70px #000}
.pd-logo{text-align:center;color:#d6b77b;font-size:clamp(34px,8vw,58px);letter-spacing:4px;margin:8px 0}
.pd-subtitle{text-align:center;color:#aaa;margin-bottom:24px;letter-spacing:3px}
.pd-menu-buttons{display:grid;gap:12px;max-width:420px;margin:25px auto}
.pd-menu-button,.pd-action-button{padding:16px;background:linear-gradient(#655037,#34291f);border:1px solid #b18b55;color:#fff;border-radius:7px;cursor:pointer}
.pd-menu-button:active,.pd-action-button:active{filter:brightness(1.3)}
.pd-art{display:block;width:min(100%,650px);max-height:300px;object-fit:contain;margin:20px auto;background:#08090d;border-radius:8px}
.pd-character-layout{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.pd-character-preview{background:#090b10;border:1px solid #514431;border-radius:8px;padding:12px;display:flex;align-items:center;justify-content:center;min-height:260px;flex-direction:column}
#avatarPreview{width:180px;height:210px;image-rendering:pixelated}
.pd-preview-label{color:#d6b77b;margin-top:8px}
.pd-character-controls{display:grid;gap:12px}
.pd-customization-section{border:1px solid #49413a;padding:14px;border-radius:8px;background:#1b201f}
.pd-customization-section h3{color:#d6b77b;margin:0 0 12px}
.pd-input{width:100%;padding:12px;background:#090b10;color:white;border:1px solid #66543d;border-radius:6px}
.pd-field{display:grid;gap:6px;margin:10px 0}
.pd-field label{color:#c7bda9;font-size:14px}
.pd-field input,.pd-field select{width:100%;min-height:43px;padding:8px;background:#090b10;color:white;border:1px solid #66543d;border-radius:6px}
.pd-field input[type=color]{height:48px;padding:4px}
.pd-race-selector{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pd-race-selector button{background:#282b32;color:white;border:1px solid #756044;padding:12px;border-radius:6px}
.pd-race-info{text-align:center;flex:1}
.pd-race-info p{color:#aaa}
.pd-action-button{width:100%;margin-top:10px}
.pd-game{position:fixed;inset:0;background:#080a0e}
.pd-game canvas{display:block;width:100%;height:100%;touch-action:none}
.pd-game-hud{position:absolute;top:12px;left:12px;background:#111923dd;padding:12px;border:1px solid #786044;border-radius:8px;font-family:Arial;pointer-events:none}
.pd-back{position:absolute;top:12px;right:12px;padding:10px 16px;background:#332b25;color:white;border:1px solid #a78a5b;border-radius:6px}
.pd-touch-controls{position:absolute;bottom:22px;left:18px;display:grid;grid-template-columns:48px 48px 48px;grid-template-rows:48px 48px 48px;gap:4px}
.pd-touch-controls button{background:#222b2dcc;border:1px solid #a78a5b;color:white;border-radius:9px;font-size:20px;touch-action:none;padding:0}
.pd-touch-controls .up{grid-column:2;grid-row:1}
.pd-touch-controls .left{grid-column:1;grid-row:2}
.pd-touch-controls .down{grid-column:2;grid-row:2}
.pd-touch-controls .right{grid-column:3;grid-row:2}
@media(max-width:650px){
 .pd-character-layout{grid-template-columns:1fr}
 .pd-screen{padding:8px}
 .pd-panel{padding:14px}
 .pd-character-preview{min-height:220px}
}
</style>
`);

document.body.innerHTML = "";

function showMenu() {
  Game.stop();

  document.body.innerHTML = `
  <main class="pd-screen">
    <section class="pd-panel">
      <h1 class="pd-logo">PIXEL DUNGEON</h1>
      <div class="pd-subtitle">A WORLD BENEATH THE SURFACE</div>
      <img class="pd-art" src="${ART}" alt="Pixel Dungeon character artwork">
      <div class="pd-menu-buttons">
        <button class="pd-menu-button" id="newCharacter">CREATE CHARACTER</button>
        <button class="pd-menu-button" id="continueGame">ENTER THE DUNGEON</button>
      </div>
      <p style="text-align:center;color:#888">Explore • Build • Discover</p>
    </section>
  </main>`;

  document.getElementById("newCharacter").onclick = showCharacterCreator;
  document.getElementById("continueGame").onclick = startGame;
}

function showCharacterCreator() {
  CharacterSystem.load();

  const appearance = CharacterSystem.appearance;

  document.body.innerHTML = `
  <main class="pd-screen">
    <section class="pd-panel">
      <h1 class="pd-logo">CHARACTER FORGE</h1>

      <div class="pd-character-layout">
        <div class="pd-character-preview">
          <canvas id="avatarPreview" width="180" height="210"></canvas>
          <div class="pd-preview-label">YOUR CHARACTER</div>
        </div>

        <div class="pd-character-controls">

          <section class="pd-customization-section">
            <h3>Character name</h3>
            <input class="pd-input" id="characterName" maxlength="18">
          </section>

          <section class="pd-customization-section">
            <h3>Choose your race</h3>
            <div class="pd-race-selector">
              <button id="previousRace">◀</button>
              <div class="pd-race-info">
                <strong id="raceName"></strong>
                <p id="raceDescription"></p>
                <small id="raceBonus" style="color:#d6b77b"></small>
              </div>
              <button id="nextRace">▶</button>
            </div>
          </section>

          <section class="pd-customization-section">
            <h3>Appearance</h3>

            <div class="pd-field">
              <label for="gender">Gender presentation</label>
              <select id="gender">
                <option>Male</option>
                <option>Female</option>
                <option>Neutral</option>
              </select>
            </div>

            <div class="pd-field">
              <label for="skin">Skin color</label>
              <input type="color" id="skin">
            </div>

            <div class="pd-field">
              <label for="hair">Hair color</label>
              <input type="color" id="hair">
            </div>

            <div class="pd-field">
              <label for="eyes">Eye color</label>
              <input type="color" id="eyes">
            </div>

            <div class="pd-field">
              <label for="clothing">Clothing color</label>
              <input type="color" id="clothing">
            </div>

            <div class="pd-field">
              <label for="hairstyle">Hairstyle</label>
              <select id="hairstyle">
                <option>Short</option>
                <option>Long</option>
                <option>Spiky</option>
                <option>Messy</option>
                <option>Bald</option>
              </select>
            </div>

            <div class="pd-field">
              <label for="accessory">Accessory</label>
              <select id="accessory">
                <option>None</option>
                <option>Hood</option>
                <option>Crown</option>
                <option>Headband</option>
                <option>Glasses</option>
              </select>
            </div>
          </section>

          <button class="pd-action-button" id="saveCharacter">SAVE CHARACTER</button>
          <button class="pd-menu-button" id="backMenu">BACK</button>
        </div>
      </div>
    </section>
  </main>`;

  const $ = id => document.getElementById(id);

  $("characterName").value = appearance.name;
  $("gender").value = appearance.gender;
  $("skin").value = appearance.skin;
  $("hair").value = appearance.hair;
  $("eyes").value = appearance.eyes;
  $("clothing").value = appearance.clothing;
  $("hairstyle").value = appearance.hairstyle;
  $("accessory").value = appearance.accessory;

  function updateRace() {
    const race = CharacterSystem.getRace();
    $("raceName").textContent = race.name;
    $("raceDescription").textContent = race.description;
    $("raceBonus").textContent = race.bonus;
  }

  function drawPreview() {
    const canvas = $("avatarPreview");
    const ctx = canvas.getContext("2d");

    const skin = $("skin").value;
    const hair = $("hair").value;
    const eyes = $("eyes").value;
    const clothes = $("clothing").value;
    const style = $("hairstyle").value;
    const accessory = $("accessory").value;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Shadow
    ctx.fillStyle = "#0008";
    ctx.fillRect(43, 184, 94, 12);

    // Body
    ctx.fillStyle = clothes;
    ctx.fillRect(49, 100, 82, 75);
    ctx.fillRect(34, 108, 18, 54);
    ctx.fillRect(128, 108, 18, 54);

    // Neck
    ctx.fillStyle = skin;
    ctx.fillRect(75, 86, 30, 23);

    // Face
    ctx.fillStyle = skin;
    ctx.fillRect(53, 35, 74, 62);

    // Hair
    ctx.fillStyle = hair;

    if (style !== "Bald") {
      ctx.fillRect(50, 27, 80, 20);

      if (style === "Long") {
        ctx.fillRect(49, 40, 12, 68);
        ctx.fillRect(119, 40, 12, 68);
      } else if (style === "Spiky") {
        ctx.fillRect(55, 15, 12, 17);
        ctx.fillRect(76, 8, 12, 24);
        ctx.fillRect(99, 15, 12, 17);
      } else if (style === "Messy") {
        ctx.fillRect(43, 20, 18, 25);
        ctx.fillRect(72, 12, 18, 22);
        ctx.fillRect(108, 18, 18, 26);
      }
    }

    // Eyes
    ctx.fillStyle = eyes;
    ctx.fillRect(67, 60, 12, 9);
    ctx.fillRect(101, 60, 12, 9);

    // Mouth
    ctx.fillStyle = "#542f2a";
    ctx.fillRect(82, 82, 16, 4);

    // Accessories
    if (accessory === "Hood") {
      ctx.strokeStyle = "#777";
      ctx.lineWidth = 8;
      ctx.strokeRect(42, 20, 96, 90);
    }

    if (accessory === "Crown") {
      ctx.fillStyle = "#e5bd52";
      ctx.fillRect(59, 12, 62, 10);
      ctx.fillRect(62, 2, 9, 15);
      ctx.fillRect(84, 0, 10, 15);
      ctx.fillRect(108, 2, 9, 15);
    }

    if (accessory === "Headband") {
      ctx.fillStyle = "#a52e35";
      ctx.fillRect(51, 37, 78, 8);
    }

    if (accessory === "Glasses") {
      ctx.strokeStyle = "#d6b77b";
      ctx.lineWidth = 3;
      ctx.strokeRect(63, 55, 21, 17);
      ctx.strokeRect(96, 55, 21, 17);
      ctx.beginPath();
      ctx.moveTo(84, 62);
      ctx.lineTo(96, 62);
      ctx.stroke();
    }

    // Legs
    ctx.fillStyle = "#292b31";
    ctx.fillRect(58, 174, 25, 24);
    ctx.fillRect(98, 174, 25, 24);
  }

  const appearanceFields = [
    "gender", "skin", "hair", "eyes",
    "clothing", "hairstyle", "accessory"
  ];

  appearanceFields.forEach(field => {
    $(field).addEventListener("input", drawPreview);
    $(field).addEventListener("change", drawPreview);
  });

  $("previousRace").onclick = () => {
    CharacterSystem.previousRace();
    updateRace();
  };

  $("nextRace").onclick = () => {
    CharacterSystem.nextRace();
    updateRace();
  };

  $("saveCharacter").onclick = () => {
    CharacterSystem.setAppearance(
      "name",
      $("characterName").value.trim() || "Adventurer"
    );

    appearanceFields.forEach(field => {
      CharacterSystem.setAppearance(field, $(field).value);
    });

    CharacterSystem.save();
    startGame();
  };

  $("backMenu").onclick = showMenu;

  updateRace();
  drawPreview();
}

function startGame() {
  Game.stop();

  document.body.innerHTML = `
    <main class="pd-game">
      <canvas id="dungeonCanvas"></canvas>

      <div class="pd-game-hud">
        <strong>PIXEL DUNGEON</strong><br>
        ${CharacterSystem.getRace().name} • Level 1<br>
        Health: ${CharacterSystem.getRace().stats.health}
        <p>Move using the controls below.</p>
      </div>

      <button class="pd-back" id="exitGame">MENU</button>

      <div class="pd-touch-controls">
        <button class="up" data-direction="up">▲</button>
        <button class="left" data-direction="left">◀</button>
        <button class="down" data-direction="down">▼</button>
        <button class="right" data-direction="right">▶</button>
      </div>
    </main>`;

  const canvas = document.getElementById("dungeonCanvas");

  Game.initialize(canvas);
  Game.player.health = CharacterSystem.getRace().stats.health;
  Game.player.maxHealth = Game.player.health;
  Game.player.speed = CharacterSystem.getRace().stats.speed;

  document.querySelectorAll("[data-direction]").forEach(button => {
    const direction = button.dataset.direction;

    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      Game.input[direction] = true;
    });

    const release = () => {
      Game.input[direction] = false;
    };

    button.addEventListener("pointerup", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("pointercancel", release);
  });

  Game.start();

  document.getElementById("exitGame").onclick = () => {
    Game.stop();
    showMenu();
  };
}

showMenu();