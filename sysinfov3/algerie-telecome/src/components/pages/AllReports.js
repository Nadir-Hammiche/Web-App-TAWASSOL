import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const AllReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await axios.get(`${getApiUrl()}/hse/all-reports`, {
          withCredentials: true,
        });
        setReports(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching reports:", error);
        setError("Failed to load reports. Please try again.");
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleDeleteReport = async (id) => {
    try {
      await axios.delete(`${getApiUrl()}/hse/reports/${id}`, {
        withCredentials: true,
      });
      setReports(reports.filter((report) => report.id !== id));
    } catch (error) {
      console.error("Error deleting report:", error);
      setError("Failed to delete report. Please try again.");
    }
  };

  const handleDeleteAllReports = async () => {
    if (!window.confirm("Are you sure you want to delete all reports?")) return;

    try {
      await axios.delete(`${getApiUrl()}/hse/reports`, {
        withCredentials: true,
      });
      setReports([]);
    } catch (error) {
      console.error("Error deleting all reports:", error);
      setError("Failed to delete all reports. Please try again.");
    }
  };

  if (loading) return <p>Loading reports...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (reports.length === 0) return <p>No reports available.</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>📋 All Reports</h2>
      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Type</th>
            <th>Lieu</th>
            <th>Description</th>
            <th>Photo</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id}>
              <td>{report.id}</td>
              <td>{report.type || "Non spécifié"}</td>
              <td>{report.lieu || "Non spécifié"}</td>
              <td
                style={{
                  wordWrap: "break-word",
                  whiteSpace: "pre-wrap",
                  maxWidth: "800px",
                  overflowWrap: "break-word",
                }}
              >
                {report.description || "Aucune description"}
              </td>
              <td>
                {report.photo ? (
                  <img
                    src={`${getApiUrl()}${report.photo}`}
                    alt="Incident"
                    style={{ maxWidth: "100px", maxHeight: "100px" }}
                    onError={(e) => (e.target.style.display = "none")}
                  />
                ) : (
                  "Aucune photo"
                )}
              </td>
              <td style={{ color: report.read ? "green" : "red" }}>
                {report.read ? "✅ Lu" : "❌ Non Lu"}
              </td>
              <td>
                <button
                  onClick={() => handleDeleteReport(report.id)}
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

      {reports.length > 0 && (
        <button
          onClick={handleDeleteAllReports}
          style={{
            marginTop: "20px",
            padding: "10px",
            background: "darkred",
            color: "white",
            cursor: "pointer",
          }}
        >
          🗑️ Supprimer Tous Les Signalements
        </button>
      )}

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

export default AllReports;