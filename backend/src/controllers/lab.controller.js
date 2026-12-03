const svc = require("../services/lab.service");
const pdf = require("../utils/pdfGenerator");
const tests = require("./crud.factory")(require("../models/LabTest"), { label: "Lab test", orderBy: "name ASC" });
const { ok, created, asyncHandler } = require("../utils/apiResponse");

exports.tests = tests;
exports.list = asyncHandler(async (req, res) => ok(res, await svc.list(req.query)));
exports.get = asyncHandler(async (req, res) => ok(res, await svc.get(req.params.id)));
exports.create = asyncHandler(async (req, res) => created(res, await svc.create(req.body, req.user), "Lab test requested"));
exports.collect = asyncHandler(async (req, res) => ok(res, await svc.collectSample(req.params.id), "Sample collected"));
exports.result = asyncHandler(async (req, res) => ok(res, await svc.enterResult(req.params.id, req.body.result, req.user.id), "Result saved"));
exports.report = asyncHandler(async (req, res) => pdf.labPdf(res, await svc.reportData(req.params.id)));
