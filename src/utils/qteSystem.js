/**
 * QTE (Quick Time Event) System for God of War Discord Bot
 * Handles creation, management, and validation of QTEs for boss fights and special events
 */

const { EmbedBuilder } = require('discord.js');
const { createQTEEmbed, createQTEButtons, DECORATIONS } = require('./uiElements');

// QTE difficulty levels
const QTE_DIFFICULTY = {
  EASY: 'easy',
  NORMAL: 'normal',
  HARD: 'hard',
  BOSS: 'boss'
};

// QTE types
const QTE_TYPES = {
  SINGLE: 'single',      // Single button press
  SEQUENCE: 'sequence',  // Sequence of buttons in order
  MASH: 'mash',          // Rapid button mashing
  HOLD: 'hold',          // Hold button for duration
  TIMING: 'timing'       // Press at exact timing
};

// QTE button types
const QTE_BUTTONS = {
  UP: 'up',
  DOWN: 'down',
  LEFT: 'left',
  RIGHT: 'right',
  CIRCLE: 'circle',
  CROSS: 'cross',
  SQUARE: 'square',
  TRIANGLE: 'triangle'
};

// QTE result types
const QTE_RESULTS = {
  SUCCESS: 'success',
  FAILURE: 'failure',
  TIMEOUT: 'timeout',
  PARTIAL: 'partial'
};

// QTE time limits in seconds by difficulty
const QTE_TIME_LIMITS = {
  [QTE_DIFFICULTY.EASY]: 8,
  [QTE_DIFFICULTY.NORMAL]: 5,
  [QTE_DIFFICULTY.HARD]: 3,
  [QTE_DIFFICULTY.BOSS]: 2
};

// QTE sequences for different boss fights and events
const QTE_SEQUENCES = {
  // Hydra boss fight QTEs
  HYDRA_DECAPITATE: {
    type: QTE_TYPES.SEQUENCE,
    sequence: [QTE_BUTTONS.CIRCLE, QTE_BUTTONS.SQUARE, QTE_BUTTONS.TRIANGLE],
    difficulty: QTE_DIFFICULTY.BOSS,
    description: "Decapitate the Hydra head! Execute the sequence quickly!",
    successText: "You brutally decapitate the Hydra head with your blades!",
    failureText: "The Hydra head breaks free and strikes you!",
    imageUrl: "https://i.imgur.com/hydra_qte.png",
    damage: 0.3, // Damage taken on failure (% of max health)
    reward: 500 // Red orbs awarded on success
  },
  
  // Minotaur boss fight QTEs
  MINOTAUR_FINISHER: {
    type: QTE_TYPES.SEQUENCE,
    sequence: [QTE_BUTTONS.SQUARE, QTE_BUTTONS.SQUARE, QTE_BUTTONS.CIRCLE],
    difficulty: QTE_DIFFICULTY.BOSS,
    description: "Finish the Minotaur! Execute the sequence quickly!",
    successText: "You brutally impale the Minotaur on its own horn!",
    failureText: "The Minotaur recovers and charges at you!",
    imageUrl: "https://i.imgur.com/minotaur_qte.png",
    damage: 0.25,
    reward: 400
  },
  
  // Medusa boss fight QTEs
  MEDUSA_DECAPITATE: {
    type: QTE_TYPES.SEQUENCE,
    sequence: [QTE_BUTTONS.CIRCLE, QTE_BUTTONS.CIRCLE, QTE_BUTTONS.TRIANGLE],
    difficulty: QTE_DIFFICULTY.BOSS,
    description: "Decapitate Medusa! Execute the sequence quickly!",
    successText: "You brutally tear off Medusa's head with your bare hands!",
    failureText: "Medusa breaks free and blasts you with her petrifying gaze!",
    imageUrl: "https://i.imgur.com/medusa_qte.png",
    damage: 0.35,
    reward: 600
  },
  
  // Cyclops eye gouge QTE
  CYCLOPS_EYE_GOUGE: {
    type: QTE_TYPES.MASH,
    button: QTE_BUTTONS.CIRCLE,
    count: 10,
    difficulty: QTE_DIFFICULTY.NORMAL,
    description: "Gouge the Cyclops' eye! Mash the button rapidly!",
    successText: "You brutally gouge out the Cyclops' eye!",
    failureText: "The Cyclops throws you off and stomps on you!",
    imageUrl: "https://i.imgur.com/cyclops_qte.png",
    damage: 0.2,
    reward: 300
  },
  
  // Ares boss fight QTEs
  ARES_BLADE_BLOCK: {
    type: QTE_TYPES.TIMING,
    button: QTE_BUTTONS.TRIANGLE,
    difficulty: QTE_DIFFICULTY.BOSS,
    description: "Block Ares' massive blade! Press at the exact moment!",
    successText: "You successfully block Ares' devastating attack!",
    failureText: "Ares' blade strikes you with godly force!",
    imageUrl: "https://i.imgur.com/ares_qte.png",
    damage: 0.5,
    reward: 800
  },
  
  // Door/chest opening QTEs
  HEAVY_DOOR: {
    type: QTE_TYPES.MASH,
    button: QTE_BUTTONS.CIRCLE,
    count: 8,
    difficulty: QTE_DIFFICULTY.EASY,
    description: "Force open the heavy door! Mash the button!",
    successText: "You force open the massive door with your godly strength!",
    failureText: "The door is too heavy and slams shut!",
    imageUrl: "https://i.imgur.com/door_qte.png",
    damage: 0,
    reward: 50
  },
  
  // Environmental QTEs
  FALLING_PILLAR: {
    type: QTE_TYPES.SINGLE,
    button: QTE_BUTTONS.CROSS,
    difficulty: QTE_DIFFICULTY.NORMAL,
    description: "Dodge the falling pillar! Press quickly!",
    successText: "You narrowly dodge the massive pillar as it crashes down!",
    failureText: "The pillar crashes down on you!",
    imageUrl: "https://i.imgur.com/pillar_qte.png",
    damage: 0.15,
    reward: 0
  }
};

