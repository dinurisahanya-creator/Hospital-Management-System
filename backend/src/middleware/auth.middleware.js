const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { fail } = require("../utils/apiResponse");

module.exports = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return fail(res, "Authentication required", 401);
  try {
    req.user = jwt.verify(token, env.jwtSecret);
    next();
  } catch (err) {
    const msg = err.name === "TokenExpiredError" ? "Session expired. Please log in again." : "Invalid token";
    return fail(res, msg, 401);
  }
};
