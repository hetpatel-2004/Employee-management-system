import axios from "axios";

const BASE_URL = "http://localhost:5001";

export const authAPI = {
  login: (data) => {
    return axios.post(`${BASE_URL}/user_login`, data, {
      headers: {
        "Content-Type": "application/json",
      },
    });
  },
  register: (data) => {
    return axios.post(`${BASE_URL}/signup`, data, {
      headers: {
        "Content-Type": "application/json",
      },
    });
  },
};

export const leaveAPI = {
  add: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/add/leave`, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  },
  getAll: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/detail/leaves`, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  },
  updateStatus: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/update/leaveStatus`, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  },
};

export const employeeAPI = {
  getAll: () => {
    const token = localStorage.getItem("token");
    return axios.post(
      `${BASE_URL}/detail/Employee`,
      {},
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
  },
  getByTechnology: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/getEmployeeFromTechnology`, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  },
};

export const taskAPI = {
  add: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/add/task`, data, {
      headers: {
        Accept: "auth",
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    });
  },
  getByEmployeeId: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/detail/TaskDetailFromEmployeeId`, data, {
      headers: {
        Accept: "auth",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  },
  updateStatus: (data) => {
    const token = localStorage.getItem("token");
    return axios.post(`${BASE_URL}/update/taskStatus`, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  },
};
