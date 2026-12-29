const mongoose = require('mongoose');

const guideInquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    guide: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GuidePerson',
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Inquiry message is required'],
      trim: true,
    },
    travelDates: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'responded', 'closed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('GuideInquiry', guideInquirySchema);
