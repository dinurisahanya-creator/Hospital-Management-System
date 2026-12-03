const svc = require("../services/medicalRecord.service");
const pdf = require("../utils/pdfGenerator");
const { ok, created, asyncHandler, paginate } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => {
  const { limit, offset } = paginate(req.query, 50);
  ok(res, await svc.list({ ...req.query, limit, offset }));
});
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.create = asyncHandler(async (req, res) => created(res, await svc.create(req.body, req.user), "Medical record saved"));
exports.update = asyncHandler(async (req, res) => ok(res, await svc.update(req.params.id, req.body), "Medical record updated"));
exports.addPrescription = asyncHandler(async (req, res) => created(res, await svc.addPrescription(req.params.id, req.body.items), "Prescription added"));
exports.report = asyncHandler(async (req, res) => pdf.recordPdf(res, await svc.get(req.params.id)));
