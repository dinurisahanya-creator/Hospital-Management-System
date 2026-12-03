const BaseModel = require("./BaseModel");

module.exports = new BaseModel("users", [
  "username", "password_hash", "email", "role_id", "is_active", "last_login",
]);
