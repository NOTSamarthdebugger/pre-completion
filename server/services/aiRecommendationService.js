const User = require('../models/User');
const PantryItem = require('../models/PantryItem');
const GroceryItem = require('../models/GroceryItem');
const Purchase = require('../models/Purchase');
const Recommendation = require('../models/Recommendation');
const { getDaysUntilExpiry, getExpiryStatus } = require('../utils/dateUtils');

// Smart pairing database
const PAIRING_DATABASE = {
  bread: [
    { name: 'Butter', category: 'Dairy', icon: '🧈', quantity: 1, unit: 'packet', price: 60 },
    { name: 'Eggs', category: 'Eggs', icon: '🥚', quantity: 6, unit: 'pieces', price: 50 },
    { name: 'Milk', category: 'Dairy', icon: '🥛', quantity: 1, unit: 'liter', price: 65 },
    { name: 'Fruit Jam', category: 'Pantry', icon: '🍓', quantity: 1, unit: 'jar', price: 90 },
  ],
  pasta: [
    { name: 'Tomato Sauce', category: 'Pantry', icon: '🍅', quantity: 1, unit: 'jar', price: 85 },
    { name: 'Parmesan Cheese', category: 'Dairy', icon: '🧀', quantity: 100, unit: 'g', price: 120 },
    { name: 'Garlic', category: 'Vegetables', icon: '🧄', quantity: 1, unit: 'bulb', price: 20 },
    { name: 'Dried Oregano', category: 'Pantry', icon: '🌿', quantity: 1, unit: 'bottle', price: 45 },
  ],
  coffee: [
    { name: 'Milk', category: 'Dairy', icon: '🥛', quantity: 1, unit: 'liter', price: 65 },
    { name: 'Brown Sugar', category: 'Pantry', icon: '🌾', quantity: 500, unit: 'g', price: 50 },
    { name: 'Oat Milk', category: 'Dairy', icon: '🥛', quantity: 1, unit: 'liter', price: 140 },
  ],
  cereal: [
    { name: 'Milk', category: 'Dairy', icon: '🥛', quantity: 1, unit: 'liter', price: 65 },
    { name: 'Bananas', category: 'Fruits', icon: '🍌', quantity: 6, unit: 'pieces', price: 40 },
    { name: 'Almonds', category: 'Snacks', icon: '🥜', quantity: 200, unit: 'g', price: 180 },
  ],
  rice: [
    { name: 'Lentils (Dal)', category: 'Grains', icon: '🍲', quantity: 1, unit: 'kg', price: 110 },
    { name: 'Ghee', category: 'Dairy', icon: '🧈', quantity: 500, unit: 'ml', price: 320 },
    { name: 'Cumin Seeds', category: 'Pantry', icon: '🌿', quantity: 100, unit: 'g', price: 40 },
  ],
};

// Healthy Alternative mappings
const HEALTHY_ALTERNATIVES_MAP = {
  'white bread': {
    alternative: 'Whole Wheat Bread',
    category: 'Grains',
    icon: '🍞',
    reason: 'Provides 3x more dietary fiber and complex carbohydrates for sustained energy.',
  },
  'potato chips': {
    alternative: 'Roasted Almonds & Makhana',
    category: 'Snacks',
    icon: '🥜',
    reason: 'Packed with magnesium, healthy fats, and zero trans-fat compared to fried chips.',
  },
  'soda': {
    alternative: 'Sparkling Coconut Water',
    category: 'Beverages',
    icon: '🥥',
    reason: 'Natural hydration with essential electrolytes and zero refined high-fructose corn syrup.',
  },
  'mayonnaise': {
    alternative: 'Greek Yogurt Dip',
    category: 'Dairy',
    icon: '🥣',
    reason: 'Higher in protein with 80% fewer saturated calories.',
  },
  'white pasta': {
    alternative: 'Whole Wheat / Quinoa Pasta',
    category: 'Grains',
    icon: '🌾',
    reason: 'Lower glycemic index and higher micronutrient density.',
  },
  'refined sugar': {
    alternative: 'Raw Honey / Jaggery',
    category: 'Pantry',
    icon: '🍯',
    reason: 'Natural sweetener preserving trace minerals like iron and antioxidants.',
  },
};

// Non-vegetarian keywords for dietary restriction filtering
const NON_VEG_KEYWORDS = ['chicken', 'meat', 'beef', 'pork', 'fish', 'prawns', 'bacon', 'turkey', 'lamb', 'seafood'];
const NON_VEGAN_KEYWORDS = [...NON_VEG_KEYWORDS, 'milk', 'cheese', 'yogurt', 'butter', 'ghee', 'eggs', 'egg', 'honey'];

