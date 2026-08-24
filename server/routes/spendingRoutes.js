const express = require('express');
const router = express.Router();
const { getSpendingData, addPurchase } = require('../controllers/spendingController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getSpendingData);
router.post('/purchase', addPurchase);

module.exports = router;
