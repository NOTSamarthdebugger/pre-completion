const { getSpendingAnalytics } = require('../services/spendingService');
const Purchase = require('../models/Purchase');

// @desc    Get monthly spending summary, category charts, and insights
// @route   GET /api/spending
// @access  Private
const getSpendingData = async (req, res, next) => {
  try {
    const analytics = await getSpendingAnalytics(req.user._id);
    res.json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add manual purchase record
// @route   POST /api/spending/purchase
// @access  Private
const addPurchase = async (req, res, next) => {
  try {
    const { itemName, category, quantity, unit, price, purchaseDate, store, icon } = req.body;

    if (!itemName || price === undefined) {
      return res.status(400).json({ success: false, message: 'Please provide itemName and price' });
    }

    const purchase = await Purchase.create({
      userId: req.user._id,
      itemName,
      category: category || 'Pantry',
      quantity: Number(quantity) || 1,
      unit: unit || 'pieces',
      price: Number(price),
      purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
      store: store || 'Supermarket',
      icon: icon || '🛍️',
    });

    res.status(201).json({
      success: true,
      data: purchase,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSpendingData,
  addPurchase,
};
