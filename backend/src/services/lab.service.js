const db = require("../config/db");
const LabRequest = require("../models/LabRequest");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");
const { resolveDoctorId } = require("./medicalRecord.service");

const SELECT = `SELECT l.*, p.full_name AS patient_name, p.patient_no, t.name AS test_name, t.price AS test_price,
  d.full_name AS doctor_name FROM lab_requests l
  JOIN patients p ON p.id = l.patient_id JOIN lab_tests t ON t.id = l.test_id JOIN doctors d ON d.id = l.doctor_id`;

exports.list = async (f) => {
  const q = qb();
  if (f.status) q.add("l.status = ?", f.status);
  if (f.patient_id) q.add("l.patient_id = ?", f.patient_id);
  return (await db.query(`${SELECT} ${q.where} ORDER BY l.id DESC LIMIT 200`, q.params)).rows;
};

exports.get = async (id) => {
  const r = await db.query(`${SELECT} WHERE l.id = $1`, [id]);
  if (!r.rows[0]) throw httpError(404, "Lab request not found");
  return r.rows[0];
};

exports.create = async (data, user) => {
  const doctor_id = await resolveDoctorId(user, data.doctor_id);
  return LabRequest.create({ ...data, doctor_id, status: "Requested" });
};

exports.collectSample = async (id) => {
  const r = await db.query(
    `UPDATE lab_requests SET status = 'Sample Collected', sample_collected_at = NOW()
     WHERE id = $1 AND status = 'Requested' RETURNING *`, [id]);
  if (!r.rows[0]) throw httpError(409, "Request not found or sample already collected");
  return r.rows[0];
};

exports.enterResult = async (id, result, userId) => {
  const r = await db.query(
    `UPDATE lab_requests SET status = 'Completed', result = $2, result_entered_by = $3, result_date = NOW()
     WHERE id = $1 AND status = 'Sample Collected' RETURNING *`, [id, result, userId]);
  if (!r.rows[0]) throw httpError(409, "Collect the sample first, or the result is already entered");
  return r.rows[0];
};

exports.reportData = async (id) => {
  const r = await exports.get(id);
  if (r.status !== "Completed") throw httpError(409, "Report is available only after the result is entered");
  return r;
};
