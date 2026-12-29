const crypto = require('crypto');
let Razorpay;
try {
  Razorpay = require('razorpay');
} catch (e) {
  Razorpay = null;
}

const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keyId === 'rzp_test_placeholder') {
    return null;
  }

  if (!Razorpay) return null;

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// Create Razorpay Order
const createPaymentOrder = async ({ amount, currency = 'INR', receipt, notes = {} }) => {
  const rzp = getRazorpayInstance();

  // If Razorpay credentials are not set or mock mode is forced, return a simulated order
  if (!rzp || process.env.PAYMENT_MODE === 'mock') {
    const mockOrderId = `order_mock_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    return {
      success: true,
      isMock: true,
      orderId: mockOrderId,
      amount: Math.round(amount * 100), // amount in paise
      currency,
      receipt,
      keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_mock_mode',
      message: 'Running in Secure Mock Payment Mode. Real card charges will not occur.',
    };
  }

  try {
    const options = {
      amount: Math.round(amount * 100), // convert to paise
      currency,
      receipt,
      notes,
    };
    const order = await rzp.orders.create(options);
    return {
      success: true,
      isMock: false,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
      keyId: process.env.RAZORPAY_KEY_ID,
    };
  } catch (error) {
    console.error('[PaymentService] Razorpay order creation failed:', error.message);
    throw new Error(`Payment gateway error: ${error.message}`);
  }
};

// Verify Payment Signature
const verifyPaymentSignature = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
  // Check if mock order
  if (razorpay_order_id && razorpay_order_id.startsWith('order_mock_')) {
    return {
      isValid: true,
      isMock: true,
      paymentId: razorpay_payment_id || `pay_mock_${Date.now()}`,
    };
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    // If no secret configured but frontend sent mock confirmation
    if (razorpay_payment_id && razorpay_payment_id.startsWith('pay_mock_')) {
      return { isValid: true, isMock: true, paymentId: razorpay_payment_id };
    }
    return { isValid: false, isMock: false, error: 'Razorpay secret key not configured on server' };
  }

  try {
    const hmac = crypto.createHmac('sha256', keySecret);
    hmac.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const generatedSignature = hmac.digest('hex');

    const isValid = generatedSignature === razorpay_signature;
    return {
      isValid,
      isMock: false,
      paymentId: razorpay_payment_id,
      error: isValid ? null : 'Invalid payment signature verification failed',
    };
  } catch (err) {
    return { isValid: false, isMock: false, error: err.message };
  }
};

module.exports = {
  getRazorpayInstance,
  createPaymentOrder,
  verifyPaymentSignature,
};
