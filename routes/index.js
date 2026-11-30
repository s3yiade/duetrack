// routes/index.js
// The home (splash) page.

const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');

/* GET home page: splash with a live count of tracked assignments */
router.get('/', async function (req, res, next) {
  try {
    const total = await Assignment.countDocuments();
    res.render('index', { title: 'Home', total: total });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
