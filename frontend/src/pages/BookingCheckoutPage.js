import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Calendar,
  Users,
  MapPin,
  CreditCard,
  AlertCircle,
  ChevronLeft,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createBooking } from '../services/bookingService';
import PaymentModal from '../components/PaymentModal';
import '../styles/booking.css';

const BookingCheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const bookingState = location.state;

  const [guestFullName, setGuestFullName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '+91 98765 43210');
  const [specialRequests, setSpecialRequests] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Payment Modal State
  const [createdBooking, setCreatedBooking] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  if (!bookingState || !bookingState.hotel || !bookingState.room) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>No Active Reservation Session</h2>
        <p style={{ color: 'var(--slate-500)', margin: '12px 0 24px 0' }}>
          Please select a destination and hotel room to begin booking.
        </p>
        <Link to="/hotels" className="btn btn-primary">
          Browse Hotels
        </Link>
      </div>
    );
  }

  const { hotel, room, checkIn, checkOut, nights, numberOfRooms, adults, children } = bookingState;

  // Enforce minimum 2 nights stay
  if (nights < 2) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ color: 'var(--danger)', marginBottom: '16px' }}>
          <AlertCircle size={48} style={{ margin: '0 auto' }} />
        </div>
        <h2>Minimum Stay Requirement (2 Nights)</h2>
        <p style={{ color: 'var(--slate-600)', margin: '12px 0 24px 0' }}>
          WayGoQuest luxury properties require a minimum reservation of 2 nights.
        </p>
        <Link to={`/hotels/${hotel.slug || hotel._id}`} className="btn btn-primary">
          Adjust Dates
        </Link>
      </div>
    );
  }

  const roomPrice = room.pricePerNight || hotel.pricePerNight;
  const subtotal = roomPrice * nights * numberOfRooms;
  const taxesAndFees = Math.round(subtotal * 0.12);
  const totalAmount = subtotal + taxesAndFees;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!agreeTerms) {
      setError('Please review and accept the reservation & cancellation terms.');
      return;
    }
    if (!guestFullName || !guestEmail || !guestPhone) {
      setError('Please fill in all guest contact details.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await createBooking({
        hotelId: hotel._id,
        roomId: room.roomId || room._id,
        checkIn,
        checkOut,
        numberOfRooms,
        adults,
        children,
        guestFullName,
        guestEmail,
        guestPhone,
        specialRequests,
      });

      if (res.success && res.booking) {
        setCreatedBooking(res.booking);
        setPaymentModalOpen(true);
        showToast('Reservation registered! Please confirm payment.', 'info');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to initialize booking.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = (confirmedBooking) => {
    navigate('/dashboard?tab=bookings', {
      state: { newlyBookedId: confirmedBooking._id },
    });
  };

  return (
    <div className="checkout-container">
      <Link
        to={`/hotels/${hotel.slug || hotel._id}`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--primary-700)', fontWeight: 600, marginBottom: '24px' }}
      >
        <ChevronLeft size={16} /> Return to Hotel Details
      </Link>

      <h1 style={{ fontSize: '2.4rem', color: 'var(--slate-900)', marginBottom: '8px' }}>
        Complete Your Reservation
      </h1>
      <p style={{ color: 'var(--slate-600)', fontSize: '1rem', marginBottom: '32px' }}>
        Review your luxury stay details, guest information, and proceed with secure checkout.
      </p>

      {error && (
        <div
          style={{
            backgroundColor: 'var(--danger-bg)',
            color: 'var(--danger)',
            padding: '14px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.925rem',
          }}
        >
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="checkout-grid">
        {/* Left Column: Guest Details Form */}
        <div>
          <form onSubmit={handleBookingSubmit}>
            <div className="checkout-card">
              <h3 style={{ fontSize: '1.3rem', color: 'var(--slate-900)', marginBottom: '6px' }}>
                Primary Guest Information
              </h3>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginBottom: '24px' }}>
                Official booking confirmation and downloadable PDF invoices will be delivered here.
              </p>

              <div className="form-group">
                <label className="form-label">Full Name (as per Passport / National ID)</label>
                <input
                  type="text"
                  value={guestFullName}
                  onChange={(e) => setGuestFullName(e.target.value)}
                  className="form-control"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Phone Number</label>
                  <input
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="form-control"
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Special Inquiries or Requests (Optional)</label>
                <textarea
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. Dietary preferences, high-floor suite, quiet room, late arrival..."
                  className="form-control"
                ></textarea>
              </div>
            </div>

            {/* Terms and Policies */}
            <div className="checkout-card">
              <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-900)', marginBottom: '14px' }}>
                Reservation Policies & Guarantee
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem', color: 'var(--slate-600)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span><strong>Minimum Stay Fulfilled:</strong> {nights} nights reserved (≥ 2 nights policy).</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span><strong>Flexible Cancellation:</strong> Free cancellation up to 48 hours prior to check-in.</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span><strong>Instant Verified PDF:</strong> Automatic tax invoice generated upon payment.</span>
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--slate-800)' }}>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <span>I accept the WayGoQuest booking terms and property check-in rules.</span>
              </label>

              <button
                type="submit"
                disabled={loading || !agreeTerms}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '24px', borderRadius: 'var(--radius-md)' }}
              >
                <Lock size={18} /> {loading ? 'Registering Stay...' : 'Confirm & Proceed to Payment'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary */}
        <div>
          <div className="order-summary-card">
            <h3 style={{ fontSize: '1.25rem', color: 'var(--slate-900)', marginBottom: '16px' }}>
              Reservation Overview
            </h3>

            <div className="order-hotel-preview">
              <img
                src={hotel.images?.[0]}
                alt={hotel.name}
                style={{ width: '90px', height: '80px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
              />
              <div>
                <h4 style={{ fontSize: '1.05rem', color: 'var(--slate-900)', margin: 0 }}>{hotel.name}</h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--slate-500)', marginTop: '4px' }}>
                  <MapPin size={13} color="var(--primary-600)" />
                  <span>{hotel.city}</span>
                </div>
                <span className="badge badge-primary" style={{ marginTop: '8px' }}>
                  {room.name}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>Dates</span>
                <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>
                  {checkIn} &rarr; {checkOut} ({nights} Nts)
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>Guests & Rooms</span>
                <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>
                  {adults} Adults{children > 0 ? `, ${children} Children` : ''} • {numberOfRooms} Room
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>Room Rate</span>
                <span>₹{roomPrice.toLocaleString('en-IN')} / nt</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>Accommodation Subtotal</span>
                <span style={{ fontWeight: 600 }}>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>GST & Tourism Surcharge (12%)</span>
                <span style={{ fontWeight: 600 }}>₹{taxesAndFees.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '2px dashed var(--slate-200)',
                paddingTop: '16px',
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--primary-800)',
              }}
            >
              <span>Total Price</span>
              <span>₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>

            <div
              style={{
                backgroundColor: 'var(--primary-50)',
                border: '1px solid var(--primary-200)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                marginTop: '20px',
                fontSize: '0.8rem',
                color: 'var(--primary-900)',
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
              }}
            >
              <ShieldCheck size={18} color="var(--primary-700)" />
              <span>Includes verified Razorpay & Instant Mock Test checkout with PDF invoice.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {createdBooking && (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          booking={createdBooking}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default BookingCheckoutPage;
