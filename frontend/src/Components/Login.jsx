import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authAPI } from "../config/api";
const Swal = require("sweetalert2");

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      const { success, result, token } = response.data;

      if (success) {
        // Clear any existing data
        localStorage.clear();

        // Set new user data including token
        localStorage.setItem("token", token);
        localStorage.setItem("email", result.Email);
        localStorage.setItem("id", result._id);
        localStorage.setItem("admin", result.admin);
        localStorage.setItem("Position", result.Position);
        localStorage.setItem("Technology", result.Technology);
        localStorage.setItem("user", JSON.stringify(result));

        // Show success message
        Swal.fire({
          icon: "success",
          title: "Login Successful",
          text: `Welcome back, ${result.FirstName}!`,
          showConfirmButton: false,
          timer: 1500,
        }).then(() => {
          // Redirect to home
          navigate("/");
          window.location.reload();
        });
      }
    } catch (error) {
      const message = error.response?.data?.message || "Login failed";
      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: message,
        showConfirmButton: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitClick = async (e) => {
    e.preventDefault();
    setLoading(true);

    handleLogin({ Email: email, Password: password });
  };

  return (
    <div className="container-fluid py-5 wow fadeInUp" data-wow-delay="0.1s">
      <div className="container">
        <div className="card ms-auto me-auto col-4">
          <h1 className="text-white bg-primary text-center">Login</h1>
          <form onSubmit={handleSubmitClick} className="p-2">
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                type="email"
                className="form-control"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                className="form-control"
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              className="btn btn-primary w-100"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
