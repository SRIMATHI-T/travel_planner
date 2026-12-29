import React from 'react';

const LoadingSpinner = ({ text = 'Loading WayGoQuest...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '80vh',
          gap: '16px',
        }}
      >
        <div className="spinner"></div>
        <p style={{ color: 'var(--slate-600)', fontSize: '0.95rem', fontWeight: 500 }}>{text}</p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 0',
        gap: '12px',
      }}
    >
      <div className="spinner"></div>
      {text && <p style={{ color: 'var(--slate-500)', fontSize: '0.875rem' }}>{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
