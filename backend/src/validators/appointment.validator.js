const { body } = require("express-validator");

const dateTime = [
  body("appointment_date").isISO8601().withMessage("Valid date is required"),
  body("appointment_time").matches(/^\d{2}:\d{2}/).withMessage("Valid time (HH:MM) is required"),
];

exports.book = [
  body("patient_id").isInt({ min: 1 }).withMessage("Patient is required"),
  body("doctor_id").isInt({ min: 1 }).withMessage("Doctor is required"),
  ...dateTime,
];
exports.reschedule = dateTime;
exports.status = [body("status").isIn(["Completed", "No-Show"]).withMessage("Status must be Completed or No-Show")];
exports.admit = [
  body("patient_id").isInt({ min: 1 }).withMessage("Patient is required"),
  body("daily_charge").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Invalid daily charge"),
];
