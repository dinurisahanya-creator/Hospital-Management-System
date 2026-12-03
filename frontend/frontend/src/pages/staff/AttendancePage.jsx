import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as staffService from "../../services/staffService.js";
import { toISODate } from "../../utils/formatDate.js";

export default function AttendancePage() {
  const toast = useToast();
  const [date, setDate] = useState(toISODate());
  const [edits, setEdits] = useState({}); // employee_id -> { status, check_in, check_out }
  const { data, loading, error, reload } = useFetch(() => staffService.attendance(date), [date]);

  const valueOf = (row, k) => (edits[row.employee_id]?.[k] ?? row[k] ?? (k === "status" ? "" : ""));
  const edit = (row, k, v) => setEdits({ ...edits, [row.employee_id]: { ...edits[row.employee_id], [k]: v } });

  const save = async (row) => {
    const status = valueOf(row, "status");
    if (!status) return toast.error("Choose an attendance status first");
    try {
      await staffService.markAttendance({
        employee_id: row.employee_id, attendance_date: date, status,
        check_in: valueOf(row, "check_in") || null, check_out: valueOf(row, "check_out") || null,
      });
      toast.success(`Saved for ${row.full_name}`);
      setEdits((e) => { const n = { ...e }; delete n[row.employee_id]; return n; });
      reload();
    } catch (err) { toast.error(err); }
  };

  return (
    <>
      <PageHeader title="Attendance" subtitle="Mark daily attendance for every employee" />
      <div className="filters">
        <input className="input" type="date" value={date} max={toISODate()} onChange={(e) => { setDate(e.target.value); setEdits({}); }} aria-label="Date" />
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "No", key: "employee_no" },
            { header: "Employee", key: "full_name" },
            { header: "Status", render: (r) => (
              <select value={valueOf(r, "status")} onChange={(e) => edit(r, "status", e.target.value)} aria-label={`Status for ${r.full_name}`}>
                <option value="">Not marked</option>{["Present", "Late", "Half Day", "Absent"].map((s) => <option key={s}>{s}</option>)}
              </select>
            ) },
            { header: "Check in", render: (r) => <input className="input" type="time" value={valueOf(r, "check_in")} onChange={(e) => edit(r, "check_in", e.target.value)} aria-label="Check in" /> },
            { header: "Check out", render: (r) => <input className="input" type="time" value={valueOf(r, "check_out")} onChange={(e) => edit(r, "check_out", e.target.value)} aria-label="Check out" /> },
            { header: "", render: (r) => <Button size="sm" onClick={() => save(r)}>Save</Button> },
          ]}
          rows={data}
          empty="No active employees"
        />
      )}
    </>
  );
}
