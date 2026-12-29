const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      required: true,
      unique: true,
      default: () => 'WQ-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000),
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
    },
    roomType: {
      roomId: { type: String, required: true },
      name: { type: String, required: true },
      bedType: { type: String, default: '1 King Bed' },
    },
    numberOfRooms: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      max: 5,
    },
    guests: {
      adults: { type: Number, required: true, default: 2, min: 1 },
      children: { type: Number, default: 0, min: 0 },
      total: { type: Number, required: true, default: 2 },
    },
    guestDetails: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      specialRequests: { type: String, default: '' },
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    nights: {
      type: Number,
      required: true,
      min: [2, 'Minimum stay must be at least 2 nights'],
    },
    roomPrice: {
      type: Number,
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
    },
    taxesAndFees: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rejected'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending',
    },
    paymentDetails: {
      orderId: { type: String, default: '' },
      paymentId: { type: String, default: '' },
      signature: { type: String, default: '' },
      method: { type: String, default: 'Razorpay' },
      paidAt: { type: Date },
      isMock: { type: Boolean, default: false },
    },
    invoiceUrl: {
      type: String,
      default: '',
    },
    invoiceGeneratedAt: {
      type: Date,
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    cancelledAt: {
      type: Date,
    },
    adminNotes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster availability lookups
bookingSchema.index({ hotel: 1, 'roomType.roomId': 1, status: 1, checkIn: 1, checkOut: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
