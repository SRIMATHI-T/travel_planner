import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  CheckCircle2,
  XCircle,
  Star,
  CornerDownRight,
  Send,
  AlertCircle,
} from 'lucide-react';
import { getAdminFeedback, moderateFeedback } from '../services/adminService';
import StarRating from '../components/StarRating';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../context/ToastContext';

const AdminFeedbackPage = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Response Text state for each feedback
  const [responseInputs, setResponseInputs] = useState({});
  const { showToast } = useToast();

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const res = await getAdminFeedback({
        status: statusFilter,
        page,
        limit: 10,
      });

      if (res.success) {
        setFeedbackList(res.feedbackList || []);
        setTotalPages(res.pages || 1);
      }
    } catch (err) {
      showToast('Error loading feedback list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [statusFilter, page]);

  const handleModerate = async (id, isApproved) => {
    try {
      const res = await moderateFeedback(id, { isApproved });
      showToast(res.message, 'success');
      fetchFeedback();
    } catch (err) {
      showToast('Moderation action failed', 'error');
    }
  };

  const handleResponseSubmit = async (id) => {
    const text = responseInputs[id];
    if (!text || text.trim() === '') {
      showToast('Please type an official response', 'info');
      return;
    }

    try {
      const res = await moderateFeedback(id, { adminResponseText: text.trim() });
      showToast('Official concierge reply posted!', 'success');
      setResponseInputs((prev) => ({ ...prev, [id]: '' }));
      fetchFeedback();
    } catch (err) {
      showToast('Failed to post reply', 'error');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--slate-900)', marginBottom: '6px' }}>Feedback & Review Moderation</h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem' }}>
          Approve or reject traveler reviews for public display, audit aspect ratings, and publish official concierge responses.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '16px 24px', marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Filter Moderation Queue:</span>
        {['all', 'pending', 'approved'].map((f) => (
          <button
            key={f}
            onClick={() => {
              setStatusFilter(f);
              setPage(1);
            }}
            className={`btn btn-sm ${statusFilter === f ? 'btn-primary' : 'btn-outline'}`}
            style={{ textTransform: 'capitalize', borderRadius: 'var(--radius-full)' }}
          >
            {f === 'pending' ? 'Pending Approval' : f === 'approved' ? 'Approved & Public' : 'All Reviews'}
          </button>
        ))}
      </div>

      {/* Feedback List */}
      {loading ? (
        <LoadingSpinner text="Loading review moderation queue..." />
      ) : feedbackList.length === 0 ? (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--slate-500)' }}>
          No reviews in the selected moderation queue.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {feedbackList.map((item) => (
            <div key={item._id} className="card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={item.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                    alt={item.user?.name}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{item.user?.name || 'Traveler'}</div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                      Target: <strong>{item.destination?.title || item.hotel?.name || 'Experience'}</strong> ({item.targetType})
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <StarRating rating={item.overallRating} size={16} />
                  <span className={`badge ${item.isApproved ? 'badge-success' : 'badge-warning'}`}>
                    {item.isApproved ? 'Approved Public' : 'Pending Moderation'}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => handleModerate(item._id, true)}
                      disabled={item.isApproved}
                      className="btn btn-outline btn-sm"
                      title="Approve for public view"
                    >
                      <CheckCircle2 size={15} color="var(--success)" /> Approve
                    </button>
                    <button
                      onClick={() => handleModerate(item._id, false)}
                      disabled={!item.isApproved}
                      className="btn btn-ghost btn-sm"
                      style={{ color: 'var(--danger)' }}
                      title="Reject from public view"
                    >
                      <XCircle size={15} /> Reject
                    </button>
                  </div>
                </div>
              </div>

              <h4 style={{ fontSize: '1.1rem', color: 'var(--slate-900)', marginBottom: '8px' }}>{item.title}</h4>
              <p style={{ color: 'var(--slate-700)', fontSize: '0.925rem', lineHeight: 1.6, marginBottom: '16px' }}>
                {item.comment}
              </p>

              {/* Aspect ratings */}
              {item.aspectRatings && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
                  {Object.entries(item.aspectRatings).map(([k, v]) => (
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

              {/* Existing Response */}
              {item.adminResponse?.comment && (
                <div
                  style={{
                    backgroundColor: 'var(--primary-50)',
                    borderLeft: '3px solid var(--primary-700)',
                    padding: '12px 16px',
                    borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                    marginBottom: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary-900)' }}>
                    <CornerDownRight size={14} /> Official Response ({item.adminResponse.adminName})
                  </div>
                  <p style={{ color: 'var(--primary-950)', fontSize: '0.875rem', marginTop: '4px' }}>
                    {item.adminResponse.comment}
                  </p>
                </div>
              )}

              {/* Reply Input Box */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  value={responseInputs[item._id] || ''}
                  onChange={(e) => setResponseInputs({ ...responseInputs, [item._id]: e.target.value })}
                  placeholder="Type official concierge response..."
                  className="form-control"
                  style={{ fontSize: '0.85rem' }}
                />
                <button
                  type="button"
                  onClick={() => handleResponseSubmit(item._id)}
                  className="btn btn-primary btn-sm"
                >
                  <Send size={14} /> Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminFeedbackPage;
