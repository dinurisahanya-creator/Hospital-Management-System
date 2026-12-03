const audit = require("../services/audit.service");

// Records every successful write request (POST/PUT/PATCH/DELETE) in audit_logs.
module.exports = (req, res, next) => {
  res.on("finish", () => {
    if (!req.user || ["GET", "HEAD", "OPTIONS"].includes(req.method) || res.statusCode >= 400) return;
    audit.log({
      user_id: req.user.id,
      action: req.method,
      entity: req.originalUrl.split("?")[0],
      details: { status: res.statusCode, fields: Object.keys(req.body || {}) },
      ip: req.ip,
    });
  });
  next();
};
