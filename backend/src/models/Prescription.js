const BaseModel = require("./BaseModel");

module.exports = new BaseModel("prescriptions", [
  "medical_record_id", "status", "dispensed_by", "dispensed_at",
]);
