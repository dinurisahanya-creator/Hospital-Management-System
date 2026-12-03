const router = require("express").Router();
const c = require("../controllers/pharmacy.controller");
const v = require("../validators/pharmacy.validator");
const { idParam } = require("../validators/common.validator");
const validate = require("../middleware/validate.middleware");
const authorize = require("../middleware/role.middleware");
const { ROLES: R } = require("../config/roles");

const read = authorize(R.DOCTOR, R.NURSE, R.PHARMACIST);
const manage = authorize(R.PHARMACIST);

router.get("/alerts", manage, c.alerts);
router.get("/prescriptions", read, c.listPrescriptions);
router.get("/prescriptions/:id", read, idParam, validate, c.getPrescription);
router.put("/prescriptions/:id/dispense", manage, idParam, validate, c.dispense);
router.put("/prescriptions/:id/cancel", authorize(R.PHARMACIST, R.DOCTOR), idParam, validate, c.cancelPrescription);

router.get("/medicines", read, c.listMedicines);
router.post("/medicines", manage, v.medicine, validate, c.createMedicine);
router.get("/medicines/:id", read, idParam, validate, c.getMedicine);
router.put("/medicines/:id", manage, idParam, v.medicine, validate, c.updateMedicine);
router.delete("/medicines/:id", manage, idParam, validate, c.removeMedicine);
router.post("/medicines/:id/stock", manage, idParam, v.stock, validate, c.adjustStock);
router.get("/medicines/:id/transactions", manage, idParam, validate, c.transactions);

module.exports = router;
