const express = require('express');
const router = express.Router();
const {
  getAllHotels,
  getFeaturedHotels,
  getHotelById,
  checkAvailability,
} = require('../controllers/hotelController');

router.get('/', getAllHotels);
router.get('/featured', getFeaturedHotels);
router.get('/:id', getHotelById);
router.post('/:id/check-availability', checkAvailability);

module.exports = router;