// Active QTE sessions
const activeQTEs = new Map();

/**
 * Create a new QTE session
 * @param {String} userId - Discord user ID
 * @param {String} qteId - QTE identifier from QTE_SEQUENCES
 * @param {Object} options - Additional options
 * @returns {Object} QTE session data
 */
function createQTESession(userId, qteId, options = {}) {
  // Get QTE sequence data
  const qteData = QTE_SEQUENCES[qteId];
  if (!qteData) {
    throw new Error(`QTE sequence ${qteId} not found`);
  }
  
  // Create session ID
  const sessionId = `${userId}_${Date.now()}`;
  
  // Create QTE session
  const session = {
    userId,
    qteId,
    sessionId,
    startTime: Date.now(),
    timeLimit: options.timeLimit || QTE_TIME_LIMITS[qteData.difficulty],
    type: qteData.type,
    difficulty: qteData.difficulty,
    sequence: qteData.sequence || [qteData.button],
    currentIndex: 0,
    completed: false,
    result: null,
    mashCount: 0,
    mashTarget: qteData.count || 0,
    damage: qteData.damage || 0,
    reward: qteData.reward || 0,
    successText: qteData.successText,
    failureText: qteData.failureText,
    imageUrl: qteData.imageUrl,
    description: qteData.description,
    messageId: null,
    channelId: null
  };
  
  // Store session
  activeQTEs.set(sessionId, session);
  
  return session;
}

/**
 * Create a QTE embed for the given session
 * @param {Object} session - QTE session data
 * @returns {Object} Embed and components
 */
