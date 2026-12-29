import api from './api';

export const getPlaces = async (params = {}) => {
  const response = await api.get('/places', { params });
  return response.data;
};

export const getFeaturedPlaces = async () => {
  const response = await api.get('/places/featured');
  return response.data;
};

export const getPopularPlaces = async () => {
  const response = await api.get('/places/popular');
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get('/places/categories');
  return response.data;
};

export const getPlaceDetails = async (slugOrId) => {
  const response = await api.get(`/places/${slugOrId}`);
  return response.data;
};
