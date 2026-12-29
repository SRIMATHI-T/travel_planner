import api from './api';

export const createFeedback = async (data) => {
  const response = await api.post('/feedback', data);
  return response.data;
};

export const getPublicFeedback = async (params = {}) => {
  const response = await api.get('/feedback/public', { params });
  return response.data;
};

export const getMyFeedback = async () => {
  const response = await api.get('/feedback/my');
  return response.data;
};

export const updateFeedback = async (id, data) => {
  const response = await api.put(`/feedback/${id}`, data);
  return response.data;
};

export const deleteFeedback = async (id) => {
  const response = await api.delete(`/feedback/${id}`);
  return response.data;
};
