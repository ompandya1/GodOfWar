/**
 * UI Elements Utility for God of War Discord Bot
 * Provides themed UI components and styling for embeds and messages
 */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

// Color palette based on God of War
const COLORS = {
  PRIMARY: '#C0392B',     // Kratos red
  SECONDARY: '#922B21',   // Darker red
  TERTIARY: '#641E16',    // Very dark red
  ACCENT: '#F1C40F',      // Gold for highlights
  NEUTRAL: '#34495E',     // Slate blue for neutral elements
  SUCCESS: '#27AE60',     // Green for success
  DANGER: '#E74C3C',      // Bright red for danger/alerts
  INFO: '#3498DB',        // Blue for information
  WARNING: '#F39C12',     // Orange for warnings
  BACKGROUND: '#1E272E'   // Dark background
};

// UI themes
const THEMES = {
  DEFAULT: 'default',
  OLYMPUS: 'olympus',
  UNDERWORLD: 'underworld',
  ATHENS: 'athens',
  PANDORA: 'pandora'
};

// ASCII art for text banners
const BANNERS = {
  TITLE: `
  ▄████  ▒█████  ▓█████▄     ▒█████    █████▒   █     ▄▄▄       ██▀███  
 ██▒ ▀█▒▒██▒  ██▒▒██▀ ██▌   ▒██▒  ██▒▓██   ▒ ▓██░   ▒████▄    ▓██ ▒ ██▒
▒██░▄▄▄░▒██░  ██▒░██   █▌   ▒██░  ██▒▒████ ░ ▒██░   ▒██  ▀█▄  ▓██ ░▄█ ▒
░▓█  ██▓▒██   ██░░▓█▄   ▌   ▒██   ██░░▓█▒  ░ ▒██░   ░██▄▄▄▄██ ▒██▀▀█▄  
░▒▓███▀▒░ ████▓▒░░▒████▓    ░ ████▓▒░░▒█░    ░██████▒▓█   ▓██▒░██▓ ▒██▒
 ░▒   ▒ ░ ▒░▒░▒░  ▒▒▓  ▒    ░ ▒░▒░▒░  ▒ ░    ░ ▒░▓  ░▒▒   ▓▒█░░ ▒▓ ░▒▓░
  ░   ░   ░ ▒ ▒░  ░ ▒  ▒      ░ ▒ ▒░  ░      ░ ░ ▒  ░ ▒   ▒▒ ░  ░▒ ░ ▒░
░ ░   ░ ░ ░ ░ ▒   ░ ░  ░    ░ ░ ░ ▒   ░ ░      ░ ░    ░   ▒     ░░   ░ 
      ░     ░ ░     ░          ░ ░              ░  ░     ░  ░   ░     
                  ░                                                    
  `,
  COMBAT: `
  ▄████▄   ▒█████   ███▄ ▄███▓ ▄▄▄▄    ▄▄▄     ▄▄▄█████▓
 ▒██▀ ▀█  ▒██▒  ██▒▓██▒▀█▀ ██▒▓█████▄ ▒████▄   ▓  ██▒ ▓▒
 ▒▓█    ▄ ▒██░  ██▒▓██    ▓██░▒██▒ ▄██▒██  ▀█▄ ▒ ▓██░ ▒░
 ▒▓▓▄ ▄██▒▒██   ██░▒██    ▒██ ▒██░█▀  ░██▄▄▄▄██░ ▓██▓ ░ 
 ▒ ▓███▀ ░░ ████▓▒░▒██▒   ░██▒░▓█  ▀█▓ ▓█   ▓██▒ ▒██▒ ░ 
 ░ ░▒ ▒  ░░ ▒░▒░▒░ ░ ▒░   ░  ░░▒▓███▀▒ ▒▒   ▓▒█░ ▒ ░░   
   ░  ▒     ░ ▒ ▒░ ░  ░      ░▒░▒   ░   ▒   ▒▒ ░   ░    
 ░        ░ ░ ░ ▒  ░      ░    ░    ░   ░   ▒    ░      
 ░ ░          ░ ░         ░    ░            ░  ░        
 ░                                  ░                    
  `,
  DEATH: `
  ▓██   ██▓ ▒█████   █    ██    ▓█████▄  ██▓▓█████ ▓█████▄ 
   ▒██  ██▒▒██▒  ██▒ ██  ▓██▒   ▒██▀ ██▌▓██▒▓█   ▀ ▒██▀ ██▌
    ▒██ ██░▒██░  ██▒▓██  ▒██░   ░██   █▌▒██▒▒███   ░██   █▌
    ░ ▐██▓░▒██   ██░▓▓█  ░██░   ░▓█▄   ▌░██░▒▓█  ▄ ░▓█▄   ▌
    ░ ██▒▓░░ ████▓▒░▒▒█████▓    ░▒████▓ ░██░░▒████▒░▒████▓ 
     ██▒▒▒ ░ ▒░▒░▒░ ░▒▓▒ ▒ ▒     ▒▒▓  ▒ ░▓  ░░ ▒░ ░ ▒▒▓  ▒ 
   ▓██ ░▒░   ░ ▒ ▒░ ░░▒░ ░ ░     ░ ▒  ▒  ▒ ░ ░ ░  ░ ░ ▒  ▒ 
   ▒ ▒ ░░  ░ ░ ░ ▒   ░░░ ░ ░     ░ ░  ░  ▒ ░   ░    ░ ░  ░ 
   ░ ░         ░ ░     ░           ░     ░     ░  ░   ░    
   ░ ░                           ░                  ░      
  `
};

