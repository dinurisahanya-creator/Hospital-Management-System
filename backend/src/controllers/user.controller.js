const svc = require("../services/user.service");
const { ok, created, asyncHandler } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => ok(res, await svc.list()));
exports.roles = asyncHandler(async (req, res) => ok(res, await svc.roles()));
exports.create = asyncHandler(async (req, res) => created(res, await svc.create(req.body), "User created"));
exports.update = asyncHandler(async (req, res) => ok(res, await svc.update(req.params.id, req.body, req.user.id), "User updated"));
exports.resetPassword = asyncHandler(async (req, res) => { await svc.resetPassword(req.params.id, req.body.password); ok(res, null, "Password reset"); });
