import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { leaveAPI } from '../config/api';

const AdminLeaveManagement = () => {
  const [LeaveList, setLeaveList] = useState([]);
  const [Name, setName] = useState("");
  const [idNumber, setidNumber] = useState("");
  const [Type, setType] = useState("");
  const [FromDate, setFromDate] = useState("");
  const [ToDate, setToDate] = useState("");
  const [Reason, setReason] = useState("");
  const [createdAt, setcreatedAt] = useState("");
  const [Status, setStatus] = useState("");
  const [Id, setId] = useState("");
  const [status, setstatus] = useState("");
  
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  useEffect(() => {
    async function fetchData() {
      const obj = {
        admin: localStorage.getItem("admin"),
        id: localStorage.getItem("id"),
      };
      try {
        const response = await leaveAPI.getAll(obj);
        setLeaveList(response.data.result);
      } catch (error) {
        console.error("Error fetching leaves:", error);
        Swal.fire({
          icon: "error",
          title: "Error loading leaves",
          text: error.response?.data?.message || "Failed to load leave data",
        });
      }
    }
    fetchData();
  }, []);

  const getDetails = (data) => {
    setName(data.Name);
    setidNumber(data.idNumber);
    setType(data.type);
    setFromDate(data.from_date);
    setToDate(data.to_date);
    setReason(data.reason);
    setcreatedAt(data.createdAt);
    setStatus(data.status);
    setId(data._id); // Use _id for MongoDB
    setstatus(data.status); // preload status value
  };

  const handleChange = async (e) => {
    const obj = {
      id: Id, // This should be the MongoDB _id
      status: e.target.value,
    };

    console.log("Sending update request:", obj); // Debug log

    try {
      const response = await leaveAPI.updateStatus(obj);
      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Status Updated Successfully",
          showConfirmButton: false,
          timer: 1500,
        });
        // Refresh the page to show updated data
        window.location.reload();
      }
    } catch (error) {
      console.error("Error updating status:", error);
      Swal.fire({
        icon: "error",
        title: "Error updating status",
        text: error.response?.data?.message || "Failed to update leave status",
      });
    }
  };

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = LeaveList.slice(indexOfFirstRecord, indexOfLastRecord);
  const totalPages = Math.ceil(LeaveList.length / recordsPerPage);

  return (
    <>
      <div className="main-content container-fluid">
        <div className="page-title">
          <div className="row">
            <div className="col-12 col-md-6 order-md-1 order-last">
              <h3>Leave Application</h3>
            </div>
          </div>
        </div>

        <section className="section">
          <div className="card">
            <div className="card-body">
              <table className="table" id="table1">
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Leave Type</th>
                    <th>Posting Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentRecords.map((prod, idx) => (
                    <tr key={idx}>
                      <td>{prod.Name}</td>
                      <td>{prod.type}</td>
                      <td>
                        {new Date(prod.createdAt).toLocaleDateString("en-GB")}
                      </td>
                      <td>
                        {prod.status === "Approved" ? (
                          <span className="badge bg-success">
                            {prod.status}
                          </span>
                        ) : (
                          <span className="badge bg-danger">{prod.status}</span>
                        )}
                      </td>
                      <td>
                        <span
                          data-bs-toggle="modal"
                          data-bs-target="#view"
                          onClick={() => getDetails(prod)}
                          style={{ cursor: "pointer" }}
                        >
                          <i className="fa fa-eye text-success"></i>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 1 && (
                 <div className="d-flex justify-content-center mt-4">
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

              {/* View Modal */}
              <div
                className="modal fade"
                id="view"
                tabIndex="-1"
                aria-labelledby="exampleModalLabel"
                aria-hidden="true"
              >
                <div className="modal-dialog">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title" id="exampleModalLabel">
                        Leave Details
                      </h5>
                      <button
                        type="button"
                        className="btn-close"
                        data-bs-dismiss="modal"
                        aria-label="Close"
                      ></button>
                    </div>
                    <div className="modal-body">
                      <div className="row">
                        <div className="col-3 mt-2">Name</div>
                        <div className="col-9 mt-2">{Name}</div>
                      </div>
                      <div className="row">
                        <div className="col-6 mt-2">
                          <label>ID Number</label>
                          <p>{idNumber}</p>
                        </div>
                        <div className="col-6 mt-2">
                          <label>Leave Type</label>
                          <p>{Type}</p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-6 mt-2">
                          <label>From</label>
                          <p>
                            {new Date(FromDate).toLocaleDateString("en-GB")}
                          </p>
                        </div>
                        <div className="col-6 mt-2">
                          <label>To</label>
                          <p>{new Date(ToDate).toLocaleDateString("en-GB")}</p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-2 mt-2">Reason</div>
                        <div className="col-10 mt-2">
                          <p>{Reason}</p>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-6 mt-2">
                          <label>Status</label>
                          <p>{Status}</p>
                        </div>
                        <div className="col-6 mt-2">
                          <label>Posting Date</label>
                          <p>
                            {new Date(createdAt).toLocaleDateString("en-GB")}
                          </p>
                        </div>
                      </div>

                      <div className="form-group mt-3">
                        <label htmlFor="statusSelect">Update Status</label>
                        <select
                          className="form-select"
                          id="statusSelect"
                          value={status}
                          onChange={handleChange}
                        >
                          <option value="">Select Any One</option>
                          <option value="Approved">Approved</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* End of Modal */}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default AdminLeaveManagement;
