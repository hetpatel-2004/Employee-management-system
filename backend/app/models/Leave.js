const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema({
  Name: { type: String, required: true },
  reason: { type: String, required: true },
  from_date: { type: Date, required: true },
  to_date: { type: Date, required: true },
  idNumber: { type: String, required: true },
  type: { type: String, required: true },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  status: { type: String, default: "Pending" },
  leaveDays: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Leave", leaveSchema);
