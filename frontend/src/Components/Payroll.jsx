import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

// Helper hook to load external script safely
const useRazorpay = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (document.getElementById("razorpay-js")) {
      setIsLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-js";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => setIsLoaded(true);
    document.body.appendChild(script);
  }, []);

  return isLoaded;
};

const Payroll = () => {
  const isRazorpayLoaded = useRazorpay();
  const [employees, setEmployees] = useState([]);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [dbPayrolls, setDbPayrolls] = useState([]);
  const [payrollDrafts, setPayrollDrafts] = useState({});
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: token };

      // Fetch employees
      const empRes = await axios.post("http://localhost:5001/detail/Employee", {}, { headers });
      setEmployees(empRes.data.result || []);

      // Fetch leaves
      const leaveRes = await axios.post("http://localhost:5001/detail/leaves", { admin: "1" }, { headers });
      setLeaves(leaveRes.data.result || []);
    } catch (err) {
      console.error(err);
      alert("Error fetching initial data.");
    }
  };

  const loadPayrollFromDB = async () => {
    if (!month || !year || employees.length === 0) return;
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5001/detail/payroll", { month, year }, { headers: { Authorization: token } });
      const records = res.data.result || [];
      setDbPayrolls(records);

      setPayrollDrafts(prev => {
        const updated = { ...prev };
        records.forEach(r => {
          const emp = employees.find(e => (e._id || e.id) === r.employeeId);
          if (emp) {
            updated[r.employeeId] = {
              ...(updated[r.employeeId] || {}),
              ...r,
              FirstName: emp.FirstName,
              LastName: emp.LastName,
              CIFNumber: emp.CIFNumber
            };
          }
        });
        return updated;
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Called when changing month/year input to reload
  useEffect(() => {
    if (month && year) {
      loadPayrollFromDB();
      setCurrentPage(1);
    }
    // eslint-disable-next-line
  }, [month, year]);

  const handleCalculate = () => {
    if (!month || !year) return alert("Select month and year");

    const drafts = {};

    employees.forEach((emp) => {
      // Find leaves in that month
      const empLeaves = leaves.filter((leave) => {
        const d = new Date(leave.from_date);
        return (d.getMonth() + 1 === parseInt(month) && d.getFullYear() === parseInt(year)) &&
          (leave.employeeId === (emp._id || emp.id) || leave.idNumber === emp.idNumber);
      });

      let totalLeaveDays = 0;
      empLeaves.forEach((leave) => {
        if (leave.status === "Approved") {
          const from = new Date(leave.from_date);
          const to = new Date(leave.to_date);
          if (!isNaN(from) && !isNaN(to)) {
            totalLeaveDays += Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1;
          }
        }
      });

      const salaryCTC = typeof emp.Salary === 'number' ? emp.Salary : (parseInt(emp.Salary) || 30000);

      // Salary Breakdown Logic safely mapped protecting against NaN
      const basic = (salaryCTC * 0.50) || 0;
      const hra = (salaryCTC * 0.30) || 0;
      const bonus = (salaryCTC * 0.20) || 0;
      const grossSalary = salaryCTC || 0;

      // Deductions
      const pf = (basic * 0.12) || 0;
      const tax = (grossSalary * 0.05) || 0;

      const daysInMonth = new Date(year, month, 0).getDate() || 30; // fallback to 30
      const perDaySalary = (grossSalary / daysInMonth) || 0;
      const leavesDeduction = (totalLeaveDays * perDaySalary) || 0;

      const totalDeductions = pf + tax + leavesDeduction;
      const netSalary = Math.round(grossSalary - totalDeductions) || 0;

      // Check if already paid in DB
      const existingRecord = dbPayrolls.find(r => r.employeeId === (emp._id || emp.id));
      if (existingRecord && existingRecord.status === "Paid") {
        drafts[emp._id || emp.id] = existingRecord; // Keep paid record untouched
      } else {
        drafts[emp._id || emp.id] = {
          ...(existingRecord ? { _id: existingRecord._id } : {}),
          employeeId: emp._id || emp.id,
          FirstName: emp.FirstName,
          LastName: emp.LastName,
          CIFNumber: emp.CIFNumber,
          month,
          year,
          basic, hra, bonus, pf, tax, leavesDeduction, grossSalary, netSalary,
          status: "Pending" // Unsaved or Pending
        };
      }
    });

    setPayrollDrafts(drafts);
  };

  const handleSaveToDB = async () => {
    if (!month || !year) return alert("Select month & year first");

    // Only save Unpaid/Pending records
    const recordsToSave = Object.values(payrollDrafts).filter(d => d.status !== "Paid");
    if (recordsToSave.length === 0) return alert("Nothing new to save.");

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5001/add/payroll",
        { payroll: recordsToSave },
        { headers: { Authorization: token } }
      );
      alert("Payroll data saved successfully! Now they are ready for Payment.");
      loadPayrollFromDB(); // reload db status
    } catch (err) {
      console.error(err);
      alert("Error saving payroll.");
    }
  };

  const handlePay = async (payrollDraft) => {
    let currentRecord = payrollDraft;

    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: token };

      // Make sure we have a saved DB record to process payment
      if (!currentRecord._id) {
        const autoSaveRes = await axios.post(
          "http://localhost:5001/add/payroll",
          { payroll: [currentRecord] },
          { headers }
        );
        if (autoSaveRes.data.result && autoSaveRes.data.result[0]) {
          currentRecord = autoSaveRes.data.result[0];
        } else {
          // Fallback to fetch explicitly if upsert result is mysteriously missing in response
          const fallBackFetch = await axios.post("http://localhost:5001/detail/payroll", { month, year, employeeId: currentRecord.employeeId }, { headers });
          if (fallBackFetch.data.result && fallBackFetch.data.result.length > 0) {
            currentRecord = fallBackFetch.data.result[0];
          } else {
            return alert("Failed to save payroll record properly. Please click 'Save Payroll' manually to fix this.");
          }
        }
      }

      // 1. Create order
      const orderRes = await axios.post("http://localhost:5001/createRazorpayOrder", {
        amount: currentRecord.netSalary,
        payrollId: currentRecord._id
      }, { headers });

      const orderData = orderRes.data;

      // Setup Razorpay options (For Real Keys)
      if (!isRazorpayLoaded) return alert("Razorpay SDK not loaded yet.");

      const options = {
        key: "rzp_test_WgxamtVupSULV6", // Update with Real Key
        amount: orderData.amount,
        currency: orderData.currency,
        name: "EMS Corporate",
        description: `Salary Payout For ${currentRecord.FirstName} - ${month}/${year}`,
        order_id: orderData.id,
        handler: async function (response) {
          try {
            await axios.post("http://localhost:5001/verifyPayment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              payrollId: currentRecord._id
            }, { headers });

            alert("Salary Paid Successfully!");
            loadPayrollFromDB(); // refresh state
          } catch (err) {
            alert("Payment verification failed");
          }
        },
        prefill: { name: "Admin User", email: "admin@ems.com" },
        theme: { color: "#0d6efd" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error(err);
      alert("Payment initialization failed");
    }
  };

  const checkIsPayable = () => {
    // Allow paying salaries at any time
    if (!month || !year) return false;
    return true;
  };

  const isPayable = checkIsPayable();

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div className="container-fluid bg-primary py-5 bg-header" style={{ marginBottom: "50px" }}>
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">Payroll Management</h1>
              <Link to="/" className="h5 text-white">Home</Link>
              <i className="far fa-circle text-white px-2"></i>
              <span className="h5 text-white">PayRoll Admin</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mb-5">
        <div className="card shadow border-0 rounded-4">
          <div className="card-body p-4 p-md-5">
            <div className="row align-items-end mb-4">
              <div className="col-md-4">
                <label className="fw-bold mb-2">Target Month & Year:</label>
                <input
                  type="month"
                  className="form-control form-control-lg bg-light"
                  value={`${year}-${month.padStart(2, '0')}`}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    const [yr, mo] = e.target.value.split("-");
                    if (yr && mo) {
                      setMonth(parseInt(mo).toString());
                      setYear(yr);
                    }
                  }}
                />
              </div>
              <div className="col-md-8 mt-4 mt-md-0 text-md-end">
                <button className="btn btn-outline-primary btn-lg custom-btn me-2" onClick={handleCalculate} disabled={loading}>
                  <i className="fa fa-calculator me-2"></i> Calculate Details
                </button>
                <button className="btn btn-primary btn-lg custom-btn" onClick={handleSaveToDB} disabled={loading || Object.keys(payrollDrafts).length === 0}>
                  <i className="fa fa-save me-2"></i> Save Payroll
                </button>
              </div>
            </div>

            <div className="card shadow-lg border-0 rounded-3 mb-5">
              <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                <h5 className="mb-0 text-primary">
                  <i className="fa fa-calculator me-2"></i> Payroll Roster ({month}/{year})
                </h5>
              </div>

              <div className="card-body p-0 table-responsive">
                <table className="table table-hover table-striped align-middle mb-0 text-center">
                  <thead className="bg-light">
                    <tr>
                      <th className="text-start ps-4">Employee</th>
                      <th>CIF Number</th>
                      <th>Gross Salary</th>
                      <th>Deductions</th>
                      <th>Net Salary</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.values(payrollDrafts)
                      .slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage)
                      .map((draft, idx) => {
                      const isPayableRecord = draft.status !== "Paid"; // Renamed to avoid conflict with outer isPayable
                      return (
                        <tr key={idx}>
                          <td className="text-start ps-4 fw-bold">{draft.FirstName} {draft.LastName}</td>
                          <td>{draft.CIFNumber || 'N/A'}</td>
                          <td>{Math.round(draft.grossSalary).toLocaleString()}</td>
                          <td className="text-danger">-{Math.round((draft.leavesDeduction || 0) + (draft.pf || 0) + (draft.tax || 0)).toLocaleString()}</td>
                          <td className="fw-bold text-success fs-5">₹{Math.round(draft.netSalary).toLocaleString()}</td>
                          <td>
                            <span className={`badge px-3 py-2 ${draft.status === 'Paid' ? 'bg-success' : 'bg-warning text-dark'}`}>
                              {draft.status}
                            </span>
                          </td>
                          <td>
                            {draft.status === 'Paid' ? (
                              <button className="btn btn-sm btn-outline-secondary" disabled>
                                <i className="fa fa-check"></i> Paid
                              </button>
                            ) : (
                              <button
                                className="btn btn-sm btn-success shadow-sm"
                                onClick={() => handlePay(draft)}
                                disabled={!isPayable || !isPayableRecord}
                              >
                                <i className="fa fa-credit-card me-1"></i> Pay
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {Object.keys(payrollDrafts).length === 0 && (
                      <tr>
                        <td colSpan="7" className="text-center py-5 text-muted">
                           Select a month and click "Calculate Details" to view payroll.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {Math.ceil(Object.values(payrollDrafts).length / recordsPerPage) > 1 && (
                 <div className="d-flex justify-content-center mt-3 mb-3">
                   <nav>
                     <ul className="pagination">
                       <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                         <button className="page-link" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}>Previous</button>
                       </li>
                       {[...Array(Math.ceil(Object.values(payrollDrafts).length / recordsPerPage))].map((_, i) => (
                         <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                           <button className="page-link" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                         </li>
                       ))}
                       <li className={`page-item ${currentPage === Math.ceil(Object.values(payrollDrafts).length / recordsPerPage) ? 'disabled' : ''}`}>
                         <button className="page-link" onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(Object.values(payrollDrafts).length / recordsPerPage)))}>Next</button>
                       </li>
                     </ul>
                   </nav>
                 </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Payroll;
