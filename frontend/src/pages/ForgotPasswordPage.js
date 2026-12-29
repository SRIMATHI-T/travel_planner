import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, Lock, AlertCircle, ArrowRight, CheckCircle2, ChevronLeft } from 'lucide-react';
import { forgotPassword, resetPassword } from '../services/authService';
import { useToast } from '../context/ToastContext';
import '../styles/auth.css';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState(1); // 1 = request OTP, 2 = enter OTP and new password
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [devOtp, setDevOtp] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await forgotPassword(email);
      showToast(res.message || 'Reset code sent to your email!', 'info');
      if (res.devOtp) setDevOtp(res.devOtp);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Could not find account.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await resetPassword({ email, otpCode, newPassword });
      showToast(res.message || 'Password reset successful! You may now login.', 'success');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Reset code is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <Link
          to="/login"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--primary-700)', fontWeight: 600, marginBottom: '20px' }}
        >
          <ChevronLeft size={16} /> Back to Login
        </Link>

        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--primary-50)', color: 'var(--primary-700)', marginBottom: '14px' }}>
            <KeyRound size={30} />
          </div>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--slate-900)', marginBottom: '6px' }}>
            {step === 1 ? 'Reset Your Password' : 'Enter Reset Code'}
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.925rem' }}>
            {step === 1
              ? 'Enter your registered email address and we will send a 6-digit verification code.'
              : `Enter the code dispatched to ${email} and set your new password.`}
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'var(--danger-bg)',
              color: 'var(--danger)',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '20px',
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {devOtp && step === 2 && (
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
                Dev Reset OTP Code
              </span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '4px', color: 'var(--primary-900)' }}>
                {devOtp}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOtpCode(devOtp)}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', padding: '4px 10px' }}
            >
              Fill
            </button>
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group">
              <label className="form-label">Registered Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="traveler@waygoquest.com"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Mail size={16} color="var(--slate-400)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '14px', borderRadius: 'var(--radius-md)' }}
            >
              {loading ? 'Sending Code...' : 'Send Reset Code'} <ArrowRight size={18} />
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label className="form-label">6-Digit OTP Code</label>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="000000"
                style={{ textAlign: 'center', letterSpacing: '6px', fontSize: '1.4rem', fontWeight: 700 }}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Lock size={16} color="var(--slate-400)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="form-control"
                  style={{ paddingLeft: '38px' }}
                  required
                />
                <Lock size={16} color="var(--slate-400)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '14px', borderRadius: 'var(--radius-md)' }}
            >
              {loading ? 'Updating Password...' : 'Reset Password & Sign In'} <ArrowRight size={18} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
