const BaseModel = require("./BaseModel");

module.exports = new BaseModel("doctors", [
  "user_id", "full_name", "specialization", "license_no", "department_id", "phone", "email", "consultation_fee", "status",
]);
