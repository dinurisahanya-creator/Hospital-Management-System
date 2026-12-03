const db = require("../config/db");
const ids = require("../utils/idGenerator");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");
const { recalc } = require("./billing.service");
const { range } = require("../utils/dateHelper");

exports.list = async ({ bill_id, from, to }) => {
  const q = qb();
  if (bill_id) q.add("p.bill_id = ?", bill_id);
  const r = range(from, to, 30);
  q.add("p.paid_at::date >= ?::date", r.from);
  q.add("p.paid_at::date <= ?::date", r.to);
  return (await db.query(
    `SELECT p.*, b.bill_no, pt.full_name AS patient_name, u.username AS received_by_name
     FROM payments p JOIN bills b ON b.id = p.bill_id JOIN patients pt ON pt.id = b.patient_id
     LEFT JOIN users u ON u.id = p.received_by ${q.where} ORDER BY p.id DESC LIMIT 500`, q.params)).rows;
};

exports.record = ({ bill_id, amount, method }, userId) =>
  db.withTransaction(async (client) => {
    const b = (await client.query("SELECT * FROM bills WHERE id = $1 FOR UPDATE", [bill_id])).rows[0];
    if (!b) throw httpError(404, "Bill not found");
    const balance = Math.round((b.total_amount - b.paid_amount) * 100) / 100;
    if (balance <= 0) throw httpError(409, "This bill is already fully paid");
    if (Number(amount) > balance + 0.001) throw httpError(400, `Amount exceeds the outstanding balance (${balance.toFixed(2)})`);
    const p = (await client.query(
      "INSERT INTO payments (receipt_no, bill_id, amount, method, received_by) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [await ids.receiptNo(client), bill_id, amount, method, userId])).rows[0];
    await client.query("UPDATE bills SET paid_amount = paid_amount + $2 WHERE id = $1", [bill_id, amount]);
    await recalc(client, bill_id);
    return p;
  });

exports.receiptData = async (id) => {
  const p = (await db.query("SELECT * FROM payments WHERE id = $1", [id])).rows[0];
  if (!p) throw httpError(404, "Payment not found");
  const bill = (await db.query("SELECT * FROM bills WHERE id = $1", [p.bill_id])).rows[0];
  const patient = (await db.query("SELECT * FROM patients WHERE id = $1", [bill.patient_id])).rows[0];
  return { payment: p, bill, patient };
};
