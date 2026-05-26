const User = require('../models/User');
const Appointment = require('../models/Appointment');
const { Transaction } = require('../models/Transaction');
const Course = require('../models/Course');
const { asyncHandler } = require('../middleware/helpers');

// @desc    Get AI-powered personalized recommendations
// @route   GET /api/ai/recommendations
exports.getRecommendations = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const recommendations = [];

  // Check upcoming appointments
  const upcomingAppts = await Appointment.countDocuments({
    patient: userId,
    date: { $gte: new Date() },
    status: 'confirmed'
  });

  if (upcomingAppts === 0) {
    recommendations.push({
      type: 'health',
      priority: 'medium',
      title: 'Schedule a checkup',
      message: 'You have no upcoming appointments. Regular checkups help catch issues early.',
      action: { label: 'Book Now', link: '/healthcare/book' }
    });
  }

  // Check course progress
  const enrolledCourses = await Course.find({ 'enrollments.user': userId, 'enrollments.completed': false });
  if (enrolledCourses.length > 0) {
    recommendations.push({
      type: 'education',
      priority: 'low',
      title: 'Continue Learning',
      message: `You have ${enrolledCourses.length} course(s) in progress. Keep up the momentum!`,
      action: { label: 'Continue', link: '/skills' }
    });
  }

  // Check transactions this month
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const monthlyExpenses = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: startOfMonth } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  const totalExpenses = monthlyExpenses[0]?.total || 0;

  if (totalExpenses > 2000) {
    recommendations.push({
      type: 'finance',
      priority: 'high',
      title: 'Budget Alert',
      message: `You've spent $${totalExpenses.toFixed(2)} this month. Review your budget plan.`,
      action: { label: 'View Budget', link: '/financial' }
    });
  }

  // General wellness tip
  const tips = [
    'Drink at least 8 glasses of water today.',
    'A 10-minute walk can significantly reduce stress.',
    'Getting 7-8 hours of sleep improves immune function.',
    'Practice deep breathing for 5 minutes to reduce anxiety.',
    'Connect with someone in your community today.'
  ];
  recommendations.push({
    type: 'wellness',
    priority: 'low',
    title: 'Daily Wellness Tip',
    message: tips[new Date().getDate() % tips.length],
    action: null
  });

  res.json({ success: true, data: recommendations });
});

// @desc    Get smart reminders
// @route   GET /api/ai/reminders
exports.getReminders = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 2);

  const upcomingAppts = await Appointment.find({
    patient: userId,
    date: { $gte: new Date(), $lte: dayAfter },
    status: 'confirmed'
  }).populate('doctor', 'name specialization');

  const reminders = upcomingAppts.map(appt => ({
    type: 'appointment',
    title: `Appointment Reminder`,
    message: `You have an appointment with Dr. ${appt.doctor?.name} on ${new Date(appt.date).toLocaleDateString()} at ${appt.timeSlot}`,
    dueAt: appt.date,
    priority: 'high'
  }));

  res.json({ success: true, data: reminders });
});