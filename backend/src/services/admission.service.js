const db = require("../config/db");
const Admission = require("../models/Admission");
const Patient = require("../models/Patient");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");

const SELECT = `SELECT a.*, p.full_name AS patient_name, p.patient_no, d.full_name AS doctor_name, dep.name AS department_name
  FROM admissions a JOIN patients p ON p.id = a.patient_id
  LEFT JOIN doctors d ON d.id = a.doctor_id LEFT JOIN departments dep ON dep.id = a.department_id`;

exports.list = async (f) => {
  const q = qb();
  if (f.status) q.add("a.status = ?", f.status);
  if (f.patient_id) q.add("a.patient_id = ?", f.patient_id);
  return (await db.query(`${SELECT} ${q.where} ORDER BY a.admit_date DESC LIMIT 200`, q.params)).rows;
};

exports.get = async (id) => {
  const r = await db.query(`${SELECT} WHERE a.id = $1`, [id]);
  if (!r.rows[0]) throw httpError(404, "Admission not found");
  return r.rows[0];
};

exports.admit = async (data) => {
  if (!(await Patient.findById(data.patient_id))) throw httpError(404, "Patient not found");
  const already = await db.query("SELECT 1 FROM admissions WHERE patient_id = $1 AND status = 'Admitted'", [data.patient_id]);
  if (already.rows.length) throw httpError(409, "This patient is already admitted");
  if (data.ward && data.bed_no) {
    const bed = await db.query("SELECT 1 FROM admissions WHERE ward = $1 AND bed_no = $2 AND status = 'Admitted'", [data.ward, data.bed_no]);
    if (bed.rows.length) throw httpError(409, "This bed is currently occupied");
  }
  return Admission.create({ ...data, status: "Admitted", admit_date: undefined, discharge_date: undefined });
};

exports.discharge = async (id) => {
  const r = await db.query(
    "UPDATE admissions SET status = 'Discharged', discharge_date = NOW() WHERE id = $1 AND status = 'Admitted' RETURNING *", [id]);
  if (!r.rows[0]) throw httpError(409, "Admission not found or already discharged");
  return r.rows[0];
};
