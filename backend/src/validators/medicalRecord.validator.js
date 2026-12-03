const { body } = require("express-validator");

const items = body("items").optional().isArray().withMessage("Prescription items must be a list");
const itemRules = [
  body("items.*.medicine_id").isInt({ min: 1 }).withMessage("Medicine is required"),
  body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
];

exports.create = [
  body("patient_id").isInt({ min: 1 }).withMessage("Patient is required"),
  body("diagnosis").trim().notEmpty().withMessage("Diagnosis is required"),
  items,
  ...itemRules,
];
exports.update = [body("diagnosis").optional().trim().notEmpty().withMessage("Diagnosis cannot be empty")];
exports.prescription = [
  body("items").isArray({ min: 1 }).withMessage("Add at least one medicine"),
  ...itemRules,
];
