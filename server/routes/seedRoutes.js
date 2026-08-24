const express = require('express');
const router = express.Router();
const { seedUserData } = require('../controllers/seedController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/', seedUserData);

module.exports = router;
