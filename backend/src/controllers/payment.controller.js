const svc = require("../services/payment.service");
const pdf = require("../utils/pdfGenerator");
const { ok, created, asyncHandler } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => ok(res, await svc.list(req.query)));
exports.record = asyncHandler(async (req, res) => created(res, await svc.record(req.body, req.user.id), "Payment recorded"));
exports.receipt = asyncHandler(async (req, res) => pdf.receiptPdf(res, await svc.receiptData(req.params.id)));
