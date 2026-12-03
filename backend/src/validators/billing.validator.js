const { body } = require("express-validator");

exports.generate = [
  body("patient_id").isInt({ min: 1 }).withMessage("Patient is required"),
  body("appointment_id").optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage("Invalid appointment"),
  body("admission_id").optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage("Invalid admission"),
];
exports.item = [
  body("item_type").isIn(["Consultation", "Laboratory", "Pharmacy", "Admission"]).withMessage("Invalid item type"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("quantity").optional().isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("unit_price").isFloat({ min: 0 }).withMessage("Valid unit price is required"),
];
exports.payment = [
  body("bill_id").isInt({ min: 1 }).withMessage("Bill is required"),
  body("amount").isFloat({ gt: 0 }).withMessage("Amount must be greater than 0"),
  body("method").isIn(["Cash", "Card", "Online", "Insurance"]).withMessage("Invalid payment method"),
];
