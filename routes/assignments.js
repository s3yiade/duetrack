// routes/assignments.js
// URL map for the assignment pages. The logic lives in controllers/assignmentController.js.
// Reading the list is public; anything that changes data requires sign-in (ensureAuth).

const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/assignmentController');
const { ensureAuth } = require('../middleware/auth');

router.get('/', ctrl.list);                                         // Read: public directory

router.get('/add', ensureAuth, ctrl.showAdd);                        // Create: form
router.post('/add', ensureAuth, ctrl.add);                           // Create: save

router.get('/edit/:id', ensureAuth, ctrl.showEdit);                  // Update: form
router.post('/edit/:id', ensureAuth, ctrl.edit);                     // Update: save

router.get('/delete/:id', ensureAuth, ctrl.confirmDelete);           // Delete: "Are you sure?"
router.post('/delete/:id', ensureAuth, ctrl.remove);                 // Delete: confirmed

module.exports = router;
