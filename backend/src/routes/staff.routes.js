const router = require("express").Router();
const c = require("../controllers/staff.controller");
const v = require("../validators/staff.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");

router.use(authorize()); // Admin only

router.get("/employees", c.listEmployees);
router.post("/employees", v.employee, validate, c.createEmployee);
router.get("/employees/:id", idParam, validate, c.getEmployee);
router.put("/employees/:id", idParam, v.employee, validate, c.updateEmployee);
router.delete("/employees/:id", idParam, validate, c.removeEmployee);

router.get("/attendance", c.attendance);
router.post("/attendance", v.attendance, validate, c.markAttendance);

router.get("/leaves", c.listLeaves);
router.post("/leaves", v.leave, validate, c.createLeave);
router.put("/leaves/:id/decision", idParam, v.leaveDecision, validate, c.decideLeave);

module.exports = router;
