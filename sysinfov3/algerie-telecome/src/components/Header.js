import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaSignOutAlt, FaHome, FaBell } from "react-icons/fa";
import "./styles.css";
import NavItem from "./NavItem";
import logo from "./assets/images/logo-algerie-telecome.png";
import twassolLogo from "./assets/images/tawassol.png";
import axios from "axios";
import Cookies from "js-cookie";
import Modal from "react-modal";

// Set the app root for accessibility with react-modal
Modal.setAppElement("#root");

const Header = ({ user: propUser, setUser: setPropUser }) => {
  const [user, setUser] = useState(propUser);
  const [showMenu, setShowMenu] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [messages, setMessages] = useState([]);
  const [allNotifications, setAllNotifications] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  const navigate = useNavigate();

  const getApiUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:5000"
      : process.env.REACT_APP_API_URL ||
        "http://myalgerieproject.ddns.net:5000";

  const getRegisterUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:4001/register"
      : "http://myalgerieproject.ddns.net:4001/register";

  useEffect(() => {
    console.log("Checking authentication...");
    axios
      .get(`${getApiUrl()}/checkAuth`, {
        withCredentials: true,
      })
      .then((response) => {
        console.log("checkAuth response:", response.data);
        if (response.data.user) {
          setUser(response.data.user);
          setPropUser(response.data.user);
          console.log("User set:", response.data.user);
        } else {
          console.log("No user found in response");
          setUser(null);
          setPropUser(null);
        }
      })
      .catch((error) => {
        console.error(
          "Auth check failed:",
          error.response?.data || error.message
        );
        alert("Failed to verify authentication. Please log in again.");
        setUser(null);
        setPropUser(null);
      });
  }, [setPropUser]);

  useEffect(() => {
    if (user?.role === "PDG") {
      const fetchUnreadMessages = () => {
        axios
          .get(`${getApiUrl()}/messages`, {
            withCredentials: true,
          })
          .then((response) => {
            setMessages(response.data || []);
            const unreadMessages = response.data.filter((msg) => !msg.read);
            setUnreadCount(unreadMessages.length);
          })
          .catch((error) => {
            console.error(
              "Error fetching messages:",
              error.response?.data || error.message
            );
          });
      };

      fetchUnreadMessages();
      const interval = setInterval(fetchUnreadMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = () => {
    console.log("Fetching all notifications...");
    axios
      .get(`${getApiUrl()}/hse/all-reports`, {
        withCredentials: true,
      })
      .then((response) => {
        console.log("Fetch all notifications response:", response.data);
        const allNotifications = response.data || [];
        setAllNotifications(allNotifications);
        const unreadCount = allNotifications.filter(
          (notif) => !notif.read
        ).length;
        setUnreadNotificationCount(unreadCount);
      })
      .catch((error) => {
        console.error("Error fetching notifications:", error);
      });
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    axios
      .post(`${getApiUrl()}/logout`, {}, { withCredentials: true })
      .then(() => {
        setUser(null);
        setPropUser(null);
        Cookies.remove("user");
        alert("Logged out successfully!");
        window.location.href = getRegisterUrl();
      })
      .catch((error) => {
        console.error("Logout failed:", error.response?.data || error.message);
        alert("Failed to log out. Please try again.");
      });
  };

  const handleOpenMessages = () => {
    setShowMessages(!showMessages);
    if (!showMessages) {
      axios
        .post(
          `${getApiUrl()}/messages/markAsRead`,
          {},
          { withCredentials: true }
        )
        .then(() => fetchUnreadMessages())
        .catch((error) => {
          console.error(
            "Error marking messages as read:",
            error.response?.data || error.message
          );
          alert("Failed to mark messages as read. Please try again.");
        });
    }
  };

  const handleOpenNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      console.log("Marking all notifications as read on open");
      axios
        .post(
          `${getApiUrl()}/hse/mark-all-reports-as-read`,
          {},
          { withCredentials: true }
        )
        .then((response) => {
          console.log("Marked as read response:", response.data);
          setUnreadNotificationCount(0);
          fetchNotifications();
        })
        .catch((error) => {
          console.error(
            "Error marking all notifications as read:",
            error.response?.data || error.message
          );
        });
    }
  };

  const handleViewNotification = (notification) => {
    console.log("Attempting to view notification:", notification);
    if (!notification || !notification.id || isNaN(notification.id)) {
      console.error(
        "Invalid notification object or missing/invalid ID:",
        notification
      );
      alert("Invalid notification. Please try again.");
      return;
    }

    console.log(
      "API URL for marking as read:",
      `${getApiUrl()}/hse/mark-report-as-read/${notification.id}`
    );
    setSelectedNotification(notification);
    setShowNotifications(false);

    axios
      .post(
        `${getApiUrl()}/hse/mark-report-as-read/${notification.id}`,
        {},
        { withCredentials: true }
      )
      .then((response) => {
        console.log(
          `Marked notification ${notification.id} as read:`,
          response.data
        );
        setTimeout(() => {
          fetchNotifications();
        }, 500);
      })
      .catch((error) => {
        console.error("Error marking notification as read:", {
          message: error.message,
          response: error.response?.data || "No response data",
          status: error.response?.status,
        });
        if (error.response?.status === 404) {
          console.log(
            "Notification not found in database, proceeding to show modal."
          );
        }
      });
  };

  const fetchUnreadMessages = () => {
    axios
      .get(`${getApiUrl()}/messages`, {
        withCredentials: true,
      })
      .then((response) => {
        setMessages(response.data || []);
        setUnreadCount(response.data.filter((msg) => !msg.read).length);
      })
      .catch((error) => {
        console.error(
          "Error fetching messages:",
          error.response?.data || error.message
        );
        alert("Failed to fetch messages. Please try again later.");
      });
  };

  const closeMessageModal = () => {
    setSelectedMessage(null);
  };

  const closeNotificationModal = () => {
    setSelectedNotification(null);
  };

  // Helper function to handle menu item clicks and close the menu
  const handleMenuItemClick = (action) => {
    action();
    setShowMenu(false);
  };

  return (
    <header>
      <img
        src={logo}
        alt="Logo D'Algérie Télécom"
        className="header-logo-left"
      />
      <nav>
        <div className="home-icon" onClick={() => navigate("/")}>
          <FaHome size={24} title="Accueil" />
        </div>
        <NavItem title="Accueil" />
        <NavItem title="Actualité" />
        <NavItem title="Ressources et documentation" />
        <NavItem title="Vie au travail" />
      </nav>
      {user && (
        <div className="user-section">
          {user.role === "PDG" && (
            <>
              <div className="message-icon" onClick={handleOpenMessages}>
                <FaEnvelope size={24} />
                {unreadCount > 0 && (
                  <span className="msg-count">{unreadCount}</span>
                )}
                {showMessages && (
                  <div className="messages-dropdown">
                    {messages.length > 0 ? (
                      <div className="messages-container">
                        {messages.slice(0, 3).map((msg, index) => (
                          <div
                            key={index}
                            className="message-item"
                            onClick={() => {
                              setSelectedMessage(msg);
                              setShowMessages(false);
                            }}
                          >
                            <h3>{msg.departement}</h3>
                            <p>
                              <strong>Sujet:</strong> {msg.sujet}
                            </p>
                          </div>
                        ))}
                        <button
                          className="all-messages-btn"
                          onClick={() => navigate("/all-messages")}
                        >
                          Tous les messages
                        </button>
                      </div>
                    ) : (
                      <p>No messages</p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
          <div className="message-icon" onClick={handleOpenNotifications}>
            <FaBell size={24} />
            {unreadNotificationCount > 0 && (
              <span className="msg-count">{unreadNotificationCount}</span>
            )}
            {showNotifications && (
              <div className="messages-dropdown">
                {allNotifications.length > 0 ? (
                  <div className="messages-container">
                    {allNotifications.map((notif, index) => (
                      <div
                        key={index}
                        className="message-item"
                        onClick={() => handleViewNotification(notif)}
                      >
                        <h3>{notif.type || "Signalement"}</h3>
                        <p>
                          <strong>Lieu:</strong> {notif.lieu || "Non spécifié"}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No notifications</p>
                )}
              </div>
            )}
          </div>
          <div className="logout-section">
            <FaSignOutAlt
              size={24}
              className="logout-icon"
              onClick={handleLogout}
              title="Déconnexion"
            />
          </div>
          {user.role === "ADMIN" && (
            <div className="user-menu">
              <img
                src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
                alt="User Account"
                className="account-icon"
                onClick={() => setShowMenu(!showMenu)}
              />
              {showMenu && (
                <div
                  className="menu-dropdown"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                    padding: "10px",
                  }}
                >
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => navigate("/settings"))
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Paramètres
                  </button>
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => {
                        window.location.href = getRegisterUrl();
                      })
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Ajouter Utilisateur
                  </button>
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => navigate("/edit-actualites"))
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Edit Actualités
                  </button>
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => navigate("/hse-admin"))
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Gestion HSE
                  </button>
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => navigate("/ethique-admin"))
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Gérer Code d'Éthique
                  </button>
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => navigate("/cond-admn"))
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Appels A Candidature
                  </button>
                  <button
                    onClick={() =>
                      handleMenuItemClick(() => navigate("/all-reports"))
                    }
                    style={{
                      padding: "8px 12px",
                      width: "100%",
                      textAlign: "left",
                    }}
                  >
                    Liste des Signalements
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      <img
        src={twassolLogo}
        alt="Tawassol Logo"
        className="header-logo-right"
      />
      <Modal
        isOpen={!!selectedMessage}
        onRequestClose={closeMessageModal}
        className="message-modal-content"
        overlayClassName="message-modal-overlay"
        contentLabel="Message Details"
      >
        {selectedMessage && (
          <div className="message-modal-body">
            <h2>Détails du message</h2>
            <div className="message-modal-details">
              <p>
                <strong>Nom:</strong> {selectedMessage.nom}
              </p>
              <p>
                <strong>Prénom:</strong> {selectedMessage.prenom}
              </p>
              <p>
                <strong>Poste:</strong> {selectedMessage.poste}
              </p>
              <p>
                <strong>Sujet:</strong> {selectedMessage.sujet}
              </p>
              <p>
                <strong>Département:</strong> {selectedMessage.departement}
              </p>
              <p>
                <strong>Message:</strong> {selectedMessage.message}
              </p>
            </div>
            <button className="btn-close-modal" onClick={closeMessageModal}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={!!selectedNotification}
        onRequestClose={closeNotificationModal}
        className="message-modal-content"
        overlayClassName="message-modal-overlay"
        contentLabel="Notification Details"
      >
        {selectedNotification && (
          <div className="message-modal-body">
            <h2>Détails de la notification</h2>
            <div className="message-modal-details">
              <p>
                <strong>Type:</strong>{" "}
                {selectedNotification.type || "Non spécifié"}
              </p>
              <p>
                <strong>Lieu:</strong>{" "}
                {selectedNotification.lieu || "Non spécifié"}
              </p>
              <p>
                <strong>Description:</strong>{" "}
                {selectedNotification.description?.substring(0, 200) ||
                  "Aucune description"}
                {selectedNotification.description?.length > 200 && "..."}
              </p>
              {selectedNotification.photo && (
                <img
                  src={`${getApiUrl()}${selectedNotification.photo}`}
                  alt="Incident Photo"
                  className="notification-modal-photo"
                  onError={(e) => (e.target.style.display = "none")}
                />
              )}
            </div>
            <button
              className="btn-close-modal"
              onClick={closeNotificationModal}
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}
      </Modal>
    </header>
  );
};

export default Header;
