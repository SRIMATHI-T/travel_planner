import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, User, LogOut, LayoutDashboard, Shield, Menu, X, CalendarCheck, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import '../styles/navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    showToast('Signed out successfully.', 'info');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        {/* Brand */}
        <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
          <Compass className="brand-icon" size={28} />
          <span>WayGoQuest</span>
        </Link>

        {/* Links */}
        <ul className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <li>
            <NavLink
              to="/"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Discover
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/destinations"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Destinations
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/hotels"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Hotels & Resorts
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/guides"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Travel Guides
            </NavLink>
          </li>
          {isAdmin && (
            <li>
              <Link
                to="/admin/dashboard"
                className="badge badge-warning"
                style={{ padding: '6px 12px', fontSize: '0.8rem', textTransform: 'none' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Shield size={14} /> Admin Panel
              </Link>
            </li>
          )}
        </ul>

        {/* Actions */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="user-profile-menu" ref={dropdownRef}>
              <button
                className="user-avatar-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
              >
                <img
                  src={
                    user?.avatar ||
                    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
                  }
                  alt={user?.name || 'User'}
                  className="user-avatar-img"
                />
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--slate-800)' }}>
                  {user?.name?.split(' ')[0] || 'Traveler'}
                </span>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown">
                  <div style={{ padding: '10px 18px 8px 18px', borderBottom: '1px solid var(--slate-100)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.925rem', color: 'var(--slate-900)' }}>{user?.name}</div>
                    <div style={{ fontSize: '0.775rem', color: 'var(--slate-500)', wordBreak: 'break-all' }}>
                      {user?.email}
                    </div>
                  </div>

                  <Link
                    to="/dashboard"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <LayoutDashboard size={16} /> Traveler Dashboard
                  </Link>

                  <Link
                    to="/dashboard?tab=bookings"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <CalendarCheck size={16} /> My Reservations
                  </Link>

                  <Link
                    to="/dashboard?tab=feedback"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <Star size={16} /> My Reviews (24h)
                  </Link>

                  <Link
                    to="/dashboard?tab=profile"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={16} /> Account Profile
                  </Link>

                  {isAdmin && (
                    <>
                      <div className="dropdown-divider"></div>
                      <Link
                        to="/admin/dashboard"
                        className="dropdown-item"
                        style={{ color: 'var(--warning)', fontWeight: 600 }}
                        onClick={() => setDropdownOpen(false)}
                      >
                        <Shield size={16} /> Administrator Panel
                      </Link>
                    </>
                  )}

                  <div className="dropdown-divider"></div>
                  <button
                    onClick={handleLogout}
                    className="dropdown-item"
                    style={{ color: 'var(--danger)' }}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Create Account
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
