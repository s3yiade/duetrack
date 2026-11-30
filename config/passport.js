// config/passport.js
// "Sign in with GitHub" and "Sign in with Google" using Passport (OAuth 2.0).
// Each provider is only switched on when its client ID and secret are in the
// environment, so the app still runs if you only set up one of them.

const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

// Find the student by provider + id, or create them on their first sign-in.
// Name, email and avatar are refreshed every time in case they changed.
async function upsertUser(provider, profile) {
  const email = profile.emails && profile.emails[0] ? profile.emails[0].value : undefined;
  const avatar = profile.photos && profile.photos[0] ? profile.photos[0].value : undefined;
  return User.findOneAndUpdate(
    { provider: provider, providerId: String(profile.id) },
    { displayName: profile.displayName || profile.username || 'Student', email: email, avatar: avatar },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

// Shared "verify" callback: Passport calls it after the provider confirms the user
function verify(provider) {
  return function (accessToken, refreshToken, profile, done) {
    upsertUser(provider, profile)
      .then(function (user) { done(null, user); })
      .catch(done);
  };
}

const enabled = { github: false, google: false };

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: BASE_URL + '/auth/github/callback',
    scope: ['user:email'] // lets us read the student's email address
  }, verify('github')));
  enabled.github = true;
}

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: BASE_URL + '/auth/google/callback'
  }, verify('google')));
  enabled.google = true;
}

// Only the user's id goes into the session cookie's session record...
passport.serializeUser(function (user, done) {
  done(null, user.id);
});

// ...and on each request we load the full user back from MongoDB
passport.deserializeUser(function (id, done) {
  User.findById(id)
    .then(function (user) { done(null, user || false); })
    .catch(done);
});

module.exports = { passport, enabled };
