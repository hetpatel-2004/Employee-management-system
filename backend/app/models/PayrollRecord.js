const mongoose = require('mongoose');

const payrollRecordSchema = new mongoose.Schema({
  employeeId: { type: String, required: true },
  FirstName: String,
  LastName: String,
  CIFNumber: String,
  month: { type: String, required: true },
  year: { type: String, required: true },
  basic: Number,
  hra: Number,
  bonus: Number,
  pf: Number,
  tax: Number,
  leavesDeduction: Number,
  grossSalary: Number,
  netSalary: Number,
  status: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' },
  transactionId: String,       // Razorpay payment ID or Order ID
  razorpayOrderId: String,
  paidAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PayrollRecord', payrollRecordSchema);
