import React, { useState, useEffect } from "react";
import styles from "../pagescss/AppelsACandidature.module.css";
import axios from "axios";

const AppelsACandidature = () => {
  const [appels, setAppels] = useState([]);
  const [filtreStatut, setFiltreStatut] = useState("tous");
  const [recherche, setRecherche] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedAppel, setSelectedAppel] = useState(null); // For modal
  const [showModal, setShowModal] = useState(false); // Modal visibility
  const [applying, setApplying] = useState({}); // Track applying state per job

  // Determine API URL dynamically
  const getApiUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:5000"
      : process.env.REACT_APP_API_URL ||
        "http://myalgerieproject.ddns.net:5000";

  // Fetch job postings from the database
  useEffect(() => {
    const fetchAppels = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${getApiUrl()}/appels-candidature`, {
          withCredentials: true,
        });
        setAppels(response.data);
      } catch (error) {
        console.error("Error fetching appels candidature:", error);
        alert("Failed to load job postings. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAppels();
    window.scrollTo(0, 0);
  }, []);

  // Filter job postings based on search and status
  const appelsFiltrés = appels.filter((appel) => {
    const matchRecherche =
      appel.titre.toLowerCase().includes(recherche.toLowerCase()) ||
      appel.lieu.toLowerCase().includes(recherche.toLowerCase());

    return (
      matchRecherche &&
      (filtreStatut === "tous" || appel.statut === filtreStatut)
    );
  });

  // Format date to local format
  const formaterDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  // Calculate remaining days
  const calculerJoursRestants = (dateLimite) => {
    const aujourdhui = new Date();
    const dateFinale = new Date(dateLimite);
    const difference = dateFinale - aujourdhui;
    const joursRestants = Math.ceil(difference / (1000 * 60 * 60 * 24));

    return joursRestants;
  };

  // Handle "Détails" button click
  const handleDetailsClick = async (appelId) => {
    try {
      const response = await axios.get(
        `${getApiUrl()}/appels-candidature/${appelId}`,
        {
          withCredentials: true,
        }
      );
      setSelectedAppel(response.data);
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching job posting details:", error);
      alert("Failed to load job details. Please try again.");
    }
  };

  // Handle "Postuler" button click
  const handleApplyClick = async (appelId) => {
    try {
      setApplying((prev) => ({ ...prev, [appelId]: true }));
      const response = await axios.post(
        `${getApiUrl()}/appels-candidature/${appelId}/postuler`,
        {},
        { withCredentials: true }
      );
      alert(response.data.message || "Application submitted successfully!");
    } catch (error) {
      console.error("Error submitting application:", error);
      const errorMessage =
        error.response?.data?.error ||
        "Failed to submit application. Please try again.";
      alert(errorMessage);
    } finally {
      setApplying((prev) => ({ ...prev, [appelId]: false }));
    }
  };

  // Close the modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedAppel(null);
  };

  return (
    <div className={styles.container}>
      {/* Modal for Job Details */}
      {showModal && selectedAppel && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <button className={styles.closeButton} onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            <h2>{selectedAppel.titre}</h2>
            <div className={styles.modalContent}>
              <p>
                <strong>Lieu:</strong> {selectedAppel.lieu}
              </p>
              <p>
                <strong>Date de publication:</strong>{" "}
                {formaterDate(selectedAppel.date_publication)}
              </p>
              <p>
                <strong>Date limite:</strong>{" "}
                {formaterDate(selectedAppel.date_limite)}
              </p>
              <p>
                <strong>Statut:</strong>{" "}
                {selectedAppel.statut === "en_cours" ? "En cours" : "Terminé"}
              </p>
              <p>
                <strong>Description:</strong> {selectedAppel.description}
              </p>
              <p>
                <strong>Diplôme requis:</strong> {selectedAppel.diplome}
              </p>
              <p>
                <strong>Expérience:</strong> {selectedAppel.experience}
              </p>
              <p>
                <strong>Compétences recherchées:</strong>
              </p>
              <div className={styles.tagContainer}>
                {selectedAppel.competences.map((competence, index) => (
                  <span key={index} className={styles.tag}>
                    {competence}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={styles.banner}>
        <h1>Appels à Candidature</h1>
        <p>
          Rejoignez Algérie Télécom et participez à la transformation numérique
          du pays
        </p>
      </div>

      <div className={styles.searchSection}>
        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="Rechercher par titre ou lieu..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <button>
            <i className="fas fa-search"></i>
          </button>
        </div>

        <div className={styles.filters}>
          <label>Statut:</label>
          <select
            value={filtreStatut}
            onChange={(e) => setFiltreStatut(e.target.value)}
          >
            <option value="tous">Tous les appels</option>
            <option value="en_cours">En cours</option>
            <option value="terminé">Terminés</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <i className="fas fa-spinner fa-spin"></i>
          <p>Chargement des appels à candidature...</p>
        </div>
      ) : appelsFiltrés.length === 0 ? (
        <div className={styles.noResults}>
          <i className="fas fa-exclamation-circle"></i>
          <p>Aucun appel à candidature ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className={styles.jobsGrid}>
          {appelsFiltrés.map((appel) => (
            <div
              key={appel.id}
              className={`${styles.jobCard} ${
                appel.statut === "terminé" ? styles.jobEnded : ""
              }`}
            >
              {appel.statut === "en_cours" && (
                <div className={styles.countdown}>
                  {calculerJoursRestants(appel.date_limite) <= 0 ? (
                    <span className={styles.expired}>Expiré</span>
                  ) : (
                    <span className={styles.daysLeft}>
                      <span className={styles.number}>
                        {calculerJoursRestants(appel.date_limite)}
                      </span>
                      <span className={styles.text}>jours restants</span>
                    </span>
                  )}
                </div>
              )}

              {appel.statut === "terminé" && (
                <div className={styles.endedBadge}>Clôturé</div>
              )}

              <h3>{appel.titre}</h3>
              <div className={styles.jobLocation}>
                <i className="fas fa-map-marker-alt"></i> {appel.lieu}
              </div>

              <div className={styles.jobDates}>
                <div>
                  <i className="fas fa-calendar-alt"></i> Publication:{" "}
                  {formaterDate(appel.date_publication)}
                </div>
                <div>
                  <i className="fas fa-hourglass-end"></i> Date limite:{" "}
                  {formaterDate(appel.date_limite)}
                </div>
              </div>

              <p className={styles.jobDescription}>{appel.description}</p>

              <div className={styles.jobRequirements}>
                <div className={styles.requirementSection}>
                  <h4>
                    <i className="fas fa-graduation-cap"></i> Formation requise
                  </h4>
                  <p>{appel.diplome}</p>
                </div>

                <div className={styles.requirementSection}>
                  <h4>
                    <i className="fas fa-briefcase"></i> Expérience
                  </h4>
                  <p>{appel.experience}</p>
                </div>
              </div>

              <div className={styles.competences}>
                <h4>Compétences recherchées</h4>
                <div className={styles.tagContainer}>
                  {appel.competences.map((competence, index) => (
                    <span key={index} className={styles.tag}>
                      {competence}
                    </span>
                  ))}
                </div>
              </div>

              <div className={styles.cardActions}>
                {appel.statut === "en_cours" ? (
                  <button
                    className={styles.applyButton}
                    onClick={() => handleApplyClick(appel.id)}
                    disabled={applying[appel.id]}
                  >
                    <i className="fas fa-paper-plane"></i>{" "}
                    {applying[appel.id] ? "Envoi..." : "Postuler"}
                  </button>
                ) : (
                  <button className={styles.disabledButton} disabled>
                    Candidature fermée
                  </button>
                )}
                <button
                  className={styles.detailsButton}
                  onClick={() => handleDetailsClick(appel.id)}
                >
                  <i className="fas fa-info-circle"></i> Détails
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppelsACandidature;
