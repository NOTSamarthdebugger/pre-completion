const express = require('express');
const router = express.Router();
const {
  getRecommendations,
  triggerGenerate,
  acceptRecommendation,
  dismissRecommendation,
  smartPair,
  getHealthyAlternatives,
} = require('../controllers/recommendationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getRecommendations);
router.post('/generate', triggerGenerate);
router.post('/:id/accept', acceptRecommendation);
router.post('/:id/dismiss', dismissRecommendation);
router.post('/smart-pair', smartPair);
router.get('/healthy-alternatives', getHealthyAlternatives);

module.exports = router;
