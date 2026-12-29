import api from './api';

export const getGuides = async (params = {}) => {
  const response = await api.get('/guide-persons', { params });
  return response.data;
};

export const getGuideById = async (id) => {
  const response = await api.get(`/guide-persons/${id}`);
  return response.data;
};

export const sendGuideInquiry = async (guideId, inquiryData) => {
  const response = await api.post(`/guide-persons/${guideId}/inquire`, inquiryData);
  return response.data;
};

export const getMyInquiries = async () => {
  const response = await api.get('/guide-persons/my/inquiries');
  return response.data;
};

