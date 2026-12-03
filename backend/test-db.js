const fs = require("fs");
const { Client } = require("pg");
const dotenv = require("dotenv");

const file = fs.readFileSync(".env", "utf8");
const config = dotenv.parse(file);

const client = new Client({
  host: "127.0.0.1",
  port: 5432,
  user: config.DB_USER,
  password: config.DB_PASSWORD,
  database: config.DB_NAME,
});

client.connect()
  .then(async () => {
    console.log("DIRECT ENV CONNECTION SUCCESS");
    await client.end();
  })
  .catch((err) => {
    console.log("DIRECT ENV CONNECTION FAILED:", err.message);
  });