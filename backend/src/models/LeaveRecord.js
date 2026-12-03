const BaseModel = require("./BaseModel");

module.exports = new BaseModel("leave_records", [
  "employee_id", "leave_type", "start_date", "end_date", "reason", "status", "approved_by",
]);
