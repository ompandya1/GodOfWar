/**
 * Puzzle Interaction Handler for God of War Discord Bot
 * Processes user interactions with various puzzle types
 */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const User = require('../models/User');
const puzzleMechanics = require('../utils/puzzleMechanics');
const mediaContent = require('../utils/mediaContent');

/**
 * Process puzzle interaction from button click
 * @param {Object} interaction - Discord interaction object
 * @returns {Promise} Promise resolving to interaction response
 */
async function handlePuzzleInteraction(interaction) {
  // Extract puzzle action from customId
  const [_, puzzleAction, ...params] = interaction.customId.split('_');
  
  // Defer reply to allow time for processing
  await interaction.deferUpdate();
  
  // Get user data
  const user = await User.findOne({ userId: interaction.user.id });
  
  if (!user || !user.currentPuzzle) {
    return interaction.editReply({
      content: 'Error: No active puzzle found. Use `/play` to continue your adventure.',
      ephemeral: true
    });
  }
  
  const puzzle = user.currentPuzzle;
  
  // Check if puzzle has timed out
  if (puzzle.timeLimit && Date.now() - puzzle.startTime > puzzle.timeLimit) {
    // Puzzle timed out
    const timeoutEmbed = new EmbedBuilder()
      .setTitle('Puzzle Failed - Time Expired')
      .setDescription('You took too long to solve the puzzle. The ancient mechanism resets itself.')
      .setColor('#FF0000')
      .setImage(mediaContent.getPuzzleMedia('timeout'));
    
    // Apply trap damage if puzzle has trap
    if (puzzle.trapDamage) {
      user.health = Math.max(1, user.health - puzzle.trapDamage);
      timeoutEmbed.addFields(
        { name: 'Trap Activated', value: `You take ${puzzle.trapDamage} damage from the puzzle's trap!`, inline: false },
        { name: 'Health Remaining', value: `${user.health}/${user.maxHealth}`, inline: true }
      );
    }
    
    // Reset puzzle
    user.currentPuzzle = null;
    await user.save();
    
    return interaction.editReply({
      embeds: [timeoutEmbed],
      components: []
    });
  }
  
  // Process different puzzle actions
  let result;
  switch (puzzleAction) {
    case 'lever':
      result = handleLeverPuzzle(puzzle, parseInt(params[0]));
      break;
    case 'pillar':
      result = handleRotatingPillarPuzzle(puzzle, parseInt(params[0]));
      break;
    case 'plate':
      result = handlePressurePlatePuzzle(puzzle, parseInt(params[0]));
      break;
    case 'block':
      result = handleBlockPuzzle(puzzle, parseInt(params[0]), params[1]);
      break;
    case 'statue':
      result = handleStatuePuzzle(puzzle, parseInt(params[0]));
      break;
    case 'switch':
      result = handleTimedSwitchPuzzle(puzzle, parseInt(params[0]));
      break;
    case 'mirror':
      result = handleMirrorPuzzle(puzzle, parseInt(params[0]), params[1]);
      break;
    case 'seq':
      result = handleSequencePuzzle(puzzle, parseInt(params[0]));
      break;
    case 'reset':
      result = handlePuzzleReset(puzzle);
      break;
    case 'hint':
      result = handlePuzzleHint(puzzle);
      break;
    case 'interact':
      result = handleGenericInteraction(puzzle);
      break;
    default:
      result = {
        success: false,
        message: 'Invalid puzzle action.',
        puzzleUpdated: false
      };
  }
  
  // Update puzzle state in user data
  if (result.puzzleUpdated) {
    user.currentPuzzle = result.puzzle;
  }
  
  // Check if puzzle is solved
  if (result.solved) {
    // Award rewards
    if (puzzle.rewards) {
      if (puzzle.rewards.redOrbs) {
        user.redOrbs += puzzle.rewards.redOrbs;
      }
      
      if (puzzle.rewards.experience) {
        user.experience += puzzle.rewards.experience;
        
        // Check for level up
        const requiredXP = user.level * 100;
        if (user.experience >= requiredXP) {
          user.level += 1;
          user.experience -= requiredXP;
          user.skillPoints += 1;
          user.maxHealth += 10;
          user.health = user.maxHealth;
          
          result.levelUp = true;
        }
      }
      
      if (puzzle.rewards.item) {
        // Add item to inventory if not already owned
        const hasItem = user.inventory.some(item => item.id === puzzle.rewards.item.id);
        if (!hasItem) {
          user.inventory.push(puzzle.rewards.item);
        }
      }
    }
    
    // Clear current puzzle
    user.currentPuzzle = null;
    
    // Create success embed
    const successEmbed = new EmbedBuilder()
      .setTitle('Puzzle Solved!')
      .setDescription(result.message || 'You successfully solved the puzzle!')
      .setColor('#00FF00')
      .setImage(mediaContent.getPuzzleMedia('success'));
    
    // Add reward information
    if (puzzle.rewards) {
      let rewardText = '';
      
      if (puzzle.rewards.redOrbs) {
        rewardText += `${puzzle.rewards.redOrbs} Red Orbs\n`;
      }
      
      if (puzzle.rewards.experience) {
        rewardText += `${puzzle.rewards.experience} Experience\n`;
      }
      
      if (puzzle.rewards.item) {
        rewardText += `Item: ${puzzle.rewards.item.name}\n`;
      }
      
      if (rewardText) {
        successEmbed.addFields({ name: 'Rewards', value: rewardText, inline: false });
      }
      
      if (result.levelUp) {
        successEmbed.addFields({ 
          name: 'Level Up!', 
          value: `You are now level ${user.level}!\n+10 Max Health\n+1 Skill Point`, 
          inline: false 
        });
      }
    }
    
    await user.save();
    
    // Create continue button
    const continueRow = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('continue_adventure')
          .setLabel('Continue Adventure')
          .setStyle(ButtonStyle.Primary)
      );
    
    return interaction.editReply({
      embeds: [successEmbed],
      components: [continueRow]
    });
  } else if (result.failed) {
    // Puzzle failed (out of attempts)
    
    // Apply trap damage if puzzle has trap
    if (puzzle.trapDamage) {
      user.health = Math.max(1, user.health - puzzle.trapDamage);
    }
    
    // Clear current puzzle
    user.currentPuzzle = null;
    await user.save();
    
    // Create failure embed
    const failureEmbed = new EmbedBuilder()
      .setTitle('Puzzle Failed')
      .setDescription(result.message || 'You failed to solve the puzzle.')
      .setColor('#FF0000')
      .setImage(mediaContent.getPuzzleMedia('failure'));
    
    if (puzzle.trapDamage) {
      failureEmbed.addFields(
        { name: 'Trap Activated', value: `You take ${puzzle.trapDamage} damage from the puzzle's trap!`, inline: false },
        { name: 'Health Remaining', value: `${user.health}/${user.maxHealth}`, inline: true }
      );
    }
    
    // Create continue button
    const continueRow = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('continue_adventure')
          .setLabel('Continue Adventure')
          .setStyle(ButtonStyle.Primary)
      );
    
    return interaction.editReply({
      embeds: [failureEmbed],
      components: [continueRow]
    });
  } else {
    // Puzzle still in progress
    await user.save();
    
    // Create updated puzzle embed
    const puzzleEmbed = new EmbedBuilder()
      .setTitle(`Puzzle: ${puzzle.type.replace('_', ' ').toUpperCase()}`)
      .setDescription(puzzle.description)
      .setColor('#8A2BE2') // Purple for puzzles
      .setImage(mediaContent.getPuzzleMedia(puzzle.type) || 'https://i.imgur.com/puzzle.png');
    
    // Add feedback message if available
    if (result.message) {
      puzzleEmbed.addFields({ name: 'Feedback', value: result.message, inline: false });
    }
    
    // Add puzzle state information
    puzzleEmbed.addFields(
      { name: 'Type', value: puzzle.type.replace('_', ' ').toUpperCase(), inline: true },
      { name: 'Attempts Left', value: `${puzzle.attemptsLeft}`, inline: true },
      { name: 'Time Limit', value: `${Math.floor((puzzle.timeLimit - (Date.now() - puzzle.startTime)) / 1000)} seconds`, inline: true }
    );
    
    // If hint was requested, add hint field
    if (result.hint) {
      puzzleEmbed.addFields({ name: 'Hint', value: result.hint, inline: false });
    }
    
    // Create updated puzzle buttons
    const puzzleRows = createPuzzleButtons(puzzle);
    
    return interaction.editReply({
      embeds: [puzzleEmbed],
      components: puzzleRows
    });
  }
}

