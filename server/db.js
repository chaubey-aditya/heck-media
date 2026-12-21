/* Optional MongoDB connection. The app runs fully without MONGODB_URI. */
const mongoose = require('mongoose');

async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('MONGODB_URI is not set. Skipping MongoDB. Supabase remains the primary profile DB.');
    return null;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected.');
    return mongoose.connection;
  } catch (err) {
    console.error('MongoDB connection failed. Continuing without it:', err && err.message ? err.message : err);
    return null;
  }
}

module.exports = { connectMongo };
