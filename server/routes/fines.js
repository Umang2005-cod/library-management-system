const express = require('express');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const fines = await Transaction.find({ fineAmount: { $gt: 0 }, finePaid: false }).populate('bookId userId');
    res.json({ success: true, data: fines });
  } catch (err) {
    next(err);
  }
});

router.get('/my', auth, async (req, res, next) => {
  try {
    const fines = await Transaction.find({ userId: req.user._id, fineAmount: { $gt: 0 } }).populate('bookId');
    res.json({ success: true, data: fines });
  } catch (err) {
    next(err);
  }
});

router.put('/:transactionId/pay', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.transactionId);
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found' });

    if (transaction.fineAmount <= 0) return res.status(400).json({ success: false, message: 'No fine to pay on this transaction' });
    if (transaction.finePaid) return res.status(400).json({ success: false, message: 'Fine already paid' });

    transaction.finePaid = true;
    transaction.finePaidDate = new Date();
    await transaction.save();

    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
