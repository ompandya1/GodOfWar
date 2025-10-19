const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
  itemId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['weapon', 'magic', 'upgrade', 'collectible', 'key'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  stats: {
    damage: Number,
    defense: Number,
    health: Number
  },
  imageUrl: String,
  unlockRequirements: {
    chapter: Number,
    redOrbs: Number,
    level: Number
  }
});

module.exports = mongoose.model('Item', ItemSchema);