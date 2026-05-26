const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const { asyncHandler, paginate } = require('../middleware/helpers');

// @desc    Book appointment
// @route   POST /api/appointments
exports.bookAppointment = asyncHandler(async (req, res) => {
  req.body.patient = req.user._id;
  const appointment = await Appointment.create(req.body);

  // Create notification for doctor
  await Notification.create({
    user: appointment.doctor,
    title: 'New Appointment Request',
    message: `You have a new appointment request for ${new Date(appointment.date).toLocaleDateString()}`,
    type: 'appointment',
    link: `/appointments/${appointment._id}`
  });

  const populated = await appointment.populate([
    { path: 'patient', select: 'name email phone avatar' },
    { path: 'doctor', select: 'name email specialization avatar consultationFee' }
  ]);
  res.status(201).json({ success: true, data: populated });
});

// @desc    Get appointments
// @route   GET /api/appointments
exports.getAppointments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, type } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = {};

  // Filter by role
  if (req.user.role === 'user') query.patient = req.user._id;
  else if (req.user.role === 'doctor') query.doctor = req.user._id;
  // admin/support can see all

  if (status) query.status = status;
  if (type) query.type = type;

  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .populate('patient', 'name email avatar phone')
      .populate('doctor', 'name email specialization avatar')
      .sort('-date')
      .skip(skip)
      .limit(parseInt(limit)),
    Appointment.countDocuments(query)
  ]);

  res.json({ success: true, count: appointments.length, total, data: appointments });
});

// @desc    Get single appointment
// @route   GET /api/appointments/:id
exports.getAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id)
    .populate('patient', 'name email avatar phone bloodType allergies')
    .populate('doctor', 'name email specialization avatar consultationFee');
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  res.json({ success: true, data: appt });
});

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
exports.updateAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .populate('patient', 'name email')
    .populate('doctor', 'name email');
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });

  // Notify patient if status changed
  if (req.body.status) {
    await Notification.create({
      user: appt.patient._id,
      title: 'Appointment Update',
      message: `Your appointment has been ${req.body.status}`,
      type: 'appointment',
      link: `/appointments/${appt._id}`
    });
  }
  res.json({ success: true, data: appt });
});

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
exports.cancelAppointment = asyncHandler(async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ success: false, message: 'Appointment not found' });
  appt.status = 'cancelled';
  appt.cancelReason = req.body.reason || 'Cancelled by user';
  appt.cancelledBy = req.user._id;
  await appt.save();
  res.json({ success: true, data: appt });
});

// @desc    Get upcoming appointments count (for dashboard)
// @route   GET /api/appointments/upcoming
exports.getUpcoming = asyncHandler(async (req, res) => {
  const query = { date: { $gte: new Date() }, status: { $in: ['pending', 'confirmed'] } };
  if (req.user.role === 'user') query.patient = req.user._id;
  else if (req.user.role === 'doctor') query.doctor = req.user._id;
  const upcoming = await Appointment.find(query)
    .populate('patient', 'name avatar')
    .populate('doctor', 'name specialization avatar')
    .sort('date')
    .limit(5);
  res.json({ success: true, data: upcoming });
});