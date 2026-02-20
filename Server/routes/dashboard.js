const express = require("express");
const recurring = require("../middleware/recurringMiddleware");
const { protect } = require("../middleware/authMiddleware");
const {
  getCategoryStats,
  getExpenseStats,
  getSpendingTrend,
} = require("../controller/dashboardController");

const router = express.Router();

router.post("/category", protect, recurring, getCategoryStats);
router.post("/expense", protect, getExpenseStats);
router.post("/trend", protect, getSpendingTrend);

module.exports = router;
