const { validationResult } = require("express-validator");
const { fail } = require("../utils/apiResponse");

module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  return fail(
    res,
    "Validation failed: " + errors.array().map((e) => e.msg).join(", "),
    422,
    errors.array().map((e) => ({ field: e.path, message: e.msg }))
  );
};
