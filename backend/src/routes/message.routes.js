const router = require("express").Router();
const c = require("../controllers/message.controller");
const v = require("../validators/portal.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

router.use(authorize(R.RECEPTIONIST));

router.get("/", c.list);
router.put("/:id/reply", idParam, v.reply, validate, c.reply);
router.put("/:id/close", idParam, validate, c.close);

module.exports = router;
