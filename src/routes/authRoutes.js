const express = require("express");
const { loginSchema } = require("../validators/authValidators");
const { validate } = require("../middlewares/validate");
const { requireAuth } = require("../middlewares/auth");
const { login, me } = require("../controllers/authController");

const router = express.Router();

router.post("/login", validate(loginSchema), login);
router.get("/me", requireAuth, me);

module.exports = { authRouter: router };
