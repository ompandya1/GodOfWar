/**
 * NPC Interactions Utility for God of War Discord Bot
 * Handles NPC dialogues, interactions, and side quests
 */

// NPC types
const NPC_TYPES = {
  ALLY: 'ally',           // Friendly NPCs that help the player
  NEUTRAL: 'neutral',     // NPCs that may help or hinder depending on player choices
  MERCHANT: 'merchant',   // NPCs that sell items
  QUEST_GIVER: 'quest_giver', // NPCs that provide side quests
  ORACLE: 'oracle',       // NPCs that provide hints or story information
  SPIRIT: 'spirit',       // Ghostly NPCs with special knowledge
  PRISONER: 'prisoner'    // NPCs that can be freed for rewards
};

// NPC database with dialogues and interactions
const NPCs = [
  {
    id: 'oracle_of_athens',
    name: 'Oracle of Athens',
    type: NPC_TYPES.ORACLE,
    locations: ['Temple of the Oracle', 'Athens'],
    image: 'https://i.imgur.com/oracle.gif',
    dialogues: {
      greeting: [
        "The Fates have shown me your arrival, Ghost of Sparta.",
        "Your path is drenched in blood, but perhaps it need not end that way.",
        "I have been expecting you, warrior. The gods speak of your coming."
      ],
      quest: [
        "The gods have abandoned Athens. Find the artifact in the temple depths to restore their favor.",
        "A vision shows me a hidden chamber beneath this temple. Seek the ancient medallion there."
      ],
      hint: [
        "Look to where the light touches the statue's eyes when the sun is at its peak.",
        "The path forward is hidden behind symbols of the three Fates.",
        "Water flows not just to quench thirst, but to reveal what is hidden."
      ],
      farewell: [
        "May the Fates be kinder to you than they have been thus far.",
        "We shall meet again, when the blood of gods stains your blades once more."
      ]
    },
    interactions: {
      give_item: {
        itemId: 'oracle_pendant',
        dialogue: "Take this pendant. It once belonged to a great warrior who, like you, defied the gods."
      },
      reveal_secret: {
        locationHint: 'Temple Basement',
        dialogue: "Beneath this temple lies a chamber sealed for generations. The entrance is hidden behind the statue of Athena."
      }
    }
  },
  {
    id: 'boat_captain',
    name: 'Boat Captain',
    type: NPC_TYPES.NEUTRAL,
    locations: ['Aegean Sea', 'Harbor of Athens'],
    image: 'https://i.imgur.com/captain.gif',
    dialogues: {
      greeting: [
        "You again? The seas aren't safe with you aboard, Spartan.",
        "I should have known our paths would cross again. Fate is cruel that way.",
        "Gods save me... it's you. What misfortune brings us together this time?"
      ],
      quest: [
        "My ship won't sail without its sacred figurehead. The harpies stole it and took it to their nest on the cliffs.",
        "Pirates have captured my crew. Free them from the caves along the shore, and I'll take you wherever you need to go."
      ],
      hint: [
        "The underwater caves lead to a hidden temple. Few know of its existence.",
        "They say the Desert of Lost Souls contains an oasis that only appears at night.",
        "The statues in the city square move when no one is watching. I've seen it with my own eyes!"
      ],
      farewell: [
        "If I survive this encounter, I'll be sure to avoid any ship you set foot on.",
        "May the gods protect me from ever seeing you again, Spartan."
      ]
    },
    interactions: {
      transport: {
        destinations: ['Athens', 'Desert of Lost Souls', 'Island of Fates'],
        dialogue: "Where to this time? Just don't bring any more monsters aboard."
      }
    }
  },
  {
    id: 'gravedigger',
    name: 'Mysterious Gravedigger',
    type: NPC_TYPES.ORACLE,
    locations: ['Athens Outskirts', 'Path to the Desert'],
    image: 'https://i.imgur.com/gravedigger.gif',
    dialogues: {
      greeting: [
        "Digging graves is like telling the future, Spartan. I'm always preparing for what comes next.",
        "Ah, the Ghost of Sparta walks among the living once more. How... interesting.",
        "Another day, another grave. Will this one be yours? Not today, it seems."
      ],
      quest: [
        "The dead are restless. Find the three sacred urns and return them to their rightful graves.",
        "A warrior's remains lie scattered across the battlefield. Collect his armor and weapons for a proper burial."
      ],
      hint: [
        "Death is not always the end, Kratos. Sometimes it's merely a doorway.",
        "The path you seek lies through the Temple of Zeus, but beware - the god himself watches over it.",
        "Your blades can cut more than flesh. Look for the shimmering threads of fate."
      ],
      farewell: [
        "We will meet again, Spartan. Perhaps next time I'll be digging your grave... or perhaps not.",
        "The Fates have plans for you yet. Go, fulfill your destiny."
      ]
    },
    interactions: {
      reveal_prophecy: {
        prophecy: "You seek to change your fate, but remember: the harder you struggle against the threads of destiny, the tighter they bind.",
        dialogue: "I see your future, Ghost of Sparta. Would you hear it? Not all knowledge brings comfort."
      }
    }
  },
  {
    id: 'blacksmith',
    name: 'Hephaestus, Apprentice',
    type: NPC_TYPES.MERCHANT,
    locations: ['Athens Marketplace', 'Forge of Hephaestus'],
    image: 'https://i.imgur.com/blacksmith.gif',
    dialogues: {
      greeting: [
        "A warrior! And by the look of those blades, one who appreciates fine craftsmanship.",
        "Those weapons you carry... they bear my master's mark. What brings you to my forge?",
        "Ah, a customer with the stench of battle still fresh. What can I forge for you today?"
      ],
      shop: [
        "I have weapons that can cut through armor like parchment. For the right price, of course.",
        "Need your blades enhanced? I learned from Hephaestus himself. My work is second only to his."
      ],
      hint: [
        "The metal from the heart of the volcano makes the strongest weapons. Few dare to gather it.",
        "There's a technique to defeating the bronze colossus. Aim for the glowing crystals on its joints.",
        "The ancient armor you seek was broken into three pieces. One lies beneath the city fountain."
      ],
      farewell: [
        "Return when your weapons need sharpening. Or when you have more red orbs to spend.",
        "May your blades stay sharp and your enemies numerous, warrior."
      ]
    },
    interactions: {
      shop: {
        items: [
          { id: 'blade_upgrade', name: 'Blade Enhancement', cost: 1000, description: 'Increases damage of your Blades of Chaos' },
          { id: 'armor_of_ares', name: 'Armor of Ares', cost: 3000, description: 'Reduces damage taken by 15%' },
          { id: 'gauntlets_of_zeus', name: 'Gauntlets of Zeus', cost: 5000, description: 'Increases magic damage by 25%' }
        ],
        dialogue: "Take a look at my wares. Finest weapons and armor this side of Olympus."
      },
      upgrade_weapon: {
        requirements: { redOrbs: 1500, itemId: 'rare_metal' },
        result: { weaponDamage: '+20%' },
        dialogue: "With this rare metal and enough red orbs, I can make your blades even deadlier."
      }
    }
  },
  {
    id: 'athena',
    name: 'Athena',
    type: NPC_TYPES.ALLY,
    locations: ['Temple of Athena', 'Athens', 'Mount Olympus'],
    image: 'https://i.imgur.com/athena.gif',
    dialogues: {
      greeting: [
        "Kratos, my champion. Athens needs your strength once more.",
        "The Ghost of Sparta arrives. The other gods may fear you, but I see your potential.",
        "You have come far, Kratos, but your journey is far from over."
      ],
      quest: [
        "Ares must be stopped. Find the Pandora's Box - it contains the power to kill a god.",
        "The Sisters of Fate hold the key to changing your destiny. Seek them out."
      ],
      hint: [
        "Your nightmares will never cease until you confront what you have done.",
        "The power you seek lies within the Temple of Pandora, guarded by deadly traps and monsters.",
        "Not all who appear as enemies are truly against you. Look beyond appearances."
      ],
      farewell: [
        "Go with the wisdom of Athena, Ghost of Sparta.",
        "Remember your purpose, Kratos. Vengeance may drive you, but it will not sustain you."
      ]
    },
    interactions: {
      grant_power: {
        power: 'athenas_wisdom',
        effect: 'Temporarily slows time during combat',
        dialogue: "I grant you a portion of my power. Use it wisely in your battles to come."
      }
    }
  }
];