function createQTEMessage(session) {
  // Calculate time remaining
  const elapsedTime = (Date.now() - session.startTime) / 1000;
  const timeRemaining = Math.max(0, session.timeLimit - elapsedTime).toFixed(1);
  
  // Create embed
  const embed = createQTEEmbed({
    title: `Quick Time Event: ${session.qteId.replace(/_/g, ' ')}`,
    description: session.description,
    imageUrl: session.imageUrl,
    timeLimit: timeRemaining,
    difficulty: session.difficulty
  });
  
  // Create buttons based on QTE type
  let components = [];
  
  switch (session.type) {
    case QTE_TYPES.SINGLE:
    case QTE_TYPES.SEQUENCE:
      components = createQTEButtons(session.sequence, session.sessionId);
      break;
      
    case QTE_TYPES.MASH:
      // For mash QTEs, show progress
      const progressText = `${session.mashCount}/${session.mashTarget}`;
      embed.addFields({ name: 'Progress', value: progressText, inline: true });
      components = createQTEButtons([session.sequence[0]], session.sessionId);
      break;
      
    case QTE_TYPES.HOLD:
      // For hold QTEs, show hold progress
      components = createQTEButtons([session.sequence[0]], session.sessionId);
      break;
      
    case QTE_TYPES.TIMING:
      // For timing QTEs, show timing indicator
      components = createQTEButtons([session.sequence[0]], session.sessionId);
      break;
  }
  
  return { embed, components };
}

/**
 * Process a QTE button interaction
 * @param {Object} interaction - Discord button interaction
 * @returns {Object} Result of the QTE interaction
 */
async function processQTEInteraction(interaction) {
  // Extract session ID and button from custom ID
  const customId = interaction.customId;
  const parts = customId.split('_');
  
  if (parts.length < 3 || parts[0] !== 'qte') {
    return { success: false, error: 'Invalid QTE interaction' };
  }
  
  const sessionId = parts[1];
  const buttonPressed = parts[2];
  
  // Get session
  const session = activeQTEs.get(sessionId);
  if (!session) {
    return { success: false, error: 'QTE session not found or expired' };
  }
  
  // Check if user is the session owner
  if (session.userId !== interaction.user.id) {
    return { success: false, error: 'Not your QTE session' };
  }
  
  // Process based on QTE type
  let result = null;
  
  switch (session.type) {
    case QTE_TYPES.SINGLE:
      // For single button QTEs, check if correct button was pressed
      if (buttonPressed === session.sequence[0]) {
        result = QTE_RESULTS.SUCCESS;
      } else {
        result = QTE_RESULTS.FAILURE;
      }
      session.completed = true;
      break;
      
    case QTE_TYPES.SEQUENCE:
      // For sequence QTEs, check if correct button in sequence was pressed
      const expectedButton = session.sequence[session.currentIndex];
      
      if (buttonPressed === expectedButton) {
        session.currentIndex++;
        
        // Check if sequence is complete
        if (session.currentIndex >= session.sequence.length) {
          result = QTE_RESULTS.SUCCESS;
          session.completed = true;
        } else {
          result = QTE_RESULTS.PARTIAL;
        }
      } else {
        result = QTE_RESULTS.FAILURE;
        session.completed = true;
      }
      break;
      
    case QTE_TYPES.MASH:
      // For mash QTEs, increment counter if correct button
      if (buttonPressed === session.sequence[0]) {
        session.mashCount++;
        
        // Check if mash target reached
        if (session.mashCount >= session.mashTarget) {
          result = QTE_RESULTS.SUCCESS;
          session.completed = true;
        } else {
          result = QTE_RESULTS.PARTIAL;
        }
      }
      break;
      
    case QTE_TYPES.HOLD:
    case QTE_TYPES.TIMING:
      // These types require special handling with message components
      // For now, treat as single button press
      if (buttonPressed === session.sequence[0]) {
        result = QTE_RESULTS.SUCCESS;
      } else {
        result = QTE_RESULTS.FAILURE;
      }
      session.completed = true;
      break;
  }
  
  // Check for timeout
  const elapsedTime = (Date.now() - session.startTime) / 1000;
  if (elapsedTime > session.timeLimit) {
    result = QTE_RESULTS.TIMEOUT;
    session.completed = true;
  }
  
  // Update session result
  if (session.completed) {
    session.result = result;
    
    // Clean up session if completed
    if (result !== QTE_RESULTS.PARTIAL) {
      setTimeout(() => {
        activeQTEs.delete(sessionId);
      }, 5000);
    }
  }
  
  return {
    success: true,
    session,
    result,
    completed: session.completed
  };
}

