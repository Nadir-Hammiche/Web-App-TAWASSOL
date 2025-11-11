// src/components/MotDuPDG.js
import React, { useEffect } from "react"; // Add useEffect import
import ContactForm from "../ContactForm";

const MotDuPDG = () => {
  useEffect(() => {
    window.scrollTo(0, 0); // Scroll to top on initial load
  }, []); // Empty dependency array ensures this runs only on mount

  return (
    <div>
      {/* Add the ContactForm component here */}
      <ContactForm />
    </div>
  );
};

export default MotDuPDG;
