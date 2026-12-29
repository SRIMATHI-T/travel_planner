const mongoose = require('mongoose');

const guidePersonSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true, // e.g. "Senior Cultural Historian & Trekking Leader"
    },
    avatar: {
      type: String,
      required: true,
    },
    bio: {
      type: String,
      required: true,
    },
    primaryCity: {
      type: String,
      required: true,
    },
    destinationsCovered: [
      {
        type: String,
      },
    ],
    languages: [
      {
        type: String,
      },
    ],
    expertise: [
      {
        type: String, // e.g., 'Historical Architecture', 'High-Altitude Treks', 'Culinary Expeditions', 'Wildlife Safari'
      },
    ],
    experienceYears: {
      type: Number,
      default: 5,
    },
    rating: {
      type: Number,
      default: 4.9,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    hourlyRate: {
      type: Number,
      default: 1200, // INR per hour
    },
    dailyRate: {
      type: Number,
      default: 6500, // INR per day
    },
    contactEmail: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '',
    },
    availability: {
      type: String,
      enum: ['Available Now', 'Book 2 Days in Advance', 'On Request'],
      default: 'Available Now',
    },
    featured: {
      type: Boolean,
      default: true,
    },
    badges: [String], // e.g., 'Certified Wilderness First Responder', 'UNESCO Heritage Expert'
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('GuidePerson', guidePersonSchema);
