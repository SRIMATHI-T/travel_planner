import api from './api';

export const createBooking = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const getMyBookings = async (status = 'all') => {
  const response = await api.get('/bookings/my', { params: { status } });
  return response.data;
};

export const getBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

export const updateBooking = async (id, data) => {
  const response = await api.put(`/bookings/${id}`, data);
  return response.data;
};

export const cancelBooking = async (id, reason) => {
  const response = await api.post(`/bookings/${id}/cancel`, { reason });
  return response.data;
};

export const downloadInvoice = async (id, bookingNumber = 'booking') => {
  const response = await api.get(`/bookings/${id}/invoice`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `Invoice-${bookingNumber}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
