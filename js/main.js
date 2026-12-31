
import { Game } from "./game.js?v=8";
import { CharacterSystem } from "./character.js";

const ART = "assets/characters/DD88E652-CDC0-4575-B37A-6B2A0B874D9C.png";

document.head.insertAdjacentHTML("beforeend", `
<style>
*{box-sizing:border-box}
body{margin:0;background:#090b10;color:#eee;font-family:Georgia,serif}
button,input{font:inherit}
.pd-screen{
  min-height:100vh;
  background:radial-gradient(ellipse at center,#25212b,#090b10 75%);
  padding:24px;
  display:flex;
  align-items:center;
  justify-content:center
}
.pd-panel{
  width:min(900px,100%);
  background:#151820;
  border:1px solid #62513b;
  border-radius:14px;
  padding:28px;
  box-shadow:0 20px 70px #000
}
.pd-logo{
  text-align:center;
  color:#d6b77b;
  font-size:clamp(35px,8vw,64px);
  letter-spacing:5px;
  margin:8px 0
}
.pd-subtitle{
  text-align:center;
  color:#aaa;
  margin-bottom:30px;
  letter-spacing:3px
}
.pd-menu-buttons{
  display:grid;
  gap:12px;
  max-width:420px;
  margin:25px auto
}
.pd-menu-button,.pd-action-button{
  padding:15px;
  background:linear-gradient(#655037,#34291f);
  border:1px solid #b18b55;
  color:#fff;
  border-radius:7px;
  cursor:pointer
}
.pd-menu-button:hover,.pd-action-button:hover{
  filter:brightness(1.25)
}
.pd-art{
  display:block;
  width:min(100%,650px);
  max-height:360px;
  object-fit:contain;
  margin:20px auto;
  background:#08090d;
  border-radius:8px
}
.pd-character-layout{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:20px
}
.pd-character-preview{
  background:#090b10;
  border:1px solid #514431;
  border-radius:8px;
  padding:12px;
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:250px
}
.pd-character-preview img{
  width:100%;
  max-height:300px;
  object-fit:contain
}
.pd-character-controls{
  display:grid;
  gap:12px
}
.pd-customization-section{
  border:1px solid #49413a;
  padding:14px;
  border-radius:8px
}
.pd-customization-section h3{
  color:#d6b77b;
  margin:0 0 10px
}
.pd-race-selector{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px
}
.pd-race-selector button{
  background:#282b32;
  color:white;
  border:1px solid #756044;
  padding:10px;
  border-radius:6px
}
.pd-action-button{
  width:100%;
  margin-top:10px
}
.pd-input{
  width:100%;
  padding:12px;
  background:#090b10;
  color:white;
  border:1px solid #66543d;
  border-radius:6px
}
.pd-game{
  position:fixed;
  inset:0;
  background:#080a0e
}
.pd-game canvas{
  display:block;
  width:100%;
  height:100%
}
.pd-game-hud{
  position:absolute;
  top:12px;
  left:12px;
  background:#111923dd;
  padding:12px;
  border:1px solid #786044;
  border-radius:8px;
  font-family:Arial
}
.pd-back{
  position:absolute;
  top:12px;
  right:12px;
  padding:10px 16px;
  background:#332b25;
  color:white;
  border:1px solid #a78a5b;
  border-radius:6px
}
@media(max-width:650px){
  .pd-character-layout{grid-template-columns:1fr}
  .pd-screen{padding:12px}
  .pd-panel{padding:18px}
}
</style>
`);

document.body.innerHTML = "";

function showMenu() {
  document.body.innerHTML = `
  <main class="pd-screen">
    <section class="pd-panel">
      <h1 class="pd-logo">PIXEL DUNGEON</h1>
      <div class="pd-subtitle">A WORLD BENEATH THE SURFACE</div>

      <img class="pd-art" src="${ART}" alt="Pixel Dungeon character artwork">

      <div class="pd-menu-buttons">
        <button class="pd-menu-button" id="newCharacter">
          CREATE CHARACTER
        </button>
        <button class="pd-menu-button" id="continueGame">
          ENTER THE DUNGEON
        </button>
      </div>

      <p style="text-align:center;color:#888">
        Explore • Build • Discover
      </p>
    </section>
  </main>`;

  document.getElementById("newCharacter").onclick = showCharacterCreator;
  document.getElementById("continueGame").onclick = startGame;
}

function showCharacterCreator() {
  CharacterSystem.load();

  document.body.innerHTML = `
  <main class="pd-screen">
    <section class="pd-panel">
      <h1 class="pd-logo" style="font-size:36px">
        CHARACTER FORGE
      </h1>

      <div class="pd-character-layout">
        <div class="pd-character-preview">
          <img src="${ART}" alt="Character artwork">
        </div>

        <div class="pd-character-controls">
          <section class="pd-customization-section">
            <h3>Character name</h3>
            <input
              class="pd-input"
              id="characterName"
              maxlength="18"
              value="${CharacterSystem.appearance.name}"
            >
          </section>

          <section class="pd-customization-section">
            <h3>Choose your race</h3>

            <div class="pd-race-selector">
              <button id="previousRace">◀</button>

              <div style="text-align:center">
                <strong id="raceName"></strong>
                <p id="raceDescription" style="color:#aaa"></p>
                <small id="raceBonus" style="color:#d6b77b"></small>
              </div>

              <button id="nextRace">▶</button>
            </div>
          </section>

          <button class="pd-action-button" id="saveCharacter">
            SAVE CHARACTER
          </button>

          <button class="pd-menu-button" id="backMenu">
            BACK
          </button>
        </div>
      </div>
    </section>
  </main>`;

  function updateRace() {
    const race = CharacterSystem.getRace();

    document.getElementById("raceName").textContent = race.name;
    document.getElementById("raceDescription").textContent = race.description;
    document.getElementById("raceBonus").textContent = race.bonus;
  }

  document.getElementById("previousRace").onclick = () => {
    CharacterSystem.previousRace();
    updateRace();
  };

  document.getElementById("nextRace").onclick = () => {
    CharacterSystem.nextRace();
    updateRace();
  };

  document.getElementById("saveCharacter").onclick = () => {
    CharacterSystem.setAppearance(
      "name",
      document.getElementById("characterName").value.trim() || "Adventurer"
    );

    CharacterSystem.save();
    startGame();
  };

  document.getElementById("backMenu").onclick = showMenu;

  updateRace();
}

function startGame() {
  Game.stop();

  CharacterSystem.load();

  document.body.innerHTML = `
    <main class="pd-game">
      <canvas id="dungeonCanvas"></canvas>

      <div class="pd-game-hud">
        <strong>PIXEL DUNGEON</strong><br>
        ${CharacterSystem.getRace().name} • Level 1<br>
        Health: ${CharacterSystem.getRace().stats.health}
        <p style="margin-bottom:0">
          Move with WASD or arrow keys
        </p>
      </div>

      <button class="pd-back" id="exitGame">MENU</button>
    </main>`;

  const canvas = document.getElementById("dungeonCanvas");

  Game.initialize(canvas);

  Game.player.appearance = {
    ...CharacterSystem.appearance
  };

  Game.player.health = CharacterSystem.getRace().stats.health;
  Game.player.maxHealth = Game.player.health;
  Game.player.speed = CharacterSystem.getRace().stats.speed;

  Game.start();

  document.getElementById("exitGame").onclick = () => {
    Game.stop();
    showMenu();
  };
}

showMenu();