/**
 * Handle lever puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} leverIndex - Index of lever that was pulled
 * @returns {Object} Result of interaction
 */
function handleLeverPuzzle(puzzle, leverIndex) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Toggle lever state (0 or 1)
  updatedPuzzle.currentState[leverIndex] = updatedPuzzle.currentState[leverIndex] ? 0 : 1;
  
  // Check if puzzle is solved
  const isSolved = updatedPuzzle.currentState.every((state, index) => state === updatedPuzzle.solution[index]);
  
  if (isSolved) {
    return {
      success: true,
      solved: true,
      message: 'The levers click into place, and you hear a mechanism unlock!',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  // Check if this was an attempt
  updatedPuzzle.attempts += 1;
  updatedPuzzle.attemptsLeft -= 1;
  
  if (updatedPuzzle.attemptsLeft <= 0) {
    return {
      success: false,
      failed: true,
      message: 'You\'ve run out of attempts. The puzzle mechanism locks down.',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  return {
    success: true,
    solved: false,
    message: `You pull lever ${leverIndex + 1}. Something shifts in the mechanism.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle rotating pillar puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} pillarIndex - Index of pillar that was rotated
 * @returns {Object} Result of interaction
 */
function handleRotatingPillarPuzzle(puzzle, pillarIndex) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Rotate pillar (typically 0-3 for 4 positions)
  updatedPuzzle.currentState[pillarIndex] = (updatedPuzzle.currentState[pillarIndex] + 1) % updatedPuzzle.positions;
  
  // Check if puzzle is solved
  const isSolved = updatedPuzzle.currentState.every((state, index) => state === updatedPuzzle.solution[index]);
  
  if (isSolved) {
    return {
      success: true,
      solved: true,
      message: 'The pillars align perfectly, revealing a hidden mechanism!',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  // No attempt limit for rotation puzzles, just track rotations
  updatedPuzzle.rotations = (updatedPuzzle.rotations || 0) + 1;
  
  return {
    success: true,
    solved: false,
    message: `You rotate pillar ${pillarIndex + 1} to position ${updatedPuzzle.currentState[pillarIndex] + 1}.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle pressure plate puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} plateIndex - Index of pressure plate that was stepped on
 * @returns {Object} Result of interaction
 */
function handlePressurePlatePuzzle(puzzle, plateIndex) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Check if this plate is a trap
  if (updatedPuzzle.traps && updatedPuzzle.traps.includes(plateIndex)) {
    // Stepped on a trap plate
    updatedPuzzle.attemptsLeft -= 1;
    
    if (updatedPuzzle.attemptsLeft <= 0) {
      return {
        success: false,
        failed: true,
        message: 'You triggered a trap! The floor gives way beneath you.',
        puzzle: updatedPuzzle,
        puzzleUpdated: true
      };
    }
    
    return {
      success: false,
      solved: false,
      message: `Plate ${plateIndex} triggers a trap! You narrowly avoid serious injury.`,
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  // Toggle plate in current state
  const plateIndex1Based = plateIndex; // Plates are 1-indexed in the customId
  const plateStateIndex = updatedPuzzle.currentState.indexOf(plateIndex1Based);
  
  if (plateStateIndex === -1) {
    // Plate not yet activated, add it
    updatedPuzzle.currentState.push(plateIndex1Based);
  } else {
    // Plate already activated, remove it
    updatedPuzzle.currentState.splice(plateStateIndex, 1);
  }
  
  // Check if puzzle is solved - all correct plates are pressed and no incorrect ones
  const correctPlatesPressed = updatedPuzzle.solution.every(plate => 
    updatedPuzzle.currentState.includes(plate));
  const noExtraPlatesPressed = updatedPuzzle.currentState.every(plate => 
    updatedPuzzle.solution.includes(plate));
  
  if (correctPlatesPressed && noExtraPlatesPressed) {
    return {
      success: true,
      solved: true,
      message: 'All the correct pressure plates are activated! The door slides open.',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  return {
    success: true,
    solved: false,
    message: `You ${plateStateIndex === -1 ? 'step on' : 'step off'} plate ${plateIndex1Based}.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle block pushing puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} blockIndex - Index of block that was moved
 * @param {String} direction - Direction to move block (up, down, left, right)
 * @returns {Object} Result of interaction
 */
function handleBlockPuzzle(puzzle, blockIndex, direction) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Get current block position
  const block = updatedPuzzle.blocks[blockIndex];
  
  // Calculate new position based on direction
  let newX = block.x;
  let newY = block.y;
  
  switch (direction) {
    case 'up':
      newY -= 1;
      break;
    case 'down':
      newY += 1;
      break;
    case 'left':
      newX -= 1;
      break;
    case 'right':
      newX += 1;
      break;
  }
  
  // Check if new position is valid (within grid and not occupied by another block)
  const isWithinGrid = newX >= 0 && newX < updatedPuzzle.gridSize && 
                      newY >= 0 && newY < updatedPuzzle.gridSize;
  
  const isOccupied = updatedPuzzle.blocks.some((otherBlock, idx) => 
    idx !== blockIndex && otherBlock.x === newX && otherBlock.y === newY);
  
  if (!isWithinGrid || isOccupied) {
    return {
      success: false,
      solved: false,
      message: 'You cannot move the block in that direction.',
      puzzle: updatedPuzzle,
      puzzleUpdated: false
    };
  }
  
  // Update block position
  updatedPuzzle.blocks[blockIndex].x = newX;
  updatedPuzzle.blocks[blockIndex].y = newY;
  
  // Check if puzzle is solved (all blocks on target positions)
  const isSolved = updatedPuzzle.blocks.every((block, idx) => 
    block.x === updatedPuzzle.targets[idx].x && block.y === updatedPuzzle.targets[idx].y);
  
  if (isSolved) {
    return {
      success: true,
      solved: true,
      message: 'All blocks are in their correct positions! The path is clear.',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  // Track moves
  updatedPuzzle.moves = (updatedPuzzle.moves || 0) + 1;
  
  return {
    success: true,
    solved: false,
    message: `You push block ${blockIndex + 1} ${direction}.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle statue alignment puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} statueIndex - Index of statue that was rotated
 * @returns {Object} Result of interaction
 */
function handleStatuePuzzle(puzzle, statueIndex) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Rotate statue (0-7 for 8 directions: N, NE, E, SE, S, SW, W, NW)
  updatedPuzzle.currentState[statueIndex] = (updatedPuzzle.currentState[statueIndex] + 1) % 8;
  
  // Check if puzzle is solved
  const isSolved = updatedPuzzle.currentState.every((state, index) => state === updatedPuzzle.solution[index]);
  
  if (isSolved) {
    return {
      success: true,
      solved: true,
      message: 'The statues align, their gazes converging on a central point. The chamber responds!',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  // No attempt limit for statue puzzles
  return {
    success: true,
    solved: false,
    message: `You rotate statue ${statueIndex + 1} to face ${getDirectionName(updatedPuzzle.currentState[statueIndex])}.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle timed switch puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} switchIndex - Index of switch that was toggled
 * @returns {Object} Result of interaction
 */
function handleTimedSwitchPuzzle(puzzle, switchIndex) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Toggle switch state
  updatedPuzzle.currentState[switchIndex] = !updatedPuzzle.currentState[switchIndex];
  
  // Check if all switches are activated
  const allSwitchesOn = updatedPuzzle.currentState.every(state => state === true);
  
  if (allSwitchesOn) {
    return {
      success: true,
      solved: true,
      message: 'All switches activated! The mechanism springs to life just in time.',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  return {
    success: true,
    solved: false,
    message: `You ${updatedPuzzle.currentState[switchIndex] ? 'activate' : 'deactivate'} switch ${switchIndex + 1}.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle mirror reflection puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} mirrorIndex - Index of mirror that was adjusted
 * @param {String} direction - Direction to rotate mirror (left or right)
 * @returns {Object} Result of interaction
 */
function handleMirrorPuzzle(puzzle, mirrorIndex, direction) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Rotate mirror left or right
  if (direction === 'left') {
    updatedPuzzle.currentState[mirrorIndex] = (updatedPuzzle.currentState[mirrorIndex] + 7) % 8; // -1 with wrap
  } else {
    updatedPuzzle.currentState[mirrorIndex] = (updatedPuzzle.currentState[mirrorIndex] + 1) % 8; // +1 with wrap
  }
  
  // Check if light path is complete
  const isSolved = checkMirrorReflectionPath(updatedPuzzle);
  
  if (isSolved) {
    return {
      success: true,
      solved: true,
      message: 'The light beam travels perfectly through all mirrors, illuminating the ancient lock!',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  return {
    success: true,
    solved: false,
    message: `You rotate mirror ${mirrorIndex + 1} to face ${getDirectionName(updatedPuzzle.currentState[mirrorIndex])}.`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Check if mirror reflection path is complete
 * @param {Object} puzzle - Current puzzle object
 * @returns {Boolean} Whether the puzzle is solved
 */
function checkMirrorReflectionPath(puzzle) {
  // This is a simplified check - in a real implementation, 
  // you would trace the light path through the mirrors
  
  // For now, just check if mirrors match solution
  return puzzle.currentState.every((state, index) => state === puzzle.solution[index]);
}

/**
 * Handle sequence activation puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @param {Number} symbolIndex - Index of symbol that was activated
 * @returns {Object} Result of interaction
 */
function handleSequencePuzzle(puzzle, symbolIndex) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Initialize user sequence if not exists
  if (!updatedPuzzle.userSequence) {
    updatedPuzzle.userSequence = [];
  }
  
  // Add symbol to user sequence
  updatedPuzzle.userSequence.push(symbolIndex);
  
  // Check if current sequence matches solution so far
  const isCorrectSoFar = updatedPuzzle.userSequence.every((symbol, index) => 
    symbol === updatedPuzzle.solution[index]);
  
  if (!isCorrectSoFar) {
    // Wrong sequence
    updatedPuzzle.attemptsLeft -= 1;
    updatedPuzzle.userSequence = [];
    
    if (updatedPuzzle.attemptsLeft <= 0) {
      return {
        success: false,
        failed: true,
        message: 'Incorrect sequence! The puzzle resets and locks down.',
        puzzle: updatedPuzzle,
        puzzleUpdated: true
      };
    }
    
    return {
      success: false,
      solved: false,
      message: 'Incorrect sequence! The symbols reset.',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  // Check if complete sequence entered
  if (updatedPuzzle.userSequence.length === updatedPuzzle.solution.length) {
    return {
      success: true,
      solved: true,
      message: 'The correct sequence is entered! The ancient mechanism activates.',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  return {
    success: true,
    solved: false,
    message: `Symbol ${symbolIndex} activated. Sequence: ${updatedPuzzle.userSequence.length}/${updatedPuzzle.solution.length}`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle puzzle reset action
 * @param {Object} puzzle - Current puzzle object
 * @returns {Object} Result of interaction
 */
function handlePuzzleReset(puzzle) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Reset puzzle state based on type
  switch (puzzle.type) {
    case puzzleMechanics.puzzleTypes.LEVER:
      updatedPuzzle.currentState = Array(puzzle.solution.length).fill(0);
      break;
    case puzzleMechanics.puzzleTypes.PRESSURE_PLATE:
      updatedPuzzle.currentState = [];
      break;
    case puzzleMechanics.puzzleTypes.SEQUENCE_ACTIVATION:
      updatedPuzzle.userSequence = [];
      break;
    default:
      // Generic reset
      if (Array.isArray(updatedPuzzle.initialState)) {
        updatedPuzzle.currentState = [...updatedPuzzle.initialState];
      }
  }
  
  return {
    success: true,
    solved: false,
    message: 'You reset the puzzle to its initial state.',
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle puzzle hint request
 * @param {Object} puzzle - Current puzzle object
 * @returns {Object} Result of interaction with hint
 */
function handlePuzzleHint(puzzle) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Generate hint based on puzzle type
  let hint = '';
  switch (puzzle.type) {
    case puzzleMechanics.puzzleTypes.LEVER:
      // Reveal one correct lever position
      for (let i = 0; i < puzzle.solution.length; i++) {
        if (puzzle.currentState[i] !== puzzle.solution[i]) {
          hint = `Lever ${i + 1} should be ${puzzle.solution[i] ? 'activated' : 'deactivated'}.`;
          break;
        }
      }
      break;
    case puzzleMechanics.puzzleTypes.ROTATING_PILLAR:
      // Reveal one correct pillar position
      for (let i = 0; i < puzzle.solution.length; i++) {
        if (puzzle.currentState[i] !== puzzle.solution[i]) {
          hint = `Pillar ${i + 1} should be in position ${puzzle.solution[i] + 1}.`;
          break;
        }
      }
      break;
    case puzzleMechanics.puzzleTypes.PRESSURE_PLATE:
      // Reveal one correct plate or one trap
      if (puzzle.solution.length > 0 && !puzzle.currentState.includes(puzzle.solution[0])) {
        hint = `Try stepping on plate ${puzzle.solution[0]}.`;
      } else if (puzzle.traps && puzzle.traps.length > 0) {
        hint = `Be careful of trapped plates.`;
      }
      break;
    case puzzleMechanics.puzzleTypes.SEQUENCE_ACTIVATION:
      // Show first few symbols in sequence
      const revealCount = Math.min(2, puzzle.solution.length);
      const sequence = puzzle.solution.slice(0, revealCount).join(', ');
      hint = `The sequence begins with symbols: ${sequence}...`;
      break;
    default:
      hint = 'Look carefully at the patterns and symbols around you.';
  }
  
  // Mark hint as used
  updatedPuzzle.hintUsed = true;
  
  return {
    success: true,
    solved: false,
    message: 'You examine the puzzle more carefully...',
    hint: hint,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Handle generic puzzle interaction
 * @param {Object} puzzle - Current puzzle object
 * @returns {Object} Result of interaction
 */
function handleGenericInteraction(puzzle) {
  // Clone puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  
  // Increment interaction count
  updatedPuzzle.interactions = (updatedPuzzle.interactions || 0) + 1;
  
  // Check if enough interactions to solve
  if (updatedPuzzle.interactions >= updatedPuzzle.requiredInteractions) {
    return {
      success: true,
      solved: true,
      message: 'Through persistent effort, you solve the puzzle!',
      puzzle: updatedPuzzle,
      puzzleUpdated: true
    };
  }
  
  return {
    success: true,
    solved: false,
    message: `You interact with the puzzle. Something seems to be happening... (${updatedPuzzle.interactions}/${updatedPuzzle.requiredInteractions})`,
    puzzle: updatedPuzzle,
    puzzleUpdated: true
  };
}

/**
 * Creates puzzle interaction buttons based on puzzle type
 * @param {Object} puzzle - The puzzle object
 * @returns {Array} Array of ActionRowBuilder objects with buttons
 */
function createPuzzleButtons(puzzle) {
  const rows = [];
  
  switch (puzzle.type) {
    case puzzleMechanics.puzzleTypes.LEVER:
      // Create lever buttons (typically 3-5 levers)
      const leverRow = new ActionRowBuilder();
      for (let i = 0; i < puzzle.solution.length; i++) {
        leverRow.addComponents(
          new ButtonBuilder()
            .setCustomId(`puzzle_lever_${i}`)
            .setLabel(`Lever ${i + 1}`)
            .setStyle(puzzle.currentState[i] > 0 ? ButtonStyle.Success : ButtonStyle.Secondary)
        );
      }
      rows.push(leverRow);
      
      // Add action buttons
      const leverActionRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_reset')
            .setLabel('Reset Levers')
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId('puzzle_hint')
            .setLabel('Hint')
            .setStyle(ButtonStyle.Primary)
        );
      rows.push(leverActionRow);
      break;
      
    // Add other puzzle types similar to play.js implementation
    // ...
    
    default:
      // Generic puzzle buttons
      const genericRow = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setCustomId('puzzle_interact')
            .setLabel('Interact with Puzzle')
            .setStyle(ButtonStyle.Primary),
          new ButtonBuilder()
            .setCustomId('puzzle_hint')
            .setLabel('Hint')
            .setStyle(ButtonStyle.Secondary)
        );
      rows.push(genericRow);
  }
  
  return rows;
}

/**
 * Gets direction name based on direction index
 * @param {Number} directionIndex - Direction index (0-7)
 * @returns {String} Direction name
 */
function getDirectionName(directionIndex) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[directionIndex % 8];
}

module.exports = {
  handlePuzzleInteraction
};