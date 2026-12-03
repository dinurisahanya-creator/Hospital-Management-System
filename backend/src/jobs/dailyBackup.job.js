const cron = require("node-cron");
const { runBackup } = require("../utils/backup");

// every day at 02:00
exports.start = () => cron.schedule("0 2 * * *", () => runBackup("daily", 14).catch(() => {}));
