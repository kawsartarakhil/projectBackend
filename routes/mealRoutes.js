const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const { 
  addMeal, 
  getMeals, 
  deleteMeal, 
  updateMeal, 
  getWeeklyStats
} = require("../controllers/mealController");

router.post("/", verifyToken, addMeal);
router.get("/", verifyToken, getMeals);
router.put("/:id", verifyToken, updateMeal);
router.delete("/:id", verifyToken, deleteMeal);
router.get("/stats/weekly", verifyToken, getWeeklyStats);

module.exports = router;