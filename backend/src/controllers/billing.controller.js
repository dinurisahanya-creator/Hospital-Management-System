const svc = require("../services/billing.service");
const pdf = require("../utils/pdfGenerator");
const { ok, created, asyncHandler, paginate } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, offset } = paginate(req.query);
  const { data, total } = await svc.list({ ...req.query, limit, offset });
  ok(res, data, "Success", { page, limit, total });
});
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.generate = asyncHandler(async (req, res) => created(res, await svc.generate(req.body, req.user.id), "Invoice generated"));
exports.addItem = asyncHandler(async (req, res) => { await svc.addItem(req.params.id, req.body); ok(res, await svc.get(req.params.id), "Item added"); });
exports.removeItem = asyncHandler(async (req, res) => { await svc.removeItem(req.params.id, req.params.itemId); ok(res, await svc.get(req.params.id), "Item removed"); });
exports.invoice = asyncHandler(async (req, res) => {
  const b = await svc.get(req.params.id);
  pdf.invoicePdf(res, { bill: b, items: b.items, payments: b.payments, patient: b.patient });
});
