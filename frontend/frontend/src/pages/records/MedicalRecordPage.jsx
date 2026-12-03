import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PatientPicker from "../../components/patient/PatientPicker.jsx";
import DoctorSelector from "../../components/appointment/DoctorSelector.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as recordService from "../../services/recordService.js";
import * as appointmentService from "../../services/appointmentService.js";
import * as pharmacyService from "../../services/pharmacyService.js";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";
import { ROLES } from "../../utils/constants.js";

const EMPTY_ITEM = { medicine_id: "", dosage: "", frequency: "", duration_days: "", quantity: 1 };
const EMPTY = { patient: null, doctor_id: "", appointment_id: "", diagnosis: "", treatment: "", notes: "", items: [] };

export default function MedicalRecordPage() {
  const toast = useToast();
  const { hasRole, user } = useAuth();
  const canWrite = hasRole(ROLES.DOCTOR);
  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [appts, setAppts] = useState([]);
  const [busy, setBusy] = useState(false);

  const list = useFetch(() => recordService.list({ patient_id: patient?.id || "" }), [patient]);
  const medicines = useFetch(() => (canWrite ? pharmacyService.medicines() : Promise.resolve({ data: [] })), []);
  const detail = useFetch(() => (viewId ? recordService.getOne(viewId) : Promise.resolve({ data: null })), [viewId]);

  useEffect(() => {
    if (!form?.patient) { setAppts([]); return; }
    appointmentService.list({ patient_id: form.patient.id, status: "Scheduled", limit: 20 }).then((r) => setAppts(r.data)).catch(() => setAppts([]));
  }, [form?.patient]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setItem = (i, k, v) => setForm({ ...form, items: form.items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)) });

  const save = async (e) => {
    e.preventDefault();
    if (!form.patient) return toast.error("Select a patient");
    if (!form.diagnosis.trim()) return toast.error("Diagnosis is required");
    if (user.role !== ROLES.DOCTOR && !form.doctor_id) return toast.error("Select the doctor");
    const items = form.items.filter((i) => i.medicine_id).map((i) => ({
      medicine_id: Number(i.medicine_id), dosage: i.dosage, frequency: i.frequency,
      duration_days: i.duration_days ? Number(i.duration_days) : null, quantity: Number(i.quantity) || 1,
    }));
    setBusy(true);
    try {
      await recordService.create({
        patient_id: form.patient.id,
        doctor_id: form.doctor_id ? Number(form.doctor_id) : undefined,
        appointment_id: form.appointment_id ? Number(form.appointment_id) : undefined,
        diagnosis: form.diagnosis, treatment: form.treatment, notes: form.notes, items,
      });
      toast.success("Medical record saved");
      setForm(null);
      list.reload();
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  const columns = [
    { header: "Visit", render: (r) => formatDateTime(r.visit_date) },
    { header: "Patient", render: (r) => `${r.patient_name} (${r.patient_no})` },
    { header: "Doctor", key: "doctor_name" },
    { header: "Diagnosis", key: "diagnosis" },
    { header: "", render: (r) => <Button variant="ghost" size="sm" onClick={() => setViewId(r.id)}>Open</Button> },
  ];
  const rec = detail.data;

  return (
    <>
      <PageHeader title="Medical records" subtitle="Diagnoses, treatment history and prescriptions">
        {canWrite && <Button onClick={() => setForm({ ...EMPTY, patient })}>New record</Button>}
      </PageHeader>
      <div className="filters"><PatientPicker value={patient} onChange={setPatient} placeholder="Filter by patient (leave empty for latest records)" /></div>
      {list.loading ? <Loader /> : list.error ? <div className="alert-box">{list.error}</div> : <Table columns={columns} rows={list.data} empty="No medical records found" />}

      <Modal open={!!viewId} title="Medical record" onClose={() => setViewId(null)} wide
        footer={rec && <Button onClick={() => recordService.openReport(rec.id)}>Open medical report (PDF)</Button>}>
        {detail.loading || !rec ? <Loader /> : (
          <>
            <dl className="kv" style={{ marginBottom: 14 }}>
              <dt>Patient</dt><dd>{rec.patient_name} ({rec.patient_no})</dd>
              <dt>Doctor</dt><dd>{rec.doctor_name}</dd>
              <dt>Visit</dt><dd>{formatDateTime(rec.visit_date)}</dd>
              <dt>Diagnosis</dt><dd>{rec.diagnosis}</dd>
              <dt>Treatment</dt><dd>{rec.treatment || "-"}</dd>
              <dt>Notes</dt><dd>{rec.notes || "-"}</dd>
            </dl>
            {rec.prescriptions.map((p) => (
              <div key={p.id} style={{ marginBottom: 14 }}>
                <h3 style={{ marginBottom: 6 }}>Prescription #{p.id} <StatusBadge status={p.status} /></h3>
                <Table columns={[
                  { header: "Medicine", key: "medicine_name" }, { header: "Dosage", key: "dosage" },
                  { header: "Frequency", key: "frequency" }, { header: "Days", key: "duration_days" }, { header: "Qty", key: "quantity" },
                ]} rows={p.items} />
              </div>
            ))}
            {rec.labs.length > 0 && (
              <>
                <h3 style={{ marginBottom: 6 }}>Lab tests</h3>
                <Table columns={[
                  { header: "Test", key: "test_name" }, { header: "Status", render: (l) => <StatusBadge status={l.status} /> }, { header: "Result", key: "result" },
                ]} rows={rec.labs} />
              </>
            )}
          </>
        )}
      </Modal>

      <Modal open={!!form} title="New medical record" onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={save} noValidate>
            <div className="form-grid">
              <FormField label="Patient" required className="full"><PatientPicker value={form.patient} onChange={(p) => setForm({ ...form, patient: p, appointment_id: "" })} /></FormField>
              {user.role !== ROLES.DOCTOR && (
                <FormField label="Doctor" required><DoctorSelector value={form.doctor_id} onChange={(v) => setForm({ ...form, doctor_id: v })} /></FormField>
              )}
              <FormField label="Linked appointment (optional)">
                <select value={form.appointment_id} onChange={set("appointment_id")} disabled={!form.patient}>
                  <option value="">None</option>
                  {appts.map((a) => <option key={a.id} value={a.id}>{formatDate(a.appointment_date)} {a.appointment_time} - {a.doctor_name}</option>)}
                </select>
              </FormField>
              <FormField label="Diagnosis" required className="full"><textarea value={form.diagnosis} onChange={set("diagnosis")} /></FormField>
              <FormField label="Treatment"><textarea value={form.treatment} onChange={set("treatment")} /></FormField>
              <FormField label="Notes"><textarea value={form.notes} onChange={set("notes")} /></FormField>
            </div>

            <div className="card-head" style={{ marginTop: 18 }}>
              <h3>Prescription</h3>
              <Button variant="secondary" size="sm" onClick={() => setForm({ ...form, items: [...form.items, { ...EMPTY_ITEM }] })}>Add medicine</Button>
            </div>
            {form.items.length === 0 && <p className="muted" style={{ margin: 0 }}>No medicines added.</p>}
            {form.items.map((it, i) => (
              <div key={i} className="form-grid" style={{ gridTemplateColumns: "2fr 1fr 1fr 80px 80px auto", marginBottom: 8, alignItems: "end" }}>
                <FormField label="Medicine">
                  <select value={it.medicine_id} onChange={(e) => setItem(i, "medicine_id", e.target.value)}>
                    <option value="">Select</option>
                    {(medicines.data || []).map((m) => <option key={m.id} value={m.id}>{m.name} (stock {m.stock_quantity})</option>)}
                  </select>
                </FormField>
                <FormField label="Dosage"><input className="input" value={it.dosage} onChange={(e) => setItem(i, "dosage", e.target.value)} placeholder="500 mg" /></FormField>
                <FormField label="Frequency"><input className="input" value={it.frequency} onChange={(e) => setItem(i, "frequency", e.target.value)} placeholder="3 times a day" /></FormField>
                <FormField label="Days"><input className="input" type="number" min="1" value={it.duration_days} onChange={(e) => setItem(i, "duration_days", e.target.value)} /></FormField>
                <FormField label="Qty"><input className="input" type="number" min="1" value={it.quantity} onChange={(e) => setItem(i, "quantity", e.target.value)} /></FormField>
                <Button variant="ghost" size="sm" onClick={() => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) })}>Remove</Button>
              </div>
            ))}
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Save record</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
