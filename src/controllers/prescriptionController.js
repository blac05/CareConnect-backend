const Prescription = require('../models/Prescription');
const { asyncHandler } = require('../middleware/helpers');

exports.createPrescription = asyncHandler(async (req, res) => {
  req.body.doctor = req.user._id;
  const prescription = await Prescription.create(req.body);
  const populated = await prescription.populate([
    { path: 'patient', select: 'name email' },
    { path: 'doctor', select: 'name specialization' }
  ]);
  res.status(201).json({ success: true, data: populated });
});

exports.getMyPrescriptions = asyncHandler(async (req, res) => {
  const query = req.user.role === 'doctor'
    ? { doctor: req.user._id }
    : { patient: req.user._id };
  const prescriptions = await Prescription.find(query)
    .populate('patient', 'name email')
    .populate('doctor', 'name specialization')
    .sort('-createdAt');
  res.json({ success: true, data: prescriptions });
});

exports.getPrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate('patient', 'name email dateOfBirth bloodType allergies')
    .populate('doctor', 'name specialization licenseNumber');
  if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
  res.json({ success: true, data: prescription });
});

exports.updatePrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: prescription });
});