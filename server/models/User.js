const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'librarian', 'student'], default: 'student' },
  memberId: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now }
});

userSchema.statics.generateMemberId = function() {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `LIB${digits}`;
};

userSchema.methods.comparePassword = async function(plain) {
  return await bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
