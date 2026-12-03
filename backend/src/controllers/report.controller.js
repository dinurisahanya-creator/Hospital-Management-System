const svc = require("../services/report.service");
const audit = require("../services/audit.service");
const { ok, asyncHandler, paginate } = require("../utils/apiResponse");

const make = (name) => asyncHandler(async (req, res) => ok(res, await svc[name](req.query)));

exports.patients = make("patients");
exports.appointments = make("appointments");
exports.revenue = make("revenue");
exports.pharmacy = make("pharmacy");
exports.laboratory = make("laboratory");
exports.staff = make("staff");
exports.auditLogs = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query, 50);
  const { data, total } = await audit.list({ ...req.query, limit, offset });
  ok(res, data, "Success", { page, limit, total });
});
