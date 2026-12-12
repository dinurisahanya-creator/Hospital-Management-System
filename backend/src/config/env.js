const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "../..");
const envPath = path.join(root, ".env");

// Load local .env only when present (safe on Render where env vars are injected)
if (fs.existsSync(envPath)) {
  require("dotenv").config({ path: envPath });
}

const clean = (val, fallback = "") => {
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

module.exports = {
  port: Number(clean(process.env.PORT, "5000")) || 5000,
  db: {
    host: clean(process.env.DB_HOST, "localhost"),
    port: Number(clean(process.env.DB_PORT, "5432")) || 5432,
    database: clean(process.env.DB_NAME, "hms_db"),
    user: clean(process.env.DB_USER, "postgres"),
    password: clean(process.env.DB_PASSWORD, ""),
  },
  jwtSecret: clean(process.env.JWT_SECRET, "dev_secret_change_me"),
  sessionTimeout: clean(process.env.SESSION_TIMEOUT, "30m"),
  clientUrl: clean(process.env.CLIENT_URL, "http://localhost:5173"),
  enableJobs: clean(process.env.ENABLE_JOBS, "false") === "true",
  pgBin: clean(process.env.PG_BIN, ""),
  uploadDir: path.join(root, "uploads"),
  backupDir: path.join(root, "backups"),
  logDir: path.join(root, "logs"),
};