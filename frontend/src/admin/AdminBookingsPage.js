import React, { useState, useEffect } from 'react';
import {
  Search,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  AlertCircle,
  FileText,
  Eye,
  X,
} from 'lucide-react';
import { getAdminBookings, updateBookingStatus } from '../services/adminService';
import { downloadInvoice } from '../services/bookingService';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBookings, setTotalBookings] = useState(0);

  // Detail / Action Modal
  const [activeBooking, setActiveBooking] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const { showToast } = useToast();

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await getAdminBookings({
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
        paymentStatus: paymentStatus !== 'all' ? paymentStatus : undefined,
        page,
        limit: 10,
      });

      if (res.success) {
        setBookings(res.bookings || []);
        setTotalPages(res.pages || 1);
        setTotalBookings(res.total || 0);
      }
    } catch (err) {
      showToast('Error loading bookings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [status, paymentStatus, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBookings();
  };

  const openActionModal = (booking) => {
    setActiveBooking(booking);
    setNewStatus(booking.status);
    setAdminNotes(booking.adminNotes || '');
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!activeBooking) return;

    setUpdating(true);
    try {
      const res = await updateBookingStatus(activeBooking._id, {
        status: newStatus !== activeBooking.status ? newStatus : undefined,
        adminNotes,
      });

      showToast(res.message, 'success');
      setActiveBooking(null);
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status transition denied', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--slate-900)', marginBottom: '6px' }}>Reservation Management</h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem' }}>
          Monitor, approve, reject, complete, and audit all hotel and suite reservations across the platform.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference #, guest name, or email..."
                className="form-control"
                style={{ paddingLeft: '38px' }}
              />
              <Search
                size={18}
                color="var(--slate-400)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px' }}
            >
              <option value="all">All Reservation Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px' }}
            >
              <option value="all">Payment: All</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending Payment</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px' }}>
            <LoadingSpinner text="Loading reservations..." />
          </div>
        ) : bookings.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--slate-500)' }}>
            No reservations found matching current criteria.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Guest Name</th>
                  <th>Hotel Property</th>
                  <th>Dates & Nights</th>
                  <th>Total Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--primary-800)', fontSize: '0.85rem' }}>
                        #{b.bookingNumber}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--slate-800)' }}>
                        {b.guestDetails?.fullName || b.user?.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                        {b.guestDetails?.email}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{b.hotel?.name || 'Hotel Stay'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                        {b.roomType?.name} ({b.numberOfRooms} Room)
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem', color: 'var(--slate-800)' }}>
                        {new Date(b.checkIn).toLocaleDateString()} &rarr; {new Date(b.checkOut).toLocaleDateString()}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>
                        {b.nights} Nights (Min. 2 verified)
                      </div>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.95rem', color: 'var(--slate-900)' }}>
                        ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${b.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          b.status === 'confirmed'
                            ? 'badge-success'
                            : b.status === 'pending'
                            ? 'badge-warning'
                            : b.status === 'cancelled' || b.status === 'rejected'
                            ? 'badge-danger'
                            : 'badge-info'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                        <button
                          onClick={() => openActionModal(b)}
                          className="btn btn-outline btn-sm"
                          title="Manage Booking & Status"
                        >
                          <Eye size={14} /> Review
                        </button>
                        {b.paymentStatus === 'paid' && (
                          <button
                            onClick={() => downloadInvoice(b._id, b.bookingNumber)}
                            className="btn btn-ghost btn-sm"
                            title="Download Tax Invoice (PDF)"
                          >
                            <Download size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--slate-100)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--slate-500)' }}>
            Page {page} of {totalPages} ({totalBookings} total bookings)
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn btn-outline btn-sm"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn btn-outline btn-sm"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Action & Status Transition Modal */}
      {activeBooking && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Booking #{activeBooking.bookingNumber}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                  Created on {new Date(activeBooking.createdAt).toLocaleString()}
                </span>
              </div>
              <button onClick={() => setActiveBooking(null)} className="modal-close">
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--slate-50)',
                border: '1px solid var(--slate-200)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                marginBottom: '20px',
                fontSize: '0.875rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--slate-500)' }}>Property:</span>
                <span style={{ fontWeight: 600 }}>{activeBooking.hotel?.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--slate-500)' }}>Room Category:</span>
                <span>{activeBooking.roomType?.name} ({activeBooking.numberOfRooms} Room)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--slate-500)' }}>Stay Dates:</span>
                <span>
                  {new Date(activeBooking.checkIn).toLocaleDateString()} to {new Date(activeBooking.checkOut).toLocaleDateString()} ({activeBooking.nights} Nts)
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--slate-500)' }}>Guest Details:</span>
                <span>{activeBooking.guestDetails?.fullName} ({activeBooking.guestDetails?.phone})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--slate-500)' }}>Total Financials:</span>
                <span style={{ fontWeight: 800, color: 'var(--primary-800)' }}>
                  ₹{(activeBooking.totalAmount || 0).toLocaleString('en-IN')} ({activeBooking.paymentStatus})
                </span>
              </div>
              {activeBooking.guestDetails?.specialRequests && (
                <div style={{ marginTop: '8px', borderTop: '1px dashed var(--slate-200)', paddingTop: '8px' }}>
                  <span style={{ color: 'var(--slate-500)' }}>Special Requests:</span>
                  <div style={{ fontStyle: 'italic', marginTop: '2px' }}>
                    "{activeBooking.guestDetails.specialRequests}"
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleStatusUpdate}>
              <div className="form-group">
                <label className="form-label">Update Status (Permitted Transitions)</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="form-control"
                >
                  <option value={activeBooking.status}>Current: {activeBooking.status.toUpperCase()}</option>
                  {activeBooking.status === 'pending' && (
                    <>
                      <option value="confirmed">Approve & Confirm</option>
                      <option value="rejected">Reject Reservation</option>
                      <option value="cancelled">Cancel Reservation</option>
                    </>
                  )}
                  {activeBooking.status === 'confirmed' && (
                    <>
                      <option value="completed">Mark as Completed</option>
                      <option value="cancelled">Cancel Stay</option>
                    </>
                  )}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Internal Administrator Notes</label>
                <textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="e.g. Verified photo ID on arrival, confirmed high floor room..."
                  className="form-control"
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" onClick={() => setActiveBooking(null)} className="btn btn-ghost">
                  Close
                </button>
                <button type="submit" disabled={updating} className="btn btn-primary">
                  {updating ? 'Saving...' : 'Save Updates'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingsPage;
