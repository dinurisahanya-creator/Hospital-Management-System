const cron = require("node-cron");
const { runBackup } = require("../utils/backup");

// every Sunday at 03:00 (full backup, keep 8)
exports.start = () => cron.schedule("0 3 * * 0", () => runBackup("weekly", 8).catch(() => {}));
