import React, { useState, useEffect } from 'react';
import { Mail, Phone, KeyRound, AlertCircle, ArrowRight, RefreshCw, X } from 'lucide-react';
import { resendOtp } from '../services/authService';
import { useToast } from '../context/ToastContext';

const OtpModal = ({ isOpen, onClose, email, phone, verificationType = 'email', devOtp = null, onVerifySuccess }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [resending, setResending] = useState(false);
  const [currentDevOtp, setCurrentDevOtp] = useState(devOtp);
  const { showToast } = useToast();

  useEffect(() => {
    if (devOtp) setCurrentDevOtp(devOtp);
  }, [devOtp]);

  useEffect(() => {
    let interval = null;
    if (isOpen && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onVerifySuccess(otp);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    try {
      const res = await resendOtp(email);
      showToast(res.message || 'New OTP dispatched!', 'info');
      if (res.devOtp) setCurrentDevOtp(res.devOtp);
      setTimer(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <KeyRound size={22} color="var(--primary-600)" />
            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Verify Your Account</h3>
          </div>
          <button onClick={onClose} className="modal-close">
            <X size={20} />
          </button>
        </div>

        <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem', marginBottom: '16px' }}>
          We have dispatched a 6-digit one-time password to{' '}
          <strong>{verificationType === 'sms' && phone ? phone : email}</strong>.
        </p>

        {currentDevOtp && (
          <div
            style={{
              backgroundColor: 'var(--primary-50)',
              border: '1.5px dashed var(--primary-600)',
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-800)', textTransform: 'uppercase' }}>
                Test Mode Simulation OTP
              </span>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '4px', color: 'var(--primary-900)' }}>
                {currentDevOtp}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOtp(currentDevOtp)}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', padding: '6px 12px' }}
            >
              Auto-Fill
            </button>
          </div>
        )}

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
          <div className="form-group">
            <label className="form-label" style={{ textAlign: 'center' }}>
              Enter 6-Digit Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              style={{
                fontSize: '1.8rem',
                textAlign: 'center',
                letterSpacing: '8px',
                fontWeight: 700,
                color: 'var(--primary-900)',
                padding: '12px',
              }}
              className="form-control"
              autoFocus
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: '16px' }}
            disabled={loading || otp.length < 6}
          >
            {loading ? 'Verifying...' : 'Verify & Continue'} <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--slate-500)' }}>
          Didn't receive the code?{' '}
          {timer > 0 ? (
            <span style={{ fontWeight: 600, color: 'var(--slate-700)' }}>Resend in {timer}s</span>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              style={{ color: 'var(--primary-700)', fontWeight: 600, textDecoration: 'underline' }}
            >
              {resending ? 'Sending...' : 'Resend Code'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OtpModal;
