process.env.NODE_ENV = "test";
const jwt = require("jsonwebtoken");
const env = require("../src/config/env");

exports.tokenFor = (role, id = 1) => jwt.sign({ id, username: role.toLowerCase(), role }, env.jwtSecret, { expiresIn: "5m" });
