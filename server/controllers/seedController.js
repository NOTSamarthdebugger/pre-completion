const PantryItem = require('../models/PantryItem');
const GroceryItem = require('../models/GroceryItem');
const Purchase = require('../models/Purchase');
const Recommendation = require('../models/Recommendation');
const Notification = require('../models/Notification');
const { generateRecommendations } = require('../services/aiRecommendationService');

// @desc    Seed sample data for current user
// @route   POST /api/seed
// @access  Private
const seedUserData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Helper for relative dates
    const addDays = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
    const subDays = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

    // 2. Realistic Pantry Items
    const samplePantry = [
      {
        userId,
        name: 'Fresh Cow Milk',
        category: 'Dairy',
        quantity: 0.3,
        unit: 'liter',
        minimumQuantity: 1, // Running Low!
        expiryDate: addDays(1), // Expires Tomorrow!
        purchaseDate: subDays(5),
        icon: '🥛',
        price: 65,
      },
      {
        userId,
        name: 'Organic Spinach',
        category: 'Vegetables',
        quantity: 1,
        unit: 'bunch',
        minimumQuantity: 1,
        expiryDate: addDays(2), // Expiring in 2 days!
        purchaseDate: subDays(3),
        icon: '🥬',
        price: 35,
      },
      {
        userId,
        name: 'Farm Fresh Eggs',
        category: 'Eggs',
        quantity: 2,
        unit: 'pieces',
        minimumQuantity: 6, // Running Low!
        expiryDate: addDays(8), // Safe
        purchaseDate: subDays(4),
        icon: '🥚',
        price: 50,
      },
      {
        userId,
        name: 'Whole Wheat Bread',
        category: 'Grains',
        quantity: 1,
        unit: 'packet',
        minimumQuantity: 1,
        expiryDate: addDays(3), // Expiring in 3 days!
        purchaseDate: subDays(2),
        icon: '🍞',
        price: 45,
      },
      {
        userId,
        name: 'Royal Basmati Rice',
        category: 'Grains',
        quantity: 3.5,
        unit: 'kg',
        minimumQuantity: 1,
        expiryDate: addDays(180), // Safe
        purchaseDate: subDays(20),
        icon: '🍚',
        price: 320,
      },
      {
        userId,
        name: 'Rolled Oats',
        category: 'Grains',
        quantity: 1,
        unit: 'packet',
        minimumQuantity: 0.5,
        expiryDate: addDays(90), // Safe
        purchaseDate: subDays(15),
        icon: '🌾',
        price: 95,
      },
      {
        userId,
        name: 'Ripe Bananas',
        category: 'Fruits',
        quantity: 4,
        unit: 'pieces',
        minimumQuantity: 2,
        expiryDate: addDays(3), // Expiring soon
        purchaseDate: subDays(2),
        icon: '🍌',
        price: 40,
      },
      {
        userId,
        name: 'Cheddar Cheese Block',
        category: 'Dairy',
        quantity: 200,
        unit: 'g',
        minimumQuantity: 100,
        expiryDate: addDays(25),
        purchaseDate: subDays(5),
        icon: '🧀',
        price: 160,
      },
      {
        userId,
        name: 'Greek Yogurt',
        category: 'Dairy',
        quantity: 400,
        unit: 'g',
        minimumQuantity: 200,
        expiryDate: addDays(6),
        purchaseDate: subDays(2),
        icon: '🥣',
        price: 90,
      },
      {
        userId,
        name: 'Red Tomatoes',
        category: 'Vegetables',
        quantity: 0.4,
        unit: 'kg',
        minimumQuantity: 1, // Running low
        expiryDate: addDays(4),
        purchaseDate: subDays(3),
        icon: '🍅',
        price: 30,
      },
      {
        userId,
        name: 'Garlic Bulbs',
        category: 'Vegetables',
        quantity: 3,
        unit: 'bulbs',
        minimumQuantity: 1,
        expiryDate: addDays(30),
        purchaseDate: subDays(10),
        icon: '🧄',
        price: 40,
      },
      {
        userId,
        name: 'Extra Virgin Olive Oil',
        category: 'Pantry',
        quantity: 0.8,
        unit: 'liter',
        minimumQuantity: 0.2,
        expiryDate: addDays(240),
        purchaseDate: subDays(30),
        icon: '🫒',
        price: 450,
      },
    ];

    // 3. Sample Grocery List Items
    const sampleGrocery = [
      {
        userId,
        name: 'Fresh Cow Milk',
        category: 'Dairy',
        quantity: 1,
        unit: 'liter',
        priority: 'HIGH',
        source: 'LOW_STOCK',
        purchased: false,
        estimatedPrice: 65,
        icon: '🥛',
        note: 'Pantry stock is below threshold',
      },
      {
        userId,
        name: 'Farm Fresh Eggs',
        category: 'Eggs',
        quantity: 12,
        unit: 'pieces',
        priority: 'HIGH',
        source: 'LOW_STOCK',
        purchased: false,
        estimatedPrice: 95,
        icon: '🥚',
        note: 'Only 2 eggs remaining',
      },
      {
        userId,
        name: 'Almond Butter',
        category: 'Pantry',
        quantity: 1,
        unit: 'jar',
        priority: 'MEDIUM',
        source: 'MANUAL',
        purchased: true,
        estimatedPrice: 220,
        icon: '🥜',
        note: 'High-protein breakfast spread',
      },
      {
        userId,
        name: 'Organic Avocados',
        category: 'Fruits',
        quantity: 2,
        unit: 'pieces',
        priority: 'LOW',
        source: 'AI_RECOMMENDATION',
        purchased: false,
        estimatedPrice: 140,
        icon: '🥑',
        note: 'Healthy fats for salad & toast',
      },
    ];

    // 4. Sample Purchases for current and last month (Spending analytics)
    const samplePurchases = [
      // Current Month
      { userId, itemName: 'Milk & Dairy', category: 'Dairy', price: 620, quantity: 4, unit: 'liters', purchaseDate: subDays(3), icon: '🥛' },
      { userId, itemName: 'Organic Vegetables', category: 'Vegetables', price: 850, quantity: 5, unit: 'kg', purchaseDate: subDays(6), icon: '🥬' },
      { userId, itemName: 'Fresh Seasonal Fruits', category: 'Fruits', price: 510, quantity: 3, unit: 'kg', purchaseDate: subDays(10), icon: '🍎' },
      { userId, itemName: 'Grains & Pasta', category: 'Grains', price: 700, quantity: 4, unit: 'kg', purchaseDate: subDays(14), icon: '🌾' },
      { userId, itemName: 'Artisanal Makhana & Nuts', category: 'Snacks', price: 700, quantity: 3, unit: 'packets', purchaseDate: subDays(7), icon: '🍪' },
      { userId, itemName: 'Olive Oil & Spices', category: 'Pantry', price: 900, quantity: 2, unit: 'bottles', purchaseDate: subDays(18), icon: '🥫' },

      // Previous Month
      { userId, itemName: 'Last Month Dairy', category: 'Dairy', price: 580, quantity: 4, unit: 'liters', purchaseDate: subDays(35), icon: '🥛' },
      { userId, itemName: 'Last Month Veggies', category: 'Vegetables', price: 920, quantity: 6, unit: 'kg', purchaseDate: subDays(40), icon: '🥬' },
      { userId, itemName: 'Last Month Snacks', category: 'Snacks', price: 520, quantity: 2, unit: 'packets', purchaseDate: subDays(45), icon: '🍪' },
      { userId, itemName: 'Last Month Grains', category: 'Grains', price: 650, quantity: 3, unit: 'kg', purchaseDate: subDays(48), icon: '🌾' },
    ];

    // 5. Sample Notifications
    const sampleNotifications = [
      {
        userId,
        title: 'Fresh Cow Milk expires tomorrow',
        message: 'Your 0.3L milk expires in 1 day. Check AI recipe suggestions for quick use ideas.',
        type: 'expiry',
        actionLink: '/ai',
        icon: '⚠️',
        read: false,
      },
      {
        userId,
        title: 'Farm Fresh Eggs are running low',
        message: 'Only 2 eggs remaining in pantry (minimum threshold: 6). Added to recommendation queue.',
        type: 'low_stock',
        actionLink: '/pantry',
        icon: '📉',
        read: false,
      },
      {
        userId,
        title: 'New AI Recipe Match: French Toast',
        message: 'CartMind matched French Toast using your expiring Milk, Bread, and Eggs!',
        type: 'ai_recommendation',
        actionLink: '/ai',
        icon: '🤖',
        read: false,
      },
      {
        userId,
        title: '85% Monthly Budget Used',
        message: 'You have spent ₹4,280 of your ₹5,000 monthly grocery budget.',
        type: 'spending',
        actionLink: '/spending',
        icon: '💰',
        read: true,
      },
    ];

    // 6. Validate every sample document BEFORE clearing existing data, so a
    //    schema mismatch can never wipe the user's real data.
    await Promise.all([
      ...samplePantry.map((d) => new PantryItem(d).validate()),
      ...sampleGrocery.map((d) => new GroceryItem(d).validate()),
      ...samplePurchases.map((d) => new Purchase(d).validate()),
      ...sampleNotifications.map((d) => new Notification(d).validate()),
    ]);

    // 7. Clear existing user data only after all samples are valid
    await PantryItem.deleteMany({ userId });
    await GroceryItem.deleteMany({ userId });
    await Purchase.deleteMany({ userId });
    await Recommendation.deleteMany({ userId });
    await Notification.deleteMany({ userId });

    // 8. Insert demo data & generate fresh AI recommendations
    await PantryItem.insertMany(samplePantry);
    await GroceryItem.insertMany(sampleGrocery);
    await Purchase.insertMany(samplePurchases);
    await Notification.insertMany(sampleNotifications);

    const recs = await generateRecommendations(userId);

    res.json({
      success: true,
      message: 'Demo pantry, groceries, spending analytics, and AI recommendations seeded successfully!',
      pantryCount: samplePantry.length,
      groceryCount: sampleGrocery.length,
      purchaseCount: samplePurchases.length,
      recommendationCount: recs.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { seedUserData };
