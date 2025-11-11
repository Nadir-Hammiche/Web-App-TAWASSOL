// src/components/pages/NotesDInformation.js
import React, { useState } from 'react';
import styles from '../pagescss/NotesDInformation.module.css';

// Données statiques pour les notes d'information
const staticNotes = [
  {
    id: 1,
    title: "Modification des horaires de travail pendant le Ramadan",
    date: "28-04-2025",
    department: "Ressources Humaines",
    content: "Suite à la décision de la Direction Générale, nous vous informons que les horaires de travail pendant le mois de Ramadan seront de 9h00 à 15h00 du dimanche au jeudi. Cette mesure entre en vigueur à partir du 1er jour du mois sacré.",
    attachmentName: "Décision N° 125-2025.pdf",
    importance: "high"
  },
  {
    id: 2,
    title: "Lancement du nouveau portail de services internes",
    date: "15-04-2025",
    department: "Direction Système d'Information",
    content: "Nous avons le plaisir de vous annoncer le lancement du nouveau portail de services internes à partir du 01/05/2025. Ce portail vous permettra d'accéder à tous vos services (demandes de congés, bulletins de paie, attestations) de manière centralisée. Une formation en ligne sera disponible dès le 20/04/2025.",
    attachmentName: "Guide_utilisateur_portail.pdf",
    importance: "medium"
  },
  {
    id: 3,
    title: "Campagne de vaccination contre la grippe saisonnière",
    date: "10-04-2025",
    department: "Direction HSE",
    content: "Une campagne de vaccination contre la grippe saisonnière sera organisée du 15 au 25 avril 2025 dans tous les sites d'Algérie Télécom. Pour y participer, veuillez vous inscrire auprès de votre service médical local.",
    attachmentName: "Calendrier_vaccination_2025.pdf",
    importance: "medium"
  },
  {
    id: 4,
    title: "Nouvelle procédure d'accréditation sécurité",
    date: "05-04-2025",
    department: "Direction Sécurité",
    content: "Dans le cadre du renforcement de notre politique de sécurité, une nouvelle procédure d'accréditation sera mise en place à partir du 01/05/2025 pour tous les accès aux systèmes critiques. Tous les personnels concernés sont invités à renouveler leurs accréditations avant cette date.",
    attachmentName: "Procedure_securite_v3.pdf",
    importance: "high"
  },
  {
    id: 5,
    title: "Résultats financiers du premier trimestre 2025",
    date: "01-04-2025",
    department: "Direction Financière",
    content: "Les résultats financiers du premier trimestre 2025 ont été publiés. Une présentation détaillée sera faite lors de la réunion mensuelle du 10/04/2025. Tous les directeurs sont invités à y participer.",
    attachmentName: "Resultats_T1_2025.pdf",
    importance: "medium"
  },
  {
    id: 6,
    title: "Mise à jour du système de gestion des tickets",
    date: "25-03-2025",
    department: "Support Technique",
    content: "Le système de gestion des tickets sera mis à jour le weekend du 10-11/04/2025. Durant cette période, l'ancien système restera accessible en mode lecture seule. Veuillez anticiper vos demandes urgentes.",
    attachmentName: "FAQ_nouveau_systeme_tickets.pdf",
    importance: "low"
  },
  {
    id: 7,
    title: "Formation obligatoire sur la cybersécurité",
    date: "20-03-2025",
    department: "Direction Formation",
    content: "Suite aux récentes tentatives d'attaques informatiques, une formation obligatoire sur la cybersécurité est programmée pour l'ensemble du personnel. Veuillez consulter le planning et vous inscrire à l'une des sessions disponibles avant le 30/04/2025.",
    attachmentName: "Planning_formation_cybersecurite.pdf",
    importance: "high"
  },
  {
    id: 8,
    title: "Travaux de maintenance sur le bâtiment principal",
    date: "15-03-2025",
    department: "Direction Logistique",
    content: "Des travaux de maintenance seront effectués sur le bâtiment principal du siège du 25/04 au 30/04/2025. L'accès à certaines zones sera temporairement restreint. Un plan détaillé est joint à cette note.",
    attachmentName: "Plan_acces_pendant_travaux.pdf",
    importance: "low"
  }
];

const NotesDInformation = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterImportance, setFilterImportance] = useState('');
  const [expandedNoteId, setExpandedNoteId] = useState(null);
  
  // Récupérer les départements uniques pour le filtre
  const departments = [...new Set(staticNotes.map(note => note.department))];
  
  // Fonction pour filtrer les notes
  const filteredNotes = staticNotes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         note.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === '' || note.department === filterDepartment;
    const matchesImportance = filterImportance === '' || note.importance === filterImportance;
    
    return matchesSearch && matchesDepartment && matchesImportance;
  });
  
  // Fonction pour afficher/masquer le contenu d'une note
  const toggleNoteExpansion = (id) => {
    if (expandedNoteId === id) {
      setExpandedNoteId(null);
    } else {
      setExpandedNoteId(id);
    }
  };
  
  // Fonction pour le niveau d'importance
  const getImportanceClass = (importance) => {
    switch (importance) {
      case 'high':
        return styles.highImportance;
      case 'medium':
        return styles.mediumImportance;
      case 'low':
        return styles.lowImportance;
      default:
        return '';
    }
  };
  
  // Fonction pour simuler le téléchargement d'une pièce jointe
  const downloadAttachment = (fileName) => {
    alert(`Téléchargement de "${fileName}" simulé (aucune base de données connectée)`);
  };
  
  return (
    <div className={styles.notesContainer}>
      <h1 className={styles.pageTitle}>Notes d'Information</h1>
      
      <div className={styles.filtersContainer}>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <i className="fas fa-search"></i>
        </div>
        
        <div className={styles.filterOptions}>
          <select 
            value={filterDepartment} 
            onChange={(e) => setFilterDepartment(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">Tous les départements</option>
            {departments.map((dept, index) => (
              <option key={index} value={dept}>{dept}</option>
            ))}
          </select>
          
          <select 
            value={filterImportance} 
            onChange={(e) => setFilterImportance(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="">Toutes les priorités</option>
            <option value="high">Haute</option>
            <option value="medium">Moyenne</option>
            <option value="low">Basse</option>
          </select>
        </div>
      </div>
      
      <div className={styles.notesList}>
        {filteredNotes.length > 0 ? (
          filteredNotes.map((note) => (
            <div 
              key={note.id}
              className={`${styles.noteCard} ${getImportanceClass(note.importance)}`}
            >
              <div className={styles.noteHeader} onClick={() => toggleNoteExpansion(note.id)}>
                <div className={styles.noteMeta}>
                  <span className={styles.noteDate}>{note.date}</span>
                  <span className={styles.noteDepartment}>{note.department}</span>
                </div>
                <h3 className={styles.noteTitle}>
                  {note.title}
                  <i className={`fas ${expandedNoteId === note.id ? 'fa-chevron-up' : 'fa-chevron-down'} ${styles.expandIcon}`}></i>
                </h3>
              </div>
              
              {expandedNoteId === note.id && (
                <div className={styles.noteContent}>
                  <p>{note.content}</p>
                  {note.attachmentName && (
                    <div className={styles.attachmentSection}>
                      <button 
                        className={styles.downloadButton} 
                        onClick={() => downloadAttachment(note.attachmentName)}
                      >
                        <i className="fas fa-file-pdf"></i> {note.attachmentName}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className={styles.noResults}>
            <i className="fas fa-search"></i>
            <p>Aucune note d'information ne correspond à votre recherche</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesDInformation;