import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, Calendar, Coins, Compass, Award } from 'lucide-react';
import { getAdminAnalytics } from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await getAdminAnalytics();
        if (res.success) {
          setData(res.analytics);
        }
      } catch (err) {
        console.error('Analytics load error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <LoadingSpinner fullScreen text="Compiling financial & business intelligence..." />;

  const analytics = data || {};
  const revenueTrends = analytics.revenueTrends || [];
  const userRegistrationTrends = analytics.userRegistrationTrends || [];
  const popularDestinations = analytics.popularDestinationsBooked || [];

  const maxRevenue = Math.max(...revenueTrends.map((r) => r.revenue), 100000);

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--slate-900)', marginBottom: '6px' }}>Platform Analytics & Trends</h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem' }}>
          Visual performance metrics on revenue generation, traveler registrations, and destination demand.
        </p>
      </div>

      {/* 2-Column: Revenue Trends & User Registration */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '32px', marginBottom: '32px' }}>
        {/* Revenue Trends */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Coins size={22} color="var(--primary-700)" />
            <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-900)', margin: 0 }}>
              Monthly Revenue Performance
            </h3>
          </div>

          {revenueTrends.length === 0 ? (
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', fontStyle: 'italic' }}>
              No paid transactions recorded in recent months yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {revenueTrends.map((rev, idx) => {
                const percentage = Math.round((rev.revenue / maxRevenue) * 100);
                return (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--slate-700)' }}>{rev.month}</span>
                      <span style={{ fontWeight: 700, color: 'var(--primary-900)' }}>
                        ₹{rev.revenue.toLocaleString('en-IN')} ({rev.bookings} bookings)
                      </span>
                    </div>
                    <div style={{ height: '12px', backgroundColor: 'var(--slate-100)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.max(percentage, 5)}%`,
                          background: 'linear-gradient(90deg, var(--primary-600) 0%, var(--primary-800) 100%)',
                          borderRadius: 'var(--radius-full)',
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* User Registration Velocity */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Users size={22} color="var(--primary-700)" />
            <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-900)', margin: 0 }}>
              Traveler Growth Velocity
            </h3>
          </div>

          {userRegistrationTrends.length === 0 ? (
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', fontStyle: 'italic' }}>
              New user registrations will populate here.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {userRegistrationTrends.map((u, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', backgroundColor: 'var(--slate-50)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--slate-800)' }}>{u.month}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-primary">+{u.users} Travelers</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Popular Destinations Booked */}
      <div className="card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <Compass size={22} color="var(--primary-700)" />
          <h3 style={{ fontSize: '1.2rem', color: 'var(--slate-900)', margin: 0 }}>
            Top Booked Destinations Portfolio
          </h3>
        </div>

        {popularDestinations.length === 0 ? (
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            Popular destinations will display once confirmed reservations occur.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Location</th>
                  <th>Total Reservations</th>
                  <th>Generated Revenue</th>
                </tr>
              </thead>
              <tbody>
                {popularDestinations.map((d, idx) => (
                  <tr key={idx}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={d.coverImage}
                          alt={d.title}
                          style={{ width: '48px', height: '40px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                        />
                        <span style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{d.title}</span>
                      </div>
                    </td>
                    <td>
                      {d.city}, {d.country}
                    </td>
                    <td>
                      <strong>{d.totalBookings} Stays</strong>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--primary-800)' }}>
                        ₹{(d.revenue || 0).toLocaleString('en-IN')}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
