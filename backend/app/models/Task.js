const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  ToEmployeeName: { type: String, required: true },
  FromEmployeeName: { type: String, required: true },
  TaskName: { type: String, required: true },
  Description: { type: String, required: true },
  FromEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  ToEmployee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    required: true,
  },
  EndDate: { type: Date, required: true },
  Technology: { type: String, required: true },
  status: { type: String, default: "pending" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Task", taskSchema);
