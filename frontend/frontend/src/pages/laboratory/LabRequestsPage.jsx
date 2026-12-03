import { useState } from "react";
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
import * as labService from "../../services/labService.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { ROLES } from "../../utils/constants.js";

export default function LabRequestsPage() {
  const toast = useToast();
  const { hasRole, user } = useAuth();
  const canRequest = hasRole(ROLES.DOCTOR);
  const canCollect = hasRole(ROLES.LAB, ROLES.NURSE);
  const canCatalog = hasRole(ROLES.LAB);
  const [status, setStatus] = useState("");
  const [form, setForm] = useState(null);
  const [testForm, setTestForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const requests = useFetch(() => labService.requests({ status }), [status]);
  const tests = useFetch(() => labService.tests(), []);

  const request = async (e) => {
    e.preventDefault();
    if (!form.patient || !form.test_id) return toast.error("Select a patient and a test");
    if (user.role !== ROLES.DOCTOR && !form.doctor_id) return toast.error("Select the requesting doctor");
    setBusy(true);
    try {
      await labService.createRequest({ patient_id: form.patient.id, test_id: Number(form.test_id), doctor_id: form.doctor_id ? Number(form.doctor_id) : undefined });
      toast.success("Lab test requested");
      setForm(null);
      requests.reload();
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  const collect = async (r) => {
    try { await labService.collectSample(r.id); toast.success("Sample collection recorded"); requests.reload(); } catch (e) { toast.error(e); }
  };

  const saveTest = async (e) => {
    e.preventDefault();
    if (!testForm.name.trim()) return toast.error("Test name is required");
    const body = { name: testForm.name, description: testForm.description, price: Number(testForm.price) || 0 };
    try {
      if (testForm.id) await labService.updateTest(testForm.id, body); else await labService.createTest(body);
      toast.success("Test saved");
      setTestForm(null);
      tests.reload();
    } catch (err) { toast.error(err); }
  };
  const removeTest = async (t) => {
    try { await labService.removeTest(t.id); tests.reload(); toast.success("Test deleted"); } catch (e) { toast.error(e); }
  };

  const columns = [
    { header: "No", render: (r) => `#${r.id}`, width: 60 },
    { header: "Requested", render: (r) => formatDateTime(r.requested_at) },
    { header: "Patient", render: (r) => `${r.patient_name} (${r.patient_no})` },
    { header: "Test", key: "test_name" },
    { header: "Doctor", key: "doctor_name" },
    { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { header: "", render: (r) => (
      <div className="row-gap">
        {r.status === "Requested" && canCollect && <Button variant="ghost" size="sm" onClick={() => collect(r)}>Collect sample</Button>}
        {r.status === "Completed" && <Button variant="ghost" size="sm" onClick={() => labService.openReport(r.id)}>Report</Button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Laboratory requests" subtitle="Test requests, sample collection and reports">
        {canRequest && <Button onClick={() => setForm({ patient: null, test_id: "", doctor_id: "" })}>Request test</Button>}
      </PageHeader>
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option><option>Requested</option><option>Sample Collected</option><option>Completed</option>
        </select>
      </div>
      {requests.loading ? <Loader /> : requests.error ? <div className="alert-box">{requests.error}</div> : <Table columns={columns} rows={requests.data} empty="No lab requests found" />}

      {canCatalog && (
        <section className="card">
          <div className="card-head">
            <h2>Test catalogue</h2>
            <Button variant="secondary" size="sm" onClick={() => setTestForm({ name: "", description: "", price: "" })}>Add test</Button>
          </div>
          <Table
            columns={[
              { header: "Test", key: "name" },
              { header: "Description", key: "description" },
              { header: "Price", render: (t) => formatCurrency(t.price) },
              { header: "", render: (t) => (
                <div className="row-gap">
                  <Button variant="ghost" size="sm" onClick={() => setTestForm({ ...t, description: t.description || "" })}>Edit</Button>
                  <Button variant="ghost" size="sm" onClick={() => removeTest(t)}>Delete</Button>
                </div>
              ) },
            ]}
            rows={tests.data || []}
          />
        </section>
      )}

      <Modal open={!!form} title="Request lab test" onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={request} noValidate>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <FormField label="Patient" required><PatientPicker value={form.patient} onChange={(p) => setForm({ ...form, patient: p })} /></FormField>
              <FormField label="Test" required>
                <select value={form.test_id} onChange={(e) => setForm({ ...form, test_id: e.target.value })}>
                  <option value="">Select test</option>
                  {(tests.data || []).map((t) => <option key={t.id} value={t.id}>{t.name} - {formatCurrency(t.price)}</option>)}
                </select>
              </FormField>
              {user.role !== ROLES.DOCTOR && (
                <FormField label="Requesting doctor" required><DoctorSelector value={form.doctor_id} onChange={(v) => setForm({ ...form, doctor_id: v })} /></FormField>
              )}
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Send request</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!testForm} title={testForm?.id ? "Edit test" : "Add test"} onClose={() => setTestForm(null)}>
        {testForm && (
          <form onSubmit={saveTest} noValidate>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <FormField label="Test name" required><input className="input" value={testForm.name} onChange={(e) => setTestForm({ ...testForm, name: e.target.value })} /></FormField>
              <FormField label="Description"><input className="input" value={testForm.description} onChange={(e) => setTestForm({ ...testForm, description: e.target.value })} /></FormField>
              <FormField label="Price (Rs.)"><input className="input" type="number" min="0" step="0.01" value={testForm.price} onChange={(e) => setTestForm({ ...testForm, price: e.target.value })} /></FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setTestForm(null)}>Cancel</Button>
              <Button type="submit">Save test</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
