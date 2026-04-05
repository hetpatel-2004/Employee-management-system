import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const UserAttendance = () => {
  const [hasMarked, setHasMarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const id = localStorage.getItem("id");
    const token = localStorage.getItem("token");

    if (!id || !token) {
      navigate("/login");
      return;
    }
    
    // Fetch user details first to get their info
    const reqData = { id: id };
    axios
      .post("http://localhost:5001/detail/Employee", reqData, {
        headers: { Authorization: token },
      })
      .then((res) => {
        const empList = res.data.result;
        const currentEmp = empList.find((e) => e._id === id || e.id === id); // Find this specific user
        setEmployee(currentEmp);

        if (currentEmp) {
          // Check if already marked for today
          const today = new Date().toISOString().split("T")[0];
          axios
            .post(
              "http://localhost:5001/detail/userAttendance",
              { employeeId: id, date: today },
              { headers: { Authorization: token } }
            )
            .then((resStatus) => {
              if (resStatus.data.result && resStatus.data.result.status === "Present") {
                setHasMarked(true);
              }
              setLoading(false);
            })
            .catch((err) => {
              console.error(err);
              setLoading(false);
            });
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [navigate]);

  const handleMarkPresent = () => {
    if (!employee) return alert("Employee data not found.");

    const today = new Date().toISOString().split("T")[0];
    const token = localStorage.getItem("token");
    const id = localStorage.getItem("id");

    const attendanceData = [
      {
        employeeId: id,
        FirstName: employee.FirstName,
        LastName: employee.LastName,
        idNumber: employee.CIFNumber || "",
        date: today,
        status: "Present",
      },
    ];

    axios
      .post(
        "http://localhost:5001/add/attendance",
        { attendance: attendanceData },
        { headers: { Authorization: token } }
      )
      .then(() => {
        setHasMarked(true);
      })
      .catch((err) => alert("Error submitting attendance."));
  };

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div
          className="container-fluid bg-primary py-5 bg-header"
          style={{ marginBottom: "50px" }}
        >
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">
                My Attendance
              </h1>
              <Link to="/" className="h5 text-white">
                Home
              </Link>
              <i className="far fa-circle text-white px-2"></i>
              <span className="h5 text-white">
                My Attendance
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-4 mb-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">
            <div className="card shadow-lg border-0 rounded-3">
              <div className="card-header bg-white text-center py-4">
                <h4 className="mb-0 text-primary fw-bold">Daily Attendance Portal</h4>
                <p className="text-muted mb-0 mt-1">{new Date().toDateString()}</p>
              </div>
              
              <div className="card-body p-5">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status"></div>
                    <p className="mt-2 text-muted">Loading your profile...</p>
                  </div>
                ) : employee ? (
                  <>
                    <div className="d-flex align-items-center mb-4 pb-3 border-bottom">
                      <div className="flex-shrink-0">
                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: "60px", height: "60px", fontSize: "24px" }}>
                          {employee.FirstName.charAt(0)}{employee.LastName.charAt(0)}
                        </div>
                      </div>
                      <div className="ms-4">
                        <h5 className="mb-1 fw-bold text-dark">{employee.FirstName} {employee.LastName}</h5>
                        <p className="mb-0 text-muted d-flex align-items-center">
                          <i className="fa fa-envelope me-2 text-primary"></i>
                          {employee.Email}
                        </p>
                        <p className="mb-0 text-muted d-flex align-items-center mt-1">
                          <i className="fa fa-id-card me-2 text-primary"></i>
                          CIF: {employee.CIFNumber || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="text-center mt-4">
                      <h5 className="mb-4">Today's Status</h5>
                      {hasMarked ? (
                        <div className="alert alert-success d-inline-flex align-items-center px-4 py-3 shadow-sm rounded-pill">
                          <i className="fa fa-check-circle fs-4 me-3"></i>
                          <div className="text-start">
                            <span className="d-block fw-bold fs-5">Present</span>
                            <small>Attendance has been recorded</small>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <p className="text-muted mb-4">You have not marked your attendance for today yet.</p>
                          <button
                            className="btn btn-primary btn-lg rounded-pill px-5 shadow pulse-animation"
                            onClick={handleMarkPresent}
                          >
                            <i className="fa fa-hand-pointer me-2"></i> Mark Present
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center text-danger">
                    <i className="fa fa-exclamation-triangle fa-3x mb-3"></i>
                    <p>Error retrieving employee profile data.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Adding a small inline style for pulse animation if needed */}
      <style>{`
        .pulse-animation {
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(13, 110, 253, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(13, 110, 253, 0); }
          100% { box-shadow: 0 0 0 0 rgba(13, 110, 253, 0); }
        }
      `}</style>
    </>
  );
};

export default UserAttendance;
