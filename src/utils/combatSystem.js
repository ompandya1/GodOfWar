/**
 * Enhanced Combat System for God of War Discord Bot
 * Handles combat mechanics, enemy AI, and attack patterns
 */

const mediaContent = require('./mediaContent');

// Enemy attack types
const ENEMY_ATTACK_TYPES = {
  LIGHT: 'light',
  HEAVY: 'heavy',
  SPECIAL: 'special',
  GRAB: 'grab',
  PROJECTILE: 'projectile',
  AOE: 'aoe' // Area of effect
};

// Combat status effects
const STATUS_EFFECTS = {
  STUN: 'stun',
  BURN: 'burn',
  FREEZE: 'freeze',
  BLEED: 'bleed',
  POISON: 'poison'
};

/**
 * Calculate player damage based on attack type and weapon stats
 * @param {Object} user - User object with stats and equipment
 * @param {String} attackType - Type of attack (light, heavy, magic)
 * @param {String} magicType - Type of magic if magic attack
 * @returns {Object} Damage info with amount and critical hit status
 */
function calculatePlayerDamage(user, attackType, magicType = null) {
  let baseDamage = 0;
  let criticalMultiplier = 1;
  let criticalChance = 0.05; // 5% base critical chance
  
  // Get active weapon
  const weapon = user.weapons.find(w => w.equipped) || user.weapons[0];
  
  // Calculate base damage based on attack type
  switch (attackType) {
    case 'light':
      baseDamage = weapon.lightAttackDamage || Math.floor(weapon.damage * 0.7);
      break;
    case 'heavy':
      baseDamage = weapon.heavyAttackDamage || Math.floor(weapon.damage * 1.2);
      criticalChance += 0.05; // Heavy attacks have higher crit chance
      break;
    case 'magic':
      // Find the magic ability
      const magic = user.magicAbilities.find(m => m.type === magicType) || 
                   user.magicAbilities.find(m => m.equipped);
      
      if (magic) {
        baseDamage = magic.damage;
        // Magic has special effects based on type
        if (magicType === 'zeus') criticalChance += 0.1;
        if (magicType === 'hades') baseDamage *= 1.15;
      } else {
        baseDamage = Math.floor(weapon.damage * 0.9);
      }
      break;
    default:
      baseDamage = weapon.damage;
  }
  
  // Apply level scaling
  baseDamage += Math.floor(user.level * 1.5);
  
  // Apply random variance (±10%)
  const variance = 0.9 + (Math.random() * 0.2);
  baseDamage = Math.floor(baseDamage * variance);
  
  // Check for critical hit
  const isCritical = Math.random() < criticalChance;
  if (isCritical) {
    criticalMultiplier = 1.5 + (user.level * 0.05); // Critical damage increases with level
  }
  
  // Calculate final damage
  const finalDamage = Math.floor(baseDamage * criticalMultiplier);
  
  return {
    damage: finalDamage,
    isCritical,
    statusEffect: getStatusEffectFromAttack(attackType, magicType)
  };
}

/**
 * Calculate enemy damage based on enemy stats and attack type
 * @param {Object} enemy - Enemy object with stats
 * @param {String} attackType - Type of enemy attack
 * @param {Number} playerLevel - Player's current level for scaling
 * @returns {Object} Damage info with amount and effect
 */
