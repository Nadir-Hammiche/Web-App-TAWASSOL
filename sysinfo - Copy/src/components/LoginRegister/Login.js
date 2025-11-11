import React, { useState } from "react";
import "./LoginRegister.css";
import { FaUser, FaLock } from "react-icons/fa";
import axios from "axios";

// Dynamically determine API URL and base URL
const getApiUrl = () =>
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const getBaseUrl = () =>
  window.location.hostname === "localhost"
    ? "http://localhost:4000"
    : "http://myalgerieproject.ddns.net:4000";

const Login = () => {
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [usernameChars, setUsernameChars] = useState(0);
  const [passwordChars, setPasswordChars] = useState(0);
  const [errorMessage, setErrorMessage] = useState(null);

  const MAX_USERNAME_LENGTH = 50;
  const MAX_PASSWORD_LENGTH = 50;

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    let trimmedValue = value;

    if (name === "username") {
      trimmedValue = value.slice(0, MAX_USERNAME_LENGTH);
      setUsernameChars(trimmedValue.length);
    } else if (name === "password") {
      trimmedValue = value.slice(0, MAX_PASSWORD_LENGTH);
      setPasswordChars(trimmedValue.length);
    }

    setLoginData({ ...loginData, [name]: trimmedValue });
    setErrorMessage(null); // Clear error on input change
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("📩 Login request payload:", loginData);
      const response = await axios.post(`${getApiUrl()}/login`, loginData, {
        withCredentials: true,
      });
      console.log("📩 Login response:", response.data);
      if (response.data.success) {
        setErrorMessage(null); // Clear error on success
        window.location.href = getBaseUrl();
      } else {
        setErrorMessage(
          "Échec de la connexion ! Veuillez vérifier vos identifiants."
        );
      }
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      if (error.response?.status === 400) {
        setErrorMessage("Nom d'utilisateur ou mot de passe invalide.");
      } else {
        setErrorMessage(
          "Une erreur est survenue lors de la connexion. Veuillez réessayer."
        );
      }
    }
  };

  return (
    <div className="wrapper">
      <div className="form-box login">
        <form onSubmit={handleLoginSubmit}>
          <h1>Connexion</h1>

          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="text"
                name="username"
                placeholder="Nom d'utilisateur (nom.prenom)"
                required
                value={loginData.username}
                onChange={handleLoginChange}
                maxLength={MAX_USERNAME_LENGTH}
              />
              <FaUser className="icon" />
            </div>
         
          </div>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="password"
                name="password"
                placeholder="Mot de passe"
                required
                value={loginData.password}
                onChange={handleLoginChange}
                maxLength={MAX_PASSWORD_LENGTH}
              />
              <FaLock className="icon" />
            </div>
           
          </div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <button type="submit">Se connecter</button>
        </form>
      </div>
    </div>
  );
};

export default Login;
