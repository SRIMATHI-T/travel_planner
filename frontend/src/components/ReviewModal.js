import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, AlertCircle, X, Check } from 'lucide-react';
import StarRating from './StarRating';
import { createFeedback, updateFeedback } from '../services/feedbackService';
import { useToast } from '../context/ToastContext';

const ReviewModal = ({
  isOpen,
  onClose,
  targetType = 'destination',
  destinationId = null,
  hotelId = null,
  targetTitle = '',
  existingReview = null,
  onSuccess,
}) => {
  const [overallRating, setOverallRating] = useState(5);
  const [aspectRatings, setAspectRatings] = useState({
    cleanliness: 5,
    location: 5,
    value: 5,
    service: 5,
    amenities: 5,
  });
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [tripType, setTripType] = useState('Couples');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    if (existingReview) {
      setOverallRating(existingReview.overallRating || 5);
      setAspectRatings({
        cleanliness: existingReview.aspectRatings?.cleanliness || 5,
        location: existingReview.aspectRatings?.location || 5,
        value: existingReview.aspectRatings?.value || 5,
        service: existingReview.aspectRatings?.service || 5,
        amenities: existingReview.aspectRatings?.amenities || 5,
      });
      setTitle(existingReview.title || '');
      setComment(existingReview.comment || '');
      setTripType(existingReview.tripType || 'Couples');
    } else {
      setOverallRating(5);
      setAspectRatings({ cleanliness: 5, location: 5, value: 5, service: 5, amenities: 5 });
      setTitle('');
      setComment('');
      setTripType('Couples');
    }
  }, [existingReview, isOpen]);

  if (!isOpen) return null;

  const handleAspectChange = (aspect, value) => {
    setAspectRatings((prev) => ({ ...prev, [aspect]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !comment.trim()) {
      setError('Please provide both a headline and review text.');
      return;
    }
    if (comment.trim().length < 10) {
      setError('Review comment must be at least 10 characters.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (existingReview) {
        // Edit existing review
        const res = await updateFeedback(existingReview._id, {
          overallRating,
          aspectRatings,
          title,
          comment,
          tripType,
        });
        showToast(res.message || 'Review updated successfully!', 'success');
        if (onSuccess) onSuccess(res.feedback);
      } else {
        // Create new review
        const res = await createFeedback({
          targetType,
          destinationId: destinationId || undefined,
          hotelId: hotelId || undefined,
          overallRating,
          aspectRatings,
          title,
          comment,
          tripType,
        });
        showToast(res.message || 'Thank you for your review!', 'success');
        if (onSuccess) onSuccess(res.feedback);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const aspectLabels = [
    { key: 'cleanliness', label: 'Cleanliness & Hygiene' },
    { key: 'location', label: 'Location & Accessibility' },
    { key: 'value', label: 'Value for Money' },
    { key: 'service', label: 'Service & Hospitality' },
    { key: 'amenities', label: 'Amenities & Facilities' },
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={22} color="var(--primary-600)" />
            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>
              {existingReview ? 'Edit Your Review' : `Review ${targetTitle || 'Experience'}`}
            </h3>
          </div>
          <button onClick={onClose} className="modal-close">
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger)',
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Overall Rating */}
          <div
            style={{
              backgroundColor: 'var(--slate-50)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              marginBottom: '20px',
            }}
          >
            <label className="form-label" style={{ display: 'block', marginBottom: '8px' }}>
              Overall Experience Rating
            </label>
            <StarRating rating={overallRating} size={30} interactive={true} onRate={setOverallRating} />
            <span style={{ display: 'block', marginTop: '6px', fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>
              {overallRating === 5 && 'Outstanding (5/5)'}
              {overallRating === 4 && 'Very Good (4/5)'}
              {overallRating === 3 && 'Average (3/5)'}
              {overallRating === 2 && 'Poor (2/5)'}
              {overallRating === 1 && 'Terrible (1/5)'}
            </span>
          </div>

          {/* Detailed Aspect Ratings (Cleanliness, Location, Value, Service, Amenities) */}
          <div style={{ marginBottom: '20px' }}>
            <label className="form-label" style={{ marginBottom: '10px', display: 'block' }}>
              Detailed Aspect Ratings
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              {aspectLabels.map(({ key, label }) => (
                <div
                  key={key}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--slate-200)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <span style={{ fontSize: '0.825rem', color: 'var(--slate-700)', fontWeight: 500 }}>{label}</span>
                  <StarRating
                    rating={aspectRatings[key]}
                    size={16}
                    interactive={true}
                    onRate={(val) => handleAspectChange(key, val)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Trip Type */}
          <div className="form-group">
            <label className="form-label">Trip Type</label>
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value)}
              className="form-control"
            >
              <option value="Couples">Couples Getaway</option>
              <option value="Solo">Solo Traveler</option>
              <option value="Family">Family Holiday</option>
              <option value="Friends">Friends Adventure</option>
              <option value="Business">Business & Leisure</option>
            </select>
          </div>

          {/* Review Title */}
          <div className="form-group">
            <label className="form-label">Review Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Unforgettable sunset views and warm hospitality!"
              className="form-control"
              required
            />
          </div>

          {/* Review Comment */}
          <div className="form-group">
            <label className="form-label">Your Honest Feedback</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe your stay, favorite amenities, service highlights, or tips for fellow travelers..."
              className="form-control"
              required
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
            <button type="button" onClick={onClose} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : existingReview ? 'Save Changes' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
