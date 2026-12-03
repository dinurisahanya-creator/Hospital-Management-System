const logger = require("../utils/logger");
const { fail } = require("../utils/apiResponse");

const notFound = (req, res) => fail(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // PostgreSQL error codes
  if (err.code === "23505") return fail(res, "A record with the same unique value already exists", 409);
  if (err.code === "23503") return fail(res, "This record is linked to other data and cannot be changed or removed", 409);
  if (err.code === "23514") return fail(res, "A value is outside the allowed range", 400);
  if (err.code === "23502") return fail(res, "A required value is missing", 400);
  if (err.code === "22P02" || err.code === "22007") return fail(res, "Invalid value format", 400);
  if (err.name === "MulterError") return fail(res, err.message, 400);

  const status = err.status || 500;
  if (status >= 500) logger.error(`${req.method} ${req.originalUrl} -> ${err.stack || err.message}`);
  return fail(res, status >= 500 ? "Internal server error" : err.message, status);
};

module.exports = { notFound, errorHandler };
