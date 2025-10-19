// God of War 1 Story Chapters Data
// This file contains the story progression, locations, enemies, and events for the game

module.exports = [
  {
    chapterId: 1,
    title: "The Aegean Sea",
    description: "After 10 years of suffering, endless nightmares plague the God of War. The only way to overcome is to journey into the desert of lost souls. But first, Kratos must defeat the Hydra terrorizing the Aegean Sea.",
    locations: [
      {
        name: "Hydra Ship",
        description: "A massive ship under attack by the fearsome Hydra. Sailors scream as the beast tears through the vessel.",
        enemies: ["Undead Legionnaire", "Hydra Minion"],
        items: ["Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/hydraship.png"
      },
      {
        name: "Ship Deck",
        description: "The main deck of the ship, where the Hydra's heads emerge from the stormy waters.",
        enemies: ["Undead Archer", "Hydra Minion"],
        items: ["Red Orb Chest"],
        imageUrl: "https://i.imgur.com/shipdeck.png"
      },
      {
        name: "Captain's Quarters",
        description: "The ornate quarters of the ship's captain, now in disarray from the Hydra's attack.",
        enemies: ["Undead Captain"],
        items: ["Captain's Key", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/captainquarters.png"
      },
      {
        name: "Hydra Battle",
        description: "The final confrontation with the mighty Hydra. Its three heads loom menacingly over the destroyed ships.",
        enemies: ["Hydra"],
        items: ["Poseidon's Rage", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/hydrabattle.png"
      }
    ],
    bosses: [
      {
        name: "Hydra",
        health: 500,
        attacks: ["Bite", "Slam", "Acid Spit"],
        weakness: "Middle Head",
        imageUrl: "https://i.imgur.com/hydra.png",
        adultContent: false
      }
    ],
    storyEvents: [
      {
        eventId: "1-0",
        title: "The Nightmare Begins",
        description: "Kratos stands at the bow of a ship in the midst of a storm. 'The gods of Olympus have abandoned me. Now there is no hope.' He steps off the cliff of the highest mountain in Greece. As he falls, his life flashes before his eyes...",
        choices: [
          {
            choiceId: "1-0-1",
            text: "Continue",
            consequence: "Continue to the Hydra Ship"
          }
        ],
        imageUrl: "https://i.imgur.com/nightmare.png",
        adultContent: false
      },
      {
        eventId: "1-3",
        title: "Defeat of the Hydra",
        description: "With a final brutal attack, Kratos impales the Hydra's main head on the broken mast of the ship. As the beast dies, Athena's messenger appears: 'Athena offers you a chance for redemption. Kill Ares, and the nightmares will end.'",
        choices: [
          {
            choiceId: "1-3-1",
            text: "Accept Athena's Offer",
            consequence: "Continue to Athens"
          },
          {
            choiceId: "1-3-2",
            text: "Demand More Information",
            consequence: "Learn more about Ares' attack on Athens"
          }
        ],
        imageUrl: "https://i.imgur.com/hydradeath.png",
        adultContent: true
      }
    ],
    requiredLevel: 1,
    unlockRequirements: {
      previousChapter: null,
      specialItems: []
    }
  },
  {
    chapterId: 2,
    title: "The Temple of the Oracle",
    description: "Kratos must reach the Oracle of Athens to learn how to defeat Ares. But first, he must navigate the dangerous Temple and face the terrors within.",
    locations: [
      {
        name: "Temple Entrance",
        description: "The massive entrance to the Temple of the Oracle, guarded by Ares' minions.",
        enemies: ["Undead Legionnaire", "Minotaur"],
        items: ["Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/templeentrance.png"
      },
      {
        name: "Temple Courtyard",
        description: "A large open courtyard within the temple, featuring a massive statue of Athena.",
        enemies: ["Gorgon", "Undead Archer"],
        items: ["Red Orb Chest", "Gorgon Eye"],
        imageUrl: "https://i.imgur.com/templecourtyard.png"
      },
      {
        name: "Puzzle Chamber",
        description: "A chamber filled with deadly traps and puzzles that must be solved to proceed.",
        enemies: ["Wraith"],
        items: ["Oracle's Key", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/puzzlechamber.png"
      },
      {
        name: "Oracle's Sanctuary",
        description: "The inner sanctuary where the Oracle resides, now under attack by Ares' forces.",
        enemies: ["Medusa"],
        items: ["Medusa's Gaze", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/oraclesanctuary.png"
      }
    ],
    bosses: [
      {
        name: "Medusa",
        health: 300,
        attacks: ["Stone Gaze", "Tail Whip", "Claw Slash"],
        weakness: "Eyes",
        imageUrl: "https://i.imgur.com/medusa.png",
        adultContent: false
      }
    ],
    storyEvents: [
      {
        eventId: "2-0",
        title: "Arrival at Athens",
        description: "Kratos arrives at Athens to find the city under siege by Ares. The city burns as the massive god of war tears through its defenses. A soldier approaches: 'You must help us! The Oracle is the only one who knows how to stop Ares!'",
        choices: [
          {
            choiceId: "2-0-1",
            text: "Head to the Temple",
            consequence: "Proceed to the Temple Entrance"
          },
          {
            choiceId: "2-0-2",
            text: "Demand Information",
            consequence: "Learn more about the Oracle"
          }
        ],
        imageUrl: "https://i.imgur.com/athens.png",
        adultContent: false
      },
      {
        eventId: "2-3",
        title: "The Oracle's Vision",
        description: "The Oracle reveals to Kratos: 'To kill a god, you need the power of Pandora's Box. It lies hidden in the Desert of Lost Souls, atop the Temple of Pandora strapped to the back of the Titan Cronos.'",
        choices: [
          {
            choiceId: "2-3-1",
            text: "Accept the Quest",
            consequence: "Journey to the Desert of Lost Souls"
          },
          {
            choiceId: "2-3-2",
            text: "Ask About Cronos",
            consequence: "Learn more about the Titan's curse"
          }
        ],
        imageUrl: "https://i.imgur.com/oracle.png",
        adultContent: false
      }
    ],
    requiredLevel: 2,
    unlockRequirements: {
      previousChapter: 1,
      specialItems: []
    }
  },
  {
    chapterId: 3,
    title: "The Desert of Lost Souls",
    description: "Kratos must traverse the deadly Desert of Lost Souls to reach the Temple of Pandora, carried on the back of the Titan Cronos.",
    locations: [
      {
        name: "Desert Entrance",
        description: "The scorching entrance to the Desert of Lost Souls, where the sands shift and change constantly.",
        enemies: ["Desert Wraith", "Cyclops"],
        items: ["Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/desertentrance.png"
      },
      {
        name: "Siren's Lair",
        description: "A dangerous area where deadly Sirens lure travelers to their doom with enchanting songs.",
        enemies: ["Siren", "Desert Wraith"],
        items: ["Red Orb Chest", "Siren's Song"],
        imageUrl: "https://i.imgur.com/sirenslair.png"
      },
      {
        name: "Cronos' Hand",
        description: "The massive hand of the Titan Cronos, which Kratos must climb to reach the temple on his back.",
        enemies: ["Undead Legionnaire", "Harpy"],
        items: ["Titan's Key", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/cronoshand.png"
      },
      {
        name: "Temple of Pandora Entrance",
        description: "The entrance to the Temple of Pandora, built on the back of Cronos.",
        enemies: ["Temple Guardian"],
        items: ["Zeus's Fury", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/pandoraentrance.png"
      }
    ],
    bosses: [
      {
        name: "Desert Cyclops",
        health: 400,
        attacks: ["Boulder Throw", "Ground Slam", "Eye Beam"],
        weakness: "Eye",
        imageUrl: "https://i.imgur.com/cyclops.png",
        adultContent: false
      }
    ],
    storyEvents: [
      {
        eventId: "3-0",
        title: "The Titan's Curse",
        description: "Kratos arrives at the Desert of Lost Souls and sees the massive form of Cronos in the distance, forever doomed to wander the desert with the Temple of Pandora chained to his back.",
        choices: [
          {
            choiceId: "3-0-1",
            text: "Enter the Desert",
            consequence: "Proceed into the Desert of Lost Souls"
          },
          {
            choiceId: "3-0-2",
            text: "Observe Cronos",
            consequence: "Study the Titan's movements"
          }
        ],
        imageUrl: "https://i.imgur.com/cronos.png",
        adultContent: false
      },
      {
        eventId: "3-3",
        title: "Reaching the Temple",
        description: "After a perilous climb up the body of Cronos, Kratos finally reaches the Temple of Pandora. The entrance is guarded by ancient mechanisms and deadly traps.",
        choices: [
          {
            choiceId: "3-3-1",
            text: "Enter the Temple",
            consequence: "Proceed into the Temple of Pandora"
          },
          {
            choiceId: "3-3-2",
            text: "Search for Another Entrance",
            consequence: "Look for an alternative way in"
          }
        ],
        imageUrl: "https://i.imgur.com/pandoratemple.png",
        adultContent: false
      }
    ],
    requiredLevel: 3,
    unlockRequirements: {
      previousChapter: 2,
      specialItems: []
    }
  },
  {
    chapterId: 4,
    title: "The Temple of Pandora",
    description: "Kratos must navigate the deadly Temple of Pandora, solving its ancient puzzles and overcoming its guardians to reach Pandora's Box.",
    locations: [
      {
        name: "Entrance Hall",
        description: "The massive entrance hall of the Temple of Pandora, filled with ancient mechanisms and traps.",
        enemies: ["Undead Legionnaire", "Satyr"],
        items: ["Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/entrancehall.png"
      },
      {
        name: "The Rings of Pandora",
        description: "A complex series of rotating rings that must be aligned to proceed deeper into the temple.",
        enemies: ["Satyr", "Wraith"],
        items: ["Red Orb Chest", "Ring Key"],
        imageUrl: "https://i.imgur.com/ringsofpandora.png"
      },
      {
        name: "Architect's Tomb",
        description: "The final resting place of the temple's architect, containing clues to bypass the temple's deadliest traps.",
        enemies: ["Undead Archer", "Minotaur"],
        items: ["Architect's Seal", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/architecttomb.png"
      },
      {
        name: "Pandora's Box Chamber",
        description: "The central chamber housing Pandora's Box, guarded by the temple's final protector.",
        enemies: ["Guardian of the Box"],
        items: ["Pandora's Box", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/pandorachamber.png"
      }
    ],
    bosses: [
      {
        name: "Guardian of the Box",
        health: 600,
        attacks: ["Blade Spin", "Fire Breath", "Ground Rupture"],
        weakness: "Chest Crystal",
        imageUrl: "https://i.imgur.com/guardian.png",
        adultContent: false
      }
    ],
    storyEvents: [
      {
        eventId: "4-0",
        title: "The Temple's Challenge",
        description: "As Kratos enters the Temple of Pandora, a disembodied voice speaks: 'Only the worthy may claim Pandora's Box. To prove your worth, you must overcome the challenges of the temple.'",
        choices: [
          {
            choiceId: "4-0-1",
            text: "Accept the Challenge",
            consequence: "Proceed into the Temple's trials"
          },
          {
            choiceId: "4-0-2",
            text: "Demand the Box",
            consequence: "Attempt to force your way through"
          }
        ],
        imageUrl: "https://i.imgur.com/templechallenge.png",
        adultContent: false
      },
      {
        eventId: "4-3",
        title: "Claiming Pandora's Box",
        description: "After defeating the Guardian, Kratos approaches Pandora's Box. As he touches it, he grows to enormous size, matching the gods themselves. But his triumph is short-lived as Ares, sensing the threat, hurls a massive pillar from Athens, impaling Kratos and sending him to the Underworld.",
        choices: [
          {
            choiceId: "4-3-1",
            text: "Fight Death",
            consequence: "Struggle against the pull of the Underworld"
          },
          {
            choiceId: "4-3-2",
            text: "Accept Fate",
            consequence: "Descend into the Underworld"
          }
        ],
        imageUrl: "https://i.imgur.com/pandorasbox.png",
        adultContent: true
      }
    ],
    requiredLevel: 4,
    unlockRequirements: {
      previousChapter: 3,
      specialItems: []
    }
  },
  {
    chapterId: 5,
    title: "The Underworld",
    description: "Killed by Ares, Kratos finds himself in the Underworld. He must escape and return to Athens to confront the God of War.",
    locations: [
      {
        name: "River Styx",
        description: "The entrance to the Underworld, where the River Styx flows with the souls of the dead.",
        enemies: ["Lost Soul", "Centaur"],
        items: ["Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/riverstyx.png"
      },
      {
        name: "Fields of Punishment",
        description: "A hellish landscape where the wicked are eternally tormented for their sins.",
        enemies: ["Wraith", "Hades Minotaur"],
        items: ["Red Orb Chest", "Soul of Hades"],
        imageUrl: "https://i.imgur.com/punishment.png"
      },
      {
        name: "Charon's Ferry",
        description: "The ferry that carries souls across the River Styx, piloted by the ferryman Charon.",
        enemies: ["Charon"],
        items: ["Charon's Hook", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/charonsferry.png"
      },
      {
        name: "Cliffs of Madness",
        description: "The treacherous cliffs that lead out of the Underworld and back to the world of the living.",
        enemies: ["Harpy", "Undead Legionnaire"],
        items: ["Army of Hades", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/cliffsmadness.png"
      }
    ],
    bosses: [
      {
        name: "Charon",
        health: 500,
        attacks: ["Soul Drain", "Hook Swing", "Underworld Fire"],
        weakness: "Back",
        imageUrl: "https://i.imgur.com/charon.png",
        adultContent: false
      }
    ],
    storyEvents: [
      {
        eventId: "5-0",
        title: "Death's Embrace",
        description: "Kratos finds himself on the banks of the River Styx, surrounded by the wailing souls of the dead. A voice calls out: 'Your time has not yet come, Ghost of Sparta. The Fates have other plans for you.'",
        choices: [
          {
            choiceId: "5-0-1",
            text: "Follow the Voice",
            consequence: "Seek the source of the mysterious voice"
          },
          {
            choiceId: "5-0-2",
            text: "Find Your Own Way",
            consequence: "Search for an escape from the Underworld"
          }
        ],
        imageUrl: "https://i.imgur.com/deathembrace.png",
        adultContent: false
      },
      {
        eventId: "5-3",
        title: "Escape from the Underworld",
        description: "After a grueling climb up the Cliffs of Madness, Kratos emerges from the Underworld back into Athens. The city lies in ruins, and Ares continues his rampage, now possessing Pandora's Box.",
        choices: [
          {
            choiceId: "5-3-1",
            text: "Confront Ares",
            consequence: "Challenge the God of War"
          },
          {
            choiceId: "5-3-2",
            text: "Seek Athena's Aid",
            consequence: "Look for help from the Goddess of Wisdom"
          }
        ],
        imageUrl: "https://i.imgur.com/escape.png",
        adultContent: false
      }
    ],
    requiredLevel: 5,
    unlockRequirements: {
      previousChapter: 4,
      specialItems: []
    }
  },
  {
    chapterId: 6,
    title: "The Final Battle",
    description: "Kratos returns to Athens to confront Ares in a final battle that will determine the fate of the city and his own redemption.",
    locations: [
      {
        name: "Ruins of Athens",
        description: "The devastated city of Athens, now a battleground between the forces of Olympus and Ares.",
        enemies: ["Ares Warrior", "Fire Cyclops"],
        items: ["Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/athensruins.png"
      },
      {
        name: "Temple of the Gods",
        description: "A sacred temple where Kratos receives the Blade of the Gods, the only weapon that can harm Ares.",
        enemies: ["Temple Guardian", "Ares Warrior"],
        items: ["Blade of the Gods", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/templegods.png"
      },
      {
        name: "Battlefield of the Gods",
        description: "The massive arena where Kratos and Ares will have their final confrontation.",
        enemies: ["Ares Minion"],
        items: ["Final Health Chest", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/battlefield.png"
      },
      {
        name: "Kratos' Mind",
        description: "A nightmarish realm within Kratos' mind where Ares forces him to relive his darkest moment - the murder of his family.",
        enemies: ["Shadow Kratos", "Nightmare"],
        items: ["Memory Fragment", "Red Orb Chest"],
        imageUrl: "https://i.imgur.com/kratosmind.png"
      }
    ],
    bosses: [
      {
        name: "Ares, God of War",
        health: 1000,
        attacks: ["Blade Storm", "Fire Pillar", "Mind Trap", "Giant Form"],
        weakness: "None",
        imageUrl: "https://i.imgur.com/ares.png",
        adultContent: true
      }
    ],
    storyEvents: [
      {
        eventId: "6-0",
        title: "The Blade of the Gods",
        description: "Athena appears before Kratos: 'To defeat a god, you need a god's weapon. Take this, the Blade of the Gods, forged by the Olympians themselves.'",
        choices: [
          {
            choiceId: "6-0-1",
            text: "Accept the Blade",
            consequence: "Take the divine weapon"
          },
          {
            choiceId: "6-0-2",
            text: "Question Athena",
            consequence: "Ask why the gods help now"
          }
        ],
        imageUrl: "https://i.imgur.com/bladegods.png",
        adultContent: false
      },
      {
        eventId: "6-3",
        title: "The Final Confrontation",
        description: "Kratos stands before Ares, the God of War who manipulated him into killing his own family. 'I was trying to make you a great warrior,' Ares taunts. Kratos replies: 'You succeeded.' The final battle begins.",
        choices: [
          {
            choiceId: "6-3-1",
            text: "Fight with Rage",
            consequence: "Channel your hatred into your attacks"
          },
          {
            choiceId: "6-3-2",
            text: "Fight with Focus",
            consequence: "Maintain discipline and look for weaknesses"
          }
        ],
        imageUrl: "https://i.imgur.com/finalconfrontation.png",
        adultContent: true
      },
      {
        eventId: "6-4",
        title: "The Ghost of Sparta",
        description: "With Ares defeated, Kratos stands victorious but still haunted by his nightmares. Athena appears: 'Your sins are forgiven, but the gods cannot forget what you have done.' Kratos realizes the truth - he will never be free of his past.",
        choices: [
          {
            choiceId: "6-4-1",
            text: "Accept Your Fate",
            consequence: "Become the new God of War"
          },
          {
            choiceId: "6-4-2",
            text: "Reject the Gods",
            consequence: "Attempt to end your suffering"
          }
        ],
        imageUrl: "https://i.imgur.com/ghostsparta.png",
        adultContent: true
      }
    ],
    requiredLevel: 6,
    unlockRequirements: {
      previousChapter: 5,
      specialItems: ["Blade of the Gods"]
    }
  }
];