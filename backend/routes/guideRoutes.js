const express = require('express');
const router = express.Router();
const {
  getAllGuides,
  getGuideById,
  submitGuideInquiry,
  getUserInquiries,
} = require('../controllers/guideController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.get('/', getAllGuides);
router.get('/my/inquiries', authenticateToken, getUserInquiries);
router.get('/:id', getGuideById);
router.post('/:id/inquire', authenticateToken, submitGuideInquiry);

module.exports = router;
