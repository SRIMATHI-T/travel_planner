import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        textAlign: 'center',
        padding: '40px 20px',
      }}
    >
      <Compass size={64} color="var(--primary-600)" style={{ marginBottom: '16px' }} />
      <h1 style={{ fontSize: '3rem', color: 'var(--slate-900)', marginBottom: '8px' }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', color: 'var(--slate-700)', marginBottom: '12px' }}>Destination Not Found</h2>
      <p style={{ color: 'var(--slate-500)', maxWidth: '440px', marginBottom: '28px' }}>
        The path you were navigating doesn't exist or has moved. Return to the WayGoQuest home port.
      </p>
      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={16} /> Return to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
