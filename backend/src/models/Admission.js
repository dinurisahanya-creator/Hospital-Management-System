const BaseModel = require("./BaseModel");

module.exports = new BaseModel("admissions", [
  "patient_id", "doctor_id", "department_id", "ward", "bed_no", "reason", "admit_date", "discharge_date", "daily_charge", "status",
]);
