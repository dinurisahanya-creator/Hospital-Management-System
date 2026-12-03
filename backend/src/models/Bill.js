const BaseModel = require("./BaseModel");

module.exports = new BaseModel("bills", [
  "bill_no", "patient_id", "appointment_id", "admission_id", "total_amount", "paid_amount", "status", "created_by",
]);
