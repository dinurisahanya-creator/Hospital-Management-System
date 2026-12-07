const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const env = require("../config/env");
const audit = require("./audit.service");
const { httpError } = require("../utils/apiResponse");

const sign = (u) => jwt.sign({ id: u.id, username: u.username, role: u.role }, env.jwtSecret, { expiresIn: env.sessionTimeout });
const publicUser = (u) => ({ id: u.id, username: u.username, email: u.email, role: u.role });

exports.login = async (username, password, ip, mode = "staff") => {
  const { rows } = await db.query(
    "SELECT u.*, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE u.username = $1",
    [username]
  );
  const u = rows[0];
  const valid = u && u.is_active && (await bcrypt.compare(password, u.password_hash));
  if (!valid) {
    await audit.log({ action: "LOGIN_FAILED", details: { username }, ip });
    throw httpError(401, "Invalid username or password");
  }
  const isPatient = u.role === "Patient";
  if (mode === "staff" && isPatient)
    throw httpError(403, "This login is for hospital staff. Patients, please use the patient portal.");
  if (mode === "portal" && !isPatient)
    throw httpError(403, "Staff accounts cannot sign in here. Please use the staff login.");
  await db.query("UPDATE users SET last_login = NOW() WHERE id = $1", [u.id]);
  await audit.log({ user_id: u.id, action: "LOGIN", entity: "users", entity_id: u.id, ip });
  return { token: sign(u), user: publicUser(u) };
};

exports.logout = (user, ip) =>
  audit.log({ user_id: user.id, action: "LOGOUT", entity: "users", entity_id: user.id, ip });

exports.me = async (id) => {
  const { rows } = await db.query(
    "SELECT u.id, u.username, u.email, r.name AS role FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = $1 AND u.is_active",
    [id]
  );
  if (!rows[0]) throw httpError(401, "Account not found or disabled");
  return rows[0];
};

exports.changePassword = async (id, current, next) => {
  const { rows } = await db.query("SELECT password_hash FROM users WHERE id = $1", [id]);
  if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash)))
    throw httpError(400, "Current password is incorrect");
  await db.query("UPDATE users SET password_hash = $1 WHERE id = $2", [await bcrypt.hash(next, 10), id]);
};
