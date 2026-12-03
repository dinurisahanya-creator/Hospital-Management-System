const BaseModel = require("./BaseModel");

module.exports = new BaseModel("patient_documents", [
  "patient_id", "file_name", "file_path", "doc_type", "uploaded_by",
]);
