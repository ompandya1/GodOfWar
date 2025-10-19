// God of War 1 Enemies
// This file contains all enemy types and bosses in the game

module.exports = {
  // Regular enemies
  enemies: [
    {
      id: "undead_legionnaire",
      name: "Undead Legionnaire",
      description: "Skeletal warriors raised from the dead to serve the gods. They wield swords and shields.",
      health: 50,
      damage: 5,
      defense: 2,
      experience: 10,
      redOrbs: 15,
      imageUrl: "https://i.imgur.com/undeadlegionnaire.png",
      locations: ["aegean_sea", "athens", "desert", "temple_of_pandora", "underworld"],
      attacks: [
        { name: "Sword Slash", damage: 5, description: "A basic sword attack" },
        { name: "Shield Bash", damage: 3, description: "A defensive attack that can stun Kratos" }
      ]
    },
    {
      id: "undead_archer",
      name: "Undead Archer",
      description: "Skeletal archers that attack from a distance with flaming arrows.",
      health: 30,
      damage: 7,
      defense: 1,
      experience: 8,
      redOrbs: 10,
      imageUrl: "https://i.imgur.com/undeadarcher.png",
      locations: ["athens", "desert", "temple_of_pandora"],
      attacks: [
        { name: "Fire Arrow", damage: 7, description: "A ranged attack that can set Kratos on fire" },
        { name: "Dagger Strike", damage: 4, description: "A close-range attack when cornered" }
      ]
    },
    {
      id: "gorgon",
      name: "Gorgon",
      description: "Snake-haired women with the power to turn mortals to stone with their gaze.",
      health: 75,
      damage: 8,
      defense: 3,
      experience: 20,
      redOrbs: 25,
      imageUrl: "https://i.imgur.com/gorgon.png",
      locations: ["athens", "temple_of_pandora", "underworld"],
      attacks: [
        { name: "Stone Gaze", damage: 0, description: "Can temporarily petrify Kratos, making him vulnerable" },
        { name: "Tail Whip", damage: 8, description: "A powerful attack with their serpentine lower body" }
      ]
    },
    {
      id: "minotaur",
      name: "Minotaur",
      description: "Half-man, half-bull creatures with immense strength and ferocity.",
      health: 100,
      damage: 10,
      defense: 5,
      experience: 30,
      redOrbs: 35,
      imageUrl: "https://i.imgur.com/minotaur.png",
      locations: ["athens", "desert", "temple_of_pandora"],
      attacks: [
        { name: "Axe Swing", damage: 10, description: "A powerful attack with their massive axe" },
        { name: "Charge", damage: 12, description: "A rushing attack that can knock Kratos down" }
      ]
    },
    {
      id: "cyclops",
      name: "Cyclops",
      description: "Giant one-eyed monsters that wield massive clubs.",
      health: 150,
      damage: 15,
      defense: 7,
      experience: 40,
      redOrbs: 50,
      imageUrl: "https://i.imgur.com/cyclops.png",
      locations: ["athens", "temple_of_pandora"],
      attacks: [
        { name: "Club Smash", damage: 15, description: "A devastating attack that can create shockwaves" },
        { name: "Grab", damage: 10, description: "Grabs Kratos and slams him to the ground" }
      ]
    },
    {
      id: "harpy",
      name: "Harpy",
      description: "Flying creatures with the body of a bird and the head of a woman.",
      health: 40,
      damage: 6,
      defense: 2,
      experience: 15,
      redOrbs: 20,
      imageUrl: "https://i.imgur.com/harpy.png",
      locations: ["aegean_sea", "athens", "desert", "temple_of_pandora", "underworld"],
      attacks: [
        { name: "Dive Attack", damage: 6, description: "A swooping attack from above" },
        { name: "Claw Slash", damage: 5, description: "A close-range attack with sharp talons" }
      ]
    },
    {
      id: "wraith",
      name: "Wraith",
      description: "Spectral entities that phase in and out of reality, making them difficult to hit.",
      health: 60,
      damage: 9,
      defense: 4,
      experience: 25,
      redOrbs: 30,
      imageUrl: "https://i.imgur.com/wraith.png",
      locations: ["athens", "underworld"],
      attacks: [
        { name: "Soul Drain", damage: 9, description: "Drains Kratos's health and magic" },
        { name: "Spectral Slash", damage: 7, description: "An attack that can pass through blocks" }
      ]
    },
    {
      id: "satyr",
      name: "Satyr",
      description: "Agile goat-men armed with staff weapons. They are among the most skilled fighters Kratos will face.",
      health: 80,
      damage: 12,
      defense: 6,
      experience: 35,
      redOrbs: 40,
      imageUrl: "https://i.imgur.com/satyr.png",
      locations: ["temple_of_pandora"],
      attacks: [
        { name: "Staff Combo", damage: 12, description: "A rapid series of staff strikes" },
        { name: "Leaping Attack", damage: 10, description: "A jumping attack that's hard to dodge" }
      ]
    },
    {
      id: "cerberus",
      name: "Cerberus",
      description: "Three-headed hellhounds that breathe fire and guard the Underworld.",
      health: 120,
      damage: 14,
      defense: 8,
      experience: 45,
      redOrbs: 55,
      imageUrl: "https://i.imgur.com/cerberus.png",
      locations: ["underworld"],
      attacks: [
        { name: "Fire Breath", damage: 14, description: "A stream of fire that can hit multiple times" },
        { name: "Bite Attack", damage: 12, description: "A powerful bite from all three heads" }
      ]
    }
  ],
  
  // Boss enemies
  bosses: [
    {
      id: "hydra",
      name: "Hydra",
      description: "A massive sea serpent with multiple heads. The Hydra has terrorized the Aegean Sea, destroying ships and devouring sailors.",
      health: 500,
      damage: 20,
      defense: 10,
      experience: 200,
      redOrbs: 500,
      imageUrl: "https://i.imgur.com/hydra.png",
      chapter: 1,
      location: "aegean_sea",
      phases: [
        {
          name: "Phase 1",
          description: "The Hydra attacks with its smaller heads while the main head observes.",
          attacks: [
            { name: "Head Strike", damage: 20, description: "A powerful strike from one of the Hydra's heads" },
            { name: "Bite", damage: 25, description: "The Hydra attempts to devour Kratos" }
          ]
        },
        {
          name: "Phase 2",
          description: "The main Hydra head joins the battle, unleashing more devastating attacks.",
          attacks: [
            { name: "Crushing Bite", damage: 30, description: "A devastating bite from the main head" },
            { name: "Slam", damage: 35, description: "The Hydra slams its head onto the ship deck" }
          ]
        }
      ],
      weakness: "Attack the exposed throat after dodging its slam attack",
      reward: {
        experience: 200,
        redOrbs: 500,
        items: ["captains_key"]
      }
    },
    {
      id: "medusa",
      name: "Medusa, Queen of Gorgons",
      description: "The queen of the Gorgons, with the power to turn anyone who looks upon her to stone.",
      health: 300,
      damage: 15,
      defense: 8,
      experience: 150,
      redOrbs: 300,
      imageUrl: "https://i.imgur.com/medusa.png",
      chapter: 2,
      location: "athens",
      phases: [
        {
          name: "Phase 1",
          description: "Medusa attacks with her tail and attempts to petrify Kratos.",
          attacks: [
            { name: "Stone Gaze", damage: 0, description: "Attempts to turn Kratos to stone, immobilizing him" },
            { name: "Tail Whip", damage: 15, description: "A powerful attack with her serpentine lower body" }
          ]
        },
        {
          name: "Phase 2",
          description: "As Medusa weakens, she becomes more aggressive and her stone gaze becomes more powerful.",
          attacks: [
            { name: "Enhanced Stone Gaze", damage: 0, description: "A more powerful petrification attack" },
            { name: "Serpent Strike", damage: 20, description: "A rapid series of strikes with her snake hair" }
          ]
        }
      ],
      weakness: "Use the reflective shields in the arena to turn her own gaze against her",
      reward: {
        experience: 150,
        redOrbs: 300,
        items: ["medusas_gaze"]
      }
    },
    {
      id: "desert_sirens",
      name: "Desert Sirens",
      description: "Three deadly sisters who use their enchanting songs to lure travelers to their doom in the Desert of Lost Souls.",
      health: 350,
      damage: 18,
      defense: 7,
      experience: 175,
      redOrbs: 350,
      imageUrl: "https://i.imgur.com/desertsirens.png",
      chapter: 3,
      location: "desert",
      phases: [
        {
          name: "Phase 1",
          description: "The three Sirens attack in sequence, using their songs to disorient Kratos.",
          attacks: [
            { name: "Siren Song", damage: 0, description: "Temporarily stuns Kratos, making him vulnerable" },
            { name: "Sonic Scream", damage: 18, description: "A devastating scream that damages all nearby" }
          ]
        },
        {
          name: "Phase 2",
          description: "As the Sirens take damage, they become more desperate and attack simultaneously.",
          attacks: [
            { name: "Combined Song", damage: 0, description: "All three Sirens sing together for a more powerful stun" },
            { name: "Claw Assault", damage: 22, description: "The Sirens attack with their claws in rapid succession" }
          ]
        }
      ],
      weakness: "Use Zeus's Fury to attack them from a distance when they're singing",
      reward: {
        experience: 175,
        redOrbs: 350,
        items: ["titans_key"]
      }
    },
    {
      id: "pandoras_guardian",
      name: "Pandora's Guardian",
      description: "A massive bronze automaton created by Hephaestus to guard Pandora's Box. It is nearly invulnerable and relentless in its duty.",
      health: 600,
      damage: 25,
      defense: 15,
      experience: 250,
      redOrbs: 600,
      imageUrl: "https://i.imgur.com/pandorasguardian.png",
      chapter: 4,
      location: "temple_of_pandora",
      phases: [
        {
          name: "Phase 1",
          description: "The Guardian attacks with its massive hammer and fires projectiles from its body.",
          attacks: [
            { name: "Hammer Smash", damage: 25, description: "A powerful attack that creates shockwaves" },
            { name: "Fire Projectiles", damage: 15, description: "Launches multiple fireballs at Kratos" }
          ]
        },
        {
          name: "Phase 2",
          description: "As the Guardian takes damage, it enters a berserk state, attacking more frequently and with greater power.",
          attacks: [
            { name: "Berserk Hammer", damage: 35, description: "A series of rapid, powerful hammer strikes" },
            { name: "Flame Wave", damage: 30, description: "Releases a wave of fire in all directions" }
          ]
        }
      ],
      weakness: "Use the environment to expose its weak point on its back",
      reward: {
        experience: 250,
        redOrbs: 600,
        items: ["pandoras_box"]
      }
    },
    {
      id: "hades",
      name: "Hades, God of the Underworld",
      description: "The ruler of the Underworld, Hades commands the souls of the dead and wields his terrible hooks with deadly precision.",
      health: 450,
      damage: 22,
      defense: 12,
      experience: 225,
      redOrbs: 450,
      imageUrl: "https://i.imgur.com/hades.png",
      chapter: 5,
      location: "underworld",
      phases: [
        {
          name: "Phase 1",
          description: "Hades attacks with his hooks and summons souls of the dead to aid him.",
          attacks: [
            { name: "Hook Strike", damage: 22, description: "Attacks with his chained hooks" },
            { name: "Soul Summon", damage: 0, description: "Summons souls to attack Kratos" }
          ]
        },
        {
          name: "Phase 2",
          description: "Hades becomes more aggressive, using the full power of the Underworld against Kratos.",
          attacks: [
            { name: "Soul Explosion", damage: 28, description: "Releases a burst of soul energy" },
            { name: "Underworld Chains", damage: 25, description: "Binds Kratos with chains from the Underworld" }
          ]
        }
      ],
      weakness: "Use Army of Hades magic to turn his own souls against him",
      reward: {
        experience: 225,
        redOrbs: 450,
        items: ["army_of_hades"]
      }
    },
    {
      id: "ares",
      name: "Ares, God of War",
      description: "The God of War himself, Ares is responsible for tricking Kratos into killing his own family. He is immensely powerful and wields devastating weapons.",
      health: 1000,
      damage: 30,
      defense: 20,
      experience: 500,
      redOrbs: 1000,
      imageUrl: "https://i.imgur.com/ares.png",
      chapter: 6,
      location: "athens",
      phases: [
        {
          name: "Phase 1",
          description: "Ares attacks with his massive blades and fire abilities while taunting Kratos.",
          attacks: [
            { name: "Blade of Olympus", damage: 30, description: "A devastating attack with his godly blade" },
            { name: "Fire Storm", damage: 25, description: "Summons a storm of fire around him" }
          ]
        },
        {
          name: "Phase 2",
          description: "Ares transports Kratos to a mental realm where he must protect his family from shadow versions of himself.",
          attacks: [
            { name: "Shadow Kratos", damage: 20, description: "Summons shadow versions of Kratos to attack" },
            { name: "Mental Torture", damage: 15, description: "Psychologically torments Kratos, dealing damage over time" }
          ]
        },
        {
          name: "Phase 3",
          description: "Ares grows to an enormous size and uses the full extent of his godly powers.",
          attacks: [
            { name: "God's Wrath", damage: 40, description: "A massive attack that's difficult to dodge" },
            { name: "Reality Shatter", damage: 35, description: "Warps reality around Kratos, causing damage" }
          ]
        }
      ],
      weakness: "Use the Blade of the Gods to counter his attacks and deal significant damage",
      reward: {
        experience: 500,
        redOrbs: 1000,
        items: ["blade_of_gods"]
      }
    }
  ]
};