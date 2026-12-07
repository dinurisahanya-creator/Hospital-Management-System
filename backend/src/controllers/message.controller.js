const svc = require("../services/message.service");
const { ok, asyncHandler } = require("../utils/apiResponse");

exports.list = asyncHandler(async (req, res) => ok(res, await svc.list(req.query)));
exports.reply = asyncHandler(async (req, res) => ok(res, await svc.reply(req.params.id, req.body.reply, req.user.id), "Reply sent"));
exports.close = asyncHandler(async (req, res) => ok(res, await svc.close(req.params.id), "Message closed"));
