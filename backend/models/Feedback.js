const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: ['destination', 'hotel'],
      default: 'destination',
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
    },
    overallRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    aspectRatings: {
      cleanliness: { type: Number, min: 1, max: 5, default: 5 },
      location: { type: Number, min: 1, max: 5, default: 5 },
      value: { type: Number, min: 1, max: 5, default: 5 },
      service: { type: Number, min: 1, max: 5, default: 5 },
      amenities: { type: Number, min: 1, max: 5, default: 5 },
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      trim: true,
      maxlength: 120,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      minlength: 10,
      maxlength: 1500,
    },
    tripType: {
      type: String,
      enum: ['Solo', 'Couples', 'Family', 'Friends', 'Business'],
      default: 'Couples',
    },
    isApproved: {
      type: Boolean,
      default: true, // or admin moderatable
    },
    adminResponse: {
      comment: { type: String, default: '' },
      respondedAt: { type: Date },
      adminName: { type: String, default: 'WayGoQuest Concierge' },
    },
  },
  {
    timestamps: true,
  }
);

// Method to verify if feedback is within the 24-hour edit/delete window
feedbackSchema.methods.canModify = function () {
  const diffHours = (Date.now() - new Date(this.createdAt).getTime()) / (1000 * 60 * 60);
  return diffHours <= 24;
};

module.exports = mongoose.model('Feedback', feedbackSchema);
