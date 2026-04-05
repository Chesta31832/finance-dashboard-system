const express = require("express");
const { ROLES } = require("../constants/roles");
const { requireAuth } = require("../middlewares/auth");
const { authorize } = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const { createUserSchema, updateUserSchema } = require("../validators/userValidators");
const { createUser, listUsers, updateUser } = require("../controllers/userController");

const router = express.Router();

router.use(requireAuth, authorize([ROLES.ADMIN]));

router.post("/", validate(createUserSchema), createUser);
router.get("/", listUsers);
router.patch("/:id", validate(updateUserSchema), updateUser);

module.exports = { userRouter: router };
