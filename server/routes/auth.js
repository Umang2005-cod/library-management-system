const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();
const isDemoLoginEnabled = () =>
  process.env.NODE_ENV === 'development' && process.env.DEMO_LOGIN_ENABLED === 'true';
const isLoopbackAddress = (address) =>
  ['::1', '127.0.0.1', '::ffff:127.0.0.1'].includes(address);

router.post('/register', [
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

    const payload = { id: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'your_super_secret_jwt_key_here', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    
    const userObj = user.toObject();
    delete userObj.passwordHash;

    res.json({ success: true, data: { token, user: userObj } });
  } catch (err) {
    next(err);
  }
});

router.post('/login', [
  body('email').if(() => !isDemoLoginEnabled()).isEmail().withMessage('Valid email is required'),
  body('email').if(() => isDemoLoginEnabled()).notEmpty().withMessage('Email is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { email, password, demoRole } = req.body;

    let user;
    if (isDemoLoginEnabled()) {
      if (!isLoopbackAddress(req.socket.remoteAddress)) {
        return res.status(403).json({ success: false, message: 'Demo login is only available locally' });
      }

      const role = ['student', 'librarian'].includes(demoRole) ? demoRole : 'student';
      user = await User.findOne({ role });
      if (!user) return res.status(503).json({ success: false, message: `No demo ${role} account is available` });
    } else {
      user = await User.findOne({ email });
      if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

      const isMatch = await user.comparePassword(password);
      if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });
    }

    const payload = { id: user.id };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'your_super_secret_jwt_key_here', { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    const userObj = user.toObject();
    delete userObj.passwordHash;

    res.json({ success: true, data: { token, user: userObj } });
  } catch (err) {
    next(err);
  }
});

router.get('/me', auth, async (req, res, next) => {
  try {
    res.json({ success: true, data: req.user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
