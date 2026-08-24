const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['expiry', 'low_stock', 'ai_recommendation', 'spending', 'general'],
      default: 'general',
    },
    actionLink: {
      type: String,
      default: '/dashboard',
    },
    read: {
      type: Boolean,
      default: false,
    },
    icon: {
      type: String,
      default: '🔔',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
