const express = require("express");
const router = express.Router();

const { verifyToken, requireAdmin } = require("../config/auth");
const UserController = require("../controller/userController");
const taskController = require("../controller/taskController");
const ContactController = require("../controller/contactusController");
const AttendanceController = require("../controller/attendanceController");

//login (public routes)
router.post("/user_login", UserController.userLogin);
router.post("/signup", UserController.Registration);
router.post("/add/contactus", ContactController.ContactUs);

//protected routes (require authentication)
router.post("/getEmployeeFromTechnology", verifyToken, UserController.getEmployeeFromTechnology);
router.post("/detail/Employee", verifyToken, UserController.getEmployee);

//task routes (require authentication)
router.post("/add/task", verifyToken, taskController.AddTask);
router.post("/detail/TaskDetailFromEmployeeId", verifyToken, taskController.TaskDetailFromEmployeeId);
router.post("/update/taskStatus", taskController.updateTaskStatus);

//leave routes (require authentication)
router.post("/add/leave", verifyToken, UserController.AddLeave);
router.post("/detail/leaves", verifyToken, UserController.RecentLeaveList);
router.post("/getCountsById", verifyToken, UserController.LeaveCount);
router.post("/getCountsOfEmployeeAndLeaveById", verifyToken, UserController.getCountsOfEmployeeAndLeaveById);

//admin-only routes
router.post("/update/leaveStatus", verifyToken, requireAdmin, UserController.updateLeaveStatus);
router.post("/delete/employee", verifyToken, requireAdmin, UserController.DeleteEmployee);

//attendance routes (require authentication)
router.post("/add/attendance", verifyToken, AttendanceController.addAttendance);
router.post("/detail/attendanceByDate", verifyToken, AttendanceController.getAttendanceByDate);
router.get("/detail/allAttendance", verifyToken, requireAdmin, AttendanceController.getAllAttendance);
router.post("/detail/userAttendance", verifyToken, AttendanceController.getUserAttendance);


//payroll routes (require authentication)
router.post("/add/payroll", verifyToken, requireAdmin, AttendanceController.addPayroll);
router.post("/detail/payroll", verifyToken, AttendanceController.getPayroll);
router.post("/createRazorpayOrder", verifyToken, requireAdmin, AttendanceController.createRazorpayOrder);
router.post("/verifyPayment", verifyToken, requireAdmin, AttendanceController.verifyPayment);

module.exports = router;
