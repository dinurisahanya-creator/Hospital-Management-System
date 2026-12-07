const BaseModel = require("./BaseModel");

module.exports = new BaseModel("patient_messages", [
  "patient_id", "subject", "message", "status", "reply", "replied_by", "replied_at",
]);
