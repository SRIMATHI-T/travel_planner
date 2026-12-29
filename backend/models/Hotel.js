const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['Deluxe', 'Executive Suite', 'Standard', 'Family Villa', 'Ocean View Suite', 'Penthouse'],
    default: 'Deluxe',
  },
  pricePerNight: {
    type: Number,
    required: true,
  },
  capacity: {
    adults: { type: Number, default: 2 },
    children: { type: Number, default: 1 },
    maxGuests: { type: Number, default: 3 },
  },
  totalRooms: {
    type: Number,
    default: 10,
  },
  bedType: {
    type: String,
    default: '1 King Bed or 2 Twins',
  },
  sizeSqFt: {
    type: Number,
    default: 380,
  },
  amenities: [String],
  images: [String],
  description: String,
});

const hotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    starRating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    userRating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      required: true,
    },
    images: [
      {
        type: String,
        required: true,
      },
    ],
    amenities: [String], // e.g., 'Free WiFi', 'Infinity Pool', 'Luxury Spa', 'Ocean View', 'Complimentary Breakfast', 'Fitness Center', 'Valet Parking', 'Fine Dining Restaurant'
    pricePerNight: {
      type: Number,
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    policies: {
      minStayDays: {
        type: Number,
        default: 2, // Required: 2 nights minimum stay enforcement
      },
      checkInTime: {
        type: String,
        default: '14:00',
      },
      checkOutTime: {
        type: String,
        default: '11:00',
      },
      cancellationPolicy: {
        type: String,
        default: 'Free cancellation up to 48 hours before check-in',
      },
    },
    contact: {
      phone: { type: String, default: '+91 98765 43210' },
      email: { type: String, default: 'reservations@waygoquest.com' },
    },
    rooms: [roomSchema],
  },
  {
    timestamps: true,
  }
);

hotelSchema.pre('save', function () {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  }
});

module.exports = mongoose.model('Hotel', hotelSchema);
