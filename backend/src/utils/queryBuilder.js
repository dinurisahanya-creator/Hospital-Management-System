// Small helper to build WHERE clauses with positional parameters.
// qb.add("a.status = ?", "Paid")  ->  "a.status = $1"   (a '?' may appear several times, same value)
module.exports = () => {
  const params = [];
  const conds = [];
  return {
    params,
    add(sql, value) {
      params.push(value);
      conds.push(sql.split("?").join("$" + params.length));
    },
    raw(sql) {
      conds.push(sql);
    },
    get where() {
      return conds.length ? "WHERE " + conds.join(" AND ") : "";
    },
    get nextIndex() {
      return params.length + 1;
    },
  };
};
