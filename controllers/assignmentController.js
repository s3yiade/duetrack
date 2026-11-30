// controllers/assignmentController.js
// All the logic for the assignment pages: list (Read), add (Create),
// edit (Update) and delete with confirmation (Delete).
// Routes in routes/assignments.js call these functions.

const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');
const { PRIORITIES, STATUSES } = require('../models/Assignment');
const { fromLocalInput, toLocalInput, formatDue, urgency } = require('../utils/dates');
const { setFlash } = require('../middleware/auth');

// Copy the allowed fields from the submitted form (ignores anything else, e.g. a forged "owner")
function readForm(body) {
  return {
    title: (body.title || '').trim(),
    course: (body.course || '').trim(),
    dueDate: fromLocalInput(body.dueDate),
    priority: body.priority,
    status: body.status,
    notes: (body.notes || '').trim()
  };
}

// Turn Mongoose validation errors into a list of readable messages
function validationMessages(err) {
  return Object.values(err.errors).map(function (e) {
    return e.kind === 'CastError' ? e.path + ' is not valid.' : e.message;
  });
}

// Render the add/edit form (shared by create and update)
function renderForm(res, opts) {
  res.status(opts.status || 200).render('assignments/form', {
    title: opts.mode === 'edit' ? 'Edit Assignment' : 'Add Assignment',
    mode: opts.mode,
    id: opts.id || null,
    form: opts.form,
    errors: opts.errors || [],
    PRIORITIES: PRIORITIES,
    STATUSES: STATUSES
  });
}

// Load an assignment the signed-in student owns, or send a 404.
// Filtering by owner means nobody can edit or delete someone else's work by changing the URL.
async function findOwned(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) { next(); return null; } // falls through to the 404 handler
  const doc = await Assignment.findOne({ _id: req.params.id, owner: req.user._id });
  if (!doc) {
    setFlash(req, 'danger', 'That assignment doesn\'t exist or isn\'t yours.');
    res.redirect('/assignments');
    return null;
  }
  return doc;
}

/* READ: public directory of all assignments, soonest deadline first.
   ?view=mine shows only the signed-in student's assignments. */
exports.list = async function (req, res, next) {
  try {
    const mine = req.query.view === 'mine' && req.user;
    const filter = mine ? { owner: req.user._id } : {};
    const docs = await Assignment.find(filter).populate('owner', 'displayName').sort({ dueDate: 1 });

    // Add display-ready fields so the view stays simple
    const assignments = docs.map(function (a) {
      return {
        id: a.id,
        title: a.title,
        course: a.course,
        priority: a.priority,
        status: a.status,
        notes: a.notes,
        due: formatDue(a.dueDate),
        urgency: urgency(a),
        ownerName: a.owner ? a.owner.displayName : 'Former student',
        isMine: !!(req.user && a.owner && a.owner._id.equals(req.user._id))
      };
    });

    res.render('assignments/list', { title: 'Assignments', assignments: assignments, view: mine ? 'mine' : 'all' });
  } catch (err) {
    next(err);
  }
};

/* CREATE: show the empty form */
exports.showAdd = function (req, res) {
  renderForm(res, { mode: 'add', form: { priority: 'Medium', status: 'Not started' } });
};

/* CREATE: save a new assignment owned by the signed-in student */
exports.add = async function (req, res, next) {
  const data = readForm(req.body);
  try {
    await Assignment.create(Object.assign(data, { owner: req.user._id }));
    setFlash(req, 'success', '"' + data.title + '" was added.');
    res.redirect('/assignments?view=mine');
  } catch (err) {
    if (err.name !== 'ValidationError') return next(err);
    renderForm(res, { mode: 'add', status: 400, form: req.body, errors: validationMessages(err) });
  }
};

/* UPDATE: show the form filled in with the current values */
exports.showEdit = async function (req, res, next) {
  try {
    const doc = await findOwned(req, res, next);
    if (!doc) return;
    renderForm(res, {
      mode: 'edit',
      id: doc.id,
      form: {
        title: doc.title, course: doc.course, dueDate: toLocalInput(doc.dueDate),
        priority: doc.priority, status: doc.status, notes: doc.notes
      }
    });
  } catch (err) {
    next(err);
  }
};

/* UPDATE: save the changes (doc.save() runs the schema validation rules) */
exports.edit = async function (req, res, next) {
  try {
    const doc = await findOwned(req, res, next);
    if (!doc) return;
    doc.set(readForm(req.body));
    try {
      await doc.save();
    } catch (err) {
      if (err.name !== 'ValidationError') throw err;
      return renderForm(res, { mode: 'edit', id: doc.id, status: 400, form: req.body, errors: validationMessages(err) });
    }
    setFlash(req, 'success', '"' + doc.title + '" was updated.');
    res.redirect('/assignments?view=mine');
  } catch (err) {
    next(err);
  }
};

/* DELETE: confirmation page ("Are you sure?") */
exports.confirmDelete = async function (req, res, next) {
  try {
    const doc = await findOwned(req, res, next);
    if (!doc) return;
    res.render('assignments/delete', {
      title: 'Delete Assignment',
      assignment: { id: doc.id, title: doc.title, course: doc.course, due: formatDue(doc.dueDate) }
    });
  } catch (err) {
    next(err);
  }
};

/* DELETE: remove it after the student confirmed */
exports.remove = async function (req, res, next) {
  try {
    const doc = await findOwned(req, res, next);
    if (!doc) return;
    await doc.deleteOne();
    setFlash(req, 'success', '"' + doc.title + '" was deleted.');
    res.redirect('/assignments?view=mine');
  } catch (err) {
    next(err);
  }
};
