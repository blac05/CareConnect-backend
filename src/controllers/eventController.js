const Event = require('../models/Event');
const { asyncHandler, paginate } = require('../middleware/helpers');

exports.getEvents = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, category, search, upcoming } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = { isPublished: true };
  if (category) query.category = category;
  if (upcoming === 'true') query.startDate = { $gte: new Date() };
  if (search) query.title = { $regex: search, $options: 'i' };
  const [events, total] = await Promise.all([
    Event.find(query).populate('organizer', 'name avatar').sort('startDate').skip(skip).limit(parseInt(limit)),
    Event.countDocuments(query)
  ]);
  res.json({ success: true, total, data: events });
});

exports.getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate('organizer', 'name avatar');
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  res.json({ success: true, data: event });
});

exports.createEvent = asyncHandler(async (req, res) => {
  req.body.organizer = req.user._id;
  const event = await Event.create(req.body);
  res.status(201).json({ success: true, data: event });
});

exports.registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
  const alreadyRegistered = event.attendees.some(a => a.user.toString() === req.user._id.toString());
  if (alreadyRegistered) return res.status(400).json({ success: false, message: 'Already registered' });
  if (event.maxAttendees && event.attendees.length >= event.maxAttendees) {
    return res.status(400).json({ success: false, message: 'Event is full' });
  }
  event.attendees.push({ user: req.user._id });
  await event.save();
  res.json({ success: true, message: 'Registered successfully' });
});

exports.updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: event });
});

exports.deleteEvent = asyncHandler(async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Event deleted' });
});