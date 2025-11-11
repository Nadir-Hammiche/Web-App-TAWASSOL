// src/ContactForm.js
import React, { useState } from "react";
import "./pagescss/ContactForm.css";
import pdg from "./assets/images/pdg.jpg"; // Ensure this path is correct

// Dynamically determine API URL
const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const ContactForm = () => {
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    poste: "",
    sujet: "",
    departement: "",
    message: "",
  });

  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.nom ||
      !formData.prenom ||
      !formData.poste ||
      !formData.sujet ||
      !formData.departement ||
      !formData.message
    ) {
      setError(true);
      setSuccess(false);
      setTimeout(() => setError(false), 1000);
      return;
    }

    try {
      const response = await fetch(`${getApiUrl()}/messages`, {
        // Updated URL
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess(true);
        setFormData({
          nom: "",
          prenom: "",
          poste: "",
          sujet: "",
          departement: "",
          message: "",
        });
      } else {
        alert("Erreur : " + data.error);
      }
    } catch (error) {
      console.error("Erreur lors de l'envoi du message :", error);
      alert("Une erreur s'est produite, veuillez réessayer plus tard.");
    }
  };

  const handleError = (e) => {
    const input = e.target;
    input.classList.add("shake");

    // Remove the class after the animation to reapply if needed
    setTimeout(() => {
      input.classList.remove("shake");
    }, 400);
  };

  return (
    <div>
      {/* Mot du PDG Section */}
      <div className="mot-du-pdg-header">
        <h1>Mot au PDG</h1>
        <p>
          Communiquez directement avec le Président Directeur Général d'Algérie
          Télécom
        </p>
      </div>

      <div className="mot-du-pdg-content">
        <div className="pdg-info">
          <div className="pdg-image">
            <img
              src={pdg}
              alt="PDG d'Algérie Télécom"
              className="pdg-portrait"
            />
          </div>
          <div className="pdg-message">
            <h2>Message du PDG</h2>
            <p>Chers collaborateurs,</p>
            <p>
              Je suis là pour écouter vos idées, vos préoccupations et vos
              suggestions. N'hésitez pas à me contacter directement via ce
              formulaire. Votre contribution est essentielle au développement de
              notre entreprise.
            </p>
            <p>
              Ensemble, faisons d'Algérie Télécom un leader des
              télécommunications en Algérie et en Afrique.
            </p>
            <p className="signature">
              Le Président Directeur Général
              <br />
              Algérie Télécom
            </p>
          </div>
        </div>
      </div>

      {/* Contact Form Section */}
      <div className="contact-form-container">
        <div className="contact-form-right">
          <form
            className={`contact-form ${error ? "shake" : ""}`}
            onSubmit={handleSubmit}
          >
            <label>Nom *</label>
            <input
              type="text"
              onBlur={handleError}
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              placeholder="Votre nom"
              required
            />

            <label>Prénom *</label>
            <input
              type="text"
              onBlur={handleError}
              name="prenom"
              value={formData.prenom}
              onChange={handleChange}
              placeholder="Votre prénom"
              required
            />

            <label>Poste *</label>
            <input
              type="text"
              onBlur={handleError}
              name="poste"
              value={formData.poste}
              onChange={handleChange}
              placeholder="Votre poste"
            />

            <label>Sujet *</label>
            <input
              type="text"
              onBlur={handleError}
              name="sujet"
              value={formData.sujet}
              onChange={handleChange}
              placeholder="Sujet de votre message"
            />

            <label>Département *</label>
            <select
              name="departement"
              onBlur={handleError}
              value={formData.departement}
              onChange={handleChange}
              required
            >
              <option value="">Sélectionnez un département</option>
              <option value="Recherche">Recherche et développement</option>
              <option value="RH">Gestion des ressources humaines</option>
              <option value="Informatique">Informatique</option>
            </select>

            <label>Message *</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Votre message ici..."
              rows="4"
              required
              onBlur={handleError}
            ></textarea>

            <button type="submit">Envoyer</button>
          </form>

          {success && (
            <div className="success-message">
              ✅ Message envoyé avec succès !
            </div>
          )}
          {error && (
            <div className="error-message">❌ Erreur lors de l'envoi.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactForm;
