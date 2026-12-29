import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  Calendar,
  Users,
  CheckCircle2,
  ChevronLeft,
  ArrowRight,
  Clock,
  Phone,
  Mail,
  AlertTriangle,
  Info,
  Sparkles,
} from 'lucide-react';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import { getHotelById, checkHotelAvailability } from '../services/hotelService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/hotels.css';

const HotelDetailPage = () => {
  const { id } = useParams();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);

  // Default dates: 7 days from now for check-in, 9 days for check-out (2 nights)
  const defaultCheckIn = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const defaultCheckOut = new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(defaultCheckOut);
  const [numberOfRooms, setNumberOfRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  // Availability checking state
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityResult, setAvailabilityResult] = useState(null);
  const [availabilityError, setAvailabilityError] = useState('');

  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHotel = async () => {
      setLoading(true);
      try {
        const res = await getHotelById(id);
        if (res.success && res.data) {
          setHotel(res.data);
          if (res.data.rooms && res.data.rooms.length > 0) {
            setSelectedRoomId(res.data.rooms[0].roomId || res.data.rooms[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching hotel details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHotel();
  }, [id]);

  // Calculate nights
  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0;
    const diffTime = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  };

  const nights = calculateNights();

  // Check Availability
  const handleCheckAvailability = async (roomIdToCheck = selectedRoomId) => {
    if (nights < 2) {
      setAvailabilityError('Minimum stay requirement of two (2) nights is not met.');
      return;
    }
    setAvailabilityError('');
    setCheckingAvailability(true);
    try {
      const res = await checkHotelAvailability(hotel._id, {
        checkIn,
        checkOut,
        roomId: roomIdToCheck,
        numberOfRooms,
        adults,
        children,
      });

      setAvailabilityResult(res);
      if (!res.available) {
        setAvailabilityError(res.message || 'Rooms are unavailable for selected dates.');
      } else {
        showToast('Rooms are available for your dates!', 'success');
      }
    } catch (err) {
      setAvailabilityError(err.response?.data?.message || 'Error checking room inventory.');
      setAvailabilityResult(null);
    } finally {
      setCheckingAvailability(false);
    }
  };

  // Proceed to Booking Checkout
  const handleProceedToBooking = (room) => {
    if (nights < 2) {
      showToast('A minimum stay of two nights is strictly required.', 'error');
      return;
    }

    const totalGuests = Number(adults) + Number(children);
    const maxCapacity = (room.capacity?.maxGuests || 3) * Number(numberOfRooms);
    if (totalGuests > maxCapacity) {
      showToast(
        `Selected ${numberOfRooms} room(s) can accommodate at most ${maxCapacity} guests. Please adjust guests or rooms.`,
        'error'
      );
      return;
    }

    if (!isAuthenticated) {
      showToast('Please sign in or create an account to proceed with your booking.', 'info');
      navigate('/login', {
        state: {
          from: `/hotels/${hotel.slug || hotel._id}`,
        },
      });
      return;
    }

    // Navigate to checkout with pre-calculated parameters
    navigate('/booking/checkout', {
      state: {
        hotel,
        room,
        checkIn,
        checkOut,
        nights,
        numberOfRooms,
        adults,
        children,
      },
    });
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading luxury resort suite details..." />;
  if (!hotel) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Hotel Not Found</h2>
        <Link to="/hotels" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Back to Hotels
        </Link>
      </div>
    );
  }

  const selectedRoom = (hotel.rooms || []).find((r) => r.roomId === selectedRoomId || r._id === selectedRoomId) || hotel.rooms?.[0];
  const roomPrice = selectedRoom?.pricePerNight || hotel.pricePerNight;
  const subtotal = roomPrice * Math.max(nights, 2) * numberOfRooms;
  const taxesAndFees = Math.round(subtotal * 0.12);
  const totalAmount = subtotal + taxesAndFees;

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Top Breadcrumbs */}
      <div style={{ backgroundColor: 'var(--slate-50)', borderBottom: '1px solid var(--slate-200)', padding: '14px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link
            to="/hotels"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--primary-700)', fontWeight: 600 }}
          >
            <ChevronLeft size={16} /> Back to All Hotels
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShieldCheck size={16} color="var(--primary-700)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-900)' }}>
              Verified 5-Star Hospitality
            </span>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: '32px' }}>
        {/* Hotel Header Title & Star Rating */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <div style={{ display: 'flex' }}>
                {[...Array(hotel.starRating || 5)].map((_, i) => (
                  <Star key={i} size={16} fill="var(--accent-500)" color="var(--accent-500)" />
                ))}
              </div>
              <span className="badge badge-primary">{hotel.starRating}-Star Luxury</span>
            </div>
            <h1 style={{ fontSize: '2.4rem', color: 'var(--slate-900)', marginBottom: '8px' }}>{hotel.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--slate-600)', fontSize: '0.95rem' }}>
              <MapPin size={16} color="var(--primary-600)" />
              <span>{hotel.address}, {hotel.city}</span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
              <StarRating rating={hotel.userRating || 4.9} size={18} />
              <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--slate-900)' }}>
                {hotel.userRating ? hotel.userRating.toFixed(1) : '4.9'}
              </span>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
              {hotel.reviewCount || 180} Verified Traveler Reviews
            </span>
          </div>
        </div>

        {/* Gallery */}
        <div className="dest-gallery-grid" style={{ marginBottom: '36px' }}>
          <div className="dest-gallery-main">
            <img src={hotel.images?.[0]} alt={hotel.name} className="dest-gallery-img" />
          </div>
          {(hotel.images?.slice(1, 5) || []).map((imgUrl, i) => (
            <div key={i} style={{ overflow: 'hidden' }}>
              <img src={imgUrl} alt={`${hotel.name} view ${i + 2}`} className="dest-gallery-img" />
            </div>
          ))}
        </div>

        {/* 2-Column Detail Layout: Rooms/Details on Left, Reservation Box on Right */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: '40px', alignItems: 'flex-start' }}>
          {/* Left Column */}
          <div>
            {/* Overview */}
            <h2 style={{ fontSize: '1.6rem', color: 'var(--slate-900)', marginBottom: '14px' }}>Property Overview</h2>
            <p style={{ color: 'var(--slate-700)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '28px' }}>
              {hotel.description}
            </p>

            {/* Amenities */}
            <h3 style={{ fontSize: '1.3rem', color: 'var(--slate-900)', marginBottom: '14px' }}>
              Exclusive Amenities & Facilities
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '36px' }}>
              {(hotel.amenities || []).map((amenity, idx) => (
                <span key={idx} className="amenity-chip">
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>{amenity}</span>
                </span>
              ))}
            </div>

            {/* Room Categories */}
            <div style={{ borderTop: '1px solid var(--slate-200)', paddingTop: '32px', marginBottom: '40px' }}>
              <h3 style={{ fontSize: '1.6rem', color: 'var(--slate-900)', marginBottom: '8px' }}>
                Select Your Suite / Villa
              </h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.925rem', marginBottom: '24px' }}>
                All room categories include 24/7 concierge, daily gourmet breakfast, and high-speed Wi-Fi.
              </p>

              {(hotel.rooms || []).map((room) => {
                const isSelected = room.roomId === selectedRoomId || room._id === selectedRoomId;
                return (
                  <div
                    key={room.roomId || room._id}
                    className={`room-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedRoomId(room.roomId || room._id);
                      handleCheckAvailability(room.roomId || room._id);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <img
                      src={room.images?.[0] || hotel.images?.[0]}
                      alt={room.name}
                      style={{ width: '100%', height: '140px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <h4 style={{ fontSize: '1.15rem', color: 'var(--slate-900)', margin: 0 }}>{room.name}</h4>
                        <span className="badge badge-primary">{room.type}</span>
                      </div>
                      <p style={{ color: 'var(--slate-600)', fontSize: '0.85rem', marginBottom: '10px' }}>
                        {room.bedType} • {room.sizeSqFt || 450} sq ft • Sleeps up to {room.capacity?.maxGuests || 3} guests
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {(room.amenities || ['Ocean View Balcony', 'Jacuzzi', 'Nespresso']).map((ra, rIdx) => (
                          <span
                            key={rIdx}
                            style={{
                              fontSize: '0.75rem',
                              backgroundColor: '#ffffff',
                              border: '1px solid var(--slate-200)',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-sm)',
                              color: 'var(--slate-600)',
                            }}
                          >
                            {ra}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', display: 'block' }}>Rate / Night</span>
                      <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-800)', marginBottom: '8px' }}>
                        ₹{(room.pricePerNight || hotel.pricePerNight).toLocaleString('en-IN')}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRoomId(room.roomId || room._id);
                          handleProceedToBooking(room);
                        }}
                        className={`btn ${isSelected ? 'btn-primary' : 'btn-outline'} btn-sm`}
                        style={{ width: '100%', borderRadius: 'var(--radius-full)' }}
                      >
                        {isSelected ? 'Reserve Suite' : 'Select Room'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Policies */}
            <div
              style={{
                backgroundColor: 'var(--slate-50)',
                border: '1px solid var(--slate-200)',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
              }}
            >
              <h4 style={{ fontSize: '1.1rem', color: 'var(--slate-800)', marginBottom: '14px' }}>
                Hotel & Reservation Policies
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={16} color="var(--primary-600)" />
                  <span>Check-In: {hotel.policies?.checkInTime || '14:00 PM'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={16} color="var(--primary-600)" />
                  <span>Check-Out: {hotel.policies?.checkOutTime || '11:00 AM'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={16} color="var(--primary-600)" />
                  <span>Minimum Stay: 2 Nights</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={16} color="var(--primary-600)" />
                  <span>Cancellation: Up to 48h prior</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Real-time Booking / Reservation Box */}
          <div>
            <div className="hotel-booking-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '16px' }}>
                <div>
                  <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--slate-900)' }}>
                    ₹{roomPrice.toLocaleString('en-IN')}
                  </span>
                  <span style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}> / night</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Star size={14} fill="var(--accent-500)" color="var(--accent-500)" />
                  <strong style={{ fontSize: '0.9rem' }}>{hotel.userRating || 4.9}</strong>
                </div>
              </div>

              {/* Minimum 2 nights rule banner */}
              <div className="stay-notice">
                <ShieldCheck size={16} />
                <span>Minimum Stay: 2 Nights Enforced</span>
              </div>

              {/* Date pickers */}
              <div className="date-selector-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Check-In Date</label>
                  <input
                    type="date"
                    value={checkIn}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="form-control"
                    style={{ padding: '8px 12px', fontSize: '0.875rem' }}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Check-Out Date</label>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="form-control"
                    style={{ padding: '8px 12px', fontSize: '0.875rem' }}
                  />
                </div>
              </div>

              {nights < 2 && (
                <div
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    color: 'var(--danger)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '16px',
                  }}
                >
                  <AlertTriangle size={15} />
                  <span>Selected duration is {nights} night(s). Please choose at least 2 nights.</span>
                </div>
              )}

              {/* Rooms & Guests */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Rooms</label>
                  <select
                    value={numberOfRooms}
                    onChange={(e) => setNumberOfRooms(Number(e.target.value))}
                    className="form-control"
                    style={{ padding: '8px 12px', fontSize: '0.875rem' }}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} Room{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem' }}>Adults</label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="form-control"
                    style={{ padding: '8px 12px', fontSize: '0.875rem' }}
                  >
                    {[1, 2, 3, 4, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} Adult{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Check Availability Trigger */}
              <button
                type="button"
                onClick={() => handleCheckAvailability()}
                disabled={checkingAvailability || nights < 2}
                className="btn btn-outline btn-sm"
                style={{ width: '100%', marginBottom: '16px' }}
              >
                {checkingAvailability ? 'Checking Availability...' : 'Verify Room Availability'}
              </button>

              {availabilityError && (
                <div
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    color: 'var(--danger)',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.825rem',
                    marginBottom: '16px',
                  }}
                >
                  {availabilityError}
                </div>
              )}

              {/* Pricing Breakdown */}
              <div
                style={{
                  backgroundColor: 'var(--slate-50)',
                  border: '1px solid var(--slate-200)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px',
                  marginBottom: '20px',
                  fontSize: '0.875rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--slate-600)' }}>
                    ₹{roomPrice.toLocaleString('en-IN')} × {nights} nights ({numberOfRooms} room)
                  </span>
                  <span style={{ fontWeight: 600 }}>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--slate-600)' }}>Taxes & Tourism Fees (12% GST)</span>
                  <span style={{ fontWeight: 600 }}>₹{taxesAndFees.toLocaleString('en-IN')}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid var(--slate-200)',
                    paddingTop: '10px',
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    color: 'var(--primary-800)',
                  }}
                >
                  <span>Total Payable</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Book Now Button */}
              <button
                type="button"
                onClick={() => handleProceedToBooking(selectedRoom)}
                disabled={nights < 2}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
              >
                Reserve Now <ArrowRight size={18} />
              </button>

              <p style={{ textAlign: 'center', color: 'var(--slate-400)', fontSize: '0.75rem', marginTop: '14px' }}>
                🔒 You won't be charged yet. Instant Razorpay / Sandbox Mock payment available.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetailPage;
