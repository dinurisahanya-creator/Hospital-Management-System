const { body } = require("express-validator");

exports.employee = [
  body("full_name").trim().notEmpty().withMessage("Employee name is required"),
  body("email").optional({ checkFalsy: true }).isEmail().withMessage("Invalid email"),
  body("department_id").optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage("Invalid department"),
  body("hire_date").optional({ checkFalsy: true }).isISO8601().withMessage("Invalid hire date"),
  body("status").optional().isIn(["Active", "Inactive", "On Leave"]).withMessage("Invalid status"),
];
exports.attendance = [
  body("employee_id").isInt({ min: 1 }).withMessage("Employee is required"),
  body("attendance_date").isISO8601().withMessage("Valid date is required"),
  body("status").isIn(["Present", "Absent", "Late", "Half Day"]).withMessage("Invalid attendance status"),
];
exports.leave = [
  body("employee_id").isInt({ min: 1 }).withMessage("Employee is required"),
  body("leave_type").trim().notEmpty().withMessage("Leave type is required"),
  body("start_date").isISO8601().withMessage("Valid start date is required"),
  body("end_date").isISO8601().withMessage("Valid end date is required"),
];
exports.leaveDecision = [body("status").isIn(["Approved", "Rejected"]).withMessage("Status must be Approved or Rejected")];