// Decorative elements
const DECORATIONS = {
  DIVIDER: '⚔️ ═════════════════════════════ ⚔️',
  BULLET: '🔴',
  HEALTH_FULL: '🟥',
  HEALTH_EMPTY: '⬜',
  MAGIC_FULL: '🟦',
  MAGIC_EMPTY: '⬜',
  RAGE_FULL: '🟨',
  RAGE_EMPTY: '⬜',
  CHECKMARK: '✓',
  CROSS: '✗',
  SKULL: '☠️',
  SWORD: '⚔️',
  SHIELD: '🛡️',
  MAGIC: '✨',
  CHEST: '📦',
  KEY: '🔑',
  COIN: '🔴', // Red orb
  SCROLL: '📜',
  POTION: '🧪'
};

/**
 * Create a themed embed with God of War styling
 * @param {Object} options - Embed options
 * @param {String} options.title - Embed title
 * @param {String} options.description - Embed description
 * @param {String} options.theme - UI theme to use
 * @param {String} options.imageUrl - URL for embed image
 * @param {String} options.thumbnailUrl - URL for embed thumbnail
 * @param {Array} options.fields - Fields to add to embed
 * @param {Object} options.footer - Footer text and icon
 * @returns {EmbedBuilder} Themed embed
 */
function createThemedEmbed(options) {
  const {
    title,
    description,
    theme = THEMES.DEFAULT,
    imageUrl,
    thumbnailUrl,
    fields = [],
    footer
  } = options;
  
  // Select color based on theme
  let color;
  switch (theme) {
    case THEMES.OLYMPUS:
      color = COLORS.ACCENT;
      break;
    case THEMES.UNDERWORLD:
      color = COLORS.TERTIARY;
      break;
    case THEMES.ATHENS:
      color = COLORS.INFO;
      break;
    case THEMES.PANDORA:
      color = COLORS.WARNING;
      break;
    default:
      color = COLORS.PRIMARY;
  }
  
  // Create embed with themed styling
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(title ? `${title}` : '')
    .setDescription(description ? description : '');
    
  // Add image if provided
  if (imageUrl) {
    embed.setImage(imageUrl);
  }
  
  // Add thumbnail if provided
  if (thumbnailUrl) {
    embed.setThumbnail(thumbnailUrl);
  }
  
  // Add fields if provided
  if (fields && fields.length > 0) {
    fields.forEach(field => {
      embed.addFields({ 
        name: field.name, 
        value: field.value, 
        inline: field.inline || false 
      });
    });
  }
  
  // Add footer if provided
  if (footer) {
    embed.setFooter({ 
      text: footer.text || 'God of War', 
      iconURL: footer.iconURL || 'https://i.imgur.com/omega.png' 
    });
  }
  
  // Add timestamp
  embed.setTimestamp();
  
  return embed;
}

/**
 * Create a health bar visualization
 * @param {Number} current - Current health value
 * @param {Number} max - Maximum health value
 * @param {Number} segments - Number of segments in the bar
 * @param {String} fullChar - Character for filled segments
 * @param {String} emptyChar - Character for empty segments
 * @returns {String} Visual health bar
 */
