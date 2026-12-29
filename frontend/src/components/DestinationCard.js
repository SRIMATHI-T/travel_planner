import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, ArrowRight } from 'lucide-react';

const DestinationCard = ({ destination }) => {
  if (!destination) return null;

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
        <img
          src={destination.coverImage}
          alt={destination.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
          className="dest-img"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <span
          className="badge badge-primary"
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            backgroundColor: 'rgba(15, 118, 110, 0.9)',
            color: '#ffffff',
            backdropFilter: 'blur(4px)',
            fontWeight: 700,
          }}
        >
          {destination.category || 'Destination'}
        </span>
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '16px',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            color: '#ffffff',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}
        >
          <Star size={14} fill="var(--accent-400)" color="var(--accent-400)" />
          {destination.rating ? destination.rating.toFixed(1) : '4.9'}
        </div>
      </div>

      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--slate-500)', fontSize: '0.85rem', marginBottom: '8px' }}>
          <MapPin size={15} color="var(--primary-600)" />
          <span>{destination.city}, {destination.country}</span>
        </div>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', color: 'var(--slate-900)' }}>
          <Link to={`/destinations/${destination.slug || destination._id}`}>
            {destination.title}
          </Link>
        </h3>

        <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', marginBottom: '18px', flex: 1, lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {destination.shortDescription || destination.description}
        </p>

        <div style={{ borderTop: '1px solid var(--slate-100)', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', display: 'block' }}>Avg. Daily Cost</span>
            <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary-800)' }}>
              ₹{(destination.averageCostPerDay || 2500).toLocaleString('en-IN')}
              <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--slate-500)' }}> / day</span>
            </span>
          </div>

          <Link
            to={`/destinations/${destination.slug || destination._id}`}
            className="btn btn-outline btn-sm"
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            Explore <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DestinationCard;
