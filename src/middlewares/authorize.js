const { ApiError } = require("../utils/apiError");

function authorize(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "You must be authenticated"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission for this action"));
    }

    return next();
  };
}

module.exports = { authorize };
