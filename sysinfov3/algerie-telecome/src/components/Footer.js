// Footer.js
import React from "react";
import { Link } from "react-router-dom"; // Importer Link
import "./styles.css";
import logo from "./assets/images/logo-algerie-telecome.png";

const Footer = () => {
  return (
    <footer className="footer">
      <img src={logo} alt="Logo D'Algérie Télécom" className="footer-logo" />
      <div className="footer-content">
        <div className="footer-section">
          <h3>Accueil</h3>
          <Link to="/presentation">Présentation D'Algérie Télécom</Link>
          <Link to="/mot-du-pdg">Mot du PDG</Link>
        </div>
        <div className="footer-section">
          <h3>Actualités</h3>
          <Link to="/actualites">Actualités</Link>

       
        </div>
        <div className="footer-section">
          <h3>Ressources et documentation</h3>
          <Link to="/appels-a-candidature">Appels à candidature</Link>
          <Link to="/formulaires">Formulaires</Link>
          <Link to="/procedures">Procédures</Link>
        
          
          <Link to="/telechargements">Téléchargements</Link>
        </div>
        <div className="footer-section">
          <h3>Vie au travail</h3>
          <Link to="/hse">HSE</Link>
          
          <Link to="/nos-valeurs">Nos valeurs</Link>
          <Link to="/code-ethique">Code d’éthique</Link>
          <Link to="/organigramme">Organigramme</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
