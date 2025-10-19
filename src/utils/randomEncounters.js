/**
 * Random Encounters System
 * Handles random enemy spawns during story progression
 */
const enemies = require('../data/enemies');

/**
 * Determines if a random encounter should occur
 * @param {Object} user - User object from database
 * @param {Object} location - Current location object
 * @returns {Boolean} Whether an encounter should occur
 */
function shouldTriggerEncounter(user, location) {
  // Higher chance in combat-heavy areas
  const baseChance = location.enemies.length > 2 ? 0.4 : 0.25;
  
  // Reduce chance if player recently had an encounter
  const recentEncounterModifier = user.lastEncounterTimestamp && 
    (Date.now() - user.lastEncounterTimestamp < 300000) ? 0.5 : 1;
    
  return Math.random() < (baseChance * recentEncounterModifier);
}

/**
 * Selects a random enemy appropriate for the current location and chapter
 * @param {Object} location - Current location object
 * @param {Number} chapterLevel - Current chapter level
 * @returns {Object} Selected enemy object
 */
function selectRandomEnemy(location, chapterLevel) {
  // Filter enemies by those available in the current location
  const availableEnemies = enemies.filter(enemy => 
    !enemy.isBoss && // Don't randomly spawn bosses
    location.enemies.includes(enemy.name) && 
    enemy.level <= chapterLevel + 1 // Don't spawn enemies too powerful
  );
  
  if (availableEnemies.length === 0) {
    // Fallback to basic enemies if none match criteria
    return enemies.find(e => e.name === "Undead Soldier");
  }
  
  return availableEnemies[Math.floor(Math.random() * availableEnemies.length)];
}

/**
 * Creates an encounter object with enemy and context
 * @param {Object} user - User object from database
 * @param {Object} location - Current location object
 * @param {Number} chapterLevel - Current chapter level
 * @returns {Object|null} Encounter object or null if no encounter
 */
function generateRandomEncounter(user, location, chapterLevel) {
  if (!shouldTriggerEncounter(user, location)) {
    return null;
  }
  
  const enemy = selectRandomEnemy(location, chapterLevel);
  
  // Generate encounter context
  const contexts = [
    `As you traverse through ${location.name}, a ${enemy.name} emerges from the shadows!`,
    `The ground trembles as a ${enemy.name} blocks your path in ${location.name}.`,
    `A ${enemy.name} ambushes you while exploring ${location.name}!`,
    `The sound of battle echoes as a ${enemy.name} charges toward you!`,
    `While searching ${location.name}, you disturb a ${enemy.name}!`
  ];
  
  return {
    enemy,
    context: contexts[Math.floor(Math.random() * contexts.length)],
    timestamp: Date.now()
  };
}

module.exports = {
  generateRandomEncounter
};