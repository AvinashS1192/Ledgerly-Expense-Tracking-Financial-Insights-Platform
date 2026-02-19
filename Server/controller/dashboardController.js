const Transaction = require("../models/Transaction");

const getCategoryStats = async (req, res) => {
  try {
    const userId = req.user._id;
    let dateFrom = req.body.dateFrom;
    if (!dateFrom) {
      const now = new Date();
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    const dateTo = req.body.dateTo ? new Date(req.body.dateTo) : new Date.now();

    const filter = {
      user: userId,
      type: "expense",
      date: { $gte: dateFrom, $lte: dateTo },
    };

    const categoryStats = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res
      .status(200)
      .json({
        message: "Category stats retrieved successfully",
        data: categoryStats,
      });
  } catch (error) {
    console.error("Error fetching category stats:", error);
    res
      .status(500)
      .json({
        message: "Failed to retrieve category stats",
        error: error.message,
      });
  }
};
const getExpenseStats = async (req, res) => {
  try {
    const userId = req.user._id;
    let dateFrom = req.body.dateFrom;
    if (!dateFrom) {
      const now = new Date();
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    const dateTo = req.body.dateTo ? new Date(req.body.dateTo) : new Date.now();

    const filter = {
      user: userId,
      date: { $gte: dateFrom, $lte: dateTo },
    };
    const expenseStats = await Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);
    res
      .status(200)
      .json({
        message: "Expense stats retrieved successfully",
        data: expenseStats,
      });
  } catch (error) {
    console.error("Error fetching expense stats:", error);
    res
      .status(500)
      .json({
        message: "Failed to retrieve expense stats",
        error: error.message,
      });
  }
};

const getSpendingTrend = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const currentYear = now.getFullYear();

    let dateFrom = req.body.dateFrom || new Date(currentYear, 0, 1);
    let dateTo = req.body.dateTo || now;

    const groupBy = req.body.groupBy || "day";

    const filter = {
      user: userId,
      type: "expense",
      date: { $gte: dateFrom, $lte: dateTo },
    };

    let groupStage;
    if (groupBy === "month") {
      groupStage = {
        $group: {
          _id: { $month: "$date" },
          monthNumber: { $first: { $month: "$date" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      };
    } else {
      groupStage = {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      };
    }

    const spendingTrend = await Transaction.aggregate([
      { $match: filter },
      groupStage,
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      message: "Spending trend retrieved successfully",
      year: currentYear,
      dateFrom,
      dateTo,
      groupBy,
      data: spendingTrend,
    });
  } catch (error) {
    console.error("Error fetching spending trend:", error);
    res.status(500).json({
      message: "Failed to retrieve spending trend",
      error: error.message,
    });
  }
};

module.exports = {
  getCategoryStats,
  getExpenseStats,
  getSpendingTrend,
};
