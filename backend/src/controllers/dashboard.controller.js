const svc = require("../services/dashboard.service");
const { ok, asyncHandler } = require("../utils/apiResponse");

exports.summary = asyncHandler(async (req, res) => ok(res, await svc.summary()));
