const monthlySpend = async (req, res) => {
  try {
    const userId = req.user.id;
    const currentDate = new Date();
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      1,
    );
    const lastDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 2,
      0,
    );

    const totalSpend = await Transaction.aggregate([
      {
        $match: {
          userId: userId,
          type: "expense",
          date: { $gte: firstDayOfMonth, $lte: lastDayOfMonth },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    req.body.monthlySpend = totalSpend.length > 0 ? totalSpend[0].total : 0;
    next();
  } catch (error) {
    res.status(500).json({ error: "Failed to calculate monthly spend" });
  }
};

module.exports = { monthlySpend };
