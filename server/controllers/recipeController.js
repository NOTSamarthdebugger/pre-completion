const GroceryItem = require('../models/GroceryItem');
const { generateWasteReductionRecipes, RECIPE_CATALOG } = require('../services/recipeService');

// @desc    Get recipes prioritizing waste reduction for expiring items
// @route   GET /api/recipes/waste-reduction
// @access  Private
const getWasteReductionRecipes = async (req, res, next) => {
  try {
    const recipes = await generateWasteReductionRecipes(req.user._id);
    res.json({
      success: true,
      count: recipes.length,
      data: recipes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add missing ingredients from recipe to grocery list
// @route   POST /api/recipes/add-missing-to-grocery
// @access  Private
const addMissingToGrocery = async (req, res, next) => {
  try {
    const { recipeTitle, missingIngredients } = req.body;

    if (!missingIngredients || !Array.isArray(missingIngredients) || missingIngredients.length === 0) {
      return res.status(400).json({ success: false, message: 'No missing ingredients provided' });
    }

    const addedItems = [];

    for (const item of missingIngredients) {
      // Check if already in grocery list
      const exists = await GroceryItem.findOne({
        userId: req.user._id,
        name: { $regex: new RegExp(`^${item.name.trim()}$`, 'i') },
        purchased: false,
      });

      if (!exists) {
        const newItem = await GroceryItem.create({
          userId: req.user._id,
          name: item.name,
          category: item.category || 'Pantry',
          quantity: item.quantity || 1,
          unit: item.unit || 'unit',
          priority: 'MEDIUM',
          source: 'AI_RECOMMENDATION',
          estimatedPrice: item.estimatedPrice || 40,
          icon: '🍳',
          note: `Required for recipe: ${recipeTitle || 'Meal Idea'}`,
        });
        addedItems.push(newItem);
      }
    }

    res.json({
      success: true,
      message: `Added ${addedItems.length} missing ingredients for ${recipeTitle} to your grocery list!`,
      data: addedItems,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWasteReductionRecipes,
  addMissingToGrocery,
};
