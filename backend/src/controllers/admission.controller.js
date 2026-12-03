const svc = require("../services/admission.service");
const { ok, created, asyncHandler } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => ok(res, await svc.list(req.query)));
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.admit = asyncHandler(async (req, res) => created(res, await svc.admit(req.body), "Patient admitted"));
exports.discharge = asyncHandler(async (req, res) => ok(res, await svc.discharge(req.params.id), "Patient discharged"));
