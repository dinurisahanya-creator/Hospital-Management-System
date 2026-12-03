const svc = require("../services/staff.service");
const { ok, created, asyncHandler, httpError } = require("../utils/apiResponse");

exports.listEmployees = asyncHandler(async (req, res) => ok(res, await svc.listEmployees(req.query)));
exports.getEmployee = asyncHandler(async (req, res) => ok(res, await svc.getEmployee(req.params.id)));
exports.createEmployee = asyncHandler(async (req, res) => created(res, await svc.createEmployee(req.body), "Employee registered"));
exports.updateEmployee = asyncHandler(async (req, res) => ok(res, await svc.updateEmployee(req.params.id, req.body), "Employee updated"));
exports.removeEmployee = asyncHandler(async (req, res) => { await svc.removeEmployee(req.params.id); ok(res, null, "Employee deleted"); });

exports.attendance = asyncHandler(async (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date || "")) throw httpError(400, "date (YYYY-MM-DD) is required");
  ok(res, await svc.attendanceForDate(req.query.date));
});
exports.markAttendance = asyncHandler(async (req, res) => ok(res, await svc.markAttendance(req.body), "Attendance saved"));

exports.listLeaves = asyncHandler(async (req, res) => ok(res, await svc.listLeaves(req.query)));
exports.createLeave = asyncHandler(async (req, res) => created(res, await svc.createLeave(req.body), "Leave request submitted"));
exports.decideLeave = asyncHandler(async (req, res) => ok(res, await svc.decideLeave(req.params.id, req.body.status, req.user.id), "Leave updated"));
