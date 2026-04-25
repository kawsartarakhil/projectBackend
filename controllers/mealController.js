const db = require("../config/db");

// Add a meal
const addMeal = (req, res) => {
  const { name, calories } = req.body;

  // Validation
  if (!name || typeof calories !== "number" || calories <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: "Valid name and positive numeric calories are required" 
    });
  }

  const userId = req.user.id;

  const sql = `
    INSERT INTO meals (user_id, name, calories)
    VALUES (?, ?, ?)
  `;

  db.run(sql, [userId, name, calories], function (err) {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }

    res.status(201).json({
      success: true,
      message: "Meal added",
      mealId: this.lastID
    });
  });
};

// Get all meals for user
const getMeals = (req, res) => {
  const userId = req.user.id;

  const sql = `SELECT * FROM meals WHERE user_id = ? ORDER BY created_at DESC`;

  db.all(sql, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }

    res.json({ success: true, data: rows });
  });
};

// Delete a meal
const deleteMeal = (req, res) => {
  const sql = `
    DELETE FROM meals
    WHERE id = ? AND user_id = ?
  `;

  db.run(sql, [req.params.id, req.user.id], function(err) {
    if (err) return res.status(500).json({ success: false, message: "Database error" });

    if (this.changes === 0) {
      return res.status(404).json({ success: false, message: "Meal not found" });
    }

    res.json({ success: true, message: "Meal deleted" });
  });
};

// Update a meal
const updateMeal = (req, res) => {
  const { name, calories } = req.body;

  if (!name || typeof calories !== "number" || calories <= 0) {
    return res.status(400).json({ 
      success: false, 
      message: "Valid name and positive numeric calories are required" 
    });
  }

  const sql = `
    UPDATE meals
    SET name = ?, calories = ?
    WHERE id = ? AND user_id = ?
  `;

  db.run(sql, [name, calories, req.params.id, req.user.id], function(err) {
    if (err) return res.status(500).json({ success: false, message: "Database error" });

    if (this.changes === 0) {
      return res.status(404).json({ success: false, message: "Meal not found or unauthorized" });
    }

    res.json({ success: true, message: "Meal updated" });
  });
};

// Get daily summary (Today only)
const getSummary = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      SUM(calories) as consumed,
      (SELECT daily_goal FROM users WHERE id = ?) as goal
    FROM meals 
    WHERE user_id = ? 
    AND DATE(created_at) = DATE('now', 'localtime')
  `;

  db.get(sql, [userId, userId], (err, row) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }

    const consumed = row.consumed || 0;
    const goal = row.goal || 2000;

    res.json({
      success: true,
      data: {
        consumed,
        goal,
        remaining: Math.max(0, goal - consumed)
      }
    });
  });
};

// Get weekly stats
const getWeeklyStats = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT DATE(created_at) as date, SUM(calories) as calories
    FROM meals
    WHERE user_id = ?
    GROUP BY DATE(created_at)
    ORDER BY DATE(created_at) DESC
    LIMIT 7
  `;

  db.all(sql, [userId], (err, rows) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }

    res.json({ success: true, data: rows });
  });
};

module.exports = {
  addMeal,
  getMeals,
  deleteMeal,
  updateMeal,
  getSummary,
  getWeeklyStats
};
