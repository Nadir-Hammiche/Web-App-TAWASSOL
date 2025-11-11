import React, { useState, useEffect } from "react";
import styles from "../pagescss/Presentation.module.css"; // Importation du module CSS
import actImage from "../assets/images/home1.png";
import emp from "../assets/images/emp.jpg";
import participation from "../assets/images/participation.jpg";
import Communication from "../assets/images/com.jpg";
import { useNavigate, Link } from "react-router-dom"; // Import Link for internal navigation

const Presentation = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/actualites");
  };
  const [currentSlide, setCurrentSlide] = useState(0);

  const achievements = [
    { id: 1, number: "+20 000", text: "Collaborateurs à travers l'Algérie" },
    { id: 2, number: "48", text: "Directions régionales" },
    { id: 3, number: "4", text: "Divisions principales" },
    { id: 4, number: "+15 ans", text: "D'expertise et d'innovation" },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % achievements.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [achievements.length]);

  return (
    <div className={styles.presentationContainer}>
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <h1>
            Bienvenue sur l'<span className={styles.highlight}>Intranet</span>{" "}
            d'Algérie Télécom
          </h1>
          <p className={styles.subtitle}>
            Votre espace collaboratif pour rester connecté et informé
          </p>
          <button className={styles.ctaButton} onClick={handleClick}>
            Accéder aux actualités internes
          </button>
        </div>
        <div className={styles.heroImage}>
          <img src={actImage} alt="Équipe Algérie Télécom" />
        </div>
      </section>

      <section className={styles.welcomeSection}>
        <h2>Notre espace employés</h2>
        <div className={styles.welcomeContent}>
          <div className={styles.welcomeText}>
            <p>
              Chers collaborateurs, cet espace a été conçu pour faciliter votre
              quotidien professionnel et renforcer notre communication interne.
              Vous y trouverez toutes les ressources nécessaires pour mener à
              bien vos missions et rester informés des actualités de notre
              entreprise.
            </p>
            <p>
              En tant que membres de la famille Algérie Télécom, vous êtes les
              acteurs principaux de notre réussite collective. Cet intranet vous
              permettra d'accéder facilement aux informations importantes,
              procédures, documents et outils dont vous avez besoin.
            </p>
          </div>
          <div className={styles.welcomeImage}>
            <img src={emp} alt="Environnement de travail" />
          </div>
        </div>
      </section>

      <section className={styles.achievementsSection}>
        <h2>Notre équipe en chiffres</h2>
        <div className={styles.achievementsCarousel}>
          {achievements.map((item, index) => (
            <div
              key={item.id}
              className={`${styles.achievementCard} ${
                index === currentSlide ? styles.active : ""
              }`}
            >
              <h3 className={styles.achievementNumber}>{item.number}</h3>
              <p className={styles.achievementText}>{item.text}</p>
            </div>
          ))}
          <div className={styles.carouselIndicators}>
            {achievements.map((_, index) => (
              <button
                key={index}
                className={`${styles.indicator} ${
                  index === currentSlide ? styles.active : ""
                }`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        </div>
      </section>

      <section className={styles.organizationSection}>
        <h2>Notre organisation</h2>
        <div className={styles.orgCards}>
          <div className={styles.orgCard}>
            <div className={styles.icon}>
              <i className="fas fa-building"></i>
            </div>
            <h3>Direction Générale</h3>
            <p>
              Pilotée par notre PDG, elle définit la stratégie et supervise
              l'ensemble des activités de l'entreprise.
            </p>
            <Link to="/organigramme" className={styles.orgLink}>
              Voir l'organigramme complet
            </Link>
          </div>
          <div className={styles.orgCard}>
            <div className={styles.icon}>
              <i className="fas fa-network-wired"></i>
            </div>
            <h3>Divisions</h3>
            <p>
              Nos 4 divisions principales: Technique, Commerciale, Finance &
              Administration, et Systèmes d'Information.
            </p>
          </div>
          <div className={styles.orgCard}>
            <div className={styles.icon}>
              <i className="fas fa-map-marked-alt"></i>
            </div>
            <h3>Directions Régionales</h3>
            <p>
              Nos 48 directions régionales assurent notre présence et nos
              services dans toutes les wilayas du pays.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.resourcesSection}>
        <h2>Ressources pour les employés</h2>
        <div className={styles.resourcesGrid}>
          <div className={styles.resourceItem}>
            <div className={styles.resourceIcon}>
              <i className="fas fa-file-alt"></i>
            </div>
            <h3>Formulaires</h3>
            <p>
              Demandes de congés, notes de frais, formulaires administratifs
            </p>
            <Link to="/formulaires" className={styles.resourceLink}>
              Accéder
            </Link>
          </div>
          <div className={styles.resourceItem}>
            <div className={styles.resourceIcon}>
              <i className="fas fa-clipboard-list"></i>
            </div>
            <h3>Procédures</h3>
            <p>Guides et procédures internes pour toutes les directions</p>
            <Link to="/procedures" className={styles.resourceLink}>
              Accéder
            </Link>
          </div>
          <div className={styles.resourceItem}>
            <div className={styles.resourceIcon}>
              <i className="fas fa-download"></i>
            </div>
            <h3>Téléchargements</h3>
            <p>Logiciels, modèles de documents et ressources utiles</p>
            <Link to="/telechargements" className={styles.resourceLink}>
              Accéder
            </Link>
          </div>
          <div className={styles.resourceItem}>
            <div className={styles.resourceIcon}>
              <i className="fas fa-hard-hat"></i>
            </div>
            <h3>HSE</h3>
            <p>Santé, sécurité et environnement de travail</p>
            <Link to="/hse" className={styles.resourceLink}>
              Accéder
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.communicationSection}>
        <h2>Restez informés</h2>
        <div className={styles.communicationContent}>
          <div className={styles.communicationText}>
            <p>
              La communication interne est essentielle pour notre réussite
              collective. Retrouvez toutes les informations importantes via nos
              différents canaux :
            </p>
            <ul className={styles.communicationList}>
              <li>
                <i className="fas fa-newspaper"></i>
                <Link to="/actualites">Actualités</Link>
              </li>

              <li>
                <i className="fas fa-bullhorn"></i>
                <Link to="/communiques-internes">Communiqués internes</Link>
              </li>
              <li>
                <i className="fas fa-file-contract"></i>
                <Link to="/notes-d-information">Notes d'information</Link>
              </li>
              <li>
                <i className="fas fa-user-tie"></i>
                <Link to="/mot-du-pdg">Mot du PDG</Link>
              </li>
            </ul>
          </div>
          <div className={styles.communicationImage}>
            <img src={Communication} alt="Communication interne" />
          </div>
        </div>
      </section>

      <section className={styles.valuesSection}>
        <h2>Nos valeurs et principes</h2>
        <p className={styles.valuesIntro}>
          Ces principes guident nos actions au quotidien et définissent notre
          culture d'entreprise :
        </p>
        <div className={styles.valuesGrid}>
          <div className={styles.valueItem}>
            <div className={styles.valueIcon}>
              <i className="fas fa-award"></i>
            </div>
            <h3>Excellence</h3>
            <p>Nous visons l'excellence dans tous nos services et processus</p>
          </div>
          <div className={styles.valueItem}>
            <div className={styles.valueIcon}>
              <i className="fas fa-lightbulb"></i>
            </div>
            <h3>Innovation</h3>
            <p>Nous encourageons l'innovation et les idées nouvelles</p>
          </div>
          <div className={styles.valueItem}>
            <div className={styles.valueIcon}>
              <i className="fas fa-balance-scale"></i>
            </div>
            <h3>Intégrité</h3>
            <p>Nous agissons avec éthique et transparence</p>
          </div>
          <div className={styles.valueItem}>
            <div className={styles.valueIcon}>
              <i className="fas fa-users"></i>
            </div>
            <h3>Esprit d'équipe</h3>
            <p>Nous valorisons la collaboration et le respect mutuel</p>
          </div>
        </div>
        <div className={styles.valuesLinks}>
          <Link to="/nos-valeurs" className={styles.valuesLink}>
            Découvrir nos valeurs
          </Link>
          <Link to="/code-ethique" className={styles.valuesLink}>
            Consulter notre code d'éthique
          </Link>
        </div>
      </section>

      <section className={styles.participationSection}>
        <h2>Participation et engagement</h2>
        <div className={styles.participationContent}>
          <div className={styles.participationText}>
            <p>
              Chez Algérie Télécom, nous croyons que chaque collaborateur peut
              contribuer à l'amélioration continue de notre entreprise.
              Plusieurs initiatives sont mises en place pour favoriser votre
              participation active :
            </p>
            <ul className={styles.participationList}>
              <li>
                <i className="fas fa-comments"></i>
                <span>Forum de discussion et boîte à idées</span>
              </li>
              <li>
                <i className="fas fa-hands-helping"></i>
                <span>Comités de participation et groupes de travail</span>
              </li>
              <li>
                <i className="fas fa-trophy"></i>
                <span>Programme de reconnaissance des employés</span>
              </li>
              <li>
                <i className="fas fa-user-graduate"></i>
                <span>Formation continue et développement des compétences</span>
              </li>
            </ul>
            <Link
              to="/comite-participation"
              className={styles.participationLink}
            >
              En savoir plus sur nos comités de participation
            </Link>
          </div>
          <div className={styles.participationImage}>
            <img src={participation} alt="Réunion collaborative" />
          </div>
        </div>
      </section>

      <section className={styles.opportunitiesSection}>
        <h2>Opportunités internes</h2>
        <p className={styles.opportunitiesIntro}>
          Évoluez dans votre carrière au sein d'Algérie Télécom
        </p>
        <div className={styles.opportunitiesContent}>
          <Link to="/appels-a-candidature" className={styles.opportunityCard}>
            <div className={styles.opportunityIcon}>
              <i className="fas fa-briefcase"></i>
            </div>
            <h3>Appels à candidature</h3>
            <p>
              Découvrez les postes ouverts et les opportunités d'évolution
              interne
            </p>
            <span className={styles.opportunityLink}>Consulter les offres</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Presentation;
