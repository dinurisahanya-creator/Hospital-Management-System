import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as staffService from "../../services/staffService.js";
import * as doctorService from "../../services/doctorService.js";
import { formatDate } from "../../utils/formatDate.js";

const EMPTY = { full_name: "", nic: "", phone: "", email: "", address: "", department_id: "", designation: "", hire_date: "", status: "Active" };

export default function EmployeeListPage() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const employees = useFetch(() => staffService.employees({ q, department_id: dept }), [q, dept]);
  const departments = useFetch(() => doctorService.departments(), []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) return toast.error("Employee name is required");
    const body = { ...form, department_id: form.department_id ? Number(form.department_id) : null, hire_date: form.hire_date || null };
    try {
      if (form.id) await staffService.updateEmployee(form.id, body); else await staffService.createEmployee(body);
      toast.success(form.id ? "Employee updated" : "Employee registered");
      setForm(null);
      employees.reload();
    } catch (err) { toast.error(err); }
  };

  const remove = async () => {
    try { await staffService.removeEmployee(toDelete.id); toast.success("Employee deleted"); employees.reload(); } catch (e) { toast.error(e); }
    setToDelete(null);
  };

  return (
    <>
      <PageHeader title="Employees" subtitle="Staff records and department assignment">
        <Button onClick={() => setForm({ ...EMPTY })}>Register employee</Button>
      </PageHeader>
      <div className="filters">
        <SearchBar value={q} onChange={setQ} placeholder="Name, NIC or employee no." />
        <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department">
          <option value="">All departments</option>
          {(departments.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      {employees.loading ? <Loader /> : employees.error ? <div className="alert-box">{employees.error}</div> : (
        <Table
          columns={[
            { header: "No", key: "employee_no" }, { header: "Name", key: "full_name" }, { header: "Designation", key: "designation" },
            { header: "Department", key: "department_name" }, { header: "Phone", key: "phone" },
            { header: "Hired", render: (r) => formatDate(r.hire_date) },
            { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { header: "", render: (r) => (
              <div className="row-gap">
                <Button variant="ghost" size="sm" onClick={() => setForm({ ...EMPTY, ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? ""])) })}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setToDelete(r)}>Delete</Button>
              </div>
            ) },
          ]}
          rows={employees.data}
          empty="No employees found"
        />
      )}
      <Modal open={!!form} title={form?.id ? "Edit employee" : "Register employee"} onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={save} noValidate>
            <div className="form-grid">
              <FormField label="Full name" required className="full"><input className="input" value={form.full_name} onChange={set("full_name")} /></FormField>
              <FormField label="NIC"><input className="input" value={form.nic} onChange={set("nic")} /></FormField>
              <FormField label="Designation"><input className="input" value={form.designation} onChange={set("designation")} /></FormField>
              <FormField label="Phone"><input className="input" value={form.phone} onChange={set("phone")} /></FormField>
              <FormField label="Email"><input className="input" value={form.email} onChange={set("email")} /></FormField>
              <FormField label="Department">
                <select value={form.department_id} onChange={set("department_id")}>
                  <option value="">None</option>
                  {(departments.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </FormField>
              <FormField label="Hire date"><input className="input" type="date" value={form.hire_date} onChange={set("hire_date")} /></FormField>
              <FormField label="Status">
                <select value={form.status} onChange={set("status")}><option>Active</option><option>On Leave</option><option>Inactive</option></select>
              </FormField>
              <FormField label="Address" className="full"><textarea value={form.address} onChange={set("address")} /></FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit">Save employee</Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={!!toDelete} danger confirmLabel="Delete employee" onCancel={() => setToDelete(null)} onConfirm={remove}
        message={`Delete ${toDelete?.full_name}? Their attendance and leave records are deleted too. To keep history, set the status to Inactive instead.`} />
    </>
  );
}
