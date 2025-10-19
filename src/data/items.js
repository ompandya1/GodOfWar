// God of War 1 Items, Weapons, and Magic Abilities
// This file contains all collectible items, weapons, and magic abilities in the game

module.exports = [
  // Weapons
  {
    itemId: "blades_of_chaos",
    name: "Blades of Chaos",
    type: "weapon",
    description: "Chained blades forged in the depths of Hades. The Blades of Chaos were a gift to Kratos from Ares when he pledged his service to the God of War.",
    stats: {
      damage: 10,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/bladesofchaos.png",
    unlockRequirements: {
      chapter: 1,
      redOrbs: 0,
      level: 1
    }
  },
  {
    itemId: "blade_of_artemis",
    name: "Blade of Artemis",
    type: "weapon",
    description: "A large, curved blade given to Kratos by the goddess Artemis to aid in his quest. Its power is effective against the minions of Ares.",
    stats: {
      damage: 15,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/bladeofartermis.png",
    unlockRequirements: {
      chapter: 3,
      redOrbs: 1000,
      level: 3
    }
  },
  {
    itemId: "blade_of_gods",
    name: "Blade of the Gods",
    type: "weapon",
    description: "A massive sword infused with the power of the Olympian Gods, capable of harming and even killing a god.",
    stats: {
      damage: 25,
      defense: 5,
      health: 0
    },
    imageUrl: "https://i.imgur.com/bladeofgods.png",
    unlockRequirements: {
      chapter: 6,
      redOrbs: 0,
      level: 5
    }
  },
  
  // Magic Abilities
  {
    itemId: "poseidons_rage",
    name: "Poseidon's Rage",
    type: "magic",
    description: "Unleash the fury of the seas, striking enemies with lightning bolts and electrical energy.",
    stats: {
      damage: 15,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/poseidonsrage.png",
    unlockRequirements: {
      chapter: 1,
      redOrbs: 0,
      level: 1
    }
  },
  {
    itemId: "medusas_gaze",
    name: "Medusa's Gaze",
    type: "magic",
    description: "Turn enemies to stone with the petrifying gaze of Medusa.",
    stats: {
      damage: 10,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/medusasgaze.png",
    unlockRequirements: {
      chapter: 2,
      redOrbs: 0,
      level: 2
    }
  },
  {
    itemId: "zeus_fury",
    name: "Zeus's Fury",
    type: "magic",
    description: "Call down lightning bolts from the heavens to strike your enemies.",
    stats: {
      damage: 20,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/zeusfury.png",
    unlockRequirements: {
      chapter: 3,
      redOrbs: 0,
      level: 3
    }
  },
  {
    itemId: "army_of_hades",
    name: "Army of Hades",
    type: "magic",
    description: "Summon the souls of the Underworld to attack all nearby enemies.",
    stats: {
      damage: 25,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/armyofhades.png",
    unlockRequirements: {
      chapter: 5,
      redOrbs: 0,
      level: 5
    }
  },
  
  // Collectibles and Key Items
  {
    itemId: "captains_key",
    name: "Captain's Key",
    type: "key",
    description: "A key belonging to the captain of the ship attacked by the Hydra. It unlocks his quarters.",
    stats: {
      damage: 0,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/captainskey.png",
    unlockRequirements: {
      chapter: 1,
      redOrbs: 0,
      level: 1
    }
  },
  {
    itemId: "oracles_key",
    name: "Oracle's Key",
    type: "key",
    description: "An ornate key that unlocks the inner sanctuary of the Oracle of Athens.",
    stats: {
      damage: 0,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/oracleskey.png",
    unlockRequirements: {
      chapter: 2,
      redOrbs: 0,
      level: 2
    }
  },
  {
    itemId: "titans_key",
    name: "Titan's Key",
    type: "key",
    description: "A massive key found on the body of Cronos. It unlocks the entrance to the Temple of Pandora.",
    stats: {
      damage: 0,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/titanskey.png",
    unlockRequirements: {
      chapter: 3,
      redOrbs: 0,
      level: 3
    }
  },
  {
    itemId: "architects_seal",
    name: "Architect's Seal",
    type: "key",
    description: "A seal belonging to the architect of the Temple of Pandora. It reveals the secrets of the temple's deadliest traps.",
    stats: {
      damage: 0,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/architectsseal.png",
    unlockRequirements: {
      chapter: 4,
      redOrbs: 0,
      level: 4
    }
  },
  {
    itemId: "pandoras_box",
    name: "Pandora's Box",
    type: "key",
    description: "An ancient artifact containing the power to kill a god. It was hidden away by Zeus and guarded by deadly traps.",
    stats: {
      damage: 0,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/pandorasbox.png",
    unlockRequirements: {
      chapter: 4,
      redOrbs: 0,
      level: 4
    }
  },
  
  // Upgrades
  {
    itemId: "gorgon_eye",
    name: "Gorgon Eye",
    type: "upgrade",
    description: "The eye of a Gorgon. Collect six to increase your maximum health.",
    stats: {
      damage: 0,
      defense: 0,
      health: 5
    },
    imageUrl: "https://i.imgur.com/gorgoneye.png",
    unlockRequirements: {
      chapter: 1,
      redOrbs: 0,
      level: 1
    }
  },
  {
    itemId: "phoenix_feather",
    name: "Phoenix Feather",
    type: "upgrade",
    description: "A feather from the legendary Phoenix. Collect six to increase your magic power.",
    stats: {
      damage: 5,
      defense: 0,
      health: 0
    },
    imageUrl: "https://i.imgur.com/phoenixfeather.png",
    unlockRequirements: {
      chapter: 2,
      redOrbs: 0,
      level: 2
    }
  },
  {
    itemId: "minotaur_horn",
    name: "Minotaur Horn",
    type: "upgrade",
    description: "The horn of a fearsome Minotaur. Collect five to increase your combat power.",
    stats: {
      damage: 3,
      defense: 2,
      health: 0
    },
    imageUrl: "https://i.imgur.com/minotaurhorn.png",
    unlockRequirements: {
      chapter: 3,
      redOrbs: 0,
      level: 3
    }
  }
];