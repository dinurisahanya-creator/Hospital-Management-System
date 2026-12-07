const db = require("../config/db");
const { httpError } = require("../utils/apiResponse");

exports.list = async ({ status }) =>
  (await db.query(
    `SELECT m.*, p.full_name AS patient_name, p.patient_no, p.phone, u.username AS replied_by_name
     FROM patient_messages m JOIN patients p ON p.id = m.patient_id LEFT JOIN users u ON u.id = m.replied_by
     WHERE ($1::text IS NULL OR m.status = $1)
     ORDER BY (m.status = 'New') DESC, m.id DESC LIMIT 200`, [status || null])).rows;

exports.reply = async (id, reply, userId) => {
  const r = await db.query(
    `UPDATE patient_messages SET reply = $2, status = 'Replied', replied_by = $3, replied_at = NOW()
     WHERE id = $1 RETURNING *`, [id, reply, userId]);
  if (!r.rows[0]) throw httpError(404, "Message not found");
  return r.rows[0];
};

exports.close = async (id) => {
  const r = await db.query("UPDATE patient_messages SET status = 'Closed' WHERE id = $1 RETURNING *", [id]);
  if (!r.rows[0]) throw httpError(404, "Message not found");
  return r.rows[0];
};
