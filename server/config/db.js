const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Persist data inside server/data/db
const DATA_DIR = path.join(__dirname, '..', 'data', 'db');

// Ensure the data directory exists before starting
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let mongod = null;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    const localDefaultUri = /^mongodb:\/\/(?:localhost|127\.0\.0\.1)(?::27017)?\/library_db(?:\?.*)?$/i;
    if (mongoUri && (process.env.NODE_ENV === 'production' || !localDefaultUri.test(mongoUri))) {
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to configured MongoDB');
      return mongoUri;
    }

    mongod = await MongoMemoryServer.create({
      instance: {
        dbPath: DATA_DIR,
        storageEngine: 'wiredTiger', // persistent storage — survives restarts
      },
    });

    const uri = mongod.getUri();
    await mongoose.connect(uri);
    console.log(`✅ Local MongoDB started — data stored at: ${DATA_DIR}`);
    return uri;
  } catch (err) {
    console.error('❌ Failed to start local MongoDB:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
