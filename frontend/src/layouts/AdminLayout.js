import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  TrendingUp,
  MessageSquare,
  Bell,
  Settings,
  Compass,
  LogOut,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAdminAlerts } from '../services/adminService';
import '../styles/admin.css';

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showAlertsPanel, setShowAlertsPanel] = useState(false);
  const navigate = useNavigate();

  // Periodic HTTP polling for admin alerts (every 30 seconds)
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await getAdminAlerts();
        if (res.success) {
          setAlerts(res.alerts || []);
          setUnreadCount(res.unreadCount || 0);
        }
      } catch (err) {
        console.warn('Alerts polling error:', err.message);
      }
    };

    fetchAlerts();
    const pollInterval = setInterval(fetchAlerts, 30000); // 30s polling
    return () => clearInterval(pollInterval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <Compass size={28} color="var(--primary-400)" />
          <h2>WayGoQuest Admin</h2>
        </div>

        <nav className="admin-nav">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/admin/users"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <Users size={19} />
            <span>User Management</span>
          </NavLink>

          <NavLink
            to="/admin/bookings"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <CalendarCheck size={19} />
            <span>Reservations</span>
          </NavLink>

          <NavLink
            to="/admin/analytics"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <TrendingUp size={19} />
            <span>Analytics & Trends</span>
          </NavLink>

          <NavLink
            to="/admin/feedback"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <MessageSquare size={19} />
            <span>Review Moderation</span>
          </NavLink>

          <NavLink
            to="/admin/settings"
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={19} />
            <span>System Settings</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar-footer">
          <Link
            to="/"
            className="btn btn-outline btn-sm"
            style={{
              borderColor: 'var(--slate-700)',
              color: 'var(--slate-300)',
              width: '100%',
              justifyContent: 'flex-start',
            }}
          >
            <ExternalLink size={16} /> <span>Traveler Portal</span>
          </Link>

          <button
            onClick={handleLogout}
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--danger)', width: '100%', justifyContent: 'flex-start' }}
          >
            <LogOut size={16} /> <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--slate-400)', textTransform: 'uppercase', fontWeight: 600 }}>
              Management Console
            </span>
            <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--slate-800)' }}>
              Welcome back, {user?.name}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Polling Alerts Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowAlertsPanel(!showAlertsPanel)}
                style={{
                  position: 'relative',
                  padding: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--slate-100)',
                  color: 'var(--slate-700)',
                }}
                aria-label="Admin Alerts"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      backgroundColor: 'var(--danger)',
                      color: '#ffffff',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {showAlertsPanel && (
                <div className="alerts-panel">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: 'var(--slate-800)' }}>Real-Time System Alerts</h4>
                    <span className="badge badge-primary">Polling Active</span>
                  </div>

                  {alerts.length === 0 ? (
                    <p style={{ color: 'var(--slate-500)', fontSize: '0.85rem', margin: '16px 0', textAlign: 'center' }}>
                      All systems operating smoothly. No pending alerts.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {alerts.map((alert, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '10px 12px',
                            backgroundColor: 'var(--slate-50)',
                            borderRadius: 'var(--radius-sm)',
                            borderLeft: `3px solid ${
                              alert.type === 'warning' ? 'var(--warning)' : 'var(--info)'
                            }`,
                            fontSize: '0.85rem',
                          }}
                        >
                          <div style={{ fontWeight: 600, color: 'var(--slate-800)', marginBottom: '2px' }}>
                            {alert.title}
                          </div>
                          <div style={{ color: 'var(--slate-600)', fontSize: '0.8rem' }}>{alert.message}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Admin Avatar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80'}
                alt={user?.name}
                style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <span className="badge badge-warning">Admin</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
