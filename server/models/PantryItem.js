const mongoose = require('mongoose');

const pantryItemSchema = new mongoose.Schema(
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
      required: [true, 'Please provide a category'],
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
      required: [true, 'Please provide quantity'],
      min: 0,
      default: 1,
    },
    unit: {
      type: String,
      default: 'pieces',
      trim: true,
    },
    minimumQuantity: {
      type: Number,
      default: 1,
      min: 0,
    },
    expiryDate: {
      type: Date,
      required: [true, 'Please provide an expiry date'],
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    icon: {
      type: String,
      default: '📦',
    },
    image: {
      type: String,
    },
    price: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for isLowStock
pantryItemSchema.virtual('isLowStock').get(function () {
  return this.quantity <= this.minimumQuantity;
});

module.exports = mongoose.model('PantryItem', pantryItemSchema);
