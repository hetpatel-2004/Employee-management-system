import axios from "axios";
// import React from "react";
import { Link, useNavigate } from "react-router-dom";
import TaskBox from "../Container/TaskBox";
import React, { useEffect, useState } from "react";
const Swal = require("sweetalert2");

const Task = () => {
  const [ToEmployee, setToEmployee] = React.useState("");
  const [ToEmployeeName, setToEmployeeName] = React.useState("");
  const [TaskName, setTaskName] = React.useState("");
  const [Description, setDescription] = React.useState("");
  const [EndDate, setEndDate] = React.useState("");
  const [Technology, setTechnology] = React.useState("");
  const [TaskList, setTaskList] = React.useState("");
  const [GivenTaskList, setGivenTaskList] = React.useState("");
  const setEmployee = (event) => {
    let index = event.nativeEvent.target.value;
    // event.nativeEvent.target[index].text
    setToEmployee(event.target.value);
    setToEmployeeName(event.target.selectedOptions[0].text);
    console.log(event.target.selectedOptions[0].text);
  };
  let TechnologyList;
  const [CustomerList, setCustomerList] = useState([]);
  const [availableTechnologies, setAvailableTechnologies] = useState([]);
  
  // Fetch available technologies from database
  useEffect(() => {
    const fetchTechnologies = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.post(
          "http://localhost:5001/detail/Employee",
          {},
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        
        if (response.data.success) {
          // Extract unique technologies from employee data
          const technologies = [...new Set(response.data.result.map(emp => emp.Technology).filter(tech => tech))];
          setAvailableTechnologies(["Select Technology", ...technologies]);
        }
      } catch (error) {
        console.error("Error fetching technologies:", error);
        // Fallback to hardcoded list
        setAvailableTechnologies(["Select Technology", "Android", "React JS", "PHP", "Python"]);
      }
    };
    
    fetchTechnologies();
  }, []);
  
  // Determine which technologies to show based on user role
  const getTechnologiesToShow = () => {
    if (localStorage.getItem("admin") === "1" || localStorage.getItem("Position") === "hr" || localStorage.getItem("Position") === "sr") {
      // Admin, HR, and Senior users can assign tasks across all technologies
      return availableTechnologies;
    } else {
      // Regular employees can only see their own technology (if they can assign tasks)
      const userTech = localStorage.getItem("Technology");
      return userTech ? ["Select Technology", userTech] : ["Select Technology"];
    }
  };
  
  const technologiesToShow = getTechnologiesToShow();
  TechnologyList = technologiesToShow.map((item, i) => {
    return <option key={i} value={item === "Select Technology" ? "" : item}>{item}</option>;
  });
  const handelSubmit = (e) => {
    e.preventDefault();
    if (
      TaskName === "" ||
      Description === "" ||
      ToEmployee === "" ||
      EndDate === "" ||
      Technology === ""
    ) {
      Swal.fire({
        icon: "warning",
        title: "Please Enter Valid Details",
        showConfirmButton: true,
      });
      return false;
    }
    let userdetails = JSON.parse(localStorage.getItem("user"));

    const formData = new FormData();
    formData.append("TaskName", TaskName);
    formData.append("Description", Description);
    formData.append("FromEmployee", localStorage.getItem("id"));
    formData.append("ToEmployee", ToEmployee);
    formData.append("EndDate", EndDate);
    formData.append("Technology", Technology);
    formData.append("FromEmployeeName", userdetails.FirstName);
    formData.append("ToEmployeeName", ToEmployeeName);
    const token = localStorage.getItem("token");

    axios
      .post("http://localhost:5001/add/task", formData, {
        headers: {
          Accept: "auth",
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        // setBillList(response.data.result);
        if (response.data.success === true) {
          window.location.href = window.location.href;
          Swal.fire({
            icon: "success",
            title: response.data.message,
            showConfirmButton: false,
            // timer: 1500,
          });
        }
      })
      .catch((err) => {
        Swal.fire({
          icon: "warning",
          title: err.response.data.message,
          showConfirmButton: true,
        });
      });
  };
  const getEmployeeFromTechnology = (e) => {
    e.preventDefault();
    setTechnology(e.target.value);

    // Don't make API call if "Select Technology" is chosen
    if (e.target.value === "" || e.target.value === "Select Technology") {
      setCustomerList([]);
      return;
    }

    const token = localStorage.getItem("token");

    const requestData = {
      Technology: e.target.value,
      id: localStorage.getItem("id"),
    };

    axios
      .post("http://localhost:5001/getEmployeeFromTechnology", requestData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        if (response.data.success) {
          setCustomerList(response.data.result);
          console.log("Employees loaded:", response.data.result);
        } else {
          setCustomerList([]);
          Swal.fire({
            icon: "info",
            title: "No employees found for this technology",
            text:
              response.data.message || "Try selecting a different technology",
          });
        }
      })
      .catch((error) => {
        console.error("Error fetching employees:", error);
        setCustomerList([]);
        Swal.fire({
          icon: "error",
          title: "Error loading employees",
          text: error.response?.data?.message || "Failed to load employees",
        });
      });
  };

  const getTaskFromId = (e) => {
    // Check if user is admin (admin = "1") or has specific positions
    const isAdmin = localStorage.getItem("admin") === "1";
    const position = localStorage.getItem("Position");
    const token = localStorage.getItem("token");

    if (!isAdmin && position !== "hr" && position !== "sr") {
      // Regular employee - only see tasks assigned to them
      const requestData = {
        id: localStorage.getItem("id"),
      };
      const AddUserUrl = `http://localhost:5001/detail/TaskDetailFromEmployeeId`;
      axios
        .post(AddUserUrl, requestData, {
          headers: {
            Accept: "auth",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        })
        .then((response) => {
          if (response.data.success == true) {
            setTaskList(response.data.result);
          }
        })
        .catch((error) => {
          console.error("Error fetching tasks:", error);
        });
    } else {
      // Admin, HR, or SR - can see tasks they assigned and all tasks
      if (isAdmin || position === "hr" || position === "sr") {
        // Get tasks assigned by this user
        const requestData = {
          FromEmployeeId: localStorage.getItem("id"),
        };
        const AddUserUrl = `http://localhost:5001/detail/TaskDetailFromEmployeeId`;
        axios
          .post(AddUserUrl, requestData, {
            headers: {
              Accept: "auth",
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          })
          .then((response) => {
            if (response.data.success == true) {
              setGivenTaskList(response.data.result);
            }
          })
          .catch((error) => {
            console.error("Error fetching given tasks:", error);
          });
      }

      // Get all tasks (for admin) or tasks assigned to this user
      if (isAdmin) {
        // Admin sees all tasks
        const requestData = {
          admin: "1",
        };
        const AddUserUrl = `http://localhost:5001/detail/TaskDetailFromEmployeeId`;
        axios
          .post(AddUserUrl, requestData, {
            headers: {
              Accept: "auth",
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          })
          .then((response) => {
            if (response.data.success == true) {
              setTaskList(response.data.result);
            }
          })
          .catch((error) => {
            console.error("Error fetching all tasks:", error);
          });
      } else {
        // HR/SR see tasks assigned to them
        const requestData = {
          id: localStorage.getItem("id"),
        };
        const AddUserUrl = `http://localhost:5001/detail/TaskDetailFromEmployeeId`;
        axios
          .post(AddUserUrl, requestData, {
            headers: {
              Accept: "auth",
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          })
          .then((response) => {
            if (response.data.success == true) {
              setTaskList(response.data.result);
            }
          })
          .catch((error) => {
            console.error("Error fetching tasks:", error);
          });
      }
    }
  };
  useEffect(() => {
    getTaskFromId();
  }, []);

  return (
    <>
      <div className="container-fluid position-relative p-0">
        <div
          className="container-fluid bg-primary py-5 bg-header"
          style={{ marginBottom: "90px" }}
        >
          <div className="row py-5">
            <div className="col-12 pt-lg-5 mt-lg-5 text-center">
              <h1 className="display-4 text-white animated zoomIn">Task</h1>
              <Link to="/" className="h5 text-white">
                Home
              </Link>
              <i className="far fa-circle text-white px-2"></i>
              <Link to="/task" className="h5 text-white">
                Task
              </Link>
            </div>
          </div>
        </div>
      </div>

      {localStorage.getItem("admin") === "1" ||
      localStorage.getItem("Position") == "hr" ||
      localStorage.getItem("Position") == "sr" ? (
        <div
          className="container-fluid py-5 wow fadeInUp"
          data-wow-delay="0.1s"
        >
          <div className="container">
            <div className="card ms-auto me-auto col-4">
              <h1 className="text-white bg-primary text-center">Add Task</h1>
              <form className="p-2" onSubmit={handelSubmit}>
                <div className="mb-3">
                  <label for="nameFormControlInput1" className="form-label">
                    Task Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="nameFormControlInput1"
                    placeholder="Task Name"
                    value={TaskName}
                    onChange={(e) => setTaskName(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label for="nameFormControlInput1" className="form-label">
                    Technology
                  </label>
                  <select
                    className="form-select"
                    aria-label="Default select example"
                    onChange={getEmployeeFromTechnology}
                    value={Technology}
                  >
                    <option value="">Select Any One</option>
                    {TechnologyList}
                  </select>
                </div>
                <div className="mb-3">
                  <label for="nameFormControlInput1" className="form-label">
                    Employee
                  </label>
                  <select
                    className="form-select"
                    aria-label="Default select example"
                    value={ToEmployee}
                    onChange={(e) => setEmployee(e)}
                    disabled={!Technology || Technology === "Select Technology"}
                  >
                    <option value="">
                      {Technology
                        ? "Select Employee"
                        : "First select a technology"}
                    </option>
                    {CustomerList && CustomerList.length > 0 ? (
                      CustomerList.map((item, i) => (
                        <option key={i} value={item._id}>
                          {item.FirstName} {item.LastName}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        No employees found
                      </option>
                    )}
                  </select>
                </div>

                <div className="mb-3">
                  <label for="nameFormControlInput1" className="form-label">
                    End Date
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="nameFormControlInput1"
                    value={EndDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label
                    for="exampleFormControlTextarea1"
                    className="form-label"
                  >
                    Task Description
                  </label>
                  <textarea
                    className="form-control"
                    placeholder="Task Description"
                    id="exampleFormControlTextarea1"
                    rows="3"
                    value={Description}
                    onChange={(e) => setDescription(e.target.value)}
                  ></textarea>
                </div>
                <button className=" btn btn-primary" type="submit">
                  Add Task
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        ""
      )}
      <div className="container">
        {localStorage.getItem("admin") === "1" ||
        localStorage.getItem("Position") === "sr" ||
        localStorage.getItem("Position") === "hr" ? (
          <div className="row">
            <div className="col-md-6">
              <span className="bg-info text-white p-3"> All Tasks </span>

              {TaskList.length > 0 ? (
                <TaskBox prod={TaskList} iseditable={true} />
              ) : (
                ""
              )}
            </div>
            <div className="col-md-6">
              <span className="bg-info text-white p-3">
                Tasks Assigned by You
              </span>
              {GivenTaskList.length > 0 ? (
                <TaskBox prod={GivenTaskList} iseditable={false} />
              ) : (
                ""
              )}
            </div>
          </div>
        ) : (
          <div className="">
            <span className="bg-info text-white p-3">
              {" "}
              Your Assigned Tasks{" "}
            </span>
            {TaskList.length > 0 ? (
              <TaskBox prod={TaskList} iseditable={true} />
            ) : (
              ""
            )}
          </div>
        )}
      </div>
    </>
  );
};
export default Task;
