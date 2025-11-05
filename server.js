require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const path = require("path");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ Connect to MySQL
let db;
(async () => {
  try {
    console.log("Connecting to MySQL...");
    db = await mysql.createConnection({
      host: 'localhost',
      user: 'jaleny',
      password: 'root123',
      database: 'skateswap',
    });
    console.log("✅ MySQL Connected");
  } catch (err) {
    console.error("❌ Database connection failed:", err);
  }
})();

// ✅ API ROUTES (come BEFORE static routes)

// Register user
app.post("/api/register", async (req, res) => {
  const { firstName, lastName, username, email, password, location } = req.body;

  if (!firstName || !lastName || !username || !email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required." });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.execute(
      "INSERT INTO users (first_name, last_name, username, email, password, location) VALUES (?, ?, ?, ?, ?, ?)",
      [firstName, lastName, username, email, hashedPassword, location || null]
    );

    res.json({ success: true, userId: result.insertId });
  } catch (err) {
    console.error("❌ Registration error:", err);
    res
      .status(500)
      .json({ success: false, message: "Server error: " + err.message });
  }
});

// ✅ LOGIN ROUTE
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  console.log("🟡 Incoming login request:", email);

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }

  try {
    // Look up the user by email
    const [rows] = await db.execute("SELECT * FROM users WHERE email = ?", [email]);
    console.log("🔍 Query result:", rows);

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const user = rows[0];
    console.log("👤 User found:", user.username);

    // Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    // Create token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "supersecretkey",
      { expiresIn: "2h" }
    );

    console.log("✅ Login successful for:", user.email);
    res.json({
      success: true,
      message: "Login successful.",
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ success: false, message: "Server error during login." });
  }
});



// ✅ Create new listing
app.post("/api/listings", async (req, res) => {
  try {
    const { sellerId, title, category, price, condition, description, location } = req.body;

    if (!sellerId || !title || !price || !condition || !description || !location) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

   const [result] = await db.execute(
  "INSERT INTO listings (seller_id, title, category, price, item_condition, description, location) VALUES (?, ?, ?, ?, ?, ?, ?)",
  [sellerId, title, category, price, condition, description, location]
);

    res.json({ success: true, listingId: result.insertId });
  } catch (err) {
    console.error("❌ Error creating listing:", err);
    res.status(500).json({ success: false, message: "Server error while creating listing." });
  }
});

// =========================
// ✅ GET a single listing by ID
// =========================
// ✅ Get all listings
app.get("/api/listings", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM listings ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching listings:", err);
    res.status(500).json({ message: "Server error fetching listings." });
  }
});

// ✅ Get single listing by ID
app.get("/api/listings/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.execute("SELECT * FROM listings WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Listing not found." });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Error fetching listing:", err);
    res.status(500).json({ message: "Server error fetching listing." });
  }
});


app.use(express.static(path.join(__dirname, "public")));



// ✅ Serve frontend (AFTER routes)
app.use(express.static(path.join(__dirname, "public")));

// This must be the last route
app.get("/api", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
