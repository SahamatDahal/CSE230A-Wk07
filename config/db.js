const mongoose = require('mongoose');

module.exports = function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error('Missing MONGODB_URI');
  return mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
};
