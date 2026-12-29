const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const Destination = require('../models/Destination');
const { generateInvoicePDF } = require('../services/invoiceService');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
const createBooking = async (req, res) => {
  try {
    const {
      hotelId,
      roomId,
      checkIn,
      checkOut,
      numberOfRooms = 1,
      adults = 2,
      children = 0,
      guestFullName,
      guestEmail,
      guestPhone,
      specialRequests = '',
    } = req.body;

    if (!hotelId || !roomId || !checkIn || !checkOut || !guestFullName || !guestEmail || !guestPhone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all mandatory booking and guest details.',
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

    // Minimum stay enforcement (2 nights)
    const diffTime = checkOutDate.getTime() - checkInDate.getTime();
    const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (nights < 2) {
      return res.status(400).json({
        success: false,
        message: 'A minimum stay of two (2) nights is strictly required for all bookings.',
      });
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ success: false, message: 'Hotel not found.' });
    }

    const room = hotel.rooms.find((r) => r.roomId === roomId || r._id.toString() === roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room category not found in this hotel.' });
    }

    // Capacity check
    const totalGuests = Number(adults) + Number(children);
    const maxCapacity = (room.capacity?.maxGuests || 3) * Number(numberOfRooms);
    if (totalGuests > maxCapacity) {
      return res.status(400).json({
        success: false,
        message: `Maximum allowed guests for ${numberOfRooms} room(s) is ${maxCapacity}. You requested ${totalGuests}.`,
      });
    }

    // Prevent conflicting reservations
    const conflicting = await Booking.find({
      hotel: hotel._id,
      'roomType.roomId': room.roomId,
      status: { $in: ['confirmed', 'pending'] },
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate },
    });

    const bookedCount = conflicting.reduce((sum, b) => sum + (b.numberOfRooms || 1), 0);
    const available = (room.totalRooms || 10) - bookedCount;

    if (available < Number(numberOfRooms)) {
      return res.status(400).json({
        success: false,
        message: `Sorry, only ${Math.max(0, available)} room(s) are available for your requested dates. Please choose alternative dates or rooms.`,
      });
    }

    // Calculate financials
    const roomPrice = room.pricePerNight;
    const subtotal = roomPrice * nights * Number(numberOfRooms);
    const taxesAndFees = Math.round(subtotal * 0.12); // 12% GST
    const totalAmount = subtotal + taxesAndFees;

    const booking = new Booking({
      user: req.user._id,
      hotel: hotel._id,
      destination: hotel.destination,
      roomType: {
        roomId: room.roomId,
        name: room.name,
        bedType: room.bedType || '1 King Bed',
      },
      numberOfRooms: Number(numberOfRooms),
      guests: {
        adults: Number(adults),
        children: Number(children),
        total: totalGuests,
      },
      guestDetails: {
        fullName: guestFullName,
        email: guestEmail,
        phone: guestPhone,
        specialRequests,
      },
      checkIn: checkInDate,
      checkOut: checkOutDate,
      nights,
      roomPrice,
      subtotal,
      taxesAndFees,
      totalAmount,
      currency: 'INR',
      status: 'pending',
      paymentStatus: 'pending',
    });

    const savedBooking = await booking.save();
    const populated = await Booking.findById(savedBooking._id)
      .populate('hotel', 'name address city images starRating policies')
      .populate('destination', 'title city country coverImage');

    return res.status(201).json({
      success: true,
      message: 'Reservation created successfully. Please proceed with payment confirmation.',
      booking: populated,
    });
  } catch (error) {
    console.error('[BookingController] Create booking error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's bookings
// @route   GET /api/bookings/my
// @access  Private
const getMyBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };

    if (status && status !== 'all') {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('hotel', 'name city address images starRating policies contact')
      .populate('destination', 'title city country coverImage')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single booking details
// @route   GET /api/bookings/:id
// @access  Private
const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate('hotel')
      .populate('destination')
      .populate('user', 'name email phone avatar');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Ownership check (or admin)
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this booking' });
    }

    return res.status(200).json({ success: true, booking });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Edit booking (if eligible: pending or confirmed > 48h before check-in)
// @route   PUT /api/bookings/:id
// @access  Private
const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { guestFullName, guestPhone, specialRequests } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (['cancelled', 'completed', 'rejected'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot edit a booking that is ${booking.status}.`,
      });
    }

    if (guestFullName) booking.guestDetails.fullName = guestFullName;
    if (guestPhone) booking.guestDetails.phone = guestPhone;
    if (specialRequests !== undefined) booking.guestDetails.specialRequests = specialRequests;

    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Booking details updated successfully.',
      booking,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel booking
// @route   POST /api/bookings/:id/cancel
// @access  Private
const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason = 'Change of travel plans' } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'This booking is already cancelled.' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ success: false, message: 'Completed stays cannot be cancelled.' });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = reason;
    booking.cancelledAt = new Date();

    if (booking.paymentStatus === 'paid') {
      booking.paymentStatus = 'refunded';
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Booking successfully cancelled.',
      booking,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Download PDF invoice for a booking
// @route   GET /api/bookings/:id/invoice
// @access  Private
const downloadInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate('hotel').populate('destination').populate('user');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    const pdfBuffer = await generateInvoicePDF(booking);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Invoice-${booking.bookingNumber}.pdf`);
    return res.send(pdfBuffer);
  } catch (error) {
    console.error('[BookingController] Invoice generation failed:', error);
    return res.status(500).json({ success: false, message: 'Failed to generate invoice PDF' });
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBooking,
  cancelBooking,
  downloadInvoice,
};
