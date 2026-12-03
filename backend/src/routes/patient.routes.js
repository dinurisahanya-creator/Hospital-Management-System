const router = require("express").Router();
const c = require("../controllers/patient.controller");
const v = require("../validators/patient.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const upload = require("../middleware/upload.middleware");
const { ROLES: R } = require("../config/roles");

const read = authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST, R.ACCOUNTANT);
const clinical = authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST);
const write = authorize(R.RECEPTIONIST, R.NURSE);

router.get("/", read, c.list);
router.post("/", write, v.create, validate, c.create);

router.get("/documents/:docId/download", clinical, c.downloadDocument);
router.delete("/documents/:docId", write, c.removeDocument);

router.get("/:id", read, idParam, validate, c.get);
router.put("/:id", write, idParam, v.update, validate, c.update);
router.delete("/:id", authorize(), idParam, validate, c.remove);
router.get("/:id/history", authorize(R.DOCTOR, R.NURSE), idParam, validate, c.history);
router.get("/:id/documents", clinical, idParam, validate, c.listDocuments);
router.post("/:id/documents", authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST, R.LAB), idParam, validate, upload.single("file"), c.uploadDocument);

module.exports = router;
