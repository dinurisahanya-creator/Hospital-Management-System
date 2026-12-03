const router = require("express").Router();
const c = require("../controllers/department.controller");
const v = require("../validators/doctor.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");

router.get("/", c.list);
router.post("/", authorize(), v.department, validate, c.create);
router.put("/:id", authorize(), idParam, v.department, validate, c.update);
router.delete("/:id", authorize(), idParam, validate, c.remove);

module.exports = router;
