const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');

// All admin routes require authentication and admin role
router.use(protect, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.post('/users/bulk', bulkUserAction);

router.get('/bookings', getAdminBookings);
router.put('/bookings/:id/status', updateBookingStatus);

router.get('/analytics', getAdminAnalytics);

router.get('/feedback', getAdminFeedback);
router.put('/feedback/:id/moderate', moderateFeedback);

router.get('/alerts', getAdminAlerts);

router.get('/settings', getAdminSettings);
router.put('/settings', updateAdminSettings);

module.exports = router;
