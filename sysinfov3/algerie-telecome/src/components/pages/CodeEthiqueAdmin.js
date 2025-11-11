import React, { useState, useEffect } from "react";
import "../pagescss/CodeEthique.css";
import axios from "axios";

const CodeEthiqueAdmin = ({ user }) => {
  const [sections, setSections] = useState([]);
  const [introText, setIntroText] = useState("");
  const [commitmentText, setCommitmentText] = useState("");
  const [activeSection, setActiveSection] = useState(null);
  const [editSection, setEditSection] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    icon: "",
  });
  const [isAdding, setIsAdding] = useState(false);
  const [editingIntro, setEditingIntro] = useState(false);
  const [editingCommitment, setEditingCommitment] = useState(false);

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
  }, []);

  const toggleSection = (sectionId) => {
    if (activeSection === sectionId) {
      setActiveSection(null);
    } else {
      setActiveSection(sectionId);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleEdit = (section) => {
    setEditSection(section.id);
    setFormData({
      title: section.title,
      content: section.content,
      icon: section.icon,
    });
  };

  const handleUpdate = async () => {
    try {
      const response = await axios.put(
        `${getApiUrl()}/code-ethique/sections/${editSection}`,
        formData,
        { withCredentials: true }
      );
      setSections(
        sections.map((section) =>
          section.id === editSection ? response.data : section
        )
      );
      setEditSection(null);
      setFormData({ title: "", content: "", icon: "" });
    } catch (error) {
      console.error("Error updating section:", error);
      alert("Failed to update section. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette section?")) {
      try {
        await axios.delete(`${getApiUrl()}/code-ethique/sections/${id}`, {
          withCredentials: true,
        });
        setSections(sections.filter((section) => section.id !== id));
      } catch (error) {
        console.error("Error deleting section:", error);
        alert("Failed to delete section. Please try again.");
      }
    }
  };

  const handleAddNew = () => {
    setIsAdding(true);
    setFormData({
      title: "",
      content: "",
      icon: "fas fa-info-circle",
    });
  };

  const handleSaveNew = async () => {
    try {
      const response = await axios.post(
        `${getApiUrl()}/code-ethique/sections`,
        formData,
        { withCredentials: true }
      );
      setSections([...sections, response.data]);
      setIsAdding(false);
      setFormData({ title: "", content: "", icon: "" });
    } catch (error) {
      console.error("Error adding new section:", error);
      alert("Failed to add new section. Please try again.");
    }
  };

  const handleCancelEdit = () => {
    setEditSection(null);
    setIsAdding(false);
    setFormData({ title: "", content: "", icon: "" });
  };

  // Drag-and-drop functionality
  const [draggedItem, setDraggedItem] = useState(null);

  const handleDragStart = (e, sectionId) => {
    setDraggedItem(sectionId);
  };

  const handleDragOver = (e, targetId) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === targetId) return;

    const draggedIndex = sections.findIndex(
      (section) => section.id === draggedItem
    );
    const targetIndex = sections.findIndex(
      (section) => section.id === targetId
    );

    if (draggedIndex !== targetIndex) {
      const newSections = [...sections];
      const draggedSection = newSections[draggedIndex];
      newSections.splice(draggedIndex, 1);
      newSections.splice(targetIndex, 0, draggedSection);
      setSections(newSections);
    }
  };

  const handleDragEnd = async () => {
    try {
      await axios.put(
        `${getApiUrl()}/code-ethique/sections/reorder`,
        { sections },
        { withCredentials: true }
      );
      setDraggedItem(null);
    } catch (error) {
      console.error("Error reordering sections:", error);
      alert("Failed to reorder sections. Please try again.");
    }
  };

  const handleSaveIntro = async () => {
    try {
      const response = await axios.post(
        `${getApiUrl()}/code-ethique/intro`,
        { content: introText },
        { withCredentials: true }
      );
      setIntroText(response.data.content);
      setEditingIntro(false);
    } catch (error) {
      console.error("Error saving intro:", error);
      alert("Failed to save intro text. Please try again.");
    }
  };

  const handleSaveCommitment = async () => {
    try {
      const response = await axios.post(
        `${getApiUrl()}/code-ethique/commitment`,
        { content: commitmentText },
        { withCredentials: true }
      );
      setCommitmentText(response.data.content);
      setEditingCommitment(false);
    } catch (error) {
      console.error("Error saving commitment:", error);
      alert("Failed to save commitment text. Please try again.");
    }
  };

  const iconOptions = [
    "fas fa-comment-dots",
    "fas fa-star",
    "fas fa-handshake",
    "fas fa-users",
    "fas fa-user-friends",
    "fas fa-leaf",
    "fas fa-lock",
    "fas fa-check-circle",
    "fas fa-info-circle",
    "fas fa-shield-alt",
    "fas fa-balance-scale",
    "fas fa-award",
    "fas fa-lightbulb",
    "fas fa-chart-line",
    "fas fa-heart",
    "fas fa-globe",
  ];

  return (
    <div className="code-ethique-admin-container">
      {/* Add Section Button */}
      <button className="add-section-btn" onClick={handleAddNew}>
        <i className="fas fa-plus"></i> Ajouter une section
      </button>

      {/* Intro Section */}
      <div className="intro-section">
        {!editingIntro ? (
          <div className="edit-controls">
            <button onClick={() => setEditingIntro(true)}>
              <i className="fas fa-edit"></i> Modifier Introduction
            </button>
          </div>
        ) : (
          <div className="edit-intro-form">
            <textarea
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
              rows="4"
            />
            <div className="form-actions">
              <button onClick={handleSaveIntro}>Sauvegarder</button>
              <button
                onClick={() => {
                  setEditingIntro(false);
                  // Fetch the original intro text again if canceled
                  axios
                    .get(`${getApiUrl()}/code-ethique/intro`, {
                      withCredentials: true,
                    })
                    .then((response) => setIntroText(response.data.content))
                    .catch((error) =>
                      console.error("Error reverting intro:", error)
                    );
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add New Section Form */}
      {isAdding && (
        <div className="section-form">
          <h3>Ajouter une nouvelle section</h3>
          <div className="form-group">
            <label>Titre:</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Titre de la section"
            />
          </div>
          <div className="form-group">
            <label>Contenu:</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              placeholder="Contenu de la section"
              rows="4"
            />
          </div>
          <div className="form-group">
            <label>Icône:</label>
            <div className="icon-selector">
              {iconOptions.map((icon, index) => (
                <div
                  key={index}
                  className={`icon-option ${
                    formData.icon === icon ? "selected" : ""
                  }`}
                  onClick={() => setFormData({ ...formData, icon: icon })}
                >
                  <i className={icon}></i>
                </div>
              ))}
            </div>
          </div>
          <div className="form-actions">
            <button onClick={handleSaveNew}>Sauvegarder</button>
            <button onClick={handleCancelEdit}>Annuler</button>
          </div>
        </div>
      )}

      {/* Sections List */}
      <div className="ethics-sections">
        {sections.length > 0 ? (
          sections.map((section) => (
            <div
              key={section.id}
              className={`ethics-section ${
                activeSection === section.id ? "active" : ""
              } edit-mode`}
              onClick={() => toggleSection(section.id)}
              draggable
              onDragStart={(e) => handleDragStart(e, section.id)}
              onDragOver={(e) => handleDragOver(e, section.id)}
              onDragEnd={handleDragEnd}
            >
              {editSection !== section.id && (
                <div
                  className="admin-section-controls"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(section)}
                  >
                    <i className="fas fa-edit"></i>
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(section.id)}
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                  <div className="drag-handle">
                    <i className="fas fa-grip-lines"></i>
                  </div>
                </div>
              )}

              {editSection === section.id ? (
                <div
                  className="section-form"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="form-group">
                    <label>Titre:</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Contenu:</label>
                    <textarea
                      name="content"
                      value={formData.content}
                      onChange={handleInputChange}
                      rows="4"
                    />
                  </div>
                  <div className="form-group">
                    <label>Icône:</label>
                    <div className="icon-selector">
                      {iconOptions.map((icon, index) => (
                        <div
                          key={index}
                          className={`icon-option ${
                            formData.icon === icon ? "selected" : ""
                          }`}
                          onClick={() =>
                            setFormData({ ...formData, icon: icon })
                          }
                        >
                          <i className={icon}></i>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="form-actions">
                    <button onClick={handleUpdate}>Mettre à jour</button>
                    <button onClick={handleCancelEdit}>Annuler</button>
                  </div>
                </div>
              ) : (
                <>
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
                </>
              )}
            </div>
          ))
        ) : (
          <p>Aucune section disponible. Veuillez en ajouter une.</p>
        )}
      </div>

      {/* Commitment Section */}
      <div className="commitment-section">
        {!editingCommitment ? (
          <div className="edit-controls">
            <button onClick={() => setEditingCommitment(true)}>
              <i className="fas fa-edit"></i> Modifier Engagement
            </button>
          </div>
        ) : (
          <div className="edit-commitment-form">
            <textarea
              value={commitmentText}
              onChange={(e) => setCommitmentText(e.target.value)}
              rows="4"
            />
            <div className="form-actions">
              <button onClick={handleSaveCommitment}>Sauvegarder</button>
              <button
                onClick={() => {
                  setEditingCommitment(false);
                  // Fetch the original commitment text again if canceled
                  axios
                    .get(`${getApiUrl()}/code-ethique/commitment`, {
                      withCredentials: true,
                    })
                    .then((response) =>
                      setCommitmentText(response.data.content)
                    )
                    .catch((error) =>
                      console.error("Error reverting commitment:", error)
                    );
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeEthiqueAdmin;
