const { body } = require("express-validator");

exports.test = [
  body("name").trim().notEmpty().withMessage("Test name is required"),
  body("price").optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage("Invalid price"),
];
exports.request = [
  body("patient_id").isInt({ min: 1 }).withMessage("Patient is required"),
  body("test_id").isInt({ min: 1 }).withMessage("Test is required"),
];
exports.result = [body("result").trim().notEmpty().withMessage("Result is required")];
