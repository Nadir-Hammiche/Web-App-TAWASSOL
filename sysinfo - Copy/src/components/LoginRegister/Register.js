import React, { useState } from "react";
import axios from "axios";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";
import "./LoginRegister.css";

// Dynamically determine API URL
const getApiUrl = () =>
  window.location.hostname === "localhost" ||
  window.location.hostname === "192.168.1.83"
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const getBaseUrl = () =>
  window.location.hostname === "localhost" ||
  window.location.hostname === "192.168.1.83"
    ? "http://localhost:4000"
    : "http://myalgerieproject.ddns.net:4000";
const Register = () => {
  const [registerData, setRegisterData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [usernameError, setUsernameError] = useState(null);
  const [emailError, setEmailError] = useState(null);
  const [usernameChars, setUsernameChars] = useState(0);
  const [emailChars, setEmailChars] = useState(0);
  const [passwordChars, setPasswordChars] = useState(0);
  const [confirmPasswordChars, setConfirmPasswordChars] = useState(0);

  const MAX_USERNAME_LENGTH = 50;
  const MAX_EMAIL_LENGTH = 100;
  const MAX_PASSWORD_LENGTH = 50;
  const USERNAME_REGEX = /^[a-z]+\.[a-z]+$/i;
  const EMAIL_REGEX = /^[a-z]+\.[a-z]+@algerietelecom\.dz$/i;

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    let trimmedValue = value;

    if (name === "username") {
      trimmedValue = value.slice(0, MAX_USERNAME_LENGTH);
      setUsernameChars(trimmedValue.length);
      setUsernameError(
        trimmedValue && !USERNAME_REGEX.test(trimmedValue)
          ? "Le nom d'utilisateur doit être de la forme nom.prenom"
          : null
      );
    } else if (name === "email") {
      trimmedValue = value.slice(0, MAX_EMAIL_LENGTH);
      setEmailChars(trimmedValue.length);
      setEmailError(
        trimmedValue && !EMAIL_REGEX.test(trimmedValue)
          ? "L'email doit être de la forme nom.prenom@algerietelecom.dz"
          : null
      );
    } else if (name === "password") {
      trimmedValue = value.slice(0, MAX_PASSWORD_LENGTH);
      setPasswordChars(trimmedValue.length);
    } else if (name === "confirmPassword") {
      trimmedValue = value.slice(0, MAX_PASSWORD_LENGTH);
      setConfirmPasswordChars(trimmedValue.length);
    }

    setRegisterData({ ...registerData, [name]: trimmedValue });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    // Check for validation errors
    if (usernameError || emailError) {
      alert("Veuillez corriger les erreurs avant de soumettre.");
      return;
    }

    // Ensure fields are non-empty and valid
    if (
      !registerData.username ||
      !registerData.email ||
      !registerData.password
    ) {
      alert("Le nom d'utilisateur, l'email et le mot de passe sont requis.");
      return;
    }

    if (!USERNAME_REGEX.test(registerData.username)) {
      alert("Le nom d'utilisateur doit être de la forme nom.prenom.");
      return;
    }

    if (!EMAIL_REGEX.test(registerData.email)) {
      alert("L'email doit être de la forme nom.prenom@algerietelecom.dz.");
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !");
      return;
    }

    try {
      const payload = {
        username: registerData.username,
        email: registerData.email,
        password: registerData.password,
      };
      console.log("📩 Register request payload:", payload);
      const response = await axios.post(`${getApiUrl()}/register`, payload, {
        withCredentials: true,
      });
      console.log("📩 Register response:", response.data);
      if (response.data.success) {
        alert("Inscription réussie !");
        setRegisterData({
          username: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        setUsernameChars(0);
        setEmailChars(0);
        setPasswordChars(0);
        setConfirmPasswordChars(0);
        setUsernameError(null);
        setEmailError(null);
      } else {
        alert(response.data.error || "Erreur lors de l'inscription.");
      }
    } catch (error) {
      console.error("Registration error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      if (error.response?.status === 400) {
        alert(
          "Échec de l'inscription : " +
            (error.response.data.error || "Champs invalides")
        );
      } else if (error.response?.status === 500) {
        alert(
          "Échec de l'inscription : Nom d'utilisateur ou email déjà utilisé. Veuillez en choisir un autre."
        );
      } else {
        alert(
          "Une erreur est survenue lors de l'inscription. Veuillez réessayer."
        );
      }
    }
  };

  const handleBack = () => {
    window.location.href = getBaseUrl(); // Redirect to frontend using dynamic base URL
  };

  return (
    <div className="wrapper">
      <div className="form-box register">
        <form onSubmit={handleRegisterSubmit}>
          <h1>Inscription</h1>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="text"
                name="username"
                placeholder="Nom d'utilisateur (nom.prenom)"
                required
                value={registerData.username}
                onChange={handleRegisterChange}
                maxLength={MAX_USERNAME_LENGTH}
              />
              <FaUser className="icon" />
            </div>
            {usernameError && <p className="error-message">{usernameError}</p>}
           
          </div>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="email"
                name="email"
                placeholder="E-mail (nom.prenom@algerietelecom.dz)"
                required
                value={registerData.email}
                onChange={handleRegisterChange}
                maxLength={MAX_EMAIL_LENGTH}
              />
              <FaEnvelope className="icon" />
            </div>
            {emailError && <p className="error-message">{emailError}</p>}
            
          </div>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="password"
                name="password"
                placeholder="Mot de passe"
                required
                value={registerData.password}
                onChange={handleRegisterChange}
                maxLength={MAX_PASSWORD_LENGTH}
              />
              <FaLock className="icon" />
            </div>
        
          </div>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirmez le mot de passe"
                required
                value={registerData.confirmPassword}
                onChange={handleRegisterChange}
                maxLength={MAX_PASSWORD_LENGTH}
              />
              <FaLock className="icon" />
            </div>
          
          </div>
          <button type="submit">S'inscrire</button>
          <button type="button" className="back-btn" onClick={handleBack}>
            Retour
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
