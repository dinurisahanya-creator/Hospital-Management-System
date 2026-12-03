const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const env = require("../config/env");
const logger = require("./logger");

const stamp = () => new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);

// Runs pg_dump (custom format). Restore with: pg_restore -U postgres -d hms_db --clean <file>
exports.runBackup = (kind = "daily", keep = 14) =>
  new Promise((resolve, reject) => {
    const dir = path.join(env.backupDir, kind);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `hms_${kind}_${stamp()}.dump`);
    const bin = path.join(env.pgBin || "", process.platform === "win32" ? "pg_dump.exe" : "pg_dump");
    const args = ["-h", env.db.host, "-p", String(env.db.port), "-U", env.db.user, "-F", "c", "-f", file, env.db.database];
    execFile(bin, args, { env: { ...process.env, PGPASSWORD: env.db.password } }, (err) => {
      if (err) {
        logger.error(`Backup failed: ${err.message} (set PG_BIN in .env to the PostgreSQL bin folder)`);
        return reject(err);
      }
      logger.info(`Backup created: ${file}`);
      // keep only the newest files
      const files = fs.readdirSync(dir).filter((f) => f.endsWith(".dump")).sort();
      files.slice(0, Math.max(0, files.length - keep)).forEach((f) => fs.unlinkSync(path.join(dir, f)));
      resolve(file);
    });
  });
