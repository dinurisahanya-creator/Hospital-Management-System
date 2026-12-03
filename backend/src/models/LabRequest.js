const BaseModel = require("./BaseModel");

module.exports = new BaseModel("lab_requests", [
  "patient_id", "doctor_id", "test_id", "medical_record_id", "status", "sample_collected_at", "result", "result_entered_by", "result_date",
]);
