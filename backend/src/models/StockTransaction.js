const BaseModel = require("./BaseModel");

module.exports = new BaseModel("stock_transactions", [
  "medicine_id", "type", "quantity", "reference", "created_by",
]);
