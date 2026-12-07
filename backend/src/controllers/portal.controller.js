const svc = require("../services/portal.service");
const pdf = require("../utils/pdfGenerator");
const { ok, created, asyncHandler, httpError } = require("../utils/apiResponse");

exports.register = asyncHandler(async (req, res) => created(res, await svc.register(req.body), "Registration successful. You can now sign in."));
exports.login = asyncHandler(async (req, res) => ok(res, await svc.login(req.body.username, req.body.password, req.ip), "Login successful"));

exports.profile = asyncHandler(async (req, res) => ok(res, await svc.profile(req.patientId)));
exports.updateProfile = asyncHandler(async (req, res) => ok(res, await svc.updateProfile(req.patientId, req.body), "Profile updated"));

exports.doctors = asyncHandler(async (req, res) => ok(res, await svc.doctors()));
exports.availability = asyncHandler(async (req, res) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date || "")) throw httpError(400, "date (YYYY-MM-DD) is required");
  ok(res, await svc.availability(req.params.id, req.query.date));
});

exports.appointments = asyncHandler(async (req, res) => ok(res, await svc.appointments(req.patientId)));
exports.book = asyncHandler(async (req, res) => created(res, await svc.book(req.patientId, req.user.id, req.body), "Appointment booked"));
exports.cancel = asyncHandler(async (req, res) => ok(res, await svc.cancel(req.patientId, req.params.id), "Appointment cancelled"));

exports.records = asyncHandler(async (req, res) => ok(res, await svc.records(req.patientId)));
exports.bills = asyncHandler(async (req, res) => ok(res, await svc.bills(req.patientId)));
exports.invoice = asyncHandler(async (req, res) => {
  const b = await svc.billForInvoice(req.patientId, req.params.id);
  pdf.invoicePdf(res, { bill: b, items: b.items, payments: b.payments, patient: b.patient });
});

exports.messages = asyncHandler(async (req, res) => ok(res, await svc.messages(req.patientId)));
exports.sendMessage = asyncHandler(async (req, res) => created(res, await svc.sendMessage(req.patientId, req.body), "Message sent to the hospital"));
