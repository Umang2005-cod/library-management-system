const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issueDate: { type: Date, required: true },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  fineAmount: { type: Number, default: 0 },
  finePaid: { type: Boolean, default: false },
  finePaidDate: { type: Date },
  status: { type: String, enum: ['active', 'returned'], default: 'active' }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

transactionSchema.virtual('isOverdue').get(function() {
  if (this.status === 'active' && this.dueDate < new Date()) {
    return true;
  }
  return false;
});

module.exports = mongoose.model('Transaction', transactionSchema);
