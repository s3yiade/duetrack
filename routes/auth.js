// routes/auth.js
// Sign in with GitHub or Google, and sign out.

const express = require('express');
const router = express.Router();
const { passport, enabled } = require('../config/passport');
const { setFlash } = require('../middleware/auth');

// Login page with a button for each provider that is configured
router.get('/login', function (req, res) {
  if (req.isAuthenticated()) return res.redirect('/assignments?view=mine');
  res.render('login', { title: 'Sign In', enabled: enabled });
});

// Shared settings for both providers' callbacks.
// keepSessionInfo keeps returnTo after Passport regenerates the session on login.
const callbackOptions = { failureRedirect: '/login', keepSessionInfo: true };

// After a successful sign-in, go back to the page they wanted, or to their list
function afterLogin(req, res) {
  const to = req.session.returnTo || '/assignments?view=mine';
  delete req.session.returnTo;
  setFlash(req, 'success', 'Welcome, ' + req.user.displayName + '!');
  res.redirect(to);
}

// Stop with a clear message if a provider isn't configured instead of crashing
function requireProvider(name) {
  return function (req, res, next) {
    if (enabled[name]) return next();
    setFlash(req, 'warning', 'Sign-in with ' + name + ' is not set up on this server yet.');
    res.redirect('/login');
  };
}

// GitHub: send the student to GitHub, then GitHub sends them back to the callback
router.get('/auth/github', requireProvider('github'), passport.authenticate('github'));
router.get('/auth/github/callback', requireProvider('github'), passport.authenticate('github', callbackOptions), afterLogin);

// Google: same flow; "profile" and "email" are the details we ask Google for
router.get('/auth/google', requireProvider('google'), passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/auth/google/callback', requireProvider('google'), passport.authenticate('google', callbackOptions), afterLogin);

// Sign out (POST so a link on another site can't sign people out)
router.post('/logout', function (req, res, next) {
  req.logout(function (err) {
    if (err) return next(err);
    setFlash(req, 'info', 'You have been signed out.');
    res.redirect('/');
  });
});

module.exports = router;
