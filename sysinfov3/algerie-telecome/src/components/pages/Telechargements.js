import React, { useState } from "react";
import styles from "../pagescss/Telechargements.module.css";

const Telechargements = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [supportView, setSupportView] = useState("default"); // 'default', 'phone', 'email'

  // Données pour les téléchargements
  const categories = [
    {
      id: "drivers",
      title: "Pilotes d'Imprimante",
      icon: "fas fa-print",
      items: [
        {
          name: "Pilote Imprimante HP LaserJet Pro",
          description:
            "Compatible avec les modèles HP LaserJet Pro série M100 et M200",
          downloadLink: "https://support.hp.com/fr-fr/drivers/hp-laserjet-pro-m201-series/6778273",
          version: "2.4.5",
          size: "28.5 MB",
          date: "12/02/2025",
        },
        {
          name: "Pilote Imprimante Canon PIXMA",
          description:
            "Compatible avec toutes les imprimantes de la série PIXMA",
          downloadLink: "https://www.canon.fr/support/consumer/products/printers/pixma/e-series/pixma-e204.html?type=drivers&os=Windows%2010%20(64-bit)",
          version: "3.2.1",
          size: "35.2 MB",
          date: "05/01/2025",
        },
        {
          name: "Pilote Imprimante Epson WorkForce",
          description:
            "Pour les imprimantes Epson WorkForce WF-3000 et WF-4000",
          downloadLink: "https://www.pchelpsoft.com/en/lp/driver-updater/devices/printer?mkey1=PH_WORLD_ESC_PP_BI_SE_DU&key2=__DEVICE_Printer_GEN&uid=1020465&cmp=BING&mkey2=392421117&key1=p_software%20printer%20drivers&adid=77172113317738&adgroupid=1234751773794137&msclkid=c38ad3f0ebac1c294496bbe38623d6f9&utm_source=bing&utm_medium=cpc&utm_campaign=PH_WORLD_ESC_PP_BI_SE_DU&utm_term=software%20printer%20drivers&utm_content=__DEVICE_Printer_GEN",
          version: "1.9.8",
          size: "42.7 MB",
          date: "25/02/2025",
        },
      ],
    },
    {
      id: "software",
      title: "Logiciels de Productivité",
      icon: "fas fa-laptop-code",
      items: [
        {
          name: "Adobe Acrobat Reader",
          description: "Logiciel de lecture et d'édition de fichiers PDF",
          downloadLink: "https://get.adobe.com/reader/",
          version: "2025.1.4",
          size: "175 MB",
          date: "10/01/2025",
        },
        {
          name: "Microsoft Office Viewer",
          description:
            "Visionneuse pour les fichiers Word, Excel et PowerPoint",
          downloadLink: "https://support.microsoft.com/en-us/topic/supported-versions-of-the-office-viewers-a2a766fe-06bb-b0d7-2a55-e200d9ccad6f",
          version: "2.8.6",
          size: "65 MB",
          date: "15/02/2025",
        },
        {
          name: "WinZip",
          description: "Outil de compression et décompression de fichiers",
          downloadLink: "https://www.winzip.com/fr/download/winzip/",
          version: "28.0.2",
          size: "42 MB",
          date: "03/03/2025",
        },
      ],
    },
    {
      id: "internal",
      title: "Applications Internes",
      icon: "fas fa-building",
      items: [
        {
          name: "AT CRM",
          description:
            "Application de gestion de la relation client d'Algérie Télécom",
          downloadLink: "https://www.clubic.com/telecharger-fiche439536-hubspot.html",
          version: "4.2.3",
          size: "86 MB",
          date: "01/03/2025",
        },
        {
          name: "Système de Ticket AT",
          description:
            "Application de suivi et de résolution des tickets de support",
          downloadLink: "https://www.zendesk.fr/service/help-desk-software/ticketing-system/",
          version: "3.0.1",
          size: "54 MB",
          date: "22/02/2025",
        },
        {
          name: "AT Inventory Manager",
          description: "Système de gestion des équipements et des stocks",
          downloadLink: "https://simple-inventory-manager.fr.softonic.com/telecharger",
          version: "2.7.5",
          size: "48 MB",
          date: "18/02/2025",
        },
      ],
    },
    {
      id: "docs",
      title: "Documentation Associée",
      icon: "fas fa-file-pdf",
      items: [
        {
          name: "Manuel d'installation des pilotes",
          description:
            "Guide étape par étape pour l'installation des pilotes d'imprimante",
          downloadLink: "https://www.clubic.com/telecharger-fiche431047-driverpack-solution.html",
          version: "2025",
          size: "3.2 MB",
          date: "05/01/2025",
        },
        {
          name: "Guide utilisateur - Logiciels",
          description:
            "Documentation complète pour tous les logiciels recommandés",
          downloadLink: "https://kaas.hpcloud.hp.com/pdf-public/pdf_3941897_fr-FR-1.pdf",
          version: "2025.1",
          size: "4.8 MB",
          date: "10/02/2025",
        },
        {
          name: "Procédure de dépannage",
          description:
            "Solutions aux problèmes courants d'installation et de configuration",
          downloadLink: "https://fr.scribd.com/document/641790951/Procedure-de-maintenance",
          version: "2025.2",
          size: "2.5 MB",
          date: "01/03/2025",
        },
      ],
    },
  ];

  // Données pour les FAQ
  const faqs = [
    {
      question: "Comment installer un pilote d'imprimante ?",
      answer:
        "Téléchargez le pilote approprié pour votre modèle d'imprimante, exécutez le fichier d'installation et suivez les instructions à l'écran. Assurez-vous que l'imprimante est connectée à votre ordinateur avant de finaliser l'installation.",
    },
    {
      question: "Je ne trouve pas le pilote pour mon imprimante, que faire ?",
      answer:
        "Si vous ne trouvez pas le pilote spécifique pour votre modèle, contactez le support technique au numéro indiqué en bas de page. Vous pouvez également essayer d'utiliser un pilote d'une série similaire ou consulter le site du fabricant.",
    },
    {
      question:
        "Les applications internes nécessitent-elles des droits administrateur pour l'installation ?",
      answer:
        "Oui, la plupart des applications internes nécessitent des droits administrateur. Si vous n'avez pas ces droits, veuillez contacter votre responsable informatique ou le support technique pour obtenir de l'aide.",
    },
    {
      question: "Où puis-je trouver les mises à jour des logiciels ?",
      answer:
        "Les mises à jour sont régulièrement publiées sur cette page. Vous pouvez également activer les notifications de mise à jour dans les paramètres de votre compte pour être informé(e) dès qu'une nouvelle version est disponible.",
    },
    {
      question: "Que faire si le téléchargement échoue ou est interrompu ?",
      answer:
        "Si votre téléchargement échoue, essayez d'actualiser la page et de recommencer. Si le problème persiste, vérifiez votre connexion Internet ou contactez le support technique pour obtenir une solution alternative.",
    },
  ];

  // Filtrer les éléments en fonction du terme de recherche
  const filteredCategories = categories
    .map((category) => {
      const filteredItems = category.items.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
      return { ...category, items: filteredItems };
    })
    .filter((category) => category.items.length > 0);

  // Gérer l'expansion des catégories
  const toggleCategory = (id) => {
    setExpandedCategory(expandedCategory === id ? null : id);
  };

  // Gérer l'expansion des FAQs
  const toggleFaq = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  // Changer la vue du support technique
  const handleSupportView = (view) => {
    setSupportView(view);
  };

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h1>Téléchargements pour les Employés</h1>
        <p>
          Bienvenue sur le portail de téléchargement d'Algérie Télécom. Cette
          page vous permet d'accéder à tous les logiciels, pilotes et documents
          nécessaires pour optimiser votre environnement de travail.
          Assurez-vous de télécharger les versions recommandées pour garantir la
          compatibilité et la sécurité.
        </p>
      </div>

      <div className={styles.searchContainer}>
        <div className={styles.searchInputWrapper}>
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Rechercher un logiciel, pilote ou document..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          {searchTerm && (
            <button
              className={styles.clearSearch}
              onClick={() => setSearchTerm("")}
              aria-label="Effacer la recherche"
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
      </div>

      <div className={styles.categoriesContainer}>
        {filteredCategories.length > 0 ? (
          filteredCategories.map((category) => (
            <div key={category.id} className={styles.categoryCard}>
              <div
                className={styles.categoryHeader}
                onClick={() => toggleCategory(category.id)}
              >
                <div className={styles.categoryTitle}>
                  <i className={`${category.icon} ${styles.categoryIcon}`}></i>
                  <h2>{category.title}</h2>
                </div>
                <i
                  className={`fas ${
                    expandedCategory === category.id
                      ? "fa-chevron-up"
                      : "fa-chevron-down"
                  } ${styles.expandIcon}`}
                ></i>
              </div>
              <div
                className={`${styles.categoryContent} ${
                  expandedCategory === category.id ? styles.expanded : ""
                }`}
              >
                {category.items.map((item, index) => (
                  <div key={index} className={styles.downloadItem}>
                    <div className={styles.downloadInfo}>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      <div className={styles.downloadMeta}>
                        <span>
                          <i className="fas fa-code-branch"></i> Version:{" "}
                          {item.version}
                        </span>
                        <span>
                          <i className="fas fa-file-archive"></i> Taille:{" "}
                          {item.size}
                        </span>
                        <span>
                          <i className="fas fa-calendar-alt"></i> Mise à jour:{" "}
                          {item.date}
                        </span>
                      </div>
                    </div>
                    <a
                      href={item.downloadLink}
                      className={styles.downloadButton}
                    >
                      <i className="fas fa-download"></i> Télécharger
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className={styles.noResults}>
            <i className="fas fa-search"></i>
            <h3>Aucun résultat trouvé</h3>
            <p>
              Essayez avec d'autres termes de recherche ou consultez toutes les
              catégories.
            </p>
            <button
              className={styles.resetButton}
              onClick={() => setSearchTerm("")}
            >
              Afficher tous les téléchargements
            </button>
          </div>
        )}
      </div>

      <div className={styles.faqSection}>
        <h2>Foire Aux Questions</h2>
        <div className={styles.faqContainer}>
          {faqs.map((faq, index) => (
            <div key={index} className={styles.faqItem}>
              <div
                className={styles.faqQuestion}
                onClick={() => toggleFaq(index)}
              >
                <h3>{faq.question}</h3>
                <i
                  className={`fas ${
                    expandedFaq === index ? "fa-minus" : "fa-plus"
                  } ${styles.faqIcon}`}
                ></i>
              </div>
              <div
                className={`${styles.faqAnswer} ${
                  expandedFaq === index ? styles.expanded : ""
                }`}
              >
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.supportSection}>
        <h2>Support Technique</h2>

        {supportView === "default" && (
          <div className={styles.supportCards}>
            <div
              className={`${styles.supportCard} ${styles.interactive}`}
              onClick={() => handleSupportView("phone")}
            >
              <i className="fas fa-phone-alt"></i>
              <h3>Support Téléphonique</h3>
              <p>Contactez-nous par téléphone</p>
              <div className={styles.viewDetailsBtn}>Voir les détails</div>
            </div>

            <div
              className={`${styles.supportCard} ${styles.interactive}`}
              onClick={() => handleSupportView("email")}
            >
              <i className="fas fa-envelope"></i>
              <h3>Support Email</h3>
              <p>Écrivez-nous directement</p>
              <div className={styles.viewDetailsBtn}>Voir les détails</div>
            </div>
          </div>
        )}

        {supportView === "phone" && (
          <div className={styles.supportDetailCard}>
            <div className={styles.supportDetailHeader}>
              <i className="fas fa-phone-alt"></i>
              <h3>Support Téléphonique</h3>
              <button
                className={styles.backButton}
                onClick={() => setSupportView("default")}
                aria-label="Retour"
              >
                <i className="fas fa-arrow-left"></i> Retour
              </button>
            </div>
            <div className={styles.supportDetailContent}>
              <div className={styles.contactInfo}>
                <div className={styles.contactItem}>
                  <i className="fas fa-phone-alt"></i>
                  <span>+213 (0) 21 82 38 38</span>
                </div>
                <div className={styles.contactItem}>
                  <i className="fas fa-clock"></i>
                  <span>Du dimanche au jeudi, 8h30 - 16h30</span>
                </div>
              </div>
              <div className={styles.supportMessage}>
                <p>
                  Notre équipe de support technique est disponible pour vous
                  aider avec toutes vos questions concernant l'installation et
                  la configuration des logiciels et pilotes.
                </p>
                <p>
                  Pour un service plus rapide, veuillez préparer votre numéro
                  d'employé, le nom de votre département et une description
                  précise du problème que vous rencontrez.
                </p>
              </div>
            </div>
          </div>
        )}

        {supportView === "email" && (
          <div className={styles.supportDetailCard}>
            <div className={styles.supportDetailHeader}>
              <i className="fas fa-envelope"></i>
              <h3>Support Email</h3>
              <button
                className={styles.backButton}
                onClick={() => setSupportView("default")}
                aria-label="Retour"
              >
                <i className="fas fa-arrow-left"></i> Retour
              </button>
            </div>
            <div className={styles.supportDetailContent}>
              <div className={styles.contactInfo}>
                <div className={styles.contactItem}>
                  <i className="fas fa-envelope"></i>
                  <span>support.technique@algerietelecom.dz</span>
                </div>
                <div className={styles.contactItem}>
                  <i className="fas fa-clock"></i>
                  <span>Réponse sous 24 heures ouvrables</span>
                </div>
              </div>
              <div className={styles.supportMessage}>
                <p>
                  Pour toute assistance technique par email, veuillez inclure
                  dans votre message :
                </p>
                <ul className={styles.emailReqList}>
                  <li>Votre nom complet et votre numéro d'employé</li>
                  <li>Le département où vous travaillez</li>
                  <li>
                    Le nom et la version du logiciel ou du pilote concerné
                  </li>
                  <li>Une description détaillée du problème rencontré</li>
                  <li>Toute capture d'écran pertinente (si possible)</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Telechargements;
