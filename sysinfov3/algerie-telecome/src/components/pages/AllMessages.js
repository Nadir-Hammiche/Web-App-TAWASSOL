// src/AllMessages.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

// Dynamically determine API URL
const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const AllMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${getApiUrl()}/messages`, { withCredentials: true }) // Updated URL
      .then((response) => {
        setMessages(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching messages:", error);
        setLoading(false);
      });
  }, []);

  // ✅ Function to delete a single message
  const handleDeleteMessage = async (id) => {
    try {
      await axios.delete(`${getApiUrl()}/messages/${id}`); // Updated URL
      setMessages(messages.filter((msg) => msg.id !== id)); // Update UI
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };

  // ✅ Function to delete all messages
  const handleDeleteAllMessages = async () => {
    if (!window.confirm("Are you sure you want to delete all messages?"))
      return;

    try {
      await axios.delete(`${getApiUrl()}/messages`); // Updated URL
      setMessages([]); // Clear UI
    } catch (error) {
      console.error("Error deleting all messages:", error);
    }
  };

  if (loading) return <p>Loading messages...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>📩 All Messages</h2>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Poste</th>
            <th>Sujet</th>
            <th>Département</th>
            <th>Message</th>
            <th>Status</th>
            <th>Actions</th> {/* New Column for Buttons */}
          </tr>
        </thead>
        <tbody>
          {messages.map((msg) => (
            <tr key={msg.id}>
              <td>{msg.id}</td>
              <td>{msg.nom}</td>
              <td>{msg.prenom}</td>
              <td>{msg.poste}</td>
              <td>{msg.sujet}</td>
              <td>{msg.departement}</td>
              <td
                style={{
                  wordWrap: "break-word",
                  whiteSpace: "pre-wrap",
                  maxWidth: "800px",
                  overflowWrap: "break-word",
                }}
              >
                {msg.message}
              </td>
              <td style={{ color: msg.read ? "green" : "red" }}>
                {msg.read ? "✅ Lu" : "❌ Non Lu"}
              </td>
              <td>
                {/* Delete Single Message Button */}
                <button
                  onClick={() => handleDeleteMessage(msg.id)}
                  style={{
                    background: "red",
                    color: "white",
                    padding: "5px",
                    cursor: "pointer",
                  }}
                >
                  🗑️ Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Delete All Messages Button */}
      {messages.length > 0 && (
        <button
          onClick={handleDeleteAllMessages}
          style={{
            marginTop: "20px",
            padding: "10px",
            background: "darkred",
            color: "white",
            cursor: "pointer",
          }}
        >
          🗑️ Supprimer Tous Les Messages
        </button>
      )}

      {/* Back Button */}
      <Link to="/">
        <button
          style={{ marginTop: "20px", padding: "10px", cursor: "pointer" }}
        >
          ⬅️ Retour A La Page Principale
        </button>
      </Link>
    </div>
  );
};

export default AllMessages;
