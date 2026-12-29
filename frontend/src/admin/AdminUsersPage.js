import React, { useState, useEffect } from 'react';
import { Search, UserCheck, UserX, CheckCircle2, Trash2, Shield, AlertCircle } from 'lucide-react';
import { getAdminUsers, updateUserStatus, deleteUser, bulkUserAction } from '../services/adminService';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [verified, setVerified] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  // Bulk selection
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const { showToast } = useToast();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getAdminUsers({
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
        verified: verified !== 'all' ? verified : undefined,
        page,
        limit: 10,
      });

      if (res.success) {
        setUsers(res.users || []);
        setTotalPages(res.pages || 1);
        setTotalUsers(res.total || 0);
        setSelectedUserIds([]);
      }
    } catch (err) {
      showToast('Error loading users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [status, verified, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    try {
      const res = await updateUserStatus(user._id, { status: nextStatus });
      showToast(res.message, 'success');
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user', 'error');
    }
  };

  const handleToggleVerify = async (user) => {
    try {
      const res = await updateUserStatus(user._id, { isVerified: !user.isVerified });
      showToast(res.message, 'success');
      fetchUsers();
    } catch (err) {
      showToast('Failed to toggle verification', 'error');
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to permanently delete user account: ${user.name}?`)) return;

    try {
      const res = await deleteUser(user._id);
      showToast(res.message, 'success');
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  // Bulk actions
  const handleBulkAction = async (action) => {
    if (selectedUserIds.length === 0) {
      showToast('Please select at least one user', 'info');
      return;
    }
    if (action === 'delete' && !window.confirm(`Are you sure you want to delete ${selectedUserIds.length} users?`)) {
      return;
    }

    try {
      const res = await bulkUserAction(selectedUserIds, action);
      showToast(res.message, 'success');
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Bulk action failed', 'error');
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedUserIds(users.map((u) => u._id));
    } else {
      setSelectedUserIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '2rem', color: 'var(--slate-900)', marginBottom: '6px' }}>User Management</h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.95rem' }}>
          Search, activate, suspend, verify, and manage user accounts with bulk actions.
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
                placeholder="Search user by name, email, or phone..."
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
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>

            <select
              value={verified}
              onChange={(e) => setVerified(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px' }}
            >
              <option value="all">Verification: All</option>
              <option value="true">Verified Only</option>
              <option value="false">Unverified Only</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Controls */}
        {selectedUserIds.length > 0 && (
          <div
            style={{
              marginTop: '16px',
              padding: '12px 16px',
              backgroundColor: 'var(--primary-50)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary-900)' }}>
              {selectedUserIds.length} user(s) selected
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => handleBulkAction('activate')} className="btn btn-primary btn-sm">
                Bulk Activate
              </button>
              <button onClick={() => handleBulkAction('suspend')} className="btn btn-outline btn-sm">
                Bulk Suspend
              </button>
              <button onClick={() => handleBulkAction('verify')} className="btn btn-outline btn-sm">
                Bulk Verify
              </button>
              <button onClick={() => handleBulkAction('delete')} className="btn btn-danger btn-sm">
                Bulk Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px' }}>
            <LoadingSpinner text="Loading user directory..." />
          </div>
        ) : users.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--slate-500)' }}>
            No users found matching your filters.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      checked={selectedUserIds.length === users.length && users.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Traveler</th>
                  <th>Contact Info</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Verified</th>
                  <th>Registered</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelected = selectedUserIds.includes(u._id);
                  return (
                    <tr key={u._id} style={{ backgroundColor: isSelected ? 'var(--primary-50)' : 'transparent' }}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectOne(u._id)}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img
                            src={u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                            alt={u.name}
                            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--slate-900)' }}>{u.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--slate-400)' }}>
                              {u.city ? `${u.city}, ` : ''}{u.country}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem', color: 'var(--slate-800)', fontWeight: 500 }}>{u.email}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--slate-500)' }}>{u.phone || 'No phone'}</div>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'badge-warning' : 'badge-primary'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {u.status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.isVerified ? 'badge-success' : 'badge-warning'}`}>
                          {u.isVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className="btn btn-outline btn-sm"
                            title={u.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                          >
                            {u.status === 'active' ? <UserX size={14} color="var(--danger)" /> : <UserCheck size={14} color="var(--success)" />}
                          </button>
                          <button
                            onClick={() => handleToggleVerify(u)}
                            className="btn btn-outline btn-sm"
                            title="Toggle Verification"
                          >
                            <CheckCircle2 size={14} color="var(--primary-600)" />
                          </button>
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => handleDeleteUser(u)}
                              className="btn btn-ghost btn-sm"
                              style={{ color: 'var(--danger)' }}
                              title="Delete User"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--slate-100)' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--slate-500)' }}>
            Showing page {page} of {totalPages} ({totalUsers} travelers)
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
    </div>
  );
};

export default AdminUsersPage;
