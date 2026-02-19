const budget = require("../models/budget");

const setBudget = async (req, res) => {
  const { month, year, amount } = req.body;
  const userId = req.user.id;

  const setter = await budget.findOneAndUpdate(
    { month, year, userId },
    { amount },
    { new: true, upsert: true },
  );

  const setterObj = setter.toObject();
  delete setterObj.userId;
  res.status(200).json({
    message: "Budget set successfully",
    setterObj,
  });
};

const getBudget = async (req, res) => {
  const { month, year } = req.query;
  const userId = req.user.id;
  const budgetData = await budget.findOne({ userId, month, year });
  if (!budgetData) {
    return res.status(404).json({ message: "Budget not found" });
  }
  const budgetObj = budgetData.toObject();
  delete budgetObj.userId;
  res.status(200).json({
    message: "Budget retrieved successfully",
    budget: budgetObj,
  });
};

module.exports = { setBudget, getBudget };
