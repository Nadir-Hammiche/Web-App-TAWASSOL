import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import styles from "../pagescss/ActualitesNationales.module.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import CustomArrow from "../CustomArrow";
import { format } from "date-fns";
import axios from "axios";

// Dynamically determine API URL
const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

const ActualitesNationales = () => {
  const [carouselImages, setCarouselImages] = useState([]);
  const [newsArticles, setNewsArticles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [showCards, setShowCards] = useState(true); // État pour afficher/masquer les cartes

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    prevArrow: <CustomArrow direction="left" />,
    nextArrow: <CustomArrow direction="right" />,
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchCarouselImages();
    fetchNewsArticles();
  }, []);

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

  const handleDetailsClick = (article) => {
    setSelectedArticle(article);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedArticle(null);
  };

  const toggleCards = () => {
    setShowCards((prev) => !prev); // Bascule l'affichage des cartes
  };

  return (
    <div className={styles.newsSection}>
      {/* Modal for Article Details */}
      {showModal && selectedArticle && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <button className={styles.closeButton} onClick={closeModal}>
              <i className="fas fa-times"></i>
            </button>
            <div className={styles.modalContent}>
              <p>
                <strong>Résumé Complet:</strong> {selectedArticle.full_summary}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Carrousel des images */}
      <div className={styles.carouselContainer}>
        <Slider {...sliderSettings}>
          {carouselImages.map((img) => (
            <div key={img.id} className={styles.carouselItem}>
              <img
                src={`${getApiUrl()}/carousel-images/${img.id}/image`}
                alt={`Carrousel ${img.id}`}
              />
            </div>
          ))}
        </Slider>
      </div>

      {/* Actualités Nationales */}
      <div className={styles.hseNewsSection}>
        <h2 className={styles.clickableTitle} onClick={toggleCards}>
          Actualités
        </h2>
        {showCards && (
          <div className={styles.hseNewsCards}>
            {newsArticles.map((article) => (
              <div className={styles.newsCard} key={article.id}>
                <div className={styles.newsImg}>
                  <span className={styles.newsDate}>
                    {format(new Date(article.date), "yyyy-MM-dd")}
                  </span>
                  <img
                    src={`${getApiUrl()}/news-articles/${article.id}/image`}
                    alt={article.title}
                  />
                </div>
                <div className={styles.newsContent}>
                  <h3>{article.title}</h3>
                  <p>{article.summary.substring(0, 100)}</p>
                  <button
                    className={styles.btnMore}
                    onClick={() => handleDetailsClick(article)}
                  >
                    Lire plus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActualitesNationales;