const { z } = require("zod");

const summaryRangeSchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  period: z.enum(["monthly", "weekly"]).default("monthly"),
});

module.exports = { summaryRangeSchema };
