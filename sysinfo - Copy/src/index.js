// src/index.js
import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Login from "./components/LoginRegister/Login";
import Register from "./components/LoginRegister/Register";
import "./index.css";

// Dynamically determine API URL
const getApiUrl = () =>
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL;

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<ProtectedRegister />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
};

const ProtectedRegister = () => {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    axios
      .get(`${getApiUrl()}/checkAuth`, { withCredentials: true }) // Dynamic API URL
      .then((response) => {
        setUser(response.data.user || null);
        setLoading(false);
      })
      .catch((error) => {
        console.error(
          "Auth check failed:",
          error.response?.data || error.message
        );
        alert("Authentication check failed. Please log in again.");
        setUser(null);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== "ADMIN") return <Navigate to="/login" />;
  return <Register />;
};

ReactDOM.render(<App />, document.getElementById("root"));
