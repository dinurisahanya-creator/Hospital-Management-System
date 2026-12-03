// columns: [{ key, header, render?(row), width? }]
export default function Table({ columns, rows = [], empty = "No records found", onRowClick }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>{columns.map((c) => <th key={c.key || c.header} style={{ width: c.width }}>{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="empty">{empty}</td></tr>
          ) : (
            rows.map((r, i) => (
              <tr key={`${r.id ?? "row"}-${i}`} className={onRowClick ? "clickable" : ""} onClick={onRowClick ? () => onRowClick(r) : undefined}>
                {columns.map((c) => <td key={c.key || c.header}>{c.render ? c.render(r) : r[c.key] ?? "-"}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
