const express = require('express');
const Book = require('../models/Book');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/stats', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const totalBooks = await Book.countDocuments();
    const totalMembers = await User.countDocuments({ role: 'student' });
    const currentlyIssuedBooks = await Transaction.countDocuments({ status: 'active' });
    const overdueBooks = await Transaction.countDocuments({ status: 'active', dueDate: { $lt: new Date() } });

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const finesThisMonth = await Transaction.aggregate([
      { $match: { finePaid: true, finePaidDate: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$fineAmount' } } }
    ]);
    const totalFinesCollectedThisMonth = finesThisMonth.length > 0 ? finesThisMonth[0].total : 0;

    const unpaidFines = await Transaction.aggregate([
      { $match: { fineAmount: { $gt: 0 }, finePaid: false } },
      { $group: { _id: null, total: { $sum: '$fineAmount' } } }
    ]);
    const totalUnpaidFines = unpaidFines.length > 0 ? unpaidFines[0].total : 0;

    res.json({
      success: true,
      data: {
        totalBooks, totalMembers, currentlyIssuedBooks, overdueBooks, totalFinesCollectedThisMonth, totalUnpaidFines
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/activity', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const activity = await Transaction.find().sort({ updatedAt: -1 }).limit(10).populate('bookId userId');
    res.json({ success: true, data: activity });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
