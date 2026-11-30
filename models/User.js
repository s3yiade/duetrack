// models/User.js
// A student who signed in with GitHub or Google.
// We never store passwords: the provider confirms who the student is.

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ['github', 'google'], required: true }, // which service they used
    providerId: { type: String, required: true },                            // their id at that service
    displayName: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    avatar: { type: String }                                                  // profile picture URL
  },
  { timestamps: true }
);

// One account per provider id (stops duplicate users if someone signs in twice)
userSchema.index({ provider: 1, providerId: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);
