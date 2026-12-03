const db = require("../config/db");
const { range } = require("../utils/dateHelper");
const { EXPIRY_WARNING_DAYS } = require("../config/constants");

const rows = async (sql, params) => (await db.query(sql, params)).rows;

exports.patients = async (f) => {
  const r = range(f.from, f.to);
  const p = [r.from, r.to];
  const [total, newInRange, byGender, perDay] = await Promise.all([
    rows("SELECT COUNT(*) AS total FROM patients"),
    rows("SELECT COUNT(*) AS total FROM patients WHERE created_at::date BETWEEN $1::date AND $2::date", p),
    rows("SELECT COALESCE(gender,'Unknown') AS gender, COUNT(*) AS total FROM patients GROUP BY 1 ORDER BY 2 DESC"),
    rows("SELECT created_at::date AS day, COUNT(*) AS total FROM patients WHERE created_at::date BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 1", p),
  ]);
  return { ...r, total_patients: total[0].total, new_patients: newInRange[0].total, by_gender: byGender, registrations_per_day: perDay };
};

exports.appointments = async (f) => {
  const r = range(f.from, f.to);
  const p = [r.from, r.to];
  const between = "appointment_date BETWEEN $1::date AND $2::date";
  const [byStatus, byDoctor, perDay] = await Promise.all([
    rows(`SELECT status, COUNT(*) AS total FROM appointments WHERE ${between} GROUP BY 1 ORDER BY 2 DESC`, p),
    rows(`SELECT d.full_name AS doctor, COUNT(*) AS total FROM appointments a JOIN doctors d ON d.id = a.doctor_id
          WHERE a.${between} GROUP BY 1 ORDER BY 2 DESC`, p),
    rows(`SELECT appointment_date AS day, COUNT(*) AS total FROM appointments WHERE ${between} GROUP BY 1 ORDER BY 1`, p),
  ]);
  return { ...r, by_status: byStatus, by_doctor: byDoctor, per_day: perDay };
};

exports.revenue = async (f) => {
  const r = range(f.from, f.to);
  const p = [r.from, r.to];
  const paid = "paid_at::date BETWEEN $1::date AND $2::date";
  const [collected, byMethod, byDay, byType, outstanding] = await Promise.all([
    rows(`SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE ${paid}`, p),
    rows(`SELECT method, SUM(amount) AS total, COUNT(*) AS count FROM payments WHERE ${paid} GROUP BY 1 ORDER BY 2 DESC`, p),
    rows(`SELECT paid_at::date AS day, SUM(amount) AS total FROM payments WHERE ${paid} GROUP BY 1 ORDER BY 1`, p),
    rows(`SELECT bi.item_type, SUM(bi.amount) AS total FROM bill_items bi JOIN bills b ON b.id = bi.bill_id
          WHERE b.created_at::date BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 2 DESC`, p),
    rows("SELECT COALESCE(SUM(total_amount - paid_amount),0) AS total FROM bills WHERE status <> 'Paid'"),
  ]);
  return { ...r, total_collected: collected[0].total, outstanding: outstanding[0].total, by_method: byMethod, by_day: byDay, billed_by_type: byType };
};

exports.pharmacy = async (f) => {
  const r = range(f.from, f.to);
  const p = [r.from, r.to];
  const [low, expiring, expired, dispensed] = await Promise.all([
    rows("SELECT name, stock_quantity, reorder_level FROM medicines WHERE stock_quantity <= reorder_level ORDER BY stock_quantity"),
    rows(`SELECT name, batch_no, expiry_date, stock_quantity FROM medicines WHERE expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + ${EXPIRY_WARNING_DAYS} ORDER BY expiry_date`),
    rows("SELECT name, batch_no, expiry_date, stock_quantity FROM medicines WHERE expiry_date < CURRENT_DATE ORDER BY expiry_date"),
    rows(`SELECT m.name, SUM(s.quantity) AS quantity FROM stock_transactions s JOIN medicines m ON m.id = s.medicine_id
          WHERE s.type = 'OUT' AND s.created_at::date BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 2 DESC LIMIT 20`, p),
  ]);
  return { ...r, low_stock: low, expiring_soon: expiring, expired, top_dispensed: dispensed };
};

exports.laboratory = async (f) => {
  const r = range(f.from, f.to);
  const p = [r.from, r.to];
  const between = "requested_at::date BETWEEN $1::date AND $2::date";
  const [byStatus, byTest] = await Promise.all([
    rows(`SELECT status, COUNT(*) AS total FROM lab_requests WHERE ${between} GROUP BY 1 ORDER BY 2 DESC`, p),
    rows(`SELECT t.name AS test, COUNT(*) AS total FROM lab_requests l JOIN lab_tests t ON t.id = l.test_id
          WHERE l.${between} GROUP BY 1 ORDER BY 2 DESC`, p),
  ]);
  return { ...r, by_status: byStatus, by_test: byTest };
};

exports.staff = async (f) => {
  const r = range(f.from, f.to);
  const p = [r.from, r.to];
  const [byDept, attendance, leaves] = await Promise.all([
    rows(`SELECT COALESCE(d.name,'Unassigned') AS department, COUNT(*) AS total FROM employees e
          LEFT JOIN departments d ON d.id = e.department_id WHERE e.status <> 'Inactive' GROUP BY 1 ORDER BY 2 DESC`),
    rows("SELECT status, COUNT(*) AS total FROM attendance WHERE attendance_date BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 2 DESC", p),
    rows("SELECT status, COUNT(*) AS total FROM leave_records WHERE start_date BETWEEN $1::date AND $2::date GROUP BY 1 ORDER BY 2 DESC", p),
  ]);
  return { ...r, headcount_by_department: byDept, attendance_summary: attendance, leave_summary: leaves };
};
