const svc = require("../services/appointment.service");
const { ok, created, asyncHandler, paginate, httpError } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const { data, total } = await svc.list({ ...req.query, limit, offset });
  ok(res, data, "Success", { page, limit, total });
});
exports.calendar = asyncHandler(async (req, res) => {
  if (!/^\d{4}-\d{2}$/.test(req.query.month || "")) throw httpError(400, "month (YYYY-MM) is required");
  ok(res, await svc.calendar(req.query.month, req.query.doctor_id));
});
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.book = asyncHandler(async (req, res) => created(res, await svc.book(req.body, req.user.id), "Appointment booked"));
exports.reschedule = asyncHandler(async (req, res) => ok(res, await svc.reschedule(req.params.id, req.body), "Appointment rescheduled"));
exports.cancel = asyncHandler(async (req, res) => ok(res, await svc.cancel(req.params.id), "Appointment cancelled"));
exports.setStatus = asyncHandler(async (req, res) => ok(res, await svc.setStatus(req.params.id, req.body.status), "Status updated"));
