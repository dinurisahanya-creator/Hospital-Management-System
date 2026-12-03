import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Modal from "../../components/common/Modal.jsx";
import Button from "../../components/common/Button.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as doctorService from "../../services/doctorService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

const EMPTY = { full_name: "", specialization: "", license_no: "", department_id: "", phone: "", email: "", consultation_fee: "", status: "Active", username: "", password: "" };

export default function DoctorListPage() {
  const toast = useToast();
  const isAdmin = useAuth().hasRole();
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [form, setForm] = useState(null); // null = closed
  const [toDelete, setToDelete] = useState(null);
  const [newDept, setNewDept] = useState("");
  const [busy, setBusy] = useState(false);
  const doctors = useFetch(() => doctorService.list({ q, department_id: dept }), [q, dept]);
  const departments = useFetch(() => doctorService.departments(), []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) return toast.error("Doctor name is required");
    const body = { ...form, department_id: form.department_id ? Number(form.department_id) : null };
    if (form.id) { delete body.username; delete body.password; }
    setBusy(true);
    try {
      if (form.id) await doctorService.update(form.id, body); else await doctorService.create(body);
      toast.success(form.id ? "Doctor updated" : "Doctor added");
      setForm(null);
      doctors.reload();
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  const remove = async () => {
    try { await doctorService.remove(toDelete.id); toast.success("Doctor deleted"); doctors.reload(); } catch (e) { toast.error(e); }
    setToDelete(null);
  };

  const addDept = async () => {
    if (!newDept.trim()) return;
    try { await doctorService.createDepartment({ name: newDept.trim() }); setNewDept(""); departments.reload(); toast.success("Department added"); } catch (e) { toast.error(e); }
  };
  const removeDept = async (d) => {
    try { await doctorService.removeDepartment(d.id); departments.reload(); toast.success("Department deleted"); } catch (e) { toast.error(e); }
  };

  const columns = [
    { header: "Name", key: "full_name" },
    { header: "Specialization", key: "specialization" },
    { header: "Department", key: "department_name" },
    { header: "Fee", render: (d) => formatCurrency(d.consultation_fee) },
    { header: "Status", render: (d) => <StatusBadge status={d.status} /> },
    { header: "", render: (d) => (
      <div className="row-gap">
        <Link className="btn btn-ghost btn-sm" to={`/doctors/${d.id}/schedule`} style={{ textDecoration: "none" }}>Schedule</Link>
        {isAdmin && <Button variant="ghost" size="sm" onClick={() => setForm({ ...EMPTY, ...Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v ?? ""])) })}>Edit</Button>}
        {isAdmin && <Button variant="ghost" size="sm" onClick={() => setToDelete(d)}>Delete</Button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Doctors" subtitle="Profiles, departments and weekly schedules">
        {isAdmin && <Button onClick={() => setForm({ ...EMPTY })}>Add doctor</Button>}
      </PageHeader>
      <div className="filters">
        <SearchBar value={q} onChange={setQ} placeholder="Search name or specialization" />
        <select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department">
          <option value="">All departments</option>
          {(departments.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      {doctors.loading ? <Loader /> : doctors.error ? <div className="alert-box">{doctors.error}</div> : <Table columns={columns} rows={doctors.data} empty="No doctors found" />}

      {isAdmin && (
        <section className="card">
          <div className="card-head"><h2>Departments</h2></div>
          <div className="filters">
            <input className="input" style={{ maxWidth: 260 }} placeholder="New department name" value={newDept} onChange={(e) => setNewDept(e.target.value)} />
            <Button variant="secondary" onClick={addDept}>Add department</Button>
          </div>
          <div className="row-gap">
            {(departments.data || []).map((d) => (
              <span className="chip" key={d.id}>{d.name}<button type="button" aria-label={`Delete ${d.name}`} onClick={() => removeDept(d)}>&times;</button></span>
            ))}
          </div>
        </section>
      )}

      <Modal open={!!form} title={form?.id ? "Edit doctor" : "Add doctor"} onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={save} noValidate>
            <div className="form-grid">
              <FormField label="Full name" required className="full"><input className="input" value={form.full_name} onChange={set("full_name")} /></FormField>
              <FormField label="Specialization"><input className="input" value={form.specialization} onChange={set("specialization")} /></FormField>
              <FormField label="Licence number"><input className="input" value={form.license_no} onChange={set("license_no")} /></FormField>
              <FormField label="Department">
                <select value={form.department_id} onChange={set("department_id")}>
                  <option value="">None</option>
                  {(departments.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </FormField>
              <FormField label="Consultation fee (Rs.)"><input className="input" type="number" min="0" step="0.01" value={form.consultation_fee} onChange={set("consultation_fee")} /></FormField>
              <FormField label="Phone"><input className="input" value={form.phone} onChange={set("phone")} /></FormField>
              <FormField label="Email"><input className="input" value={form.email} onChange={set("email")} /></FormField>
              <FormField label="Status">
                <select value={form.status} onChange={set("status")}><option>Active</option><option>Inactive</option></select>
              </FormField>
              {!form.id && (
                <>
                  <FormField label="Login username (optional)"><input className="input" value={form.username} onChange={set("username")} autoComplete="off" /></FormField>
                  <FormField label="Login password (optional)"><input className="input" type="password" value={form.password} onChange={set("password")} autoComplete="new-password" /></FormField>
                </>
              )}
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Save doctor</Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={!!toDelete} danger confirmLabel="Delete doctor" onCancel={() => setToDelete(null)} onConfirm={remove}
        message={`Delete ${toDelete?.full_name}? Doctors with appointments or records cannot be deleted; set them to Inactive instead.`} />
    </>
  );
}
