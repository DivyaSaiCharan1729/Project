const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent'], required: true },
  subject: { type: String, default: 'General' },
  timeSlot: { type: String, default: '09:00 - 10:00' }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
