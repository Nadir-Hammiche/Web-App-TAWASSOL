// src/App.js (algerie-telecome)
import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import axios from "axios";
import Header from "./components/Header";
import Footer from "./components/Footer";
import MainContent from "./components/MainContent";
import Actualites from "./components/pages/Actualites"; // Renamed from ActualitesNationales
import HseAdmin from "./components/pages/HseAdmin"; // Renamed from ActualitesNationales
import Presentation from "./components/pages/Presentation";
import MotDuPDG from "./components/pages/Motdupdg";
import EditActualites from "./components/pages/EditActualites"; // Renamed from ActualitesRegionales
import CommuniquesInternes from "./components/pages/CommuniquesInternes";
import CommuniquesDePresse from "./components/pages/CommuniquesDePresse";
import VeilleMediatique from "./components/pages/VeilleMediatique";
import Live from "./components/pages/Live";
import AppelsACandidature from "./components/pages/AppelsACandidature";
import Formulaires from "./components/pages/Formulaires";
import Procedures from "./components/pages/Procedures";
import NotesDInformation from "./components/pages/NotesDInformation";
import Reglements from "./components/pages/Reglements";
import Telechargements from "./components/pages/Telechargements";
import HSE from "./components/pages/HSE";
import ComiteParticipation from "./components/pages/ComiteParticipation";
import NosValeurs from "./components/pages/NosValeurs";
import CodeEthique from "./components/pages/CodeEthique";
import CodeEthiqueAdmin from "./components/pages/CodeEthiqueAdmin";
import Organigramme from "./components/pages/Organigramme";
import Settings from "./components/Settings";
import AllMessages from "./components/pages/AllMessages";
import AllReports from "./components/pages/AllReports";
import AppelsACandidatureAdmin from "./components/pages/AppelsACandidatureAdmin";
import "./components/styles.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

// Dynamically determine API URL
const getApiUrl = () =>
  ["localhost", "127.0.0.1", "192.168.1.83"].includes(window.location.hostname)
    ? "http://localhost:5000"
    : process.env.REACT_APP_API_URL || "http://myalgerieproject.ddns.net:5000";

// Simple protected route component
const ProtectedRoute = ({ children, user }) => {
  return user ? children : <Navigate to="/" />;
};

const App = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Initial check (optional, since Header handles it)
    const checkAuth = async () => {
      try {
        const response = await axios.get(`${getApiUrl()}/checkAuth`, {
          withCredentials: true,
        });
        setUser(response.data.user || null);
      } catch (error) {
        console.error(
          "Initial auth check failed:",
          error.response?.data || error.message
        );
        setUser(null);
      }
    };
    checkAuth();
  }, []);

  return (
    <Router>
      <div className="App">
        <Header user={user} setUser={setUser} />{" "}
        {/* Pass user state and setter */}
        <Routes>
          <Route
            path="/"
            element={<MainContent component={<Live />} />} // Default page unchanged
          />
          <Route
            path="/presentation"
            element={<MainContent component={<Presentation />} />}
          />
          <Route
            path="/mot-du-pdg"
            element={<MainContent component={<MotDuPDG />} />}
          />
          <Route
            path="/actualites"
            element={<MainContent component={<Actualites />} />} // Renamed route
          />
          <Route
            path="/edit-actualites"
            element={
              <ProtectedRoute user={user}>
                <MainContent component={<EditActualites />} />
              </ProtectedRoute>
            } // Protected route
          />
          <Route
            path="/communiques-internes"
            element={<MainContent component={<CommuniquesInternes />} />}
          />
          <Route
            path="/communiques-de-presse"
            element={<MainContent component={<CommuniquesDePresse />} />}
          />
          <Route
            path="/veille-mediatique"
            element={<MainContent component={<VeilleMediatique />} />}
          />
          <Route path="/live" element={<MainContent component={<Live />} />} />
          <Route
            path="/appels-a-candidature"
            element={<MainContent component={<AppelsACandidature />} />}
          />
          <Route
            path="/formulaires"
            element={<MainContent component={<Formulaires />} />}
          />
          <Route
            path="/procedures"
            element={<MainContent component={<Procedures />} />}
          />
          <Route
            path="/notes-d-information"
            element={<MainContent component={<NotesDInformation />} />}
          />
          <Route
            path="/reglements"
            element={<MainContent component={<Reglements />} />}
          />
          <Route
            path="/telechargements"
            element={<MainContent component={<Telechargements />} />}
          />
          <Route path="/hse" element={<MainContent component={<HSE />} />} />
          <Route
            path="/comite-participation"
            element={<MainContent component={<ComiteParticipation />} />}
          />
          <Route
            path="/nos-valeurs"
            element={<MainContent component={<NosValeurs />} />}
          />
          <Route
            path="/code-ethique"
            element={<MainContent component={<CodeEthique />} />}
          />
          <Route
            path="/organigramme"
            element={<MainContent component={<Organigramme />} />}
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute user={user}>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/all-messages"
            element={
              <ProtectedRoute user={user}>
                <AllMessages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hse-admin"
            element={
              <ProtectedRoute user={user}>
                <HseAdmin />
              </ProtectedRoute>
            }
          />
          <Route path="/all-reports" element={<AllReports />} />
          <Route path="/ethique-admin" element={<CodeEthiqueAdmin />} />

          <Route path="/cond-admn" element={<AppelsACandidatureAdmin />} />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
