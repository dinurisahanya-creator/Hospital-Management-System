const fs = require("fs");
const path = require("path");
const env = require("../config/env");

fs.mkdirSync(env.logDir, { recursive: true });
const file = path.join(env.logDir, "app.log");

const write = (level, msg) => {
  const line = `${new Date().toISOString()} [${level}] ${msg}`;
  (level === "ERROR" ? console.error : console.log)(line);
  fs.appendFile(file, line + "\n", () => {});
};

module.exports = {
  info: (m) => write("INFO", m),
  warn: (m) => write("WARN", m),
  error: (m) => write("ERROR", m),
};
