import React, { useState, useEffect } from "react";
import styles from "../pagescss/AppelsACandidatureAdmin.module.css";
import axios from "axios";

const AppelsACandidatureAdmin = () => {
  const [appels, setAppels] = useState([]);
  const [filtreStatut, setFiltreStatut] = useState("tous");
  const [recherche, setRecherche] = useState("");
  const [formData, setFormData] = useState({
    id: null,
    titre: "",
    date_publication: "",
    date_limite: "",
    lieu: "",
    statut: "en_cours",
    description: "",
    competences: "",
    diplome: "",
    experience: "",
  });
  const [mode, setMode] = useState("liste");
  const [message, setMessage] = useState({ texte: "", type: "" });
  const [loading, setLoading] = useState(true);
  const [applicants, setApplicants] = useState([]);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [selectedAppelTitle, setSelectedAppelTitle] = useState("");

  const FIELD_LIMITS = {
    titre: 100,
    lieu: 50,
    diplome: 100,
    experience: 2,
    description: 2000,
    competences: 500,
  };

  const getApiUrl = () =>
    ["localhost", "127.0.0.1", "192.168.1.83"].includes(
      window.location.hostname
    )
      ? "http://localhost:5000"
      : process.env.REACT_APP_API_URL ||
        "http://myalgerieproject.ddns.net:5000";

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
        setMessage({
          texte: "Failed to load job postings. Please try again.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAppels();
    window.scrollTo(0, 0);
  }, []);

  const appelsFiltrés = appels.filter((appel) => {
    const matchRecherche =
      appel.titre.toLowerCase().includes(recherche.toLowerCase()) ||
      appel.lieu.toLowerCase().includes(recherche.toLowerCase());

    return (
      matchRecherche &&
      (filtreStatut === "tous" || appel.statut === filtreStatut)
    );
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleCompetencesChange = (e) => {
    setFormData({
      ...formData,
      competences: e.target.value,
    });
  };

  const handleAjouter = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        `${getApiUrl()}/appels-candidature`,
        {
          titre: formData.titre,
          date_publication: formData.date_publication,
          date_limite: formData.date_limite,
          lieu: formData.lieu,
          statut: formData.statut,
          description: formData.description,
          competences: formData.competences,
          diplome: formData.diplome,
          experience: formData.experience,
        },
        { withCredentials: true }
      );

      setAppels([...appels, response.data.appel]);
      resetForm();
      setMode("liste");
      setMessage({
        texte: "L'offre a été ajoutée avec succès!",
        type: "success",
      });
      setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
    } catch (error) {
      console.error("Error adding appel candidature:", error);
      setMessage({
        texte: "Failed to add job posting. Please try again.",
        type: "error",
      });
      setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
    }
  };

  const handleModifier = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(
        `${getApiUrl()}/appels-candidature/${formData.id}`,
        {
          titre: formData.titre,
          date_publication: formData.date_publication,
          date_limite: formData.date_limite,
          lieu: formData.lieu,
          statut: formData.statut,
          description: formData.description,
          competences: formData.competences,
          diplome: formData.diplome,
          experience: formData.experience,
        },
        { withCredentials: true }
      );

      setAppels(
        appels.map((appel) =>
          appel.id === formData.id ? response.data.appel : appel
        )
      );
      resetForm();
      setMode("liste");
      setMessage({
        texte: "L'offre a été modifiée avec succès!",
        type: "success",
      });
      setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
    } catch (error) {
      console.error("Error updating appel candidature:", error);
      setMessage({
        texte: "Failed to update job posting. Please try again.",
        type: "error",
      });
      setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
    }
  };

  const handleSupprimer = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette offre ?")) {
      try {
        await axios.delete(`${getApiUrl()}/appels-candidature/${id}`, {
          withCredentials: true,
        });

        setAppels(appels.filter((appel) => appel.id !== id));
        setMessage({
          texte: "L'offre a été supprimée avec succès!",
          type: "success",
        });
        setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
      } catch (error) {
        console.error("Error deleting appel candidature:", error);
        setMessage({
          texte: "Failed to delete job posting. Please try again.",
          type: "error",
        });
        setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
      }
    }
  };

  const handleEditer = (appel) => {
    setFormData({
      ...appel,
      date_publication: appel.date_publication.split("T")[0],
      date_limite: appel.date_limite.split("T")[0],
      competences: Array.isArray(appel.competences)
        ? appel.competences.join(", ")
        : appel.competences,
    });
    setMode("modifier");
    window.scrollTo(0, 0);
  };

  const handleViewApplicants = async (appelId, appelTitre) => {
    try {
      setApplicantsLoading(true);
      setSelectedAppelTitle(appelTitre);
      const response = await axios.get(
        `${getApiUrl()}/appels-candidature/${appelId}/applicants`,
        { withCredentials: true }
      );
      setApplicants(response.data);
      setShowApplicantsModal(true);
    } catch (error) {
      console.error("Error fetching applicants:", error);
      setMessage({
        texte:
          error.response?.data?.error ||
          "Failed to load applicants. Please try again.",
        type: "error",
      });
      setTimeout(() => setMessage({ texte: "", type: "" }), 3000);
    } finally {
      setApplicantsLoading(false);
    }
  };

  const closeApplicantsModal = () => {
    setShowApplicantsModal(false);
    setApplicants([]);
    setSelectedAppelTitle("");
  };

  const resetForm = () => {
    setFormData({
      id: null,
      titre: "",
      date_publication: "",
      date_limite: "",
      lieu: "",
      statut: "en_cours",
      description: "",
      competences: "",
      diplome: "",
      experience: "",
    });
  };

  const handleAnnuler = () => {
    resetForm();
    setMode("liste");
  };

  const formaterDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("fr-FR", options);
  };

  return (
    <div className={styles.container}>
      {showApplicantsModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <button
              className={styles.closeButton}
              onClick={closeApplicantsModal}
            >
              <i className="fas fa-times"></i>
            </button>
            <h2>Candidats pour: {selectedAppelTitle}</h2>
            {applicantsLoading ? (
              <div className={styles.loading}>
                <i className="fas fa-spinner fa-spin"></i>
                <p>Chargement des candidats...</p>
              </div>
            ) : applicants.length === 0 ? (
              <div className={styles.noResults}>
                <i className="fas fa-exclamation-circle"></i>
                <p>Aucun candidat n'a postulé pour cette offre.</p>
              </div>
            ) : (
              <div className={styles.applicantsTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Nom d'utilisateur</th>
                      <th>Email</th>
                      <th>Date de candidature</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((applicant) => (
                      <tr key={applicant.id}>
                        <td>{applicant.username}</td>
                        <td>{applicant.email}</td>
                        <td>{formaterDate(applicant.applied_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      <div className={styles.adminHeader}>
        <h1>Administration - Appels à Candidature</h1>
        <p>
          Gérez les offres d'emploi et les appels à candidature d'Algérie
          Télécom
        </p>
      </div>

      {message.texte && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          <i
            className={
              message.type === "success"
                ? "fas fa-check-circle"
                : "fas fa-exclamation-circle"
            }
          ></i>
          {message.texte}
        </div>
      )}

      <div className={styles.adminActions}>
        {mode === "liste" ? (
          <button
            className={styles.addButton}
            onClick={() => setMode("ajouter")}
          >
            <i className="fas fa-plus-circle"></i> Nouvelle offre
          </button>
        ) : (
          <h2 className={styles.formTitle}>
            {mode === "ajouter"
              ? "Ajouter une nouvelle offre"
              : "Modifier l'offre"}
          </h2>
        )}
      </div>

      {(mode === "ajouter" || mode === "modifier") && (
        <form
          className={styles.form}
          onSubmit={mode === "ajouter" ? handleAjouter : handleModifier}
        >
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="titre">Titre du poste*</label>
              <input
                type="text"
                id="titre"
                name="titre"
                value={formData.titre}
                onChange={handleInputChange}
                required
                placeholder="Ex: Ingénieur Réseau Télécommunications"
                maxLength={FIELD_LIMITS.titre}
                className={
                  formData.titre.length > FIELD_LIMITS.titre * 0.9
                    ? styles.nearLimit
                    : ""
                }
              />
              
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="lieu">Departement*</label>
              <input
                type="text"
                id="lieu"
                name="lieu"
                value={formData.lieu}
                onChange={handleInputChange}
                required
                maxLength={FIELD_LIMITS.lieu}
                className={
                  formData.lieu.length > FIELD_LIMITS.lieu * 0.9
                    ? styles.nearLimit
                    : ""
                }
              />
              
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="date_publication">Date de publication*</label>
              <input
                type="date"
                id="date_publication"
                name="date_publication"
                value={formData.date_publication}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="date_limite">Date limite*</label>
              <input
                type="date"
                id="date_limite"
                name="date_limite"
                value={formData.date_limite}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="statut">Statut*</label>
              <select
                id="statut"
                name="statut"
                value={formData.statut}
                onChange={handleInputChange}
                required
              >
                <option value="en_cours">En cours</option>
                <option value="terminé">Terminé</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="diplome">Diplôme requis*</label>
              <input
                type="text"
                id="diplome"
                name="diplome"
                value={formData.diplome}
                onChange={handleInputChange}
                required
                placeholder="Ex: Ingénieur en télécommunications"
                maxLength={FIELD_LIMITS.diplome}
                className={
                  formData.diplome.length > FIELD_LIMITS.diplome * 0.9
                    ? styles.nearLimit
                    : ""
                }
              />
              
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="experience">Expérience requise*</label>
              <input
                type="text"
                id="experience"
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                required
                placeholder="Ex: 3-5 ans minimum dans un poste similaire"
                maxLength={FIELD_LIMITS.experience}
                className={
                  formData.experience.length > FIELD_LIMITS.experience * 0.9
                    ? styles.nearLimit
                    : ""
                }
              />
             
            </div>
          </div>

          <div className={styles.formGroupFull}>
            <label htmlFor="description">Description du poste*</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows="4"
              placeholder="Décrivez le poste, les responsabilités et les missions principales..."
              maxLength={FIELD_LIMITS.description}
              className={
                formData.description.length > FIELD_LIMITS.description * 0.9
                  ? styles.nearLimit
                  : ""
              }
            ></textarea>
            
          </div>

          <div className={styles.formGroupFull}>
            <label htmlFor="competences">
              Compétences recherchées* (séparées par des virgules)
            </label>
            <textarea
              id="competences"
              name="competences"
              value={
                typeof formData.competences === "string"
                  ? formData.competences
                  : formData.competences.join(", ")
              }
              onChange={handleCompetencesChange}
              required
              rows="3"
              placeholder="Ex: Réseaux IP, MPLS, Cisco, Juniper, SDN/NFV"
              maxLength={FIELD_LIMITS.competences}
              className={
                formData.competences.length > FIELD_LIMITS.competences * 0.9
                  ? styles.nearLimit
                  : ""
              }
            ></textarea>
            
          </div>

          <div className={styles.formActions}>
            <button type="submit" className={styles.submitButton}>
              <i
                className={mode === "ajouter" ? "fas fa-plus" : "fas fa-save"}
              ></i>
              {mode === "ajouter"
                ? " Ajouter l'offre"
                : " Enregistrer les modifications"}
            </button>
            <button
              type="button"
              class
              UrgentName={styles.cancelButton}
              onClick={handleAnnuler}
            >
              <i className="fas fa-times"></i> Annuler
            </button>
          </div>
        </form>
      )}

      {mode === "liste" && (
        <>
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
            <div className={styles.tableContainer}>
              <table className={styles.adminTable}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Titre</th>
                    <th>Lieu</th>
                    <th>Publication</th>
                    <th>Date limite</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appelsFiltrés.map((appel) => (
                    <tr
                      key={appel.id}
                      className={
                        appel.statut === "terminé" ? styles.rowEnded : ""
                      }
                    >
                      <td>{appel.id}</td>
                      <td className={styles.titleCell}>{appel.titre}</td>
                      <td>{appel.lieu}</td>
                      <td>{formaterDate(appel.date_publication)}</td>
                      <td>{formaterDate(appel.date_limite)}</td>
                      <td>
                        <span
                          className={`${styles.statusBadge} ${
                            appel.statut === "en_cours"
                              ? styles.statusActive
                              : styles.statusEnded
                          }`}
                        >
                          {appel.statut === "en_cours" ? "En cours" : "Terminé"}
                        </span>
                      </td>
                      <td className={styles.actionCell}>
                        <button
                          className={styles.editButton}
                          onClick={() => handleEditer(appel)}
                          title="Modifier"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className={styles.viewApplicantsButton}
                          onClick={() =>
                            handleViewApplicants(appel.id, appel.titre)
                          }
                          title="Voir les candidats"
                        >
                          <i className="fas fa-users"></i>
                        </button>
                        <button
                          className={styles.deleteButton}
                          onClick={() => handleSupprimer(appel.id)}
                          title="Supprimer"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AppelsACandidatureAdmin;
