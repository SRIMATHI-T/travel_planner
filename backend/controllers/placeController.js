const Destination = require('../models/Destination');
const Hotel = require('../models/Hotel');
const { searchPlaces } = require('../services/placesService');

// @desc    Get all destinations with search & filters
// @route   GET /api/places
// @access  Public
const getAllPlaces = async (req, res) => {
  try {
    const { search, category, sort, page = 1, limit = 12 } = req.query;

    if (search) {
      const searchResult = await searchPlaces(search, category);
      return res.status(200).json({
        success: true,
        source: searchResult.source,
        data: searchResult.data,
      });
    }

    const filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }

    let query = Destination.find(filter);

    // Sorting
    if (sort === 'rating') {
      query = query.sort({ rating: -1 });
    } else if (sort === 'price_low') {
      query = query.sort({ averageCostPerDay: 1 });
    } else if (sort === 'price_high') {
      query = query.sort({ averageCostPerDay: -1 });
    } else {
      query = query.sort({ isPopular: -1, rating: -1 });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Destination.countDocuments(filter);
    const places = await query.skip(skip).limit(Number(limit));

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: places,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured destinations
// @route   GET /api/places/featured
// @access  Public
const getFeaturedPlaces = async (req, res) => {
  try {
    const destinations = await Destination.find({ isFeatured: true }).limit(6);
    return res.status(200).json({ success: true, data: destinations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get popular destinations
// @route   GET /api/places/popular
// @access  Public
const getPopularPlaces = async (req, res) => {
  try {
    const destinations = await Destination.find({ isPopular: true }).sort({ rating: -1 }).limit(8);
    return res.status(200).json({ success: true, data: destinations });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get unique categories with counts
// @route   GET /api/places/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Destination.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, coverImage: { $first: '$coverImage' } } },
      { $sort: { count: -1 } },
    ]);
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single destination by slug or ID
// @route   GET /api/places/:slugOrId
// @access  Public
const getPlaceDetails = async (req, res) => {
  try {
    const { slugOrId } = req.params;
    let destination;

    if (slugOrId.match(/^[0-9a-fA-F]{24}$/)) {
      destination = await Destination.findById(slugOrId);
    }
    if (!destination) {
      destination = await Destination.findOne({ slug: slugOrId.toLowerCase() });
    }

    if (!destination) {
      return res.status(404).json({ success: false, message: 'Destination not found' });
    }

    // Get nearby/associated hotels in this destination
    const hotels = await Hotel.find({ destination: destination._id }).limit(6);

    return res.status(200).json({
      success: true,
      data: destination,
      hotels,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPlaces,
  getFeaturedPlaces,
  getPopularPlaces,
  getCategories,
  getPlaceDetails,
};
