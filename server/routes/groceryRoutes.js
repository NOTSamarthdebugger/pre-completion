const express = require('express');
const router = express.Router();
const {
  getGroceryItems,
  createGroceryItem,
  updateGroceryItem,
  togglePurchased,
  deleteGroceryItem,
  checkoutToPantry,
} = require('../controllers/groceryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getGroceryItems);
router.post('/', createGroceryItem);
router.put('/:id', updateGroceryItem);
router.patch('/:id/purchased', togglePurchased);
router.delete('/:id', deleteGroceryItem);
router.post('/checkout-to-pantry', checkoutToPantry);

module.exports = router;
