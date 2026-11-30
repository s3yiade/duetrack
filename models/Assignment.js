// models/Assignment.js
// One assignment a student needs to finish. This is the collection the public
// directory page lists, and the one the CRUD pages create, update and delete.

const mongoose = require('mongoose');

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Not started', 'In progress', 'Submitted'];

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required.'], trim: true, maxlength: [120, 'Title is too long (120 characters max).'] },
    course: { type: String, required: [true, 'Course is required.'], trim: true, uppercase: true, maxlength: [20, 'Course code is too long.'] },
    dueDate: { type: Date, required: [true, 'Due date is required.'] },
    priority: { type: String, enum: { values: PRIORITIES, message: 'Pick a valid priority.' }, default: 'Medium' },
    status: { type: String, enum: { values: STATUSES, message: 'Pick a valid status.' }, default: 'Not started' },
    notes: { type: String, trim: true, maxlength: [1000, 'Notes are too long (1000 characters max).'] },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } // the student who created it
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// Lists are always sorted by due date, so index it
assignmentSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
module.exports.PRIORITIES = PRIORITIES;
module.exports.STATUSES = STATUSES;
