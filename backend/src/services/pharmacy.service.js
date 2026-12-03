const db = require("../config/db");
const Medicine = require("../models/Medicine");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");
const { EXPIRY_WARNING_DAYS } = require("../config/constants");

const FLAGS = `m.*, (m.stock_quantity <= m.reorder_level) AS low_stock,
  (m.expiry_date IS NOT NULL AND m.expiry_date < CURRENT_DATE) AS expired,
  (m.expiry_date IS NOT NULL AND m.expiry_date >= CURRENT_DATE AND m.expiry_date <= CURRENT_DATE + ${EXPIRY_WARNING_DAYS}) AS expiring_soon`;

exports.listMedicines = async ({ q, alert }) => {
  const w = qb();
  if (q) w.add("(m.name ILIKE ? OR m.generic_name ILIKE ?)", `%${q}%`);
  if (alert === "low") w.raw("m.stock_quantity <= m.reorder_level");
  if (alert === "expired") w.raw("m.expiry_date < CURRENT_DATE");
  if (alert === "expiring") w.raw(`m.expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + ${EXPIRY_WARNING_DAYS}`);
  return (await db.query(`SELECT ${FLAGS} FROM medicines m ${w.where} ORDER BY m.name`, w.params)).rows;
};

exports.getMedicine = async (id) => {
  const m = await Medicine.findById(id);
  if (!m) throw httpError(404, "Medicine not found");
  return m;
};

exports.createMedicine = (data) =>
  db.withTransaction(async (client) => {
    const m = await Medicine.create(data, client);
    if (m.stock_quantity > 0)
      await client.query("INSERT INTO stock_transactions (medicine_id, type, quantity, reference) VALUES ($1,'IN',$2,'Opening stock')", [m.id, m.stock_quantity]);
    return m;
  });

exports.updateMedicine = async (id, data) => {
  delete data.stock_quantity; // stock only changes through stock transactions
  const m = await Medicine.update(id, data);
  if (!m) throw httpError(404, "Medicine not found");
  return m;
};

exports.removeMedicine = async (id) => {
  if (!(await Medicine.remove(id))) throw httpError(404, "Medicine not found");
};

// type IN: add, OUT: subtract, ADJUST: set stock to the given quantity
exports.adjustStock = (id, { type, quantity, reference }, userId) =>
  db.withTransaction(async (client) => {
    const cur = await client.query("SELECT stock_quantity FROM medicines WHERE id = $1 FOR UPDATE", [id]);
    if (!cur.rows[0]) throw httpError(404, "Medicine not found");
    if (type !== "ADJUST" && Number(quantity) < 1) throw httpError(400, "Quantity must be at least 1");
    let next = cur.rows[0].stock_quantity;
    if (type === "IN") next += Number(quantity);
    if (type === "OUT") next -= Number(quantity);
    if (type === "ADJUST") next = Number(quantity);
    if (next < 0) throw httpError(400, "Not enough stock for this removal");
    const r = await client.query("UPDATE medicines SET stock_quantity = $1 WHERE id = $2 RETURNING *", [next, id]);
    await client.query(
      "INSERT INTO stock_transactions (medicine_id, type, quantity, reference, created_by) VALUES ($1,$2,$3,$4,$5)",
      [id, type, quantity, reference || null, userId]
    );
    return r.rows[0];
  });

exports.transactions = async (id) =>
  (await db.query(
    `SELECT s.*, u.username FROM stock_transactions s LEFT JOIN users u ON u.id = s.created_by
     WHERE s.medicine_id = $1 ORDER BY s.id DESC LIMIT 100`, [id])).rows;

exports.alerts = async () => {
  const [low, expiring, expired] = await Promise.all([
    exports.listMedicines({ alert: "low" }),
    exports.listMedicines({ alert: "expiring" }),
    exports.listMedicines({ alert: "expired" }),
  ]);
  return { low_stock: low, expiring_soon: expiring, expired };
};

// ---- prescriptions ----
async function attachItems(rows) {
  if (!rows.length) return rows;
  const items = (await db.query(
    `SELECT pi.*, m.name AS medicine_name, m.stock_quantity, m.unit_price FROM prescription_items pi
     JOIN medicines m ON m.id = pi.medicine_id WHERE pi.prescription_id = ANY($1::int[]) ORDER BY pi.id`,
    [rows.map((r) => r.id)])).rows;
  return rows.map((r) => ({ ...r, items: items.filter((i) => i.prescription_id === r.id) }));
}

exports.listPrescriptions = async ({ status, limit, offset }) => {
  const q = qb();
  if (status) q.add("p.status = ?", status);
  const rows = (await db.query(
    `SELECT p.*, mr.patient_id, pt.full_name AS patient_name, pt.patient_no, d.full_name AS doctor_name
     FROM prescriptions p JOIN medical_records mr ON mr.id = p.medical_record_id
     JOIN patients pt ON pt.id = mr.patient_id JOIN doctors d ON d.id = mr.doctor_id
     ${q.where} ORDER BY p.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`, q.params)).rows;
  return attachItems(rows);
};

exports.getPrescription = async (id) => {
  const rows = (await db.query(
    `SELECT p.*, mr.patient_id, pt.full_name AS patient_name, pt.patient_no, d.full_name AS doctor_name
     FROM prescriptions p JOIN medical_records mr ON mr.id = p.medical_record_id
     JOIN patients pt ON pt.id = mr.patient_id JOIN doctors d ON d.id = mr.doctor_id WHERE p.id = $1`, [id])).rows;
  if (!rows[0]) throw httpError(404, "Prescription not found");
  return (await attachItems(rows))[0];
};

exports.dispense = (id, userId) =>
  db.withTransaction(async (client) => {
    const p = (await client.query("SELECT * FROM prescriptions WHERE id = $1 FOR UPDATE", [id])).rows[0];
    if (!p) throw httpError(404, "Prescription not found");
    if (p.status !== "Pending") throw httpError(409, `Prescription is already ${p.status.toLowerCase()}`);
    const items = (await client.query(
      `SELECT pi.*, m.name, m.expiry_date FROM prescription_items pi JOIN medicines m ON m.id = pi.medicine_id
       WHERE pi.prescription_id = $1 ORDER BY pi.medicine_id FOR UPDATE OF m`, [id])).rows;
    for (const it of items) {
      if (it.expiry_date && it.expiry_date < require("../utils/dateHelper").today())
        throw httpError(400, `${it.name} is expired and cannot be dispensed`);
      const upd = await client.query(
        "UPDATE medicines SET stock_quantity = stock_quantity - $1 WHERE id = $2 AND stock_quantity >= $1 RETURNING id",
        [it.quantity, it.medicine_id]);
      if (!upd.rowCount) throw httpError(400, `Insufficient stock for ${it.name}`);
      await client.query(
        "INSERT INTO stock_transactions (medicine_id, type, quantity, reference, created_by) VALUES ($1,'OUT',$2,$3,$4)",
        [it.medicine_id, it.quantity, `Prescription #${id}`, userId]);
    }
    const r = await client.query(
      "UPDATE prescriptions SET status = 'Dispensed', dispensed_by = $2, dispensed_at = NOW() WHERE id = $1 RETURNING *", [id, userId]);
    return r.rows[0];
  });

exports.cancelPrescription = async (id) => {
  const r = await db.query("UPDATE prescriptions SET status = 'Cancelled' WHERE id = $1 AND status = 'Pending' RETURNING *", [id]);
  if (!r.rows[0]) throw httpError(409, "Only pending prescriptions can be cancelled");
  return r.rows[0];
};
