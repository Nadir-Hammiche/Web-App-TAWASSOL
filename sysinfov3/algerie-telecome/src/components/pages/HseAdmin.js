import React, { useState, useEffect } from "react";
import axios from "axios";
import styles from "../pagescss/HSEadmin.module.css";

const HSEAdmin = () => {
  const [stats, setStats] = useState({
    joursSansAccident: 0,
    formationsRealisees: 0,
    exercicesSecurite: 0,
    certificationsObtenues: 0,
  });
  const [actualites, setActualites] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [videos, setVideos] = useState([]);
  const [alerteMessage, setAlerteMessage] = useState("");
  const [currentSection, setCurrentSection] = useState("dashboard");
  const [editingId, setEditingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  // Character counts for text fields
  const [alerteChars, setAlerteChars] = useState(0);
  const [actualiteTitreChars, setActualiteTitreChars] = useState(0);
  const [actualiteDescChars, setActualiteDescChars] = useState(0);
  const [documentTitreChars, setDocumentTitreChars] = useState(0);
  const [videoTitreChars, setVideoTitreChars] = useState(0);

  // Character limits
  const MAX_ALERTE_LENGTH = 200;
  const MAX_TITRE_LENGTH = 100;
  const MAX_DESCRIPTION_LENGTH = 1000;
  const MAX_STATS_VALUE = 9999;

  const getApiUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:5000"
      : "http://myalgerieproject.ddns.net:5000";

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, alertsRes, actualitesRes, documentsRes, videosRes] =
        await Promise.all([
          axios.get(`${getApiUrl()}/hse/stats`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/alerts`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/actualites`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/documents`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/videos`, { withCredentials: true }),
        ]);
      setStats({
        joursSansAccident: statsRes.data.jours_sans_accident || 0,
        formationsRealisees: statsRes.data.formations_realisees || 0,
        exercicesSecurite: statsRes.data.exercices_securite || 0,
        certificationsObtenues: statsRes.data.certifications_obtenues || 0,
      });
      setAlerteMessage(alertsRes.data.message || "");
      setAlerteChars((alertsRes.data.message || "").length);
      setActualites(actualitesRes.data || []);
      setDocuments(documentsRes.data || []);
      setVideos(videosRes.data || []);
    } catch (error) {
      console.error("Error fetching HSE data:", error);
      alert("Échec de la récupération des données. Veuillez réessayer.");
    }
  };

  const emptyActualite = {
    id: null,
    date: "",
    titre: "",
    description: "",
    image: "",
  };
  const emptyDocument = { id: null, titre: "", lien: "" };
  const emptyVideo = { id: null, titre: "", lien: "" };

  const [tempActualite, setTempActualite] = useState(emptyActualite);
  const [tempDocument, setTempDocument] = useState(emptyDocument);
  const [tempVideo, setTempVideo] = useState(emptyVideo);
  const [tempStats, setTempStats] = useState({ ...stats });
  const [tempAlerte, setTempAlerte] = useState(alerteMessage);

  // Helper function to convert any date format to YYYY-MM-DD for <input type="date" />
  const formatDateForInput = (dateStr) => {
    if (!dateStr || dateStr === "") return "";
    let date;
    const ddMmYyyyMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (ddMmYyyyMatch) {
      const [, day, month, year] = ddMmYyyyMatch;
      date = new Date(
        `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      );
    } else {
      date = new Date(dateStr);
    }
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  };

  // Helper function to convert YYYY-MM-DD to DD/MM/YYYY for backend
  const formatDateForBackend = (dateStr) => {
    if (!dateStr || dateStr === "") return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  // Helper function to display date in French style (D/M/Y)
  const formatDateForDisplay = (dateStr) => {
    if (!dateStr || dateStr === "") return "";
    const [year, month, day] = dateStr.split("-");
    return `${parseInt(day)}/${parseInt(month)}/${year}`;
  };

  // CRUD Functions
  const handleSaveStats = async () => {
    try {
      await axios.post(
        `${getApiUrl()}/hse/stats`,
        {
          jours_sans_accident: tempStats.joursSansAccident,
          formations_realisees: tempStats.formationsRealisees,
          exercices_securite: tempStats.exercicesSecurite,
          certifications_obtenues: tempStats.certificationsObtenues,
        },
        { withCredentials: true }
      );
      setStats({ ...tempStats });
      alert("Statistiques mises à jour avec succès !");
    } catch (error) {
      console.error("Error saving stats:", error);
      alert("Échec de l'enregistrement des statistiques.");
    }
  };

  const handleSaveAlerte = async () => {
    try {
      await axios.post(
        `${getApiUrl()}/hse/alerts`,
        { message: tempAlerte },
        { withCredentials: true }
      );
      setAlerteMessage(tempAlerte);
      alert("Alerte mise à jour avec succès !");
    } catch (error) {
      console.error("Error saving alert:", error);
      alert("Échec de l'enregistrement de l'alerte.");
    }
  };

  const handleEditActualite = (id) => {
    setEditingId(id);
    const actualiteToEdit = actualites.find((item) => item.id === id);
    setTempActualite({ ...actualiteToEdit });
    setActualiteTitreChars(actualiteToEdit.titre.length);
    setActualiteDescChars(actualiteToEdit.description.length);
  };

  const handleSaveActualite = async (e) => {
    e.preventDefault();
    console.log("Saving actualite:", tempActualite);
    const formData = new FormData();
    formData.append("date", tempActualite.date);
    formData.append("titre", tempActualite.titre);
    formData.append("description", tempActualite.description);
    if (tempActualite.imageFile) {
      formData.append("image", tempActualite.imageFile);
    }
    if (!isAdding) {
      formData.append("id", tempActualite.id);
    }

    try {
      let res;
      if (isAdding) {
        console.log("Sending POST request for new actualite...");
        res = await axios.post(`${getApiUrl()}/hse/actualites`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setActualites([...actualites, res.data.actualite]);
      } else {
        console.log("Sending PUT request to update actualite...");
        res = await axios.put(`${getApiUrl()}/hse/actualites`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setActualites(
          actualites.map((item) =>
            item.id === editingId ? res.data.actualite : item
          )
        );
      }
      setEditingId(null);
      setIsAdding(false);
      setTempActualite(emptyActualite);
      setActualiteTitreChars(0);
      setActualiteDescChars(0);
      fetchData();
      alert("Actualité enregistrée avec succès !");
    } catch (error) {
      console.error("Error saving actualite:", error);
      alert(
        "Échec de l'enregistrement de l'actualité : " +
          (error.response?.data?.error || error.message)
      );
    }
  };

  const handleDeleteActualite = async (id) => {
    try {
      await axios.delete(`${getApiUrl()}/hse/actualites/${id}`, {
        withCredentials: true,
      });
      setActualites(actualites.filter((item) => item.id !== id));
      alert("Actualité supprimée avec succès !");
    } catch (error) {
      console.error("Error deleting actualite:", error);
      alert("Échec de la suppression de l'actualité.");
    }
  };

  const handleAddActualite = () => {
    setIsAdding(true);
    setTempActualite(emptyActualite);
    setActualiteTitreChars(0);
    setActualiteDescChars(0);
  };

  const handleEditDocument = (id) => {
    setEditingId(id);
    const documentToEdit = documents.find((item) => item.id === id);
    setTempDocument({ ...documentToEdit });
    setDocumentTitreChars(documentToEdit.titre.length);
  };

  const handleSaveDocument = async (e) => {
    e.preventDefault();
    console.log("Saving document:", tempDocument);
    const formData = new FormData();
    formData.append("titre", tempDocument.titre);
    if (tempDocument.file) {
      formData.append("file", tempDocument.file);
    }
    if (!isAdding) {
      formData.append("id", tempDocument.id);
    }

    try {
      let res;
      if (isAdding) {
        console.log("Sending POST request for new document...");
        res = await axios.post(`${getApiUrl()}/hse/documents`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setDocuments([...documents, res.data.document]);
      } else {
        console.log("Sending PUT request to update document...");
        res = await axios.put(`${getApiUrl()}/hse/documents`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setDocuments(
          documents.map((item) =>
            item.id === editingId ? res.data.document : item
          )
        );
      }
      setEditingId(null);
      setIsAdding(false);
      setTempDocument(emptyDocument);
      setDocumentTitreChars(0);
      fetchData();
      alert("Document enregistré avec succès !");
    } catch (error) {
      console.error("Error saving document:", error);
      alert(
        "Échec de l'enregistrement du document : " +
          (error.response?.data?.error || error.message)
      );
    }
  };

  const handleDeleteDocument = async (id) => {
    try {
      await axios.delete(`${getApiUrl()}/hse/documents/${id}`, {
        withCredentials: true,
      });
      setDocuments(documents.filter((item) => item.id !== id));
      alert("Document supprimé avec succès !");
    } catch (error) {
      console.error("Error deleting document:", error);
      alert("Échec de la suppression du document.");
    }
  };

  const handleAddDocument = () => {
    setIsAdding(true);
    setTempDocument(emptyDocument);
    setDocumentTitreChars(0);
  };

  const handleEditVideo = (id) => {
    setEditingId(id);
    const videoToEdit = videos.find((item) => item.id === id);
    setTempVideo({ ...videoToEdit });
    setVideoTitreChars(videoToEdit.titre.length);
  };

  const handleSaveVideo = async (e) => {
    e.preventDefault();
    console.log("Saving video:", tempVideo);
    const formData = new FormData();
    formData.append("titre", tempVideo.titre);
    if (tempVideo.file) {
      formData.append("file", tempVideo.file);
    }
    if (!isAdding) {
      formData.append("id", tempVideo.id);
    }

    try {
      let res;
      if (isAdding) {
        console.log("Sending POST request for new video...");
        res = await axios.post(`${getApiUrl()}/hse/videos`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setVideos([...videos, res.data.video]);
      } else {
        console.log("Sending PUT request to update video...");
        res = await axios.put(`${getApiUrl()}/hse/videos`, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        });
        setVideos(
          videos.map((item) => (item.id === editingId ? res.data.video : item))
        );
      }
      setEditingId(null);
      setIsAdding(false);
      setTempVideo(emptyVideo);
      setVideoTitreChars(0);
      fetchData();
      alert("Vidéo enregistrée avec succès !");
    } catch (error) {
      console.error("Error saving video:", error);
      alert(
        "Échec de l'enregistrement de la vidéo : " +
          (error.response?.data?.error || error.message)
      );
    }
  };

  const handleDeleteVideo = async (id) => {
    try {
      await axios.delete(`${getApiUrl()}/hse/videos/${id}`, {
        withCredentials: true,
      });
      setVideos(videos.filter((item) => item.id !== id));
      alert("Vidéo supprimée avec succès !");
    } catch (error) {
      console.error("Error deleting video:", error);
      alert("Échec de la suppression de la vidéo.");
    }
  };

  const handleAddVideo = () => {
    setIsAdding(true);
    setTempVideo(emptyVideo);
    setVideoTitreChars(0);
  };

  return (
    <div className={styles.hseAdminContainer}>
      <div className={styles.adminHeader}>
        <h1>Panneau d'administration HSE</h1>
      </div>

      <div className={styles.adminNavigation}>
        <button
          className={`${currentSection === "dashboard" ? styles.active : ""}`}
          onClick={() => setCurrentSection("dashboard")}
        >
          <i className="fas fa-tachometer-alt"></i> Tableau de bord
        </button>
        <button
          className={`${currentSection === "stats" ? styles.active : ""}`}
          onClick={() => {
            setCurrentSection("stats");
            setTempStats({ ...stats });
          }}
        >
          <i className="fas fa-chart-bar"></i> Statistiques
        </button>
        <button
          className={`${currentSection === "alerte" ? styles.active : ""}`}
          onClick={() => {
            setCurrentSection("alerte");
            setTempAlerte(alerteMessage);
            
          }}
        >
          <i className="fas fa-exclamation-triangle"></i> Alerte
        </button>
        <button
          className={`${currentSection === "actualites" ? styles.active : ""}`}
          onClick={() => setCurrentSection("actualites")}
        >
          <i className="fas fa-newspaper"></i> Actualités
        </button>
        <button
          className={`${currentSection === "documents" ? styles.active : ""}`}
          onClick={() => setCurrentSection("documents")}
        >
          <i className="fas fa-file-alt"></i> Documents
        </button>
        <button
          className={`${currentSection === "videos" ? styles.active : ""}`}
          onClick={() => setCurrentSection("videos")}
        >
          <i className="fas fa-video"></i> Vidéos
        </button>
      </div>

      <div className={styles.adminContent}>
        {currentSection === "dashboard" && (
          <div className={styles.dashboardSection}>
            <h2>Résumé du contenu HSE</h2>
            <div className={styles.dashboardWidgets}>
              <div className={styles.widget}>
                <div className={styles.widgetIcon}>
                  <i className="fas fa-newspaper"></i>
                </div>
                <div className={styles.widgetContent}>
                  <h3>{actualites.length}</h3>
                  <p>Actualités</p>
                </div>
              </div>
              <div className={styles.widget}>
                <div className={styles.widgetIcon}>
                  <i className="fas fa-file-alt"></i>
                </div>
                <div className={styles.widgetContent}>
                  <h3>{documents.length}</h3>
                  <p>Documents</p>
                </div>
              </div>
              <div className={styles.widget}>
                <div className={styles.widgetIcon}>
                  <i className="fas fa-video"></i>
                </div>
                <div className={styles.widgetContent}>
                  <h3>{videos.length}</h3>
                  <p>Vidéos</p>
                </div>
              </div>
              <div className={styles.widget}>
                <div className={styles.widgetIcon}>
                  <i className="fas fa-calendar-check"></i>
                </div>
                <div className={styles.widgetContent}>
                  <h3>{stats.joursSansAccident}</h3>
                  <p>Jours sans accident</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentSection === "stats" && (
          <div className={styles.statsSection}>
            <h2>Modifier les statistiques</h2>
            <div className={styles.editForm}>
              <div className={styles.formGroup}>
                <label>Jours sans accident</label>
                <input
                  type="number"
                  value={tempStats.joursSansAccident}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 0;
                    setTempStats({
                      ...tempStats,
                      joursSansAccident: Math.min(
                        Math.max(0, value),
                        MAX_STATS_VALUE
                      ),
                    });
                  }}
                  min="0"
                  max={MAX_STATS_VALUE}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Formations réalisées</label>
                <input
                  type="number"
                  value={tempStats.formationsRealisees}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 0;
                    setTempStats({
                      ...tempStats,
                      formationsRealisees: Math.min(
                        Math.max(0, value),
                        MAX_STATS_VALUE
                      ),
                    });
                  }}
                  min="0"
                  max={MAX_STATS_VALUE}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Exercices de sécurité</label>
                <input
                  type="number"
                  value={tempStats.exercicesSecurite}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 0;
                    setTempStats({
                      ...tempStats,
                      exercicesSecurite: Math.min(
                        Math.max(0, value),
                        MAX_STATS_VALUE
                      ),
                    });
                  }}
                  min="0"
                  max={MAX_STATS_VALUE}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Certifications obtenues</label>
                <input
                  type="number"
                  value={tempStats.certificationsObtenues}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 0;
                    setTempStats({
                      ...tempStats,
                      certificationsObtenues: Math.min(
                        Math.max(0, value),
                        MAX_STATS_VALUE
                      ),
                    });
                  }}
                  min="0"
                  max={MAX_STATS_VALUE}
                />
              </div>
              <div className={styles.formActions}>
                <button className={styles.btnSave} onClick={handleSaveStats}>
                  <i className="fas fa-save"></i> Enregistrer
                </button>
              </div>
            </div>
          </div>
        )}

        {currentSection === "alerte" && (
          <div className={styles.alerteSection}>
            <h2>Modifier le message d'alerte</h2>
            <div className={styles.editForm}>
              <div className={styles.formGroup}>
                <label>Message d'alerte actuel</label>
                <textarea
                  value={tempAlerte}
                  onChange={(e) => {
                    const value = e.target.value.slice(0, MAX_ALERTE_LENGTH);
                    setTempAlerte(value);
                    setAlerteChars(value.length);
                  }}
                  rows="3"
                  maxLength={MAX_ALERTE_LENGTH}
                />
               
              </div>
              <div className={styles.formActions}>
                <button className={styles.btnSave} onClick={handleSaveAlerte}>
                  <i className="fas fa-save"></i> Enregistrer
                </button>
              </div>
              <div className={styles.alertePreview}>
                <h3>Aperçu</h3>
                <div className={styles.alertBox}>
                  <span className={styles.alertIcon}>
                    <i className="fas fa-exclamation-triangle"></i>
                  </span>
                  <p>{tempAlerte}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentSection === "actualites" && (
          <div className={styles.actualitesSection}>
            <div className={styles.sectionHeader}>
              <h2>Gestion des actualités</h2>
              <button className={styles.btnAdd} onClick={handleAddActualite}>
                <i className="fas fa-plus"></i> Ajouter une actualité
              </button>
            </div>
            {isAdding && (
              <form className={styles.editForm} onSubmit={handleSaveActualite}>
                <h3>Ajouter une nouvelle actualité</h3>
                <div className={styles.formGroup}>
                  <label>Date *</label>
                  <input
                    type="date"
                    value={tempActualite.date}
                    onChange={(e) =>
                      setTempActualite({
                        ...tempActualite,
                        date: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Titre *</label>
                  <input
                    type="text"
                    value={tempActualite.titre}
                    onChange={(e) => {
                      const value = e.target.value.slice(0, MAX_TITRE_LENGTH);
                      setTempActualite({
                        ...tempActualite,
                        titre: value,
                      });
                      setActualiteTitreChars(value.length);
                    }}
                    maxLength={MAX_TITRE_LENGTH}
                    required
                  />
               
                </div>
                <div className={styles.formGroup}>
                  <label>Description *</label>
                  <textarea
                    value={tempActualite.description}
                    onChange={(e) => {
                      const value = e.target.value.slice(
                        0,
                        MAX_DESCRIPTION_LENGTH
                      );
                      setTempActualite({
                        ...tempActualite,
                        description: value,
                      });
                      setActualiteDescChars(value.length);
                    }}
                    rows="4"
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    required
                  />
                 
                </div>
                <div className={styles.formGroup}>
                  <label>Télécharger une image (.jpeg , .png , .webp ) </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setTempActualite({
                        ...tempActualite,
                        imageFile: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className={styles.formActions}>
                  <button className={styles.btnSave} type="submit">
                    <i className="fas fa-save"></i> Enregistrer
                  </button>
                  <button
                    className={styles.btnCancel}
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setTempActualite(emptyActualite);
                      setActualiteTitreChars(0);
                      setActualiteDescChars(0);
                    }}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                </div>
              </form>
            )}
            {editingId !== null && !isAdding && (
              <form className={styles.editForm} onSubmit={handleSaveActualite}>
                <h3>Modifier l'actualité</h3>
                <div className={styles.formGroup}>
                  <label>Date *</label>
                  <input
                    type="date"
                    value={tempActualite.date || ""}
                    onChange={(e) =>
                      setTempActualite({
                        ...tempActualite,
                        date: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Titre *</label>
                  <input
                    type="text"
                    value={tempActualite.titre}
                    onChange={(e) => {
                      const value = e.target.value.slice(0, MAX_TITRE_LENGTH);
                      setTempActualite({
                        ...tempActualite,
                        titre: value,
                      });
                      setActualiteTitreChars(value.length);
                    }}
                    maxLength={MAX_TITRE_LENGTH}
                    required
                  />
                  
                </div>
                <div className={styles.formGroup}>
                  <label>Description *</label>
                  <textarea
                    value={tempActualite.description}
                    onChange={(e) => {
                      const value = e.target.value.slice(
                        0,
                        MAX_DESCRIPTION_LENGTH
                      );
                      setTempActualite({
                        ...tempActualite,
                        description: value,
                      });
                      setActualiteDescChars(value.length);
                    }}
                    rows="4"
                    maxLength={MAX_DESCRIPTION_LENGTH}
                    required
                  />
               
                </div>
                <div className={styles.formGroup}>
                  <label>Remplacer l'image (.jpeg , .png , .webp )</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setTempActualite({
                        ...tempActualite,
                        imageFile: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className={styles.formActions}>
                  <button className={styles.btnSave} type="submit">
                    <i className="fas fa-save"></i> Enregistrer
                  </button>
                  <button
                    className={styles.btnCancel}
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setTempActualite(emptyActualite);
                      setActualiteTitreChars(0);
                      setActualiteDescChars(0);
                    }}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                </div>
              </form>
            )}
            <div className={styles.contentTable}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date</th>
                    <th>Titre</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {actualites.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{formatDateForDisplay(item.date)}</td>
                      <td>{item.titre}</td>
                      <td className={styles.actionsCell}>
                        <button
                          className={styles.btnEdit}
                          onClick={() => handleEditActualite(item.id)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className={styles.btnDelete}
                          onClick={() => handleDeleteActualite(item.id)}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {currentSection === "documents" && (
          <div className={styles.documentsSection}>
            <div className={styles.sectionHeader}>
              <h2>Gestion des documents</h2>
              <button className={styles.btnAdd} onClick={handleAddDocument}>
                <i className="fas fa-plus"></i> Ajouter un document
              </button>
            </div>
            {isAdding && (
              <form className={styles.editForm} onSubmit={handleSaveDocument}>
                <h3>Ajouter un nouveau document</h3>
                <div className={styles.formGroup}>
                  <label>Titre *</label>
                  <input
                    type="text"
                    value={tempDocument.titre}
                    onChange={(e) => {
                      const value = e.target.value.slice(0, MAX_TITRE_LENGTH);
                      setTempDocument({
                        ...tempDocument,
                        titre: value,
                      });
                      setDocumentTitreChars(value.length);
                    }}
                    maxLength={MAX_TITRE_LENGTH}
                    required
                  />
                  
                </div>
                <div className={styles.formGroup}>
                  <label>Télécharger un nouveau document (.pdf) *</label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      setTempDocument({
                        ...tempDocument,
                        file: e.target.files[0],
                      })
                    }
                    required
                  />
                </div>
                <div className={styles.formActions}>
                  <button className={styles.btnSave} type="submit">
                    <i className="fas fa-save"></i> Enregistrer
                  </button>
                  <button
                    className={styles.btnCancel}
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setTempDocument(emptyDocument);
                      setDocumentTitreChars(0);
                    }}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                </div>
              </form>
            )}
            {editingId !== null && !isAdding && (
              <form className={styles.editForm} onSubmit={handleSaveDocument}>
                <h3>Modifier le document</h3>
                <div className={styles.formGroup}>
                  <label>Titre *</label>
                  <input
                    type="text"
                    value={tempDocument.titre}
                    onChange={(e) => {
                      const value = e.target.value.slice(0, MAX_TITRE_LENGTH);
                      setTempDocument({
                        ...tempDocument,
                        titre: value,
                      });
                      setDocumentTitreChars(value.length);
                    }}
                    maxLength={MAX_TITRE_LENGTH}
                    required
                  />
                 
                </div>
                <div className={styles.formGroup}>
                  <label>Remplacer le document (.pdf)</label>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      setTempDocument({
                        ...tempDocument,
                        file: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className={styles.formActions}>
                  <button className={styles.btnSave} type="submit">
                    <i className="fas fa-save"></i> Enregistrer
                  </button>
                  <button
                    className={styles.btnCancel}
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setTempDocument(emptyDocument);
                      setDocumentTitreChars(0);
                    }}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                </div>
              </form>
            )}
            <div className={styles.contentTable}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Titre</th>
                    <th>Lien</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.titre}</td>
                      <td>
                        {item.lien ? (
                          <a
                            href={`${getApiUrl()}/uploads/${item.lien}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {item.lien.split("/").pop()}
                          </a>
                        ) : (
                          "No link"
                        )}
                      </td>
                      <td className={styles.actionsCell}>
                        <button
                          className={styles.btnEdit}
                          onClick={() => handleEditDocument(item.id)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className={styles.btnDelete}
                          onClick={() => handleDeleteDocument(item.id)}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {currentSection === "videos" && (
          <div className={styles.videosSection}>
            <div className={styles.sectionHeader}>
              <h2>Gestion des vidéos</h2>
              <button className={styles.btnAdd} onClick={handleAddVideo}>
                <i className="fas fa-plus"></i> Ajouter une vidéo
              </button>
            </div>
            {isAdding && (
              <form className={styles.editForm} onSubmit={handleSaveVideo}>
                <h3>Ajouter une nouvelle vidéo</h3>
                <div className={styles.formGroup}>
                  <label>Titre *</label>
                  <input
                    type="text"
                    value={tempVideo.titre}
                    onChange={(e) => {
                      const value = e.target.value.slice(0, MAX_TITRE_LENGTH);
                      setTempVideo({ ...tempVideo, titre: value });
                      setVideoTitreChars(value.length);
                    }}
                    maxLength={MAX_TITRE_LENGTH}
                    required
                  />
              
                </div>
                <div className={styles.formGroup}>
                  <label>Télécharger une vidéo (.mp4) *</label>
                  <input
                    type="file"
                    accept="video/mp4"
                    onChange={(e) =>
                      setTempVideo({ ...tempVideo, file: e.target.files[0] })
                    }
                    required
                  />
                </div>
                <div className={styles.formActions}>
                  <button className={styles.btnSave} type="submit">
                    <i className="fas fa-save"></i> Enregistrer
                  </button>
                  <button
                    className={styles.btnCancel}
                    type="button"
                    onClick={() => {
                      setIsAdding(false);
                      setTempVideo(emptyVideo);
                      setVideoTitreChars(0);
                    }}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                </div>
              </form>
            )}
            {editingId !== null && !isAdding && (
              <form className={styles.editForm} onSubmit={handleSaveVideo}>
                <h3>Modifier la vidéo</h3>
                <div className={styles.formGroup}>
                  <label>Titre *</label>
                  <input
                    type="text"
                    value={tempVideo.titre}
                    onChange={(e) => {
                      const value = e.target.value.slice(0, MAX_TITRE_LENGTH);
                      setTempVideo({ ...tempVideo, titre: value });
                      setVideoTitreChars(value.length);
                    }}
                    maxLength={MAX_TITRE_LENGTH}
                    required
                  />
                
                </div>
                <div className={styles.formGroup}>
                  <label>Remplacer la vidéo (.mp4)</label>
                  <input
                    type="file"
                    accept="video/mp4"
                    onChange={(e) =>
                      setTempVideo({ ...tempVideo, file: e.target.files[0] })
                    }
                  />
                </div>
                <div className={styles.formActions}>
                  <button className={styles.btnSave} type="submit">
                    <i className="fas fa-save"></i> Enregistrer
                  </button>
                  <button
                    className={styles.btnCancel}
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setTempVideo(emptyVideo);
                      setVideoTitreChars(0);
                    }}
                  >
                    <i className="fas fa-times"></i> Annuler
                  </button>
                </div>
              </form>
            )}
            <div className={styles.contentTable}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Titre</th>
                    <th>Lien</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {videos.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.titre}</td>
                      <td>
                        {item.lien ? (
                          <a
                            href={`${getApiUrl()}/uploads/${item.lien}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {item.lien.split("/").pop()}
                          </a>
                        ) : (
                          "No link"
                        )}
                      </td>
                      <td className={styles.actionsCell}>
                        <button
                          className={styles.btnEdit}
                          onClick={() => handleEditVideo(item.id)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className={styles.btnDelete}
                          onClick={() => handleDeleteVideo(item.id)}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HSEAdmin;
