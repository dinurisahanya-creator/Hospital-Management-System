const router = require("express").Router();
const c = require("../controllers/dashboard.controller");

router.get("/", c.summary); // every logged-in role
module.exports = router;
