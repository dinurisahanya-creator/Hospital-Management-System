const db = require("../config/db");
const ids = require("../utils/idGenerator");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");

const round = (n) => Math.round(Number(n) * 100) / 100;

exports.list = async ({ status, patient_id, limit, offset }) => {
  const q = qb();
  if (status) q.add("b.status = ?", status);
  if (patient_id) q.add("b.patient_id = ?", patient_id);
  const [rows, count] = await Promise.all([
    db.query(
      `SELECT b.*, p.full_name AS patient_name, p.patient_no FROM bills b JOIN patients p ON p.id = b.patient_id
       ${q.where} ORDER BY b.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`, q.params),
    db.query(`SELECT COUNT(*) AS total FROM bills b ${q.where}`, q.params),
  ]);
  return { data: rows.rows, total: count.rows[0].total };
};

exports.get = async (id) => {
  const b = (await db.query("SELECT * FROM bills WHERE id = $1", [id])).rows[0];
  if (!b) throw httpError(404, "Bill not found");
  const [patient, items, payments] = await Promise.all([
    db.query("SELECT * FROM patients WHERE id = $1", [b.patient_id]),
    db.query("SELECT * FROM bill_items WHERE bill_id = $1 ORDER BY id", [id]),
    db.query("SELECT * FROM payments WHERE bill_id = $1 ORDER BY id", [id]),
  ]);
  return { ...b, patient: patient.rows[0], items: items.rows, payments: payments.rows };
};

// recompute total and status from items and paid amount
async function recalc(client, billId) {
  const t = await client.query("SELECT COALESCE(SUM(amount),0) AS total FROM bill_items WHERE bill_id = $1", [billId]);
  const total = round(t.rows[0].total);
  const b = (await client.query("SELECT paid_amount FROM bills WHERE id = $1", [billId])).rows[0];
  const status = total > 0 && b.paid_amount >= total ? "Paid" : b.paid_amount > 0 ? "Partial" : "Pending";
  await client.query("UPDATE bills SET total_amount = $2, status = $3 WHERE id = $1", [billId, total, status]);
}
exports.recalc = recalc;

// Collects everything not yet billed for the patient into a new invoice
exports.generate = ({ patient_id, appointment_id, admission_id }, userId) =>
  db.withTransaction(async (client) => {
    const pat = await client.query("SELECT id FROM patients WHERE id = $1", [patient_id]);
    if (!pat.rows[0]) throw httpError(404, "Patient not found");
    const items = [];
    const billed = async (type, refId) =>
      (await client.query("SELECT 1 FROM bill_items WHERE item_type = $1 AND reference_id = $2", [type, refId])).rows.length > 0;

    if (appointment_id) {
      const a = (await client.query(
        `SELECT a.id, a.patient_id, d.full_name, d.consultation_fee FROM appointments a
         JOIN doctors d ON d.id = a.doctor_id WHERE a.id = $1`, [appointment_id])).rows[0];
      if (!a || a.patient_id !== Number(patient_id)) throw httpError(400, "Appointment does not belong to this patient");
      if (!(await billed("Consultation", a.id)))
        items.push(["Consultation", `Consultation - Dr. ${a.full_name}`, 1, a.consultation_fee, a.id]);
    }

    const labs = await client.query(
      `SELECT l.id, t.name, t.price FROM lab_requests l JOIN lab_tests t ON t.id = l.test_id
       WHERE l.patient_id = $1 AND l.status IN ('Sample Collected','Completed')
       AND NOT EXISTS (SELECT 1 FROM bill_items bi WHERE bi.item_type = 'Laboratory' AND bi.reference_id = l.id)`, [patient_id]);
    labs.rows.forEach((l) => items.push(["Laboratory", l.name, 1, l.price, l.id]));

    const rx = await client.query(
      `SELECT pi.id, m.name, pi.quantity, m.unit_price FROM prescription_items pi
       JOIN prescriptions p ON p.id = pi.prescription_id JOIN medical_records mr ON mr.id = p.medical_record_id
       JOIN medicines m ON m.id = pi.medicine_id
       WHERE mr.patient_id = $1 AND p.status = 'Dispensed'
       AND NOT EXISTS (SELECT 1 FROM bill_items bi WHERE bi.item_type = 'Pharmacy' AND bi.reference_id = pi.id)`, [patient_id]);
    rx.rows.forEach((r) => items.push(["Pharmacy", r.name, r.quantity, r.unit_price, r.id]));

    if (admission_id) {
      const ad = (await client.query(
        `SELECT id, patient_id, status, daily_charge,
          GREATEST(1, CEIL(EXTRACT(EPOCH FROM (COALESCE(discharge_date, NOW()) - admit_date)) / 86400))::int AS days
         FROM admissions WHERE id = $1`, [admission_id])).rows[0];
      if (!ad || ad.patient_id !== Number(patient_id)) throw httpError(400, "Admission does not belong to this patient");
      if (ad.status !== "Discharged") throw httpError(400, "Discharge the patient before billing admission charges");
      if (!(await billed("Admission", ad.id)))
        items.push(["Admission", `Admission charges (${ad.days} day${ad.days > 1 ? "s" : ""})`, ad.days, ad.daily_charge, ad.id]);
    }

    if (!items.length) throw httpError(400, "Nothing new to bill for this patient");

    const bill = (await client.query(
      "INSERT INTO bills (bill_no, patient_id, appointment_id, admission_id, created_by) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [await ids.billNo(client), patient_id, appointment_id || null, admission_id || null, userId])).rows[0];
    for (const [type, desc, qty, price, ref] of items) {
      await client.query(
        `INSERT INTO bill_items (bill_id, item_type, description, quantity, unit_price, amount, reference_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`, [bill.id, type, desc, qty, price, round(qty * price), ref]);
    }
    await recalc(client, bill.id);
    return bill;
  });

exports.addItem = (billId, { item_type, description, quantity = 1, unit_price }) =>
  db.withTransaction(async (client) => {
    const b = (await client.query("SELECT * FROM bills WHERE id = $1 FOR UPDATE", [billId])).rows[0];
    if (!b) throw httpError(404, "Bill not found");
    if (b.status === "Paid") throw httpError(409, "A paid bill cannot be changed");
    await client.query(
      "INSERT INTO bill_items (bill_id, item_type, description, quantity, unit_price, amount) VALUES ($1,$2,$3,$4,$5,$6)",
      [billId, item_type, description, quantity, unit_price, round(quantity * unit_price)]);
    await recalc(client, billId);
  });

exports.removeItem = (billId, itemId) =>
  db.withTransaction(async (client) => {
    const b = (await client.query("SELECT * FROM bills WHERE id = $1 FOR UPDATE", [billId])).rows[0];
    if (!b) throw httpError(404, "Bill not found");
    if (b.paid_amount > 0) throw httpError(409, "Items cannot be removed after a payment has been recorded");
    const r = await client.query("DELETE FROM bill_items WHERE id = $1 AND bill_id = $2", [itemId, billId]);
    if (!r.rowCount) throw httpError(404, "Item not found");
    await recalc(client, billId);
  });
