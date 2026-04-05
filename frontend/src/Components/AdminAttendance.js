import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx";

const AdminAttendance = () => {
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Fetch employees on mount
  useEffect(() => {
    fetchData(date);
    // eslint-disable-next-line
  }, [date]);

  const fetchData = async (selectedDate) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: token };

      // Fetch all employees
      const empRes = await axios.post("http://localhost:5001/detail/Employee", {}, { headers });
      let empData = empRes.data.result || [];
      const currentUserId = localStorage.getItem("id");
      empData = empData.filter(emp => (emp._id || emp.id) !== currentUserId && emp.admin !== "1");

      // Fetch attendance for the selected date
      const attRes = await axios.post("http://localhost:5001/detail/attendanceByDate", { date: selectedDate }, { headers });
      const attData = attRes.data.result || [];

      setEmployees(empData);
      setAttendanceRecords(attData);
      setCurrentPage(1);
    } catch (err) {
      console.error(err);
      alert("Error fetching data");
    } finally {
      setLoading(false);
    }
  };

  // Combine employees with their attendance status
  const getCombinedData = () => {
    return employees.map((emp) => {
      // Find attendance record for this employee
      const att = attendanceRecords.find(
        (a) => a.employeeId === (emp._id || emp.id)
      );
      return {
        ...emp,
        status: att ? att.status : "Absent", // Automatically absent if no record
      };
    });
  };

  const handleMarkAttendance = async (emp, status) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: token };
      const attData = [
        {
          employeeId: emp._id || emp.id,
          FirstName: emp.FirstName,
          LastName: emp.LastName,
          idNumber: emp.CIFNumber || "",
          date: date,
          status: status,
        },
      ];

      await axios.post(
        "http://localhost:5001/add/attendance",
        { attendance: attData },
        { headers }
      );
      // Refresh data
      fetchData(date);
    } catch (err) {
      console.error(err);
      alert("Error updating attendance");
    }
  };

  const markAllAsPresent = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: token };
      const combined = getCombinedData();
      const unmarked = combined.filter((c) => c.status === "Absent");
      
      if (unmarked.length === 0) {
        return alert("All employees are already marked.");
      }

      const attData = unmarked.map((emp) => ({
        employeeId: emp._id || emp.id,
        FirstName: emp.FirstName,
        LastName: emp.LastName,
        idNumber: emp.CIFNumber || "",
        date: date,
        status: "Present",
      }));

      await axios.post(
        "http://localhost:5001/add/attendance",
        { attendance: attData },
        { headers }
      );
      fetchData(date);
    } catch (err) {
      console.error(err);
      alert("Error marking all as present");
    }
  };

  const exportToExcel = () => {
    const combined = getCombinedData();
    const exportData = combined.map((emp) => ({
      "First Name": emp.FirstName,
      "Last Name": emp.LastName,
      "CIF Number": emp.CIFNumber,
      "Date": date,
      "Status": emp.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");
    XLSX.writeFile(workbook, `Attendance_${date}.xlsx`);
  };

  const combinedData = getCombinedData();
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = combinedData.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(combinedData.length / recordsPerPage);

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div className="container-fluid bg-primary py-5 bg-header" style={{ marginBottom: "50px" }}>
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">Manage Attendance</h1>
              <Link to="/" className="h5 text-white">Home</Link>
              <i className="far fa-circle text-white px-2"></i>
              <span className="h5 text-white">Attendance</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mb-5">
        <div className="row mb-4 align-items-center">
          <div className="col-md-4">
            <label className="fw-bold mb-2">Select Date:</label>
            <input
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div className="col-md-8 text-md-end mt-4 mt-md-0">
            <button className="btn btn-success me-2 shadow-sm" onClick={markAllAsPresent} disabled={loading}>
              <i className="fa fa-check-double me-2"></i> Mark All Present
            </button>
            <button className="btn btn-dark shadow-sm" onClick={exportToExcel} disabled={loading}>
              <i className="fa fa-file-excel me-2"></i> Export to Excel
            </button>
          </div>
        </div>

        <div className="card shadow-lg border-0 rounded-3">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0 text-primary">
              <i className="fa fa-users me-2"></i> Attendance Record for {date}
            </h5>
          </div>
          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2 text-muted">Loading attendance data...</p>
              </div>
            ) : combinedData.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted">No employees found.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover table-striped mb-0 align-middle">
                  <thead className="bg-light">
                    <tr>
                      <th className="ps-4">Employee</th>
                      <th>CIF Number</th>
                      <th>Status</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRecords.map((emp, idx) => (
                      <tr key={idx}>
                        <td className="ps-4">
                          <div className="fw-bold">{emp.FirstName} {emp.LastName}</div>
                          <small className="text-muted">{emp.Email}</small>
                        </td>
                        <td>{emp.CIFNumber || "N/A"}</td>
                        <td>
                          <span
                            className={`badge px-3 py-2 ${
                              emp.status === "Present"
                                ? "bg-success"
                                : emp.status === "Leave"
                                ? "bg-warning text-dark"
                                : "bg-danger"
                            }`}
                          >
                            {emp.status}
                          </span>
                        </td>
                        <td className="text-center">
                          {emp.status !== "Present" && (
                            <button
                              className="btn btn-sm btn-outline-success me-2"
                              onClick={() => handleMarkAttendance(emp, "Present")}
                              title="Mark Present"
                            >
                              <i className="fa fa-check"></i> Present
                            </button>
                          )}
                          {emp.status !== "Leave" && (
                            <button
                              className="btn btn-sm btn-outline-warning me-2"
                              onClick={() => handleMarkAttendance(emp, "Leave")}
                              title="Mark Leave"
                            >
                              <i className="fa fa-plane"></i> Leave
                            </button>
                          )}
                          {emp.status !== "Absent" && (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleMarkAttendance(emp, "Absent")}
                              title="Mark Absent"
                            >
                              <i className="fa fa-times"></i> Absent
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!loading && totalPages > 1 && (
               <div className="d-flex justify-content-center mt-4 mb-3">
                 <nav>
                   <ul className="pagination">
                     <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                       <button className="page-link" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}>Previous</button>
                     </li>
                     {[...Array(totalPages)].map((_, i) => (
                       <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                         <button className="page-link" onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
                       </li>
                     ))}
                     <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                       <button className="page-link" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}>Next</button>
                     </li>
                   </ul>
                 </nav>
               </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminAttendance;
