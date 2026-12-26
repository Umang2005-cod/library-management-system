const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.post('/issue', auth, roleCheck('admin', 'librarian'), [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('bookId').notEmpty().withMessage('Book ID is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { userId, bookId } = req.body;

    const user = await User.findById(userId);
    if (!user || user.role !== 'student') return res.status(400).json({ success: false, message: 'Valid student user not found' });

    const book = await Book.findById(bookId);
    if (!book || book.availableCopies <= 0) return res.status(400).json({ success: false, message: 'Book not found or no copies available' });

    const maxIssued = parseInt(process.env.MAX_ISSUED_BOOKS) || 3;
    const activeCount = await Transaction.countDocuments({ userId, status: 'active' });
    if (activeCount >= maxIssued) return res.status(400).json({ success: false, message: `User already has ${maxIssued} active issued books` });

    const fineThreshold = parseFloat(process.env.FINE_THRESHOLD) || 100;
    const unpaidFinesTx = await Transaction.find({ userId, fineAmount: { $gt: 0 }, finePaid: false });
    const totalUnpaidFines = unpaidFinesTx.reduce((acc, tx) => acc + tx.fineAmount, 0);
    if (totalUnpaidFines > fineThreshold) return res.status(400).json({ success: false, message: `User has unpaid fines exceeding ${fineThreshold}` });

    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const transaction = new Transaction({
      bookId, userId, issueDate, dueDate, status: 'active'
    });

    await transaction.save();

    book.availableCopies -= 1;
    await book.save();

    await transaction.populate('bookId userId');
    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
});

router.post('/return/:transactionId', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.transactionId);
    if (!transaction || transaction.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Active transaction not found' });
    }

    const returnDate = new Date();
    transaction.returnDate = returnDate;
    transaction.status = 'returned';

    let fineAmount = 0;
    if (returnDate > transaction.dueDate) {
      const daysLate = Math.ceil((returnDate - transaction.dueDate) / (1000 * 60 * 60 * 24));
      const finePerDay = parseFloat(process.env.FINE_PER_DAY) || 5;
      fineAmount = daysLate * finePerDay;
    }
    transaction.fineAmount = fineAmount;

    await transaction.save();

    const book = await Book.findById(transaction.bookId);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const { status, userId, bookId } = req.query;
    let query = {};
    if (status) query.status = status;
    if (userId) query.userId = userId;
    if (bookId) query.bookId = bookId;

    const transactions = await Transaction.find(query).populate('bookId userId');
    res.json({ success: true, data: transactions });
  } catch (err) {
    next(err);
  }
});

router.get('/active', auth, async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ status: 'active' }).populate('bookId userId');
    res.json({ success: true, data: transactions });
  } catch (err) {
    next(err);
  }
});

router.get('/overdue', auth, async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ status: 'active', dueDate: { $lt: new Date() } }).populate('bookId userId');
    res.json({ success: true, data: transactions });
  } catch (err) {
    next(err);
  }
});

router.get('/my', auth, async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).populate('bookId');
    res.json({ success: true, data: transactions });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
