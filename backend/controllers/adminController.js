const User = require('../models/User');
const Booking = require('../models/Booking');
const Feedback = require('../models/Feedback');
const Destination = require('../models/Destination');
const Hotel = require('../models/Hotel');
const PendingSignup = require('../models/PendingSignup');
const LoginEvent = require('../models/LoginEvent');

// @desc    Admin Overview Dashboard Statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
const getAdminDashboard = async (req, res) => {
  try {
    const [totalUsers, totalBookings, totalDestinations, totalHotels, pendingBookingsCount, allBookings] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Booking.countDocuments(),
        Destination.countDocuments(),
        Hotel.countDocuments(),
        Booking.countDocuments({ status: 'pending' }),
        Booking.find().select('totalAmount paymentStatus status createdAt checkIn'),
      ]);

    // Financial calculations
    const paidBookings = allBookings.filter((b) => b.paymentStatus === 'paid');
    const totalRevenue = paidBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

    // Monthly revenue (current month)
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyRevenue = paidBookings
      .filter((b) => new Date(b.createdAt) >= currentMonthStart)
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

    // Status distribution
    const bookingStatusCounts = {
      confirmed: allBookings.filter((b) => b.status === 'confirmed').length,
      pending: pendingBookingsCount,
      completed: allBookings.filter((b) => b.status === 'completed').length,
      cancelled: allBookings.filter((b) => b.status === 'cancelled').length,
      rejected: allBookings.filter((b) => b.status === 'rejected').length,
    };

    // Recent 6 bookings
    const recentBookings = await Booking.find()
      .populate('user', 'name email avatar')
      .populate('hotel', 'name city')
      .sort({ createdAt: -1 })
      .limit(6);

    // Recent 5 registered users
    const recentUsers = await User.find({ role: 'user' })
      .select('name email phone status isVerified createdAt avatar')
      .sort({ createdAt: -1 })
      .limit(5);

    // Pending feedback count
    const pendingFeedbackCount = await Feedback.countDocuments({ isApproved: false });

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalBookings,
        totalRevenue,
        monthlyRevenue,
        pendingBookings: pendingBookingsCount,
        totalDestinations,
        totalHotels,
        pendingFeedback: pendingFeedbackCount,
        bookingStatusCounts,
        recentBookings,
        recentUsers,
      },
    });
  } catch (error) {
    console.error('[AdminController] Dashboard error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Users with search, filter, pagination
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAdminUsers = async (req, res) => {
  try {
    const { search, status, verified, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (verified !== undefined && verified !== 'all') {
      filter.isVerified = verified === 'true';
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      users,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user status (activate, suspend, toggle verification)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin)
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, isVerified, role } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (status) user.status = status;
    if (isVerified !== undefined) user.isVerified = isVerified;
    if (role && ['user', 'admin'].includes(role)) user.role = role;

    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.name} status updated successfully.`,
      user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete single user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete an administrator account.' });
    }

    await User.deleteOne({ _id: user._id });

    return res.status(200).json({
      success: true,
      message: 'User removed successfully.',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Bulk user actions (activate, suspend, delete)
// @route   POST /api/admin/users/bulk
// @access  Private (Admin)
const bulkUserAction = async (req, res) => {
  try {
    const { userIds, action } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select at least one user.' });
    }

    if (action === 'activate') {
      await User.updateMany({ _id: { $in: userIds } }, { status: 'active' });
    } else if (action === 'suspend') {
      await User.updateMany({ _id: { $in: userIds }, role: { $ne: 'admin' } }, { status: 'suspended' });
    } else if (action === 'verify') {
      await User.updateMany({ _id: { $in: userIds } }, { isVerified: true });
    } else if (action === 'delete') {
      await User.deleteMany({ _id: { $in: userIds }, role: { $ne: 'admin' } });
    } else {
      return res.status(400).json({ success: false, message: 'Invalid bulk action.' });
    }

    return res.status(200).json({
      success: true,
      message: `Bulk action "${action}" completed on ${userIds.length} user(s).`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all bookings with filters & pagination
// @route   GET /api/admin/bookings
// @access  Private (Admin)
const getAdminBookings = async (req, res) => {
  try {
    const { status, paymentStatus, search, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (paymentStatus && paymentStatus !== 'all') {
      filter.paymentStatus = paymentStatus;
    }
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ bookingNumber: regex }, { 'guestDetails.fullName': regex }, { 'guestDetails.email': regex }];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone avatar')
      .populate('hotel', 'name city address starRating')
      .populate('destination', 'title city country')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      bookings,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update booking status (permitted transitions: pending -> confirmed/rejected, confirmed -> completed/cancelled)
// @route   PUT /api/admin/bookings/:id/status
// @access  Private (Admin)
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes, paymentStatus } = req.body;

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Permitted status transitions validation
    const allowedTransitions = {
      pending: ['confirmed', 'rejected', 'cancelled'],
      confirmed: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
      rejected: [],
    };

    if (status && status !== booking.status) {
      const permitted = allowedTransitions[booking.status] || [];
      if (!permitted.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Cannot transition booking status from "${booking.status}" to "${status}".`,
        });
      }
      booking.status = status;
    }

    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
    }
    if (adminNotes !== undefined) {
      booking.adminNotes = adminNotes;
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message: `Booking #${booking.bookingNumber} updated to status "${booking.status}".`,
      booking,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get detailed Analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAdminAnalytics = async (req, res) => {
  try {
    // 1. Revenue trends: Last 6 months revenue breakdown
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyAggregation = await Booking.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$totalAmount' },
          bookingsCount: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueTrends = monthlyAggregation.map((m) => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      revenue: m.revenue,
      bookings: m.bookingsCount,
    }));

    // 2. User registration trends (Last 6 months)
    const userRegAggregation = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const userRegistrationTrends = userRegAggregation.map((u) => ({
      month: `${monthNames[u._id.month - 1]} ${u._id.year}`,
      users: u.count,
    }));

    // 3. Popular destinations booked
    const popularDestinationsBooked = await Booking.aggregate([
      { $group: { _id: '$destination', totalBookings: { $sum: 1 }, revenue: { $sum: '$totalAmount' } } },
      { $sort: { totalBookings: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'destinations',
          localField: '_id',
          foreignField: '_id',
          as: 'destinationInfo',
        },
      },
      { $unwind: '$destinationInfo' },
      {
        $project: {
          _id: 1,
          totalBookings: 1,
          revenue: 1,
          title: '$destinationInfo.title',
          city: '$destinationInfo.city',
          country: '$destinationInfo.country',
          coverImage: '$destinationInfo.coverImage',
        },
      },
    ]);

    // 4. Booking Status Distribution
    const statusDistribution = await Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    return res.status(200).json({
      success: true,
      analytics: {
        revenueTrends,
        userRegistrationTrends,
        popularDestinationsBooked,
        statusDistribution,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get Feedback for Moderation
// @route   GET /api/admin/feedback
// @access  Private (Admin)
const getAdminFeedback = async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 10 } = req.query;

    const filter = {};
    if (status === 'pending') filter.isApproved = false;
    if (status === 'approved') filter.isApproved = true;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Feedback.countDocuments(filter);
    const feedbackList = await Feedback.find(filter)
      .populate('user', 'name email avatar')
      .populate('destination', 'title city')
      .populate('hotel', 'name city')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      feedbackList,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Moderate Feedback (approve / reject / response)
// @route   PUT /api/admin/feedback/:id/moderate
// @access  Private (Admin)
const moderateFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    const { isApproved, adminResponseText } = req.body;

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (isApproved !== undefined) {
      feedback.isApproved = isApproved;
    }

    if (adminResponseText !== undefined) {
      feedback.adminResponse = {
        comment: adminResponseText,
        respondedAt: new Date(),
        adminName: req.user.name || 'WayGoQuest Concierge',
      };
    }

    await feedback.save();

    return res.status(200).json({
      success: true,
      message: 'Feedback moderated successfully.',
      feedback,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Periodic HTTP polling alerts for administrator
// @route   GET /api/admin/alerts
// @access  Private (Admin)
const getAdminAlerts = async (req, res) => {
  try {
    const [pendingBookings, pendingFeedback, recentLoginFailures] = await Promise.all([
      Booking.find({ status: 'pending' }).select('bookingNumber totalAmount createdAt guestDetails').limit(5),
      Feedback.find({ isApproved: false }).select('title overallRating createdAt').limit(5),
      LoginEvent.find({ status: 'failed', createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }).limit(5),
    ]);

    const alerts = [];

    if (pendingBookings.length > 0) {
      alerts.push({
        id: 'alert_pending_bookings',
        type: 'warning',
        title: 'Pending Reservations',
        message: `${pendingBookings.length} booking(s) awaiting approval or payment confirmation.`,
        data: pendingBookings,
        timestamp: new Date(),
      });
    }

    if (pendingFeedback.length > 0) {
      alerts.push({
        id: 'alert_pending_reviews',
        type: 'info',
        title: 'Review Moderation Required',
        message: `${pendingFeedback.length} community review(s) pending approval.`,
        data: pendingFeedback,
        timestamp: new Date(),
      });
    }

    if (recentLoginFailures.length > 2) {
      alerts.push({
        id: 'alert_security_logins',
        type: 'caution',
        title: 'Security Notice',
        message: `${recentLoginFailures.length} unsuccessful login attempts observed in the last 24 hours.`,
        timestamp: new Date(),
      });
    }

    return res.status(200).json({
      success: true,
      unreadCount: alerts.length,
      alerts,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// In-memory or persisted admin system settings
let systemSettings = {
  paymentMode: 'mock', // 'mock' or 'razorpay'
  otpMode: 'auto', // 'smtp' or 'mock'
  minStayDays: 2,
  allowCancellationsHours: 48,
  siteName: 'WayGoQuest',
  supportEmail: 'support@waygoquest.com',
  emergencyPhone: '+91 98765 43210',
};

// @desc    Get administrative settings
// @route   GET /api/admin/settings
// @access  Private (Admin)
const getAdminSettings = async (req, res) => {
  return res.status(200).json({
    success: true,
    settings: systemSettings,
  });
};

// @desc    Update administrative settings
// @route   PUT /api/admin/settings
// @access  Private (Admin)
const updateAdminSettings = async (req, res) => {
  const { paymentMode, otpMode, minStayDays, allowCancellationsHours, siteName, supportEmail, emergencyPhone } = req.body;

  if (paymentMode) systemSettings.paymentMode = paymentMode;
  if (otpMode) systemSettings.otpMode = otpMode;
  if (minStayDays) systemSettings.minStayDays = Number(minStayDays);
  if (allowCancellationsHours) systemSettings.allowCancellationsHours = Number(allowCancellationsHours);
  if (siteName) systemSettings.siteName = siteName;
  if (supportEmail) systemSettings.supportEmail = supportEmail;
  if (emergencyPhone) systemSettings.emergencyPhone = emergencyPhone;

  return res.status(200).json({
    success: true,
    message: 'System settings saved successfully.',
    settings: systemSettings,
  });
};

module.exports = {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  deleteUser,
  bulkUserAction,
  getAdminBookings,
  updateBookingStatus,
  getAdminAnalytics,
  getAdminFeedback,
  moderateFeedback,
  getAdminAlerts,
  getAdminSettings,
  updateAdminSettings,
};
