const db = require("../config/db");
const { fail } = require("../utils/apiResponse");
const { ROLES } = require("../config/roles");

// Staff API: patient accounts are never allowed in
exports.blockPatients = (req, res, next) => {
  if (req.user && req.user.role === ROLES.PATIENT) {
    return fail(res, "Patient accounts cannot use the staff system", 403);
  }
  next();
};

// Portal API: only patient accounts, and only with their own linked patient file
exports.patientOnly = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== ROLES.PATIENT) return fail(res, "This area is for patient accounts only", 403);
    const r = await db.query("SELECT id FROM patients WHERE user_id = $1", [req.user.id]);
    if (!r.rows[0]) return fail(res, "No patient file is linked to this account", 403);
    req.patientId = r.rows[0].id;
    next();
  } catch (err) {
    next(err);
  }
};
