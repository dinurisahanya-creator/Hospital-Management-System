const router = require("express").Router();
const c = require("../controllers/payment.controller");
const v = require("../validators/billing.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

router.use(authorize(R.ACCOUNTANT, R.RECEPTIONIST));

router.get("/", c.list);
router.post("/", v.payment, validate, c.record);
router.get("/:id/receipt", idParam, validate, c.receipt);

module.exports = router;
