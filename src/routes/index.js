const express = require("express");
const { authRouter } = require("./authRoutes");
const { userRouter } = require("./userRoutes");
const { recordRouter } = require("./recordRoutes");
const { summaryRouter } = require("./summaryRoutes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", authRouter);
router.use("/users", userRouter);
router.use("/records", recordRouter);
router.use("/summaries", summaryRouter);

module.exports = { apiRouter: router };
