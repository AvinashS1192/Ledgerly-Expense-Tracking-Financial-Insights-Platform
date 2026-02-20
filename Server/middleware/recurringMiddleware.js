const Transaction = require("../models/Transaction");

const recurringMiddleware = (req, res, next) => {
  const userId = req.user.id;
  // Logic to check for recurring transactions and add them to the user's transactions
  const recurringTransactions = Transaction.find({ userId, isRecurring: true });
  recurringTransactions.forEach((transaction) => {
    const date = new Date();
    if (date >= transaction.nextOccurrence) {
      const frequency = transaction.frequency;
      const date = new Date();
      let nextOccurrence = new Date(transaction.nextOccurrence);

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

      const newTransaction = new Transaction({
        userId,
        amount: transaction.amount,
        description: transaction.description,
        category: transaction.category,
        date: transaction.nextOccurrence,
        type: transaction.type,
        isRecurring: transaction.isRecurring,
        frequency: transaction.frequency,
        nextOccurrence,
      });
      newTransaction.save();
    }
  });
  next();
};

module.exports = recurringMiddleware;
