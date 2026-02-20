const express = require("express");
const recurring = require("../middleware/recurringMiddleware");
const authMiddleware = require("../middleware/authMiddleware");
const {
  getCategoryStats,
  getExpenseStats,
  getSpendingTrend,
} = require("../controller/dashboardController");

const router = express.Router();

router.get("/category", authMiddleware, recurring, getCategoryStats);
router.get("/expense", authMiddleware, getExpenseStats);
router.get("/trend", authMiddleware, getSpendingTrend);

module.exports = router;
