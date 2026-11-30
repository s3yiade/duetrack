// config/db.js
// Database configuration. The MongoDB Atlas connection string is read from the
// MONGO_URI environment variable (.env locally, Render's Environment settings when
// deployed), so no username or password is ever written in the code or in app.js.

const mongoose = require('mongoose');

const uri = process.env.MONGO_URI;

if (!uri) {
  console.error('MONGO_URI is not set. Copy .env.example to .env and add your connection string.');
  process.exit(1); // the app can't work without a database, so stop with a clear message
}

// Start connecting once. clientPromise is shared with the session store in app.js
// so sessions and data use the same connection.
const clientPromise = mongoose
  .connect(uri)
  .then(function (m) {
    console.log('Connected to MongoDB');
    return m.connection.getClient();
  })
  .catch(function (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = { clientPromise };
