const db = require("../config/db");
const MedicalRecord = require("../models/MedicalRecord");
const { httpError } = require("../utils/apiResponse");
const { ROLES } = require("../config/roles");

// Doctors write records as themselves; Admin must say which doctor
async function resolveDoctorId(user, bodyDoctorId) {
  if (user.role === ROLES.DOCTOR) {
    const r = await db.query("SELECT id FROM doctors WHERE user_id = $1", [user.id]);
    if (!r.rows[0]) throw httpError(400, "Your login is not linked to a doctor profile");
    return r.rows[0].id;
  }
  if (!bodyDoctorId) throw httpError(400, "doctor_id is required");
  return bodyDoctorId;
}
exports.resolveDoctorId = resolveDoctorId;

async function addPrescription(client, recordId, items) {
  const p = await client.query("INSERT INTO prescriptions (medical_record_id) VALUES ($1) RETURNING *", [recordId]);
  for (const i of items) {
    await client.query(
      `INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration_days, quantity)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [p.rows[0].id, i.medicine_id, i.dosage || null, i.frequency || null, i.duration_days || null, i.quantity]
    );
  }
  return p.rows[0];
}

exports.list = async ({ patient_id, doctor_id, limit, offset }) => {
  const r = await db.query(
    `SELECT m.*, p.full_name AS patient_name, p.patient_no, d.full_name AS doctor_name
     FROM medical_records m JOIN patients p ON p.id = m.patient_id JOIN doctors d ON d.id = m.doctor_id
     WHERE ($1::int IS NULL OR m.patient_id = $1) AND ($2::int IS NULL OR m.doctor_id = $2)
     ORDER BY m.visit_date DESC LIMIT $3 OFFSET $4`,
    [patient_id || null, doctor_id || null, limit, offset]
  );
  return r.rows;
};

exports.get = async (id) => {
  const r = await db.query(
    `SELECT m.*, p.full_name AS patient_name, p.patient_no, d.full_name AS doctor_name
     FROM medical_records m JOIN patients p ON p.id = m.patient_id JOIN doctors d ON d.id = m.doctor_id
     WHERE m.id = $1`, [id]);
  const rec = r.rows[0];
  if (!rec) throw httpError(404, "Medical record not found");
  const presc = (await db.query("SELECT * FROM prescriptions WHERE medical_record_id = $1 ORDER BY id", [id])).rows;
  const items = presc.length
    ? (await db.query(
        `SELECT pi.*, m.name AS medicine_name FROM prescription_items pi
         JOIN medicines m ON m.id = pi.medicine_id WHERE pi.prescription_id = ANY($1::int[]) ORDER BY pi.id`,
        [presc.map((p) => p.id)])).rows
    : [];
  const labs = (await db.query(
    `SELECT l.*, t.name AS test_name FROM lab_requests l JOIN lab_tests t ON t.id = l.test_id
     WHERE l.medical_record_id = $1 ORDER BY l.id`, [id])).rows;
  return { ...rec, prescriptions: presc.map((p) => ({ ...p, items: items.filter((i) => i.prescription_id === p.id) })), labs };
};

exports.create = async (data, user) => {
  const doctor_id = await resolveDoctorId(user, data.doctor_id);
  return db.withTransaction(async (client) => {
    const rec = await MedicalRecord.create({ ...data, doctor_id, visit_date: undefined }, client);
    if (data.appointment_id)
      await client.query("UPDATE appointments SET status = 'Completed' WHERE id = $1 AND status = 'Scheduled'", [data.appointment_id]);
    if (data.items && data.items.length) await addPrescription(client, rec.id, data.items);
    return rec;
  });
};

exports.update = async (id, data) => {
  const rec = await MedicalRecord.update(id, { diagnosis: data.diagnosis, treatment: data.treatment, notes: data.notes });
  if (!rec) throw httpError(404, "Medical record not found");
  return rec;
};

exports.addPrescription = async (recordId, items) => {
  if (!(await MedicalRecord.findById(recordId))) throw httpError(404, "Medical record not found");
  return db.withTransaction((client) => addPrescription(client, recordId, items));
};
