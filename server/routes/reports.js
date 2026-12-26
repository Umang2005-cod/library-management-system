const express = require('express');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/top-books', auth, roleCheck('admin'), async (req, res, next) => {
  try {
    const topBooks = await Transaction.aggregate([
      { $group: { _id: '$bookId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
      { $unwind: '$book' },
      { $project: { _id: 0, bookId: '$_id', title: '$book.title', author: '$book.author', count: 1 } }
    ]);
    res.json({ success: true, data: topBooks });
  } catch (err) {
    next(err);
  }
});

router.get('/overdue', auth, roleCheck('admin'), async (req, res, next) => {
  try {
    const overdueTransactions = await Transaction.find({ status: 'active', dueDate: { $lt: new Date() } }).populate('userId bookId');
    const data = overdueTransactions.map(tx => ({
      _id: tx._id,
      memberName: tx.userId?.name,
      memberId: tx.userId?.memberId,
      bookTitle: tx.bookId?.title,
      issueDate: tx.issueDate,
      dueDate: tx.dueDate,
      daysOverdue: Math.ceil((new Date() - tx.dueDate) / (1000 * 60 * 60 * 24)),
      fineAmount: Math.ceil((new Date() - tx.dueDate) / (1000 * 60 * 60 * 24)) * (parseFloat(process.env.FINE_PER_DAY) || 5),
    }));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get('/overdue-csv', auth, roleCheck('admin'), async (req, res, next) => {
  try {
    const overdueTransactions = await Transaction.find({ status: 'active', dueDate: { $lt: new Date() } }).populate('userId bookId');
    
    let csv = 'MemberID,MemberName,BookTitle,IssueDate,DueDate,DaysOverdue\n';
    
    overdueTransactions.forEach(tx => {
      const daysOverdue = Math.ceil((new Date() - tx.dueDate) / (1000 * 60 * 60 * 24));
      csv += `${tx.userId.memberId},"${tx.userId.name}","${tx.bookId.title}",${tx.issueDate.toISOString()},${tx.dueDate.toISOString()},${daysOverdue}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=overdue_books.csv');
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

router.get('/monthly-stats', auth, roleCheck('admin'), async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const stats = await Transaction.aggregate([
      { $match: { issueDate: { $gte: sixMonthsAgo } } },
      { $group: {
        _id: { year: { $year: '$issueDate' }, month: { $month: '$issueDate' } },
        issues: { $sum: 1 },
        returns: { $sum: { $cond: [{ $eq: ['$status', 'returned'] }, 1, 0] } }
      } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const formattedStats = stats.map(s => ({
      month: `${s._id.year}-${s._id.month.toString().padStart(2, '0')}`,
      issues: s.issues,
      returns: s.returns
    }));

    res.json({ success: true, data: formattedStats });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
