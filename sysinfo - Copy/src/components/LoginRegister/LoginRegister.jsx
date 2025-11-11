import React, { useState } from "react";
import "./LoginRegister.css";
import { FaUser, FaLock, FaEnvelope } from "react-icons/fa";
import axios from "axios";

const API_BASE_URL = "http://localhost:5000"; // Backend
const REDIRECT_URL = "http://localhost:4000"; // Second React Project

const LoginRegister = () => {
  const [action, setAction] = useState("");
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const registerLink = () => setAction(" active");
  const loginLink = () => setAction("");

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
  };

  // ✅ Handles Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("📩 Login request payload:", loginData); // Debugging
      const response = await axios.post(
        "http://localhost:5000/login",
        loginData,
        { withCredentials: true } // ✅ Allow cookies
      );

      console.log("📩 Login response:", response.data); // Debugging
      if (response.data.success) {
        window.location.href = "http://localhost:4000"; // Redirect
      } else {
        alert("Login failed!");
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      alert("Invalid username or password.");
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("📩 Register request payload:", registerData); // Debugging
      const response = await axios.post(
        "http://localhost:5000/register",
        registerData,
        { withCredentials: true } // ✅ Allow cookies
      );

      console.log("📩 Register response:", response.data); // Debugging
      if (response.data.success) {
        alert("Registration successful!");
        setAction(""); // Switch to login form
      } else {
        alert(
          "Registration failed: " + (response.data.message || "Unknown error")
        );
      }
    } catch (error) {
      console.error(
        "Registration error:",
        error.response?.data || error.message
      );
      alert("Error registering user.");
    }
  };

  return (
    <div className={`wrapper${action}`}>
      {/* Login Form */}
      <div className="form-box login">
        <form onSubmit={handleLoginSubmit}>
          <h1>Login</h1>
          <div className="input-box">
            <input
              type="text"
              name="username"
              placeholder="Nom d'utilisateur"
              required
              onChange={handleLoginChange}
            />
            <FaUser className="icon" />
          </div>
          <div className="input-box">
            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              required
              onChange={handleLoginChange}
            />
            <FaLock className="icon" />
          </div>
          <button type="submit">Login</button>
          <div className="register-link">
            <p>
              Don't have an account?{" "}
              <a href="#" onClick={registerLink}>
                Register
              </a>
            </p>
          </div>
        </form>
      </div>

      {/* Register Form */}
      <div className="form-box register">
        <form onSubmit={handleRegisterSubmit}>
          <h1>Registration</h1>
          <div className="input-box">
            <input
              type="text"
              name="username"
              placeholder="Username"
              required
              onChange={handleRegisterChange}
            />
            <FaUser className="icon" />
          </div>
          <div className="input-box">
            <input
              type="email"
              name="email"
              placeholder="Email"
              required
              onChange={handleRegisterChange}
            />
            <FaEnvelope className="icon" />
          </div>
          <div className="input-box">
            <input
              type="password"
              name="password"
              placeholder="Password"
              required
              onChange={handleRegisterChange}
            />
            <FaLock className="icon" />
          </div>
          <button type="submit">Register</button>
          <div className="register-link">
            <p>
              Already have an account?{" "}
              <a href="#" onClick={loginLink}>
                Login
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginRegister;
