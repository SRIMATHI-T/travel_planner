const Booking = require('../models/Booking');
const { createPaymentOrder, verifyPaymentSignature } = require('../services/paymentService');

// @desc    Create Razorpay Order for a booking
// @route   POST /api/payments/create-order
// @access  Private
const createOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required.' });
    }

    const booking = await Booking.findById(bookingId).populate('hotel');
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized for this booking.' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'Booking is already paid for.' });
    }

    const orderData = await createPaymentOrder({
      amount: booking.totalAmount,
      currency: booking.currency || 'INR',
      receipt: booking.bookingNumber,
      notes: {
        bookingId: booking._id.toString(),
        hotelName: booking.hotel?.name || 'Hotel',
        userEmail: req.user.email,
      },
    });

    booking.paymentDetails.orderId = orderData.orderId;
    booking.paymentDetails.isMock = orderData.isMock;
    await booking.save();

    return res.status(200).json({
      success: true,
      order: orderData,
      booking: {
        id: booking._id,
        bookingNumber: booking.bookingNumber,
        totalAmount: booking.totalAmount,
        currency: booking.currency,
      },
    });
  } catch (error) {
    console.error('[PaymentController] Create order error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify payment signature & confirm booking
// @route   POST /api/payments/verify
// @access  Private
const verifyPayment = async (req, res) => {
  try {
    const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking record not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const verification = verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!verification.isValid) {
      booking.paymentStatus = 'failed';
      await booking.save();
      return res.status(400).json({
        success: false,
        message: verification.error || 'Payment verification failed. Signatures do not match.',
      });
    }

    // Success! Update booking status
    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.paymentDetails = {
      orderId: razorpay_order_id || booking.paymentDetails?.orderId || `ord_${Date.now()}`,
      paymentId: verification.paymentId || razorpay_payment_id,
      signature: razorpay_signature || 'mock_verified_signature',
      method: verification.isMock ? 'Mock Gateway (Sandbox)' : 'Razorpay Secure',
      paidAt: new Date(),
      isMock: verification.isMock,
    };
    booking.invoiceGeneratedAt = new Date();

    await booking.save();

    return res.status(200).json({
      success: true,
      message: verification.isMock
        ? 'Mock payment simulated and verified successfully! Your booking is confirmed.'
        : 'Payment received and verified successfully! Your booking is confirmed.',
      isMock: verification.isMock,
      booking,
    });
  } catch (error) {
    console.error('[PaymentController] Verify payment error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Execute simulated one-click mock payment
// @route   POST /api/payments/mock-pay
// @access  Private
const mockPay = async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'Booking ID is required.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking record not found.' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const mockPayId = 'pay_mock_' + Math.random().toString(36).substring(2, 11).toUpperCase();
    const mockOrderId = 'order_mock_' + Math.random().toString(36).substring(2, 11);

    booking.status = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.paymentDetails = {
      orderId: mockOrderId,
      paymentId: mockPayId,
      signature: 'mock_sha256_verified_test_hash',
      method: 'Mock Payment (Demonstration Mode)',
      paidAt: new Date(),
      isMock: true,
    };
    booking.invoiceGeneratedAt = new Date();

    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Demo Mock Payment Verified! Your reservation is confirmed with downloadable PDF invoice.',
      isMock: true,
      booking,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  mockPay,
};
