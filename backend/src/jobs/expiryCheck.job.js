const cron = require("node-cron");
const db = require("../config/db");
const logger = require("../utils/logger");
const audit = require("../services/audit.service");
const { EXPIRY_WARNING_DAYS } = require("../config/constants");

const check = async () => {
  const r = await db.query(
    `SELECT
       COUNT(*) FILTER (WHERE expiry_date < CURRENT_DATE) AS expired,
       COUNT(*) FILTER (WHERE expiry_date BETWEEN CURRENT_DATE AND CURRENT_DATE + ${EXPIRY_WARNING_DAYS}) AS expiring,
       COUNT(*) FILTER (WHERE stock_quantity <= reorder_level) AS low
     FROM medicines`);
  const { expired, expiring, low } = r.rows[0];
  logger.warn(`Pharmacy check: ${expired} expired, ${expiring} expiring within ${EXPIRY_WARNING_DAYS} days, ${low} low stock`);
  await audit.log({ action: "PHARMACY_ALERT_CHECK", details: { expired, expiring, low } });
};

// every day at 06:00
exports.start = () => cron.schedule("0 6 * * *", () => check().catch((e) => logger.error(e.message)));
exports.check = check;
