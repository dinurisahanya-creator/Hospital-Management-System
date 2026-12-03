import { useState } from "react";
import Table from "../common/Table.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

// history = response of GET /patients/:id/history
export default function PatientHistory({ history }) {
  const [tab, setTab] = useState("appointments");
  const tabs = [
    ["appointments", "Appointments"], ["records", "Medical records"], ["labs", "Lab tests"],
    ["admissions", "Admissions"], ["bills", "Bills"],
  ];
  const columns = {
    appointments: [
      { header: "Date", render: (r) => formatDate(r.appointment_date) },
      { header: "Time", key: "appointment_time" },
      { header: "Doctor", key: "doctor_name" },
      { header: "Reason", key: "reason" },
      { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    ],
    records: [
      { header: "Visit", render: (r) => formatDateTime(r.visit_date) },
      { header: "Doctor", key: "doctor_name" },
      { header: "Diagnosis", key: "diagnosis" },
      { header: "Treatment", key: "treatment" },
    ],
    labs: [
      { header: "Requested", render: (r) => formatDateTime(r.requested_at) },
      { header: "Test", key: "test_name" },
      { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
      { header: "Result", key: "result" },
    ],
    admissions: [
      { header: "Admitted", render: (r) => formatDateTime(r.admit_date) },
      { header: "Discharged", render: (r) => formatDateTime(r.discharge_date) },
      { header: "Ward / bed", render: (r) => [r.ward, r.bed_no].filter(Boolean).join(" / ") || "-" },
      { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    ],
    bills: [
      { header: "Invoice", key: "bill_no" },
      { header: "Date", render: (r) => formatDate(r.created_at) },
      { header: "Total", render: (r) => formatCurrency(r.total_amount) },
      { header: "Paid", render: (r) => formatCurrency(r.paid_amount) },
      { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    ],
  };

  return (
    <>
      <div className="tabs" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={"tab" + (tab === k ? " active" : "")} onClick={() => setTab(k)}>
            {label} ({history[k].length})
          </button>
        ))}
      </div>
      <Table columns={columns[tab]} rows={history[tab]} empty="Nothing recorded yet" />
    </>
  );
}
