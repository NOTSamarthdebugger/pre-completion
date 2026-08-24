const express = require('express');
const router = express.Router();
const { getWasteReductionRecipes, addMissingToGrocery } = require('../controllers/recipeController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/waste-reduction', getWasteReductionRecipes);
router.post('/add-missing-to-grocery', addMissingToGrocery);

module.exports = router;
