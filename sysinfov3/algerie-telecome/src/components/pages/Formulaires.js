// src/pages/Formulaires.js
import React, { useEffect } from "react";
import "../pagescss/Formulaires.css"; // On va créer ce fichier CSS aussi

const Formulaires = () => {
  const forms = [
    {
      name: "Formulaire adhésion E-paiement",
      type: "adhesion",
      link: "https://www.algerietelecom.dz/docs/document/Formulaires/Formulaire-d-adhesion-au-service-de-E-paiement-510-8186.pdf",
    },
    {
      name: "Formulaire de transfert de ligne",
      type: "transfert",
      link: "https://www.algerietelecom.dz/docs/document/Formulaires/formulaire-de-transfert-de-ligne-TLP-Fixe-513-8189.pdf",
    },
    {
      name: "Formulaire de prélèvement",
      type: "prelevement",
      link: "https://www.algerietelecom.dz/docs/document/Formulaires/Formulaire-d-autorisation-de-prelevement-automatique-511-8187.pdf",
    },
    {
      name: "Formulaire de demande de ligne",
      type: "demande",
      link: "https://www.algerietelecom.dz/docs/document/Formulaires/formulaire-de-demande-de-ligne-536-8190.pdf",
    },
    {
      name: "Formulaire de cession de ligne",
      type: "cession",
      link: "https://www.algerietelecom.dz/docs/document/Formulaires/formulaire-de-cession-de-ligne-TLP-Fixe-512-8188.pdf",
    },
    {
      name: "Formulaire déclaration sur l'honneur",
      type: "declaration",
      link: "https://algerietelecom.dz/docs/document/Formulaires/declaration-sur-honneur-2022-8415.pdf",
    },
  ];

  // Utilisation de useEffect pour faire défiler la page vers le haut lors du chargement du composant
  useEffect(() => {
    window.scrollTo(0, 0); // Fait défiler vers le haut de la page
  }, []); // Exécution une seule fois lors du premier rendu

  return (
    <div>
      <img
        src={require("../assets/images/news3.png")} // Remplacez par l'image que vous souhaitez utiliser
        alt="Formulaires"
        className="header-image"
      />

      <main className="formular-container">
        {forms.map((form, index) => (
          <a
            key={index}
            className="form-card"
            href={form.link}
            target="_blank"
            rel="noopener noreferrer"
          >
            {form.name}
          </a>
        ))}
      </main>
    </div>
  );
};

export default Formulaires;
