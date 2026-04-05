const { asyncHandler } = require("../utils/asyncHandler");
const { getOverviewSummary, getTrendSummary } = require("../services/summaryService");

const getDashboardOverview = asyncHandler(async (req, res) => {
  const summary = await getOverviewSummary(req.query);
  res.json(summary);
});

const getDashboardTrends = asyncHandler(async (req, res) => {
  const trends = await getTrendSummary(req.query);
  res.json({ trends });
});

module.exports = {
  getDashboardOverview,
  getDashboardTrends,
};
