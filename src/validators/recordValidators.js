const { z } = require("zod");

const recordTypeSchema = z.enum(["income", "expense"]);

const createRecordSchema = z.object({
  amount: z.number().positive(),
  type: recordTypeSchema,
  category: z.string().min(1).max(100),
  date: z.coerce.date(),
  notes: z.string().max(500).optional(),
});

const updateRecordSchema = z.object({
  amount: z.number().positive().optional(),
  type: recordTypeSchema.optional(),
  category: z.string().min(1).max(100).optional(),
  date: z.coerce.date().optional(),
  notes: z.string().max(500).optional(),
});

const listRecordQuerySchema = z.object({
  type: recordTypeSchema.optional(),
  category: z.string().min(1).max(100).optional(),
  q: z.string().min(1).max(120).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.enum(["date", "amount", "createdAt"]).default("date"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

module.exports = {
  createRecordSchema,
  updateRecordSchema,
  listRecordQuerySchema,
};
