const mongoose = require('mongoose');

const pendingSignupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    password: {
      type: String,
      required: true,
    },
    otpCode: {
      type: String,
      required: true,
    },
    otpExpiresAt: {
      type: Date,
      required: true,
    },
    verificationType: {
      type: String,
      enum: ['email', 'sms'],
      default: 'email',
    },
  },
  {
    timestamps: true,
  }
);

// TTL index to automatically remove expired pending signups after 1 hour
pendingSignupSchema.index({ otpExpiresAt: 1 }, { expireAfterSeconds: 3600 });

module.exports = mongoose.model('PendingSignup', pendingSignupSchema);
