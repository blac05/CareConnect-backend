const User = require('../models/User');
const { asyncHandler, paginate } = require('../../middleware/helpers');

// @desc    Get all users (admin)
// @route   GET /api/users
exports.getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, search, sort = '-createdAt' } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = {};
  if (role) query.role = role;
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } }
  ];
  const [users, total] = await Promise.all([
    User.find(query).sort(sort).skip(skip).limit(parseInt(limit)),
    User.countDocuments(query)
  ]);
  res.json({ success: true, count: users.length, total, pages: Math.ceil(total / limit), data: users });
});

// @desc    Get single user
// @route   GET /api/users/:id
exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['name', 'phone', 'address', 'dateOfBirth', 'avatar',
    'bloodType', 'allergies', 'emailNotifications', 'pushNotifications'];
  const updates = {};
  allowedFields.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: user });
});

// @desc    Get all doctors
// @route   GET /api/users/doctors
exports.getDoctors = asyncHandler(async (req, res) => {
  const { specialization, search, page = 1, limit = 12 } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = { role: 'doctor', isActive: true };
  if (specialization) query.specialization = { $regex: specialization, $options: 'i' };
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { specialization: { $regex: search, $options: 'i' } }
  ];
  const [doctors, total] = await Promise.all([
    User.find(query).select('-password -resetPasswordToken -resetPasswordExpire').skip(skip).limit(parseInt(limit)),
    User.countDocuments(query)
  ]);
  res.json({ success: true, count: doctors.length, total, data: doctors });
});

// @desc    Update user (admin)
// @route   PUT /api/users/:id
exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: user });
});

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: 'User deleted' });
});