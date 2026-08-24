const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    item: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'Pantry',
    },
    quantity: {
      type: Number,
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
    reason: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['low_stock', 'expiry', 'pairing', 'healthy_alternative', 'meal', 'purchase_pattern'],
      default: 'low_stock',
    },
    status: {
      type: String,
      enum: ['shown', 'accepted', 'dismissed'],
      default: 'shown',
    },
    icon: {
      type: String,
      default: '🤖',
    },
    estimatedPrice: {
      type: Number,
      default: 60,
    },
    healthyAlternativeFor: {
      type: String,
    },
    pairsWith: {
      type: String,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days validity
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);
