require("dotenv").config();
const express = require("express");
const app = express();

const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const mealRoutes = require("./routes/mealRoutes");
const goalRoutes = require("./routes/goalRoutes");
const summaryRoutes = require("./routes/summaryRoutes");
const userRoutes = require("./routes/userRoutes");

const PORT = process.env.PORT || 5000;

app.use(express.json());

// ROUTES
app.use("/auth", authRoutes);
app.use("/meals", mealRoutes);
app.use("/goals", goalRoutes);
app.use("/summary", summaryRoutes);
app.use("/user", userRoutes);

// DEBUG ROUTES
app.get("/debug/users", (req, res) => {
  db.all("SELECT * FROM users", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get("/debug/meals", (req, res) => {
  db.all("SELECT * FROM meals", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get("/", (req, res) => {
  res.send("DietSync Backend Running");
});

app.get("/debug/users", (req, res) => {
  db.all("SELECT * FROM users", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get("/debug/meals", (req, res) => {
  db.all("SELECT * FROM meals", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


