const axios = require('axios');
const Destination = require('../models/Destination');

// Search destinations via Google Places API or fallback to database search
const searchPlaces = async (query, category = '') => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (apiKey && apiKey !== 'your_google_places_api_key_here') {
    try {
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(
        query + ' tourist attractions'
      )}&key=${apiKey}`;

      const response = await axios.get(url);
      if (response.data && response.data.results && response.data.results.length > 0) {
        const places = response.data.results.map((item) => ({
          id: item.place_id,
          title: item.name,
          city: item.formatted_address.split(',')[1]?.trim() || item.name,
          country: item.formatted_address.split(',').pop()?.trim() || '',
          rating: item.rating || 4.5,
          userRatingsTotal: item.user_ratings_total || 100,
          location: {
            lat: item.geometry?.location?.lat,
            lng: item.geometry?.location?.lng,
            address: item.formatted_address,
          },
          coverImage: item.photos?.[0]?.photo_reference
            ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${item.photos[0].photo_reference}&key=${apiKey}`
            : 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
          category: category || 'Destination',
          source: 'google_places',
        }));

        return {
          source: 'google_places',
          data: places,
        };
      }
    } catch (err) {
      console.warn('[PlacesService] Google Places API call failed, falling back to database:', err.message);
    }
  }

  // Fallback to MongoDB text/regex search
  const filter = {};
  if (query && query.trim() !== '') {
    const regex = new RegExp(query.trim(), 'i');
    filter.$or = [
      { title: regex },
      { city: regex },
      { country: regex },
      { description: regex },
      { tags: regex },
      { category: regex },
    ];
  }
  if (category && category !== 'All') {
    filter.category = category;
  }

  const results = await Destination.find(filter).sort({ rating: -1, isPopular: -1 }).limit(20);

  return {
    source: 'internal_database',
    data: results,
  };
};

module.exports = {
  searchPlaces,
};