/**
 * Get an NPC by ID
 * @param {String} npcId - ID of the NPC
 * @returns {Object|null} NPC object or null if not found
 */
function getNPC(npcId) {
  return NPCs.find(npc => npc.id === npcId) || null;
}

/**
 * Get NPCs available at a specific location
 * @param {String} location - Location name
 * @returns {Array} Array of NPCs at the location
 */
function getNPCsByLocation(location) {
  return NPCs.filter(npc => npc.locations.includes(location));
}

/**
 * Get a random dialogue for an NPC based on dialogue type
 * @param {String} npcId - ID of the NPC
 * @param {String} dialogueType - Type of dialogue (greeting, quest, hint, farewell)
 * @returns {String|null} Random dialogue or null if not found
 */
function getRandomDialogue(npcId, dialogueType) {
  const npc = getNPC(npcId);
  if (!npc || !npc.dialogues[dialogueType] || npc.dialogues[dialogueType].length === 0) {
    return null;
  }
  
  const dialogues = npc.dialogues[dialogueType];
  return dialogues[Math.floor(Math.random() * dialogues.length)];
}

/**
 * Process an NPC interaction
 * @param {String} npcId - ID of the NPC
 * @param {String} interactionType - Type of interaction
 * @param {Object} userData - User data
 * @returns {Object} Result of the interaction
 */
