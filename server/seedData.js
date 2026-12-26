const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Book = require('./models/Book');
const Transaction = require('./models/Transaction');

// Non-exiting version of seed — called inline from server.js on first boot
const seedData = async () => {
  const salt = await bcrypt.genSalt(10);
  const studentPass = await bcrypt.hash('Student@123', salt);

  if (process.env.NODE_ENV === 'production') {
    const adminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim();
    const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword || adminPassword.length < 12) {
      throw new Error('Set INITIAL_ADMIN_EMAIL and an INITIAL_ADMIN_PASSWORD of at least 12 characters');
    }

    await User.create({
      name: process.env.INITIAL_ADMIN_NAME || 'Library Administrator',
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, salt),
      role: 'admin',
    });
  } else {
    const adminPass = await bcrypt.hash('Admin@123', salt);
    const libPass = await bcrypt.hash('Lib@1234', salt);

    await User.create([
      { name: 'Admin User',     email: 'admin@library.com',     passwordHash: adminPass, role: 'admin' },
      { name: 'Jane Librarian', email: 'librarian@library.com', passwordHash: libPass,   role: 'librarian' },
    ]);

    const studentData = [
      { name: 'Arjun Sharma',  email: 'arjun@student.com'  },
      { name: 'Priya Patel',   email: 'priya@student.com'  },
      { name: 'Rohan Mehta',   email: 'rohan@student.com'  },
      { name: 'Sneha Kapoor',  email: 'sneha@student.com'  },
      { name: 'Vikram Singh',  email: 'vikram@student.com' },
    ];
    await User.insertMany(
      studentData.map(s => ({
        ...s,
        passwordHash: studentPass,
        role: 'student',
        memberId: 'LIB' + Math.floor(100000 + Math.random() * 900000),
      }))
    );
  }

  const books = [
      { title: 'The Alchemist',            author: 'Paulo Coelho',        isbn: '9780062315007', category: 'Fiction',     publisher: 'HarperCollins',    totalCopies: 5 },
      { title: 'Sapiens',                  author: 'Yuval Noah Harari',   isbn: '9780062316097', category: 'History',     publisher: 'Harper Perennial', totalCopies: 4 },
      { title: 'Clean Code',               author: 'Robert C. Martin',    isbn: '9780132350884', category: 'Technology',  publisher: 'Prentice Hall',    totalCopies: 3 },
      { title: 'A Brief History of Time',  author: 'Stephen Hawking',     isbn: '9780553380163', category: 'Science',     publisher: 'Bantam Books',     totalCopies: 4 },
      { title: 'The Republic',             author: 'Plato',               isbn: '9780140455113', category: 'Philosophy',  publisher: 'Penguin Classics', totalCopies: 3 },
      { title: 'To Kill a Mockingbird',    author: 'Harper Lee',          isbn: '9780061935466', category: 'Fiction',     publisher: 'HarperCollins',    totalCopies: 5 },
      { title: 'The Pragmatic Programmer', author: 'David Thomas',        isbn: '9780135957059', category: 'Technology',  publisher: 'Addison-Wesley',   totalCopies: 3 },
      { title: 'Guns, Germs, and Steel',   author: 'Jared Diamond',       isbn: '9780393354324', category: 'History',     publisher: 'W. W. Norton',     totalCopies: 4 },
      { title: 'The Origin of Species',    author: 'Charles Darwin',      isbn: '9780140432053', category: 'Science',     publisher: 'Penguin Classics', totalCopies: 3 },
      { title: 'Meditations',              author: 'Marcus Aurelius',     isbn: '9780140449334', category: 'Philosophy',  publisher: 'Penguin Classics', totalCopies: 4 },
      { title: '1984',                     author: 'George Orwell',       isbn: '9780451524935', category: 'Fiction',     publisher: 'Signet Classic',   totalCopies: 6 },
      { title: 'Design Patterns',          author: 'Gang of Four',        isbn: '9780201633610', category: 'Technology',  publisher: 'Addison-Wesley',   totalCopies: 2 },
      { title: 'The Selfish Gene',         author: 'Richard Dawkins',     isbn: '9780198788607', category: 'Science',     publisher: 'Oxford University',totalCopies: 3 },
      { title: 'Steve Jobs',               author: 'Walter Isaacson',     isbn: '9781451648546', category: 'Biography',   publisher: 'Simon & Schuster', totalCopies: 4 },
      { title: 'The Great Gatsby',         author: 'F. Scott Fitzgerald', isbn: '9780743273565', category: 'Fiction',     publisher: 'Scribner',         totalCopies: 5 },
  ].map(b => ({
    ...b,
    availableCopies: b.totalCopies,
    coverImageUrl: `https://covers.openlibrary.org/b/isbn/${b.isbn}-L.jpg`,
  }));

  await Book.insertMany(books);
  console.log('✅ Database seeded with initial users and 15 books');
};

module.exports = seedData;
