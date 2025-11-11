import React, { useState, useRef, useEffect } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "../pagescss/ActualitesRegionales.css";
import CustomArrow from "../CustomArrow";
import { format } from "date-fns";
import axios from "axios";

// Dynamically determine API URL
const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

// Helper function to format date for input type="date"
const formatDateForInput = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toISOString().split("T")[0]; // Returns YYYY-MM-DD
};

const ActualitesRegionales = () => {
  const [newsArticles, setNewsArticles] = useState([]);
  const [carouselImages, setCarouselImages] = useState([]);
  const [newCarouselImage, setNewCarouselImage] = useState(null);
  const [newArticle, setNewArticle] = useState({
    image: null,
    date: "",
    title: "",
    summary: "",
    fullSummary: "",
  });

  const titleInputRef = useRef(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [selectedArticleId, setSelectedArticleId] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [imageError, setImageError] = useState("");
  const [carouselError, setCarouselError] = useState("");
  const [showModal, setShowModal] = useState(false); // Modal visibility
  const [selectedArticle, setSelectedArticle] = useState(null); // For modal

  useEffect(() => {
    fetchNewsArticles();
    fetchCarouselImages();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top on initial load
  }, []); // Empty dependency array ensures this runs only on mount

  const fetchNewsArticles = async () => {
    try {
      const response = await axios.get(`${getApiUrl()}/news-articles`, {
        withCredentials: true,
      });
      console.log("📩 News articles response:", response.data);
      setNewsArticles(response.data);
    } catch (err) {
      console.error(
        "❌ Error fetching news articles:",
        err.response?.data || err.message
      );
    }
  };

  const fetchCarouselImages = async () => {
    try {
      const response = await axios.get(`${getApiUrl()}/carousel-images`, {
        withCredentials: true,
      });
      console.log("📩 Carousel images response:", response.data);
      setCarouselImages(response.data);
    } catch (err) {
      console.error(
        "❌ Error fetching carousel images:",
        err.response?.data || err.message
      );
    }
  };

  const handleDetailsClick = (article) => {
    setSelectedArticle(article);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedArticle(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "image") {
      const file = e.target.files[0];
      if (file) {
        setNewArticle({ ...newArticle, image: file });
      }
    } else {
      setNewArticle({ ...newArticle, [name]: value });
    }
  };

  const handleCarouselChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewCarouselImage(file);
    }
  };

  const handleCarouselSubmit = async (e) => {
    e.preventDefault();
    if (!newCarouselImage) {
      setCarouselError("Veuillez sélectionner un fichier.");
      return;
    } else {
      setCarouselError("");
    }

    const formData = new FormData();
    formData.append("image", newCarouselImage);

    try {
      const response = await axios.post(
        `${getApiUrl()}/carousel-images`,
        formData,
        {
          withCredentials: true,
        }
      );
      console.log("📩 Carousel image upload response:", response.data);
      setCarouselImages((prevImages) => [
        ...prevImages,
        { id: response.data.imageId },
      ]);
      setNewCarouselImage(null);
    } catch (err) {
      console.error(
        "❌ Error uploading carousel image:",
        err.response?.data || err.message
      );
      setCarouselError(
        err.response?.data?.error || "Erreur lors de l'envoi de l'image."
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newArticle.image && !editingArticle) {
      setImageError("Veuillez télécharger une image.");
      return;
    } else {
      setImageError("");
    }

    if (!newArticle.title || !newArticle.summary || !newArticle.date) return;

    const formData = new FormData();
    if (newArticle.image) {
      formData.append("image", newArticle.image);
    }
    formData.append("date", newArticle.date);
    formData.append("title", newArticle.title);
    formData.append("summary", newArticle.summary);
    formData.append("full_summary", newArticle.fullSummary);

    try {
      let response;
      if (editingArticle) {
        response = await axios.put(
          `${getApiUrl()}/news-articles/${editingArticle.id}`,
          formData,
          { withCredentials: true }
        );
      } else {
        response = await axios.post(`${getApiUrl()}/news-articles`, formData, {
          withCredentials: true,
        });
      }
      console.log("📩 Article submission response:", response.data);
      if (editingArticle) {
        setNewsArticles((prevArticles) =>
          prevArticles.map((article) =>
            article.id === editingArticle.id
              ? {
                  ...article,
                  ...newArticle,
                  full_summary: newArticle.fullSummary,
                  image: null,
                }
              : article
          )
        );
      } else {
        setNewsArticles((prevArticles) => [
          ...prevArticles,
          {
            id: response.data.articleId,
            ...newArticle,
            full_summary: newArticle.fullSummary,
            image: null,
          },
        ]);
      }
      resetForm();
    } catch (err) {
      console.error(
        "❌ Error submitting news article:",
        err.response?.data || err.message
      );
      setImageError(
        err.response?.data?.error ||
          (editingArticle
            ? "Erreur lors de la modification de l'article."
            : "Erreur lors de l'envoi de l'article.")
      );
    }
  };

  const resetForm = () => {
    setNewArticle({
      image: null,
      date: "",
      title: "",
      summary: "",
      fullSummary: "",
    });
    setIsFormVisible(false);
    setEditingArticle(null);
    setSelectedArticleId("");
    setAlertMessage("");
    setImageError("");
    setCarouselError("");
  };

  const handleNewArticleClick = () => {
    resetForm();
    setIsFormVisible(true);
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  };

  const handleEditArticleClick = () => {
    if (!selectedArticleId) {
      setAlertMessage("Veuillez sélectionner une actualité à modifier.");
      return;
    }
    setAlertMessage("");
    const article = newsArticles.find(
      (a) => a.id === parseInt(selectedArticleId)
    );
    if (article) {
      console.log("📋 Selected article for editing:", article);
      setNewArticle({
        ...article,
        image: null,
        date: formatDateForInput(article.date),
        fullSummary: article.full_summary || "",
      });
      setIsFormVisible(true);
      setEditingArticle(article);
    }
  };

  const handleDeleteArticleClick = async () => {
    if (!selectedArticleId) {
      setAlertMessage("Veuillez sélectionner une actualité à supprimer.");
      return;
    }
    setAlertMessage("");

    try {
      const response = await axios.delete(
        `${getApiUrl()}/news-articles/${selectedArticleId}`,
        { withCredentials: true }
      );
      console.log("📩 Delete article response:", response.data);
      if (response.data.success) {
        setNewsArticles((prevArticles) =>
          prevArticles.filter((a) => a.id !== parseInt(selectedArticleId))
        );
        setSelectedArticleId("");
        setAlertMessage("Actualité supprimée avec succès !");
      } else {
        throw new Error("Server did not confirm deletion");
      }
    } catch (err) {
      console.error(
        "❌ Error deleting article:",
        err.response?.data || err.message
      );
      setAlertMessage(
        `Erreur lors de la suppression de l'article: ${err.message}`
      );
    }
  };

  const sliderSettings = {
    dots: true, // Re-added to enable carousel dots
    infinite: carouselImages.length > 1,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: carouselImages.length > 1,
    autoplaySpeed: 3000,
    prevArrow: <CustomArrow direction="left" />,
    nextArrow: <CustomArrow direction="right" />,
  };

  const handleDeleteCarouselImage = async (id) => {
    try {
      const response = await axios.delete(
        `${getApiUrl()}/carousel-images/${id}`,
        { withCredentials: true }
      );
      console.log("📩 Delete carousel image response:", response.data);
      if (response.data.success) {
        setCarouselImages((prevImages) =>
          prevImages.filter((image) => image.id !== id)
        );
        setCarouselError("");
      } else {
        throw new Error("Server did not confirm deletion");
      }
    } catch (err) {
      console.error(
        "❌ Error deleting carousel image:",
        err.response?.data || err.message
      );
      setCarouselError(
        `Erreur lors de la suppression de l'image: ${err.message}`
      );
    }
  };

  return (
    <div className="news-container">
      {/* Modal for Article Details */}
      {showModal && selectedArticle && (
        <div className="modal-overlay">
          <div className="modal">
            <button className="close-button" onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            <div className="modal-content">
              <p>
                <strong>Résumé Complet:</strong> {selectedArticle.full_summary}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="sidebar">
        <h2>Menu</h2>
        <form onSubmit={handleCarouselSubmit}>
          <div className="input-group">
            <label htmlFor="carouselImage">
              Image du Carrousel (.jpeg , .png , .webp ) :
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleCarouselChange}
              required
            />
            {carouselError && <p className="alert-message">{carouselError}</p>}
          </div>
          {newCarouselImage && (
            <img
              src={URL.createObjectURL(newCarouselImage)}
              alt="Prévisualisation Carrousel"
              style={{ width: 200, marginTop: 10 }}
            />
          )}
          <button type="submit">Ajouter Image</button>

          <button type="button" onClick={handleNewArticleClick}>
            Ajouter Actualité
          </button>
          <select
            value={selectedArticleId}
            onChange={(e) => setSelectedArticleId(e.target.value)}
          >
            <option value="">Choisir une actualité</option>
            {newsArticles.map((article) => (
              <option key={article.id} value={article.id}>
                {article.title}
              </option>
            ))}
          </select>
          <button type="button" onClick={handleEditArticleClick}>
            Modifier Actualité
          </button>
          <button type="button" onClick={handleDeleteArticleClick}>
            Supprimer Actualité
          </button>

          {alertMessage && <p className="alert-message">{alertMessage}</p>}
        </form>
      </div>

      <div className="carousel-container">
        <h1>Carrousel d'Images</h1>
        <Slider {...sliderSettings}>
          {carouselImages.map((img) => (
            <div key={img.id} className="carousel-item">
              <img
                src={`${getApiUrl()}/carousel-images/${img.id}/image`}
                alt={`Carrousel ${img.id}`}
              />
              <button
                onClick={() => handleDeleteCarouselImage(img.id)}
                className="delete-image-button"
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: "none",
                  border: "none",
                }}
              >
                <span
                  style={{
                    color: "red",
                    fontSize: "20px",
                    fontWeight: "bold",
                  }}
                >
                  ✖
                </span>
              </button>
            </div>
          ))}
        </Slider>

        <div className="news-section">
          <h1>Actualités</h1>

          {isFormVisible && (
            <form onSubmit={handleSubmit} className="centered-form">
              <div className="input-group">
                <label htmlFor="title">Titre :</label>
                <input
                  type="text"
                  name="title"
                  value={newArticle.title}
                  onChange={handleChange}
                  maxLength={150} // Limit title to 150 characters
                  required
                  ref={titleInputRef}
                />
              
              </div>
              <div className="input-group">
                <label htmlFor="date">Date :</label>
                <input
                  type="date"
                  name="date"
                  value={newArticle.date}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <label htmlFor="summary">Résumé :</label>
                <textarea
                  name="summary"
                  value={newArticle.summary}
                  onChange={handleChange}
                  maxLength={250} // Limit summary to 250 characters
                  required
                />
                
              </div>
              <div className="input-group">
                <label htmlFor="fullSummary">Résumé Complet :</label>
                <textarea
                  name="fullSummary"
                  value={newArticle.fullSummary}
                  onChange={handleChange}
                  maxLength={3000} // Limit full summary to 3000 characters
                  required
                />
                
              </div>
              <div className="image-upload">
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  style={{ display: "none" }}
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="upload-button">
                  +
                </label>
                {newArticle.image && (
                  <img
                    src={URL.createObjectURL(newArticle.image)}
                    alt="Prévisualisation"
                    style={{ width: 300 }}
                  />
                )}
                {!newArticle.image && editingArticle && (
                  <img
                    src={`${getApiUrl()}/news-articles/${
                      editingArticle.id
                    }/image`}
                    alt="Image existante"
                    style={{ width: 100 }}
                  />
                )}
              </div>
              {imageError && <p className="error-message">{imageError}</p>}
              <button type="submit">
                {editingArticle ? "Modifier" : "Ajouter"}
              </button>
            </form>
          )}

          <div className="news-grid">
            {newsArticles.map((article) => (
              <div className="news-item" key={article.id}>
                <img
                  src={`${getApiUrl()}/news-articles/${article.id}/image`}
                  alt={`Actualité ${article.id}`}
                />
                <div className="news-content">
                  <span className="date">
                    {format(new Date(article.date), "yyyy-MM-dd")}
                  </span>
                  <h2>{article.title}</h2>
                  <p>{article.summary.substring(0, 100)}</p>
                  <button onClick={() => handleDetailsClick(article)}>
                    Lire la suite
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActualitesRegionales;
