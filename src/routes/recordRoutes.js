const express = require("express");
const { ROLES } = require("../constants/roles");
const { requireAuth } = require("../middlewares/auth");
const { authorize } = require("../middlewares/authorize");
const { validate } = require("../middlewares/validate");
const {
  createRecordSchema,
  updateRecordSchema,
  listRecordQuerySchema,
} = require("../validators/recordValidators");
const {
  createRecord,
  getRecordById,
  listRecords,
  updateRecord,
  deleteRecord,
} = require("../controllers/recordController");

const router = express.Router();

router.use(requireAuth);

router.get("/", authorize([ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN]), validate(listRecordQuerySchema, "query"), listRecords);
router.get("/:id", authorize([ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN]), getRecordById);
router.post("/", authorize([ROLES.ADMIN]), validate(createRecordSchema), createRecord);
router.patch("/:id", authorize([ROLES.ADMIN]), validate(updateRecordSchema), updateRecord);
router.delete("/:id", authorize([ROLES.ADMIN]), deleteRecord);

module.exports = { recordRouter: router };
