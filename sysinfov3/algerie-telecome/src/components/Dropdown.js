import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const Dropdown = ({ title }) => {
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const getApiUrl = () =>
          ["localhost", "127.0.0.1", "192.168.1.83"].includes(
            window.location.hostname
          )
            ? "http://localhost:5000"
            : "http://myalgerieproject.ddns.net:5000";

        const response = await axios.get(`${getApiUrl()}/user`, {
          withCredentials: true,
        });
        console.log("Full /user response:", response.data);
        if (response.data.success) {
          const role = response.data.role || "user";
          console.log("Fetched user role:", role);
          setUserRole(role);
        } else {
          console.log("User not authenticated, redirecting to login");
          navigate("/login");
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
        if (error.response?.status === 401) {
          console.log("User not authenticated, redirecting to login");
          navigate("/login");
        } else {
          setUserRole("user");
        }
      }
    };

    fetchUserRole();
  }, [navigate]);

  const getItems = () => {
    let items;
    switch (title) {
      case "Accueil":
        items = [
          { name: "Mot au PDG", path: "/mot-du-pdg" },
          { name: "Présentation D'Algérie Telecom", path: "/presentation" },
        ];
        console.log("User role before comparison:", userRole);
        const isPDG = Array.isArray(userRole)
          ? userRole.some((r) => r.toUpperCase() === "PDG")
          : typeof userRole === "string" && userRole.toUpperCase() === "PDG";
        if (isPDG) {
          console.log("PDG role detected, hiding 'Mot au PDG'");
          items = items.filter((item) => item.name !== "Mot au PDG");
        }
        return items;
      case "Actualité":
        return [
          { name: "Actualités", path: "/actualites" },
          
        ];
      case "Ressources et documentation":
        return [
          { name: "Appels à candidature", path: "/appels-a-candidature" },
          { name: "Formulaires", path: "/formulaires" },
          { name: "Procédures", path: "/procedures" },
          
          { name: "Téléchargements", path: "/telechargements" },
        ];
      case "Vie au travail":
        return [
          { name: "HSE", path: "/hse" },
         
          { name: "Nos valeurs", path: "/nos-valeurs" },
          { name: "Code d’éthique", path: "/code-ethique" },
          { name: "Organigramme", path: "/organigramme" },
        ];
      default:
        return [];
    }
  };

  if (userRole === null) {
    return null;
  }

  return (
    <ul className="dropdown">
      {getItems().map((item, index) => (
        <li key={index} style={{ margin: 0 }}>
          <Link
            to={item.path}
            style={{
              display: "block",
              padding: "10px",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            {item.name}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default Dropdown;
