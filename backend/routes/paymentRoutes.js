const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, mockPay } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.post('/mock-pay', mockPay);

module.exports = router;
