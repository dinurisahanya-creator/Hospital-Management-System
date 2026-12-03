const db = require("../config/db");
const AuditLog = require("../models/AuditLog");
const logger = require("../utils/logger");
const { range } = require("../utils/dateHelper");

exports.log = async ({ user_id = null, action, entity = null, entity_id = null, details = null, ip = null }) => {
  try {
    await AuditLog.create({ user_id, action, entity, entity_id, details, ip_address: ip });
  } catch (err) {
    logger.error("Audit log failed: " + err.message);
  }
};

exports.list = async ({ user_id, action, from, to, limit, offset }) => {
  const r = range(from, to, 7);
  const params = [user_id || null, action || null, r.from, r.to];
  const where = `WHERE ($1::int IS NULL OR a.user_id = $1) AND ($2::text IS NULL OR a.action = $2)
                 AND a.created_at::date BETWEEN $3::date AND $4::date`;
  const [rows, count] = await Promise.all([
    db.query(
      `SELECT a.*, u.username FROM audit_logs a LEFT JOIN users u ON u.id = a.user_id ${where}
       ORDER BY a.id DESC LIMIT $5 OFFSET $6`,
      [...params, limit, offset]
    ),
    db.query(`SELECT COUNT(*) AS total FROM audit_logs a ${where}`, params),
  ]);
  return { data: rows.rows, total: count.rows[0].total };
};
