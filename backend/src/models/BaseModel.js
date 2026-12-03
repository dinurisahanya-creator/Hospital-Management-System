const db = require("../config/db");

const run = (client, text, params) => (client || db).query(text, params);

// Minimal data-access class: one instance per table.
class BaseModel {
  constructor(table, columns, { touch = false } = {}) {
    this.table = table;
    this.columns = columns;
    this.touch = touch; // table has an updated_at column
  }

  pick(data = {}) {
    const out = {};
    for (const c of this.columns) {
      if (data[c] !== undefined) out[c] = data[c] === "" ? null : data[c];
    }
    return out;
  }

  _where(where = {}) {
    const keys = Object.keys(where).filter(
      (k) => (this.columns.includes(k) || k === "id") && where[k] !== undefined && where[k] !== "" && where[k] !== null
    );
    return {
      sql: keys.length ? "WHERE " + keys.map((k, i) => `${k} = $${i + 1}`).join(" AND ") : "",
      params: keys.map((k) => where[k]),
    };
  }

  async findAll({ where = {}, orderBy = "id DESC", limit = 100, offset = 0 } = {}, client) {
    if (!/^[a-z_]+( (ASC|DESC))?$/i.test(orderBy)) orderBy = "id DESC";
    const w = this._where(where);
    const r = await run(
      client,
      `SELECT * FROM ${this.table} ${w.sql} ORDER BY ${orderBy} LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
      w.params
    );
    return r.rows;
  }

  async count(where = {}, client) {
    const w = this._where(where);
    const r = await run(client, `SELECT COUNT(*) AS total FROM ${this.table} ${w.sql}`, w.params);
    return r.rows[0].total;
  }

  async findById(id, client) {
    const r = await run(client, `SELECT * FROM ${this.table} WHERE id = $1`, [id]);
    return r.rows[0] || null;
  }

  async findOne(where, client) {
    const w = this._where(where);
    const r = await run(client, `SELECT * FROM ${this.table} ${w.sql} LIMIT 1`, w.params);
    return r.rows[0] || null;
  }

  async create(data, client) {
    const d = this.pick(data);
    const keys = Object.keys(d);
    if (!keys.length) throw Object.assign(new Error("No data provided"), { status: 400 });
    const r = await run(
      client,
      `INSERT INTO ${this.table} (${keys.join(", ")}) VALUES (${keys.map((_, i) => "$" + (i + 1)).join(", ")}) RETURNING *`,
      keys.map((k) => d[k])
    );
    return r.rows[0];
  }

  async update(id, data, client) {
    const d = this.pick(data);
    const keys = Object.keys(d);
    if (!keys.length && !this.touch) return this.findById(id, client);
    const sets = keys.map((k, i) => `${k} = $${i + 1}`);
    if (this.touch) sets.push("updated_at = NOW()");
    const r = await run(
      client,
      `UPDATE ${this.table} SET ${sets.join(", ")} WHERE id = $${keys.length + 1} RETURNING *`,
      [...keys.map((k) => d[k]), id]
    );
    return r.rows[0] || null;
  }

  async remove(id, client) {
    const r = await run(client, `DELETE FROM ${this.table} WHERE id = $1 RETURNING id`, [id]);
    return r.rowCount > 0;
  }
}

module.exports = BaseModel;
