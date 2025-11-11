import React from "react";
import styles from "../pagescss/Organigramme.module.css";
import organigrammeImage from  "../assets/images/organigramme.png"; // Assurez-vous que le chemin est correct

const Organigramme = () => {
  return (
    <div className={styles.organigrammeContainer}>
      <h1 className={styles.title}>Organigramme de l'Entreprise</h1>
      <div className={styles.imageContainer}>
        <img 
          src={organigrammeImage} 
          alt="Organigramme de l'entreprise" 
          className={styles.organigrammeImage} 
        />
      </div>
    </div>
  );
};

export default Organigramme;