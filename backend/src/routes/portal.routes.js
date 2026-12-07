const router = require("express").Router();
const c = require("../controllers/portal.controller");
const v = require("../validators/portal.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const auth = require("../middleware/auth.middleware");
const session = require("../middleware/sessionTimeout.middleware");
const audit = require("../middleware/audit.middleware");
const { patientOnly } = require("../middleware/portal.middleware");

// public
router.post("/register", v.register, validate, c.register);
router.post("/login", v.login, validate, c.login);

// everything below: signed-in PATIENT accounts only, and only their own data
router.use(auth, session, patientOnly, audit);

router.get("/me", c.profile);
router.put("/me", v.profile, validate, c.updateProfile);

router.get("/doctors", c.doctors);
router.get("/doctors/:id/availability", idParam, validate, c.availability);

router.get("/appointments", c.appointments);
router.post("/appointments", v.book, validate, c.book);
router.put("/appointments/:id/cancel", idParam, validate, c.cancel);

router.get("/records", c.records);
router.get("/bills", c.bills);
router.get("/bills/:id/invoice", idParam, validate, c.invoice);

router.get("/messages", c.messages);
router.post("/messages", v.message, validate, c.sendMessage);

module.exports = router;
