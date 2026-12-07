const db = require("../config/db");
const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");
const { dayOfWeek, toMinutes, isPast } = require("../utils/dateHelper");

const SELECT = `SELECT a.*, to_char(a.appointment_time,'HH24:MI') AS appointment_time,
  p.full_name AS patient_name, p.patient_no, d.full_name AS doctor_name,
  COALESCE(cr.name = 'Patient', FALSE) AS booked_online
  FROM appointments a JOIN patients p ON p.id = a.patient_id JOIN doctors d ON d.id = a.doctor_id
  LEFT JOIN users cu ON cu.id = a.created_by LEFT JOIN roles cr ON cr.id = cu.role_id`;

exports.list = async (f) => {
  const q = qb();
  if (f.date) q.add("a.appointment_date = ?::date", f.date);
  if (f.from) q.add("a.appointment_date >= ?::date", f.from);
  if (f.to) q.add("a.appointment_date <= ?::date", f.to);
  if (f.doctor_id) q.add("a.doctor_id = ?", f.doctor_id);
  if (f.patient_id) q.add("a.patient_id = ?", f.patient_id);
  if (f.status) q.add("a.status = ?", f.status);
  const limit = f.limit || 50;
  const [rows, count] = await Promise.all([
    db.query(`${SELECT} ${q.where} ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT ${Number(limit)} OFFSET ${Number(f.offset || 0)}`, q.params),
    db.query(`SELECT COUNT(*) AS total FROM appointments a ${q.where}`, q.params),
  ]);
  return { data: rows.rows, total: count.rows[0].total };
};

exports.calendar = async (month, doctorId) => {
  const params = [month + "-01"];
  let extra = "";
  if (doctorId) { params.push(doctorId); extra = "AND a.doctor_id = $2"; }
  const r = await db.query(
    `${SELECT} WHERE a.appointment_date >= $1::date AND a.appointment_date < ($1::date + INTERVAL '1 month')
     AND a.status <> 'Cancelled' ${extra} ORDER BY a.appointment_date, a.appointment_time`, params);
  return r.rows;
};

exports.get = async (id) => {
  const r = await db.query(`${SELECT} WHERE a.id = $1`, [id]);
  if (!r.rows[0]) throw httpError(404, "Appointment not found");
  return r.rows[0];
};

async function checkSlot(doctorId, date, time) {
  const d = await db.query("SELECT status FROM doctors WHERE id = $1", [doctorId]);
  if (!d.rows[0]) throw httpError(404, "Doctor not found");
  if (d.rows[0].status !== "Active") throw httpError(400, "This doctor is not active");
  if (isPast(date, time)) throw httpError(400, "Cannot book an appointment in the past");
  const any = await db.query("SELECT 1 FROM doctor_schedules WHERE doctor_id = $1 LIMIT 1", [doctorId]);
  if (any.rows.length) {
    const sch = await db.query("SELECT start_time, end_time FROM doctor_schedules WHERE doctor_id = $1 AND day_of_week = $2", [doctorId, dayOfWeek(date)]);
    const t = toMinutes(time);
    if (!sch.rows.some((s) => t >= toMinutes(s.start_time) && t < toMinutes(s.end_time)))
      throw httpError(400, "The doctor is not available at this time");
  }
}

const slotTaken = (err) => (err.code === "23505" ? httpError(409, "This time slot is already booked") : err);

exports.book = async (data, userId) => {
  if (!(await Patient.findById(data.patient_id))) throw httpError(404, "Patient not found");
  await checkSlot(data.doctor_id, data.appointment_date, data.appointment_time);
  try {
    return await Appointment.create({ ...data, status: "Scheduled", created_by: userId });
  } catch (err) { throw slotTaken(err); }
};

exports.reschedule = async (id, { appointment_date, appointment_time }) => {
  const a = await Appointment.findById(id);
  if (!a) throw httpError(404, "Appointment not found");
  if (a.status !== "Scheduled") throw httpError(409, `A ${a.status.toLowerCase()} appointment cannot be rescheduled`);
  await checkSlot(a.doctor_id, appointment_date, appointment_time);
  try {
    return await Appointment.update(id, { appointment_date, appointment_time });
  } catch (err) { throw slotTaken(err); }
};

async function moveStatus(id, to) {
  const a = await Appointment.findById(id);
  if (!a) throw httpError(404, "Appointment not found");
  if (a.status !== "Scheduled") throw httpError(409, `Appointment is already ${a.status}`);
  return Appointment.update(id, { status: to });
}
exports.cancel = (id) => moveStatus(id, "Cancelled");
exports.setStatus = (id, status) => moveStatus(id, status);
