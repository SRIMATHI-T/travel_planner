import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating = 5, max = 5, size = 16, interactive = false, onRate = null }) => {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
      {[...Array(max)].map((_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= Math.round(rating);

        return (
          <span
            key={i}
            onClick={() => interactive && onRate && onRate(starValue)}
            style={{
              cursor: interactive ? 'pointer' : 'default',
              transition: 'transform 0.15s ease',
              display: 'inline-flex',
            }}
            onMouseEnter={(e) => {
              if (interactive) e.currentTarget.style.transform = 'scale(1.2)';
            }}
            onMouseLeave={(e) => {
              if (interactive) e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <Star
              size={size}
              fill={isFilled ? 'var(--accent-500)' : 'transparent'}
              color={isFilled ? 'var(--accent-500)' : 'var(--slate-300)'}
            />
          </span>
        );
      })}
    </div>
  );
};

export default StarRating;
