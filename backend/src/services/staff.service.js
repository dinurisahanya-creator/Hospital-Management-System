const db = require("../config/db");
const Employee = require("../models/Employee");
const LeaveRecord = require("../models/LeaveRecord");
const ids = require("../utils/idGenerator");
const qb = require("../utils/queryBuilder");
const { httpError } = require("../utils/apiResponse");

exports.listEmployees = async ({ q, department_id, status }) => {
  const w = qb();
  if (q) w.add("(e.full_name ILIKE ? OR e.employee_no ILIKE ? OR e.nic ILIKE ?)", `%${q}%`);
  if (department_id) w.add("e.department_id = ?", department_id);
  if (status) w.add("e.status = ?", status);
  return (await db.query(
    `SELECT e.*, d.name AS department_name FROM employees e LEFT JOIN departments d ON d.id = e.department_id
     ${w.where} ORDER BY e.full_name`, w.params)).rows;
};

exports.getEmployee = async (id) => {
  const e = await Employee.findById(id);
  if (!e) throw httpError(404, "Employee not found");
  return e;
};

exports.createEmployee = async (data) => Employee.create({ ...data, employee_no: await ids.employeeNo() });

exports.updateEmployee = async (id, data) => {
  delete data.employee_no;
  const e = await Employee.update(id, data);
  if (!e) throw httpError(404, "Employee not found");
  return e;
};

exports.removeEmployee = async (id) => {
  if (!(await Employee.remove(id))) throw httpError(404, "Employee not found");
};

// ---- attendance ----
exports.attendanceForDate = async (date) =>
  (await db.query(
    `SELECT e.id AS employee_id, e.employee_no, e.full_name, a.id, a.status,
       to_char(a.check_in,'HH24:MI') AS check_in, to_char(a.check_out,'HH24:MI') AS check_out
     FROM employees e LEFT JOIN attendance a ON a.employee_id = e.id AND a.attendance_date = $1::date
     WHERE e.status <> 'Inactive' ORDER BY e.full_name`, [date])).rows;

exports.markAttendance = async ({ employee_id, attendance_date, check_in, check_out, status }) =>
  (await db.query(
    `INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, status) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (employee_id, attendance_date)
     DO UPDATE SET check_in = EXCLUDED.check_in, check_out = EXCLUDED.check_out, status = EXCLUDED.status
     RETURNING *`,
    [employee_id, attendance_date, check_in || null, check_out || null, status])).rows[0];

// ---- leave ----
exports.listLeaves = async ({ status, employee_id }) => {
  const w = qb();
  if (status) w.add("l.status = ?", status);
  if (employee_id) w.add("l.employee_id = ?", employee_id);
  return (await db.query(
    `SELECT l.*, e.full_name AS employee_name, e.employee_no FROM leave_records l
     JOIN employees e ON e.id = l.employee_id ${w.where} ORDER BY l.id DESC LIMIT 300`, w.params)).rows;
};

exports.createLeave = (data) => {
  if (data.end_date < data.start_date) throw httpError(400, "End date cannot be before start date");
  return LeaveRecord.create({ ...data, status: "Pending" });
};

exports.decideLeave = async (id, status, userId) => {
  const r = await db.query(
    "UPDATE leave_records SET status = $2, approved_by = $3 WHERE id = $1 AND status = 'Pending' RETURNING *", [id, status, userId]);
  if (!r.rows[0]) throw httpError(409, "Leave request not found or already decided");
  return r.rows[0];
};
