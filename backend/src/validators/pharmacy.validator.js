const { body } = require("express-validator");

exports.medicine = [
  body("name").trim().notEmpty().withMessage("Medicine name is required"),
  body("unit_price").isFloat({ min: 0 }).withMessage("Valid unit price is required"),
  body("stock_quantity").optional({ checkFalsy: true }).isInt({ min: 0 }).withMessage("Invalid stock quantity"),
  body("reorder_level").optional({ checkFalsy: true }).isInt({ min: 0 }).withMessage("Invalid reorder level"),
  body("expiry_date").optional({ checkFalsy: true }).isISO8601().withMessage("Invalid expiry date"),
];
exports.stock = [
  body("type").isIn(["IN", "OUT", "ADJUST"]).withMessage("Type must be IN, OUT or ADJUST"),
  body("quantity").isInt({ min: 0 }).withMessage("Quantity must be a whole number"),
];
