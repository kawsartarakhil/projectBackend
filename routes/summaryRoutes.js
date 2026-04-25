const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/authMiddleware");

router.get("/", verifyToken, (req, res) => {
  const userId = req.user.id;

  const mealSql = `
    SELECT SUM(calories) as consumed
    FROM meals
    WHERE user_id = ?
  `;

  const goalSql = `
    SELECT daily_goal
    FROM goals
    WHERE user_id = ?
  `;

  db.get(mealSql, [userId], (err, mealRow) => {
    if (err) return res.status(500).send(err.message);

    db.get(goalSql, [userId], (err, goalRow) => {
      if (err) return res.status(500).send(err.message);

      const consumed = mealRow.consumed || 0;
      const goal = goalRow?.daily_goal || 0;

      res.send({
        goal,
        consumed,
        remaining: goal - consumed
      });
    });
  });
});

module.exports = router;