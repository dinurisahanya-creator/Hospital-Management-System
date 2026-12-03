const router = require("express").Router();
const c = require("../controllers/doctor.controller");
const v = require("../validators/doctor.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");

const adminOnly = authorize();

router.get("/", c.list);
router.post("/", adminOnly, v.doctor, validate, c.create);
router.delete("/schedule/:id", adminOnly, idParam, validate, c.removeSchedule);

router.get("/:id", idParam, validate, c.get);
router.put("/:id", adminOnly, idParam, v.doctor, validate, c.update);
router.delete("/:id", adminOnly, idParam, validate, c.remove);
router.get("/:id/schedule", idParam, validate, c.listSchedule);
router.post("/:id/schedule", adminOnly, idParam, v.schedule, validate, c.addSchedule);
router.get("/:id/availability", idParam, validate, c.availability);

module.exports = router;
