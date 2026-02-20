const Transaction = require("../models/transactionModel");
const Budget = require("../models/budgetModel");

const createTransaction = async (req, res) => {
  try {
    const {
      amount,
      description,
      isrecurring,
      category,
      date,
      type,
      frequency,
    } = req.body;
    let nextOccurrence = null;
    const userId = req.user.id;

    const monthlySpend = req.body.monthlySpend || 0;
    const transactiondate = new Date(date) || Date.now();
    const monthlyLimit = (await Budget.findOne({
      userId,
      month: transactiondate.getMonth() + 1,
      year: transactiondate.getFullYear(),
    }).select("amount")) || { amount: 0 };
    let exceedingLimit = false;
    if (monthlyLimit.amount > 0) {
      exceedingLimit = monthlySpend + amount > monthlyLimit.amount;
    }
    if (isrecurring && !frequency) {
      return res
        .status(400)
        .json({ error: "Frequency is required for recurring transactions" });
    }

    switch (frequency) {
      case "daily":
        nextOccurrence = new Date(date);
        nextOccurrence.setDate(nextOccurrence.getDate() + 1);
        break;
      case "weekly":
        nextOccurrence = new Date(date);
        nextOccurrence.setDate(nextOccurrence.getDate() + 7);
        break;
      case "monthly":
        nextOccurrence = new Date(date);
        nextOccurrence.setMonth(nextOccurrence.getMonth() + 1);
        break;
      case "yearly":
        nextOccurrence = new Date(date);
        nextOccurrence.setFullYear(nextOccurrence.getFullYear() + 1);
        break;
    }

    const transaction = new Transaction({
      userId,
      amount,
      description,
      category,
      date,
      type,
      isrecurring,
      frequency,
      nextOccurrence,
    });
    await transaction.save();
    res.status(201).json({
      message: "Transaction created successfully",
      isExceedingLimit: exceedingLimit,
      monthlySpend: monthlySpend,
      monthlyLimit: monthlyLimit.amount,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to create transaction" });
  }
};

const getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const category = req.query.category;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    if (!startDate || !endDate) {
      return res
        .status(400)
        .json({ error: "Start date and end date are required" });
    }
    const filter = { userId };
    if (category) {
      filter.category = category;
    }
    filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    const transactions = await Transaction.find(filter).sort({ date: -1 });
    res.status(200).json({ message: "success", transactions });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
};

const updateTransaction = async (req, res) => {
  const userId = req.user.id;
  const { amount, description, isrecurring, category, date, type, frequency } =
    req.body;
  const transactionId = req.params.id;

  if (isrecurring && !frequency) {
    return res
      .status(400)
      .json({ error: "Frequency is required for recurring transactions" });
  }
  try {
    const transaction = await Transaction.findOne({
      _id: transactionId,
      userId,
    });
    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    transaction.amount = amount || transaction.amount;
    transaction.description = description || transaction.description;
    transaction.isrecurring =
      isrecurring !== undefined ? isrecurring : transaction.isrecurring;
    transaction.category = category || transaction.category;
    transaction.date = date || transaction.date;
    transaction.type = type || transaction.type;
    transaction.frequency = frequency || transaction.frequency;
    await transaction.save();
    res
      .status(200)
      .json({ message: "Transaction updated successfully", transaction });
  } catch (error) {
    res.status(500).json({ error: "Failed to update transaction" });
  }
};

const deleteTransaction = async (req, res) => {
  const userId = req.user.id;
  const transactionId = req.params.id;
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: transactionId,
      userId,
    });
    if (!transaction) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    res.status(200).json({ message: "Transaction deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete transaction" });
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction,
};
