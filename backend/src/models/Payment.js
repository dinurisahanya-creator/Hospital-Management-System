const BaseModel = require("./BaseModel");

module.exports = new BaseModel("payments", [
  "receipt_no", "bill_id", "amount", "method", "received_by",
]);