// Explicit priority ordering — a plain alphabetical string sort would
// incorrectly order HIGH < LOW < MEDIUM.
const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 };

const sortRecommendationsByPriority = (recs) =>
  [...recs].sort(
    (a, b) =>
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      new Date(b.createdAt) - new Date(a.createdAt)
  );

const isDietaryCompatible = (itemName, dietaryPreference) => {
  const name = itemName.toLowerCase();
  if (dietaryPreference === 'vegetarian') {
    return !NON_VEG_KEYWORDS.some((kw) => name.includes(kw));
  }
  if (dietaryPreference === 'vegan') {
    return !NON_VEGAN_KEYWORDS.some((kw) => name.includes(kw));
  }
  return true;
};

/**
 * Main AI recommendation generation service
 */
const generateRecommendations = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  const pantryItems = await PantryItem.find({ userId });
  const groceryItems = await GroceryItem.find({ userId });
  const purchaseHistory = await Purchase.find({ userId }).sort({ purchaseDate: -1 });

  const existingGroceryNames = new Set(groceryItems.map((g) => g.name.toLowerCase()));

  // 1. Detect Low-Stock items
  const lowStockItems = pantryItems.filter((item) => item.quantity <= item.minimumQuantity);

  // 2. Detect Expiring Soon items
  const expiringItems = pantryItems.filter((item) => {
    const days = getDaysUntilExpiry(item.expiryDate);
    return days >= 0 && days <= 3;
  });

  const generatedList = [];

  // A. Low Stock Recommendations (Highest Priority)
  lowStockItems.forEach((pItem) => {
    if (!existingGroceryNames.has(pItem.name.toLowerCase())) {
      if (isDietaryCompatible(pItem.name, user.dietaryPreference)) {
        generatedList.push({
          userId,
          item: pItem.name,
          category: pItem.category,
          quantity: Math.max(1, pItem.minimumQuantity * 2 - pItem.quantity),
          unit: pItem.unit,
          priority: 'HIGH',
          reason: `Your stock of ${pItem.name} (${pItem.quantity} ${pItem.unit}) is at or below your minimum threshold (${pItem.minimumQuantity} ${pItem.unit}).`,
          type: 'low_stock',
          icon: pItem.icon || '🥛',
          estimatedPrice: pItem.price || 65,
          status: 'shown',
        });
      }
    }
  });

  // B. Expiry-Based Pairings & Complements
  expiringItems.forEach((expItem) => {
    const nameLower = expItem.name.toLowerCase();
    if (nameLower.includes('bread')) {
      if (!existingGroceryNames.has('eggs') && isDietaryCompatible('Eggs', user.dietaryPreference)) {
        generatedList.push({
          userId,
          item: 'Eggs',
          category: 'Eggs',
          quantity: 6,
          unit: 'pieces',
          priority: 'HIGH',
          reason: `Your bread expires in ${getDaysUntilExpiry(expItem.expiryDate)} days. Pairing with eggs lets you make French toast before it spoils.`,
          type: 'expiry',
          icon: '🥚',
          estimatedPrice: 50,
          status: 'shown',
        });
      }
    } else if (nameLower.includes('spinach')) {
      if (!existingGroceryNames.has('garlic') && !pantryItems.some((p) => p.name.toLowerCase().includes('garlic'))) {
        generatedList.push({
          userId,
          item: 'Garlic',
          category: 'Vegetables',
          quantity: 1,
          unit: 'bulb',
          priority: 'MEDIUM',
          reason: `Your spinach expires soon. Adding garlic makes a quick sauté or pasta to utilize the greens.`,
          type: 'expiry',
          icon: '🧄',
          estimatedPrice: 20,
          status: 'shown',
        });
      }
    }
  });

  // C. Healthy Mode Alternatives if shopping mode is 'healthy'
  if (user.shoppingMode === 'healthy') {
    pantryItems.forEach((pItem) => {
      const matchKey = Object.keys(HEALTHY_ALTERNATIVES_MAP).find((k) => pItem.name.toLowerCase().includes(k));
      if (matchKey) {
        const alt = HEALTHY_ALTERNATIVES_MAP[matchKey];
        if (!existingGroceryNames.has(alt.alternative.toLowerCase()) && isDietaryCompatible(alt.alternative, user.dietaryPreference)) {
          generatedList.push({
            userId,
            item: alt.alternative,
            category: alt.category,
            quantity: 1,
            unit: 'packet',
            priority: 'MEDIUM',
            reason: `Healthy Mode Active: Swap ${pItem.name} for ${alt.alternative}. ${alt.reason}`,
            type: 'healthy_alternative',
            icon: alt.icon,
            healthyAlternativeFor: pItem.name,
            estimatedPrice: 75,
            status: 'shown',
          });
        }
      }
    });
  }

  // D. Purchase Pattern Frequency Recommendations
  if (purchaseHistory.length > 0) {
    const itemFrequency = {};
    purchaseHistory.forEach((p) => {
      itemFrequency[p.itemName] = (itemFrequency[p.itemName] || 0) + 1;
    });

    Object.keys(itemFrequency).forEach((itemName) => {
      const isPresentInPantry = pantryItems.some((p) => p.name.toLowerCase() === itemName.toLowerCase() && p.quantity > p.minimumQuantity);
      if (!isPresentInPantry && !existingGroceryNames.has(itemName.toLowerCase())) {
        if (isDietaryCompatible(itemName, user.dietaryPreference)) {
          // Check if not already in generatedList
          if (!generatedList.some((g) => g.item.toLowerCase() === itemName.toLowerCase())) {
            generatedList.push({
              userId,
              item: itemName,
              category: 'Pantry',
              quantity: 1,
              unit: 'unit',
              priority: 'MEDIUM',
              reason: `You frequently purchase ${itemName} based on your monthly grocery habits.`,
              type: 'purchase_pattern',
              icon: '🛒',
              estimatedPrice: 70,
              status: 'shown',
            });
          }
        }
      }
    });
  }

  // E. Fallback contextual items if list is short
  if (generatedList.length < 3) {
    const commonEssentials = [
      { item: 'Bananas', category: 'Fruits', unit: 'bunch', icon: '🍌', price: 40, reason: 'Great versatile daily potassium and quick breakfast snack.' },
      { item: 'Oats', category: 'Grains', unit: 'packet', icon: '🌾', price: 95, reason: 'High-fiber breakfast staple that pairs well with fruits and pantry milk.' },
      { item: 'Tomatoes', category: 'Vegetables', unit: 'kg', icon: '🍅', price: 35, reason: 'Essential foundation for fresh salads, sauces, and cooking bases.' },
    ];

    commonEssentials.forEach((c) => {
      if (!existingGroceryNames.has(c.item.toLowerCase()) && !pantryItems.some((p) => p.name.toLowerCase().includes(c.item.toLowerCase()))) {
        if (isDietaryCompatible(c.item, user.dietaryPreference)) {
          generatedList.push({
            userId,
            item: c.item,
            category: c.category,
            quantity: 1,
            unit: c.unit,
            priority: 'LOW',
            reason: c.reason,
            type: 'pairing',
            icon: c.icon,
            estimatedPrice: c.price,
            status: 'shown',
          });
        }
      }
    });
  }

  // Save new recommendations to database, removing old shown ones
  await Recommendation.deleteMany({ userId, status: 'shown' });

  // Limit to top 6 recommendations
  const topRecommendations = generatedList.slice(0, 6);
  if (topRecommendations.length > 0) {
    await Recommendation.insertMany(topRecommendations);
  }

  const recs = await Recommendation.find({ userId, status: 'shown' });
  return sortRecommendationsByPriority(recs);
};

/**
 * Get smart pairing recommendations for an added item
 */
const getSmartPairings = async (userId, itemName) => {
  const user = await User.findById(userId);
  const pantryItems = await PantryItem.find({ userId });
  const groceryItems = await GroceryItem.find({ userId });

  const existingNames = new Set([
    ...pantryItems.map((p) => p.name.toLowerCase()),
    ...groceryItems.map((g) => g.name.toLowerCase()),
  ]);

  const key = Object.keys(PAIRING_DATABASE).find((k) => itemName.toLowerCase().includes(k));
  if (!key) return [];

  const pairings = PAIRING_DATABASE[key];
  return pairings.filter((p) => {
    const isDietOk = isDietaryCompatible(p.name, user ? user.dietaryPreference : 'vegetarian');
    return isDietOk && !existingNames.has(p.name.toLowerCase());
  });
};

module.exports = {
  generateRecommendations,
  getSmartPairings,
  isDietaryCompatible,
  sortRecommendationsByPriority,
  HEALTHY_ALTERNATIVES_MAP,
};
