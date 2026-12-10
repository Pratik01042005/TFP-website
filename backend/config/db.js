const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    console.log('[DB] No MONGODB_URI set — running with persistent local JSON store fallback (backend/data/store.json).');
    isConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('[DB] Connected to MongoDB Atlas');
    return true;
  } catch (err) {
    console.error('[DB] MongoDB connection failed, falling back to local JSON store:', err.message);
    isConnected = false;
    return false;
  }
}

function isMongoReady() {
  return isConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isMongoReady };