function createProgressBar(current, max, segments = 10, fullChar = DECORATIONS.HEALTH_FULL, emptyChar = DECORATIONS.HEALTH_EMPTY) {
  const percentage = Math.max(0, Math.min(1, current / max));
  const filledSegments = Math.round(percentage * segments);
  const emptySegments = segments - filledSegments;
  
  return fullChar.repeat(filledSegments) + emptyChar.repeat(emptySegments) + ` ${Math.round(percentage * 100)}%`;
}

/**
 * Create a themed button with God of War styling
 * @param {Object} options - Button options
 * @param {String} options.customId - Button custom ID
 * @param {String} options.label - Button label
 * @param {String} options.style - Button style (PRIMARY, SECONDARY, SUCCESS, DANGER)
 * @param {String} options.emoji - Button emoji
 * @param {Boolean} options.disabled - Whether the button is disabled
 * @returns {ButtonBuilder} Themed button
 */
function createThemedButton(options) {
  const {
    customId,
    label,
    style = 'PRIMARY',
    emoji,
    disabled = false
  } = options;
  
  // Map style string to ButtonStyle enum
  let buttonStyle;
  switch (style.toUpperCase()) {
    case 'PRIMARY':
      buttonStyle = ButtonStyle.Primary;
      break;
    case 'SECONDARY':
      buttonStyle = ButtonStyle.Secondary;
      break;
    case 'SUCCESS':
      buttonStyle = ButtonStyle.Success;
      break;
    case 'DANGER':
      buttonStyle = ButtonStyle.Danger;
      break;
    default:
      buttonStyle = ButtonStyle.Primary;
  }
  
  // Create button with themed styling
  const button = new ButtonBuilder()
    .setCustomId(customId)
    .setLabel(label)
    .setStyle(buttonStyle)
    .setDisabled(disabled);
    
  // Add emoji if provided
  if (emoji) {
    button.setEmoji(emoji);
  }
  
  return button;
}

/**
 * Create a row of themed buttons
 * @param {Array} buttons - Array of button options
 * @returns {ActionRowBuilder} Row of themed buttons
 */
function createButtonRow(buttons) {
  const row = new ActionRowBuilder();
  
  buttons.forEach(buttonOptions => {
    row.addComponents(createThemedButton(buttonOptions));
  });
  
  return row;
}

/**
 * Create a combat embed with health bars and styling
 * @param {Object} options - Combat embed options
 * @param {String} options.title - Combat title
 * @param {String} options.description - Combat description
 * @param {Object} options.player - Player data
 * @param {Object} options.enemy - Enemy data
 * @param {String} options.imageUrl - Combat image URL
 * @returns {EmbedBuilder} Combat embed
 */
function createCombatEmbed(options) {
  const {
    title,
    description,
    player,
    enemy,
    imageUrl
  } = options;
  
  // Create player health bar
  const playerHealthBar = createProgressBar(
    player.health,
    player.maxHealth,
    10,
    DECORATIONS.HEALTH_FULL,
    DECORATIONS.HEALTH_EMPTY
  );
  
  // Create enemy health bar
  const enemyHealthBar = createProgressBar(
    enemy.health,
    enemy.maxHealth,
    10,
    DECORATIONS.HEALTH_FULL,
    DECORATIONS.HEALTH_EMPTY
  );
  
  // Create magic bar if player has magic
  let magicBar = '';
  if (player.magic !== undefined && player.maxMagic !== undefined) {
    magicBar = createProgressBar(
      player.magic,
      player.maxMagic,
      5,
      DECORATIONS.MAGIC_FULL,
      DECORATIONS.MAGIC_EMPTY
    );
  }
  
  // Create rage bar if player has rage
  let rageBar = '';
  if (player.rage !== undefined && player.maxRage !== undefined) {
    rageBar = createProgressBar(
      player.rage,
      player.maxRage,
      5,
      DECORATIONS.RAGE_FULL,
      DECORATIONS.RAGE_EMPTY
    );
  }
  
  // Build the embed fields
  const fields = [
    {
      name: `${DECORATIONS.SWORD} ${player.name || 'Kratos'} (Level ${player.level || 1})`,
      value: `Health: ${playerHealthBar}\n${magicBar ? `Magic: ${magicBar}\n` : ''}${rageBar ? `Rage: ${rageBar}\n` : ''}`,
      inline: false
    },
    {
      name: `${DECORATIONS.SKULL} ${enemy.name}`,
      value: `Health: ${enemyHealthBar}`,
      inline: false
    }
  ];
  
  // Create the embed
  return createThemedEmbed({
    title: title || 'Combat',
    description: description || 'You are in combat!',
    theme: THEMES.DEFAULT,
    imageUrl,
    fields,
    footer: {
      text: 'Use the buttons below to fight'
    }
  });
}

