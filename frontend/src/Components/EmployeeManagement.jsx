import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5001/detail/Employee", {}, {
        headers: { Authorization: token }
      });
      // Exclude the currently logged in admin so they don't accidentally delete their own account
      const currentUserId = localStorage.getItem("id");
      const list = (res.data.result || []).filter(emp => (emp._id || emp.id) !== currentUserId);
      setEmployees(list);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error fetching employees"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this! All records tied to this user may become orphaned.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete!'
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.post("http://localhost:5001/delete/employee", { id }, {
          headers: { Authorization: token }
        });
        if (res.data.success) {
          Swal.fire('Deleted!', 'Employee has been removed from the EMS system.', 'success');
          fetchEmployees();
        }
      } catch (err) {
        Swal.fire('Error!', 'Failed to successfully interact with the backend deletion API.', 'error');
      }
    }
  };

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = employees.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(employees.length / recordsPerPage);

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div className="container-fluid bg-primary py-5 bg-header" style={{ marginBottom: "50px" }}>
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">Employee Directory</h1>
              <Link to="/" className="h5 text-white">Home</Link>
              <i className="far fa-circle text-white px-2"></i>
              <span className="h5 text-white">Employees</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mb-5">
        <div className="card shadow-lg border-0 rounded-4">
          <div className="card-header bg-white py-4 d-flex justify-content-between align-items-center">
            <h4 className="mb-0 text-primary fw-bold">
              <i className="fa fa-users-cog me-2"></i> System Roster
            </h4>
            <span className="badge bg-primary fs-6">{employees.length} Ext. Accounts</span>
          </div>
          <div className="card-body p-0 table-responsive">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2 text-muted">Loading employee records...</p>
              </div>
            ) : employees.length === 0 ? (
              <div className="text-center py-5">
                <i className="fa fa-folder-open fa-3x text-muted mb-3"></i>
                <p className="text-muted">No external employees found in the directory.</p>
              </div>
            ) : (
              <>
                <table className="table table-hover table-striped align-middle mb-0 text-center">
                  <thead className="bg-light">
                    <tr>
                      <th className="text-start ps-4">Employee Details</th>
                      <th>Role / Tech</th>
                      <th>CIF Number</th>
                      <th>Contact</th>
                      <th className="text-danger fw-bold">Dangerous Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentRecords.map((emp, idx) => (
                      <tr key={idx}>
                        <td className="text-start ps-4">
                          <div className="fw-bold fs-6">{emp.FirstName} {emp.LastName}</div>
                          <small className="text-secondary d-inline-block mt-1">
                            <i className="fa fa-envelope me-1"></i> {emp.Email}
                          </small>
                        </td>
                        <td>
                          <span className={`badge ${emp.admin === "1" ? 'bg-danger' : 'bg-info text-dark'} mb-2 d-inline-block w-75`}>
                            {emp.admin === "1" ? "Administrator" : "Employee"}
                          </span>
                          <small className="text-muted fw-bold d-block">{emp.Technology || emp.Position || "N/A"}</small>
                        </td>
                        <td className="fw-bold text-dark">{emp.CIFNumber || emp.idNumber || "N/A"}</td>
                        <td>
                          <span className="d-block text-muted">{emp.Number || "N/A"}</span>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger shadow-sm px-3"
                            onClick={() => handleDelete(emp._id || emp.id)}
                            title="Remove Employee"
                          >
                            <i className="fa fa-user-times me-2"></i> Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalPages > 1 && (
                 <div className="d-flex justify-content-center mt-4 mb-4">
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
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default EmployeeManagement;
