const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      default: 'Pantry',
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
    },
    unit: {
      type: String,
      default: 'pieces',
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    store: {
      type: String,
      default: 'Supermarket',
    },
    icon: {
      type: String,
      default: '🛍️',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Purchase', purchaseSchema);
