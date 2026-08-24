const Recommendation = require('../models/Recommendation');
const GroceryItem = require('../models/GroceryItem');
const {
  generateRecommendations,
  getSmartPairings,
  sortRecommendationsByPriority,
  HEALTHY_ALTERNATIVES_MAP,
} = require('../services/aiRecommendationService');

// @desc    Get current recommendations
// @route   GET /api/recommendations
// @access  Private
const getRecommendations = async (req, res, next) => {
  try {
    let recs = await Recommendation.find({
      userId: req.user._id,
      status: 'shown',
    });

    // If no recommendations exist yet, auto-generate them
    if (recs.length === 0) {
      recs = await generateRecommendations(req.user._id);
    } else {
      // Sort by explicit priority rank (HIGH -> MEDIUM -> LOW), then newest
      recs = sortRecommendationsByPriority(recs);
    }

    res.json({
      success: true,
      count: recs.length,
      data: recs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Trigger fresh AI recommendations generation
// @route   POST /api/recommendations/generate
// @access  Private
const triggerGenerate = async (req, res, next) => {
  try {
    const recs = await generateRecommendations(req.user._id);
    res.json({
      success: true,
      message: 'Fresh AI recommendations generated successfully',
      count: recs.length,
      data: recs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept AI recommendation -> Adds to Grocery List
// @route   POST /api/recommendations/:id/accept
// @access  Private
const acceptRecommendation = async (req, res, next) => {
  try {
    const rec = await Recommendation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!rec) {
      return res.status(404).json({ success: false, message: 'Recommendation not found' });
    }

    // Check if already in grocery list
    let existingGrocery = await GroceryItem.findOne({
      userId: req.user._id,
      name: { $regex: new RegExp(`^${rec.item.trim()}$`, 'i') },
      purchased: false,
    });

    let groceryItem;
    if (existingGrocery) {
      existingGrocery.quantity += rec.quantity;
      await existingGrocery.save();
      groceryItem = existingGrocery;
    } else {
      groceryItem = await GroceryItem.create({
        userId: req.user._id,
        name: rec.item,
        category: rec.category || 'Pantry',
        quantity: rec.quantity || 1,
        unit: rec.unit || 'pieces',
        priority: rec.priority || 'MEDIUM',
        source: rec.type === 'healthy_alternative' ? 'HEALTHY_ALT' : 'AI_RECOMMENDATION',
        estimatedPrice: rec.estimatedPrice || 50,
        icon: rec.icon || '🤖',
        note: `AI: ${rec.reason}`,
      });
    }

    rec.status = 'accepted';
    await rec.save();

    res.json({
      success: true,
      message: `Added ${rec.item} to your Grocery List!`,
      data: {
        recommendation: rec,
        groceryItem,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Dismiss recommendation
// @route   POST /api/recommendations/:id/dismiss
// @access  Private
const dismissRecommendation = async (req, res, next) => {
  try {
    const rec = await Recommendation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!rec) {
      return res.status(404).json({ success: false, message: 'Recommendation not found' });
    }

    rec.status = 'dismissed';
    await rec.save();

    res.json({
      success: true,
      message: 'Recommendation dismissed',
      data: rec,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get smart pairings for an item
// @route   POST /api/recommendations/smart-pair
// @access  Private
const smartPair = async (req, res, next) => {
  try {
    const { itemName } = req.body;
    if (!itemName) {
      return res.status(400).json({ success: false, message: 'Please provide itemName' });
    }

    const pairings = await getSmartPairings(req.user._id, itemName);

    res.json({
      success: true,
      itemName,
      data: pairings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get healthy alternative suggestions
// @route   GET /api/recommendations/healthy-alternatives
// @access  Private
const getHealthyAlternatives = async (req, res, next) => {
  try {
    const alternatives = Object.keys(HEALTHY_ALTERNATIVES_MAP).map((k) => ({
      original: k,
      ...HEALTHY_ALTERNATIVES_MAP[k],
    }));

    res.json({
      success: true,
      data: alternatives,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecommendations,
  triggerGenerate,
  acceptRecommendation,
  dismissRecommendation,
  smartPair,
  getHealthyAlternatives,
};
