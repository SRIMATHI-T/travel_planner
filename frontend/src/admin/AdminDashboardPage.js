import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  Clock,
  Compass,
  Building,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { getAdminDashboard } from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getAdminDashboard();
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Error fetching admin dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner fullScreen text="Loading administration analytics..." />;

  const stats = data || {};
  const statusCounts = stats.bookingStatusCounts || {};

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--slate-900)', marginBottom: '6px' }}>
          Operations & Financial Overview
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem' }}>
          Real-time metrics on user registrations, hotel reservations, platform revenue, and pending actions.
        </p>
      </div>

      {/* Stats Counter Grid */}
      <div className="admin-stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Travelers</span>
            <div className="stat-value">{stats.totalUsers || 0}</div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-50)', color: 'var(--primary-700)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Reservations</span>
            <div className="stat-value">{stats.totalBookings || 0}</div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--info-bg)', color: 'var(--info)' }}>
            <CalendarCheck size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Revenue</span>
            <div className="stat-value" style={{ color: 'var(--primary-800)' }}>
              ₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}>
            <CreditCard size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Monthly Revenue</span>
            <div className="stat-value" style={{ color: 'var(--success)' }}>
              ₹{(stats.monthlyRevenue || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-100)', color: 'var(--primary-800)' }}>
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending Approval</span>
            <div className="stat-value" style={{ color: 'var(--warning)' }}>
              {stats.pendingBookings || 0}
            </div>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'var(--warning-bg)', color: 'var(--warning)' }}>
            <Clock size={24} />
          </div>
        </div>
      </div>

      {/* Reservation Status Distribution Bar */}
      <div className="card" style={{ padding: '24px', marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.15rem', color: 'var(--slate-900)', marginBottom: '16px' }}>
          Booking Status Distribution
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '12px 16px', backgroundColor: 'var(--success-bg)', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase' }}>
              Confirmed
            </span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success)', marginTop: '4px' }}>
              {statusCounts.confirmed || 0}
            </div>
          </div>

          <div style={{ padding: '12px 16px', backgroundColor: 'var(--warning-bg)', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase' }}>
              Pending Action
            </span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--warning)', marginTop: '4px' }}>
              {statusCounts.pending || 0}
            </div>
          </div>

          <div style={{ padding: '12px 16px', backgroundColor: 'var(--info-bg)', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--info)', textTransform: 'uppercase' }}>
              Completed Stays
            </span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--info)', marginTop: '4px' }}>
              {statusCounts.completed || 0}
            </div>
          </div>

          <div style={{ padding: '12px 16px', backgroundColor: 'var(--danger-bg)', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase' }}>
              Cancelled / Rejected
            </span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--danger)', marginTop: '4px' }}>
              {(statusCounts.cancelled || 0) + (statusCounts.rejected || 0)}
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column: Recent Bookings & Registered Users */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '32px' }}>
        {/* Recent Bookings Table */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--slate-900)', margin: 0 }}>Recent Reservations</h3>
            <Link to="/admin/bookings" style={{ fontSize: '0.85rem', color: 'var(--primary-700)', fontWeight: 600 }}>
              View All &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Guest</th>
                  <th>Hotel</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentBookings || []).map((b) => (
                  <tr key={b._id}>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--slate-800)', fontSize: '0.85rem' }}>
                        #{b.bookingNumber}
                      </span>
                    </td>
                    <td>{b.user?.name || 'Guest'}</td>
                    <td>{b.hotel?.name || 'Hotel Stay'}</td>
                    <td>
                      <strong>₹{(b.totalAmount || 0).toLocaleString('en-IN')}</strong>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          b.status === 'confirmed'
                            ? 'badge-success'
                            : b.status === 'pending'
                            ? 'badge-warning'
                            : b.status === 'cancelled'
                            ? 'badge-danger'
                            : 'badge-info'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Registered Users */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--slate-900)', margin: 0 }}>Recent Travelers</h3>
            <Link to="/admin/users" style={{ fontSize: '0.85rem', color: 'var(--primary-700)', fontWeight: 600 }}>
              Manage Users &rarr;
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Verified</th>
                </tr>
              </thead>
              <tbody>
                {(stats.recentUsers || []).map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <img
                          src={u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                          alt={u.name}
                          style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                        />
                        <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>{u.name}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-600)' }}>{u.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.isVerified ? 'badge-info' : 'badge-warning'}`}>
                        {u.isVerified ? 'Yes' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
