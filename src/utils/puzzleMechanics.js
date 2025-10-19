/**
 * Puzzle Mechanics System
 * Implements God of War style puzzles for Discord interactions
 */

// Collection of puzzle types from God of War 1
const puzzleTypes = {
  LEVER: 'lever',
  ROTATING_PILLAR: 'rotating_pillar',
  PRESSURE_PLATE: 'pressure_plate',
  BLOCK_PUSHING: 'block_pushing',
  STATUE_ALIGNMENT: 'statue_alignment',
  TIMED_CHALLENGE: 'timed_challenge',
  MIRROR_REFLECTION: 'mirror_reflection',
  SEQUENCE_ACTIVATION: 'sequence_activation'
};

// Puzzle difficulty levels
const difficultyLevels = {
  EASY: { timeLimit: 120000, attempts: 5, complexity: 1 },
  MEDIUM: { timeLimit: 90000, attempts: 4, complexity: 2 },
  HARD: { timeLimit: 60000, attempts: 3, complexity: 3 }
};

/**
 * Generate a puzzle based on chapter and location
 * @param {Number} chapterId - Current chapter ID
 * @param {String} locationName - Current location name
 * @returns {Object} Puzzle configuration
 */
function generatePuzzle(chapterId, locationName) {
  // Determine puzzle type based on location
  let puzzleType;
  
  if (locationName.toLowerCase().includes('temple')) {
    puzzleType = [puzzleTypes.STATUE_ALIGNMENT, puzzleTypes.SEQUENCE_ACTIVATION, puzzleTypes.MIRROR_REFLECTION];
  } else if (locationName.toLowerCase().includes('chamber') || locationName.toLowerCase().includes('tomb')) {
    puzzleType = [puzzleTypes.LEVER, puzzleTypes.PRESSURE_PLATE, puzzleTypes.ROTATING_PILLAR];
  } else if (locationName.toLowerCase().includes('courtyard') || locationName.toLowerCase().includes('hall')) {
    puzzleType = [puzzleTypes.BLOCK_PUSHING, puzzleTypes.TIMED_CHALLENGE];
  } else {
    // Default puzzle types
    puzzleType = [puzzleTypes.LEVER, puzzleTypes.PRESSURE_PLATE];
  }
  
  // Select random puzzle type from appropriate types
  const selectedType = puzzleType[Math.floor(Math.random() * puzzleType.length)];
  
  // Determine difficulty based on chapter
  let difficulty;
  if (chapterId <= 2) {
    difficulty = difficultyLevels.EASY;
  } else if (chapterId <= 4) {
    difficulty = difficultyLevels.MEDIUM;
  } else {
    difficulty = difficultyLevels.HARD;
  }
  
  // Generate puzzle configuration
  return createPuzzleConfig(selectedType, difficulty);
}

/**
 * Create specific puzzle configuration
 * @param {String} type - Puzzle type
 * @param {Object} difficulty - Difficulty settings
 * @returns {Object} Complete puzzle configuration
 */
function createPuzzleConfig(type, difficulty) {
  const puzzleConfig = {
    type,
    difficulty,
    solved: false,
    attemptsLeft: difficulty.attempts,
    reward: generateReward(difficulty),
    startTime: Date.now(),
    timeLimit: difficulty.timeLimit
  };
  
  // Add type-specific puzzle elements
  switch (type) {
    case puzzleTypes.LEVER:
      puzzleConfig.description = "Ancient levers control a mechanism. Pull them in the correct order to proceed.";
      puzzleConfig.solution = generateSequence(3 + difficulty.complexity);
      puzzleConfig.currentState = Array(puzzleConfig.solution.length).fill(0);
      break;
      
    case puzzleTypes.ROTATING_PILLAR:
      puzzleConfig.description = "Rotating pillars must be aligned to match the symbols on the wall.";
      puzzleConfig.solution = generateSequence(4, 3);
      puzzleConfig.currentState = Array(puzzleConfig.solution.length).fill(0);
      break;
      
    case puzzleTypes.PRESSURE_PLATE:
      puzzleConfig.description = "Pressure plates must be activated in sequence while avoiding traps.";
      puzzleConfig.solution = generateSequence(3 + difficulty.complexity);
      puzzleConfig.traps = generateTraps(puzzleConfig.solution.length, difficulty.complexity);
      puzzleConfig.currentState = [];
      break;
      
    case puzzleTypes.BLOCK_PUSHING:
      puzzleConfig.description = "Heavy blocks must be pushed onto marked positions.";
      puzzleConfig.blockCount = 2 + difficulty.complexity;
      puzzleConfig.solution = generatePositions(puzzleConfig.blockCount);
      puzzleConfig.currentState = Array(puzzleConfig.blockCount).fill(null);
      break;
      
    case puzzleTypes.STATUE_ALIGNMENT:
      puzzleConfig.description = "Statues must be rotated to face specific directions.";
      puzzleConfig.statueCount = 2 + difficulty.complexity;
      puzzleConfig.solution = generateSequence(puzzleConfig.statueCount, 4); // 4 directions
      puzzleConfig.currentState = Array(puzzleConfig.statueCount).fill(0);
      break;
      
    case puzzleTypes.TIMED_CHALLENGE:
      puzzleConfig.description = "Activate all switches before time runs out.";
      puzzleConfig.switchCount = 3 + difficulty.complexity;
      puzzleConfig.timeLimit = Math.max(10000, difficulty.timeLimit / 2);
      puzzleConfig.currentState = Array(puzzleConfig.switchCount).fill(false);
      break;
      
    case puzzleTypes.MIRROR_REFLECTION:
      puzzleConfig.description = "Position mirrors to reflect light onto receptacles.";
      puzzleConfig.mirrorCount = 1 + difficulty.complexity;
      puzzleConfig.solution = generateSequence(puzzleConfig.mirrorCount, 8); // 8 directions
      puzzleConfig.currentState = Array(puzzleConfig.mirrorCount).fill(0);
      break;
      
    case puzzleTypes.SEQUENCE_ACTIVATION:
      puzzleConfig.description = "Activate symbols in the correct sequence shown briefly on the wall.";
      puzzleConfig.solution = generateSequence(4 + difficulty.complexity);
      puzzleConfig.currentState = [];
      break;
      
    default:
      puzzleConfig.description = "Solve the ancient puzzle to proceed.";
      puzzleConfig.solution = [1, 2, 3];
      puzzleConfig.currentState = [];
  }
  
  return puzzleConfig;
}

