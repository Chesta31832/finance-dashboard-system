const mongoose = require("mongoose");
const { FinancialRecord } = require("../models/FinancialRecord");
const { ApiError } = require("../utils/apiError");
const { asyncHandler } = require("../utils/asyncHandler");

const createRecord = asyncHandler(async (req, res) => {
  const record = await FinancialRecord.create({
    ...req.body,
    createdBy: req.user.id,
  });

  res.status(201).json({ record });
});

const getRecordById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid record id");
  }

  const record = await FinancialRecord.findById(id).populate("createdBy", "name email role");
  if (!record) {
    throw new ApiError(404, "Record not found");
  }

  res.json({ record });
});

const listRecords = asyncHandler(async (req, res) => {
  const { type, category, startDate, endDate, q, page, limit, sortBy, sortOrder } = req.query;

  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (q) {
    // Keep search simple and readable for dashboard query use-cases.
    filter.$or = [
      { category: { $regex: q, $options: "i" } },
      { notes: { $regex: q, $options: "i" } },
    ];
  }
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  const sortDirection = sortOrder === "asc" ? 1 : -1;
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    FinancialRecord.find(filter)
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name email role"),
    FinancialRecord.countDocuments(filter),
  ]);

  res.json({
    data: records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const updateRecord = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid record id");
  }

  const record = await FinancialRecord.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!record) {
    throw new ApiError(404, "Record not found");
  }

  res.json({ record });
});

const deleteRecord = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid record id");
  }

  const record = await FinancialRecord.findByIdAndDelete(id);
  if (!record) {
    throw new ApiError(404, "Record not found");
  }

  res.status(204).send();
});

module.exports = {
  createRecord,
  getRecordById,
  listRecords,
  updateRecord,
  deleteRecord,
};
