import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import PatientPicker from "../../components/patient/PatientPicker.jsx";
import DoctorSelector from "../../components/appointment/DoctorSelector.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as appointmentService from "../../services/appointmentService.js";
import * as doctorService from "../../services/doctorService.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { ROLES } from "../../utils/constants.js";

const EMPTY = { patient: null, doctor_id: "", department_id: "", ward: "", bed_no: "", reason: "", daily_charge: "" };

export default function AdmissionsPage() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const canAdmit = hasRole(ROLES.DOCTOR, ROLES.NURSE, ROLES.RECEPTIONIST);
  const canDischarge = hasRole(ROLES.DOCTOR);
  const [status, setStatus] = useState("Admitted");
  const [form, setForm] = useState(null);
  const [toDischarge, setToDischarge] = useState(null);
  const [busy, setBusy] = useState(false);
  const list = useFetch(() => appointmentService.admissions({ status }), [status]);
  const departments = useFetch(() => doctorService.departments(), []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const admit = async (e) => {
    e.preventDefault();
    if (!form.patient) return toast.error("Select a patient");
    setBusy(true);
    try {
      await appointmentService.admit({
        patient_id: form.patient.id,
        doctor_id: form.doctor_id ? Number(form.doctor_id) : null,
        department_id: form.department_id ? Number(form.department_id) : null,
        ward: form.ward, bed_no: form.bed_no, reason: form.reason,
        daily_charge: form.daily_charge ? Number(form.daily_charge) : 0,
      });
      toast.success("Patient admitted");
      setForm(null);
      list.reload();
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  const discharge = async () => {
    try { await appointmentService.discharge(toDischarge.id); toast.success("Patient discharged"); list.reload(); } catch (e) { toast.error(e); }
    setToDischarge(null);
  };

  const columns = [
    { header: "Patient", render: (r) => `${r.patient_name} (${r.patient_no})` },
    { header: "Ward / bed", render: (r) => [r.ward, r.bed_no].filter(Boolean).join(" / ") || "-" },
    { header: "Doctor", key: "doctor_name" },
    { header: "Department", key: "department_name" },
    { header: "Admitted", render: (r) => formatDateTime(r.admit_date) },
    { header: "Discharged", render: (r) => formatDateTime(r.discharge_date) },
    { header: "Daily charge", render: (r) => formatCurrency(r.daily_charge) },
    { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { header: "", render: (r) => r.status === "Admitted" && canDischarge ? <Button variant="ghost" size="sm" onClick={() => setToDischarge(r)}>Discharge</Button> : null },
  ];

  return (
    <>
      <PageHeader title="Inpatient admissions" subtitle="Admit patients to a ward and discharge them when treatment ends">
        {canAdmit && <Button onClick={() => setForm({ ...EMPTY })}>Admit patient</Button>}
      </PageHeader>
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="Admitted">Currently admitted</option>
          <option value="Discharged">Discharged</option>
          <option value="">All</option>
        </select>
      </div>
      {list.loading ? <Loader /> : list.error ? <div className="alert-box">{list.error}</div> : <Table columns={columns} rows={list.data} empty="No admissions found" />}

      <Modal open={!!form} title="Admit patient" onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={admit} noValidate>
            <div className="form-grid">
              <FormField label="Patient" required className="full"><PatientPicker value={form.patient} onChange={(p) => setForm({ ...form, patient: p })} /></FormField>
              <FormField label="Doctor in charge"><DoctorSelector value={form.doctor_id} onChange={(v) => setForm({ ...form, doctor_id: v })} /></FormField>
              <FormField label="Department">
                <select value={form.department_id} onChange={set("department_id")}>
                  <option value="">None</option>
                  {(departments.data || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </FormField>
              <FormField label="Ward"><input className="input" value={form.ward} onChange={set("ward")} /></FormField>
              <FormField label="Bed number"><input className="input" value={form.bed_no} onChange={set("bed_no")} /></FormField>
              <FormField label="Daily charge (Rs.)"><input className="input" type="number" min="0" step="0.01" value={form.daily_charge} onChange={set("daily_charge")} /></FormField>
              <FormField label="Reason for admission" className="full"><textarea value={form.reason} onChange={set("reason")} /></FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Admit patient</Button>
            </div>
          </form>
        )}
      </Modal>
      <ConfirmDialog open={!!toDischarge} confirmLabel="Discharge" onCancel={() => setToDischarge(null)} onConfirm={discharge}
        message={toDischarge && `Discharge ${toDischarge.patient_name}? Admission charges can then be billed.`} />
    </>
  );
}
