const BaseModel = require("./BaseModel");

module.exports = new BaseModel("appointments", [
  "patient_id", "doctor_id", "appointment_date", "appointment_time", "status", "reason", "created_by",
]);
