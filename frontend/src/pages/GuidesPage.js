import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Compass, Users, CheckCircle2, MessageSquare, X, Lock, ShieldCheck, Calendar } from 'lucide-react';
import GuideCard from '../components/GuideCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { getGuides, sendGuideInquiry } from '../services/guideService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const GuidesPage = () => {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [travelDates, setTravelDates] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchGuides = async () => {
    setLoading(true);
    try {
      const res = await getGuides({
        search: search || undefined,
        city: cityFilter !== 'All' ? cityFilter : undefined,
      });
      if (res.success) {
        setGuides(res.guides || []);
      }
    } catch (err) {
      console.error('Error fetching guides:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuides();
  }, [cityFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchGuides();
  };

  const handleConnectGuide = (guide) => {
    if (!isAuthenticated) {
      showToast('Please sign in to inquire with a private travel guide.', 'info');
      navigate('/login', { state: { from: { pathname: '/guides' } } });
      return;
    }
    setSelectedGuide(guide);
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to send an inquiry.', 'error');
      navigate('/login', { state: { from: { pathname: '/guides' } } });
      return;
    }
    setSubmitting(true);
    try {
      await sendGuideInquiry(selectedGuide._id, {
        message: inquiryMessage,
        travelDates,
      });
      setInquirySent(true);
      showToast(`Inquiry sent directly to ${selectedGuide.name}!`, 'success');
      setTimeout(() => {
        setSelectedGuide(null);
        setInquirySent(false);
        setInquiryMessage('');
        setTravelDates('');
      }, 2000);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to deliver inquiry. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const cities = ['All', 'Santorini', 'Zermatt', 'Kyoto', 'Bali', 'Positano & Amalfi'];

  return (
    <div>
      <div
        style={{
          background: 'linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.85)), url("https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1800&q=80") center/cover no-repeat',
          color: '#ffffff',
          padding: '80px 20px',
          textAlign: 'center',
        }}
      >
        <div className="container">
          <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--primary-300)' }}>
            Certified Local Experts & Curators
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '3rem', color: '#ffffff', margin: '12px 0' }}>
            Private Travel Guides
          </h1>
          <p style={{ maxWidth: '640px', margin: '0 auto', color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem' }}>
            Connect with seasoned historians, alpine climbers, and cultural curators for tailor-made walking tours and private expeditions.
          </p>
        </div>
      </div>

      <div className="container">
        {/* Filter Bar */}
        <div className="filter-bar">
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guide by name, language, or specialty..."
                className="form-control"
                style={{ paddingLeft: '38px' }}
              />
              <Search
                size={18}
                color="var(--slate-400)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>

          {/* Region Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Region:</label>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 14px' }}
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Global Regions' : c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Guides List */}
        {loading ? (
          <LoadingSpinner text="Finding certified travel curators..." />
        ) : guides.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No travel guides found"
            message="No guides currently match your selected filters. Try broadening your search."
            actionText="Clear Filters"
            onAction={() => {
              setSearch('');
              setCityFilter('All');
            }}
          />
        ) : (
          <div className="cards-grid" style={{ marginBottom: '60px' }}>
            {guides.map((guide) => (
              <GuideCard
                key={guide._id}
                guide={guide}
                onConnect={handleConnectGuide}
              />
            ))}
          </div>
        )}
      </div>

      {/* Guide Inquiry Modal */}
      {selectedGuide && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare size={20} color="var(--primary-600)" />
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Inquire with {selectedGuide.name}</h3>
              </div>
              <button onClick={() => setSelectedGuide(null)} className="modal-close">
                <X size={20} />
              </button>
            </div>

            {!isAuthenticated ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <Lock size={44} color="var(--primary-600)" style={{ margin: '0 auto 12px auto' }} />
                <h4 style={{ fontSize: '1.25rem', color: 'var(--slate-900)' }}>Sign In Required</h4>
                <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  You must be signed in with your WayGoQuest traveler account to send an inquiry to {selectedGuide.name}.
                </p>
                <button
                  onClick={() => navigate('/login', { state: { from: { pathname: '/guides' } } })}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  Sign In to Inquire
                </button>
              </div>
            ) : inquirySent ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <CheckCircle2 size={48} color="var(--success)" style={{ margin: '0 auto 12px auto' }} />
                <h4 style={{ fontSize: '1.3rem', color: 'var(--slate-900)' }}>Inquiry Delivered!</h4>
                <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem' }}>
                  {selectedGuide.name} has received your travel dates and itinerary request. You can track this in your traveler account.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendInquiry}>
                <div style={{ marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--slate-100)' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--slate-800)' }}>
                    Guide: {selectedGuide.name}
                  </div>
                  <div style={{ fontSize: '0.825rem', color: 'var(--slate-500)', marginTop: '2px' }}>
                    {selectedGuide.title} • {selectedGuide.primaryCity}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '14px' }}>
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} color="var(--primary-600)" /> Estimated Travel Dates (Optional)
                  </label>
                  <input
                    type="text"
                    value={travelDates}
                    onChange={(e) => setTravelDates(e.target.value)}
                    placeholder="e.g. 15 Nov 2026 - 20 Nov 2026"
                    className="form-control"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Itinerary Goals & Specific Requests</label>
                  <textarea
                    rows={4}
                    value={inquiryMessage}
                    onChange={(e) => setInquiryMessage(e.target.value)}
                    placeholder="e.g. Planning a 3-day trip. Interested in private historic walking tours, food markets, and photography spots..."
                    className="form-control"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  {submitting ? 'Delivering Inquiry...' : 'Send Private Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GuidesPage;
