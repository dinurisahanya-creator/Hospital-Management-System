const svc = require("../services/doctor.service");
const { ok, created, asyncHandler, httpError } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => ok(res, await svc.list(req.query)));
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.create = asyncHandler(async (req, res) => created(res, await svc.create(req.body), "Doctor added"));
exports.update = asyncHandler(async (req, res) => ok(res, await svc.update(req.params.id, req.body), "Doctor updated"));
exports.remove = asyncHandler(async (req, res) => { await svc.remove(req.params.id); ok(res, null, "Doctor deleted"); });
exports.listSchedule = asyncHandler(async (req, res) => ok(res, await svc.listSchedule(req.params.id)));
exports.addSchedule = asyncHandler(async (req, res) => created(res, await svc.addSchedule(req.params.id, req.body), "Schedule added"));
exports.removeSchedule = asyncHandler(async (req, res) => { await svc.removeSchedule(req.params.id); ok(res, null, "Schedule removed"); });
exports.availability = asyncHandler(async (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date || "")) throw httpError(400, "date (YYYY-MM-DD) is required");
  ok(res, await svc.availability(req.params.id, req.query.date));
});
