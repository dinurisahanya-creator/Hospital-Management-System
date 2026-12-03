import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as staffService from "../../services/staffService.js";
import { formatDate, toISODate } from "../../utils/formatDate.js";

const TYPES = ["Annual", "Casual", "Sick", "Maternity", "No-pay", "Other"];

export default function LeavePage() {
  const toast = useToast();
  const [status, setStatus] = useState("");
  const [form, setForm] = useState(null);
  const leaves = useFetch(() => staffService.leaves({ status }), [status]);
  const employees = useFetch(() => staffService.employees({}), []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.employee_id) return toast.error("Select an employee");
    if (form.end_date < form.start_date) return toast.error("End date cannot be before start date");
    try {
      await staffService.createLeave({ ...form, employee_id: Number(form.employee_id) });
      toast.success("Leave request recorded");
      setForm(null);
      leaves.reload();
    } catch (err) { toast.error(err); }
  };

  const decide = async (row, s) => {
    try { await staffService.decideLeave(row.id, s); toast.success(`Leave ${s.toLowerCase()}`); leaves.reload(); } catch (e) { toast.error(e); }
  };

  return (
    <>
      <PageHeader title="Leave records" subtitle="Record, approve or reject leave requests">
        <Button onClick={() => setForm({ employee_id: "", leave_type: "Annual", start_date: toISODate(), end_date: toISODate(), reason: "" })}>Add leave</Button>
      </PageHeader>
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option>
        </select>
      </div>
      {leaves.loading ? <Loader /> : leaves.error ? <div className="alert-box">{leaves.error}</div> : (
        <Table
          columns={[
            { header: "Employee", render: (l) => `${l.employee_name} (${l.employee_no})` },
            { header: "Type", key: "leave_type" },
            { header: "From", render: (l) => formatDate(l.start_date) },
            { header: "To", render: (l) => formatDate(l.end_date) },
            { header: "Reason", key: "reason" },
            { header: "Status", render: (l) => <StatusBadge status={l.status} /> },
            { header: "", render: (l) => l.status === "Pending" ? (
              <div className="row-gap">
                <Button variant="ghost" size="sm" onClick={() => decide(l, "Approved")}>Approve</Button>
                <Button variant="ghost" size="sm" onClick={() => decide(l, "Rejected")}>Reject</Button>
              </div>
            ) : null },
          ]}
          rows={leaves.data}
          empty="No leave records"
        />
      )}
      <Modal open={!!form} title="Add leave" onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={submit} noValidate>
            <div className="form-grid">
              <FormField label="Employee" required className="full">
                <select value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>
                  <option value="">Select employee</option>
                  {(employees.data || []).map((x) => <option key={x.id} value={x.id}>{x.full_name} ({x.employee_no})</option>)}
                </select>
              </FormField>
              <FormField label="Leave type">
                <select value={form.leave_type} onChange={(e) => setForm({ ...form, leave_type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
              </FormField>
              <span />
              <FormField label="From"><input className="input" type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} /></FormField>
              <FormField label="To"><input className="input" type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} /></FormField>
              <FormField label="Reason" className="full"><textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit">Save leave</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