/**
 * Generate a random sequence for puzzle solutions
 * @param {Number} length - Length of sequence
 * @param {Number} range - Range of possible values (default 4)
 * @returns {Array} Random sequence
 */
function generateSequence(length, range = 4) {
  const sequence = [];
  for (let i = 0; i < length; i++) {
    sequence.push(Math.floor(Math.random() * range) + 1);
  }
  return sequence;
}

/**
 * Generate trap positions for pressure plate puzzles
 * @param {Number} plateCount - Number of plates
 * @param {Number} complexity - Puzzle complexity
 * @returns {Array} Trap positions
 */
function generateTraps(plateCount, complexity) {
  const trapCount = Math.min(plateCount - 1, Math.floor(plateCount * 0.3 * complexity));
  const traps = [];
  
  while (traps.length < trapCount) {
    const pos = Math.floor(Math.random() * plateCount) + 1;
    if (!traps.includes(pos) && pos !== 1) { // Don't put trap on first position
      traps.push(pos);
    }
  }
  
  return traps;
}

/**
 * Generate target positions for block puzzles
 * @param {Number} blockCount - Number of blocks
 * @returns {Array} Target positions
 */
function generatePositions(blockCount) {
  const positions = [];
  for (let i = 0; i < blockCount; i++) {
    positions.push({
      x: Math.floor(Math.random() * 3),
      y: Math.floor(Math.random() * 3)
    });
  }
  return positions;
}

/**
 * Generate reward based on puzzle difficulty
 * @param {Object} difficulty - Difficulty settings
 * @returns {Object} Reward configuration
 */
function generateReward(difficulty) {
  const baseRedOrbs = 100 * difficulty.complexity;
  
  return {
    redOrbs: baseRedOrbs + Math.floor(Math.random() * 50),
    experience: Math.floor(baseRedOrbs / 2),
    items: difficulty.complexity >= 3 ? ["Health Chest", "Phoenix Feather"] : ["Health Chest"]
  };
}

/**
 * Process a puzzle attempt
 * @param {Object} puzzle - Current puzzle state
 * @param {Array|Number} action - Player's action
 * @returns {Object} Updated puzzle state and result
 */
