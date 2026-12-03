const router = require("express").Router();
const c = require("../controllers/medicalRecord.controller");
const v = require("../validators/medicalRecord.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

const read = authorize(R.DOCTOR, R.NURSE);
const write = authorize(R.DOCTOR);

router.get("/", read, c.list);
router.post("/", write, v.create, validate, c.create);
router.get("/:id", read, idParam, validate, c.get);
router.put("/:id", write, idParam, v.update, validate, c.update);
router.post("/:id/prescriptions", write, idParam, v.prescription, validate, c.addPrescription);
router.get("/:id/report", read, idParam, validate, c.report);

module.exports = router;
