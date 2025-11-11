import React, { useEffect } from "react";
import styles from "../pagescss/Presentations.module.css"; // Importer le module CSS
import headerImage from "../assets/images/presentation.png";

const Presentation = () => {
  // Utilisation de useEffect pour faire défiler la page vers le haut lors du chargement du composant
  useEffect(() => {
    window.scrollTo(0, 0); // Fait défiler vers le haut de la page
  }, []); // Exécution une seule fois lors du premier rendu

  return (
    <div className={styles.presentationContainer}>
      <h1>Présentation d'Algérie Télécom</h1>
      <img
        src={headerImage}
        alt="Algérie Télécom"
        className={styles.headerImage}
      />
      <p>
        Algérie Télécom est leader sur le marché algérien des télécommunications
        qui connaît une forte croissance, offrant une gamme complète de services
        de téléphonie fixe et d'internet aux clients résidentiels et
        professionnels. Cette position s’est construite par une politique
        d’innovation forte adaptée aux attentes des clients et orientée vers les
        nouveaux usages.
      </p>
      <p>
        Algérie Télécom est une société par actions à capitaux publics opérant
        dans le domaine des télécommunications, de la téléphonie fixe et
        d’internet. Sa naissance a été consacrée par la loi 2000/03 du 5 août
        2000, relative à la restructuration du secteur des Postes et
        Télécommunications, qui sépare notamment les activités Postales de
        celles des Télécommunications et fixe les règles générales relatives à
        la poste et aux télécommunications ainsi que les résolutions du conseil
        national aux participations de l’état (CNPE) du 1er Mars 2001 portant
        création d’une Entreprise Publique Économique dénommée « Algérie Télécom
        ».
      </p>
      <p>
        Algérie Télécom est donc régie par cette loi qui lui confère le statut
        d'une entreprise publique économique sous la forme juridique d'une
        société par actions SPA, au capital social de 115.000.000.000,00 Dinars
        et inscrite au centre national du registre de commerce le 11 mai 2002
        sous le numéro 02B 0018083.
      </p>
      <hr className={styles.separator} /> {/* Séparateur */}
      <h2>Algérie Télécom en Chiffres</h2>
      <table className={styles.statsTable}>
        <thead>
          <tr>
            <th>Clients raccordés à Internet</th>
            <th>Plus de 6.3M Clients</th>
          </tr>
          <tr>
            <th>Clients raccordés en Fibre Optique</th>
            <th>Plus de 1.7M Clients</th>
          </tr>
          <tr>
            <th>Clients raccordés en ADSL / VDSL</th>
            <th>Plus de 2.7M Clients</th>
          </tr>
          <tr>
            <th>Clients Idiom 4G</th>
            <th>Plus de 1.9M Clients</th>
          </tr>
          <tr>
            <th>Réseau Commercial</th>
            <th>Plus de 500 Agences et points de présence</th>
          </tr>
          <tr>
            <th>Agences commerciales labellisées FI KHIDMATIKOM</th>
            <th>91 % des sites d’accueil labellisés</th>
          </tr>
        </thead>
      </table>
    </div>
  );
};

export default Presentation;
