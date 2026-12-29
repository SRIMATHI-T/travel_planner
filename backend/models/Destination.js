const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Destination title is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Beach', 'Mountain', 'Heritage', 'City Escape', 'Wildlife', 'Island', 'Desert', 'Cultural'],
      default: 'Beach',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    shortDescription: {
      type: String,
      default: '',
    },
    highlights: [
      {
        type: String,
      },
    ],
    coverImage: {
      type: String,
      required: true,
    },
    gallery: [
      {
        type: String,
      },
    ],
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    bestTimeToVisit: {
      type: String,
      default: 'October to March',
    },
    averageCostPerDay: {
      type: Number,
      default: 2500, // in INR
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPopular: {
      type: Boolean,
      default: true,
    },
    location: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
      address: { type: String, default: '' },
    },
    weather: {
      temp: { type: String, default: '26°C' },
      condition: { type: String, default: 'Sunny' },
    },
    tags: [String],
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug before save
destinationSchema.pre('save', function () {
  if (this.isModified('title') || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  }
});

module.exports = mongoose.model('Destination', destinationSchema);
