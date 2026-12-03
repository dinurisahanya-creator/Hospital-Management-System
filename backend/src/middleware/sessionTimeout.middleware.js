const jwt = require("jsonwebtoken");
const env = require("../config/env");

// Sliding session: every authenticated request returns a fresh token that expires
// SESSION_TIMEOUT after the last activity. Idle users are logged out automatically.
module.exports = (req, res, next) => {
  const { id, username, role } = req.user;
  const token = jwt.sign({ id, username, role }, env.jwtSecret, { expiresIn: env.sessionTimeout });
  res.setHeader("X-Refreshed-Token", token);
  next();
};
