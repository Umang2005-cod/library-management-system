require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/books',        require('./routes/books'));
app.use('/api/members',      require('./routes/members'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/fines',        require('./routes/fines'));
app.use('/api/dashboard',    require('./routes/dashboard'));
app.use('/api/reports',      require('./routes/reports'));

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'), (err) => {
      if (err) next(err);
    });
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server Error',
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const startServer = async () => {
  if (process.env.NODE_ENV === 'production') {
    if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required in production');
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required in production');
  }

  // 1. Boot embedded MongoDB
  await connectDB();

  // 2. Auto-seed if the database is empty (first run)
  const User = require('./models/User');
  const count = await User.countDocuments();
  if (count === 0) {
    console.log('📦 Empty database detected — running seed...');
    await require('./seedData')();   // inline seed (no process.exit)
  }

  // 3. Listen
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server listening on port ${PORT}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log('');
      console.log('Demo accounts:');
      console.log('  Admin     → admin@library.com     / Admin@123');
      console.log('  Librarian → librarian@library.com / Lib@1234');
      console.log('  Student   → arjun@student.com     / Student@123');
    }
  });
};

startServer();
