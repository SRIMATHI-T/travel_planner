import api from './api';

export const createPaymentOrder = async (bookingId) => {
  const response = await api.post('/payments/create-order', { bookingId });
  return response.data;
};

export const verifyPaymentSignature = async (paymentData) => {
  const response = await api.post('/payments/verify', paymentData);
  return response.data;
};

export const executeMockPayment = async (bookingId) => {
  const response = await api.post('/payments/mock-pay', { bookingId });
  return response.data;
};
