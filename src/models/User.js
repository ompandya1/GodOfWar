const mongoose = require('mongoose');
const { DEFAULT_FILTER_SETTINGS } = require('../utils/contentFilter');

const UserSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    unique: true
  },
  username: {
    type: String,
    required: true
  },
  ageVerified: {
    type: Boolean,
    default: false
  },
  currentChapter: {
    type: String,
    default: 'chapter1'
  },
  currentLocation: {
    type: String,
    default: 'Temple of the Oracle'
  },
  completedLocations: [String],
  completedChapters: [String],
  health: {
    type: Number,
    default: 100
  },
  maxHealth: {
    type: Number,
    default: 100
  },
  experience: {
    type: Number,
    default: 0
  },
  level: {
    type: Number,
    default: 1
  },
  redOrbs: {
    type: Number,
    default: 0
  },
  inventory: [{
    itemId: String,
    quantity: Number
  }],
  equipment: {
    weapon: { type: String, default: 'blades_of_chaos' },
    armor: { type: String, default: 'none' },
    accessory: { type: String, default: 'none' }
  },
  skills: [String],
  inCombat: {
    type: Boolean,
    default: false
  },
  currentEnemy: {
    id: String,
    health: Number,
    maxHealth: Number,
    isBoss: { type: Boolean, default: false }
  },
  stats: {
    enemiesDefeated: { type: Number, default: 0 },
    bossesDefeated: { type: Number, default: 0 },
    damageDealt: { type: Number, default: 0 },
    damageTaken: { type: Number, default: 0 },
    itemsCollected: { type: Number, default: 0 },
    puzzlesSolved: { type: Number, default: 0 }
  },
  currentPuzzle: {
    puzzleId: String,
    puzzleType: String,
    difficulty: String,
    description: String,
    solution: mongoose.Schema.Types.Mixed,
    currentState: mongoose.Schema.Types.Mixed,
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 3 },
    timeLimit: { type: Number, default: 0 },
    startTime: { type: Date },
    completed: { type: Boolean, default: false },
    reward: {
      redOrbs: { type: Number, default: 0 },
      experience: { type: Number, default: 0 },
      item: { type: String }
    }
  },
  qteData: {
        enemyId: { type: String, default: null },
        experience: { type: Number, default: 0 },
        redOrbs: { type: Number, default: 0 },
        isBoss: { type: Boolean, default: false },
        location: { type: String, default: null },
        qteType: { type: String, default: null },
        environmentalQTE: { type: Boolean, default: false }
    },
    completedQTEs: { type: Array, default: [] },
  contentFilter: {
    contentRating: { type: String, default: DEFAULT_FILTER_SETTINGS.contentRating },
    categories: {
      violence: { type: Boolean, default: DEFAULT_FILTER_SETTINGS.categories.violence },
      gore: { type: Boolean, default: DEFAULT_FILTER_SETTINGS.categories.gore },
      language: { type: Boolean, default: DEFAULT_FILTER_SETTINGS.categories.language },
      nudity: { type: Boolean, default: DEFAULT_FILTER_SETTINGS.categories.nudity },
      adult_themes: { type: Boolean, default: DEFAULT_FILTER_SETTINGS.categories.adult_themes }
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);