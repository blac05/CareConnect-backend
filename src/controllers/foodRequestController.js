const FoodRequest = require('../models/FoodRequest');
const Notification = require('../models/Notification');
const { asyncHandler, paginate } = require('../middleware/helpers');

exports.createRequest = asyncHandler(async (req, res) => {
  req.body.user = req.user._id;
  const request = await FoodRequest.create(req.body);
  res.status(201).json({ success: true, data: request });
});

exports.getMyRequests = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = { user: req.user._id };
  if (status) query.status = status;
  const requests = await FoodRequest.find(query).sort('-createdAt').skip(skip).limit(parseInt(limit));
  res.json({ success: true, data: requests });
});

exports.getAllRequests = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, urgency } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = {};
  if (status) query.status = status;
  if (urgency) query.urgency = urgency;
  const [requests, total] = await Promise.all([
    FoodRequest.find(query).populate('user', 'name email phone address').sort('-createdAt').skip(skip).limit(parseInt(limit)),
    FoodRequest.countDocuments(query)
  ]);
  res.json({ success: true, total, data: requests });
});

exports.updateRequest = asyncHandler(async (req, res) => {
  const request = await FoodRequest.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

  // Notify user on status change
  if (req.body.status) {
    const messages = {
      approved: 'Your food assistance request has been approved!',
      preparing: 'Your request is being prepared.',
      'in-transit': 'Your delivery is on the way!',
      delivered: 'Your food delivery has arrived. Enjoy your meal!'
    };
    if (messages[req.body.status]) {
      await Notification.create({
        user: request.user,
        title: 'Food Request Update',
        message: messages[req.body.status],
        type: 'food',
        link: `/food-bank/requests/${request._id}`
      });
    }
  }
  res.json({ success: true, data: request });
});

exports.getRequest = asyncHandler(async (req, res) => {
  const request = await FoodRequest.findById(req.params.id).populate('user', 'name email phone');
  if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
  res.json({ success: true, data: request });
});