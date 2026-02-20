const express = require("express");
const recurring = require("../middleware/recurringMiddleware");
const router = express.Router();
const {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
} = require("../controller/transactionController");
const authMiddleware = require("../middleware/authMiddleware");
const monthlySpendMiddleware = require("../middleware/monthlySpendMiddleware");

router.post(
  "/transactions",
  authMiddleware,
  monthlySpendMiddleware,
  createTransaction,
);

router.get("/transactions", authMiddleware, recurring, getTransactions);
router.put("/transactions/:id", authMiddleware, updateTransaction);
router.delete("/transactions/:id", authMiddleware, deleteTransaction);
