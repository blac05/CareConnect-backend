const { Transaction, BillReminder } = require('../models/Transaction');
const { asyncHandler, paginate } = require('../middleware/helpers');

// Transactions
exports.createTransaction = asyncHandler(async (req, res) => {
  req.body.user = req.user._id;
  const transaction = await Transaction.create(req.body);
  res.status(201).json({ success: true, data: transaction });
});

exports.getTransactions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, type, category, startDate, endDate, sort = '-date' } = req.query;
  const { skip } = paginate(null, page, limit);
  const query = { user: req.user._id };
  if (type) query.type = type;
  if (category) query.category = category;
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }
  const [transactions, total] = await Promise.all([
    Transaction.find(query).sort(sort).skip(skip).limit(parseInt(limit)),
    Transaction.countDocuments(query)
  ]);
  res.json({ success: true, total, data: transactions });
});

exports.getFinancialSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const summary = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: startOfMonth } } },
    { $group: { _id: '$type', total: { $sum: '$amount' } } }
  ]);

  const categoryBreakdown = await Transaction.aggregate([
    { $match: { user: userId, type: 'expense', date: { $gte: startOfMonth } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
    { $sort: { total: -1 } }
  ]);

  const monthlyTrend = await Transaction.aggregate([
    { $match: { user: userId } },
    { $group: {
      _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
      total: { $sum: '$amount' }
    }},
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 }
  ]);

  const result = { income: 0, expense: 0, saving: 0 };
  summary.forEach(s => { result[s._id] = s.total; });
  result.balance = result.income - result.expense;

  res.json({ success: true, data: { ...result, categoryBreakdown, monthlyTrend } });
});

exports.deleteTransaction = asyncHandler(async (req, res) => {
  await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ success: true, message: 'Transaction deleted' });
});

// Bill Reminders
exports.createBillReminder = asyncHandler(async (req, res) => {
  req.body.user = req.user._id;
  const bill = await BillReminder.create(req.body);
  res.status(201).json({ success: true, data: bill });
});

exports.getBillReminders = asyncHandler(async (req, res) => {
  const bills = await BillReminder.find({ user: req.user._id }).sort('dueDate');
  res.json({ success: true, data: bills });
});

exports.updateBillReminder = asyncHandler(async (req, res) => {
  const bill = await BillReminder.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body, { new: true }
  );
  res.json({ success: true, data: bill });
});

exports.deleteBillReminder = asyncHandler(async (req, res) => {
  await BillReminder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  res.json({ success: true, message: 'Bill reminder deleted' });
});