import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const MySalary = () => {
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const id = localStorage.getItem("id");
    const token = localStorage.getItem("token");

    if (!id || !token) {
      navigate("/login");
      return;
    }

    const fetchMySalary = async () => {
      try {
        const res = await axios.post(
          "http://localhost:5001/detail/payroll",
          { employeeId: id },
          { headers: { Authorization: token } }
        );
        // Display only Paid or Pending? Show all but differentiate.
        setPayrolls(res.data.result || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMySalary();
  }, [navigate]);

  const downloadPayslip = (record) => {
    const doc = new jsPDF();

    // Company Header
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("EMS Corporate", 105, 20, { align: "center" });
    
    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.text("Salary Payslip", 105, 30, { align: "center" });

    // Details Grid
    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    
    // Left side
    doc.text(`Employee Name: ${record.FirstName} ${record.LastName}`, 20, 50);
    doc.text(`CIF Number: ${record.CIFNumber || "N/A"}`, 20, 58);
    // Right side
    doc.text(`Month & Year: ${record.month}/${record.year}`, 130, 50);
    doc.text(`Payment Status: ${record.status}`, 130, 58);
    if (record.transactionId) {
      doc.text(`Transaction ID: ${record.transactionId}`, 130, 66);
    }
    
    // Table Setup
    autoTable(doc, {
      startY: 75,
      head: [["Description", "Amount (INR)"]],
      body: [
        [{ content: "Earnings", styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }, ""],
        ["Basic Salary", `₹ ${Math.round(record.basic || 0).toLocaleString()}`],
        ["House Rent Allowance (HRA)", `₹ ${Math.round(record.hra || 0).toLocaleString()}`],
        ["Bonus / Other Allowances", `₹ ${Math.round(record.bonus || 0).toLocaleString()}`],
        [{ content: "Total Gross Salary", styles: { fontStyle: 'bold' } }, `₹ ${Math.round(record.grossSalary || 0).toLocaleString()}`],
        
        [{ content: "Deductions", styles: { fontStyle: 'bold', fillColor: [240, 240, 240] } }, ""],
        ["Provident Fund (PF)", `₹ ${Math.round(record.pf || 0).toLocaleString()}`],
        ["Professional Tax", `₹ ${Math.round(record.tax || 0).toLocaleString()}`],
        ["Leaves / LOP Deduction", `₹ ${Math.round(record.leavesDeduction || 0).toLocaleString()}`],
        [{ content: "Total Deductions", styles: { fontStyle: 'bold' } }, `₹ ${Math.round((record.pf||0) + (record.tax||0) + (record.leavesDeduction||0)).toLocaleString()}`],
        
        [{ content: "NET PAYABLE SALARY", styles: { fontStyle: 'bold', fontSize: 13, fillColor: [220, 235, 255] } }, 
         { content: `₹ ${Math.round(record.netSalary || 0).toLocaleString()}`, styles: { fontStyle: 'bold', fontSize: 13, fillColor: [220, 235, 255] } }]
      ],
      theme: 'grid',
      headStyles: { fillColor: [13, 110, 253] },
      styles: { fontSize: 11, cellPadding: 5 }
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY || 150;
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text("This is an electronically generated payslip and requires no physical signature.", 105, finalY + 20, { align: "center" });

    doc.save(`Payslip_${record.FirstName}_${record.month}_${record.year}.pdf`);
  };

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div className="container-fluid bg-primary py-5 bg-header" style={{ marginBottom: "50px" }}>
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">My Salary & Payslips</h1>
              <Link to="/" className="h5 text-white">Home</Link>
              <i className="far fa-circle text-white px-2"></i>
              <span className="h5 text-white">Salary</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mb-5">
        <div className="card shadow-lg border-0 rounded-4">
          <div className="card-header bg-white py-4 text-center">
            <h4 className="mb-0 text-primary fw-bold">
              <i className="fa fa-wallet me-2"></i> Payroll History
            </h4>
          </div>
          <div className="card-body p-4 p-md-5">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2 text-muted">Loading records...</p>
              </div>
            ) : payrolls.length === 0 ? (
              <div className="text-center py-5">
                <i className="fa fa-folder-open fa-3x text-muted mb-3"></i>
                <p className="text-muted">No salary records found for your account.</p>
              </div>
            ) : (
              <div className="row g-4">
                {payrolls.reverse().map((record, index) => (
                  <div key={index} className="col-md-6 col-lg-4">
                    <div className="card h-100 border rounded-3 position-relative hover-shadow transition">
                      {record.status === "Paid" ? (
                        <div className="position-absolute top-0 end-0 mt-3 me-3 badge bg-success fs-6">
                            Paid
                        </div>
                      ) : (
                        <div className="position-absolute top-0 end-0 mt-3 me-3 badge bg-warning text-dark fs-6">
                            Pending
                        </div>
                      )}
                      
                      <div className="card-body text-center mt-4">
                        <h5 className="mb-1 text-dark fw-bold">{record.month} / {record.year}</h5>
                        <p className="text-muted small mb-4">Salary Month</p>
                        
                        <h3 className="text-primary fw-bold mb-4">
                          ₹{Math.round(record.netSalary || 0).toLocaleString()}
                        </h3>
                        
                        <ul className="list-unstyled text-start text-muted mb-4 px-3" style={{fontSize: "0.95rem"}}>
                          <li className="d-flex justify-content-between mb-2">
                            <span>Gross Salary:</span> 
                            <span>₹{Math.round(record.grossSalary || 0).toLocaleString()}</span>
                          </li>
                          <li className="d-flex justify-content-between mb-2">
                            <span>Deductions:</span> 
                            <span className="text-danger">-₹{Math.round((record.pf || 0) + (record.tax || 0) + (record.leavesDeduction || 0)).toLocaleString()}</span>
                          </li>
                        </ul>
                        
                        <button
                          className="btn btn-primary w-100 rounded-pill shadow-sm"
                          onClick={() => downloadPayslip(record)}
                          disabled={record.status !== "Paid"}
                        >
                          <i className="fa fa-download me-2"></i>
                          {record.status === "Paid" ? "Download Payslip" : "Awaiting Payment"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .hover-shadow:hover {
          box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important;
          transform: translateY(-2px);
        }
        .transition {
          transition: all 0.3s ease;
        }
      `}</style>
    </>
  );
};

export default MySalary;
