const { ApiError } = require("../utils/apiError");

function validate(schema, source = "body") {
  return (req, res, next) => {
    const parseResult = schema.safeParse(req[source]);

    if (!parseResult.success) {
      const details = parseResult.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      return next(new ApiError(400, "Validation failed", details));
    }

    req[source] = parseResult.data;
    return next();
  };
}

module.exports = { validate };
