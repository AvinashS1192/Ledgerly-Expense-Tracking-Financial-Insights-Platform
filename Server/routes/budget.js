const express = require("express");
const budegtController = require("../controller/budgetController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/set", protect, budegtController.setBudget);

router.get("/", protect, budegtController.getBudget);

module.exports = router;
