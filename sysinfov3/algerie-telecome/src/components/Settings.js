import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";
import "./pagescss/Settings.css";

// Dynamically determine API URL
const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const Settings = () => {
  const [user, setUser] = useState(null);
  const [updatedUser, setUpdatedUser] = useState({
    userId: "",
    username: "",
    email: "",
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
    role: "USER",
  });
  const [allUsers, setAllUsers] = useState([]);
  const [usernameError, setUsernameError] = useState(null);
  const [emailError, setEmailError] = useState(null);
  const [usernameChars, setUsernameChars] = useState(0);
  const [emailChars, setEmailChars] = useState(0);
  const [oldPasswordChars, setOldPasswordChars] = useState(0);
  const [newPasswordChars, setNewPasswordChars] = useState(0);
  const [confirmPasswordChars, setConfirmPasswordChars] = useState(0);

  const navigate = useNavigate();

  const MAX_USERNAME_LENGTH = 50;
  const MAX_EMAIL_LENGTH = 100;
  const MAX_PASSWORD_LENGTH = 50;
  const USERNAME_REGEX = /^[a-z]+\.[a-z]+$/i;
  const EMAIL_REGEX = /^[a-z]+\.[a-z]+@algerietelecom\.dz$/i;

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top on initial load

    axios
      .get(`${getApiUrl()}/checkAuth`, { withCredentials: true })
      .then((response) => {
        if (response.data.user) {
          setUser(response.data.user);
          setUpdatedUser({
            userId: response.data.user.id || "",
            username: response.data.user.username || "",
            email: response.data.user.email || "",
            oldPassword: "",
            newPassword: "",
            confirmPassword: "",
            role: response.data.user.role || "USER",
          });
          setUsernameChars(response.data.user.username?.length || 0);
          setEmailChars(response.data.user.email?.length || 0);
        }
      })
      .catch((error) => console.error("Auth check failed:", error));

    axios
      .get(`${getApiUrl()}/users`, { withCredentials: true })
      .then((response) => {
        setAllUsers(response.data || []);
      })
      .catch((error) => console.error("Error fetching users:", error));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let trimmedValue = value;

    if (name === "userId") {
      const selectedUser =
        allUsers.find((u) => u.id === parseInt(value)) || user;
      const newUsername = selectedUser.username || "";
      const newEmail = selectedUser.email || "";
      setUpdatedUser({
        userId: value,
        username: newUsername,
        email: newEmail,
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
        role: selectedUser.role || "USER",
      });
      setUsernameChars(newUsername.length);
      setEmailChars(newEmail.length);
      setUsernameError(
        newUsername && !USERNAME_REGEX.test(newUsername)
          ? "Le nom d'utilisateur doit être de la forme nom.prenom"
          : null
      );
      setEmailError(
        newEmail && !EMAIL_REGEX.test(newEmail)
          ? "L'email doit être de la forme nom.prenom@algerietelecom.dz"
          : null
      );
      setOldPasswordChars(0);
      setNewPasswordChars(0);
      setConfirmPasswordChars(0);
    } else {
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
      } else if (name === "oldPassword") {
        trimmedValue = value.slice(0, MAX_PASSWORD_LENGTH);
        setOldPasswordChars(trimmedValue.length);
      } else if (name === "newPassword") {
        trimmedValue = value.slice(0, MAX_PASSWORD_LENGTH);
        setNewPasswordChars(trimmedValue.length);
      } else if (name === "confirmPassword") {
        trimmedValue = value.slice(0, MAX_PASSWORD_LENGTH);
        setConfirmPasswordChars(trimmedValue.length);
      }

      setUpdatedUser({ ...updatedUser, [name]: trimmedValue });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    // Check for validation errors
    if (usernameError || emailError) {
      alert("Veuillez corriger les erreurs avant de soumettre.");
      return;
    }

    // Ensure username and email are non-empty and valid
    if (!updatedUser.username || !updatedUser.email) {
      alert("Le nom d'utilisateur et l'email sont requis.");
      return;
    }

    if (!USERNAME_REGEX.test(updatedUser.username)) {
      alert("Le nom d'utilisateur doit être de la forme nom.prenom.");
      return;
    }

    if (!EMAIL_REGEX.test(updatedUser.email)) {
      alert("L'email doit être de la forme nom.prenom@algerietelecom.dz.");
      return;
    }

    if (
      updatedUser.newPassword &&
      updatedUser.newPassword !== updatedUser.confirmPassword
    ) {
      alert("Les nouveaux mots de passe ne correspondent pas !");
      return;
    }

    const updateData = {
      userId: updatedUser.userId || user?.id,
      username: updatedUser.username,
      email: updatedUser.email,
      role: updatedUser.role,
    };

    if (updatedUser.newPassword) {
      updateData.oldPassword = updatedUser.oldPassword;
      updateData.password = updatedUser.newPassword;
    }

    try {
      console.log("📩 Update user request payload:", updateData);
      const response = await axios.post(
        `${getApiUrl()}/update-user`,
        updateData,
        { withCredentials: true }
      );

      if (response.data.success) {
        alert("Utilisateur mis à jour avec succès !");
        if (!updatedUser.userId || updatedUser.userId === user?.id) {
          Cookies.set("user", JSON.stringify(response.data.user));
          setUser(response.data.user);
        }
        const usersResponse = await axios.get(`${getApiUrl()}/users`, {
          withCredentials: true,
        });
        setAllUsers(usersResponse.data || []);
        setUpdatedUser({
          userId: user?.id || "",
          username: user?.username || "",
          email: user?.email || "",
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
          role: user?.role || "USER",
        });
        setUsernameChars(user?.username?.length || 0);
        setEmailChars(user?.email?.length || 0);
        setOldPasswordChars(0);
        setNewPasswordChars(0);
        setConfirmPasswordChars(0);
        setUsernameError(null);
        setEmailError(null);
      } else {
        alert(response.data.message || "Erreur lors de la mise à jour.");
      }
    } catch (error) {
      console.error("Error updating user:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      if (error.response?.status === 400) {
        alert(
          "Échec de la mise à jour : " +
            (error.response.data.message || "Champs invalides")
        );
      } else if (error.response?.status === 500) {
        alert(
          "Échec de la mise à jour : Nom d’utilisateur ou email déjà utilisé. Veuillez en choisir un autre."
        );
      } else {
        alert(
          "Une erreur est survenue lors de la mise à jour. Veuillez réessayer."
        );
      }
    }
  };

  const handleDelete = async () => {
    if (!updatedUser.userId || updatedUser.userId === user?.id) {
      alert(
        "Impossible de supprimer votre propre compte ou aucun utilisateur sélectionné."
      );
      return;
    }

    if (
      window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")
    ) {
      try {
        const response = await axios.post(
          `${getApiUrl()}/delete-user`,
          { userId: updatedUser.userId },
          { withCredentials: true }
        );

        if (response.data.success) {
          alert("Utilisateur supprimé avec succès !");
          const usersResponse = await axios.get(`${getApiUrl()}/users`, {
            withCredentials: true,
          });
          setAllUsers(usersResponse.data || []);
          setUpdatedUser({
            userId: user?.id || "",
            username: user?.username || "",
            email: user?.email || "",
            oldPassword: "",
            newPassword: "",
            confirmPassword: "",
            role: user?.role || "USER",
          });
          setUsernameChars(user?.username?.length || 0);
          setEmailChars(user?.email?.length || 0);
          setOldPasswordChars(0);
          setNewPasswordChars(0);
          setConfirmPasswordChars(0);
          setUsernameError(null);
          setEmailError(null);
        } else {
          alert(response.data.message || "Erreur lors de la suppression.");
        }
      } catch (error) {
        console.error("Error deleting user:", {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
        });
        alert(
          "Une erreur est survenue lors de la suppression. Veuillez réessayer."
        );
      }
    }
  };

  return (
    <div className="settings-frame">
      <div className="settings-container">
        <h2 className="settings-title">Paramètres du compte</h2>

        <form className="settings-form" onSubmit={handleUpdate}>
          <label>Sélectionner l'utilisateur</label>
          <select
            name="userId"
            className="settings-input"
            value={updatedUser.userId}
            onChange={handleChange}
          >
            <option value={user?.id || ""}>Moi ({user?.username})</option>
            {allUsers
              .filter((u) => u.id !== user?.id)
              .map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.email}) - {u.role}
                </option>
              ))}
          </select>

          <label>Nom d'utilisateur</label>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="text"
                name="username"
                className="settings-input"
                value={updatedUser.username}
                onChange={handleChange}
                required
                maxLength={MAX_USERNAME_LENGTH}
                placeholder="Nom d'utilisateur (nom.prenom)"
              />
              <FaUser className="icon" />
            </div>
            {usernameError && <p className="error-message">{usernameError}</p>}
          
          </div>

          <label>E-mail</label>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="email"
                name="email"
                className="settings-input"
                value={updatedUser.email}
                onChange={handleChange}
                required
                maxLength={MAX_EMAIL_LENGTH}
                placeholder="E-mail (nom.prenom@algerietelecom.dz)"
              />
              <FaEnvelope className="icon" />
            </div>
            {emailError && <p className="error-message">{emailError}</p>}
         
          </div>

          <label>Rôle</label>
          <select
            name="role"
            className="settings-input"
            value={updatedUser.role}
            onChange={handleChange}
          >
            <option value="USER">Utilisateur</option>
            <option value="PDG">PDG</option>
            <option value="ADMIN">Administrateur</option>
          </select>

          <h3 className="settings-subtitle">Mot de passe</h3>

          <label>Ancien mot de passe</label>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="password"
                name="oldPassword"
                className="settings-input"
                value={updatedUser.oldPassword}
                onChange={handleChange}
                maxLength={MAX_PASSWORD_LENGTH}
                placeholder="Ancien mot de passe"
              />
              <FaLock className="icon" />
            </div>
          
          </div>

          <label>Nouveau mot de passe</label>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="password"
                name="newPassword"
                className="settings-input"
                value={updatedUser.newPassword}
                onChange={handleChange}
                maxLength={MAX_PASSWORD_LENGTH}
                placeholder="Nouveau mot de passe"
              />
              <FaLock className="icon" />
            </div>
           
          </div>

          <label>Confirmez le mot de passe</label>
          <div className="input-box">
            <div className="input-wrapper">
              <input
                type="password"
                name="confirmPassword"
                className="settings-input"
                value={updatedUser.confirmPassword}
                onChange={handleChange}
                maxLength={MAX_PASSWORD_LENGTH}
                placeholder="Confirmez le mot de passe"
              />
              <FaLock className="icon" />
            </div>
        
          </div>

          <button type="submit" className="settings-button update-button">
            Mise à jour
          </button>
          {updatedUser.userId && updatedUser.userId !== user?.id && (
            <button
              type="button"
              className="settings-button delete-button"
              onClick={handleDelete}
            >
              Supprimer l'utilisateur
            </button>
          )}
          <button
            type="button"
            className="settings-button cancel-button"
            onClick={() => navigate("/")}
          >
            Annuler
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
