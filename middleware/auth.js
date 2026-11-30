// middleware/auth.js
// Small helpers used by the routes.

// Only let signed-in students through; everyone else goes to the login page.
// returnTo remembers where they were heading so we can send them back after login.
function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  req.session.returnTo = req.originalUrl;
  setFlash(req, 'info', 'Please sign in to manage your assignments.');
  res.redirect('/login');
}

// One-time messages ("Assignment deleted") stored in the session and shown on the next page
function setFlash(req, type, message) {
  req.session.flash = { type: type, message: message };
}

// Runs on every request: moves the flash message and the signed-in user into
// res.locals so every EJS view (including the shared header) can use them.
function exposeLocals(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.user = req.user || null;
  next();
}

module.exports = { ensureAuth, setFlash, exposeLocals };