/**
 * Check if a QTE session has timed out
 * @param {String} sessionId - QTE session ID
 * @returns {Boolean} Whether the session has timed out
 */
function checkQTETimeout(sessionId) {
  const session = activeQTEs.get(sessionId);
  if (!session) {
    return true;
  }
  
  const elapsedTime = (Date.now() - session.startTime) / 1000;
  return elapsedTime > session.timeLimit;
}

/**
 * Create a result embed for a completed QTE
 * @param {Object} session - QTE session data
 * @returns {EmbedBuilder} Result embed
 */
function createQTEResultEmbed(session) {
  let title, description, color;
  
  switch (session.result) {
    case QTE_RESULTS.SUCCESS:
      title = 'Success!';
      description = session.successText;
      color = '#27AE60'; // Green
      break;
      
    case QTE_RESULTS.FAILURE:
      title = 'Failure!';
      description = session.failureText;
      color = '#E74C3C'; // Red
      break;
      
    case QTE_RESULTS.TIMEOUT:
      title = 'Too Slow!';
      description = session.failureText;
      color = '#E74C3C'; // Red
      break;
      
    default:
      title = 'QTE Result';
      description = 'The quick time event has ended.';
      color = '#3498DB'; // Blue
  }
  
  // Add reward/damage info
  let resultInfo = '';
  if (session.result === QTE_RESULTS.SUCCESS && session.reward > 0) {
    resultInfo += `\n\n${DECORATIONS.COIN} **Reward:** ${session.reward} Red Orbs`;
  }
  
  if ((session.result === QTE_RESULTS.FAILURE || session.result === QTE_RESULTS.TIMEOUT) && session.damage > 0) {
    resultInfo += `\n\n${DECORATIONS.SKULL} **Damage Taken:** ${Math.round(session.damage * 100)}% of max health`;
  }
  
  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(`${description}${resultInfo}`)
    .setColor(color)
    .setImage(session.imageUrl)
    .setTimestamp();
    
  return embed;
}

/**
 * Apply QTE results to player data
 * @param {Object} session - QTE session data
 * @param {Object} userData - User data to update
 * @returns {Object} Updated user data and result summary
 */
function applyQTEResults(session, userData) {
  const results = {
    success: session.result === QTE_RESULTS.SUCCESS,
    damage: 0,
    reward: 0,
    message: ''
  };
  
  // Apply results based on success/failure
  if (session.result === QTE_RESULTS.SUCCESS) {
    // Award red orbs
    if (session.reward > 0) {
      userData.redOrbs = (userData.redOrbs || 0) + session.reward;
      results.reward = session.reward;
      results.message = `You earned ${session.reward} Red Orbs!`;
    }
  } else if (session.result === QTE_RESULTS.FAILURE || session.result === QTE_RESULTS.TIMEOUT) {
    // Apply damage
    if (session.damage > 0) {
      const damageAmount = Math.round(userData.maxHealth * session.damage);
      userData.health = Math.max(1, userData.health - damageAmount); // Never kill with QTE failure
      results.damage = damageAmount;
      results.message = `You took ${damageAmount} damage!`;
    }
  }
  
  return { userData, results };
}

module.exports = {
  QTE_DIFFICULTY,
  QTE_TYPES,
  QTE_BUTTONS,
  QTE_RESULTS,
  QTE_SEQUENCES,
  createQTESession,
  createQTEMessage,
  processQTEInteraction,
  checkQTETimeout,
  createQTEResultEmbed,
  applyQTEResults
};