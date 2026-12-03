const router = require("express").Router();
const c = require("../controllers/auth.controller");
const v = require("../validators/auth.validator");
const validate = require("../middleware/validate.middleware");
const auth = require("../middleware/auth.middleware");
const session = require("../middleware/sessionTimeout.middleware");

router.post("/login", v.login, validate, c.login);
router.post("/logout", auth, c.logout);
router.get("/me", auth, session, c.me);
router.post("/change-password", auth, session, v.changePassword, validate, c.changePassword);

module.exports = router;
