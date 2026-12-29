import React, { useState, useEffect } from 'react';
import { Settings, ShieldCheck, Zap, Mail, Phone, Save, CheckCircle2 } from 'lucide-react';
import { getAdminSettings, updateAdminSettings } from '../services/adminService';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminSettingsPage = () => {
  const [settings, setSettings] = useState({
    paymentMode: 'mock',
    otpMode: 'auto',
    minStayDays: 2,
    allowCancellationsHours: 48,
    siteName: 'WayGoQuest',
    supportEmail: 'support@waygoquest.com',
    emergencyPhone: '+91 98765 43210',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getAdminSettings();
        if (res.success && res.settings) {
          setSettings(res.settings);
        }
      } catch (err) {
        console.error('Settings fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateAdminSettings(settings);
      showToast(res.message || 'System settings saved successfully!', 'success');
    } catch (err) {
      showToast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Loading administrative system settings..." />;

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--slate-900)', marginBottom: '6px' }}>System Configuration & Settings</h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem' }}>
          Configure payment gateways, OTP delivery simulations, stay constraints, and company contact metadata.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Section 1: Payment & Gateway Configuration */}
        <div className="card" style={{ padding: '28px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Zap size={22} color="var(--primary-700)" />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--slate-900)', margin: 0 }}>
              Payment Gateway Mode
            </h3>
          </div>
          <p style={{ color: 'var(--slate-600)', fontSize: '0.875rem', marginBottom: '20px' }}>
            Choose whether reservation checkouts run in verified Sandbox Mock Mode or live Razorpay card/UPI processing.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div
              onClick={() => setSettings({ ...settings, paymentMode: 'mock' })}
              style={{
                border: `2px solid ${settings.paymentMode === 'mock' ? 'var(--primary-600)' : 'var(--slate-200)'}`,
                backgroundColor: settings.paymentMode === 'mock' ? 'var(--primary-50)' : '#ffffff',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <strong style={{ color: 'var(--slate-900)' }}>Mock Payment Mode</strong>
                {settings.paymentMode === 'mock' && <CheckCircle2 size={18} color="var(--primary-600)" />}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--slate-500)', margin: 0 }}>
                Instant simulated verification with full PDFKit tax invoice generation without live card charges.
              </p>
            </div>

            <div
              onClick={() => setSettings({ ...settings, paymentMode: 'razorpay' })}
              style={{
                border: `2px solid ${settings.paymentMode === 'razorpay' ? 'var(--primary-600)' : 'var(--slate-200)'}`,
                backgroundColor: settings.paymentMode === 'razorpay' ? 'var(--primary-50)' : '#ffffff',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <strong style={{ color: 'var(--slate-900)' }}>Razorpay Production/Test</strong>
                {settings.paymentMode === 'razorpay' && <CheckCircle2 size={18} color="var(--primary-600)" />}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--slate-500)', margin: 0 }}>
                Standard Razorpay Checkout dialog for live test/production merchant credentials.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Reservation Rules */}
        <div className="card" style={{ padding: '28px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <ShieldCheck size={22} color="var(--primary-700)" />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--slate-900)', margin: 0 }}>
              Reservation Policies & Stay Constraints
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Minimum Stay Requirement (Nights)</label>
              <input
                type="number"
                min={2}
                max={14}
                value={settings.minStayDays}
                onChange={(e) => setSettings({ ...settings, minStayDays: Number(e.target.value) })}
                className="form-control"
                required
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                Enforced across all properties (Default: 2 nights)
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Cancellation Notice Window (Hours)</label>
              <input
                type="number"
                min={24}
                max={168}
                value={settings.allowCancellationsHours}
                onChange={(e) => setSettings({ ...settings, allowCancellationsHours: Number(e.target.value) })}
                className="form-control"
                required
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                Full refund eligibility threshold (Default: 48 hours)
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Concierge & Contact Branding */}
        <div className="card" style={{ padding: '28px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <Settings size={22} color="var(--primary-700)" />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--slate-900)', margin: 0 }}>
              Company Branding & Concierge Contact
            </h3>
          </div>

          <div className="form-group">
            <label className="form-label">Application Title</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="form-control"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label">Concierge Support Email</label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Emergency Traveler Helpline</label>
              <input
                type="text"
                value={settings.emergencyPhone}
                onChange={(e) => setSettings({ ...settings, emergencyPhone: e.target.value })}
                className="form-control"
                required
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn btn-primary btn-lg"
          style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
        >
          <Save size={18} /> {saving ? 'Saving System Configuration...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
};

export default AdminSettingsPage;
