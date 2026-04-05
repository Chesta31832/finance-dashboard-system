const express = require("express");
const { ROLES } = require("../constants/roles");
const { requireAuth } = require("../middlewares/auth");
const { authorize } = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const { summaryRangeSchema } = require("../validators/summaryValidators");
const { getDashboardOverview, getDashboardTrends } = require("../controllers/summaryController");

const router = express.Router();

router.use(requireAuth, authorize([ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN]));

router.get("/overview", validate(summaryRangeSchema, "query"), getDashboardOverview);
router.get("/trends", validate(summaryRangeSchema, "query"), getDashboardTrends);

module.exports = { summaryRouter: router };
