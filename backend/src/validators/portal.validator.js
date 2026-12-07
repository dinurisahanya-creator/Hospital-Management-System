const { body } = require("express-validator");
const { strongPw } = require("./auth.validator");

const phone = (f, required) => {
  const chain = body(f);
  return (required ? chain : chain.optional({ checkFalsy: true }))
    .matches(/^[0-9+\-\s]{7,20}$/).withMessage(`Enter a valid ${f.replace(/_/g, " ")}`);
};

exports.register = [
  body("full_name").trim().isLength({ min: 2, max: 100 }).withMessage("Full name is required"),
  body("date_of_birth").isISO8601({ strict: true }).withMessage("Enter a valid date of birth")
    .custom((v) => v <= new Date().toISOString().slice(0, 10)).withMessage("Date of birth cannot be in the future"),
  body("gender").optional({ checkFalsy: true }).isIn(["Male", "Female", "Other"]).withMessage("Invalid gender"),
  phone("phone", true),
  body("nic").optional({ checkFalsy: true }).trim().isLength({ max: 20 }).withMessage("NIC is too long"),
  body("email").trim().toLowerCase().isEmail().withMessage("Enter a valid email address"),
  body("address").optional({ checkFalsy: true }).trim().isLength({ max: 300 }).withMessage("Address is too long"),
  strongPw("password"),
];

exports.login = [
  body("username").trim().toLowerCase().notEmpty().withMessage("Email is required"),
  body("password").notEmpty().withMessage("Password is required"),
];

exports.profile = [
  phone("phone", false),
  phone("emergency_contact_phone", false),
  body("address").optional({ checkFalsy: true }).trim().isLength({ max: 300 }).withMessage("Address is too long"),
];

exports.book = [
  body("doctor_id").isInt({ min: 1 }).withMessage("Choose a doctor"),
  body("appointment_date").matches(/^\d{4}-\d{2}-\d{2}$/).withMessage("Choose a date"),
  body("appointment_time").matches(/^\d{2}:\d{2}/).withMessage("Choose a time"),
  body("reason").optional({ checkFalsy: true }).trim().isLength({ max: 500 }).withMessage("Reason is too long"),
];

exports.message = [
  body("subject").trim().isLength({ min: 3, max: 150 }).withMessage("Subject must be 3-150 characters"),
  body("message").trim().isLength({ min: 5, max: 2000 }).withMessage("Message must be 5-2000 characters"),
];

exports.reply = [body("reply").trim().isLength({ min: 2, max: 2000 }).withMessage("Write a reply")];
