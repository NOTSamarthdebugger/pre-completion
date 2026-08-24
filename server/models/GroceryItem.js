const mongoose = require('mongoose');

const groceryItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide item name'],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Vegetables',
        'Fruits',
        'Dairy',
        'Meat',
        'Eggs',
        'Grains',
        'Pantry',
        'Snacks',
        'Beverages',
        'Frozen',
        'Other',
      ],
      default: 'Pantry',
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.1,
      default: 1,
    },
    unit: {
      type: String,
      default: 'pieces',
    },
    priority: {
      type: String,
      enum: ['HIGH', 'MEDIUM', 'LOW'],
      default: 'MEDIUM',
    },
    source: {
      type: String,
      enum: ['MANUAL', 'AI_RECOMMENDATION', 'LOW_STOCK', 'EXPIRY_REPLACEMENT', 'SMART_PAIRING', 'HEALTHY_ALT'],
      default: 'MANUAL',
    },
    purchased: {
      type: Boolean,
      default: false,
    },
    estimatedPrice: {
      type: Number,
      default: 50,
    },
    icon: {
      type: String,
      default: '🛒',
    },
    note: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GroceryItem', groceryItemSchema);
