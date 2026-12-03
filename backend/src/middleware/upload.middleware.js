const fs = require("fs");
const path = require("path");
const multer = require("multer");
const env = require("../config/env");

const dir = path.join(env.uploadDir, "patients");
fs.mkdirSync(dir, { recursive: true });

const allowed = ["application/pdf", "image/jpeg", "image/png", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

module.exports = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) =>
      cb(null, Date.now() + "-" + file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    allowed.includes(file.mimetype)
      ? cb(null, true)
      : cb(Object.assign(new Error("Only PDF, JPG, PNG and Word files are allowed"), { status: 400 })),
});
