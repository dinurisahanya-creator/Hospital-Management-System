const { body } = require("express-validator");

const phone = (f) => body(f).optional({ checkFalsy: true }).matches(/^[0-9+\-\s]{7,20}$/).withMessage(`Invalid ${f.replace(/_/g, " ")}`);

const base = [
  body("full_name").trim().notEmpty().withMessage("Full name is required"),
  body("date_of_birth").isISO8601().withMessage("Valid date of birth is required"),
  body("gender").optional({ checkFalsy: true }).isIn(["Male", "Female", "Other"]).withMessage("Invalid gender"),
  phone("phone"),
  phone("emergency_contact_phone"),
  body("email").optional({ checkFalsy: true }).isEmail().withMessage("Invalid email"),
];

exports.create = base;
exports.update = base;
