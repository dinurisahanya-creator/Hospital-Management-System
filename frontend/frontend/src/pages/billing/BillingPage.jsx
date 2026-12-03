import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PatientPicker from "../../components/patient/PatientPicker.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as billingService from "../../services/billingService.js";
import * as appointmentService from "../../services/appointmentService.js";
import { formatDate } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

const LIMIT = 15;

export default function BillingPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [options, setOptions] = useState({ appointments: [], admissions: [] });
  const [busy, setBusy] = useState(false);
  const { data, meta, loading, error } = useFetch(() => billingService.list({ status, page, limit: LIMIT }), [status, page]);

  useEffect(() => {
    if (!form?.patient) { setOptions({ appointments: [], admissions: [] }); return; }
    let alive = true;
    Promise.all([
      appointmentService.list({ patient_id: form.patient.id, limit: 20 }),
      appointmentService.admissions({ patient_id: form.patient.id, status: "Discharged" }),
    ]).then(([a, d]) => alive && setOptions({ appointments: a.data.filter((x) => x.status !== "Cancelled"), admissions: d.data }))
      .catch(() => alive && setOptions({ appointments: [], admissions: [] }));
    return () => { alive = false; };
  }, [form?.patient]);

  const generate = async (e) => {
    e.preventDefault();
    if (!form.patient) return toast.error("Select a patient");
    setBusy(true);
    try {
      const res = await billingService.generate({
        patient_id: form.patient.id,
        appointment_id: form.appointment_id ? Number(form.appointment_id) : undefined,
        admission_id: form.admission_id ? Number(form.admission_id) : undefined,
      });
      toast.success(`Invoice ${res.data.bill_no} generated`);
      navigate(`/billing/${res.data.id}`);
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  const columns = [
    { header: "Invoice", render: (b) => <Link to={`/billing/${b.id}`}>{b.bill_no}</Link> },
    { header: "Date", render: (b) => formatDate(b.created_at) },
    { header: "Patient", render: (b) => `${b.patient_name} (${b.patient_no})` },
    { header: "Total", render: (b) => formatCurrency(b.total_amount) },
    { header: "Paid", render: (b) => formatCurrency(b.paid_amount) },
    { header: "Balance", render: (b) => formatCurrency(b.total_amount - b.paid_amount) },
    { header: "Status", render: (b) => <StatusBadge status={b.status} /> },
  ];

  return (
    <>
      <PageHeader title="Invoices" subtitle="Consultation, laboratory, pharmacy and admission charges">
        <Link className="btn btn-secondary" to="/billing/payments" style={{ textDecoration: "none" }}>Payments</Link>
        <Button onClick={() => setForm({ patient: null, appointment_id: "", admission_id: "" })}>Generate invoice</Button>
      </PageHeader>
      <div className="filters">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
          <option value="">All statuses</option><option>Pending</option><option>Partial</option><option>Paid</option>
        </select>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <>
          <Table columns={columns} rows={data} empty="No invoices yet" onRowClick={(b) => navigate(`/billing/${b.id}`)} />
          <Pagination page={page} limit={LIMIT} total={meta?.total || 0} onChange={setPage} />
        </>
      )}

      <Modal open={!!form} title="Generate invoice" onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={generate} noValidate>
            <p style={{ marginTop: 0 }} className="muted">
              The invoice collects everything not yet billed for the patient: lab tests, dispensed medicines, and the consultation or admission you select below.
            </p>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <FormField label="Patient" required><PatientPicker value={form.patient} onChange={(p) => setForm({ ...form, patient: p, appointment_id: "", admission_id: "" })} /></FormField>
              <FormField label="Consultation (appointment)">
                <select value={form.appointment_id} onChange={(e) => setForm({ ...form, appointment_id: e.target.value })} disabled={!form.patient}>
                  <option value="">Not included</option>
                  {options.appointments.map((a) => <option key={a.id} value={a.id}>{formatDate(a.appointment_date)} {a.appointment_time} - {a.doctor_name} ({a.status})</option>)}
                </select>
              </FormField>
              <FormField label="Admission (discharged)">
                <select value={form.admission_id} onChange={(e) => setForm({ ...form, admission_id: e.target.value })} disabled={!form.patient}>
                  <option value="">Not included</option>
                  {options.admissions.map((a) => <option key={a.id} value={a.id}>{formatDate(a.admit_date)} - {formatDate(a.discharge_date)} {a.ward || ""}</option>)}
                </select>
              </FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Generate invoice</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
