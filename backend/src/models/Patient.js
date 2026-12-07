const BaseModel = require("./BaseModel");

module.exports = new BaseModel("patients", [
  "patient_no", "full_name", "date_of_birth", "gender", "nic", "phone", "email", "address", "blood_group", "emergency_contact_name", "emergency_contact_phone", "user_id",
], { touch: true });
