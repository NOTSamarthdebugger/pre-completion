const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },
    dietaryPreference: {
      type: String,
      enum: ['vegetarian', 'non_vegetarian', 'vegan'],
      default: 'vegetarian',
    },
    shoppingMode: {
      type: String,
      enum: ['healthy', 'regular'],
      default: 'healthy',
    },
    monthlyBudget: {
      type: Number,
      default: 5000,
    },
    currency: {
      type: String,
      default: '₹',
    },
    notificationPreferences: {
      expiryAlerts: { type: Boolean, default: true },
      lowStockAlerts: { type: Boolean, default: true },
      aiRecommendations: { type: Boolean, default: true },
      spendingAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Encrypt password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
