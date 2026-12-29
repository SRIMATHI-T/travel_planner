const User = require('../models/User');
const Booking = require('../models/Booking');
const Feedback = require('../models/Feedback');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { name, phone, bio, city, country, avatar } = req.body;
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (city !== undefined) user.city = city;
    if (country !== undefined) user.country = country;
    if (avatar) user.avatar = avatar;

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        city: updatedUser.city,
        country: updatedUser.country,
        avatar: updatedUser.avatar,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new password.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password provided is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user dashboard overview & stats
// @route   GET /api/users/dashboard-stats
// @access  Private
const getUserDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [bookings, feedbackCount] = await Promise.all([
      Booking.find({ user: userId }).sort({ createdAt: -1 }),
      Feedback.countDocuments({ user: userId }),
    ]);

    const totalBookings = bookings.length;
    const upcomingBookings = bookings.filter((b) => b.status === 'confirmed' && new Date(b.checkIn) >= new Date()).length;
    const completedBookings = bookings.filter((b) => b.status === 'completed' || (b.status === 'confirmed' && new Date(b.checkOut) < new Date())).length;
    const cancelledBookings = bookings.filter((b) => b.status === 'cancelled').length;
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;

    const totalSpent = bookings
      .filter((b) => b.paymentStatus === 'paid')
      .reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);

    return res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        upcomingBookings,
        completedBookings,
        cancelledBookings,
        pendingBookings,
        totalSpent,
        feedbackCount,
      },
      recentBookings: bookings.slice(0, 5),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getUserDashboardStats,
};
