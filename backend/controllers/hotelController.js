const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');

// @desc    Get all hotels with search & filters
// @route   GET /api/hotels
// @access  Public
const getAllHotels = async (req, res) => {
  try {
    const { destinationId, city, minPrice, maxPrice, starRating, amenity, sort, search, page = 1, limit = 12 } = req.query;

    const filter = {};

    if (destinationId) {
      filter.destination = destinationId;
    }
    if (city) {
      filter.city = new RegExp(city, 'i');
    }
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ name: regex }, { city: regex }, { address: regex }];
    }
    if (minPrice || maxPrice) {
      filter.pricePerNight = {};
      if (minPrice) filter.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) filter.pricePerNight.$lte = Number(maxPrice);
    }
    if (starRating) {
      filter.starRating = { $gte: Number(starRating) };
    }
    if (amenity) {
      filter.amenities = amenity;
    }

    let query = Hotel.find(filter).populate('destination', 'title city country coverImage');

    if (sort === 'price_low') {
      query = query.sort({ pricePerNight: 1 });
    } else if (sort === 'price_high') {
      query = query.sort({ pricePerNight: -1 });
    } else if (sort === 'rating') {
      query = query.sort({ userRating: -1 });
    } else {
      query = query.sort({ isFeatured: -1, userRating: -1 });
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Hotel.countDocuments(filter);
    const hotels = await query.skip(skip).limit(Number(limit));

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: hotels,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured hotels
// @route   GET /api/hotels/featured
// @access  Public
const getFeaturedHotels = async (req, res) => {
  try {
    const hotels = await Hotel.find({ isFeatured: true })
      .populate('destination', 'title city country')
      .limit(6);
    return res.status(200).json({ success: true, data: hotels });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single hotel by ID or slug
// @route   GET /api/hotels/:id
// @access  Public
const getHotelById = async (req, res) => {
  try {
    const { id } = req.params;
    let hotel;

    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      hotel = await Hotel.findById(id).populate('destination', 'title city country coverImage');
    }
    if (!hotel) {
      hotel = await Hotel.findOne({ slug: id.toLowerCase() }).populate('destination', 'title city country coverImage');
    }

    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel property not found' });
    }

    return res.status(200).json({ success: true, data: hotel });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check hotel room availability & capacity & 2-night min stay
// @route   POST /api/hotels/:id/check-availability
// @access  Public
const checkAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { checkIn, checkOut, roomId, numberOfRooms = 1, adults = 2, children = 0 } = req.body;

    if (!checkIn || !checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both check-in and check-out dates.',
      });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkInDate < today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past.',
      });
    }

    if (checkOutDate <= checkInDate) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date.',
      });
    }

    // Calculate nights
    const diffTime = checkOutDate.getTime() - checkInDate.getTime();
    const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Mandatory requirement: Minimum stay of two nights!
    if (nights < 2) {
      return res.status(400).json({
        success: false,
        message: 'A minimum stay of two (2) nights is required for all reservations at WayGoQuest properties.',
      });
    }

    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found.' });
    }

    // If roomId is specified, verify room capacity and inventory
    if (roomId) {
      const room = hotel.rooms.find((r) => r.roomId === roomId || r._id.toString() === roomId);
      if (!room) {
        return res.status(404).json({ success: false, message: 'Specified room category not found in this hotel.' });
      }

      // Check room capacity limit
      const totalGuests = Number(adults) + Number(children);
      const allowedCapacity = (room.capacity?.maxGuests || 3) * Number(numberOfRooms);
      if (totalGuests > allowedCapacity) {
        return res.status(400).json({
          success: false,
          message: `The selected ${numberOfRooms} room(s) can accommodate at most ${allowedCapacity} guests. Please add more rooms or adjust guest count.`,
        });
      }

      // Check conflicting reservations
      // A conflicting booking is one where checkIn < requestedCheckOut AND checkOut > requestedCheckIn
      // and status is 'confirmed' or 'pending'
      const conflictingBookings = await Booking.find({
        hotel: hotel._id,
        'roomType.roomId': room.roomId,
        status: { $in: ['confirmed', 'pending'] },
        checkIn: { $lt: checkOutDate },
        checkOut: { $gt: checkInDate },
      });

      const bookedRoomsCount = conflictingBookings.reduce((sum, b) => sum + (b.numberOfRooms || 1), 0);
      const availableRooms = (room.totalRooms || 10) - bookedRoomsCount;

      if (availableRooms < Number(numberOfRooms)) {
        return res.status(200).json({
          success: true,
          available: false,
          nights,
          availableRooms: Math.max(0, availableRooms),
          message: `Sorry, only ${Math.max(0, availableRooms)} room(s) are available for the selected dates.`,
        });
      }

      const subtotal = room.pricePerNight * nights * Number(numberOfRooms);
      const taxesAndFees = Math.round(subtotal * 0.12);
      const totalAmount = subtotal + taxesAndFees;

      return res.status(200).json({
        success: true,
        available: true,
        nights,
        room,
        availableRooms,
        pricing: {
          pricePerNight: room.pricePerNight,
          numberOfRooms: Number(numberOfRooms),
          nights,
          subtotal,
          taxesAndFees,
          totalAmount,
        },
        message: 'Rooms are available! Proceed to reserve.',
      });
    }

    // If no specific room passed, check each room type
    const roomAvailability = await Promise.all(
      hotel.rooms.map(async (r) => {
        const conflicting = await Booking.find({
          hotel: hotel._id,
          'roomType.roomId': r.roomId,
          status: { $in: ['confirmed', 'pending'] },
          checkIn: { $lt: checkOutDate },
          checkOut: { $gt: checkInDate },
        });
        const booked = conflicting.reduce((sum, b) => sum + (b.numberOfRooms || 1), 0);
        const free = (r.totalRooms || 10) - booked;
        return {
          roomId: r.roomId,
          name: r.name,
          pricePerNight: r.pricePerNight,
          capacity: r.capacity,
          availableRooms: Math.max(0, free),
          isAvailable: free >= Number(numberOfRooms),
        };
      })
    );

    return res.status(200).json({
      success: true,
      available: roomAvailability.some((r) => r.isAvailable),
      nights,
      rooms: roomAvailability,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllHotels,
  getFeaturedHotels,
  getHotelById,
  checkAvailability,
};
