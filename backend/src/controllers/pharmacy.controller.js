const svc = require("../services/pharmacy.service");
const { ok, created, asyncHandler, paginate } = require("../utils/apiResponse");

exports.listMedicines = asyncHandler(async (req, res) => ok(res, await svc.listMedicines(req.query)));
exports.getMedicine = asyncHandler(async (req, res) => ok(res, await svc.getMedicine(req.params.id)));
exports.createMedicine = asyncHandler(async (req, res) => created(res, await svc.createMedicine(req.body), "Medicine added"));
exports.updateMedicine = asyncHandler(async (req, res) => ok(res, await svc.updateMedicine(req.params.id, req.body), "Medicine updated"));
exports.removeMedicine = asyncHandler(async (req, res) => { await svc.removeMedicine(req.params.id); ok(res, null, "Medicine deleted"); });
exports.adjustStock = asyncHandler(async (req, res) => ok(res, await svc.adjustStock(req.params.id, req.body, req.user.id), "Stock updated"));
exports.transactions = asyncHandler(async (req, res) => ok(res, await svc.transactions(req.params.id)));
exports.alerts = asyncHandler(async (req, res) => ok(res, await svc.alerts()));
exports.listPrescriptions = asyncHandler(async (req, res) => {
  const { limit, offset } = paginate(req.query, 50);
  ok(res, await svc.listPrescriptions({ status: req.query.status, limit, offset }));
});
exports.getPrescription = asyncHandler(async (req, res) => ok(res, await svc.getPrescription(req.params.id)));
exports.dispense = asyncHandler(async (req, res) => ok(res, await svc.dispense(req.params.id, req.user.id), "Prescription dispensed"));
exports.cancelPrescription = asyncHandler(async (req, res) => ok(res, await svc.cancelPrescription(req.params.id), "Prescription cancelled"));
