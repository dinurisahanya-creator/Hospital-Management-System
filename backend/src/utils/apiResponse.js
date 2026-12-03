const ok = (res, data = null, message = "Success", meta) =>
  res.status(200).json({ success: true, message, data, ...(meta ? { meta } : {}) });

const created = (res, data, message = "Created successfully") =>
  res.status(201).json({ success: true, message, data });

const fail = (res, message, status = 400, errors) =>
  res.status(status).json({ success: false, message, ...(errors ? { errors } : {}) });

const httpError = (status, message) => Object.assign(new Error(message), { status });

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const paginate = (q, defaultLimit = 20) => {
  const page = Math.max(parseInt(q.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(q.limit) || defaultLimit, 1), 500);
  return { page, limit, offset: (page - 1) * limit };
};

module.exports = { ok, created, fail, httpError, asyncHandler, paginate };
