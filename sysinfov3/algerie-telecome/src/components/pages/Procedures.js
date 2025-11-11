

// src/components/pages/Procedures.js
import React, { useState } from 'react';
import styles from '../pagescss/Procedures.module.css';

const Procedures = () => {
  // Groupes de procédures par direction
  const proceduresData = [
    {
      direction: "Direction Générale",
      procedures: [
        { id: 1, title: "Procédure d'audit interne", category: "Audit", date: "10/03/2025", fileSize: "1.2 MB", fileType: "PDF" },
        { id: 2, title: "Procédure de reporting", category: "Reporting", date: "15/01/2025", fileSize: "850 KB", fileType: "PDF" },
        { id: 3, title: "Guide stratégique 2025", category: "Stratégie", date: "05/02/2025", fileSize: "3.4 MB", fileType: "PDF" }
      ]
    },
    {
      direction: "Direction Technique",
      procedures: [
        { id: 4, title: "Manuel d'installation des équipements", category: "Installation", date: "22/02/2025", fileSize: "5.7 MB", fileType: "PDF" },
        { id: 5, title: "Procédure de maintenance du réseau", category: "Maintenance", date: "18/03/2025", fileSize: "2.3 MB", fileType: "PDF" },
        { id: 6, title: "Guide des interventions d'urgence", category: "Urgence", date: "07/01/2025", fileSize: "1.8 MB", fileType: "PDF" },
        { id: 7, title: "Norme technique AT-2025", category: "Normes", date: "25/02/2025", fileSize: "4.1 MB", fileType: "PDF" }
      ]
    },
    {
      direction: "Direction Commerciale",
      procedures: [
        { id: 8, title: "Guide des ventes", category: "Ventes", date: "03/02/2025", fileSize: "2.2 MB", fileType: "PDF" },
        { id: 9, title: "Procédure de gestion des clients", category: "CRM", date: "19/01/2025", fileSize: "1.5 MB", fileType: "PDF" },
        { id: 10, title: "Manuel des offres promotionnelles", category: "Marketing", date: "28/02/2025", fileSize: "3.7 MB", fileType: "PDF" }
      ]
    },
    {
      direction: "Direction des Ressources Humaines",
      procedures: [
        { id: 11, title: "Guide du recrutement", category: "Recrutement", date: "12/01/2025", fileSize: "1.9 MB", fileType: "PDF" },
        { id: 12, title: "Procédure d'évaluation annuelle", category: "Évaluation", date: "21/03/2025", fileSize: "1.1 MB", fileType: "PDF" },
        { id: 13, title: "Manuel de formation", category: "Formation", date: "14/02/2025", fileSize: "2.8 MB", fileType: "PDF" }
      ]
    },
    {
      direction: "Direction Financière",
      procedures: [
        { id: 14, title: "Procédure budgétaire", category: "Budget", date: "09/01/2025", fileSize: "1.7 MB", fileType: "PDF" },
        { id: 15, title: "Guide de comptabilité interne", category: "Comptabilité", date: "27/02/2025", fileSize: "2.5 MB", fileType: "PDF" },
        { id: 16, title: "Procédure d'achat", category: "Achats", date: "16/03/2025", fileSize: "1.3 MB", fileType: "PDF" }
      ]
    }
  ];

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDirection, setSelectedDirection] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Extraction de toutes les catégories uniques pour le filtre
  const allCategories = [...new Set(proceduresData.flatMap(dir => 
    dir.procedures.map(proc => proc.category)
  ))];

  // Fonction de filtrage pour les procédures
  const filteredProcedures = proceduresData
    .filter(dir => selectedDirection === "all" || dir.direction === selectedDirection)
    .map(dir => {
      return {
        ...dir,
        procedures: dir.procedures.filter(proc => {
          const matchesSearch = proc.title.toLowerCase().includes(searchTerm.toLowerCase());
          const matchesCategory = selectedCategory === "all" || proc.category === selectedCategory;
          return matchesSearch && matchesCategory;
        })
      };
    })
    .filter(dir => dir.procedures.length > 0);

  // Simulation du téléchargement d'une procédure
  const handleDownload = (procedure) => {
    alert(`Téléchargement de "${procedure.title}" démarré.`);
    // Ici, vous pouvez implémenter la logique de téléchargement réelle
  };

  return (
    <div className={styles.proceduresContainer}>
      <div className={styles.pageHeader}>
        <h1>Guides et Procédures Internes</h1>
        <p>Consultez et téléchargez les procédures internes d'Algérie Télécom</p>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <input 
            type="text" 
            placeholder="Rechercher une procédure..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <i className="fas fa-search"></i>
        </div>

        <div className={styles.filterControls}>
          <div className={styles.filterGroup}>
            <label>Direction:</label>
            <select 
              value={selectedDirection} 
              onChange={(e) => setSelectedDirection(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">Toutes les directions</option>
              {proceduresData.map((dir, index) => (
                <option key={index} value={dir.direction}>{dir.direction}</option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>Catégorie:</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">Toutes les catégories</option>
              {allCategories.map((category, index) => (
                <option key={index} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredProcedures.length > 0 ? (
        filteredProcedures.map((direction, dirIndex) => (
          <div key={dirIndex} className={styles.directionSection}>
            <h2 className={styles.directionTitle}>{direction.direction}</h2>
            <div className={styles.proceduresGrid}>
              {direction.procedures.map((procedure) => (
                <div key={procedure.id} className={styles.procedureCard}>
                  <div className={styles.procedureIcon}>
                    <i className="far fa-file-pdf"></i>
                  </div>
                  <div className={styles.procedureDetails}>
                    <h3>{procedure.title}</h3>
                    <div className={styles.procedureMeta}>
                      <span className={styles.category}>{procedure.category}</span>
                      <span className={styles.date}>Mise à jour: {procedure.date}</span>
                    </div>
                    <div className={styles.procedureFooter}>
                      <span className={styles.fileInfo}>
                        <i className="fas fa-weight"></i> {procedure.fileSize}
                      </span>
                      <button 
                        className={styles.downloadBtn}
                        onClick={() => handleDownload(procedure)}
                      >
                        <i className="fas fa-download"></i> Télécharger
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className={styles.noResults}>
          <i className="fas fa-search"></i>
          <p>Aucune procédure trouvée. Veuillez modifier vos critères de recherche.</p>
        </div>
      )}
    </div>
  );
};

export default Procedures;