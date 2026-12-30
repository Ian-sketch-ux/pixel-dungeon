
export const CharacterSystem = {
  races: [
    {
      id: "human",
      name: "Human",
      description: "Adaptable explorers with a talent for crafting.",
      bonus: "10% faster crafting",
      stats: { health: 100, damage: 10, speed: 3.2 }
    },
    {
      id: "orc",
      name: "Orc",
      description: "Powerful warriors built for close combat.",
      bonus: "10% melee damage",
      stats: { health: 115, damage: 11, speed: 2.9 }
    },
    {
      id: "elf",
      name: "Elf",
      description: "Swift hunters with excellent ranged abilities.",
      bonus: "10% ranged damage",
      stats: { health: 90, damage: 10, speed: 3.6 }
    },
    {
      id: "wizard",
      name: "Wizard",
      description: "Mystical adventurers with stronger magical abilities.",
      bonus: "10% magic damage",
      stats: { health: 95, damage: 10, speed: 3.1 }
    }
  ],

  selectedRace: 0,

  appearance: {
    name: "Adventurer",
    gender: "Neutral",
    skin: "#c99573",
    hair: "#563522",
    eyes: "#5795bd",
    clothing: "#465d48",
    hairstyle: "Short",
    accessory: "None"
  },

  getRace() {
    return this.races[this.selectedRace];
  },

  nextRace() {
    this.selectedRace =
      (this.selectedRace + 1) % this.races.length;

    return this.getRace();
  },

  previousRace() {
    this.selectedRace =
      (this.selectedRace - 1 + this.races.length)
      % this.races.length;

    return this.getRace();
  },

  selectRace(id) {
    const index = this.races.findIndex(
      race => race.id === id
    );

    if (index !== -1) {
      this.selectedRace = index;
    }

    return this.getRace();
  },

  setAppearance(property, value) {
    const allowed = [
      "name",
      "gender",
      "skin",
      "hair",
      "eyes",
      "clothing",
      "hairstyle",
      "accessory"
    ];

    if (!allowed.includes(property)) return false;

    this.appearance[property] = value;
    return true;
  },

  createCharacter() {
    const race = this.getRace();

    return {
      race: race.id,
      raceName: race.name,
      appearance: { ...this.appearance },
      stats: { ...race.stats },
      abilities: {
        bonus: race.bonus
      },
      level: 1,
      experience: 0
    };
  },

  save() {
    localStorage.setItem(
      "pixelDungeonCharacter",
      JSON.stringify({
        selectedRace: this.selectedRace,
        appearance: this.appearance
      })
    );
  },

  load() {
    try {
      const data = JSON.parse(
        localStorage.getItem("pixelDungeonCharacter")
      );

      if (!data) return false;

      if (
        Number.isInteger(data.selectedRace) &&
        data.selectedRace >= 0 &&
        data.selectedRace < this.races.length
      ) {
        this.selectedRace = data.selectedRace;
      }

      if (data.appearance) {
        Object.assign(this.appearance, data.appearance);
      }

      return true;
    } catch {
      return false;
    }
  }
};

CharacterSystem.load();
