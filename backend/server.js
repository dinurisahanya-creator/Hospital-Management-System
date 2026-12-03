const fs = require("fs");
const path = require("path");
const app = require("./src/app");
const env = require("./src/config/env");
const db = require("./src/config/db");
const logger = require("./src/utils/logger");

(async () => {
  try {
    await db.query("SELECT 1");
    logger.info("PostgreSQL connected");
  } catch (err) {
    logger.error("Database connection failed: " + err.message);
    process.exit(1);
  }

  ["patients"].forEach((d) => fs.mkdirSync(path.join(env.uploadDir, d), { recursive: true }));
  ["daily", "weekly"].forEach((d) => fs.mkdirSync(path.join(env.backupDir, d), { recursive: true }));

  app.listen(env.port, () => logger.info(`HMS API listening on http://localhost:${env.port}`));

  if (env.enableJobs) {
    require("./src/jobs/dailyBackup.job").start();
    require("./src/jobs/weeklyBackup.job").start();
    require("./src/jobs/expiryCheck.job").start();
    logger.info("Scheduled jobs started");
  }
})();
