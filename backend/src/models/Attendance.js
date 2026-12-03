const BaseModel = require("./BaseModel");

module.exports = new BaseModel("attendance", [
  "employee_id", "attendance_date", "check_in", "check_out", "status",
]);
