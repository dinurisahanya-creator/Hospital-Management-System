const bcrypt = require("bcrypt");
const db = require("../config/db");
const Doctor = require("../models/Doctor");
const DoctorSchedule = require("../models/DoctorSchedule");
const { httpError } = require("../utils/apiResponse");
const { dayOfWeek, toMinutes, fromMinutes, today, isPast } = require("../utils/dateHelper");

exports.list = async ({ q, department_id, status }) => {
  const r = await db.query(
    `SELECT d.*, dep.name AS department_name FROM doctors d
     LEFT JOIN departments dep ON dep.id = d.department_id
     WHERE ($1::text IS NULL OR d.full_name ILIKE $1 OR d.specialization ILIKE $1)
       AND ($2::int IS NULL OR d.department_id = $2)
       AND ($3::text IS NULL OR d.status = $3)
     ORDER BY d.full_name`,
    [q ? `%${q}%` : null, department_id || null, status || null]
  );
  return r.rows;
};

exports.get = async (id) => {
  const r = await db.query(
    `SELECT d.*, dep.name AS department_name FROM doctors d
     LEFT JOIN departments dep ON dep.id = d.department_id WHERE d.id = $1`, [id]);
  if (!r.rows[0]) throw httpError(404, "Doctor not found");
  return r.rows[0];
};

// Optionally creates a login (role Doctor) when username + password are supplied
exports.create = (data) =>
  db.withTransaction(async (client) => {
    let user_id = data.user_id || null;
    if (data.username && data.password) {
      const role = await client.query("SELECT id FROM roles WHERE name = 'Doctor'");
      const u = await client.query(
        "INSERT INTO users (username, password_hash, email, role_id) VALUES ($1,$2,$3,$4) RETURNING id",
        [data.username, await bcrypt.hash(data.password, 10), data.email || null, role.rows[0].id]
      );
      user_id = u.rows[0].id;
    }
    return Doctor.create({ ...data, user_id }, client);
  });

exports.update = async (id, data) => {
  const d = await Doctor.update(id, data);
  if (!d) throw httpError(404, "Doctor not found");
  return d;
};

exports.remove = async (id) => {
  if (!(await Doctor.remove(id))) throw httpError(404, "Doctor not found");
};

// ---- schedule ----
exports.listSchedule = (doctorId) =>
  DoctorSchedule.findAll({ where: { doctor_id: doctorId }, orderBy: "day_of_week ASC", limit: 100 });

exports.addSchedule = async (doctorId, data) => {
  await exports.get(doctorId);
  if (toMinutes(data.end_time) <= toMinutes(data.start_time)) throw httpError(400, "End time must be after start time");
  return DoctorSchedule.create({ ...data, doctor_id: doctorId });
};

exports.removeSchedule = async (scheduleId) => {
  if (!(await DoctorSchedule.remove(scheduleId))) throw httpError(404, "Schedule not found");
};

// Free slots for a doctor on a date, based on weekly schedule minus booked appointments
exports.availability = async (doctorId, date) => {
  const sch = await db.query(
    "SELECT * FROM doctor_schedules WHERE doctor_id = $1 AND day_of_week = $2 ORDER BY start_time",
    [doctorId, dayOfWeek(date)]
  );
  const booked = await db.query(
    `SELECT to_char(appointment_time,'HH24:MI') AS t FROM appointments
     WHERE doctor_id = $1 AND appointment_date = $2 AND status IN ('Scheduled','Completed')`,
    [doctorId, date]
  );
  const taken = new Set(booked.rows.map((r) => r.t));
  const slots = [];
  for (const s of sch.rows) {
    for (let m = toMinutes(s.start_time); m + s.slot_minutes <= toMinutes(s.end_time); m += s.slot_minutes) {
      const t = fromMinutes(m);
      if (!taken.has(t) && !(date === today() && isPast(date, t))) slots.push(t);
    }
  }
  return { date, slots };
};
