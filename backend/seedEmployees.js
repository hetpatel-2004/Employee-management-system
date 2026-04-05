const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ================== CONNECT DATABASE ==================
mongoose.connect('mongodb://localhost:27017/employee')
    .then(() => console.log("✅ DB Connected"))
    .catch(err => console.log("❌ DB Error:", err));

// ================== SCHEMA ==================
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
    admin: { type: String, default: "0" },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
        get: function () {
            return this.admin === "1" ? "admin" : "user";
        }
    }
}, {
    toJSON: { getters: true },
    toObject: { getters: true }
});

// ================== PASSWORD HASH ==================
employeeSchema.pre("save", async function (next) {
    if (!this.isModified("Password")) return next();
    this.Password = await bcrypt.hash(this.Password, 10);
    next();
});

// ================== MODEL ==================
const Employee = mongoose.model("Employee", employeeSchema);

// ================== DATA ==================
const employees = [
    {
        mysqlId: 1,
        FirstName: "Vishal",
        LastName: "Suthar",
        Email: "user1@gmail.com",
        Password: "123456",
        Address: "Ahmedabad",
        Number: "9876543210",
        idNumber: "ID001",
        Technology: "React",
        JoiningDate: new Date(),
        BankAccountNumber: "1111111111",
        PFNumber: "PF001",
        CIFNumber: "CIF001",
        Salary: 30000,
        Photo: "",
        Position: "Frontend Dev",
        admin: "1"
    },
    {
        mysqlId: 2,
        FirstName: "Rahul",
        LastName: "Patel",
        Email: "user2@gmail.com",
        Password: "123456",
        Address: "Surat",
        Number: "9876543211",
        idNumber: "ID002",
        Technology: "Node",
        JoiningDate: new Date(),
        BankAccountNumber: "2222222222",
        PFNumber: "PF002",
        CIFNumber: "CIF002",
        Salary: 35000,
        Photo: "",
        Position: "Backend Dev",
        admin: "0"
    },
    {
        mysqlId: 3,
        FirstName: "Amit",
        LastName: "Shah",
        Email: "user3@gmail.com",
        Password: "123456",
        Address: "Vadodara",
        Number: "9876543212",
        idNumber: "ID003",
        Technology: "MERN",
        JoiningDate: new Date(),
        BankAccountNumber: "3333333333",
        PFNumber: "PF003",
        CIFNumber: "CIF003",
        Salary: 40000,
        Photo: "",
        Position: "Full Stack Dev",
        admin: "0"
    },
    {
        mysqlId: 4,
        FirstName: "Neha",
        LastName: "Joshi",
        Email: "user4@gmail.com",
        Password: "123456",
        Address: "Rajkot",
        Number: "9876543213",
        idNumber: "ID004",
        Technology: "Angular",
        JoiningDate: new Date(),
        BankAccountNumber: "4444444444",
        PFNumber: "PF004",
        CIFNumber: "CIF004",
        Salary: 32000,
        Photo: "",
        Position: "Frontend Dev",
        admin: "0"
    },
    {
        mysqlId: 5,
        FirstName: "Priya",
        LastName: "Mehta",
        Email: "user5@gmail.com",
        Password: "123456",
        Address: "Ahmedabad",
        Number: "9876543214",
        idNumber: "ID005",
        Technology: "Flutter",
        JoiningDate: new Date(),
        BankAccountNumber: "5555555555",
        PFNumber: "PF005",
        CIFNumber: "CIF005",
        Salary: 38000,
        Photo: "",
        Position: "Mobile Dev",
        admin: "0"
    },
    {
        mysqlId: 6,
        FirstName: "Karan",
        LastName: "Verma",
        Email: "user6@gmail.com",
        Password: "123456",
        Address: "Delhi",
        Number: "9876543215",
        idNumber: "ID006",
        Technology: "Java",
        JoiningDate: new Date(),
        BankAccountNumber: "6666666666",
        PFNumber: "PF006",
        CIFNumber: "CIF006",
        Salary: 36000,
        Photo: "",
        Position: "Backend Dev",
        admin: "0"
    },
    {
        mysqlId: 7,
        FirstName: "Sneha",
        LastName: "Rao",
        Email: "user7@gmail.com",
        Password: "123456",
        Address: "Bangalore",
        Number: "9876543216",
        idNumber: "ID007",
        Technology: "React",
        JoiningDate: new Date(),
        BankAccountNumber: "7777777777",
        PFNumber: "PF007",
        CIFNumber: "CIF007",
        Salary: 37000,
        Photo: "",
        Position: "UI Dev",
        admin: "0"
    },
    {
        mysqlId: 8,
        FirstName: "Arjun",
        LastName: "Kapoor",
        Email: "user8@gmail.com",
        Password: "123456",
        Address: "Mumbai",
        Number: "9876543217",
        idNumber: "ID008",
        Technology: "Next.js",
        JoiningDate: new Date(),
        BankAccountNumber: "8888888888",
        PFNumber: "PF008",
        CIFNumber: "CIF008",
        Salary: 42000,
        Photo: "",
        Position: "Full Stack Dev",
        admin: "0"
    },
    {
        mysqlId: 9,
        FirstName: "Pooja",
        LastName: "Singh",
        Email: "user9@gmail.com",
        Password: "123456",
        Address: "Pune",
        Number: "9876543218",
        idNumber: "ID009",
        Technology: "Python",
        JoiningDate: new Date(),
        BankAccountNumber: "9999999999",
        PFNumber: "PF009",
        CIFNumber: "CIF009",
        Salary: 39000,
        Photo: "",
        Position: "Backend Dev",
        admin: "0"
    },
    {
        mysqlId: 10,
        FirstName: "Rohit",
        LastName: "Sharma",
        Email: "user10@gmail.com",
        Password: "123456",
        Address: "Chennai",
        Number: "9876543219",
        idNumber: "ID010",
        Technology: "DevOps",
        JoiningDate: new Date(),
        BankAccountNumber: "1010101010",
        PFNumber: "PF010",
        CIFNumber: "CIF010",
        Salary: 45000,
        Photo: "",
        Position: "DevOps Engineer",
        admin: "0"
    },
    {
        mysqlId: 11,
        FirstName: "Anjali",
        LastName: "Gupta",
        Email: "user11@gmail.com",
        Password: "123456",
        Address: "Jaipur",
        Number: "9876543220",
        idNumber: "ID011",
        Technology: "UI/UX",
        JoiningDate: new Date(),
        BankAccountNumber: "1111222233",
        PFNumber: "PF011",
        CIFNumber: "CIF011",
        Salary: 34000,
        Photo: "",
        Position: "Designer",
        admin: "0"
    }
];

// ================== SEED FUNCTION ==================
const seedEmployees = async () => {
    try {
        await Employee.deleteMany();

        for (let emp of employees) {
            const newEmp = new Employee(emp);
            await newEmp.save();
        }

        console.log("🚀 11 Employees Inserted Successfully");
        process.exit();
    } catch (error) {
        console.log("❌ Error:", error);
        process.exit(1);
    }
};

seedEmployees();