const { body } = require("express-validator");

exports.doctor = [
  body("full_name").trim().notEmpty().withMessage("Doctor name is required"),
  body("email").optional({ checkFalsy: true }).isEmail().withMessage("Invalid email"),
  body("consultation_fee").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Invalid consultation fee"),
  body("department_id").optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage("Invalid department"),
  body("status").optional().isIn(["Active", "Inactive"]).withMessage("Invalid status"),
];
exports.schedule = [
  body("day_of_week").isInt({ min: 0, max: 6 }).withMessage("Day of week must be 0-6"),
  body("start_time").matches(/^\d{2}:\d{2}/).withMessage("Valid start time required"),
  body("end_time").matches(/^\d{2}:\d{2}/).withMessage("Valid end time required"),
  body("slot_minutes").optional().isInt({ min: 5, max: 120 }).withMessage("Slot must be 5-120 minutes"),
];
exports.department = [body("name").trim().notEmpty().withMessage("Department name is required")];
