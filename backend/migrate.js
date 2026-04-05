const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs'); 
const mongoose = require('mongoose');
const Employee = require('./app/models/Employee');
const Attendance = require('./app/models/Attendance');
const Leave = require('./app/models/Leave');
const Task = require('./app/models/Task');


// MySQL Connection Config
const mysqlConfig = {
  host: 'localhost',
  user: 'root',
  database: 'employee'
};

// MongoDB Connection String
const mongoUri = 'mongodb://localhost:27017/employee';

async function migrateData() {
  try {
    // Connect to both databases
    const mysqlConnection = await mysql.createConnection(mysqlConfig);
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to both databases');

    // =========================
    // Migrate Employee data
    // =========================
// make sure to install: npm install bcryptjs

// Fetch employees from MySQL
const [employees] = await mysqlConnection.execute('SELECT * FROM employeeregistration');

// Map to MongoDB schema fields
const employeeDocs = await Promise.all(
  employees.map(async row => ({
    mysqlId: row.id,                // keep original MySQL id
    FirstName: row.FirstName || row.firstname || row.name?.split(" ")[0] || "", 
    LastName: row.LastName || row.lastname || row.name?.split(" ")[1] || "",
    Email: row.Email || row.email,
    Password: row.Password 
      ? row.Password 
      : await bcrypt.hash("123456", 10), // if missing, give default hashed password
  }))
);

if (employeeDocs.length > 0) {
  await Employee.insertMany(employeeDocs);
}
console.log(`✅ Migrated ${employees.length} employees`);

    // =========================
    // Migrate Attendance data
    // =========================
    const [attendance] = await mysqlConnection.execute('SELECT * FROM attendance');
    const attendanceDocs = attendance.map(att => ({
      mysqlId: att.id,
      ...att
    }));
    if (attendanceDocs.length > 0) {
      await Attendance.insertMany(attendanceDocs);
    }
    console.log(`✅ Migrated ${attendance.length} attendance records`);

    // =========================
    // Migrate Leave data
    // =========================
    const [leaves] = await mysqlConnection.execute('SELECT * FROM manage_leave');
    const leaveDocs = leaves.map(leave => ({
      mysqlId: leave.id,
      ...leave
    }));
    if (leaveDocs.length > 0) {
      await Leave.insertMany(leaveDocs);
    }
    console.log(`✅ Migrated ${leaves.length} leave records`);

    // =========================
    // Migrate Task data
    // =========================
    const [tasks] = await mysqlConnection.execute('SELECT * FROM task');
    const taskDocs = tasks.map(task => ({
      mysqlId: task.id,
      ...task
    }));
    if (taskDocs.length > 0) {
      await Task.insertMany(taskDocs);
    }
    console.log(`✅ Migrated ${tasks.length} tasks`);

    // =========================
    // Close connections
    // =========================
    await mysqlConnection.end();
    await mongoose.disconnect();
    console.log('🎉 Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrateData();
