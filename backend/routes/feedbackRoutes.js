const express = require('express');
const router = express.Router();
const {
  createFeedback,
  getPublicFeedback,
  getMyFeedback,
  updateFeedback,
  deleteFeedback,
} = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

router.get('/public', getPublicFeedback);
router.post('/', protect, createFeedback);
router.get('/my', protect, getMyFeedback);
router.put('/:id', protect, updateFeedback);
router.delete('/:id', protect, deleteFeedback);

module.exports = router;
