const express = require("express");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();
const port = 5000;

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: [
      "http://localhost:4000",
      "http://localhost:4001",
      "http://192.168.1.83:4000",
      "http://192.168.1.83:4001",
      "http://105.101.163.84:4000",
      "http://105.101.163.84:4001",
      "http://myalgerieproject.ddns.net:4000",
      "http://myalgerieproject.ddns.net:4001",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Multer setup for file uploads with dynamic destination
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "_" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "_" + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = {
      hse_actualites: ["image/jpeg", "image/png", "image/webp"],
      hse_documents: ["application/pdf"],
      hse_videos: ["video/mp4"],
      hse_reports: ["image/jpeg", "image/png", "image/webp"],
      news_articles: ["image/jpeg", "image/png", "image/webp"], // Add for news articles
      carousel_images: ["image/jpeg", "image/png", "image/webp"], // Add for carousel images
    };
    const section = req.path.includes("actualites")
      ? "hse_actualites"
      : req.path.includes("documents")
      ? "hse_documents"
      : req.path.includes("videos")
      ? "hse_videos"
      : req.path.includes("reports")
      ? "hse_reports"
      : req.path.includes("news-articles")
      ? "news_articles"
      : req.path.includes("carousel-images")
      ? "carousel_images"
      : "default";
    if (allowedTypes[section] && allowedTypes[section].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Only ${allowedTypes[section]?.join(", ") || "specific file types"} are allowed for ${section}`
        ),
        false
      );
    }
  },
});

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Test database connection
pool
  .connect()
  .then(() => console.log("✅ Connected to PostgreSQL"))
  .catch((err) => console.error("❌ Database connection error:", err));

// Create tables programmatically
async function createTables() {
  try {
    const usersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'USER',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(usersTableQuery);
    console.log("✅ Users table created");

    const newsArticlesTableQuery = `
      CREATE TABLE IF NOT EXISTS news_articles (
        id SERIAL PRIMARY KEY,
        image BYTEA,
        date DATE NOT NULL,
        title VARCHAR(255) NOT NULL,
        summary TEXT NOT NULL,
        full_summary TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(newsArticlesTableQuery);
    console.log("✅ News articles table created");

    const carouselImagesTableQuery = `
      CREATE TABLE IF NOT EXISTS carousel_images (
        id SERIAL PRIMARY KEY,
        image BYTEA,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(carouselImagesTableQuery);
    console.log("✅ Carousel images table created");

    const messagesTableQuery = `
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        prenom VARCHAR(255) NOT NULL,
        poste VARCHAR(255) NOT NULL,
        sujet VARCHAR(255) NOT NULL,
        departement VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        "read" BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(messagesTableQuery);
    console.log("✅ Messages table created");

    const hseStatsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_stats (
        id SERIAL PRIMARY KEY,
        jours_sans_accident INTEGER NOT NULL DEFAULT 0,
        formations_realisees INTEGER NOT NULL DEFAULT 0,
        exercices_securite INTEGER NOT NULL DEFAULT 0,
        certifications_obtenues INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseStatsTableQuery);
    console.log("✅ HSE Stats table created");

    const hseAlertsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_alerts (
        id SERIAL PRIMARY KEY,
        message TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseAlertsTableQuery);
    console.log("✅ HSE Alerts table created");

    const hseActualitesTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_actualites (
        id SERIAL PRIMARY KEY,
        date DATE NOT NULL,
        titre VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        image VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseActualitesTableQuery);
    console.log("✅ HSE Actualites table created");

    const hseDocumentsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_documents (
        id SERIAL PRIMARY KEY,
        titre VARCHAR(255) NOT NULL,
        lien VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseDocumentsTableQuery);
    console.log("✅ HSE Documents table created");

    const hseVideosTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_videos (
        id SERIAL PRIMARY KEY,
        titre VARCHAR(255) NOT NULL,
        lien VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseVideosTableQuery);
    console.log("✅ HSE Videos table created");

    const hseReportsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_reports (
        id SERIAL PRIMARY KEY,
        type VARCHAR(255) NOT NULL,
        lieu VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        photo VARCHAR(255),
        anonyme BOOLEAN DEFAULT FALSE,
        "read" BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseReportsTableQuery);
    console.log("✅ HSE Reports table created");
  } catch (err) {
    console.error("❌ Error creating tables:", err);
  }
}

createTables();

// Register route (POST)
app.post("/register", async (req, res) => {
  try {
    console.log("📩 Register request received:", req.body);
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const currentUserCookie = req.cookies.user;

    const hashedPassword = await bcrypt.hash(password, 10);
    console.log("🔐 Hashed password:", hashedPassword);

    const result = await pool.query(
      "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING id, username, email, role",
      [username, email, hashedPassword]
    );
    console.log("✅ User registered with ID:", result.rows[0].id);

    const userData = result.rows[0];
    res.cookie(
      "user",
      JSON.stringify(userData),
      {
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
        path: "/",
        maxAge: 24 * 60 * 60 * 1000,
      }
    );

    if (currentUserCookie && req.path === "/register") {
      console.log("ℹ️ Preserving current user cookie:", currentUserCookie);
      res.cookie(
        "user",
        currentUserCookie,
        {
          httpOnly: true,
          secure: false,
          sameSite: "Lax",
          path: "/",
          maxAge: 24 * 60 * 60 * 1000,
        }
      );
    }

    res.status(201).json({ success: true, user: userData });
  } catch (error) {
    console.error("❌ Registration error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Login route (POST)
app.post("/login", async (req, res) => {
  try {
    console.log("📩 Login request received:", req.body);
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    console.log("🔍 User found:", result.rows[0]);

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("🔐 Password match:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ error: "Invalid username or password" });
    }

    res.cookie(
      "user",
      JSON.stringify({ id: user.id, username: user.username, email: user.email, role: user.role }),
      {
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
        path: "/",
        maxAge: 24 * 60 * 60 * 1000,
      }
    );

    res.json({
      success: true,
      user: { id: user.id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Logout route (POST)
app.post("/logout", (req, res) => {
  res.clearCookie("user", { path: "/" });
  res.json({ success: true, message: "Logged out" });
});

// Update user route (POST)
app.post("/update-user", async (req, res) => {
  const { userId, username, email, oldPassword, password, role } = req.body;

  try {
    if (!userId || !username || !email) {
      console.log("❌ Missing required fields:", { userId, username, email });
      return res.status(400).json({ error: "Missing required fields" });
    }

    const userResult = await pool.query("SELECT * FROM users WHERE id = $1", [userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = userResult.rows[0];
    const requestingUser = req.cookies.user ? JSON.parse(req.cookies.user) : null;
    if (!requestingUser || requestingUser.role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    if (password) {
      if (!oldPassword) {
        return res.status(400).json({ error: "Old password is required" });
      }
      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: "Old password is incorrect" });
      }
    }

    let query;
    let values;

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      query = `
        UPDATE users 
        SET username = $1, email = $2, password = $3, role = $4 
        WHERE id = $5 
        RETURNING id, username, email, role
      `;
      values = [username, email, hashedPassword, role || user.role, userId];
    } else {
      query = `
        UPDATE users 
        SET username = $1, email = $2, role = $3 
        WHERE id = $4 
        RETURNING id, username, email, role
      `;
      values = [username, email, role || user.role, userId];
    }

    console.log("📩 Update query:", query);
    console.log("📩 Update values:", values);

    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    console.log("✅ Updated user:", result.rows[0]);

    if (userId === requestingUser.id) {
      res.cookie(
        "user",
        JSON.stringify(result.rows[0]),
        {
          httpOnly: true,
          secure: false,
          sameSite: "Lax",
          path: "/",
          maxAge: 24 * 60 * 60 * 1000,
        }
      );
    }

    res.json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error("❌ Update error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Check authentication
app.get("/checkAuth", (req, res) => {
  const userCookie = req.cookies.user;
  console.log("🔍 Checking auth - Raw cookies:", req.headers.cookie);
  console.log("🔍 Parsed user cookie:", userCookie);
  if (userCookie) {
    const user = JSON.parse(userCookie);
    console.log("✅ Authenticated user:", user);
    return res.json({ user });
  } else {
    console.log("⚠️ No user cookie found");
    return res.status(401).json({ message: "Not authenticated" });
  }
});

// Messages routes
app.post("/messages", async (req, res) => {
  try {
    const { nom, prenom, poste, sujet, departement, message } = req.body;

    if (!nom || !prenom || !poste || !sujet || !departement || !message) {
      return res.status(400).json({ error: "Tous les champs sont requis." });
    }

    const newMessage = await pool.query(
      `INSERT INTO messages (nom, prenom, poste, sujet, departement, message, "read") 
       VALUES ($1, $2, $3, $4, $5, $6, false) RETURNING *`,
      [nom, prenom, poste, sujet, departement, message]
    );

    return res.status(201).json({
      message: "Message enregistré avec succès !",
      data: newMessage.rows[0],
    });
  } catch (error) {
    console.error("❌ Error saving message:", error);
    return res.status(500).json({ error: "Erreur interne du serveur." });
  }
});

app.get("/messages", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);

    if (user.role !== "PDG") {
      return res.status(403).json({ error: "Access denied" });
    }

    const allMessages = await pool.query("SELECT * FROM messages ORDER BY id DESC");
    console.log("Messages sent to frontend:", allMessages.rows);
    res.json(allMessages.rows);
  } catch (error) {
    console.error("❌ Error fetching messages:", error);
    res.status(500).json({ error: "Erreur lors de la récupération des messages." });
  }
});

app.post("/messages/markAsRead", async (req, res) => {
  try {
    await pool.query('UPDATE messages SET "read" = true WHERE "read" = false');
    res.json({ message: "Messages marked as read" });
  } catch (error) {
    console.error("❌ Error marking messages as read:", error);
    res.status(500).json({ error: "Erreur interne du serveur." });
  }
});

app.delete("/messages/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM messages WHERE id = $1", [id]);
    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting message:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/messages", async (req, res) => {
  try {
    await pool.query("DELETE FROM messages");
    res.json({ message: "All messages deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting all messages:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// News Articles Routes
app.post("/news-articles", upload.single("image"), async (req, res) => {
  try {
    const { date, title, summary, fullSummary } = req.body;
    let imageBuffer = null;

    if (req.file) {
      imageBuffer = fs.readFileSync(req.file.path);
      fs.unlinkSync(req.file.path);
    }

    const query = `
      INSERT INTO news_articles (image, date, title, summary, full_summary)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `;
    const values = [imageBuffer, date, title, summary, fullSummary || ""];

    const result = await pool.query(query, values);
    console.log(`✅ News article saved with ID: ${result.rows[0].id}`);

    res.status(201).json({
      success: true,
      message: "News article saved successfully",
      articleId: result.rows[0].id,
    });
  } catch (err) {
    console.error("❌ Error saving news article:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/news-articles", async (req, res) => {
  try {
    console.log(`📩 Request received for /news-articles from ${req.ip}`);
    const result = await pool.query(
      "SELECT id, date, title, summary, full_summary, created_at FROM news_articles ORDER BY created_at DESC"
    );
    console.log(`✅ Retrieved ${result.rows.length} news articles`);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error retrieving news articles:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/news-articles/:id/image", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT image FROM news_articles WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0 || !result.rows[0].image) {
      return res.status(404).json({ error: "Image not found" });
    }

    res.setHeader("Content-Type", "image/jpeg");
    res.send(result.rows[0].image);
  } catch (err) {
    console.error("❌ Error retrieving news article image:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.put("/news-articles/:id", upload.single("image"), async (req, res) => {
  try {
    const { id } = req.params;
    const { date, title, summary, full_summary } = req.body;
    let imageBuffer = null;

    if (req.file) {
      imageBuffer = fs.readFileSync(req.file.path);
      fs.unlinkSync(req.file.path);
    }

    const query = `
      UPDATE news_articles
      SET date = $1, title = $2, summary = $3, full_summary = $4, image = COALESCE($5, image)
      WHERE id = $6
      RETURNING id
    `;
    const values = [date, title, summary, full_summary || "", imageBuffer, id];

    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Article not found" });
    }

    res.json({ success: true, articleId: result.rows[0].id });
  } catch (err) {
    console.error("❌ Error updating news article:", err);
    res.status(500).json({ error: "Internal Server Error", details: err.message });
  }
});

app.delete("/news-articles/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM news_articles WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Article not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error deleting news article:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Carousel Images Routes
app.post("/carousel-images", upload.single("image"), async (req, res) => {
  try {
    let imageBuffer = null;

    if (req.file) {
      imageBuffer = fs.readFileSync(req.file.path);
      fs.unlinkSync(req.file.path);
    } else {
      return res.status(400).json({ error: "Image is required" });
    }

    const query = `
      INSERT INTO carousel_images (image)
      VALUES ($1)
      RETURNING id
    `;
    const values = [imageBuffer];

    const result = await pool.query(query, values);
    console.log(`✅ Carousel image saved with ID: ${result.rows[0].id}`);

    res.status(201).json({
      success: true,
      message: "Carousel image saved successfully",
      imageId: result.rows[0].id,
    });
  } catch (err) {
    console.error("❌ Error saving carousel image:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/carousel-images", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, created_at FROM carousel_images ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error retrieving carousel images:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/carousel-images/:id/image", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT image FROM carousel_images WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0 || !result.rows[0].image) {
      return res.status(404).json({ error: "Image not found" });
    }

    res.setHeader("Content-Type", "image/jpeg");
    res.send(result.rows[0].image);
  } catch (err) {
    console.error("❌ Error retrieving carousel image:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.delete("/carousel-images/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM carousel_images WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Carousel image not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Error deleting carousel image:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Users routes
app.get("/users", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const result = await pool.query("SELECT id, username, email, role FROM users");
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching users:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

app.post("/delete-user", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID is required" });
    }

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id",
      [userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting user:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// HSE Stats Routes
app.get("/hse/stats", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM hse_stats ORDER BY updated_at DESC LIMIT 1");
    res.json(result.rows[0] || {});
  } catch (error) {
    console.error("❌ Error fetching HSE stats:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/hse/stats", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { jours_sans_accident, formations_realisees, exercices_securite, certifications_obtenues } = req.body;
    const result = await pool.query(
      "INSERT INTO hse_stats (jours_sans_accident, formations_realisees, exercices_securite, certifications_obtenues) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO UPDATE SET jours_sans_accident = $1, formations_realisees = $2, exercices_securite = $3, certifications_obtenues = $4, updated_at = CURRENT_TIMESTAMP RETURNING *",
      [jours_sans_accident, formations_realisees, exercices_securite, certifications_obtenues]
    );
    res.json({ success: true, stats: result.rows[0] });
  } catch (error) {
    console.error("❌ Error updating HSE stats:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// HSE Alerts Routes
app.get("/hse/alerts", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM hse_alerts ORDER BY updated_at DESC LIMIT 1");
    res.json(result.rows[0] || { message: "" });
  } catch (error) {
    console.error("❌ Error fetching HSE alerts:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/hse/alerts", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { message } = req.body;
    const result = await pool.query(
      "INSERT INTO hse_alerts (message) VALUES ($1) ON CONFLICT (id) DO UPDATE SET message = $1, updated_at = CURRENT_TIMESTAMP RETURNING *",
      [message]
    );
    res.json({ success: true, alert: result.rows[0] });
  } catch (error) {
    console.error("❌ Error updating HSE alerts:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// HSE Actualites Routes
app.get("/hse/actualites", async (req, res) => {
  try {
    const result = await pool.query("SELECT id, date, titre, description, image, created_at FROM hse_actualites ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching HSE actualites:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/hse/actualites", upload.fields([{ name: "image", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 POST /hse/actualites received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { date, titre, description, full_description } = req.body;
    let image = "";
    if (req.files && req.files.image && req.files.image.length > 0) {
      image = req.files.image[0].filename;
      console.log("✅ Image uploaded:", image);
    }
    const result = await pool.query(
      "INSERT INTO hse_actualites (date, titre, description, full_description, image) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [date, titre, description, full_description || "", image]
    );
    console.log("✅ Actualite saved:", result.rows[0]);
    res.json({ success: true, actualite: result.rows[0] });
  } catch (error) {
    console.error("❌ Error adding HSE actualite:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.put("/hse/actualites", upload.fields([{ name: "image", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 PUT /hse/actualites received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { id, date, titre, description, full_description } = req.body;
    let image = "";
    if (req.files && req.files.image && req.files.image.length > 0) {
      image = req.files.image[0].filename;
      console.log("✅ Image uploaded:", image);
    } else {
      const existing = await pool.query("SELECT image FROM hse_actualites WHERE id = $1", [id]);
      image = existing.rows[0]?.image || "";
    }
    const result = await pool.query(
      "UPDATE hse_actualites SET date = $1, titre = $2, description = $3, full_description = $4, image = $5 WHERE id = $6 RETURNING *",
      [date, titre, description, full_description || "", image, id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Actualite not found" });
    console.log("✅ Actualite updated:", result.rows[0]);
    res.json({ success: true, actualite: result.rows[0] });
  } catch (error) {
    console.error("❌ Error updating HSE actualite:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.delete("/hse/actualites/:id", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const result = await pool.query("DELETE FROM hse_actualites WHERE id = $1 RETURNING *", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "Actualite not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting HSE actualite:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// New endpoint to get a specific actualité with full description
app.get("/hse/actualites/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM hse_actualites WHERE id = $1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Actualité not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error fetching specific actualite:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// HSE Documents Routes
app.get("/hse/documents", async (req, res) => {
  try {
    const result = await pool.query("SELECT id, titre, lien, created_at FROM hse_documents ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching HSE documents:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/hse/documents", upload.fields([{ name: "file", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 POST /hse/documents received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { titre } = req.body;
    let lien = "";
    if (req.files && req.files.file && req.files.file.length > 0) {
      lien = req.files.file[0].filename;
      console.log("✅ File uploaded:", lien);
    }
    const result = await pool.query(
      "INSERT INTO hse_documents (titre, lien) VALUES ($1, $2) RETURNING *",
      [titre, lien]
    );
    console.log("✅ Document saved:", result.rows[0]);
    res.json({ success: true, document: result.rows[0] });
  } catch (error) {
    console.error("❌ Error adding HSE document:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.put("/hse/documents", upload.fields([{ name: "file", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 PUT /hse/documents received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { id, titre } = req.body;
    let lien = "";
    if (req.files && req.files.file && req.files.file.length > 0) {
      lien = req.files.file[0].filename;
      console.log("✅ File uploaded:", lien);
    } else {
      const existing = await pool.query("SELECT lien FROM hse_documents WHERE id = $1", [id]);
      lien = existing.rows[0]?.lien || "";
    }
    const result = await pool.query(
      "UPDATE hse_documents SET titre = $1, lien = $2 WHERE id = $3 RETURNING *",
      [titre, lien, id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Document not found" });
    console.log("✅ Document updated:", result.rows[0]);
    res.json({ success: true, document: result.rows[0] });
  } catch (error) {
    console.error("❌ Error updating HSE document:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.delete("/hse/documents/:id", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const result = await pool.query("DELETE FROM hse_documents WHERE id = $1 RETURNING *", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "Document not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting HSE document:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// HSE Videos Routes
app.get("/hse/videos", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM hse_videos ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching HSE videos:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

app.post("/hse/videos", upload.fields([{ name: "file", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 POST /hse/videos received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { titre } = req.body;
    let lien = "";
    if (req.files && req.files.file && req.files.file.length > 0) {
      lien = req.files.file[0].filename;
      console.log("✅ File uploaded:", lien);
    }
    const result = await pool.query(
      "INSERT INTO hse_videos (titre, lien) VALUES ($1, $2) RETURNING *",
      [titre, lien]
    );
    console.log("✅ Video saved:", result.rows[0]);
    res.json({ success: true, video: result.rows[0] });
  } catch (error) {
    console.error("❌ Error adding HSE video:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.put("/hse/videos", upload.fields([{ name: "file", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 PUT /hse/videos received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { id, titre } = req.body;
    let lien = "";
    if (req.files && req.files.file && req.files.file.length > 0) {
      lien = req.files.file[0].filename;
      console.log("✅ File uploaded:", lien);
    } else {
      const existing = await pool.query("SELECT lien FROM hse_videos WHERE id = $1", [id]);
      lien = existing.rows[0]?.lien || "";
    }
    const result = await pool.query(
      "UPDATE hse_videos SET titre = $1, lien = $2 WHERE id = $3 RETURNING *",
      [titre, lien, id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Video not found" });
    console.log("✅ Video updated:", result.rows[0]);
    res.json({ success: true, video: result.rows[0] });
  } catch (error) {
    console.error("❌ Error updating HSE video:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

app.delete("/hse/videos/:id", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie || JSON.parse(userCookie).role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized" });
    }
    const { id } = req.params;
    const result = await pool.query("DELETE FROM hse_videos WHERE id = $1 RETURNING *", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "Video not found" });
    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting HSE video:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// HSE Reports Routes
app.post("/hse/reports", upload.fields([{ name: "photo", maxCount: 1 }]), async (req, res) => {
  try {
    console.log("📩 POST /hse/reports received:", req.body, req.files);
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const { type, lieu, description, anonyme } = req.body;

    // Validate required fields
    if (!type || !lieu || !description) {
      return res.status(400).json({ error: "Type, lieu, and description are required" });
    }

    let photo = null; // Use null instead of empty string for consistency
    if (req.files && req.files.photo && req.files.photo.length > 0) {
      photo = `/uploads/${req.files.photo[0].filename}`; // Store full path for easier frontend access
      console.log("✅ Photo uploaded:", photo);
    }

    const result = await pool.query(
      `INSERT INTO hse_reports (type, lieu, description, photo, anonyme, "read", created_at) 
       VALUES ($1, $2, $3, $4, $5, false, CURRENT_TIMESTAMP) RETURNING *`,
      [type, lieu, description, photo, anonyme === "true"]
    );
    console.log("✅ Report saved:", result.rows[0]);
    res.status(201).json({ success: true, report: result.rows[0] });
  } catch (error) {
    console.error("❌ Error adding HSE report:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// New endpoint to fetch all reports (read and unread)
app.get("/hse/all-reports", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const result = await pool.query(
      `SELECT id, type, lieu, description, photo, anonyme, "read", created_at 
       FROM hse_reports 
       ORDER BY created_at DESC`
    );
    console.log("✅ All reports fetched:", result.rows);
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching all reports:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// Existing endpoint for latest report (kept for potential future use)
app.get("/hse/latest-report", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const result = await pool.query(
      `SELECT id, type, lieu, description, photo, anonyme, created_at 
       FROM hse_reports 
       WHERE "read" = false 
       ORDER BY created_at DESC 
       LIMIT 1`
    );
    const latestReport = result.rows[0] || null;

    res.json(latestReport);
  } catch (error) {
    console.error("❌ Error fetching latest report:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// New endpoint to mark all unread reports as read
app.post("/hse/mark-all-reports-as-read", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const result = await pool.query(
      'UPDATE hse_reports SET "read" = true WHERE "read" = false RETURNING *'
    );
    console.log(`✅ Marked ${result.rowCount} reports as read`);
    res.json({ success: true, message: "All reports marked as read", updatedCount: result.rowCount });
  } catch (error) {
    console.error("❌ Error marking all reports as read:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// New endpoint to mark a specific report as read
app.post("/hse/mark-report-as-read/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`📩 Received request to mark report ${id} as read`);
    const userCookie = req.cookies.user;
    console.log("🔍 User cookie:", userCookie);
    if (!userCookie) {
      console.log("❌ No user cookie found");
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "PDG") {
      console.log(`❌ Access denied for user role: ${user.role}`);
      return res.status(403).json({ error: "Access denied" });
    }

    // First, check if the report exists
    const reportCheck = await pool.query('SELECT * FROM hse_reports WHERE id = $1', [id]);
    if (reportCheck.rowCount === 0) {
      console.log(`❌ Report ${id} not found`);
      return res.status(404).json({ error: "Report not found" });
    }

    // Update the report to mark as read (even if already read, this won't fail)
    const result = await pool.query(
      'UPDATE hse_reports SET "read" = true WHERE id = $1 RETURNING *',
      [id]
    );

    console.log(`✅ Marked report ${id} as read:`, result.rows[0]);
    res.json({ success: true, report: result.rows[0] });
  } catch (error) {
    console.error("❌ Error marking report as read:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});


// Delete a single report
app.delete("/hse/reports/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const result = await pool.query('DELETE FROM hse_reports WHERE id = $1 RETURNING *', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    res.json({ success: true, message: "Report deleted successfully" });
  } catch (error) {
    console.error("Error deleting report:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// Delete all reports
app.delete("/hse/reports", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    await pool.query('DELETE FROM hse_reports');
    res.json({ success: true, message: "All reports deleted successfully" });
  } catch (error) {
    console.error("Error deleting all reports:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});


// Code of Ethics Routes
// Get all sections
app.get("/code-ethique/sections", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM code_ethique_sections ORDER BY display_order ASC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching Code Ethique sections:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Add a new section
app.post("/code-ethique/sections", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { title, content, icon } = req.body;
    if (!title || !content || !icon) {
      return res.status(400).json({ error: "Title, content, and icon are required" });
    }

    // Get the current max display_order to place the new section at the end
    const maxOrderResult = await pool.query(
      "SELECT COALESCE(MAX(display_order), 0) AS max_order FROM code_ethique_sections"
    );
    const displayOrder = maxOrderResult.rows[0].max_order + 1;

    const result = await pool.query(
      `INSERT INTO code_ethique_sections (title, content, icon, display_order) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [title, content, icon, displayOrder]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error adding Code Ethique section:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update a section
app.put("/code-ethique/sections/:id", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { id } = req.params;
    const { title, content, icon } = req.body;
    if (!title || !content || !icon) {
      return res.status(400).json({ error: "Title, content, and icon are required" });
    }

    const result = await pool.query(
      `UPDATE code_ethique_sections 
       SET title = $1, content = $2, icon = $3 
       WHERE id = $4 RETURNING *`,
      [title, content, icon, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Section not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error updating Code Ethique section:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete a section
app.delete("/code-ethique/sections/:id", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM code_ethique_sections WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Section not found" });
    }

    // Reorder the remaining sections
    await pool.query(
      `UPDATE code_ethique_sections 
       SET display_order = display_order - 1 
       WHERE display_order > (SELECT display_order FROM code_ethique_sections WHERE id = $1)`,
      [id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting Code Ethique section:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Reorder sections
app.put("/code-ethique/sections/reorder", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { sections } = req.body;
    if (!Array.isArray(sections)) {
      return res.status(400).json({ error: "Sections must be an array" });
    }

    // Update the display_order for each section
    for (let i = 0; i < sections.length; i++) {
      await pool.query(
        "UPDATE code_ethique_sections SET display_order = $1 WHERE id = $2",
        [i + 1, sections[i].id]
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error reordering Code Ethique sections:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get intro text
app.get("/code-ethique/intro", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM code_ethique_text WHERE type = 'intro' LIMIT 1"
    );
    res.json(result.rows[0] || { content: "" });
  } catch (error) {
    console.error("❌ Error fetching Code Ethique intro:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update intro text
app.post("/code-ethique/intro", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    const result = await pool.query(
      `INSERT INTO code_ethique_text (type, content) 
       VALUES ('intro', $1) 
       ON CONFLICT (type) 
       DO UPDATE SET content = $1, updated_at = CURRENT_TIMESTAMP 
       RETURNING *`,
      [content]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error updating Code Ethique intro:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get commitment text
app.get("/code-ethique/commitment", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM code_ethique_text WHERE type = 'commitment' LIMIT 1"
    );
    res.json(result.rows[0] || { content: "" });
  } catch (error) {
    console.error("❌ Error fetching Code Ethique commitment:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update commitment text
app.post("/code-ethique/commitment", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    const result = await pool.query(
      `INSERT INTO code_ethique_text (type, content) 
       VALUES ('commitment', $1) 
       ON CONFLICT (type) 
       DO UPDATE SET content = $1, updated_at = CURRENT_TIMESTAMP 
       RETURNING *`,
      [content]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error updating Code Ethique commitment:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


async function createTables() {
  try {
    // Existing table creations...
    const usersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'USER',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(usersTableQuery);
    console.log("✅ Users table created");

    const newsArticlesTableQuery = `
      CREATE TABLE IF NOT EXISTS news_articles (
        id SERIAL PRIMARY KEY,
        image BYTEA,
        date DATE NOT NULL,
        title VARCHAR(255) NOT NULL,
        summary TEXT NOT NULL,
        full_summary TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(newsArticlesTableQuery);
    console.log("✅ News articles table created");

    const carouselImagesTableQuery = `
      CREATE TABLE IF NOT EXISTS carousel_images (
        id SERIAL PRIMARY KEY,
        image BYTEA,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(carouselImagesTableQuery);
    console.log("✅ Carousel images table created");

    const messagesTableQuery = `
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        nom VARCHAR(255) NOT NULL,
        prenom VARCHAR(255) NOT NULL,
        poste VARCHAR(255) NOT NULL,
        sujet VARCHAR(255) NOT NULL,
        departement VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        "read" BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(messagesTableQuery);
    console.log("✅ Messages table created");

    const hseStatsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_stats (
        id SERIAL PRIMARY KEY,
        jours_sans_accident INTEGER NOT NULL DEFAULT 0,
        formations_realisees INTEGER NOT NULL DEFAULT 0,
        exercices_securite INTEGER NOT NULL DEFAULT 0,
        certifications_obtenues INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseStatsTableQuery);
    console.log("✅ HSE Stats table created");

    const hseAlertsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_alerts (
        id SERIAL PRIMARY KEY,
        message TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseAlertsTableQuery);
    console.log("✅ HSE Alerts table created");

    const hseActualitesTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_actualites (
        id SERIAL PRIMARY KEY,
        date DATE NOT NULL,
        titre VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        image VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseActualitesTableQuery);
    console.log("✅ HSE Actualites table created");

    const hseDocumentsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_documents (
        id SERIAL PRIMARY KEY,
        titre VARCHAR(255) NOT NULL,
        lien VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseDocumentsTableQuery);
    console.log("✅ HSE Documents table created");

    const hseVideosTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_videos (
        id SERIAL PRIMARY KEY,
        titre VARCHAR(255) NOT NULL,
        lien VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseVideosTableQuery);
    console.log("✅ HSE Videos table created");

    const hseReportsTableQuery = `
      CREATE TABLE IF NOT EXISTS hse_reports (
        id SERIAL PRIMARY KEY,
        type VARCHAR(255) NOT NULL,
        lieu VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        photo VARCHAR(255),
        anonyme BOOLEAN DEFAULT FALSE,
        "read" BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(hseReportsTableQuery);
    console.log("✅ HSE Reports table created");

    // New tables for Code Ethique
    const codeEthiqueSectionsTableQuery = `
      CREATE TABLE IF NOT EXISTS code_ethique_sections (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        icon VARCHAR(50) NOT NULL,
        display_order INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(codeEthiqueSectionsTableQuery);
    console.log("✅ Code Ethique Sections table created");

    const codeEthiqueTextTableQuery = `
      CREATE TABLE IF NOT EXISTS code_ethique_text (
        id SERIAL PRIMARY KEY,
        type VARCHAR(50) NOT NULL UNIQUE, -- 'intro' or 'commitment'
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
    await pool.query(codeEthiqueTextTableQuery);
    console.log("✅ Code Ethique Text table created");

    // Insert default intro and commitment if they don't exist
    await pool.query(
      `INSERT INTO code_ethique_text (type, content) 
       VALUES ('intro', 'Le Code d''Éthique d''Algérie Télécom établit les principes fondamentaux qui guident notre conduite professionnelle...') 
       ON CONFLICT (type) DO NOTHING`
    );
    await pool.query(
      `INSERT INTO code_ethique_text (type, content) 
       VALUES ('commitment', 'En tant que leader national des télécommunications, Algérie Télécom s''engage à maintenir les standards éthiques les plus élevés...') 
       ON CONFLICT (type) DO NOTHING`
    );
    console.log("✅ Default intro and commitment texts inserted");

    // Insert default sections if the table is empty
    const sectionsCount = await pool.query("SELECT COUNT(*) FROM code_ethique_sections");
    if (parseInt(sectionsCount.rows[0].count) === 0) {
      const defaultSections = [
        {
          title: "Message du Président",
          content:
            "Chers collaborateurs, le Code d'Éthique d'Algérie Télécom représente notre engagement collectif envers l'excellence, l'intégrité et la transparence...",
          icon: "fas fa-comment-dots",
          display_order: 1,
        },
        {
          title: "Nos Valeurs Fondamentales",
          content:
            "Notre Code d'Éthique repose sur nos valeurs fondamentales : l'intégrité, la transparence, le respect, l'innovation et l'excellence...",
          icon: "fas fa-star",
          display_order: 2,
        },
        {
          title: "Éthique des Affaires",
          content:
            "Nous nous engageons à mener nos activités avec honnêteté et intégrité...",
          icon: "fas fa-handshake",
          display_order: 3,
        },
        {
          title: "Respect de nos Clients",
          content:
            "Nos clients sont au cœur de nos préoccupations. Nous nous engageons à leur offrir des produits et services de qualité...",
          icon: "fas fa-users",
          display_order: 4,
        },
        {
          title: "Respect des Collaborateurs",
          content:
            "Nous valorisons nos collaborateurs et nous respectons leur diversité...",
          icon: "fas fa-user-friends",
          display_order: 5,
        },
        {
          title: "Protection de l'Environnement",
          content:
            "Nous sommes conscients de notre responsabilité environnementale...",
          icon: "fas fa-leaf",
          display_order: 6,
        },
        {
          title: "Confidentialité et Protection des Données",
          content:
            "Nous attachons une importance capitale à la protection des données personnelles...",
          icon: "fas fa-lock",
          display_order: 7,
        },
        {
          title: "Mise en Application du Code",
          content:
            "Ce Code d'Éthique s'applique à tous les collaborateurs d'Algérie Télécom...",
          icon: "fas fa-check-circle",
          display_order: 8,
        },
      ];

      for (const section of defaultSections) {
        await pool.query(
          `INSERT INTO code_ethique_sections (title, content, icon, display_order) 
           VALUES ($1, $2, $3, $4)`,
          [section.title, section.content, section.icon, section.display_order]
        );
      }
      console.log("✅ Default Code Ethique sections inserted");
    }
  } catch (err) {
    console.error("❌ Error creating tables:", err);
  }
}




// Appels à Candidature Routes
// Get all job postings (public access)
app.get("/appels-candidature", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM appels_candidature ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching appels candidature:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Add a new job posting (admin only)
app.post("/appels-candidature", async (req, res) => {
  try {
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const {
      titre,
      date_publication,
      date_limite,
      lieu,
      statut,
      description,
      competences,
      diplome,
      experience,
    } = req.body;

    if (
      !titre ||
      !date_publication ||
      !date_limite ||
      !lieu ||
      !statut ||
      !description ||
      !competences ||
      !diplome ||
      !experience
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const result = await pool.query(
      `INSERT INTO appels_candidature (titre, date_publication, date_limite, lieu, statut, description, competences, diplome, experience) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        titre,
        date_publication,
        date_limite,
        lieu,
        statut,
        description,
        competences.split(",").map((comp) => comp.trim()),
        diplome,
        experience,
      ]
    );
    res.status(201).json({ success: true, appel: result.rows[0] });
  } catch (error) {
    console.error("❌ Error adding appel candidature:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// Update a job posting (admin only)
app.put("/appels-candidature/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const {
      titre,
      date_publication,
      date_limite,
      lieu,
      statut,
      description,
      competences,
      diplome,
      experience,
    } = req.body;

    if (
      !titre ||
      !date_publication ||
      !date_limite ||
      !lieu ||
      !statut ||
      !description ||
      !competences ||
      !diplome ||
      !experience
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const result = await pool.query(
      `UPDATE appels_candidature 
       SET titre = $1, date_publication = $2, date_limite = $3, lieu = $4, statut = $5, 
           description = $6, competences = $7, diplome = $8, experience = $9, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $10 RETURNING *`,
      [
        titre,
        date_publication,
        date_limite,
        lieu,
        statut,
        description,
        competences.split(",").map((comp) => comp.trim()),
        diplome,
        experience,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Job posting not found" });
    }

    res.json({ success: true, appel: result.rows[0] });
  } catch (error) {
    console.error("❌ Error updating appel candidature:", error);
    res.status(500).json({ error: "Internal Server Error", details: error.message });
  }
});

// Delete a job posting (admin only)
app.delete("/appels-candidature/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const result = await pool.query(
      "DELETE FROM appels_candidature WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Job posting not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("❌ Error deleting appel candidature:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});






// Get a specific job posting (for details view in AppelsACandidature.js)
app.get("/appels-candidature/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "SELECT * FROM appels_candidature WHERE id = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Job posting not found" });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("❌ Error fetching job posting details:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Apply for a job posting (Postuler button in AppelsACandidature.js)
app.post("/appels-candidature/:id/postuler", async (req, res) => {
  try {
    const { id } = req.params;
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated. Please log in to apply." });
    }

    const user = JSON.parse(userCookie);
    const { id: userId, username, email } = user;

    // Check if the job posting exists and is still open
    const jobResult = await pool.query(
      "SELECT statut FROM appels_candidature WHERE id = $1",
      [id]
    );
    if (jobResult.rows.length === 0) {
      return res.status(404).json({ error: "Job posting not found" });
    }
    if (jobResult.rows[0].statut !== "en_cours") {
      return res.status(400).json({ error: "This job posting is closed" });
    }

    // Check if the user has already applied
    const existingApplication = await pool.query(
      "SELECT * FROM job_applications WHERE appel_id = $1 AND user_id = $2",
      [id, userId]
    );
    if (existingApplication.rows.length > 0) {
      return res.status(400).json({ error: "You have already applied for this job" });
    }

    // Insert the application
    const result = await pool.query(
      `INSERT INTO job_applications (appel_id, user_id, username, email) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [id, userId, username, email]
    );

    res.status(201).json({ success: true, message: "Application submitted successfully", application: result.rows[0] });
  } catch (error) {
    console.error("❌ Error submitting job application:", error);
    if (error.code === "23505") { // Unique constraint violation
      return res.status(400).json({ error: "You have already applied for this job" });
    }
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get all applicants for a specific job posting (for AppelsACandidatureAdmin.js)
app.get("/appels-candidature/:id/applicants", async (req, res) => {
  try {
    const { id } = req.params;
    const userCookie = req.cookies.user;
    if (!userCookie) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const result = await pool.query(
      "SELECT id, user_id, username, email, applied_at FROM job_applications WHERE appel_id = $1 ORDER BY applied_at DESC",
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("❌ Error fetching applicants:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


app.get("/user", (req, res) => {
  try {
    const userCookie = req.cookies.user;
    console.log("📩 /user request received, cookie:", userCookie);

    if (!userCookie) {
      console.log("❌ No user cookie found");
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }

    const user = JSON.parse(userCookie);
    console.log("🔍 User from cookie:", user);

    if (!user || !user.role) {
      console.log("❌ Invalid user data in cookie");
      return res.status(401).json({ success: false, message: "Invalid session" });
    }

    res.json({ success: true, role: user.role });
  } catch (error) {
    console.error("❌ /user error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});
   
// Test database route
app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT 1 AS test");
    res.json({ success: true, result: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Start the server
app.listen(port, "0.0.0.0", () => {
  console.log(
    `✅ Server running on http://0.0.0.0:${port} and accessible externally via ${process.env.API_URL}`
  );
});