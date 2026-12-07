const router = require("express").Router();
const auth = require("../middleware/auth.middleware");
const session = require("../middleware/sessionTimeout.middleware");
const audit = require("../middleware/audit.middleware");
const { blockPatients } = require("../middleware/portal.middleware");

// everything except /auth/login needs a valid token (auth.routes protects its own private routes)
const protect = [auth, session, blockPatients, audit]; // staff routes: patient accounts are refused

router.use("/auth", require("./auth.routes"));
router.use("/portal", require("./portal.routes")); // patient portal (has its own guards)
router.use("/dashboard", protect, require("./dashboard.routes"));
router.use("/users", protect, require("./user.routes"));
router.use("/patients", protect, require("./patient.routes"));
router.use("/doctors", protect, require("./doctor.routes"));
router.use("/departments", protect, require("./department.routes"));
router.use("/appointments", protect, require("./appointment.routes"));
router.use("/admissions", protect, require("./admission.routes"));
router.use("/medical-records", protect, require("./medicalRecord.routes"));
router.use("/lab", protect, require("./lab.routes"));
router.use("/pharmacy", protect, require("./pharmacy.routes"));
router.use("/billing", protect, require("./billing.routes"));
router.use("/payments", protect, require("./payment.routes"));
router.use("/staff", protect, require("./staff.routes"));
router.use("/reports", protect, require("./report.routes"));
router.use("/messages", protect, require("./message.routes"));

module.exports = router;
