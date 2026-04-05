const { FinancialRecord } = require("../models/FinancialRecord");

function buildDateFilter(startDate, endDate) {
  if (!startDate && !endDate) {
    return {};
  }

  const date = {};
  if (startDate) date.$gte = startDate;
  if (endDate) date.$lte = endDate;

  return { date };
}

async function getOverviewSummary({ startDate, endDate }) {
  const match = buildDateFilter(startDate, endDate);

  const [totals, categoryWise, recentActivity] = await Promise.all([
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]),
    FinancialRecord.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      { $sort: { total: -1 } },
    ]),
    FinancialRecord.find(match).sort({ date: -1, createdAt: -1 }).limit(10),
  ]);

  const totalIncome = totals.find((x) => x._id === "income")?.total || 0;
  const totalExpenses = totals.find((x) => x._id === "expense")?.total || 0;

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    categoryTotals: categoryWise.map((entry) => ({
      category: entry._id,
      total: entry.total,
    })),
    recentActivity,
  };
}

async function getTrendSummary({ startDate, endDate, period }) {
  const match = buildDateFilter(startDate, endDate);
  const dateExpression = period === "weekly"
    ? {
      year: { $isoWeekYear: "$date" },
      week: { $isoWeek: "$date" },
    }
    : {
      year: { $year: "$date" },
      month: { $month: "$date" },
    };

  const trends = await FinancialRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          ...dateExpression,
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1, "_id.week": 1 } },
  ]);

  return trends;
}

module.exports = {
  getOverviewSummary,
  getTrendSummary,
};
