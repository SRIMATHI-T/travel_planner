import React from 'react';
import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  icon: Icon = Compass,
  title = 'No items found',
  message = 'We could not find any records matching your criteria.',
  actionText = null,
  actionLink = null,
  onAction = null,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={54} strokeWidth={1.5} color="var(--primary-600)" />
      </div>
      <h3 style={{ fontSize: '1.4rem', marginBottom: '8px', color: 'var(--slate-800)' }}>{title}</h3>
      <p style={{ color: 'var(--slate-500)', maxWidth: '420px', margin: '0 auto 24px auto', fontSize: '0.95rem' }}>
        {message}
      </p>
      {actionText && actionLink && (
        <Link to={actionLink} className="btn btn-primary">
          {actionText}
        </Link>
      )}
      {actionText && onAction && !actionLink && (
        <button onClick={onAction} className="btn btn-primary">
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
