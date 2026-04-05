const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employeeId: { type: String, required: true },
  FirstName: { type: String, required: true },
  LastName: { type: String, required: true },
  idNumber: String,
  date: { type: Date, required: true },
  status: { type: String, default: 'Absent' },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Attendance', attendanceSchema);