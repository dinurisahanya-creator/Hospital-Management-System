const BaseModel = require("./BaseModel");

module.exports = new BaseModel("medical_records", [
  "patient_id", "doctor_id", "appointment_id", "admission_id", "diagnosis", "treatment", "notes", "visit_date",
]);
