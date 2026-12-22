const mongoose = require('mongoose');

module.exports = async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is not set. Copy .env.example to .env first.');
  await mongoose.connect(uri);
  console.log('MongoDB connected');
};
