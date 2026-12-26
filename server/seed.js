require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Book = require('./models/Book');
const Transaction = require('./models/Transaction');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/library_db');
    console.log('MongoDB Connected for Seeding...');

    await User.deleteMany({});
    await Book.deleteMany({});
    await Transaction.deleteMany({});
    console.log('Cleared existing data.');

    const salt = await bcrypt.genSalt(10);
    const adminPass    = await bcrypt.hash('Admin@123', salt);
    const libPass      = await bcrypt.hash('Lib@1234', salt);
    const studentPass  = await bcrypt.hash('Student@123', salt);

    // Admin & Librarian
    await User.create([
      { name: 'Admin User',       email: 'admin@library.com',     passwordHash: adminPass,   role: 'admin' },
      { name: 'Jane Librarian',   email: 'librarian@library.com', passwordHash: libPass,     role: 'librarian' },
    ]);

    // 5 realistic students
    const studentData = [
      { name: 'Arjun Sharma',   email: 'arjun@student.com'   },
      { name: 'Priya Patel',    email: 'priya@student.com'   },
      { name: 'Rohan Mehta',    email: 'rohan@student.com'   },
      { name: 'Sneha Kapoor',   email: 'sneha@student.com'   },
      { name: 'Vikram Singh',   email: 'vikram@student.com'  },
    ];
    const students = studentData.map(s => ({
      ...s,
      passwordHash: studentPass,
      role: 'student',
      memberId: 'LIB' + Math.floor(100000 + Math.random() * 900000),
    }));
    await User.insertMany(students);

    // 15 realistic books
    const books = [
      { title: 'The Alchemist',                 author: 'Paulo Coelho',          isbn: '9780062315007', category: 'Fiction',      publisher: 'HarperCollins',     totalCopies: 5, availableCopies: 5 },
      { title: 'Sapiens: A Brief History',      author: 'Yuval Noah Harari',     isbn: '9780062316097', category: 'History',      publisher: 'Harper Perennial',  totalCopies: 4, availableCopies: 4 },
      { title: 'Clean Code',                    author: 'Robert C. Martin',      isbn: '9780132350884', category: 'Technology',   publisher: 'Prentice Hall',     totalCopies: 3, availableCopies: 3 },
      { title: 'A Brief History of Time',       author: 'Stephen Hawking',       isbn: '9780553380163', category: 'Science',      publisher: 'Bantam Books',      totalCopies: 4, availableCopies: 4 },
      { title: 'The Republic',                  author: 'Plato',                 isbn: '9780140455113', category: 'Philosophy',   publisher: 'Penguin Classics',  totalCopies: 3, availableCopies: 3 },
      { title: 'To Kill a Mockingbird',         author: 'Harper Lee',            isbn: '9780061935466', category: 'Fiction',      publisher: 'HarperCollins',     totalCopies: 5, availableCopies: 5 },
      { title: 'The Pragmatic Programmer',      author: 'David Thomas',          isbn: '9780135957059', category: 'Technology',   publisher: 'Addison-Wesley',    totalCopies: 3, availableCopies: 3 },
      { title: 'Guns, Germs, and Steel',        author: 'Jared Diamond',         isbn: '9780393354324', category: 'History',      publisher: 'W. W. Norton',      totalCopies: 4, availableCopies: 4 },
      { title: 'The Origin of Species',         author: 'Charles Darwin',        isbn: '9780140432053', category: 'Science',      publisher: 'Penguin Classics',  totalCopies: 3, availableCopies: 3 },
      { title: 'Meditations',                   author: 'Marcus Aurelius',       isbn: '9780140449334', category: 'Philosophy',   publisher: 'Penguin Classics',  totalCopies: 4, availableCopies: 4 },
      { title: '1984',                          author: 'George Orwell',         isbn: '9780451524935', category: 'Fiction',      publisher: 'Signet Classic',    totalCopies: 6, availableCopies: 6 },
      { title: 'Design Patterns',               author: 'Gang of Four',          isbn: '9780201633610', category: 'Technology',   publisher: 'Addison-Wesley',    totalCopies: 2, availableCopies: 2 },
      { title: 'The Selfish Gene',              author: 'Richard Dawkins',       isbn: '9780198788607', category: 'Science',      publisher: 'Oxford University', totalCopies: 3, availableCopies: 3 },
      { title: 'Steve Jobs',                    author: 'Walter Isaacson',       isbn: '9781451648546', category: 'Biography',    publisher: 'Simon & Schuster',  totalCopies: 4, availableCopies: 4 },
      { title: 'The Great Gatsby',              author: 'F. Scott Fitzgerald',   isbn: '9780743273565', category: 'Fiction',      publisher: 'Scribner',          totalCopies: 5, availableCopies: 5 },
    ].map(b => ({
      ...b,
      coverImageUrl: `https://covers.openlibrary.org/b/isbn/${b.isbn}-L.jpg`,
    }));

    await Book.insertMany(books);

    console.log('\n✅ Database seeded successfully!\n');
    console.log('Demo Accounts:');
    console.log('  Admin     → admin@library.com      / Admin@123');
    console.log('  Librarian → librarian@library.com  / Lib@1234');
    console.log('  Student   → arjun@student.com      / Student@123');
    console.log('  (and 4 more students: priya, rohan, sneha, vikram @student.com)\n');

    process.exit(0);
  } catch (err) {
    console.error('Error seeding DB:', err);
    process.exit(1);
  }
};

seedDB();
