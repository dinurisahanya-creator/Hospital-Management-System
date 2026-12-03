const { fail } = require("../utils/apiResponse");
const { ROLES } = require("../config/roles");

// Usage: authorize(ROLES.DOCTOR, ROLES.NURSE)  -> Admin is always allowed
module.exports = (...allowed) => (req, res, next) => {
  const role = req.user && req.user.role;
  if (role === ROLES.ADMIN || allowed.includes(role)) return next();
  return fail(res, "You do not have permission to perform this action", 403);
};
