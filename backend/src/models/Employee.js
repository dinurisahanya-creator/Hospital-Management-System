const BaseModel = require("./BaseModel");

module.exports = new BaseModel("employees", [
  "user_id", "employee_no", "full_name", "nic", "phone", "email", "address", "department_id", "designation", "hire_date", "status",
]);