function calculateEnemyDamage(enemy, attackType, playerLevel) {
  let baseDamage = enemy.damage || 10;
  let damageMultiplier = 1;
  let statusEffectChance = 0;
  let statusEffect = null;
  
  // Adjust damage based on attack type
  switch (attackType) {
    case ENEMY_ATTACK_TYPES.LIGHT:
      damageMultiplier = 0.8;
      break;
    case ENEMY_ATTACK_TYPES.HEAVY:
      damageMultiplier = 1.3;
      break;
    case ENEMY_ATTACK_TYPES.SPECIAL:
      damageMultiplier = 1.5;
      statusEffectChance = 0.3;
      break;
    case ENEMY_ATTACK_TYPES.GRAB:
      damageMultiplier = 1.2;
      statusEffectChance = 0.2;
      break;
    case ENEMY_ATTACK_TYPES.PROJECTILE:
      damageMultiplier = 0.9;
      statusEffectChance = 0.15;
      break;
    case ENEMY_ATTACK_TYPES.AOE:
      damageMultiplier = 1.1;
      statusEffectChance = 0.25;
      break;
  }
  
  // Scale damage based on enemy level vs player level
  const levelDifference = (enemy.level || 1) - playerLevel;
  if (levelDifference > 0) {
    // Enemy is higher level than player
    damageMultiplier += (levelDifference * 0.1);
  } else if (levelDifference < 0) {
    // Enemy is lower level than player
    damageMultiplier = Math.max(0.5, damageMultiplier + (levelDifference * 0.05));
  }
  
  // Apply random variance (±15%)
  const variance = 0.85 + (Math.random() * 0.3);
  
  // Calculate final damage
  const finalDamage = Math.max(1, Math.floor(baseDamage * damageMultiplier * variance));
  
  // Determine if status effect is applied
  if (Math.random() < statusEffectChance) {
    statusEffect = getRandomStatusEffect(enemy.type);
  }
  
  return {
    damage: finalDamage,
    statusEffect
  };
}

/**
 * Determine enemy attack type based on enemy type and behavior pattern
 * @param {Object} enemy - Enemy object
 * @param {Number} playerHealth - Current player health percentage
 * @param {Boolean} isPlayerBlocking - Whether player is blocking
 * @returns {String} Attack type from ENEMY_ATTACK_TYPES
 */
function determineEnemyAttackType(enemy, playerHealth, isPlayerBlocking) {
  // Default weights for attack types
  let attackWeights = {
    [ENEMY_ATTACK_TYPES.LIGHT]: 40,
    [ENEMY_ATTACK_TYPES.HEAVY]: 25,
    [ENEMY_ATTACK_TYPES.SPECIAL]: 15,
    [ENEMY_ATTACK_TYPES.GRAB]: 10,
    [ENEMY_ATTACK_TYPES.PROJECTILE]: 5,
    [ENEMY_ATTACK_TYPES.AOE]: 5
  };
  
  // Adjust weights based on enemy type
  switch (enemy.type) {
    case 'melee':
      attackWeights[ENEMY_ATTACK_TYPES.LIGHT] += 10;
      attackWeights[ENEMY_ATTACK_TYPES.HEAVY] += 10;
      attackWeights[ENEMY_ATTACK_TYPES.PROJECTILE] -= 5;
      break;
    case 'ranged':
      attackWeights[ENEMY_ATTACK_TYPES.PROJECTILE] += 20;
      attackWeights[ENEMY_ATTACK_TYPES.LIGHT] -= 10;
      attackWeights[ENEMY_ATTACK_TYPES.GRAB] -= 5;
      break;
    case 'magic':
      attackWeights[ENEMY_ATTACK_TYPES.SPECIAL] += 15;
      attackWeights[ENEMY_ATTACK_TYPES.AOE] += 10;
      attackWeights[ENEMY_ATTACK_TYPES.LIGHT] -= 10;
      break;
    case 'boss':
      attackWeights[ENEMY_ATTACK_TYPES.SPECIAL] += 10;
      attackWeights[ENEMY_ATTACK_TYPES.HEAVY] += 10;
      attackWeights[ENEMY_ATTACK_TYPES.AOE] += 10;
      break;
  }
  
  // Adjust weights based on player health
  if (playerHealth < 30) {
    // Enemy gets more aggressive when player is low on health
    attackWeights[ENEMY_ATTACK_TYPES.HEAVY] += 15;
    attackWeights[ENEMY_ATTACK_TYPES.SPECIAL] += 10;
    attackWeights[ENEMY_ATTACK_TYPES.GRAB] += 5;
  }
  
  // Adjust weights if player is blocking
  if (isPlayerBlocking) {
    // Enemy tries to break block with grab or special attacks
    attackWeights[ENEMY_ATTACK_TYPES.GRAB] += 20;
    attackWeights[ENEMY_ATTACK_TYPES.SPECIAL] += 10;
    attackWeights[ENEMY_ATTACK_TYPES.LIGHT] -= 15;
  }
  
  // Convert weights to probability ranges
  const totalWeight = Object.values(attackWeights).reduce((sum, weight) => sum + weight, 0);
  let cumulativeWeight = 0;
  const weightRanges = {};
  
  for (const [attackType, weight] of Object.entries(attackWeights)) {
    const probability = weight / totalWeight;
    weightRanges[attackType] = {
      min: cumulativeWeight,
      max: cumulativeWeight + probability
    };
    cumulativeWeight += probability;
  }
  
  // Select attack type based on probability
  const random = Math.random();
  for (const [attackType, range] of Object.entries(weightRanges)) {
    if (random >= range.min && random < range.max) {
      return attackType;
    }
  }
  
  // Default to light attack if something goes wrong
  return ENEMY_ATTACK_TYPES.LIGHT;
}

