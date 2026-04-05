const mongoose = require("../config/database");
const utils = require("../common/utils");
const { FOLDER_NAME } = require("../common/constants");
const Employee = require("../models/Employee");
const Leave = require("../models/Leave");
const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");

exports.Registration = async (req, res) => {
  try {
    const requestData = req.body;
    var image_file = req.files;

    if (image_file != undefined && image_file.length > 0) {
      var image_name = req.files[0].originalname;
      var url =
        utils.getStoreImageFolderPath(FOLDER_NAME.USER_PROFILES) + image_name;
      requestData.Photo = url;
      utils.storeImageToFolder(
        image_file[0].path,
        image_name,
        FOLDER_NAME.USER_PROFILES
      );
    }

    // Create new employee using Mongoose model
    const newEmployee = new Employee(requestData);
    const savedEmployee = await newEmployee.save();

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Account created successfully",
      result: savedEmployee,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.userLogin = async (req, res) => {
  try {
    const { Email, Password } = req.body;

    // Basic validation
    if (!Email || !Password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user by email
    const employee = await Employee.findOne({ Email });

    if (!employee) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isMatch = await employee.comparePassword(Password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: employee._id,
        email: employee.Email,
        role: employee.admin,
      },
      "my-32-character-ultra-secure-and-ultra-long-secret",
      { expiresIn: "24h" }
    );

    // Create user object without sensitive data
    const userObject = employee.toObject();
    delete userObject.Password;

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Logged in successfully",
      token: token,
      result: userObject,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Internal error",
      error: error.message,
    });
  }
};

exports.getEmployeeFromTechnology = async (req, res) => {
  try {
    const { Technology, id } = req.body;

    // Find employees with the same technology, excluding the current user
    const employees = await Employee.find({
      Technology: Technology,
      _id: { $ne: id }, // Exclude current user
    }).select("_id FirstName LastName Email Technology Position");

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Employee details",
      result: employees,
    });
  } catch (error) {
    console.error("getEmployeeFromTechnology error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.getEmployee = async (req, res) => {
  try {
    const employees = await Employee.find();

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Employee details",
      result: employees,
    });
  } catch (error) {
    console.error("getEmployee error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.AddLeave = async (req, res) => {
  try {
    const {
      Name,
      reason,
      from_date,
      to_date,
      idNumber,
      type,
      employeeId,
      status,
    } = req.body;

    // Calculate leave days
    const startDate = new Date(from_date);
    const endDate = new Date(to_date);
    const leaveDays =
      Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

    // Create new leave using Mongoose model
    const leaveApplication = new Leave({
      Name,
      reason,
      from_date,
      to_date,
      idNumber,
      type,
      employeeId: employeeId, // Mongoose will handle ObjectId conversion
      status: status || "Pending",
      leaveDays,
      createdAt: new Date(),
    });

    const result = await leaveApplication.save();

    res.status(200).json({
      success: true,
      message: "Leave application submitted successfully",
      result: result,
    });
  } catch (error) {
    console.error("AddLeave error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to submit leave application",
      error: error.message,
    });
  }
};

exports.RecentLeaveList = async (req, res) => {
  try {
    const { admin, id } = req.body;

    let leaves;

    if (admin === "1") {
      // Admin can see all leaves
      leaves = await Leave.find().sort({ createdAt: -1 });
    } else {
      // Non-admin users see only their own leaves
      leaves = await Leave.find({ employeeId: id }).sort({ createdAt: -1 });
    }

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Leave details",
      result: leaves,
    });
  } catch (error) {
    console.error("RecentLeaveList error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.LeaveCount = async (req, res) => {
  try {
    const { id } = req.body;

    const leaveCounts = await Leave.aggregate([
      { $match: { employeeId: mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
          totalDays: { $sum: "$leaveDays" },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Leave count details",
      result: leaveCounts,
    });
  } catch (error) {
    console.error("LeaveCount error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.getCountsOfEmployeeAndLeaveById = async (req, res) => {
  try {
    const { id } = req.body;

    const employee = await Employee.findById(id);
    const leaveCounts = await Leave.aggregate([
      { $match: { employeeId: mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
          totalDays: { $sum: "$leaveDays" },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Employee and leave details",
      result: { employee, leaveCounts },
    });
  } catch (error) {
    console.error("getCountsOfEmployeeAndLeaveById error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.updateLeaveStatus = async (req, res) => {
  try {
    const { id, status } = req.body;

    const updatedLeave = await Leave.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Leave status updated successfully",
      result: updatedLeave,
    });
  } catch (error) {
    console.error("updateLeaveStatus error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
    });
  }
};

exports.DeleteEmployee = async (req, res) => {
  try {
    const { id } = req.body;
    const deletedEmployee = await Employee.findByIdAndDelete(id);
    
    if (!deletedEmployee) {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Employee deleted successfully"
    });
  } catch (error) {
    console.error("DeleteEmployee error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Internal error",
      error: error.message
    });
  }
};
