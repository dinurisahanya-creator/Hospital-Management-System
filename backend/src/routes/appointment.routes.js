const router = require("express").Router();
const c = require("../controllers/appointment.controller");
const v = require("../validators/appointment.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

const read = authorize(R.DOCTOR, R.NURSE, R.RECEPTIONIST, R.ACCOUNTANT);
const manage = authorize(R.RECEPTIONIST);

router.get("/", read, c.list);
router.get("/calendar", read, c.calendar);
router.post("/", manage, v.book, validate, c.book);
router.get("/:id", read, idParam, validate, c.get);
router.put("/:id/reschedule", manage, idParam, v.reschedule, validate, c.reschedule);
router.put("/:id/cancel", manage, idParam, validate, c.cancel);
router.put("/:id/status", authorize(R.RECEPTIONIST, R.DOCTOR), idParam, v.status, validate, c.setStatus);

module.exports = router;
