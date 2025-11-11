import React, { useState, useEffect } from "react";
import "../pagescss/CodeEthique.css";
import axios from "axios";

const CodeEthique = () => {
  const [sections, setSections] = useState([]);
  const [introText, setIntroText] = useState("");
  const [commitmentText, setCommitmentText] = useState("");
  const [activeSection, setActiveSection] = useState(null);

  // Determine API URL dynamically
  const getApiUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:5000"
      : process.env.REACT_APP_API_URL ||
        "http://myalgerieproject.ddns.net:5000";

  // Fetch all data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch sections
        const sectionsResponse = await axios.get(
          `${getApiUrl()}/code-ethique/sections`,
          {
            withCredentials: true,
          }
        );
        setSections(sectionsResponse.data);

        // Fetch intro text
        const introResponse = await axios.get(
          `${getApiUrl()}/code-ethique/intro`,
          {
            withCredentials: true,
          }
        );
        setIntroText(introResponse.data.content);

        // Fetch commitment text
        const commitmentResponse = await axios.get(
          `${getApiUrl()}/code-ethique/commitment`,
          {
            withCredentials: true,
          }
        );
        setCommitmentText(commitmentResponse.data.content);
      } catch (error) {
        console.error("Error fetching Code Ethique data:", error);
        alert("Failed to load data. Please try again.");
      }
    };

    fetchData();
    window.scrollTo(0, 0);
  }, []);

  const toggleSection = (sectionId) => {
    if (activeSection === sectionId) {
      setActiveSection(null);
    } else {
      setActiveSection(sectionId);
    }
  };

  return (
    <div className="code-ethique-container">
      <div className="code-ethique-header">
        <h1>Code d'Éthique d'Algérie Télécom</h1>
        <p className="subtitle">
          Notre engagement pour l'excellence et l'intégrité
        </p>
      </div>

      <div className="intro-section">
        <p>{introText || "Introduction non définie."}</p>
      </div>

      <div className="ethics-sections">
        {sections.length > 0 ? (
          sections.map((section) => (
            <div
              key={section.id}
              className={`ethics-section ${
                activeSection === section.id ? "active" : ""
              }`}
              onClick={() => toggleSection(section.id)}
            >
              <div className="section-header">
                <div className="icon-container">
                  <i className={section.icon}></i>
                </div>
                <h2>{section.title}</h2>
                <span className="toggle-icon">
                  <i
                    className={`fas ${
                      activeSection === section.id ? "fa-minus" : "fa-plus"
                    }`}
                  ></i>
                </span>
              </div>
              <div className="section-content">
                <p>{section.content}</p>
              </div>
            </div>
          ))
        ) : (
          <p>Aucune section disponible.</p>
        )}
      </div>

      <div className="commitment-section">
        <h2>Notre Engagement</h2>
        <p>{commitmentText || "Engagement non défini."}</p>
        <button className="download-btn">
          Télécharger le Code d'Éthique complet
        </button>
      </div>
    </div>
  );
};

export default CodeEthique;
