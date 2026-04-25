const db = require("../config/db");

const getProfile = (req, res) => {
  const userId = req.user.id;

  const sql = `SELECT id, name, email, daily_goal FROM users WHERE id = ?`;

  db.get(sql, [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ success: false, message: err.message });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({ success: true, data: user });
  });
};

const updateProfile = (req, res) => {
  const userId = req.user.id;
  const { name, email, daily_goal } = req.body;

  if (!name || !email) {
    return res.status(400).json({ success: false, message: "Name and email are required" });
  }

  if (daily_goal && (typeof daily_goal !== "number" || daily_goal <= 0)) {
    return res.status(400).json({ success: false, message: "Daily goal must be a positive number" });
  }

  const sql = `
    UPDATE users 
    SET name = ?, email = ?, daily_goal = COALESCE(?, daily_goal)
    WHERE id = ?
  `;

  db.run(sql, [name, email.trim().toLowerCase(), daily_goal, userId], function(err) {
    if (err) {
      if (err.message.includes("UNIQUE constraint failed")) {
        return res.status(400).json({ success: false, message: "Email already in use" });
      }
      return res.status(500).json({ success: false, message: err.message });
    }

    res.json({ success: true, message: "Profile updated successfully" });
  });
};

module.exports = { getProfile, updateProfile };