function processPuzzleAttempt(puzzle, action) {
  // Clone the puzzle to avoid direct modification
  const updatedPuzzle = JSON.parse(JSON.stringify(puzzle));
  let result = { success: false, message: "", completed: false };
  
  // Check if puzzle has timed out
  if (Date.now() - puzzle.startTime > puzzle.timeLimit) {
    result.message = "You've run out of time to solve this puzzle!";
    result.completed = true;
    return { puzzle: updatedPuzzle, result };
  }
  
  // Process based on puzzle type
  switch (puzzle.type) {
    case puzzleTypes.LEVER:
    case puzzleTypes.ROTATING_PILLAR:
    case puzzleTypes.STATUE_ALIGNMENT:
    case puzzleTypes.MIRROR_REFLECTION:
      // Update the current state with the action
      if (typeof action === 'object' && action.index !== undefined && action.value !== undefined) {
        updatedPuzzle.currentState[action.index] = action.value;
      }
      
      // Check if solution matches
      if (JSON.stringify(updatedPuzzle.currentState) === JSON.stringify(updatedPuzzle.solution)) {
        result.success = true;
        result.completed = true;
        result.message = "The mechanism activates! You've solved the puzzle!";
        updatedPuzzle.solved = true;
      } else {
        result.message = "The mechanism shifts, but nothing happens yet.";
      }
      break;
      
    case puzzleTypes.PRESSURE_PLATE:
      // Add the selected plate to the sequence
      if (typeof action === 'number') {
        updatedPuzzle.currentState.push(action);
        
        // Check if stepped on a trap
        if (updatedPuzzle.traps.includes(action)) {
          updatedPuzzle.attemptsLeft--;
          updatedPuzzle.currentState = [];
          result.message = "A trap activates! The plates reset. Attempts left: " + updatedPuzzle.attemptsLeft;
          
          if (updatedPuzzle.attemptsLeft <= 0) {
            result.completed = true;
            result.message = "You've triggered too many traps. The puzzle resets completely.";
          }
        } 
        // Check if the current sequence matches the solution so far
        else if (arraysMatchSoFar(updatedPuzzle.currentState, updatedPuzzle.solution)) {
          if (updatedPuzzle.currentState.length === updatedPuzzle.solution.length) {
            result.success = true;
            result.completed = true;
            result.message = "All plates activated in the correct sequence! The way forward opens.";
            updatedPuzzle.solved = true;
          } else {
            result.message = "The plate locks into place. It seems correct.";
          }
        } else {
          updatedPuzzle.attemptsLeft--;
          updatedPuzzle.currentState = [];
          result.message = "Wrong sequence! The plates reset. Attempts left: " + updatedPuzzle.attemptsLeft;
          
          if (updatedPuzzle.attemptsLeft <= 0) {
            result.completed = true;
            result.message = "You've made too many mistakes. The puzzle resets completely.";
          }
        }
      }
      break;
      
    case puzzleTypes.BLOCK_PUSHING:
      // Update block position
      if (typeof action === 'object' && action.blockIndex !== undefined && 
          action.position !== undefined && action.position.x !== undefined && action.position.y !== undefined) {
        updatedPuzzle.currentState[action.blockIndex] = action.position;
        
        // Check if all blocks are in correct positions
        let allCorrect = true;
        for (let i = 0; i < updatedPuzzle.blockCount; i++) {
          if (!updatedPuzzle.currentState[i] || 
              updatedPuzzle.currentState[i].x !== updatedPuzzle.solution[i].x || 
              updatedPuzzle.currentState[i].y !== updatedPuzzle.solution[i].y) {
            allCorrect = false;
            break;
          }
        }
        
        if (allCorrect) {
          result.success = true;
          result.completed = true;
          result.message = "All blocks are in position! The mechanism activates.";
          updatedPuzzle.solved = true;
        } else {
          result.message = "The block slides into position with a heavy thud.";
        }
      }
      break;
      
    case puzzleTypes.TIMED_CHALLENGE:
      // Activate a switch
      if (typeof action === 'number' && action >= 0 && action < updatedPuzzle.switchCount) {
        updatedPuzzle.currentState[action] = true;
        
        // Check if all switches are activated
        if (updatedPuzzle.currentState.every(state => state === true)) {
          result.success = true;
          result.completed = true;
          result.message = "All switches activated in time! The barrier dissipates.";
          updatedPuzzle.solved = true;
        } else {
          result.message = "Switch activated! Keep going before time runs out.";
        }
      }
      break;
      
    case puzzleTypes.SEQUENCE_ACTIVATION:
      // Add symbol to sequence
      if (typeof action === 'number') {
        updatedPuzzle.currentState.push(action);
        
        // Check if the current sequence matches the solution so far
        if (arraysMatchSoFar(updatedPuzzle.currentState, updatedPuzzle.solution)) {
          if (updatedPuzzle.currentState.length === updatedPuzzle.solution.length) {
            result.success = true;
            result.completed = true;
            result.message = "The correct sequence is entered! The ancient mechanism activates.";
            updatedPuzzle.solved = true;
          } else {
            result.message = "The symbol glows. It seems correct.";
          }
        } else {
          updatedPuzzle.attemptsLeft--;
          updatedPuzzle.currentState = [];
          result.message = "Wrong sequence! The symbols reset. Attempts left: " + updatedPuzzle.attemptsLeft;
          
          if (updatedPuzzle.attemptsLeft <= 0) {
            result.completed = true;
            result.message = "You've made too many mistakes. The puzzle resets completely.";
          }
        }
      }
      break;
  }
  
  return { puzzle: updatedPuzzle, result };
}

/**
 * Check if arrays match up to the length of the first array
 * @param {Array} arr1 - First array (typically current state)
 * @param {Array} arr2 - Second array (typically solution)
 * @returns {Boolean} Whether arrays match so far
 */
function arraysMatchSoFar(arr1, arr2) {
  for (let i = 0; i < arr1.length; i++) {
    if (arr1[i] !== arr2[i]) return false;
  }
  return true;
}

module.exports = {
  puzzleTypes,
  difficultyLevels,
  generatePuzzle,
  processPuzzleAttempt
};