const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const root = path.join(__dirname, "../..");

module.exports = {
  port: Number(process.env.PORT) || 5000,
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || "hms_db",
    user: process.env.DB_USER || "postgres",
    password: String(process.env.DB_PASSWORD || ""),
  },
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  sessionTimeout: process.env.SESSION_TIMEOUT || "30m",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  enableJobs: process.env.ENABLE_JOBS === "true",
  pgBin: process.env.PG_BIN || "",
  uploadDir: path.join(root, "uploads"),
  backupDir: path.join(root, "backups"),
  logDir: path.join(root, "logs"),
};
