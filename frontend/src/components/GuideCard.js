import React from 'react';
import { Star, MapPin, Globe, CheckCircle2, MessageSquare, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const GuideCard = ({ guide, onConnect }) => {
  const { isAuthenticated } = useAuth();

  if (!guide) return null;

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '24px' }}>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
        <img
          src={guide.avatar}
          alt={guide.name}
          style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary-100)' }}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';
          }}
        />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <h4 style={{ fontSize: '1.15rem', color: 'var(--slate-900)', margin: 0 }}>{guide.name}</h4>
            <CheckCircle2 size={16} color="var(--primary-600)" />
          </div>
          <p style={{ color: 'var(--primary-700)', fontSize: '0.85rem', fontWeight: 600, marginTop: '2px' }}>
            {guide.title}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', fontSize: '0.8rem', color: 'var(--slate-500)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <Star size={13} fill="var(--accent-500)" color="var(--accent-500)" />
              <strong style={{ color: 'var(--slate-800)' }}>{guide.rating || 4.9}</strong>
              <span>({guide.reviewCount || 100})</span>
            </div>
            <span>•</span>
            <span>{guide.experienceYears}+ yrs exp</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--slate-600)', fontSize: '0.85rem', marginBottom: '10px' }}>
        <MapPin size={15} color="var(--primary-600)" />
        <span>{guide.primaryCity}</span>
      </div>

      <p style={{ color: 'var(--slate-600)', fontSize: '0.875rem', marginBottom: '16px', lineClamp: 3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {guide.bio}
      </p>

      {/* Expertise Tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
        {(guide.expertise || []).map((exp, idx) => (
          <span
            key={idx}
            style={{
              fontSize: '0.75rem',
              backgroundColor: 'var(--primary-50)',
              color: 'var(--primary-800)',
              padding: '3px 8px',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 500,
            }}
          >
            {exp}
          </span>
        ))}
      </div>

      {/* Languages */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--slate-500)', marginBottom: '20px' }}>
        <Globe size={14} />
        <span>Languages: {(guide.languages || []).join(', ')}</span>
      </div>

      <div style={{ borderTop: '1px solid var(--slate-100)', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', display: 'block' }}>Daily Itinerary Rate</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary-800)' }}>
            ₹{(guide.dailyRate || 6500).toLocaleString('en-IN')}
            <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--slate-500)' }}> / day</span>
          </span>
        </div>

        <button
          onClick={() => onConnect && onConnect(guide)}
          className={`btn btn-sm ${isAuthenticated ? 'btn-primary' : 'btn-outline'}`}
          style={{ borderRadius: 'var(--radius-full)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          title={isAuthenticated ? 'Inquire with this guide' : 'Sign in required to send inquiry'}
        >
          {isAuthenticated ? (
            <>
              <MessageSquare size={14} /> Inquire
            </>
          ) : (
            <>
              <Lock size={13} /> Sign in to Inquire
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default GuideCard;
