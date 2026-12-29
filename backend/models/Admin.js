const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    adminCode: {
      type: String,
      required: true,
      unique: true,
      default: () => 'ADM-' + Math.floor(100000 + Math.random() * 900000),
    },
    department: {
      type: String,
      enum: ['Operations', 'Support', 'Finance', 'SystemAdmin'],
      default: 'Operations',
    },
    permissions: {
      canManageUsers: { type: Boolean, default: true },
      canManageBookings: { type: Boolean, default: true },
      canModerateFeedback: { type: Boolean, default: true },
      canManageDestinations: { type: Boolean, default: true },
      canViewAnalytics: { type: Boolean, default: true },
    },
    emergencyContact: {
      type: String,
      default: '',
    },
    lastLoginAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Admin', adminSchema);
