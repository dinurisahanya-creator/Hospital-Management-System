const { body } = require("express-validator");

const strongPw = (field) =>
  body(field)
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/).withMessage("Password needs an uppercase letter")
    .matches(/\d/).withMessage("Password needs a number");

exports.login = [
  body("username").trim().notEmpty().withMessage("Username is required"),
  body("password").notEmpty().withMessage("Password is required"),
];
exports.changePassword = [
  body("current_password").notEmpty().withMessage("Current password is required"),
  strongPw("new_password"),
];
exports.createUser = [
  body("username").trim().isLength({ min: 3 }).withMessage("Username must be at least 3 characters"),
  strongPw("password"),
  body("role_id").isInt({ min: 1 }).withMessage("Role is required"),
  body("email").optional({ checkFalsy: true }).isEmail().withMessage("Invalid email"),
];
exports.updateUser = [
  body("email").optional({ checkFalsy: true }).isEmail().withMessage("Invalid email"),
  body("role_id").optional().isInt({ min: 1 }).withMessage("Invalid role"),
  body("is_active").optional().isBoolean().withMessage("is_active must be true or false"),
];
exports.resetPassword = [strongPw("password")];
exports.strongPw = strongPw;
