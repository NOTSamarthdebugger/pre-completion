const express = require('express');
const router = express.Router();
const {
  getPantryItems,
  getSummary,
  getExpiring,
  getLowStock,
  createPantryItem,
  updatePantryItem,
  adjustQuantity,
  deletePantryItem,
} = require('../controllers/pantryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getPantryItems);
router.get('/summary', getSummary);
router.get('/expiring', getExpiring);
router.get('/low-stock', getLowStock);
router.post('/', createPantryItem);
router.put('/:id', updatePantryItem);
router.patch('/:id/quantity', adjustQuantity);
router.delete('/:id', deletePantryItem);

module.exports = router;