/**
 * Get attack description based on enemy type and attack type
 * @param {Object} enemy - Enemy object
 * @param {String} attackType - Type of attack from ENEMY_ATTACK_TYPES
 * @returns {String} Description of the attack
 */
function getEnemyAttackDescription(enemy, attackType) {
  const attackDescriptions = {
    [ENEMY_ATTACK_TYPES.LIGHT]: [
      `${enemy.name} swings at you with a quick attack!`,
      `${enemy.name} lunges forward with a swift strike!`,
      `${enemy.name} attempts a quick jab at your torso!`
    ],
    [ENEMY_ATTACK_TYPES.HEAVY]: [
      `${enemy.name} winds up for a powerful blow!`,
      `${enemy.name} slams down with tremendous force!`,
      `${enemy.name} charges a devastating attack!`
    ],
    [ENEMY_ATTACK_TYPES.SPECIAL]: [
      `${enemy.name} channels a special attack, the air crackles with energy!`,
      `${enemy.name} performs a unique combat technique!`,
      `${enemy.name} unleashes its signature move!`
    ],
    [ENEMY_ATTACK_TYPES.GRAB]: [
      `${enemy.name} attempts to grab and throw you!`,
      `${enemy.name} reaches out to seize you in its grasp!`,
      `${enemy.name} tries to grapple you into submission!`
    ],
    [ENEMY_ATTACK_TYPES.PROJECTILE]: [
      `${enemy.name} hurls a projectile toward you!`,
      `${enemy.name} launches an attack from a distance!`,
      `${enemy.name} fires something directly at you!`
    ],
    [ENEMY_ATTACK_TYPES.AOE]: [
      `${enemy.name} slams the ground, creating a shockwave!`,
      `${enemy.name} unleashes an attack that affects the entire area!`,
      `${enemy.name} creates a zone of danger around itself!`
    ]
  };
  
  // Get random description for the attack type
  const descriptions = attackDescriptions[attackType] || attackDescriptions[ENEMY_ATTACK_TYPES.LIGHT];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

/**
 * Get status effect based on attack type and magic type
 * @param {String} attackType - Type of attack
 * @param {String} magicType - Type of magic if magic attack
 * @returns {String|null} Status effect or null
 */
function getStatusEffectFromAttack(attackType, magicType) {
  if (attackType === 'magic' && magicType) {
    switch (magicType) {
      case 'zeus': return STATUS_EFFECTS.STUN;
      case 'hades': return STATUS_EFFECTS.BURN;
      case 'poseidon': return STATUS_EFFECTS.FREEZE;
      case 'artemis': return STATUS_EFFECTS.BLEED;
      default: return null;
    }
  }
  
  return null;
}

/**
 * Get random status effect based on enemy type
 * @param {String} enemyType - Type of enemy
 * @returns {String} Status effect from STATUS_EFFECTS
 */
function getRandomStatusEffect(enemyType) {
  let possibleEffects = [];
  
  switch (enemyType) {
    case 'fire':
      possibleEffects = [STATUS_EFFECTS.BURN];
      break;
    case 'ice':
      possibleEffects = [STATUS_EFFECTS.FREEZE];
      break;
    case 'undead':
      possibleEffects = [STATUS_EFFECTS.POISON];
      break;
    case 'magic':
      possibleEffects = [STATUS_EFFECTS.STUN, STATUS_EFFECTS.BURN, STATUS_EFFECTS.FREEZE];
      break;
    case 'boss':
      possibleEffects = Object.values(STATUS_EFFECTS);
      break;
    default:
      possibleEffects = [STATUS_EFFECTS.STUN, STATUS_EFFECTS.BLEED];
  }
  
  return possibleEffects[Math.floor(Math.random() * possibleEffects.length)];
}

/**
 * Process combat round with player and enemy actions
 * @param {Object} user - User object with stats and equipment
 * @param {Object} enemy - Enemy object with stats
 * @param {String} playerAction - Player's action (attack, block, dodge)
 * @param {String} attackType - Type of attack if attacking
 * @param {String} magicType - Type of magic if using magic
 * @param {Boolean} isPlayerBlocking - Whether player was blocking
 * @returns {Object} Result of combat round
 */
function processCombatRound(user, enemy, playerAction, attackType, magicType, isPlayerBlocking) {
  // Determine enemy action
  const playerHealthPercent = (user.health / user.maxHealth) * 100;
  const enemyAttackType = determineEnemyAttackType(enemy, playerHealthPercent, isPlayerBlocking);
  const enemyAttackDescription = getEnemyAttackDescription(enemy, enemyAttackType);
  
  // Initialize result object
  const result = {
    playerDamageDealt: 0,
    enemyDamageDealt: 0,
    playerStatusEffect: null,
    enemyStatusEffect: null,
    isCritical: false,
    isPlayerDodged: false,
    isPlayerBlocked: false,
    isEnemyDodged: false,
    enemyAttackType,
    enemyAttackDescription,
    combatLog: []
  };
  
  // Process player action first
  if (playerAction === 'attack' || playerAction === 'magic') {
    // Calculate player damage
    const playerDamageResult = calculatePlayerDamage(user, attackType, magicType);
    
    // Check if enemy dodges (random chance based on enemy agility)
    const enemyDodgeChance = (enemy.agility || 5) * 0.02; // 2% per agility point
    result.isEnemyDodged = Math.random() < enemyDodgeChance;
    
    if (result.isEnemyDodged) {
      result.combatLog.push(`${enemy.name} dodges your ${attackType} attack!`);
    } else {
      // Apply damage to enemy
      result.playerDamageDealt = playerDamageResult.damage;
      result.isCritical = playerDamageResult.isCritical;
      result.enemyStatusEffect = playerDamageResult.statusEffect;
      
      // Add combat log entry
      if (result.isCritical) {
        result.combatLog.push(`You land a CRITICAL ${attackType} attack for ${result.playerDamageDealt} damage!`);
      } else {
        result.combatLog.push(`You hit with your ${attackType} attack for ${result.playerDamageDealt} damage.`);
      }
      
      // Add status effect log if applicable
      if (result.enemyStatusEffect) {
        result.combatLog.push(`Your attack inflicts ${result.enemyStatusEffect.toUpperCase()} on ${enemy.name}!`);
      }
    }
  } else if (playerAction === 'dodge') {
    // Increase dodge chance significantly
    result.isPlayerDodged = Math.random() < 0.8; // 80% dodge chance
    result.combatLog.push(`You attempt to dodge the incoming attack.`);
  } else if (playerAction === 'block') {
    // Set blocking status
    result.isPlayerBlocked = true;
    result.combatLog.push(`You raise your guard to block the incoming attack.`);
  }
  
  // Process enemy action
  if (!result.isPlayerDodged) {
    // Calculate enemy damage
    const enemyDamageResult = calculateEnemyDamage(enemy, enemyAttackType, user.level);
    
    // Add enemy attack description to combat log
    result.combatLog.push(enemyAttackDescription);
    
    if (result.isPlayerBlocked) {
      // Blocking reduces damage
      if (enemyAttackType === ENEMY_ATTACK_TYPES.GRAB) {
        // Grab attacks ignore blocking
        result.enemyDamageDealt = enemyDamageResult.damage;
        result.combatLog.push(`${enemy.name}'s grab attack breaks through your block for ${result.enemyDamageDealt} damage!`);
      } else {
        // Calculate reduced damage (25% of original)
        result.enemyDamageDealt = Math.floor(enemyDamageResult.damage * 0.25);
        result.combatLog.push(`You block the attack, reducing the damage to ${result.enemyDamageDealt}!`);
      }
    } else {
      // Full damage if not blocking or dodging
      result.enemyDamageDealt = enemyDamageResult.damage;
      result.combatLog.push(`${enemy.name}'s attack hits you for ${result.enemyDamageDealt} damage!`);
    }
    
    // Apply status effect if any
    result.playerStatusEffect = enemyDamageResult.statusEffect;
    if (result.playerStatusEffect) {
      result.combatLog.push(`You are afflicted with ${result.playerStatusEffect.toUpperCase()}!`);
    }
  } else {
    // Player successfully dodged
    result.combatLog.push(`You successfully dodge ${enemy.name}'s attack!`);
  }
  
  return result;
}

/**
 * Get media URL for enemy attack
 * @param {String} enemyType - Type of enemy
 * @param {String} attackType - Type of attack
 * @returns {String} URL to media content
 */
function getEnemyAttackMedia(enemyType, attackType) {
  return mediaContent.getCombatMedia(`enemy_${attackType}`, enemyType) || 
         mediaContent.getCombatMedia('enemy_attack');
}

/**
 * Apply status effects to player or enemy
 * @param {Object} target - Target object (user or enemy)
 * @param {String} statusEffect - Status effect to apply
 * @returns {Object} Updated target with applied effects
 */
function applyStatusEffect(target, statusEffect) {
  const updatedTarget = { ...target };
  
  switch (statusEffect) {
    case STATUS_EFFECTS.STUN:
      updatedTarget.stunned = true;
      updatedTarget.stunDuration = 1; // 1 round
      break;
    case STATUS_EFFECTS.BURN:
      updatedTarget.burning = true;
      updatedTarget.burnDamage = Math.floor(target.maxHealth * 0.05); // 5% max health per round
      updatedTarget.burnDuration = 3; // 3 rounds
      break;
    case STATUS_EFFECTS.FREEZE:
      updatedTarget.frozen = true;
      updatedTarget.freezeDuration = 2; // 2 rounds
      updatedTarget.agilityReduction = 0.5; // 50% agility reduction
      break;
    case STATUS_EFFECTS.BLEED:
      updatedTarget.bleeding = true;
      updatedTarget.bleedDamage = Math.floor(target.maxHealth * 0.03); // 3% max health per round
      updatedTarget.bleedDuration = 4; // 4 rounds
      break;
    case STATUS_EFFECTS.POISON:
      updatedTarget.poisoned = true;
      updatedTarget.poisonDamage = Math.floor(target.maxHealth * 0.04); // 4% max health per round
      updatedTarget.poisonDuration = 3; // 3 rounds
      break;
  }
  
  return updatedTarget;
}

module.exports = {
  ENEMY_ATTACK_TYPES,
  STATUS_EFFECTS,
  calculatePlayerDamage,
  calculateEnemyDamage,
  determineEnemyAttackType,
  getEnemyAttackDescription,
  processCombatRound,
  getEnemyAttackMedia,
  applyStatusEffect
};