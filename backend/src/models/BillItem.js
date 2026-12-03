const BaseModel = require("./BaseModel");

module.exports = new BaseModel("bill_items", [
  "bill_id", "item_type", "description", "quantity", "unit_price", "amount", "reference_id",
]);
