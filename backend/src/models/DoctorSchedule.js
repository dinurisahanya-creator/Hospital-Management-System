const BaseModel = require("./BaseModel");

module.exports = new BaseModel("doctor_schedules", [
  "doctor_id", "day_of_week", "start_time", "end_time", "slot_minutes",
]);
