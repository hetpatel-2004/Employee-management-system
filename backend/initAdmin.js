const mongoose = require("./app/config/database");
const UserController = require("./app/controller/userController");

async function initializeAdmin() {
  try {
    // Wait for the MongoDB connection to be established (config/database connects on require)
    if (mongoose.connection.readyState !== 1) {
      await new Promise((resolve, reject) => {
        mongoose.connection.once("open", resolve);
        mongoose.connection.once("error", reject);
      });
    }
    console.log("✅ Connected to MongoDB");

    // Admin credentials
    const adminEmail = "admin@ems.com";
    const adminPassword = "Admin123456";
    const firstName = "Admin";
    const lastName = "User";

    // Ensure admin doesn't already exist
    const existingAdmin = await mongoose
      .model("Employee")
      .findOne({ Email: adminEmail });

    if (existingAdmin) {
      console.log("\n⚠️  Admin user already exists!");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("EMAIL: " + adminEmail);
      console.log("PASSWORD: " + adminPassword);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
      await mongoose.connection.close();
      return;
    }

    // Use the same registration flow as the API (via controller) so admin is created through /signup logic
    const req = {
      body: {
        FirstName: firstName,
        LastName: lastName,
        Email: adminEmail,
        Password: adminPassword,
        admin: "1",
        role: "admin",
        Position: "Administrator",
        Technology: "System Administration",
        Address: "System Admin",
        Number: "N/A",
        JoiningDate: new Date(),
      },
      files: [],
    };

    const res = {
      status: (code) => ({
        json: (payload) => {
          // Log result and resolve
          console.log(
            "\n✅ Admin user created successfully via register API logic!",
          );
          console.log(payload);
          return { code, payload };
        },
      }),
    };

    await UserController.Registration(req, res);
  } catch (error) {
    console.error("❌ Error initializing admin user:", error.message);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    process.exit(0);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  initializeAdmin();
}

module.exports = initializeAdmin;
