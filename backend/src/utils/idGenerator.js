const db = require("../config/db");

// client can be the pool wrapper or a transaction client (both have .query)
const next = async (prefix, table, pad, client = db) => {
  const r = await client.query(`SELECT COALESCE(MAX(id), 0) + 1 AS n FROM ${table}`);
  return prefix + String(r.rows[0].n).padStart(pad, "0");
};

module.exports = {
  patientNo: (c) => next("P", "patients", 6, c),
  employeeNo: (c) => next("E", "employees", 4, c),
  billNo: (c) => next("INV", "bills", 6, c),
  receiptNo: (c) => next("RCP", "payments", 6, c),
};
