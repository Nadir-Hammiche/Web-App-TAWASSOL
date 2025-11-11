import React, { useState, useEffect } from "react";
import axios from "axios";
import "../pagescss/HSE.css";
import Modal from "react-modal";

Modal.setAppElement("#root"); // For accessibility, set the app root

const HSE = () => {
  const [stats, setStats] = useState(null);
  const [alert, setAlert] = useState(null);
  const [actualites, setActualites] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reportForm, setReportForm] = useState({
    type: "",
    lieu: "",
    description: "",
    photo: null,
    anonyme: false,
  });
  const [submitStatus, setSubmitStatus] = useState(null);
  const [selectedActualite, setSelectedActualite] = useState(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState("");
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState("");
  const [lieuChars, setLieuChars] = useState(0);
  const [descriptionChars, setDescriptionChars] = useState(0);

  const MAX_LIEU_LENGTH = 100;
  const MAX_DESCRIPTION_LENGTH = 1000;

  const getApiUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:5000"
      : process.env.REACT_APP_API_URL ||
        "http://myalgerieproject.ddns.net:5000";

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [
          statsResponse,
          alertResponse,
          actualitesResponse,
          documentsResponse,
          videosResponse,
        ] = await Promise.all([
          axios.get(`${getApiUrl()}/hse/stats`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/alerts`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/actualites`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/documents`, { withCredentials: true }),
          axios.get(`${getApiUrl()}/hse/videos`, { withCredentials: true }),
        ]);

        setStats(statsResponse.data || {});
        setAlert(alertResponse.data?.message || "");
        setActualites(actualitesResponse.data || []);
        setDocuments(documentsResponse.data || []);
        setVideos(videosResponse.data || []);
      } catch (err) {
        console.error("Error fetching HSE data:", err);
        setError(
          err.response?.data?.error ||
            "Une erreur s'est produite lors du chargement des donnees."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCloseAlert = () => setAlert(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    let newValue = value;

    if (type === "text" && name === "lieu") {
      newValue = value.slice(0, MAX_LIEU_LENGTH);
      setLieuChars(newValue.length);
    } else if (type === "textarea" && name === "description") {
      newValue = value.slice(0, MAX_DESCRIPTION_LENGTH);
      setDescriptionChars(newValue.length);
    }

    setReportForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? checked : type === "file" ? files[0] : newValue,
    }));
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setSubmitStatus("Envoi en cours...");
    const formData = new FormData();
    formData.append("type", reportForm.type);
    formData.append("lieu", reportForm.lieu);
    formData.append("description", reportForm.description);
    if (reportForm.photo) {
      formData.append("photo", reportForm.photo);
      console.log("Photo being sent:", reportForm.photo);
    }
    formData.append("anonyme", reportForm.anonyme);

    try {
      const response = await axios.post(
        `${getApiUrl()}/hse/reports`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setSubmitStatus("Signalement envoye avec succes !");
      setReportForm({
        type: "",
        lieu: "",
        description: "",
        photo: null,
        anonyme: false,
      });
      setLieuChars(0);
      setDescriptionChars(0);
    } catch (err) {
      console.error(
        "Error submitting report:",
        err.response ? err.response.data : err.message
      );
      setSubmitStatus(
        err.response?.data?.error ||
          "Erreur lors de l'envoi du signalement. Verifiez la console pour plus de details."
      );
    }
  };

  const handleDetailsClick = (actu) => {
    setSelectedActualite(actu);
  };

  const closeModal = () => {
    setSelectedActualite(null);
  };

  const openImageModal = (imageUrl) => {
    setSelectedImageUrl(imageUrl);
    setImageModalOpen(true);
  };

  const closeImageModal = () => {
    setImageModalOpen(false);
    setSelectedImageUrl("");
  };

  const openVideoModal = (videoUrl) => {
    setSelectedVideoUrl(videoUrl);
    setVideoModalOpen(true);
  };

  const closeVideoModal = () => {
    setVideoModalOpen(false);
    setSelectedVideoUrl("");
  };

  const formatDateForDisplay = (dateStr) => {
    if (!dateStr || dateStr === "") return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      const [day, month, year] = dateStr.split("/");
      return `${parseInt(day)}/${parseInt(month)}/${year}`;
    }
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  if (loading)
    return <div className="hse-container">Chargement des donnees...</div>;
  if (error)
    return (
      <div className="hse-container">
        <p className="hse-error">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-retry">
          Reessayer
        </button>
      </div>
    );

  return (
    <div className="hse-container">
      <div className="hse-banner">
        <h1>Hygiene, Securite et Environnement</h1>
        <p className="hse-slogan">
          La securite est notre priorite, preservons notre environnement de
          travail
        </p>
      </div>

      {alert && (
        <div className="hse-alert">
          <div className="alert-content">
            <span className="alert-icon">
              <i className="fas fa-exclamation-triangle"></i>
            </span>
            <p>{alert}</p>
          </div>
          <button className="alert-close" onClick={handleCloseAlert}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}

      <div className="hse-stats-section">
        <h2>Statistiques HSE</h2>
        {stats && (
          <div className="hse-stats">
            <div className="stat-frame">
              <i className="fas fa-calendar-check"></i>
              <h3>{stats.jours_sans_accident || 0}</h3>
              <p>Jours sans accident</p>
            </div>
            <div className="stat-frame">
              <i className="fas fa-user-graduate"></i>
              <h3>{stats.formations_realisees || 0}</h3>
              <p>Formations realisees</p>
            </div>
            <div className="stat-frame">
              <i className="fas fa-shield-alt"></i>
              <h3>{stats.exercices_securite || 0}</h3>
              <p>Exercices de securite</p>
            </div>
            <div className="stat-frame">
              <i className="fas fa-award"></i>
              <h3>{stats.certifications_obtenues || 0}</h3>
              <p>Certifications obtenues</p>
            </div>
          </div>
        )}
      </div>

      <div className="hse-news-section">
        <h2>Actualites HSE</h2>
        {actualites.length > 0 ? (
          <div className="hse-news-cards">
            {actualites.map((actu) => (
              <div className="news-card" key={actu.id}>
                <div className="news-img">
                  <span className="news-date">
                    {formatDateForDisplay(actu.date)}
                  </span>
                  <img
                    src={`${getApiUrl()}/Uploads/${actu.image}`}
                    alt={actu.titre}
                    onError={(e) => (e.target.src = "/default-image.jpg")}
                    className="news-image"
                  />
                  <button
                    className="btn-expand-image"
                    onClick={() =>
                      openImageModal(`${getApiUrl()}/Uploads/${actu.image}`)
                    }
                  >
                    <i className="fas fa-expand"></i>
                  </button>
                </div>
                <div className="news-content">
                  <h3>{actu.titre}</h3>
                  <p>{(actu.description || "").substring(0, 100)}...</p>
                  <button
                    className="btnMore"
                    onClick={() => handleDetailsClick(actu)}
                  >
                    Lire plus
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>Aucune actualite disponible pour le moment.</p>
        )}
      </div>

      <div className="hse-docs-section">
        <h2>Documentation HSE</h2>
        {documents.length > 0 ? (
          <div className="hse-docs">
            <ul className="doc-list">
              {documents.map((doc) => (
                <li key={doc.id}>
                  <i className="fas fa-file-pdf"></i>
                  <a
                    href={`${getApiUrl()}/Uploads/${doc.lien}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {doc.titre}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>Aucun document disponible pour le moment.</p>
        )}
      </div>

      <div className="hse-videos-section">
        <h2>Videos de formation</h2>
        {videos.length > 0 ? (
          <div className="video-container">
            {videos.map((video) => (
              <div className="video-card" key={video.id}>
                <div className="video-frame">
                  <video controls>
                    <source
                      src={`${getApiUrl()}/Uploads/${video.lien}`}
                      type="video/mp4"
                    />
                    Votre navigateur ne prend pas en charge la lecture video.
                  </video>
                  <button
                    className="btn-expand-video"
                    onClick={() =>
                      openVideoModal(`${getApiUrl()}/Uploads/${video.lien}`)
                    }
                  >
                    <i className="fas fa-expand"></i>
                  </button>
                </div>
                <h3>{video.titre}</h3>
              </div>
            ))}
          </div>
        ) : (
          <p>Aucune video disponible pour le moment.</p>
        )}
      </div>

      <div className="hse-report-section">
        <h2>Signaler un incident ou une situation a risque</h2>
        {submitStatus && <p className="submit-status">{submitStatus}</p>}
        <form className="hse-form" onSubmit={handleSubmitReport}>
          <div className="form-group">
            <label htmlFor="type">Type de signalement *</label>
            <select
              id="type"
              name="type"
              value={reportForm.type}
              onChange={handleInputChange}
              required
            >
              <option value="">Selectionnez un type</option>
              <option value="incident">Incident</option>
              <option value="risque">Situation a risque</option>
              <option value="suggestion">Suggestion d'amelioration</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="lieu">Lieu *</label>
            <input
              type="text"
              id="lieu"
              name="lieu"
              value={reportForm.lieu}
              onChange={handleInputChange}
              placeholder="Batiment, etage, bureau..."
              maxLength={MAX_LIEU_LENGTH}
              required
            />
     
          </div>
          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={reportForm.description}
              onChange={handleInputChange}
              rows="5"
              placeholder="Decrivez la situation en detail..."
              maxLength={MAX_DESCRIPTION_LENGTH}
              required
            ></textarea>
          
          </div>
          <div className="form-group">
            <label htmlFor="photo">
              Ajouter une photo (.jpeg , .png , .webp )
            </label>
            <input
              type="file"
              id="photo"
              name="photo"
              accept="image/*"
              onChange={handleInputChange}
            />
          </div>
          <button type="submit" className="btn-submit">
            Envoyer le signalement
          </button>
        </form>
      </div>

      <div className="hse-contact-section">
        <h2>Contact equipe HSE</h2>
        <div className="contact-info">
          <div className="contact-item">
            <i className="fas fa-phone-alt"></i>
            <p>
              Numero d'urgence: <strong>3100</strong>
            </p>
          </div>
          <div className="contact-item">
            <i className="fas fa-envelope"></i>
            <p>
              Email:{" "}
              <a href="mailto:hse@algerietelecom.dz">hse@algerietelecom.dz</a>
            </p>
          </div>
          <div className="contact-item">
            <i className="fas fa-user"></i>
            <p>
              Responsable HSE: <strong>M. Karim Benali</strong>
            </p>
          </div>
        </div>
      </div>

      <Modal
        isOpen={!!selectedActualite}
        onRequestClose={closeModal}
        className="modal-content news-modal"
        overlayClassName="modal-overlay"
      >
        {selectedActualite && (
          <div className="modal-content">
            <button className="close-button" onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            <div className="modalContent">
              <p>
                <strong>Resume Complet:</strong>{" "}
                {selectedActualite.full_description ||
                  selectedActualite.description}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={imageModalOpen}
        onRequestClose={closeImageModal}
        className="modal-content image-modal"
        overlayClassName="modal-overlay"
      >
        {selectedImageUrl && (
          <div className="image-modal-content">
            <img
              src={selectedImageUrl}
              alt="Full size actualite image"
              className="full-image"
            />
            <button className="btn-close-modal" onClick={closeImageModal}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={videoModalOpen}
        onRequestClose={closeVideoModal}
        className="modal-content video-modal"
        overlayClassName="modal-overlay"
      >
        {selectedVideoUrl && (
          <div className="video-modal-content">
            <video controls autoPlay>
              <source src={selectedVideoUrl} type="video/mp4" />
              Votre navigateur ne prend pas en charge la lecture video.
            </video>
            <button className="btn-close-modal" onClick={closeVideoModal}>
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default HSE;
