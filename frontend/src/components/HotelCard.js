import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, ShieldCheck, ArrowRight } from 'lucide-react';

const HotelCard = ({ hotel }) => {
  if (!hotel) return null;

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
        <img
          src={hotel.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'}
          alt={hotel.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            backgroundColor: '#ffffff',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex' }}>
            {[...Array(hotel.starRating || 5)].map((_, i) => (
              <Star key={i} size={12} fill="var(--accent-500)" color="var(--accent-500)" />
            ))}
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--slate-800)', marginLeft: '2px' }}>
            {hotel.starRating || 5}-Star
          </span>
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '16px',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            color: '#ffffff',
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}
        >
          <ShieldCheck size={14} color="var(--primary-400)" />
          <span>Min. 2 Nights Stay</span>
        </div>
      </div>

      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--slate-500)', fontSize: '0.85rem', marginBottom: '8px' }}>
          <MapPin size={15} color="var(--primary-600)" />
          <span>{hotel.city}{hotel.destination?.country ? `, ${hotel.destination.country}` : ''}</span>
        </div>

        <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--slate-900)' }}>
          <Link to={`/hotels/${hotel.slug || hotel._id}`}>
            {hotel.name}
          </Link>
        </h3>

        {/* Amenities preview */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
          {(hotel.amenities || []).slice(0, 3).map((amenity, idx) => (
            <span
              key={idx}
              style={{
                fontSize: '0.75rem',
                backgroundColor: 'var(--slate-100)',
                color: 'var(--slate-700)',
                padding: '3px 8px',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 500,
              }}
            >
              {amenity}
            </span>
          ))}
          {(hotel.amenities || []).length > 3 && (
            <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', alignSelf: 'center' }}>
              +{hotel.amenities.length - 3} more
            </span>
          )}
        </div>

        <div style={{ borderTop: '1px solid var(--slate-100)', paddingTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)', textTransform: 'uppercase', display: 'block' }}>Starting from</span>
            <span style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary-800)' }}>
              ₹{(hotel.pricePerNight || 15000).toLocaleString('en-IN')}
              <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--slate-500)' }}> / night</span>
            </span>
          </div>

          <Link
            to={`/hotels/${hotel.slug || hotel._id}`}
            className="btn btn-primary btn-sm"
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            Reserve <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;
