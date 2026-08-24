const GroceryItem = require('../models/GroceryItem');
const PantryItem = require('../models/PantryItem');
const Purchase = require('../models/Purchase');
const Recommendation = require('../models/Recommendation');

// Standard default shelf life in days by category
const SHELF_LIFE_DAYS = {
  Dairy: 7,
  Vegetables: 5,
  Fruits: 6,
  Meat: 3,
  Eggs: 14,
  Grains: 90,
  Pantry: 120,
  Snacks: 45,
  Beverages: 30,
  Frozen: 60,
  Other: 14,
};

// @desc    Get all grocery items for user
// @route   GET /api/grocery
// @access  Private
const getGroceryItems = async (req, res, next) => {
  try {
    const items = await GroceryItem.find({ userId: req.user._id }).sort({
      purchased: 1, // unpurchased first
      createdAt: -1,
    });

    const pendingCount = items.filter((i) => !i.purchased).length;
    const purchasedCount = items.filter((i) => i.purchased).length;

    res.json({
      success: true,
      totalCount: items.length,
      pendingCount,
      purchasedCount,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to grocery list
// @route   POST /api/grocery
// @access  Private
const createGroceryItem = async (req, res, next) => {
  try {
    const { name, category, quantity, unit, priority, source, estimatedPrice, icon, note } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Please provide item name' });
    }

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
      Other: '🛒',
    };

    const item = await GroceryItem.create({
      userId: req.user._id,
      name,
      category: category || 'Pantry',
      quantity: Number(quantity) || 1,
      unit: unit || 'pieces',
      priority: priority || 'MEDIUM',
      source: source || 'MANUAL',
      estimatedPrice: Number(estimatedPrice) || 50,
      icon: icon || categoryIcons[category] || '🛒',
      note: note || '',
      purchased: false,
    });

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update grocery item
// @route   PUT /api/grocery/:id
// @access  Private
const updateGroceryItem = async (req, res, next) => {
  try {
    let item = await GroceryItem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Grocery item not found' });
    }

    const { name, category, quantity, unit, priority, estimatedPrice, note } = req.body;

    if (name) item.name = name;
    if (category) item.category = category;
    if (quantity !== undefined) item.quantity = Number(quantity);
    if (unit) item.unit = unit;
    if (priority) item.priority = priority;
    if (estimatedPrice !== undefined) item.estimatedPrice = Number(estimatedPrice);
    if (note !== undefined) item.note = note;

    await item.save();

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle purchased status
// @route   PATCH /api/grocery/:id/purchased
// @access  Private
const togglePurchased = async (req, res, next) => {
  try {
    let item = await GroceryItem.findOne({ _id: req.params.id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Grocery item not found' });
    }

    item.purchased = !item.purchased;
    await item.save();

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete grocery item
// @route   DELETE /api/grocery/:id
// @access  Private
const deleteGroceryItem = async (req, res, next) => {
  try {
    const item = await GroceryItem.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Grocery item not found' });
    }

    res.json({
      success: true,
      message: 'Item removed from grocery list',
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Complete shopping trip & sync to Pantry + Spending
// @route   POST /api/grocery/checkout-to-pantry
// @access  Private
const checkoutToPantry = async (req, res, next) => {
  try {
    // Find all purchased grocery items (or all items if specified)
    const { all } = req.body;
    let query = { userId: req.user._id };
    if (!all) {
      query.purchased = true;
    }

    const itemsToTransfer = await GroceryItem.find(query);

    if (itemsToTransfer.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No purchased grocery items found to transfer to pantry.',
      });
    }

    const now = new Date();
    const pantryUpdates = [];
    const purchaseRecords = [];

    for (const gItem of itemsToTransfer) {
      // 1. Calculate expiry date based on shelf life
      const shelfDays = SHELF_LIFE_DAYS[gItem.category] || 10;
      const expiryDate = new Date(now.getTime() + shelfDays * 24 * 60 * 60 * 1000);

      // 2. Check if item already exists in pantry
      let existingPantryItem = await PantryItem.findOne({
        userId: req.user._id,
        name: { $regex: new RegExp(`^${gItem.name.trim()}$`, 'i') },
      });

      if (existingPantryItem) {
        // Consolidate quantity & extend expiry
        existingPantryItem.quantity = parseFloat((existingPantryItem.quantity + gItem.quantity).toFixed(2));
        existingPantryItem.expiryDate = expiryDate;
        await existingPantryItem.save();
        pantryUpdates.push(existingPantryItem);
      } else {
        // Create new pantry item
        const newPantry = await PantryItem.create({
          userId: req.user._id,
          name: gItem.name,
          category: gItem.category,
          quantity: gItem.quantity,
          unit: gItem.unit,
          minimumQuantity: Math.max(1, Math.round(gItem.quantity * 0.5)),
          expiryDate,
          purchaseDate: now,
          icon: gItem.icon || '📦',
          price: gItem.estimatedPrice || 50,
        });
        pantryUpdates.push(newPantry);
      }

      // 3. Create purchase history entry for spending tracking
      purchaseRecords.push({
        userId: req.user._id,
        itemName: gItem.name,
        category: gItem.category,
        quantity: gItem.quantity,
        unit: gItem.unit,
        price: gItem.estimatedPrice || 50,
        purchaseDate: now,
        icon: gItem.icon || '🛍️',
      });
    }

    if (purchaseRecords.length > 0) {
      await Purchase.insertMany(purchaseRecords);
    }

    // 4. Remove transferred items from grocery list
    await GroceryItem.deleteMany({ _id: { $in: itemsToTransfer.map((i) => i._id) } });

    res.json({
      success: true,
      message: `Successfully transferred ${itemsToTransfer.length} items to your Pantry and recorded purchases!`,
      transferredCount: itemsToTransfer.length,
      pantryUpdates,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGroceryItems,
  createGroceryItem,
  updateGroceryItem,
  togglePurchased,
  deleteGroceryItem,
  checkoutToPantry,
};
