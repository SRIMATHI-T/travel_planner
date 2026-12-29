import api from './api';

export const getAdminDashboard = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

export const getAdminUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const updateUserStatus = async (id, statusData) => {
  const response = await api.put(`/admin/users/${id}/status`, statusData);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

export const bulkUserAction = async (userIds, action) => {
  const response = await api.post('/admin/users/bulk', { userIds, action });
  return response.data;
};

export const getAdminBookings = async (params = {}) => {
  const response = await api.get('/admin/bookings', { params });
  return response.data;
};

export const updateBookingStatus = async (id, data) => {
  const response = await api.put(`/admin/bookings/${id}/status`, data);
  return response.data;
};

export const getAdminAnalytics = async () => {
  const response = await api.get('/admin/analytics');
  return response.data;
};

export const getAdminFeedback = async (params = {}) => {
  const response = await api.get('/admin/feedback', { params });
  return response.data;
};

export const moderateFeedback = async (id, data) => {
  const response = await api.put(`/admin/feedback/${id}/moderate`, data);
  return response.data;
};

export const getAdminAlerts = async () => {
  const response = await api.get('/admin/alerts');
  return response.data;
};

export const getAdminSettings = async () => {
  const response = await api.get('/admin/settings');
  return response.data;
};

export const updateAdminSettings = async (settings) => {
  const response = await api.put('/admin/settings', settings);
  return response.data;
};
