import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminLeaveManagement from "./AdminLeaveManagement";
import { leaveAPI, employeeAPI } from "../config/api";
const Swal = require("sweetalert2");

const LeaveManagement = () => {
  const navigate = useNavigate();

  // Form states
  const [Name, setName] = useState("");
  const [reason, setreason] = useState("");
  const [from_date, setfrom_date] = useState("");
  const [to_date, setto_date] = useState("");
  const [idNumber, setidNumber] = useState("");
  const [type, settype] = useState("");

  // Leave Management states
  const [LeaveList, setLeaveList] = useState([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Auto-populate employee details on component mount
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    console.log("User data from localStorage:", user); // Debug log

    if (user.FirstName && user.LastName) {
      setName(`${user.FirstName} ${user.LastName}`);
      // Try multiple possible field names for idNumber
      const employeeIdNumber =
        user.idNumber ||
        user.idNumber ||
        user.EmployeeId ||
        user.employeeId ||
        "";
      setidNumber(employeeIdNumber);
      console.log("Setting idNumber to:", employeeIdNumber); // Debug log

      // If idNumber is still empty, try to fetch it from the database
      if (!employeeIdNumber && user._id) {
        fetchUserDetails(user._id);
      }
    }

    // Also try to get idNumber from other localStorage items
    if (!user.idNumber) {
      const storedIdNumber = localStorage.getItem("idNumber");
      if (storedIdNumber) {
        setidNumber(storedIdNumber);
        console.log(
          "Setting idNumber from localStorage.idNumber:",
          storedIdNumber
        );
      }
    }

    fetchLeaves();
  }, []);

  // Function to fetch user details from database if idNumber is missing
  const fetchUserDetails = async (userId) => {
    try {
      const response = await employeeAPI.getAll();

      if (response.data.success && response.data.result) {
        const userDataArray = response.data.result;
        const userData = userDataArray.find((emp) => emp._id === userId);

        if (userData && userData.idNumber) {
          setidNumber(userData.idNumber);
          console.log("Fetched idNumber from database:", userData.idNumber);

          // Update localStorage with the complete user data
          const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
          const updatedUser = { ...currentUser, idNumber: userData.idNumber };
          localStorage.setItem("user", JSON.stringify(updatedUser));
        }
      }
    } catch (error) {
      console.error("Error fetching user details:", error);
    }
  };

  const handleSubmitClick = async (e) => {
    e.preventDefault();

    // Form validation
    if (!Name || !reason || !from_date || !to_date || !idNumber || !type) {
      Swal.fire({
        icon: "warning",
        title: "Please fill all required fields",
        text: "All fields are mandatory",
        showConfirmButton: true,
      });
      return;
    }

    // Date validation
    const fromDate = new Date(from_date);
    const toDate = new Date(to_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (fromDate < today) {
      Swal.fire({
        icon: "warning",
        title: "Invalid From Date",
        text: "From date cannot be in the past",
        showConfirmButton: true,
      });
      return;
    }

    if (toDate < fromDate) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Date Range",
        text: "To date cannot be before from date",
        showConfirmButton: true,
      });
      return;
    }

    try {
      const userData = {
        Name,
        reason,
        from_date,
        to_date,
        idNumber,
        type,
        employeeId: localStorage.getItem("id"),
        status: "Pending", // Add default status
      };

      console.log("Submitting leave application:", userData);

      const response = await leaveAPI.add(userData);

      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text:
            response.data.message || "Leave application submitted successfully",
          showConfirmButton: true,
        });

        // Reset form
        setreason("");
        setfrom_date("");
        setto_date("");
        settype("");
        // Don't reset Name and idNumber as they're auto-populated

        // Refresh leave list
        fetchLeaves();
      }
    } catch (error) {
      console.error("Leave application error:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text:
          error.response?.data?.message || "Failed to submit leave application",
        showConfirmButton: true,
      });
    }
  };

  const fetchLeaves = () => {
    const obj = {
      admin: localStorage.getItem("admin"),
      id: localStorage.getItem("id"),
    };

    leaveAPI
      .getAll(obj)
      .then((response) => {
        setLeaveList(response.data.result);
      })
      .catch((error) => {
        console.error("Error fetching leaves:", error);
        if (error.response?.status === 401) {
          // Token expired, redirect to login
          navigate("/login");
        }
      });
  };

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = LeaveList.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(LeaveList.length / recordsPerPage);

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div
          className="container-fluid bg-primary py-5 bg-header"
          style={{ marginBottom: "90px" }}
        >
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">
                Leave Management
              </h1>
              <Link to="/" className="h5 text-white">
                Home
              </Link>
              <i className="far fa-circle text-white px-2"></i>
              <Link to="/leavemanagement" className="h5 text-white">
                Leave Management
              </Link>
            </div>
          </div>
        </div>
      </div>
      {localStorage.getItem("admin") === "1" ? (
        <AdminLeaveManagement />
      ) : (
        <div className="main-content container-fluid">
          {/* Breadcrumb Section */}
          <div className="page-title">
            <div className="row">
              <div className="col-12 col-md-6 order-md-1 order-last">
                <h3>Apply for Leave</h3>
              </div>
              <div className="col-12 col-md-6 order-md-2 order-first">
                {/* <button
                  className="btn btn-info btn-sm"
                  onClick={() => {
                    const user = JSON.parse(
                      localStorage.getItem("user") || "{}"
                    );
                    console.log("Current localStorage data:", {
                      user: user,
                      id: localStorage.getItem("id"),
                      admin: localStorage.getItem("admin"),
                      idNumber: localStorage.getItem("idNumber"),
                    });
                    alert(
                      `User: ${JSON.stringify(user, null, 2)}\n\nidNumber: ${
                        user.idNumber || "NOT SET"
                      }`
                    );
                  }}
                >
                  Debug: Show User Data
                </button> */}
              </div>
            </div>
          </div>

          {/* Leave Application Form */}
          <section id="multiple-column-form">
            <div className="row match-height">
              <div className="col-12">
                <div className="card">
                  <div className="card-content">
                    <div className="card-body">
                      <form className="form" onSubmit={handleSubmitClick}>
                        <div className="row">
                          <div className="col-md-4 col-12">
                            <div className="form-group has-icon-left">
                              <label>Name</label>
                              <div className="position-relative">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="Name"
                                  value={Name}
                                  onChange={(e) => setName(e.target.value)}
                                  readOnly
                                  style={{ backgroundColor: "#f8f9fa" }}
                                />
                                <div className="form-control-icon">
                                  <i className="fa fa-user"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-4 col-12">
                            <div className="form-group has-icon-left">
                              <label>Reference Number</label>
                              <div className="position-relative">
                                <input
                                  type="text"
                                  className="form-control"
                                  placeholder="ID Number"
                                  value={idNumber}
                                  onChange={(e) => setidNumber(e.target.value)}
                                  style={{
                                    backgroundColor: idNumber
                                      ? "#f8f9fa"
                                      : "#fff",
                                  }}
                                />
                                <div className="form-control-icon">
                                  <i className="fa fa-hashtag"></i>
                                </div>
                              </div>
                              {!idNumber && (
                                <div className="mt-2">
                                  <small className="text-warning d-block mb-2">
                                    Please enter your employee ID number (e.g.,
                                    EMP001, EMP002, etc.)
                                  </small>
                                  <select
                                    className="form-select form-select-sm"
                                    onChange={(e) =>
                                      setidNumber(e.target.value)
                                    }
                                    value=""
                                  >
                                    <option value="">
                                      Select your Employee ID
                                    </option>
                                    <option value="EMP001">
                                      EMP001 - Admin Admin
                                    </option>
                                    <option value="EMP002">
                                      EMP002 - Subhash Dantani
                                    </option>
                                    <option value="EMP003">
                                      EMP003 - Ravi Mehta
                                    </option>
                                    <option value="EMP004">
                                      EMP004 - Radha Jain
                                    </option>
                                    <option value="EMP005">
                                      EMP005 - Jay Rathod
                                    </option>
                                    <option value="EMP006">
                                      EMP006 - Vijay Jani
                                    </option>
                                    <option value="EMP007">
                                      EMP007 - Arshad Miyawala
                                    </option>
                                    <option value="EMP008">
                                      EMP008 - Arsh chhipa
                                    </option>
                                    <option value="EMP009">
                                      EMP009 - Parv Somani
                                    </option>
                                    <option value="EMP010">
                                      EMP010 - Dhruvan Patel
                                    </option>
                                  </select>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="col-md-4 col-12">
                            <div className="form-group has-icon-left">
                              <label>Select Leave Type</label>
                              <div className="position-relative">
                                <select
                                  className="form-select"
                                  value={type}
                                  onChange={(e) => settype(e.target.value)}
                                >
                                  <option value="">Select Any One</option>
                                  <option value="Casual Leave">
                                    Casual Leave
                                  </option>
                                  <option value="Sick Leave">Sick Leave</option>
                                </select>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6 col-12">
                            <div className="form-group has-icon-left">
                              <label>From Date</label>
                              <div className="position-relative">
                                <input
                                  type="date"
                                  className="form-control"
                                  value={from_date}
                                  onChange={(e) => setfrom_date(e.target.value)}
                                />
                                <div className="form-control-icon">
                                  <i className="fa fa-calendar"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6 col-12">
                            <div className="form-group has-icon-left">
                              <label>To Date</label>
                              <div className="position-relative">
                                <input
                                  type="date"
                                  className="form-control"
                                  value={to_date}
                                  onChange={(e) => setto_date(e.target.value)}
                                />
                                <div className="form-control-icon">
                                  <i className="fa fa-calendar"></i>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-12 col-12">
                            <div className="form-group has-icon-left">
                              <label>Reason</label>
                              <textarea
                                className="form-control"
                                placeholder="Leave Reason"
                                rows="5"
                                value={reason}
                                onChange={(e) => setreason(e.target.value)}
                              ></textarea>
                            </div>
                          </div>
                          <div className="col-12 d-flex justify-content-end">
                            <button
                              type="submit"
                              className="btn btn-primary me-1 mb-1"
                            >
                              Submit
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Leave Management Table */}
          <section className="mt-4">
            <div className="card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Leave Management</h5>
              </div>
              <div className="card-body table-responsive">
                <table className="table table-hover">
                  <thead>
                    <tr>
                      <th>Full Name</th>
                      <th>Leave Type</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Reason</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRecords.map((leave, idx) => (
                      <tr key={idx}>
                        <td>{leave.Name}</td>
                        <td>{leave.type}</td>
                        <td>
                          {new Date(leave.from_date).toLocaleDateString(
                            "en-GB"
                          )}
                        </td>
                        <td>
                          {new Date(leave.to_date).toLocaleDateString("en-GB")}
                        </td>

                        <td>{leave.reason}</td>
                        <td>
                          <span
                            className={`badge ${leave.status === "Approved"
                                ? "bg-success"
                                : "bg-warning"
                              }`}
                          >
                            {leave.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {LeaveList.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center">
                          No leave applications found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                 <div className="d-flex justify-content-center mt-3 mb-3">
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
          </section>
        </div>
      )}
    </>
  );
};

export default LeaveManagement;
