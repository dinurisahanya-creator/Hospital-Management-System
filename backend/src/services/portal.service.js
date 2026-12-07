const bcrypt = require("bcrypt");
const db = require("../config/db");
const Patient = require("../models/Patient");
const PatientMessage = require("../models/PatientMessage");
const ids = require("../utils/idGenerator");
const authService = require("./auth.service");
const appointmentService = require("./appointment.service");
const doctorService = require("./doctor.service");
const billingService = require("./billing.service");
const { httpError } = require("../utils/apiResponse");
const { isPast } = require("../utils/dateHelper");

// ---- account ----
// Creates the login (role Patient) and the patient file together, in one transaction
exports.register = (d) =>
  db.withTransaction(async (client) => {
    const role = await client.query("SELECT id FROM roles WHERE name = 'Patient'");
    if (!role.rows[0]) throw httpError(500, "Patient role is missing. Run database/portal_migration.sql first.");
    let user;
    try {
      user = (await client.query(
        "INSERT INTO users (username, password_hash, email, role_id) VALUES ($1, $2, $1, $3) RETURNING id",
        [d.email, await bcrypt.hash(d.password, 10), role.rows[0].id]
      )).rows[0];
    } catch (err) {
      if (err.code === "23505") throw httpError(409, "An account with this email already exists");
      throw err;
    }
    const patientNo = await ids.patientNo(client);
    await client.query(
      `INSERT INTO patients (patient_no, full_name, date_of_birth, gender, nic, phone, email, address, user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [patientNo, d.full_name, d.date_of_birth, d.gender || null, d.nic || null, d.phone, d.email, d.address || null, user.id]
    );
    return { patient_no: patientNo };
  });

exports.login = (username, password, ip) => authService.login(username, password, ip, "portal");

exports.profile = async (patientId) => Patient.findById(patientId);

exports.updateProfile = async (patientId, d) =>
  Patient.update(patientId, {
    phone: d.phone, address: d.address,
    emergency_contact_name: d.emergency_contact_name, emergency_contact_phone: d.emergency_contact_phone,
  });

// ---- doctors & appointments ----
exports.doctors = async () =>
  (await doctorService.list({ status: "Active" })).map((d) => ({
    id: d.id, full_name: d.full_name, specialization: d.specialization,
    department_name: d.department_name, consultation_fee: d.consultation_fee,
  }));

exports.availability = (doctorId, date) => doctorService.availability(doctorId, date);

exports.appointments = async (patientId) =>
  (await db.query(
    `SELECT a.id, a.appointment_date, to_char(a.appointment_time,'HH24:MI') AS appointment_time, a.status, a.reason,
            d.full_name AS doctor_name, d.specialization
     FROM appointments a JOIN doctors d ON d.id = a.doctor_id
     WHERE a.patient_id = $1 ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT 100`, [patientId])).rows;

exports.book = async (patientId, userId, b) => {
  const upcoming = await db.query(
    "SELECT COUNT(*) AS n FROM appointments WHERE patient_id = $1 AND status = 'Scheduled' AND appointment_date >= CURRENT_DATE", [patientId]);
  if (upcoming.rows[0].n >= 5) throw httpError(400, "You already have 5 upcoming appointments. Cancel one or wait until a visit is done.");
  const time = String(b.appointment_time).slice(0, 5);
  const { slots } = await doctorService.availability(b.doctor_id, b.appointment_date);
  if (!slots.includes(time)) throw httpError(409, "That time is not available. Please choose another slot.");
  return appointmentService.book(
    { patient_id: patientId, doctor_id: Number(b.doctor_id), appointment_date: b.appointment_date, appointment_time: time, reason: b.reason },
    userId
  );
};

exports.cancel = async (patientId, id) => {
  const a = (await db.query("SELECT * FROM appointments WHERE id = $1 AND patient_id = $2", [id, patientId])).rows[0];
  if (!a) throw httpError(404, "Appointment not found");
  if (isPast(a.appointment_date, a.appointment_time)) throw httpError(400, "Past appointments cannot be cancelled");
  return appointmentService.cancel(id);
};

// ---- health records (read only; internal doctor notes are not shared) ----
exports.records = async (patientId) => {
  const recs = (await db.query(
    `SELECT m.id, m.visit_date, m.diagnosis, m.treatment, d.full_name AS doctor_name
     FROM medical_records m JOIN doctors d ON d.id = m.doctor_id
     WHERE m.patient_id = $1 ORDER BY m.visit_date DESC LIMIT 100`, [patientId])).rows;
  const meds = recs.length
    ? (await db.query(
        `SELECT p.medical_record_id, p.status, pi.dosage, pi.frequency, pi.duration_days, pi.quantity, m.name AS medicine_name
         FROM prescriptions p JOIN prescription_items pi ON pi.prescription_id = p.id JOIN medicines m ON m.id = pi.medicine_id
         WHERE p.medical_record_id = ANY($1::int[]) AND p.status <> 'Cancelled' ORDER BY pi.id`,
        [recs.map((r) => r.id)])).rows
    : [];
  const labs = (await db.query(
    `SELECT l.id, t.name AS test_name, l.result, l.result_date FROM lab_requests l JOIN lab_tests t ON t.id = l.test_id
     WHERE l.patient_id = $1 AND l.status = 'Completed' ORDER BY l.result_date DESC LIMIT 100`, [patientId])).rows;
  return { records: recs.map((r) => ({ ...r, medicines: meds.filter((m) => m.medical_record_id === r.id) })), labs };
};

// ---- bills ----
exports.bills = async (patientId) =>
  (await db.query(
    "SELECT id, bill_no, total_amount, paid_amount, status, created_at FROM bills WHERE patient_id = $1 ORDER BY id DESC LIMIT 100", [patientId])).rows;

exports.billForInvoice = async (patientId, id) => {
  const b = await billingService.get(id);
  if (b.patient_id !== patientId) throw httpError(404, "Bill not found");
  return b;
};

// ---- messages to the hospital ----
exports.messages = async (patientId) =>
  (await db.query(
    "SELECT id, subject, message, status, reply, created_at, replied_at FROM patient_messages WHERE patient_id = $1 ORDER BY id DESC LIMIT 100", [patientId])).rows;

exports.sendMessage = async (patientId, { subject, message }) => {
  const open = await db.query("SELECT COUNT(*) AS n FROM patient_messages WHERE patient_id = $1 AND status = 'New'", [patientId]);
  if (open.rows[0].n >= 10) throw httpError(400, "You have 10 messages waiting for a reply. Please wait for the hospital to answer.");
  return PatientMessage.create({ patient_id: patientId, subject, message, status: "New" });
};
