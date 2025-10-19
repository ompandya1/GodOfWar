/**
 * Media Content Utility
 * Provides functions to generate and retrieve media content for game events
 */

// Collection of media URLs for different game events
const mediaUrls = {
  // Combat actions
  combat: {
    light_attack: [
      'https://media.giphy.com/media/3o7TKWpI0lgWSpU5IA/giphy.gif',
      'https://media.giphy.com/media/26BRzQS5HXcEWM7du/giphy.gif'
    ],
    heavy_attack: [
      'https://media.giphy.com/media/3ohhwfAa9rbXaZe86c/giphy.gif',
      'https://media.giphy.com/media/3o7TKVfu4rwyscasla/giphy.gif'
    ],
    magic: {
      poseidons_rage: 'https://media.giphy.com/media/xT0xeJpnrWC4XWblEk/giphy.gif',
      medusas_gaze: 'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif',
      zeus_fury: 'https://media.giphy.com/media/3o7TKSha51ATTx9KzC/giphy.gif',
      army_of_hades: 'https://media.giphy.com/media/3ohhwqB1ulPuqMGjMk/giphy.gif'
    },
    dodge: 'https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif',
    block: 'https://media.giphy.com/media/3o7TKMeCOV3oXSb5bq/giphy.gif',
    defeat: 'https://media.giphy.com/media/3o7TKr3nzbh5WgCFxe/giphy.gif',
    victory: 'https://media.giphy.com/media/3o7TKuAfCHifvPdcxG/giphy.gif'
  },
  
  // Story events
  story: {
    start: 'https://media.giphy.com/media/3o7TKPdUkkbCAVqWk0/giphy.gif',
    aegean_sea: 'https://media.giphy.com/media/3o7TKuylrX8kT7XhVS/giphy.gif',
    temple_oracle: 'https://media.giphy.com/media/3o7TKr3nzbh5WgCFxe/giphy.gif',
    desert_souls: 'https://media.giphy.com/media/3o7TKVhFwW3jWyXz8Y/giphy.gif',
    temple_pandora: 'https://media.giphy.com/media/3o7TKMf5HQQlZvhfUY/giphy.gif',
    underworld: 'https://media.giphy.com/media/3o7TKNcbfKa8QIeGDS/giphy.gif',
    final_battle: 'https://media.giphy.com/media/3o7TKWineS4SR95jFK/giphy.gif'
  },
  
  // Boss fights
  bosses: {
    hydra: 'https://media.giphy.com/media/3o7TKVfu4rwyscasla/giphy.gif',
    medusa: 'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif',
    minotaur: 'https://media.giphy.com/media/3o7TKSha51ATTx9KzC/giphy.gif',
    ares: 'https://media.giphy.com/media/3o7TKWineS4SR95jFK/giphy.gif'
  },
  
  // Items and upgrades
  items: {
    weapon_upgrade: 'https://media.giphy.com/media/3o7TKr3nzbh5WgCFxe/giphy.gif',
    magic_upgrade: 'https://media.giphy.com/media/3o7TKMeCOV3oXSb5bq/giphy.gif',
    health_upgrade: 'https://media.giphy.com/media/3o7TKuAfCHifvPdcxG/giphy.gif',
    key_item: 'https://media.giphy.com/media/3o7TKPdUkkbCAVqWk0/giphy.gif'
  }
};

/**
 * Get a random media URL for a specific combat action
 * @param {string} action - The combat action (light_attack, heavy_attack, etc.)
 * @param {string} magicType - Optional magic type for magic actions
 * @returns {string} URL to media content
 */
function getCombatMedia(action, magicType = null) {
  if (action === 'magic' && magicType && mediaUrls.combat.magic[magicType]) {
    return mediaUrls.combat.magic[magicType];
  }
  
  if (Array.isArray(mediaUrls.combat[action])) {
    const randomIndex = Math.floor(Math.random() * mediaUrls.combat[action].length);
    return mediaUrls.combat[action][randomIndex];
  }
  
  return mediaUrls.combat[action] || mediaUrls.combat.victory; // Default to victory if not found
}

/**
 * Get media URL for a story location
 * @param {string} location - The story location
 * @returns {string} URL to media content
 */
function getStoryMedia(location) {
  const formattedLocation = location.toLowerCase().replace(/\s+/g, '_');
  return mediaUrls.story[formattedLocation] || mediaUrls.story.start;
}

/**
 * Get media URL for a boss
 * @param {string} bossName - The boss name
 * @returns {string} URL to media content
 */
function getBossMedia(bossName) {
  const formattedName = bossName.toLowerCase();
  return mediaUrls.bosses[formattedName] || mediaUrls.combat.victory;
}

/**
 * Get media URL for an item or upgrade
 * @param {string} itemType - The item type (weapon_upgrade, magic_upgrade, etc.)
 * @returns {string} URL to media content
 */
function getItemMedia(itemType) {
  return mediaUrls.items[itemType] || mediaUrls.items.key_item;
}

module.exports = {
  getCombatMedia,
  getStoryMedia,
  getBossMedia,
  getItemMedia
};