function processInteraction(npcId, interactionType, userData) {
  const npc = getNPC(npcId);
  if (!npc || !npc.interactions[interactionType]) {
    return { 
      success: false, 
      message: 'Interaction not available.' 
    };
  }
  
  const interaction = npc.interactions[interactionType];
  
  // Process different interaction types
  switch (interactionType) {
    case 'give_item':
      // Add item to user's inventory
      const existingItem = userData.inventory.find(item => item.itemId === interaction.itemId);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        userData.inventory.push({
          itemId: interaction.itemId,
          quantity: 1
        });
      }
      
      return {
        success: true,
        message: interaction.dialogue,
        item: interaction.itemId
      };
      
    case 'reveal_secret':
      return {
        success: true,
        message: interaction.dialogue,
        locationHint: interaction.locationHint
      };
      
    case 'transport':
      return {
        success: true,
        message: interaction.dialogue,
        destinations: interaction.destinations
      };
      
    case 'reveal_prophecy':
      return {
        success: true,
        message: interaction.dialogue,
        prophecy: interaction.prophecy
      };
      
    case 'shop':
      return {
        success: true,
        message: interaction.dialogue,
        items: interaction.items
      };
      
    case 'upgrade_weapon':
      // Check if user has requirements
      if (userData.redOrbs < interaction.requirements.redOrbs) {
        return {
          success: false,
          message: "You don't have enough red orbs for this upgrade."
        };
      }
      
      const requiredItem = userData.inventory.find(item => item.itemId === interaction.requirements.itemId);
      if (!requiredItem || requiredItem.quantity < 1) {
        return {
          success: false,
          message: `You need ${interaction.requirements.itemId} for this upgrade.`
        };
      }
      
      // Process upgrade
      userData.redOrbs -= interaction.requirements.redOrbs;
      requiredItem.quantity -= 1;
      if (requiredItem.quantity <= 0) {
        userData.inventory = userData.inventory.filter(item => item.itemId !== interaction.requirements.itemId);
      }
      
      // Apply weapon upgrade (this would need to be implemented in the combat system)
      
      return {
        success: true,
        message: interaction.dialogue,
        upgrade: interaction.result
      };
      
    case 'grant_power':
      // Add power to user's skills
      if (!userData.skills.includes(interaction.power)) {
        userData.skills.push(interaction.power);
      }
      
      return {
        success: true,
        message: interaction.dialogue,
        power: interaction.power,
        effect: interaction.effect
      };
      
    default:
      return {
        success: false,
        message: 'Unknown interaction type.'
      };
  }
}

/**
 * Create an embed for NPC dialogue
 * @param {Object} npc - NPC object
 * @param {String} dialogueType - Type of dialogue
 * @param {Object} userData - User data for contextual dialogues
 * @returns {Object} Embed object for Discord message
 */
function createNPCDialogueEmbed(npc, dialogueType, userData = null) {
  const dialogue = getRandomDialogue(npc.id, dialogueType);
  
  return {
    title: `${npc.name}`,
    description: dialogue || "...",
    color: 0x3498DB, // Blue color for NPC dialogues
    thumbnail: { url: npc.image },
    footer: { text: `${npc.type.charAt(0).toUpperCase() + npc.type.slice(1)}` }
  };
}

/**
 * Create interaction buttons for an NPC
 * @param {Object} npc - NPC object
 * @returns {Array} Array of button objects for Discord interaction
 */
function createNPCInteractionButtons(npc) {
  const buttons = [];
  
  // Add buttons based on NPC type and available interactions
  if (npc.type === NPC_TYPES.MERCHANT && npc.interactions.shop) {
    buttons.push({
      customId: `npc_shop_${npc.id}`,
      label: 'Shop',
      style: 'PRIMARY'
    });
  }
  
  if (npc.dialogues.quest) {
    buttons.push({
      customId: `npc_quest_${npc.id}`,
      label: 'Ask About Quest',
      style: 'SECONDARY'
    });
  }
  
  if (npc.dialogues.hint) {
    buttons.push({
      customId: `npc_hint_${npc.id}`,
      label: 'Ask for Hint',
      style: 'SECONDARY'
    });
  }
  
  // Add specific interaction buttons
  if (npc.interactions.upgrade_weapon) {
    buttons.push({
      customId: `npc_upgrade_${npc.id}`,
      label: 'Upgrade Weapon',
      style: 'SUCCESS'
    });
  }
  
  if (npc.interactions.transport) {
    buttons.push({
      customId: `npc_transport_${npc.id}`,
      label: 'Request Transport',
      style: 'PRIMARY'
    });
  }
  
  // Always add farewell button
  buttons.push({
    customId: `npc_farewell_${npc.id}`,
    label: 'Leave',
    style: 'DANGER'
  });
  
  return buttons;
}

module.exports = {
  NPC_TYPES,
  NPCs,
  getNPC,
  getNPCsByLocation,
  getRandomDialogue,
  processInteraction,
  createNPCDialogueEmbed,
  createNPCInteractionButtons
};