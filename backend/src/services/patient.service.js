const fs = require("fs");
const path = require("path");
const db = require("../config/db");
const env = require("../config/env");
const Patient = require("../models/Patient");
const PatientDocument = require("../models/PatientDocument");
const ids = require("../utils/idGenerator");
const { httpError } = require("../utils/apiResponse");

exports.list = async ({ q, limit, offset }) => {
  const like = q ? `%${q}%` : null;
  const where = `WHERE ($1::text IS NULL OR full_name ILIKE $1 OR phone ILIKE $1 OR nic ILIKE $1 OR patient_no ILIKE $1)`;
  const [rows, count] = await Promise.all([
    db.query(`SELECT * FROM patients ${where} ORDER BY id DESC LIMIT $2 OFFSET $3`, [like, limit, offset]),
    db.query(`SELECT COUNT(*) AS total FROM patients ${where}`, [like]),
  ]);
  return { data: rows.rows, total: count.rows[0].total };
};

exports.get = async (id) => {
  const p = await Patient.findById(id);
  if (!p) throw httpError(404, "Patient not found");
  return p;
};

exports.create = async (data) => {
  delete data.user_id;
  return Patient.create({ ...data, patient_no: await ids.patientNo() });
};

exports.update = async (id, data) => {
  delete data.patient_no;
  delete data.user_id;
  const p = await Patient.update(id, data);
  if (!p) throw httpError(404, "Patient not found");
  return p;
};

exports.remove = async (id) => {
  if (!(await Patient.remove(id))) throw httpError(404, "Patient not found");
};

exports.history = async (id) => {
  const patient = await exports.get(id);
  const [appointments, records, labs, admissions, bills] = await Promise.all([
    db.query(
      `SELECT a.*, to_char(a.appointment_time,'HH24:MI') AS appointment_time, d.full_name AS doctor_name
       FROM appointments a JOIN doctors d ON d.id = a.doctor_id
       WHERE a.patient_id = $1 ORDER BY a.appointment_date DESC, a.appointment_time DESC`, [id]),
    db.query(
      `SELECT m.*, d.full_name AS doctor_name FROM medical_records m JOIN doctors d ON d.id = m.doctor_id
       WHERE m.patient_id = $1 ORDER BY m.visit_date DESC`, [id]),
    db.query(
      `SELECT l.*, t.name AS test_name FROM lab_requests l JOIN lab_tests t ON t.id = l.test_id
       WHERE l.patient_id = $1 ORDER BY l.requested_at DESC`, [id]),
    db.query("SELECT * FROM admissions WHERE patient_id = $1 ORDER BY admit_date DESC", [id]),
    db.query("SELECT * FROM bills WHERE patient_id = $1 ORDER BY id DESC", [id]),
  ]);
  return {
    patient,
    appointments: appointments.rows,
    records: records.rows,
    labs: labs.rows,
    admissions: admissions.rows,
    bills: bills.rows,
  };
};

// ---- documents ----
exports.listDocuments = async (patientId) =>
  (await db.query(
    `SELECT d.*, u.username AS uploaded_by_name FROM patient_documents d
     LEFT JOIN users u ON u.id = d.uploaded_by WHERE d.patient_id = $1 ORDER BY d.id DESC`, [patientId])).rows;

exports.addDocument = async (patientId, file, docType, userId) => {
  if (!file) throw httpError(400, "No file uploaded");
  await exports.get(patientId);
  return PatientDocument.create({
    patient_id: patientId,
    file_name: file.originalname,
    file_path: path.relative(env.uploadDir, file.path),
    doc_type: docType || null,
    uploaded_by: userId,
  });
};

exports.getDocument = async (docId) => {
  const d = await PatientDocument.findById(docId);
  if (!d) throw httpError(404, "Document not found");
  return { ...d, absolute_path: path.join(env.uploadDir, d.file_path) };
};

exports.removeDocument = async (docId) => {
  const d = await exports.getDocument(docId);
  await PatientDocument.remove(docId);
  fs.promises.unlink(d.absolute_path).catch(() => {});
};
