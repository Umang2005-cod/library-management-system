const express = require('express');
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) {
      query.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const books = await Book.find(query).skip(skip).limit(parseInt(limit));
    const total = await Book.countDocuments(query);

    res.json({ success: true, data: { books, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) } });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Book.distinct('category');
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

router.post('/', auth, roleCheck('admin', 'librarian'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('author').notEmpty().withMessage('Author is required'),
  body('isbn').notEmpty().withMessage('ISBN is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('publisher').notEmpty().withMessage('Publisher is required'),
  body('totalCopies').isInt({ min: 1 }).withMessage('Total copies must be at least 1')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });

    const { title, author, isbn, category, publisher, totalCopies, coverImageUrl } = req.body;

    const existing = await Book.findOne({ isbn });
    if (existing) return res.status(400).json({ success: false, message: 'Book with this ISBN already exists' });

    const book = new Book({
      title, author, isbn, category, publisher, totalCopies, availableCopies: totalCopies, coverImageUrl
    });

    await book.save();
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    const { title, author, isbn, category, publisher, totalCopies, coverImageUrl } = req.body;
    
    if (totalCopies !== undefined) {
      const diff = totalCopies - book.totalCopies;
      if (book.availableCopies + diff < 0) {
        return res.status(400).json({ success: false, message: 'Cannot reduce total copies below currently issued copies' });
      }
      book.totalCopies = totalCopies;
      book.availableCopies += diff;
    }

    if (title) book.title = title;
    if (author) book.author = author;
    if (isbn) book.isbn = isbn;
    if (category) book.category = category;
    if (publisher) book.publisher = publisher;
    if (coverImageUrl) book.coverImageUrl = coverImageUrl;

    await book.save();
    res.json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', auth, roleCheck('admin', 'librarian'), async (req, res, next) => {
  try {
    const activeTransactions = await Transaction.countDocuments({ bookId: req.params.id, status: 'active' });
    if (activeTransactions > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete book with active transactions' });
    }

    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
