import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Compass, ShieldCheck, Sparkles, Award, Users, CreditCard, ChevronRight } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import HotelCard from '../components/HotelCard';
import GuideCard from '../components/GuideCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getFeaturedPlaces, getPlaces } from '../services/placeService';
import { getFeaturedHotels } from '../services/hotelService';
import { getGuides } from '../services/guideService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/home.css';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('All');
  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [destRes, hotelRes, guideRes] = await Promise.all([
          getPlaces({ limit: 6 }),
          getFeaturedHotels(),
          getGuides(),
        ]);

        if (destRes.success) setDestinations(destRes.data || []);
        if (hotelRes.success) setHotels(hotelRes.data || []);
        if (guideRes.success) setGuides((guideRes.guides || []).slice(0, 3));
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const redirectToLogin = (pathname = '/', search = '') => {
    showToast('Please sign in to explore destinations, hotels, and guides.', 'info');
    navigate('/login', { state: { from: { pathname, search } } });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (searchCategory && searchCategory !== 'All') params.set('category', searchCategory);
    const searchStr = params.toString() ? `?${params.toString()}` : '';
    if (!isAuthenticated) {
      redirectToLogin('/destinations', searchStr);
      return;
    }
    navigate(`/destinations${searchStr}`);
  };

  const handleCategoryFilter = async (category) => {
    if (!isAuthenticated) {
      redirectToLogin('/destinations', category === 'All' ? '' : `?category=${encodeURIComponent(category)}`);
      return;
    }
    setActiveTab(category);
    setLoading(true);
    try {
      const res = await getPlaces({
        category: category === 'All' ? undefined : category,
        limit: 6,
      });
      if (res.success) {
        setDestinations(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['All', 'Island', 'Mountain', 'Heritage', 'Beach', 'Cultural'];

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-tag">
            <Sparkles size={16} /> Exclusive Luxury Travel & Curated Stays
          </div>
          <h1 className="hero-title">Discover the World’s Most Extraordinary Havens</h1>
          <p className="hero-subtitle">
            Immerse yourself in cliffside villas, alpine retreats, and authentic cultural expeditions with seamless hotel booking and verified local guides.
          </p>

          {/* Floating Search Form */}
          <form onSubmit={handleSearchSubmit} className="search-bar-card">
            <div className="search-field">
              <label className="search-label">
                <MapPin size={14} color="var(--primary-600)" /> Destination or Landmark
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Where would you like to quest?"
                className="search-input"
              />
            </div>

            <div className="search-field">
              <label className="search-label">
                <Compass size={14} color="var(--primary-600)" /> Travel Style
              </label>
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="search-input"
                style={{ cursor: 'pointer' }}
              >
                <option value="All">All Categories</option>
                <option value="Island">Tropical Island</option>
                <option value="Mountain">Alpine Mountain</option>
                <option value="Heritage">Royal Heritage</option>
                <option value="Beach">Private Beach</option>
                <option value="Cultural">Historic & Cultural</option>
              </select>
            </div>

            <div className="search-field">
              <label className="search-label">Stay Rule</label>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>
                Min. 2 Nights
              </span>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ borderRadius: 'var(--radius-lg)' }}>
              <Search size={18} /> Find Escapes
            </button>
          </form>
        </div>
      </section>

      {/* 2. Stats Bar */}
      <div className="stats-bar">
        <div className="container stats-grid">
          <div>
            <div className="stat-num">50+</div>
            <div className="stat-desc">Iconic Destinations</div>
          </div>
          <div>
            <div className="stat-num">120+</div>
            <div className="stat-desc">5-Star Verified Resorts</div>
          </div>
          <div>
            <div className="stat-num">100%</div>
            <div className="stat-desc">Verified Guest Reviews</div>
          </div>
          <div>
            <div className="stat-num">24/7</div>
            <div className="stat-desc">Dedicated Concierge</div>
          </div>
        </div>
      </div>

      {/* 3. Featured Destinations */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Destination Discovery</span>
            <h2 className="section-title">Enchanting Escapes Around the Globe</h2>
            <p className="section-subtitle">
              From whitewashed Santorini cliffs to sacred Kyoto shrines, explore our handpicked sanctuary portfolio.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="category-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryFilter(cat)}
                className={`category-pill ${activeTab === cat ? 'active' : ''}`}
              >
                {cat === 'All' ? 'All Destinations' : cat}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching destinations..." />
          ) : (
            <div className="cards-grid">
              {destinations.map((dest) => (
                <div
                  key={dest._id}
                  onClickCapture={(e) => {
                    if (!isAuthenticated) {
                      e.preventDefault();
                      e.stopPropagation();
                      redirectToLogin(`/destinations/${dest.slug || dest._id}`);
                    }
                  }}
                  style={!isAuthenticated ? { cursor: 'pointer' } : undefined}
                >
                  <DestinationCard destination={dest} />
                </div>
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <button
              onClick={() => (isAuthenticated ? navigate('/destinations') : redirectToLogin('/destinations'))}
              className="btn btn-outline btn-lg"
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              View All Destinations <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* 4. Handpicked Boutique Hotels */}
      <section className="section-padding bg-slate">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Luxury Accommodations</span>
            <h2 className="section-title">Boutique Stays & Overwater Havens</h2>
            <p className="section-subtitle">
              Enjoy guaranteed best rates, premium amenities, private plunge pools, and seamless minimum 2-night bookings.
            </p>
          </div>

          <div className="cards-grid">
            {hotels.map((hotel) => (
              <div
                key={hotel._id}
                onClickCapture={(e) => {
                  if (!isAuthenticated) {
                    e.preventDefault();
                    e.stopPropagation();
                    redirectToLogin(`/hotels/${hotel.slug || hotel._id}`);
                  }
                }}
                style={!isAuthenticated ? { cursor: 'pointer' } : undefined}
              >
                <HotelCard hotel={hotel} />
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <button
              onClick={() => (isAuthenticated ? navigate('/hotels') : redirectToLogin('/hotels'))}
              className="btn btn-primary btn-lg"
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Explore All Hotels & Resorts <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Expert Travel Guides */}
      <section className="section-padding">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Local Expertise</span>
            <h2 className="section-title">Explore with Master Guides</h2>
            <p className="section-subtitle">
              Certified historians, high-altitude mountaineers, and cultural curators ready to bring destinations alive.
            </p>
          </div>

          <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
            {guides.map((guide) => (
              <div
                key={guide._id}
                onClickCapture={(e) => {
                  if (!isAuthenticated) {
                    e.preventDefault();
                    e.stopPropagation();
                    redirectToLogin('/guides');
                  }
                }}
                style={!isAuthenticated ? { cursor: 'pointer' } : undefined}
              >
                <GuideCard
                  guide={guide}
                  onConnect={() => navigate('/guides')}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Why WayGoQuest */}
      <section className="section-padding bg-slate">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">The WayGoQuest Standard</span>
            <h2 className="section-title">Designed for Discerning Travelers</h2>
            <p className="section-subtitle">
              Every property is audited, every guide is certified, and every payment is securely processed with instant tax invoices.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <ShieldCheck size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Curated Minimum Stay Rules</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.925rem' }}>
                We enforce a 2-night minimum stay policy to ensure immersive, unhurried experiences for guests and preserve hotel quality standards.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <CreditCard size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Razorpay & Mock Checkout</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.925rem' }}>
                Seamlessly pay with cards, UPI, or Razorpay NetBanking. Test instantly in Sandbox mode with full server-verified simulation.
              </p>
            </div>

            <div className="feature-box">
              <div className="feature-icon-wrapper">
                <Award size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>Instant PDF Invoices</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.925rem' }}>
                Receive beautifully formatted, computer-generated PDF tax invoices powered by PDFKit immediately upon successful reservation payment.
              </p>
            </div>
          </div>

          {/* CTA Banner */}
          <div className="cta-banner">
            <h2 style={{ color: '#ffffff', fontSize: '2.4rem', marginBottom: '16px' }}>
              Begin Your Journey with WayGoQuest
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.9)', maxWidth: '580px', margin: '0 auto 32px auto', fontSize: '1.1rem' }}>
              Create your complimentary traveler account today and unlock exclusive rates, personal itinerary planning, and priority concierge.
            </p>
            <button
              onClick={() => navigate('/register')}
              className="btn btn-secondary btn-lg"
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              Create Free Account <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
