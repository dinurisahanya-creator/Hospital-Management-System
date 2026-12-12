const { Pool, types } = require("pg");
const env = require("./env");

// Return DATE as plain 'YYYY-MM-DD' (avoids timezone shifts), numbers as numbers
types.setTypeParser(1082, (v) => v);
types.setTypeParser(1700, (v) => parseFloat(v));
types.setTypeParser(20, (v) => parseInt(v, 10));

const isLocalhost =
  env.db?.host === "localhost" || env.db?.host === "127.0.0.1";

const poolConfig = {
  ...env.db,
  ...(isLocalhost ? {} : { ssl: { rejectUnauthorized: false } }),
};

const pool = new Pool(poolConfig);

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

const query = (text, params) => pool.query(text, params);

const withTransaction = async (fn) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { pool, query, withTransaction };