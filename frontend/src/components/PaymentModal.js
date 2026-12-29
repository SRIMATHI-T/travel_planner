import React, { useState } from 'react';
import { CreditCard, ShieldCheck, CheckCircle2, AlertCircle, X, Download, Zap } from 'lucide-react';
import { createPaymentOrder, verifyPaymentSignature, executeMockPayment } from '../services/paymentService';
import { downloadInvoice } from '../services/bookingService';
import { useToast } from '../context/ToastContext';

const PaymentModal = ({ isOpen, onClose, booking, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccessData, setPaymentSuccessData] = useState(null);
  const { showToast } = useToast();

  if (!isOpen || !booking) return null;

  // Handle Mock Sandbox Instant Payment
  const handleMockPay = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await executeMockPayment(booking._id);
      if (res.success) {
        setPaymentSuccessData(res.booking);
        showToast('Payment verified successfully in demonstration mode!', 'success');
        if (onSuccess) onSuccess(res.booking);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Payment simulation failed');
    } finally {
      setLoading(false);
    }
  };

  // Handle Real/Standard Razorpay Checkout
  const handleRazorpayPay = async () => {
    setLoading(true);
    setError('');
    try {
      const orderRes = await createPaymentOrder(booking._id);
      if (!orderRes.success) {
        throw new Error(orderRes.message || 'Could not initiate payment order');
      }

      // If server returned mock mode flag directly
      if (orderRes.order.isMock) {
        return handleMockPay();
      }

      // Razorpay Checkout Options
      const options = {
        key: orderRes.order.keyId,
        amount: orderRes.order.amount,
        currency: orderRes.order.currency || 'INR',
        name: 'WayGoQuest',
        description: `Booking #${booking.bookingNumber} - ${booking.hotel?.name || 'Hotel'}`,
        order_id: orderRes.order.orderId,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=120&q=80',
        handler: async function (response) {
          try {
            const verifyRes = await verifyPaymentSignature({
              bookingId: booking._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.success) {
              setPaymentSuccessData(verifyRes.booking);
              showToast('Payment verified! Your reservation is confirmed.', 'success');
              if (onSuccess) onSuccess(verifyRes.booking);
            }
          } catch (vErr) {
            setError(vErr.response?.data?.message || 'Signature verification failed.');
          }
        },
        prefill: {
          name: booking.guestDetails?.fullName || '',
          email: booking.guestDetails?.email || '',
          contact: booking.guestDetails?.phone || '',
        },
        theme: {
          color: '#0f766e',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      if (window.Razorpay) {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
          setError(`Payment Failed: ${resp.error.description}`);
          setLoading(false);
        });
        rzp.open();
      } else {
        // Fallback to simulated payment if script not loaded
        showToast('Razorpay SDK not loaded. Proceeding with verified simulation mode.', 'info');
        handleMockPay();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to initiate payment.');
      setLoading(false);
    }
  };

  const handleDownloadInvoice = () => {
    downloadInvoice(booking._id, booking.bookingNumber);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '520px' }}>
        {paymentSuccessData ? (
          <div style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                backgroundColor: 'var(--success-bg)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px auto',
              }}
            >
              <CheckCircle2 size={44} color="var(--success)" />
            </div>

            <h3 style={{ fontSize: '1.6rem', color: 'var(--slate-900)', marginBottom: '8px' }}>
              Booking Confirmed & Paid!
            </h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.95rem', marginBottom: '24px' }}>
              Your reservation reference is <strong>{paymentSuccessData.bookingNumber}</strong>. We look forward to hosting you at{' '}
              <strong>{paymentSuccessData.hotel?.name || booking.hotel?.name || 'your stay'}</strong>.
            </p>

            <div
              style={{
                backgroundColor: 'var(--slate-50)',
                border: '1px solid var(--slate-200)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                textAlign: 'left',
                marginBottom: '24px',
                fontSize: '0.9rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--slate-500)' }}>Transaction ID:</span>
                <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>
                  {paymentSuccessData.paymentDetails?.paymentId}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--slate-500)' }}>Total Paid:</span>
                <span style={{ fontWeight: 700, color: 'var(--primary-800)', fontSize: '1.05rem' }}>
                  ₹{(paymentSuccessData.totalAmount || booking.totalAmount).toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>Mode:</span>
                <span className="badge badge-success">
                  {paymentSuccessData.paymentDetails?.isMock ? 'Mock Demonstration (Verified)' : 'Online Payment'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleDownloadInvoice}
                className="btn btn-outline"
                style={{ flex: 1, borderRadius: 'var(--radius-md)' }}
              >
                <Download size={16} /> Download Invoice (PDF)
              </button>
              <button
                onClick={onClose}
                className="btn btn-primary"
                style={{ flex: 1, borderRadius: 'var(--radius-md)' }}
              >
                View in Dashboard
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={22} color="var(--primary-600)" />
                <h3 style={{ fontSize: '1.3rem', margin: 0 }}>Secure Checkout</h3>
              </div>
              <button onClick={onClose} className="modal-close">
                <X size={20} />
              </button>
            </div>

            {/* Reservation Summary */}
            <div
              style={{
                backgroundColor: 'var(--slate-50)',
                border: '1px solid var(--slate-200)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                marginBottom: '20px',
              }}
            >
              <h4 style={{ fontSize: '1.05rem', color: 'var(--slate-900)', marginBottom: '4px' }}>
                {booking.hotel?.name || 'Selected Property'}
              </h4>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.85rem', marginBottom: '12px' }}>
                {booking.roomType?.name} • {booking.numberOfRooms} Room(s) • {booking.nights} Night(s)
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
                <span style={{ color: 'var(--slate-600)' }}>Subtotal</span>
                <span>₹{(booking.subtotal || 0).toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '12px' }}>
                <span style={{ color: 'var(--slate-600)' }}>GST & Tourism Fees (12%)</span>
                <span>₹{(booking.taxesAndFees || 0).toLocaleString('en-IN')}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px dashed var(--slate-200)',
                  paddingTop: '10px',
                  fontSize: '1.15rem',
                  fontWeight: 800,
                  color: 'var(--primary-800)',
                }}
              >
                <span>Total Amount Due</span>
                <span>₹{(booking.totalAmount || 0).toLocaleString('en-IN')}</span>
              </div>
            </div>

            {error && (
              <div
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  color: 'var(--danger)',
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.875rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '20px',
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Payment Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {/* Option 1: Mock Payment Mode (Clearly labeled for instant seamless testing) */}
              <button
                onClick={handleMockPay}
                disabled={loading}
                className="btn btn-secondary btn-lg"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 20px',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Zap size={22} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Instant Mock Payment (Demo Mode)</div>
                    <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>
                      Simulate 100% verified payment without real card charges
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: '1rem', fontWeight: 800 }}>Pay Now</span>
              </button>

              {/* Option 2: Live / Razorpay Gateway */}
              <button
                onClick={handleRazorpayPay}
                disabled={loading}
                className="btn btn-outline"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 20px',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CreditCard size={20} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Razorpay Payment Gateway</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                      UPI, Credit/Debit Cards, NetBanking
                    </div>
                  </div>
                </div>
                <ShieldCheck size={18} color="var(--primary-600)" />
              </button>
            </div>

            <p style={{ textAlign: 'center', color: 'var(--slate-400)', fontSize: '0.75rem' }}>
              🔒 256-bit SSL encrypted. Downloadable PDF invoices are automatically generated via PDFKit upon verification.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
