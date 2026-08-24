const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    prepTime: {
      type: String,
      default: '15 mins',
    },
    cookTime: {
      type: String,
      default: '20 mins',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Easy',
    },
    servings: {
      type: Number,
      default: 2,
    },
    calories: {
      type: Number,
      default: 350,
    },
    icon: {
      type: String,
      default: '🍳',
    },
    availableIngredients: [
      {
        type: String,
      },
    ],
    missingIngredients: [
      {
        name: { type: String, required: true },
        quantity: { type: Number, default: 1 },
        unit: { type: String, default: 'unit' },
        estimatedPrice: { type: Number, default: 40 },
        category: { type: String, default: 'Pantry' },
      },
    ],
    instructions: [
      {
        type: String,
      },
    ],
    expiringItemsUsed: [
      {
        type: String,
      },
    ],
    isWasteReduction: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recipe', recipeSchema);
