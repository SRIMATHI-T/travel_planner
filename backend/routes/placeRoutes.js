const express = require('express');
const router = express.Router();
const {
  getAllPlaces,
  getFeaturedPlaces,
  getPopularPlaces,
  getCategories,
  getPlaceDetails,
} = require('../controllers/placeController');

router.get('/', getAllPlaces);
router.get('/featured', getFeaturedPlaces);
router.get('/popular', getPopularPlaces);
router.get('/categories', getCategories);
router.get('/:slugOrId', getPlaceDetails);

module.exports = router;
