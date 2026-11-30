// app.js
// Sets up the Express app: views, middleware, sessions, sign-in, routes and error pages.
// The database settings live in config/db.js and are read from .env, not written here.

require('dotenv').config(); // load .env before anything reads process.env

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var logger = require('morgan');
var session = require('express-session');
var { MongoStore } = require('connect-mongo');

var { clientPromise } = require('./config/db');      // connects to MongoDB
var { passport } = require('./config/passport');      // GitHub + Google strategies
var { exposeLocals } = require('./middleware/auth');

var indexRouter = require('./routes/index');
var assignmentsRouter = require('./routes/assignments');
var authRouter = require('./routes/auth');

var app = express();

// Render runs the app behind a proxy; this lets secure cookies work there
app.set('trust proxy', 1);

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Sessions keep students signed in. They are stored in MongoDB (not server memory)
// so they survive restarts. The cookie is httpOnly (no JavaScript access), secure
// over HTTPS in production, and sameSite=lax so other sites can't post forms as the user.
if (!process.env.SESSION_SECRET) {
  console.warn('SESSION_SECRET is not set. Add a long random value to .env.');
}
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ clientPromise: clientPromise, collectionName: 'sessions' }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 7 // stay signed in for 7 days
  }
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(exposeLocals); // flash message + signed-in user for every view

// Site name used by the shared header and footer
app.locals.siteName = 'DueTrack';

app.use('/', indexRouter);
app.use('/', authRouter);
app.use('/assignments', assignmentsRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404, 'Page not found'));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error details in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error', { title: 'Error' });
});

module.exports = app;
