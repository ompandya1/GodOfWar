const mongoose = require('mongoose');

const ChapterSchema = new mongoose.Schema({
  chapterId: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  locations: [{
    name: String,
    description: String,
    enemies: [String],
    items: [String],
    imageUrl: String
  }],
  bosses: [{
    name: String,
    health: Number,
    attacks: [String],
    weakness: String,
    imageUrl: String,
    adultContent: Boolean
  }],
  storyEvents: [{
    eventId: String,
    title: String,
    description: String,
    choices: [{
      choiceId: String,
      text: String,
      consequence: String
    }],
    imageUrl: String,
    adultContent: Boolean
  }],
  requiredLevel: {
    type: Number,
    default: 1
  },
  unlockRequirements: {
    previousChapter: Number,
    specialItems: [String]
  }
});

module.exports = mongoose.model('Chapter', ChapterSchema);