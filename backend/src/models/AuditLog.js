const BaseModel = require("./BaseModel");

module.exports = new BaseModel("audit_logs", [
  "user_id", "action", "entity", "entity_id", "details", "ip_address",
]);
