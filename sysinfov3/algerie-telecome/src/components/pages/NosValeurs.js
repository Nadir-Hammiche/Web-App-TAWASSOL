// ValuesPage.jsx
import React, { useState, useEffect } from "react";
import "../pagescss/NosValeurs.css";

const NosValeurs = () => {
  const [activeValue, setActiveValue] = useState(0);

  const values = [
    {
      id: 1,
      title: "Innovation",
      description:
        "Nous adoptons les technologies les plus récentes pour offrir des services de pointe à tous nos clients à travers l'Algérie.",
      icon: "fas fa-lightbulb",
      color: "blue",
    },
    {
      id: 2,
      title: "Service Client",
      description:
        "Notre priorité est de garantir une expérience exceptionnelle et un support réactif à chaque interaction.",
      icon: "fas fa-users",
      color: "green",
    },
    {
      id: 3,
      title: "Fiabilité",
      description:
        "Nous construisons et maintenons des infrastructures robustes pour assurer des services de télécommunications ininterrompus.",
      icon: "fas fa-shield-alt",
      color: "purple",
    },
    {
      id: 4,
      title: "Excellence",
      description:
        "Nous visons continuellement l'amélioration et l'excellence dans tous nos produits et services.",
      icon: "fas fa-chart-line",
      color: "amber",
    },
    {
      id: 5,
      title: "Connectivité",
      description:
        "Nous relions les personnes, les entreprises et les institutions à travers l'Algérie et au-delà.",
      icon: "fas fa-broadcast-tower",
      color: "red",
    },
    {
      id: 6,
      title: "Inclusion Numérique",
      description:
        "Nous nous engageons à rendre la technologie accessible à tous les Algériens, quelle que soit leur localisation.",
      icon: "fas fa-globe",
      color: "teal",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveValue((prev) => (prev + 1) % values.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [values.length]);
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top on initial load
  }, []); // Empty dependency array ensures this runs only on mount
  return (
    <div className="at-values-page">
      <div className="at-image-container"></div>
      {/* Main Content - sans header et footer */}
      <div className="at-container at-main-content">
        {/* Introduction */}
        <div className="at-intro">
          <h2>Nos Valeurs</h2>
          <h3>Construire une Algérie connectée et innovante</h3>
          <p>
            Chez Algérie Télécom, nos valeurs fondamentales reflètent notre
            engagement envers nos clients, notre nation et notre avenir. Ces
            principes guident chacune de nos actions et façonnent notre vision
            d'une Algérie numérique.
          </p>
        </div>

        {/* Featured Value - Animated Showcase */}
        <div className="at-featured-section">
          <div className={`at-featured-value at-${values[activeValue].color}`}>
            <div className="at-featured-content">
              <div className="at-icon-container">
                <i className={values[activeValue].icon}></i>
              </div>
              <div className="at-featured-text">
                <h3>{values[activeValue].title}</h3>
                <p>{values[activeValue].description}</p>
              </div>
            </div>
          </div>

          {/* Value Selector */}
          <div className="at-value-indicators">
            {values.map((value, index) => (
              <button
                key={value.id}
                onClick={() => setActiveValue(index)}
                className={`at-indicator ${
                  activeValue === index ? "at-active" : ""
                }`}
                aria-label={`Voir la valeur ${value.title}`}
              />
            ))}
          </div>
        </div>

        {/* All Values Grid */}
        <div className="at-values-grid">
          {values.map((value) => (
            <div
              key={value.id}
              className={`at-value-card at-${value.color}`}
              onClick={() => setActiveValue(values.indexOf(value))}
            >
              <div className="at-value-header">
                <div className="at-icon-small">
                  <i className={value.icon}></i>
                </div>
                <h3>{value.title}</h3>
              </div>
              <p>{value.description}</p>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="at-cta-section">
          <h2>Rejoignez-nous dans notre mission</h2>
          <p>
            Découvrez comment Algérie Télécom transforme le paysage numérique de
            notre pays et contribue au développement d'une Algérie moderne et
            connectée.
          </p>
          <button className="at-cta-button">
            En savoir plus sur Algérie Télécom
          </button>
        </div>
      </div>
    </div>
  );
};

export default NosValeurs;
