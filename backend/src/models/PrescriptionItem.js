const BaseModel = require("./BaseModel");

module.exports = new BaseModel("prescription_items", [
  "prescription_id", "medicine_id", "dosage", "frequency", "duration_days", "quantity",
]);
