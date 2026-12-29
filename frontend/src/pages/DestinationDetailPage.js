import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  Calendar,
  CloudSun,
  Coins,
  CheckCircle2,
  Building,
  MessageSquare,
  ArrowRight,
  ChevronLeft,
} from 'lucide-react';
import StarRating from '../components/StarRating';
import HotelCard from '../components/HotelCard';
import ReviewModal from '../components/ReviewModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { getPlaceDetails } from '../services/placeService';
import { getPublicFeedback } from '../services/feedbackService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/destinations.css';

const DestinationDetailPage = () => {
  const { slugOrId } = useParams();
  const [destination, setDestination] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [aspectAverages, setAspectAverages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getPlaceDetails(slugOrId);
      if (res.success && res.data) {
        setDestination(res.data);
        setHotels(res.hotels || []);

        // Load reviews for this destination
        const revRes = await getPublicFeedback({ destinationId: res.data._id });
        if (revRes.success) {
          setReviews(revRes.reviews || []);
          setAspectAverages(revRes.aspectAverages);
        }
      }
    } catch (err) {
      console.error('Error fetching destination details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [slugOrId]);

  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      showToast('Please sign in to share your travel review.', 'info');
      navigate('/login');
      return;
    }
    setReviewModalOpen(true);
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading destination experience..." />;
  if (!destination) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Destination Not Found</h2>
        <Link to="/destinations" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Back to Destinations
        </Link>
      </div>
    );
  }

  const galleryImages = [
    destination.coverImage,
    ...(destination.gallery || []),
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  ].slice(0, 5);

  return (
    <div style={{ paddingBottom: '80px' }}>
      {/* Breadcrumb Bar */}
      <div style={{ backgroundColor: 'var(--slate-50)', borderBottom: '1px solid var(--slate-200)', padding: '14px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link
            to="/destinations"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--primary-700)', fontWeight: 600 }}
          >
            <ChevronLeft size={16} /> Back to All Destinations
          </Link>
          <span className="badge badge-primary">{destination.category}</span>
        </div>
      </div>

      <div className="container" style={{ marginTop: '32px' }}>
        {/* Title Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--slate-500)', fontSize: '0.95rem', marginBottom: '6px' }}>
              <MapPin size={18} color="var(--primary-600)" />
              <span>{destination.city}, {destination.state ? `${destination.state}, ` : ''}{destination.country}</span>
            </div>
            <h1 style={{ fontSize: '2.5rem', color: 'var(--slate-900)' }}>{destination.title}</h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <StarRating rating={destination.rating || 4.9} size={18} />
                <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--slate-900)' }}>
                  {destination.rating ? destination.rating.toFixed(1) : '4.9'}
                </span>
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                {reviews.length || destination.reviewCount || 120} Verified Reviews
              </span>
            </div>
            <button onClick={handleWriteReviewClick} className="btn btn-outline btn-sm">
              <MessageSquare size={16} /> Write Review
            </button>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="dest-gallery-grid">
          <div className="dest-gallery-main">
            <img src={galleryImages[0]} alt={destination.title} className="dest-gallery-img" />
          </div>
          {galleryImages.slice(1, 5).map((imgUrl, i) => (
            <div key={i} style={{ overflow: 'hidden' }}>
              <img src={imgUrl} alt={`${destination.title} ${i + 2}`} className="dest-gallery-img" />
            </div>
          ))}
        </div>

        {/* Essential Trip Facts Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            backgroundColor: '#ffffff',
            border: '1px solid var(--slate-200)',
            borderRadius: 'var(--radius-lg)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            marginBottom: '40px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calendar size={22} color="var(--primary-700)" />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Best Time to Visit</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                {destination.bestTimeToVisit || 'October to April'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'var(--accent-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CloudSun size={22} color="var(--accent-600)" />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Current Climate</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--slate-800)' }}>
                {destination.weather?.temp || '24°C'} • {destination.weather?.condition || 'Sunny'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Coins size={22} color="var(--primary-700)" />
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>Estimated Daily Cost</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--primary-900)' }}>
                ₹{(destination.averageCostPerDay || 4500).toLocaleString('en-IN')} / person
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '40px' }}>
          {/* Left Column: Description & Highlights */}
          <div>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--slate-900)', marginBottom: '16px' }}>
              About {destination.title}
            </h2>
            <p style={{ color: 'var(--slate-700)', fontSize: '1.05rem', lineHeight: 1.8, marginBottom: '28px' }}>
              {destination.description}
            </p>

            <h3 style={{ fontSize: '1.3rem', color: 'var(--slate-900)', marginBottom: '12px' }}>
              Signature Experiences & Highlights
            </h3>
            <div className="highlights-grid">
              {(destination.highlights || [
                'Panoramic Sunset Viewpoints',
                'Private Coastal Catamaran Cruise',
                'Historic Guided Walking Trails',
                'Authentic Regional Cuisine Tasting',
              ]).map((highlight, idx) => (
                <div key={idx} className="highlight-item">
                  <CheckCircle2 size={18} color="var(--primary-700)" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>

            {/* Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '24px 0 40px 0' }}>
              {(destination.tags || []).map((t, idx) => (
                <span
                  key={idx}
                  style={{
                    backgroundColor: 'var(--slate-100)',
                    color: 'var(--slate-700)',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                >
                  #{t}
                </span>
              ))}
            </div>

            {/* Community Reviews Section */}
            <div style={{ marginTop: '48px', borderTop: '1px solid var(--slate-200)', paddingTop: '40px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <h3 style={{ fontSize: '1.6rem', color: 'var(--slate-900)', margin: 0 }}>
                    Guest Experiences & Reviews
                  </h3>
                  <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginTop: '4px' }}>
                    Authentic feedback verified from actual traveler stays.
                  </p>
                </div>
                <button onClick={handleWriteReviewClick} className="btn btn-primary btn-sm">
                  <MessageSquare size={15} /> Write a Review
                </button>
              </div>

              {/* Aspect Scores Breakdown */}
              {aspectAverages && (
                <div className="aspect-scores-box">
                  <h4 style={{ fontSize: '1rem', color: 'var(--slate-800)', marginBottom: '16px' }}>
                    Experience Scores Breakdown
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                    {[
                      { key: 'cleanliness', label: 'Cleanliness' },
                      { key: 'location', label: 'Location' },
                      { key: 'value', label: 'Value for Money' },
                      { key: 'service', label: 'Service' },
                      { key: 'amenities', label: 'Amenities' },
                    ].map(({ key, label }) => (
                      <div key={key} className="aspect-score-row">
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-700)', width: '90px' }}>
                          {label}
                        </span>
                        <div className="progress-bar-bg">
                          <div
                            className="progress-bar-fill"
                            style={{ width: `${((aspectAverages[key] || 5) / 5) * 100}%` }}
                          ></div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--slate-900)', width: '30px', textAlign: 'right' }}>
                          {aspectAverages[key] || '5.0'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews List */}
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem', fontStyle: 'italic', padding: '20px 0' }}>
                  No community reviews submitted yet for this destination. Be the first to share your journey!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid var(--slate-200)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '24px',
                        boxShadow: 'var(--shadow-xs)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={rev.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                            alt={rev.user?.name}
                            style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--slate-800)' }}>{rev.user?.name || 'Verified Traveler'}</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                              Trip: {rev.tripType || 'Couples'} • {new Date(rev.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <StarRating rating={rev.overallRating} size={15} />
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--slate-800)' }}>{rev.overallRating}.0</span>
                        </div>
                      </div>

                      <h4 style={{ fontSize: '1.05rem', color: 'var(--slate-900)', marginBottom: '8px' }}>{rev.title}</h4>
                      <p style={{ color: 'var(--slate-600)', fontSize: '0.925rem', lineHeight: 1.6 }}>{rev.comment}</p>

                      {/* Official Admin Response */}
                      {rev.adminResponse?.comment && (
                        <div
                          style={{
                            marginTop: '16px',
                            backgroundColor: 'var(--slate-50)',
                            borderLeft: '3px solid var(--primary-600)',
                            padding: '12px 16px',
                            borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                          }}
                        >
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-800)', textTransform: 'uppercase' }}>
                            Official Response from {rev.adminResponse.adminName}
                          </span>
                          <p style={{ color: 'var(--slate-700)', fontSize: '0.875rem', marginTop: '4px' }}>
                            {rev.adminResponse.comment}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Nearby Hotels & Quick Booking */}
          <div>
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid var(--slate-200)',
                borderRadius: 'var(--radius-xl)',
                padding: '28px',
                boxShadow: 'var(--shadow-md)',
                position: 'sticky',
                top: '100px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Building size={20} color="var(--primary-600)" />
                <h3 style={{ fontSize: '1.25rem', color: 'var(--slate-900)', margin: 0 }}>
                  Featured Accommodations
                </h3>
              </div>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.875rem', marginBottom: '20px' }}>
                Book vetted luxury hotels and private villas located right in {destination.city}.
              </p>

              {hotels.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem' }}>
                    Explore our full selection of resort accommodations.
                  </p>
                  <Link to="/hotels" className="btn btn-primary btn-sm" style={{ marginTop: '12px', width: '100%' }}>
                    Browse All Hotels
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {hotels.map((h) => (
                    <div
                      key={h._id}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        padding: '12px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--slate-100)',
                        backgroundColor: 'var(--slate-50)',
                      }}
                    >
                      <img
                        src={h.images?.[0] || destination.coverImage}
                        alt={h.name}
                        style={{ width: '80px', height: '80px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                      />
                      <div style={{ flex: 1 }}>
                        <h4 style={{ fontSize: '0.95rem', color: 'var(--slate-900)', marginBottom: '4px' }}>
                          <Link to={`/hotels/${h.slug || h._id}`} style={{ color: 'inherit' }}>
                            {h.name}
                          </Link>
                        </h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '6px' }}>
                          <Star size={12} fill="var(--accent-500)" color="var(--accent-500)" />
                          <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{h.userRating || 4.9}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>({h.starRating}★)</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--primary-800)' }}>
                            ₹{(h.pricePerNight || 12000).toLocaleString('en-IN')}/nt
                          </span>
                          <Link to={`/hotels/${h.slug || h._id}`} style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-700)' }}>
                            Reserve &rarr;
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Link to={`/hotels?destinationId=${destination._id}`} className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '8px' }}>
                    View All Hotels in {destination.city}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        targetType="destination"
        destinationId={destination._id}
        targetTitle={destination.title}
        onSuccess={() => loadData()}
      />
    </div>
  );
};

export default DestinationDetailPage;
