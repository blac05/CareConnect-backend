const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Course = require('../models/Course');
const FoodRequest = require('../models/FoodRequest');
const { Transaction } = require('../models/Transaction');
const Notification = require('../models/Notification');
const { asyncHandler } = require('../middleware/helpers');

// @desc    Admin dashboard stats
// @route   GET /api/admin/stats
exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers, totalDoctors, totalAppointments, activeCourses,
    pendingFoodRequests, totalTransactions
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'doctor' }),
    Appointment.countDocuments(),
    Course.countDocuments({ isPublished: true }),
    FoodRequest.countDocuments({ status: 'pending' }),
    Transaction.countDocuments()
  ]);

  // Monthly user registrations (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const userGrowth = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const appointmentsByStatus = await Appointment.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  res.json({
    success: true,
    data: {
      totalUsers, totalDoctors, totalAppointments, activeCourses,
      pendingFoodRequests, totalTransactions, userGrowth, appointmentsByStatus
    }
  });
});

// @desc    Manage user role
// @route   PUT /api/admin/users/:id/role
exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin', 'doctor', 'support'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
});

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-active
exports.toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, data: user });
});

// @desc    Send broadcast notification
// @route   POST /api/admin/notifications/broadcast
exports.broadcastNotification = asyncHandler(async (req, res) => {
  const { title, message, type = 'system', roles } = req.body;
  const query = roles ? { role: { $in: roles } } : {};
  const users = await User.find(query).select('_id');
  const notifications = users.map(u => ({ user: u._id, title, message, type }));
  await Notification.insertMany(notifications);
  res.json({ success: true, message: `Sent to ${notifications.length} users` });
});

// @desc    Get system reports
// @route   GET /api/admin/reports
exports.getReports = asyncHandler(async (req, res) => {
  const recentUsers = await User.find().sort('-createdAt').limit(10).select('name email role createdAt isActive');
  const recentAppointments = await Appointment.find().sort('-createdAt').limit(10)
    .populate('patient', 'name').populate('doctor', 'name');
  res.json({ success: true, data: { recentUsers, recentAppointments } });
});