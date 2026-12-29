import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  CalendarCheck,
  Star,
  User,
  CreditCard,
  Download,
  AlertCircle,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Lock,
  ChevronRight,
  Shield,
  Zap,
  Compass,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMyBookings, cancelBooking, downloadInvoice } from '../services/bookingService';
import { getMyFeedback, deleteFeedback } from '../services/feedbackService';
import { updateUserProfile, changePassword, getUserDashboardStats } from '../services/authService';
import { getMyInquiries } from '../services/guideService';
import StarRating from '../components/StarRating';
import ReviewModal from '../components/ReviewModal';
import PaymentModal from '../components/PaymentModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import '../styles/dashboard.css';

const UserDashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const currentTab = searchParams.get('tab') || 'bookings';

  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState('all');
  const [reviews, setReviews] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [city, setCity] = useState(user?.city || '');
  const [country, setCountry] = useState(user?.country || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // Modals
  const [payBooking, setPayBooking] = useState(null);
  const [editingReview, setEditingReview] = useState(null);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes, feedbackRes, inquiriesRes] = await Promise.all([
        getUserDashboardStats(),
        getMyBookings(bookingFilter),
        getMyFeedback(),
        getMyInquiries().catch(() => ({ success: false, inquiries: [] })),
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (bookingsRes.success) setBookings(bookingsRes.bookings || []);
      if (feedbackRes.success) setReviews(feedbackRes.reviews || []);
      if (inquiriesRes.success) setInquiries(inquiriesRes.inquiries || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [bookingFilter]);

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  // Profile update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const res = await updateUserProfile({ name, phone, bio, city, country, avatar });
      if (res.success) {
        updateUser(res.user);
        showToast('Profile information updated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Profile update failed', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setChangingPass(true);
    try {
      const res = await changePassword({ currentPassword, newPassword });
      if (res.success) {
        showToast('Password changed successfully!', 'success');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Password change failed', 'error');
    } finally {
      setChangingPass(false);
    }
  };

  // Cancel reservation
  const handleCancelBooking = async (bookingId) => {
    const reason = window.prompt('Please enter the reason for cancellation:');
    if (reason === null) return;

    try {
      const res = await cancelBooking(bookingId, reason || 'Traveler schedule change');
      showToast(res.message || 'Booking cancelled', 'info');
      loadDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cancellation failed', 'error');
    }
  };

  // Delete review within 24 hours
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review? (Allowed within 24 hours)')) return;

    try {
      const res = await deleteFeedback(reviewId);
      showToast(res.message || 'Review deleted successfully', 'success');
      loadDashboardData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete review', 'error');
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading traveler dashboard..." />;

  return (
    <div className="dashboard-container">
      {/* Header Profile Summary */}
      <div className="dashboard-header">
        <div className="dashboard-user-info">
          <img
            src={user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
            alt={user?.name}
            className="dashboard-avatar"
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h1 style={{ fontSize: '1.8rem', color: '#ffffff', margin: 0 }}>{user?.name}</h1>
              {user?.isVerified && (
                <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                  Verified Traveler
                </span>
              )}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', marginTop: '4px' }}>
              {user?.email} • {user?.phone || 'No phone registered'}
            </p>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', marginTop: '4px', maxWidth: '500px' }}>
              {user?.bio}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/hotels" className="btn btn-secondary btn-sm" style={{ borderRadius: 'var(--radius-full)' }}>
            Find New Stays
          </Link>
          <Link to="/destinations" className="btn btn-outline btn-sm" style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#ffffff', borderRadius: 'var(--radius-full)' }}>
            Explore Places
          </Link>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="dashboard-stats-row">
        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)', textTransform: 'uppercase' }}>
            Total Bookings
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--slate-900)', marginTop: '4px' }}>
            {stats?.totalBookings || 0}
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)', textTransform: 'uppercase' }}>
            Upcoming Stays
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-700)', marginTop: '4px' }}>
            {stats?.upcomingBookings || 0}
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)', textTransform: 'uppercase' }}>
            Completed Stays
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success)', marginTop: '4px' }}>
            {stats?.completedBookings || 0}
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--slate-500)', textTransform: 'uppercase' }}>
            Total Travel Spend
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-900)', marginTop: '4px' }}>
            ₹{(stats?.totalSpent || 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          onClick={() => handleTabChange('bookings')}
          className={`dashboard-tab ${currentTab === 'bookings' ? 'active' : ''}`}
        >
          <CalendarCheck size={18} style={{ display: 'inline', marginRight: '6px' }} />
          My Reservations ({bookings.length})
        </button>

        <button
          onClick={() => handleTabChange('feedback')}
          className={`dashboard-tab ${currentTab === 'feedback' ? 'active' : ''}`}
        >
          <Star size={18} style={{ display: 'inline', marginRight: '6px' }} />
          Reviews & Feedback ({reviews.length})
        </button>

        <button
          onClick={() => handleTabChange('inquiries')}
          className={`dashboard-tab ${currentTab === 'inquiries' ? 'active' : ''}`}
        >
          <Compass size={18} style={{ display: 'inline', marginRight: '6px' }} />
          Guide Inquiries ({inquiries.length})
        </button>

        <button
          onClick={() => handleTabChange('profile')}
          className={`dashboard-tab ${currentTab === 'profile' ? 'active' : ''}`}
        >
          <User size={18} style={{ display: 'inline', marginRight: '6px' }} />
          Account & Security
        </button>
      </div>

      {/* TAB 1: RESERVATIONS */}
      {currentTab === 'bookings' && (
        <div>
          {/* Status Filter */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {['all', 'confirmed', 'pending', 'completed', 'cancelled'].map((st) => (
              <button
                key={st}
                onClick={() => setBookingFilter(st)}
                className={`btn btn-sm ${bookingFilter === st ? 'btn-primary' : 'btn-ghost'}`}
                style={{ textTransform: 'capitalize', borderRadius: 'var(--radius-full)' }}
              >
                {st}
              </button>
            ))}
          </div>

          {bookings.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No reservations found"
              message="You have no bookings under this status. Ready for your next journey?"
              actionText="Browse Hotels & Book"
              actionLink="/hotels"
            />
          ) : (
            <div>
              {bookings.map((b) => (
                <div key={b._id} className="booking-item-card">
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <img
                      src={b.hotel?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80'}
                      alt={b.hotel?.name}
                      style={{ width: '100px', height: '90px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-800)' }}>
                          #{b.bookingNumber}
                        </span>
                        <span
                          className={`badge ${
                            b.status === 'confirmed'
                              ? 'badge-success'
                              : b.status === 'pending'
                              ? 'badge-warning'
                              : b.status === 'cancelled'
                              ? 'badge-danger'
                              : 'badge-info'
                          }`}
                        >
                          {b.status}
                        </span>
                        <span
                          className={`badge ${
                            b.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'
                          }`}
                        >
                          {b.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-900)', margin: '0 0 6px 0' }}>
                        {b.hotel?.name || 'Luxury Stay'}
                      </h3>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.85rem', color: 'var(--slate-600)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={14} color="var(--primary-600)" />
                          <span>{b.hotel?.city}</span>
                        </div>
                        <span>•</span>
                        <span>{b.roomType?.name} ({b.numberOfRooms} Room)</span>
                        <span>•</span>
                        <span>{b.nights} Nights ({new Date(b.checkIn).toLocaleDateString()} &rarr; {new Date(b.checkOut).toLocaleDateString()})</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Price */}
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary-900)' }}>
                      ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {/* Pay Now Button (if pending) */}
                      {b.status === 'pending' && b.paymentStatus !== 'paid' && (
                        <button
                          onClick={() => setPayBooking(b)}
                          className="btn btn-secondary btn-sm"
                        >
                          <Zap size={14} /> Pay Now
                        </button>
                      )}

                      {/* Download PDF Invoice (Available for confirmed/paid bookings) */}
                      {b.paymentStatus === 'paid' && (
                        <button
                          onClick={() => downloadInvoice(b._id, b.bookingNumber)}
                          className="btn btn-outline btn-sm"
                        >
                          <Download size={14} /> PDF Invoice
                        </button>
                      )}

                      {/* Cancel Booking (if eligible) */}
                      {['pending', 'confirmed'].includes(b.status) && (
                        <button
                          onClick={() => handleCancelBooking(b._id)}
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--danger)' }}
                        >
                          Cancel Stay
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FEEDBACK & REVIEWS */}
      {currentTab === 'feedback' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h3 style={{ fontSize: '1.4rem', color: 'var(--slate-900)', margin: 0 }}>
                My Submitted Reviews
              </h3>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginTop: '2px' }}>
                Note: Feedback can be modified or deleted within 24 hours of submission.
              </p>
            </div>
          </div>

          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No reviews yet"
              message="You haven't written any feedback yet. Share your experience for destinations and hotels you've visited!"
              actionText="Explore Destinations"
              actionLink="/destinations"
            />
          ) : (
            <div>
              {reviews.map((r) => (
                <div key={r._id} className="feedback-item-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--slate-800)', fontSize: '1.1rem' }}>
                          {r.destination?.title || r.hotel?.name || 'Travel Experience'}
                        </span>
                        <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>
                          {r.targetType}
                        </span>
                        {r.canModify ? (
                          <span className="badge badge-success" title="Within 24 hours window">
                            <Clock size={12} /> Editable (24h)
                          </span>
                        ) : (
                          <span className="badge badge-info" title="Locked after 24 hours">
                            Locked
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-400)' }}>
                        Submitted on {new Date(r.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Actions: Edit / Delete within 24h */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginRight: '12px' }}>
                        <StarRating rating={r.overallRating} size={16} />
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.overallRating}.0</span>
                      </div>

                      {r.canModify && (
                        <>
                          <button
                            onClick={() => setEditingReview(r)}
                            className="btn btn-outline btn-sm"
                            title="Edit Review"
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteReview(r._id)}
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--danger)' }}
                            title="Delete Review"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h4 style={{ fontSize: '1.05rem', color: 'var(--slate-900)', marginBottom: '8px' }}>
                    {r.title}
                  </h4>
                  <p style={{ color: 'var(--slate-700)', fontSize: '0.925rem', lineHeight: 1.6 }}>
                    {r.comment}
                  </p>

                  {/* Aspect Ratings Pill Row */}
                  {r.aspectRatings && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                      {Object.entries(r.aspectRatings).map(([k, v]) => (
                        <span
                          key={k}
                          style={{
                            fontSize: '0.75rem',
                            backgroundColor: 'var(--slate-100)',
                            padding: '3px 10px',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--slate-600)',
                            textTransform: 'capitalize',
                          }}
                        >
                          {k}: <strong>{v}/5</strong>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Admin official response */}
                  {r.adminResponse?.comment && (
                    <div
                      style={{
                        marginTop: '16px',
                        backgroundColor: 'var(--primary-50)',
                        borderLeft: '3px solid var(--primary-700)',
                        padding: '12px 16px',
                        borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-900)', textTransform: 'uppercase' }}>
                        Official Concierge Reply ({r.adminResponse.adminName})
                      </span>
                      <p style={{ color: 'var(--primary-950)', fontSize: '0.875rem', marginTop: '4px' }}>
                        {r.adminResponse.comment}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PRIVATE GUIDE INQUIRIES */}
      {currentTab === 'inquiries' && (
        <div>
          {inquiries.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No Travel Guide Inquiries"
              message="You haven't sent any private guide inquiries yet. Connect with our certified local historians and cultural experts to craft tailored itineraries."
              actionText="Browse Travel Guides"
              onAction={() => navigate('/guides')}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {inquiries.map((inq) => (
                <div key={inq._id} className="card" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '14px' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--slate-900)' }}>
                        {inq.guide?.name || 'Private Guide'}
                      </h4>
                      <div style={{ fontSize: '0.85rem', color: 'var(--primary-700)', fontWeight: 500, marginTop: '2px' }}>
                        {inq.guide?.title} • {inq.guide?.primaryCity}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        className="badge"
                        style={{
                          backgroundColor:
                            inq.status === 'responded'
                              ? 'var(--success-light)'
                              : 'var(--amber-100)',
                          color:
                            inq.status === 'responded'
                              ? 'var(--success-dark)'
                              : 'var(--amber-800)',
                          textTransform: 'capitalize',
                          fontWeight: 700,
                        }}
                      >
                        {inq.status === 'responded' ? 'Guide Responded' : 'Awaiting Guide Response'}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--slate-400)' }}>
                        {new Date(inq.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {inq.travelDates && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--slate-600)', marginBottom: '8px' }}>
                      <strong>Estimated Dates:</strong> {inq.travelDates}
                    </div>
                  )}

                  <div
                    style={{
                      backgroundColor: 'var(--slate-50)',
                      border: '1px solid var(--slate-200)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '12px 16px',
                      fontSize: '0.9rem',
                      color: 'var(--slate-700)',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-400)', textTransform: 'uppercase', marginBottom: '4px' }}>
                      Your Inquiry Note
                    </div>
                    {inq.message}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ACCOUNT & SECURITY */}
      {currentTab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px' }}>
          {/* Profile Form */}
          <div className="card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--slate-900)', marginBottom: '6px' }}>
              Personal Information
            </h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginBottom: '24px' }}>
              Update your name, mobile contact, and travel profile.
            </p>

            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="form-control"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="form-control"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Avatar Photo URL</label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Short Travel Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="form-control"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={updatingProfile}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {updatingProfile ? 'Saving Changes...' : 'Save Profile Details'}
              </button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="card" style={{ padding: '32px' }}>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--slate-900)', marginBottom: '6px' }}>
              Security & Password
            </h3>
            <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem', marginBottom: '24px' }}>
              Change your password securely.
            </p>

            <form onSubmit={handlePasswordSubmit}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password (Min. 6 characters)</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-control"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={changingPass}
                className="btn btn-outline"
                style={{ width: '100%', marginTop: '12px' }}
              >
                {changingPass ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal for Pending Bookings */}
      {payBooking && (
        <PaymentModal
          isOpen={!!payBooking}
          onClose={() => {
            setPayBooking(null);
            loadDashboardData();
          }}
          booking={payBooking}
          onSuccess={() => {
            setPayBooking(null);
            loadDashboardData();
          }}
        />
      )}

      {/* Edit Review Modal (within 24h) */}
      {editingReview && (
        <ReviewModal
          isOpen={!!editingReview}
          onClose={() => setEditingReview(null)}
          existingReview={editingReview}
          targetTitle={editingReview.destination?.title || editingReview.hotel?.name}
          onSuccess={() => {
            setEditingReview(null);
            loadDashboardData();
          }}
        />
      )}
    </div>
  );
};

export default UserDashboardPage;
