const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', auth, async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    let query = { role: 'student' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { memberId: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const members = await User.find(query).select('-passwordHash').skip(skip).limit(parseInt(limit));
    const total = await User.countDocuments(query);

    res.json({ success: true, data: { members, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const member = await User.findById(req.params.id).select('-passwordHash');
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });

    const activeTransactions = await Transaction.find({ userId: req.params.id, status: 'active' }).populate('bookId');
    
    res.json({ success: true, data: { ...member.toObject(), activeTransactions } });
  } catch (err) {
    next(err);
  }
});

router.post('/', auth, roleCheck('admin', 'librarian'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { name, email, password } = req.body;

    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ success: false, message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const memberId = User.generateMemberId();

    user = new User({ name, email, passwordHash, role: 'student', memberId });
    await user.save();

    const userObj = user.toObject();
    delete userObj.passwordHash;

    res.json({ success: true, data: userObj });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const member = await User.findById(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });

    if (name) member.name = name;
    if (email) member.email = email;

    await member.save();
    
    const userObj = member.toObject();
    delete userObj.passwordHash;
    
    res.json({ success: true, data: userObj });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const activeTransactions = await Transaction.countDocuments({ userId: req.params.id, status: 'active' });
    if (activeTransactions > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete member with active transactions' });
    }

    const member = await User.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });

    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
