const PantryItem = require('../models/PantryItem');
const { getDaysUntilExpiry, getExpiryBadgeInfo } = require('../utils/dateUtils');
const { getPantrySummary } = require('../services/inventoryService');
const { getExpiringPantryItems } = require('../services/expiryService');

// @desc    Get all pantry items with dynamic expiry calculation
// @route   GET /api/pantry
// @access  Private
const getPantryItems = async (req, res, next) => {
  try {
    const { category, search, sort } = req.query;
    let query = { userId: req.user._id };

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    let items = await PantryItem.find(query);

    let enriched = items.map((item) => {
      const badgeInfo = getExpiryBadgeInfo(item.expiryDate);
      const isLowStock = item.quantity <= item.minimumQuantity;
      return {
        ...item.toObject(),
        daysUntilExpiry: badgeInfo.days,
        expiryStatus: badgeInfo.status,
        expiryLabel: badgeInfo.label,
        isLowStock,
      };
    });

    // Handle sort
    if (sort === 'expiry') {
      enriched.sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);
    } else if (sort === 'quantity') {
      enriched.sort((a, b) => a.quantity - b.quantity);
    } else if (sort === 'name') {
      enriched.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get pantry summary dashboard statistics
// @route   GET /api/pantry/summary
// @access  Private
const getSummary = async (req, res, next) => {
  try {
    const summary = await getPantrySummary(req.user._id);
    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get items expiring soon
// @route   GET /api/pantry/expiring
// @access  Private
const getExpiring = async (req, res, next) => {
  try {
    const items = await getExpiringPantryItems(req.user._id, 4);
    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock items
// @route   GET /api/pantry/low-stock
// @access  Private
const getLowStock = async (req, res, next) => {
  try {
    const items = await PantryItem.find({ userId: req.user._id });
    const lowStock = items
      .filter((i) => i.quantity <= i.minimumQuantity)
      .map((item) => {
        const badgeInfo = getExpiryBadgeInfo(item.expiryDate);
        return {
          ...item.toObject(),
          daysUntilExpiry: badgeInfo.days,
          expiryStatus: badgeInfo.status,
          expiryLabel: badgeInfo.label,
          isLowStock: true,
        };
      });

    res.json({
      success: true,
      count: lowStock.length,
      data: lowStock,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new pantry item
// @route   POST /api/pantry
// @access  Private
const createPantryItem = async (req, res, next) => {
  try {
    const { name, category, quantity, unit, minimumQuantity, expiryDate, purchaseDate, icon, price } = req.body;

    if (!name || !expiryDate) {
      return res.status(400).json({ success: false, message: 'Please provide item name and expiry date' });
    }

    // Default icon helper if none
    const categoryIcons = {
      Vegetables: '🥬',
      Fruits: '🍎',
      Dairy: '🥛',
      Meat: '🥩',
      Eggs: '🥚',
      Grains: '🌾',
      Pantry: '🥫',
      Snacks: '🍪',
      Beverages: '🥤',
      Frozen: '🧊',
      Other: '📦',
    };

    const item = await PantryItem.create({
      userId: req.user._id,
      name,
      category: category || 'Pantry',
      quantity: Number(quantity) || 1,
      unit: unit || 'pieces',
      minimumQuantity: Number(minimumQuantity) || 1,
      expiryDate: new Date(expiryDate),
      purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
      icon: icon || categoryIcons[category] || '📦',
      price: Number(price) || 0,
    });

    const badgeInfo = getExpiryBadgeInfo(item.expiryDate);

    res.status(201).json({
      success: true,
      data: {
        ...item.toObject(),
        daysUntilExpiry: badgeInfo.days,
        expiryStatus: badgeInfo.status,
        expiryLabel: badgeInfo.label,
        isLowStock: item.quantity <= item.minimumQuantity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update pantry item
// @route   PUT /api/pantry/:id
// @access  Private
const updatePantryItem = async (req, res, next) => {
  try {
    let item = await PantryItem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Pantry item not found' });
    }

    const { name, category, quantity, unit, minimumQuantity, expiryDate, icon, price } = req.body;

    if (name) item.name = name;
    if (category) item.category = category;
    if (quantity !== undefined) item.quantity = Number(quantity);
    if (unit) item.unit = unit;
    if (minimumQuantity !== undefined) item.minimumQuantity = Number(minimumQuantity);
    if (expiryDate) item.expiryDate = new Date(expiryDate);
    if (icon) item.icon = icon;
    if (price !== undefined) item.price = Number(price);

    await item.save();

    const badgeInfo = getExpiryBadgeInfo(item.expiryDate);

    res.json({
      success: true,
      data: {
        ...item.toObject(),
        daysUntilExpiry: badgeInfo.days,
        expiryStatus: badgeInfo.status,
        expiryLabel: badgeInfo.label,
        isLowStock: item.quantity <= item.minimumQuantity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Adjust quantity (+/-)
// @route   PATCH /api/pantry/:id/quantity
// @access  Private
const adjustQuantity = async (req, res, next) => {
  try {
    const { delta } = req.body; // e.g. +1 or -1 or -0.5
    let item = await PantryItem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Pantry item not found' });
    }

    const newQty = Math.max(0, parseFloat((item.quantity + (Number(delta) || 0)).toFixed(2)));
    item.quantity = newQty;
    await item.save();

    const badgeInfo = getExpiryBadgeInfo(item.expiryDate);

    res.json({
      success: true,
      data: {
        ...item.toObject(),
        daysUntilExpiry: badgeInfo.days,
        expiryStatus: badgeInfo.status,
        expiryLabel: badgeInfo.label,
        isLowStock: item.quantity <= item.minimumQuantity,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete pantry item
// @route   DELETE /api/pantry/:id
// @access  Private
const deletePantryItem = async (req, res, next) => {
  try {
    const item = await PantryItem.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Pantry item not found' });
    }

    res.json({
      success: true,
      message: 'Item deleted successfully',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPantryItems,
  getSummary,
  getExpiring,
  getLowStock,
  createPantryItem,
  updatePantryItem,
  adjustQuantity,
  deletePantryItem,
};
