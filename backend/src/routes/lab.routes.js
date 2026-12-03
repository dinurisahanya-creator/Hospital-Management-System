const router = require("express").Router();
const c = require("../controllers/lab.controller");
const v = require("../validators/lab.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

// test catalogue
router.get("/tests", c.tests.list);
router.post("/tests", authorize(R.LAB), v.test, validate, c.tests.create);
router.put("/tests/:id", authorize(R.LAB), idParam, v.test, validate, c.tests.update);
router.delete("/tests/:id", authorize(R.LAB), idParam, validate, c.tests.remove);

// requests
const read = authorize(R.DOCTOR, R.NURSE, R.LAB);
router.get("/requests", read, c.list);
router.post("/requests", authorize(R.DOCTOR), v.request, validate, c.create);
router.get("/requests/:id", read, idParam, validate, c.get);
router.put("/requests/:id/collect", authorize(R.LAB, R.NURSE), idParam, validate, c.collect);
router.put("/requests/:id/result", authorize(R.LAB), idParam, v.result, validate, c.result);
router.get("/requests/:id/report", read, idParam, validate, c.report);

module.exports = router;
