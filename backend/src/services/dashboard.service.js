const db = require("../config/db");
const { EXPIRY_WARNING_DAYS } = require("../config/constants");

const one = async (sql) => (await db.query(sql)).rows[0];

exports.summary = async () => {
  const [patients, todayAppts, revToday, revMonth, pendingLab, lowStock, expiring, expired, admitted, outstanding, todayList, week, newMessages, onlineToday] =
    await Promise.all([
      one("SELECT COUNT(*) AS n FROM patients"),
      one("SELECT COUNT(*) AS n FROM appointments WHERE appointment_date = CURRENT_DATE AND status <> 'Cancelled'"),
      one("SELECT COALESCE(SUM(amount),0) AS n FROM payments WHERE paid_at::date = CURRENT_DATE"),
      one("SELECT COALESCE(SUM(amount),0) AS n FROM payments WHERE date_trunc('month', paid_at) = date_trunc('month', NOW())"),
      one("SELECT COUNT(*) AS n FROM lab_requests WHERE status <> 'Completed'"),
      one("SELECT COUNT(*) AS n FROM medicines WHERE stock_quantity <= reorder_level"),
      one(`SELECT COUNT(*) AS n FROM medicines WHERE expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + ${EXPIRY_WARNING_DAYS}`),
      one("SELECT COUNT(*) AS n FROM medicines WHERE expiry_date < CURRENT_DATE"),
      one("SELECT COUNT(*) AS n FROM admissions WHERE status = 'Admitted'"),
      one("SELECT COALESCE(SUM(total_amount - paid_amount),0) AS n FROM bills WHERE status <> 'Paid'"),
      db.query(
        `SELECT a.id, to_char(a.appointment_time,'HH24:MI') AS appointment_time, a.status, p.full_name AS patient_name, d.full_name AS doctor_name
         FROM appointments a JOIN patients p ON p.id = a.patient_id JOIN doctors d ON d.id = a.doctor_id
         WHERE a.appointment_date = CURRENT_DATE AND a.status <> 'Cancelled' ORDER BY a.appointment_time LIMIT 8`),
      db.query(
        `SELECT to_char(d,'YYYY-MM-DD') AS day, COALESCE(SUM(p.amount),0) AS total
         FROM generate_series((CURRENT_DATE - 6)::timestamp, CURRENT_DATE::timestamp, interval '1 day') d
         LEFT JOIN payments p ON p.paid_at::date = d::date GROUP BY d ORDER BY d`),
      one("SELECT COUNT(*) AS n FROM patient_messages WHERE status = 'New'"),
      one(`SELECT COUNT(*) AS n FROM appointments a JOIN users u ON u.id = a.created_by JOIN roles r ON r.id = u.role_id
           WHERE r.name = 'Patient' AND a.created_at::date = CURRENT_DATE`),
    ]);
  return {
    total_patients: patients.n,
    todays_appointments: todayAppts.n,
    revenue_today: revToday.n,
    revenue_month: revMonth.n,
    pending_lab_requests: pendingLab.n,
    admitted_now: admitted.n,
    outstanding_balance: outstanding.n,
    pharmacy_alerts: { low_stock: lowStock.n, expiring_soon: expiring.n, expired: expired.n },
    todays_appointment_list: todayList.rows,
    revenue_last_7_days: week.rows,
    new_patient_messages: newMessages.n,
    online_bookings_today: onlineToday.n,
  };
};