/**
 * Create a QTE (Quick Time Event) embed
 * @param {Object} options - QTE embed options
 * @param {String} options.title - QTE title
 * @param {String} options.description - QTE description
 * @param {String} options.imageUrl - QTE image URL
 * @param {Number} options.timeLimit - Time limit in seconds
 * @param {String} options.difficulty - QTE difficulty
 * @returns {EmbedBuilder} QTE embed
 */
function createQTEEmbed(options) {
  const {
    title,
    description,
    imageUrl,
    timeLimit,
    difficulty
  } = options;
  
  // Create the embed
  return createThemedEmbed({
    title: title || 'Quick Time Event',
    description: `${description || 'Press the correct button quickly!'}\n\n${DECORATIONS.DIVIDER}\n\n**Time Remaining:** ${timeLimit} seconds\n**Difficulty:** ${difficulty || 'Normal'}`,
    theme: THEMES.DEFAULT,
    imageUrl,
    footer: {
      text: 'Press the correct button before time runs out!'
    }
  });
}

/**
 * Create QTE buttons based on sequence
 * @param {Array} sequence - Array of button sequences
 * @param {String} qteId - QTE identifier
 * @returns {Array} Array of button rows
 */
function createQTEButtons(sequence, qteId) {
  // Define possible QTE buttons
  const qteButtons = [
    { label: '🔼', customId: `qte_${qteId}_up` },
    { label: '🔽', customId: `qte_${qteId}_down` },
    { label: '◀️', customId: `qte_${qteId}_left` },
    { label: '▶️', customId: `qte_${qteId}_right` },
    { label: '⭕', customId: `qte_${qteId}_circle` },
    { label: '❌', customId: `qte_${qteId}_cross` },
    { label: '🔳', customId: `qte_${qteId}_square` },
    { label: '🔺', customId: `qte_${qteId}_triangle` }
  ];
  
  // Create button rows based on sequence
  const rows = [];
  const buttonsPerRow = 4;
  
  // If sequence is provided, use it to determine button order
  if (sequence && sequence.length > 0) {
    const sequenceButtons = sequence.map(seq => {
      const button = qteButtons.find(btn => btn.customId.endsWith(seq));
      return button || qteButtons[0];
    });
    
    // Add some decoy buttons if needed
    while (sequenceButtons.length < buttonsPerRow) {
      const randomButton = qteButtons[Math.floor(Math.random() * qteButtons.length)];
      if (!sequenceButtons.some(btn => btn.customId === randomButton.customId)) {
        sequenceButtons.push(randomButton);
      }
    }
    
    // Shuffle the buttons
    const shuffledButtons = [...sequenceButtons].sort(() => Math.random() - 0.5);
    
    // Create a row with the shuffled buttons
    const row = new ActionRowBuilder();
    shuffledButtons.forEach(buttonOptions => {
      row.addComponents(createThemedButton({
        customId: buttonOptions.customId,
        label: buttonOptions.label,
        style: 'PRIMARY'
      }));
    });
    
    rows.push(row);
  } else {
    // Create default QTE buttons
    const row = new ActionRowBuilder();
    for (let i = 0; i < 4; i++) {
      row.addComponents(createThemedButton({
        customId: qteButtons[i].customId,
        label: qteButtons[i].label,
        style: 'PRIMARY'
      }));
    }
    
    rows.push(row);
  }
  
  return rows;
}

module.exports = {
  COLORS,
  THEMES,
  BANNERS,
  DECORATIONS,
  createThemedEmbed,
  createProgressBar,
  createThemedButton,
  createButtonRow,
  createCombatEmbed,
  createQTEEmbed,
  createQTEButtons
};