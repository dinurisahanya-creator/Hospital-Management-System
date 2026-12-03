const router = require("express").Router();
const c = require("../controllers/billing.controller");
const v = require("../validators/billing.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

router.use(authorize(R.ACCOUNTANT, R.RECEPTIONIST));

router.get("/", c.list);
router.post("/generate", v.generate, validate, c.generate);
router.get("/:id", idParam, validate, c.get);
router.get("/:id/invoice", idParam, validate, c.invoice);
router.post("/:id/items", idParam, v.item, validate, c.addItem);
router.delete("/:id/items/:itemId", idParam, validate, c.removeItem);

module.exports = router;
