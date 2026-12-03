const router = require("express").Router();
const c = require("../controllers/admission.controller");
const v = require("../validators/appointment.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

router.get("/", authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST, R.ACCOUNTANT), c.list);
router.post("/", authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST), v.admit, validate, c.admit);
router.get("/:id", authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST, R.ACCOUNTANT), idParam, validate, c.get);
router.put("/:id/discharge", authorize(R.DOCTOR), idParam, validate, c.discharge);

module.exports = router;
