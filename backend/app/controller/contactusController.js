const Contact = require("../models/Contact");

exports.ContactUs = async (req, res) => {
  try {
    const requestData = req.body;
    const newContact = new Contact(requestData);
    const savedContact = await newContact.save();

    return res.status(200).json({
      success: true,
      status: 200,
      message: "Contact Request sent successfully",
      result: savedContact,
    });
  } catch (error) {
    console.error("ContactUs error:", error);
    return res.status(400).json({
      success: false,
      message: `Server Internal error`,
      error: error.message,
    });
  }
};

// exports.Contact = (req, res) => {
//   // const requestData = req.body;
//   const sql = `SELECT * FROM ${table.contectus}`;
//   con.query(sql, (err, results) => {
//     if (err) {
//       return res.status(400).json({
//         success: false,
//         message: `Server Internal error`,
//         error: err,
//       });
//     }
//     return res.status(200).json({
//       success: true,
//       status: 200,
//       message: "contact detail",
//       result: results,
//     });
//   });
// };
