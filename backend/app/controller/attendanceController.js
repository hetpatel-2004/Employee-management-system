const Attendance = require('../models/Attendance');

exports.addAttendance = async (req, res) => {
  try {
    const { attendance } = req.body;
    const promises = attendance.map(att => {
      return Attendance.findOneAndUpdate(
        { employeeId: att.employeeId, date: att.date },
        att,
        { upsert: true, new: true }
      );
    });

    await Promise.all(promises);
    res.json({ success: true, message: "Attendance saved." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.body;
    const result = await Attendance.find({ date: date });
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.getAllAttendance = async (req, res) => {
  try {
    const result = await Attendance.find({});
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).send(err);
  }
};

exports.getUserAttendance = async (req, res) => {
  try {
    const { employeeId, date } = req.body;
    const result = await Attendance.findOne({ employeeId: employeeId, date: date });
    if (result) {
      res.json({ success: true, result });
    } else {
      res.json({ success: true, result: null });
    }
  } catch (err) {
    res.status(500).send(err);
  }
};

// --- PAYROLL & RAZORPAY INTEGRATION ---
const PayrollRecord = require('../models/PayrollRecord');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const RAZORPAY_TEST_KEY = 'rzp_test_WgxamtVupSULV6';
const razorpay = new Razorpay({
  key_id: RAZORPAY_TEST_KEY,
  key_secret: '20zTNY4Mqs2ufj1oLmeL2kQy'
});

exports.addPayroll = async (req, res) => {
  try {
    const { payroll } = req.body;

    // Validate request
    if (!payroll || !Array.isArray(payroll)) {
      return res.status(400).json({ success: false, message: "Invalid payroll data" });
    }

    // Process and upsert payroll records to avoid duplication for same month/year
    const promises = payroll.map(p => {
      // Setup finding constraints
      const query = { employeeId: p.employeeId, month: p.month, year: p.year };

      // Safely isolate update data to prevent _id override errors
      const updateData = { ...p };
      delete updateData._id;

      return PayrollRecord.findOneAndUpdate(
        query,
        { $set: updateData },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    });

    const results = await Promise.all(promises);

    res.json({
      success: true,
      message: "Payroll compiled successfully",
      result: results
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error saving payroll",
      error: err.message
    });
  }
};

exports.getPayroll = async (req, res) => {
  try {
    const { month, year, employeeId } = req.body;
    let query = {};

    if (month && year) {
      query.month = month;
      query.year = year;
    }
    if (employeeId) {
      query.employeeId = employeeId;
    }

    const records = await PayrollRecord.find(query);
    res.json({ success: true, result: records });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createRazorpayOrder = async (req, res) => {
  try {
    const { amount, payrollId } = req.body;

    let validAmount = Math.round((amount || 0) * 100);
    if (validAmount <= 0) validAmount = 100; // Force valid min amount for test safety

    const options = {
      amount: validAmount, // amount in the smallest currency unit (paise)
      currency: "INR",
      receipt: `receipt_${payrollId}`
    };

    const order = await razorpay.orders.create(options);

    if (!order) return res.status(500).send("Some error occured");

    // optionally update the record with the generated order ID
    await PayrollRecord.findByIdAndUpdate(payrollId, { razorpayOrderId: order.id });

    res.json(order);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, payrollId } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET || "20zTNY4Mqs2ufj1oLmeL2kQy") // <-- CHANGED HERE
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment is legit!
      await PayrollRecord.findByIdAndUpdate(payrollId, {
        status: "Paid",
        transactionId: razorpay_payment_id,
        paidAt: new Date()
      });

      return res.status(200).json({ success: true, message: "Payment verified successfully" });
    } else {
      return res.status(400).json({ success: false, message: "Invalid signature sent!" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

