const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const employeeSchema = new mongoose.Schema({
  mysqlId: Number,
  FirstName: String,
  LastName: String,
  Email: { type: String, required: true, unique: true },
  Password: { type: String, required: true },
  Address: String,
  Number: String,
  idNumber: String,
  Technology: String,
  JoiningDate: Date,
  BankAccountNumber: String,
  PFNumber: String,
  CIFNumber: String,
  Salary: Number,
  Photo: String,
  Position: String,
  admin: { type: String, default: "0" }, // Keep for backward compatibility
  role: { 
    type: String, 
    enum: ['user', 'admin'], 
    default: 'user',
    get: function() {
      // Convert admin field to role for consistency
      return this.admin === "1" ? 'admin' : 'user';
    }
  },
}, {
  toJSON: { getters: true },
  toObject: { getters: true }
});

// Hash password before saving
employeeSchema.pre("save", async function (next) {
  if (!this.isModified("Password")) return next();
  this.Password = await bcrypt.hash(this.Password, 10);
  next();
});

// Method to compare passwords
employeeSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.Password);
};

module.exports = mongoose.model("Employee", employeeSchema);
