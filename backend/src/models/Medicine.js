const BaseModel = require("./BaseModel");

module.exports = new BaseModel("medicines", [
  "name", "generic_name", "category", "batch_no", "supplier", "unit_price", "stock_quantity", "reorder_level", "expiry_date",
]);
