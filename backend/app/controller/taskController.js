const Task = require("../models/Task");

exports.AddTask = async (req, res) => {
  try {
    const requestData = req.body;
    const newTask = new Task(requestData);
    const savedTask = await newTask.save();

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Task created successfully",
      result: savedTask,
    });
  } catch (error) {
    console.error("AddTask error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.TaskDetail = async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Task detail",
      result: tasks,
    });
  } catch (error) {
    console.error("TaskDetail error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.TaskDetailFromEmployeeId = async (req, res) => {
  try {
    let tasks;
    
    if (req.body.FromEmployeeId) {
      // Get tasks assigned by a specific employee
      tasks = await Task.find({ FromEmployee: req.body.FromEmployeeId }).sort({
        createdAt: -1,
      });
    } else if (req.body.admin === "1") {
      // Admin sees all tasks
      tasks = await Task.find().sort({ createdAt: -1 });
    } else {
      // Regular employee sees tasks assigned to them
      tasks = await Task.find({ ToEmployee: req.body.id }).sort({
        createdAt: -1,
      });
    }

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Task detail",
      result: tasks,
    });
  } catch (error) {
    console.error("TaskDetailFromEmployeeId error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(
      req.body.id,
      { status: req.body.status, updatedAt: Date.now() },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Task status updated successfully",
      result: updatedTask,
    });
  } catch (error) {
    console.error("updateTaskStatus error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};
