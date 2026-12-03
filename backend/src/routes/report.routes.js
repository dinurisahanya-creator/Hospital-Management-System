const router = require("express").Router();
const c = require("../controllers/report.controller");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

router.get("/patients", authorize(R.DOCTOR, R.RECEPTIONIST, R.ACCOUNTANT), c.patients);
router.get("/appointments", authorize(R.DOCTOR, R.RECEPTIONIST, R.ACCOUNTANT), c.appointments);
router.get("/revenue", authorize(R.ACCOUNTANT), c.revenue);
router.get("/pharmacy", authorize(R.PHARMACIST), c.pharmacy);
router.get("/laboratory", authorize(R.LAB, R.DOCTOR), c.laboratory);
router.get("/staff", authorize(), c.staff);
router.get("/audit-logs", authorize(), c.auditLogs);

module.exports = router;
