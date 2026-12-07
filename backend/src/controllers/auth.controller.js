const svc = require("../services/auth.service");
const { ok, asyncHandler } = require("../utils/apiResponse");

exports.login = asyncHandler(async (req, res) => ok(res, await svc.login(req.body.username, req.body.password, req.ip, "staff"), "Login successful"));
exports.logout = asyncHandler(async (req, res) => { await svc.logout(req.user, req.ip); ok(res, null, "Logged out"); });
exports.me = asyncHandler(async (req, res) => ok(res, await svc.me(req.user.id)));
exports.changePassword = asyncHandler(async (req, res) => {
  await svc.changePassword(req.user.id, req.body.current_password, req.body.new_password);
  ok(res, null, "Password changed");
});
