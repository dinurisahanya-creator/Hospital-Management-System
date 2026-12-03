import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import * as reportService from "../../services/reportService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDate, formatDateTime, toISODate } from "../../utils/formatDate.js";
import { ROLES } from "../../utils/constants.js";

const R = ROLES;
const REPORTS = [
  { key: "patients", label: "Patients", roles: [R.DOCTOR, R.RECEPTIONIST, R.ACCOUNTANT] },
  { key: "appointments", label: "Appointments", roles: [R.DOCTOR, R.RECEPTIONIST, R.ACCOUNTANT] },
  { key: "revenue", label: "Revenue", roles: [R.ACCOUNTANT] },
  { key: "pharmacy", label: "Pharmacy", roles: [R.PHARMACIST] },
  { key: "laboratory", label: "Laboratory", roles: [R.LAB, R.DOCTOR] },
  { key: "staff", label: "Staff", roles: [] },
  { key: "audit", label: "Audit log", roles: [] },
];

const humanize = (k) => { const s = k.replace(/_/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
const MONEY_SCALARS = ["total_collected", "outstanding"];

const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return toISODate(d); };

function cell(key, value, isRevenue) {
  if (value === null || value === undefined) return "-";
  if (typeof value === "object") return JSON.stringify(value);
  if (isRevenue && key === "total") return formatCurrency(value);
  if (/_at$/.test(key)) return formatDateTime(value);
  if (/(^day$|date)/.test(key) && /^\d{4}-\d{2}-\d{2}$/.test(String(value))) return formatDate(value);
  return String(value);
}

function downloadCsv(name, rows) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v) => `"${String(typeof v === "object" && v !== null ? JSON.stringify(v) : v ?? "").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function ReportsPage() {
  const { hasRole } = useAuth();
  const visible = REPORTS.filter((r) => hasRole(r.roles));
  const [active, setActive] = useState(visible[0]?.key);
  const [range, setRange] = useState({ from: daysAgo(30), to: toISODate() });

  const { data, loading, error } = useFetch(async () => {
    if (!active) return { data: null };
    if (active === "audit") { const r = await reportService.auditLogs({ ...range, limit: 200 }); return { data: { entries: r.data } }; }
    return reportService.report(active, range);
  }, [active, range]);

  const scalars = data ? Object.entries(data).filter(([k, v]) => !Array.isArray(v) && !["from", "to"].includes(k)) : [];
  const tables = data ? Object.entries(data).filter(([, v]) => Array.isArray(v)) : [];

  return (
    <>
      <PageHeader title="Reports" subtitle="Summaries for the selected period">
        <Button variant="secondary" onClick={() => window.print()}>Print</Button>
      </PageHeader>
      <div className="tabs" role="tablist">
        {visible.map((r) => (
          <button key={r.key} role="tab" aria-selected={active === r.key} className={"tab" + (active === r.key ? " active" : "")} onClick={() => setActive(r.key)}>{r.label}</button>
        ))}
      </div>
      <div className="filters">
        <input className="input" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} aria-label="From" />
        <input className="input" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} aria-label="To" />
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : data && (
        <>
          {scalars.length > 0 && (
            <div className="stats">
              {scalars.map(([k, v]) => <StatCard key={k} label={humanize(k)} value={MONEY_SCALARS.includes(k) ? formatCurrency(v) : String(v)} />)}
            </div>
          )}
          {tables.map(([k, rows]) => (
            <section className="card" key={k}>
              <div className="card-head">
                <h2>{humanize(k)}</h2>
                <Button variant="secondary" size="sm" onClick={() => downloadCsv(`${active}-${k}`, rows)} disabled={!rows.length}>Download CSV</Button>
              </div>
              <Table
                columns={(rows[0] ? Object.keys(rows[0]) : []).map((c) => ({ header: humanize(c), render: (r) => cell(c, r[c], active === "revenue") }))}
                rows={rows}
                empty="No data for this period"
              />
            </section>
          ))}
        </>
      )}
    </>
  );
}
