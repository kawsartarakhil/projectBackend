const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

// SET GOAL
router.post("/", verifyToken, (req, res) => {
  const { daily_goal } = req.body;
  const userId = req.user.id;

  if (!daily_goal) {
    return res.status(400).send("Daily goal required");
  }

  const sql = `
    INSERT INTO goals (user_id, daily_goal)
    VALUES (?, ?)
    ON CONFLICT(user_id)
    DO UPDATE SET daily_goal = excluded.daily_goal
  `;

  db.run(sql, [userId, daily_goal], function(err) {
    if (err) return res.status(500).send(err.message);

    res.send({ message: "Goal saved" });
  });
});

// GET GOAL
router.get("/", verifyToken, (req, res) => {
  const sql = `SELECT daily_goal FROM goals WHERE user_id = ?`;

  db.get(sql, [req.user.id], (err, row) => {
    if (err) return res.status(500).send(err.message);

    res.send(row || { daily_goal: null });
  });
});

module.exports = router;