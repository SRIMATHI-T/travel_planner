import api from './api';

export const getHotels = async (params = {}) => {
  const response = await api.get('/hotels', { params });
  return response.data;
};

export const getFeaturedHotels = async () => {
  const response = await api.get('/hotels/featured');
  return response.data;
};

export const getHotelById = async (idOrSlug) => {
  const response = await api.get(`/hotels/${idOrSlug}`);
  return response.data;
};

export const checkHotelAvailability = async (hotelId, criteria) => {
  const response = await api.post(`/hotels/${hotelId}/check-availability`, criteria);
  return response.data;
};
