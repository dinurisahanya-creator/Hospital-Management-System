const bcrypt = require("bcrypt");
const db = require("../config/db");
const User = require("../models/User");
const { httpError } = require("../utils/apiResponse");

const COLS = "u.id, u.username, u.email, u.role_id, r.name AS role, u.is_active, u.last_login, u.created_at";

exports.list = async () => {
  const r = await db.query(`SELECT ${COLS} FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name <> 'Patient' ORDER BY u.id`);
  return r.rows;
};

exports.roles = async () => (await db.query("SELECT * FROM roles WHERE name <> 'Patient' ORDER BY id")).rows;

exports.create = async ({ username, password, email, role_id }) => {
  const role = await db.query("SELECT id FROM roles WHERE id = $1 AND name <> 'Patient'", [role_id]);
  if (!role.rows[0]) throw httpError(400, "Role does not exist");
  const u = await User.create({ username, email, role_id, password_hash: await bcrypt.hash(password, 10) });
  return { id: u.id, username: u.username, email: u.email, role_id: u.role_id, is_active: u.is_active };
};

exports.update = async (id, { email, role_id, is_active }, actingUserId) => {
  if (id === actingUserId && is_active === false) throw httpError(400, "You cannot deactivate your own account");
  const u = await User.update(id, { email, role_id, is_active });
  if (!u) throw httpError(404, "User not found");
  return { id: u.id, username: u.username, email: u.email, role_id: u.role_id, is_active: u.is_active };
};

exports.resetPassword = async (id, password) => {
  const u = await User.update(id, { password_hash: await bcrypt.hash(password, 10) });
  if (!u) throw httpError(404, "User not found");
};
