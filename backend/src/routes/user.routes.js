const router = require("express").Router();
const c = require("../controllers/user.controller");
const v = require("../validators/auth.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");

router.use(authorize()); // Admin only
router.get("/", c.list);
router.get("/roles", c.roles);
router.post("/", v.createUser, validate, c.create);
router.put("/:id", idParam, v.updateUser, validate, c.update);
router.put("/:id/password", idParam, v.resetPassword, validate, c.resetPassword);

module.exports = router;
