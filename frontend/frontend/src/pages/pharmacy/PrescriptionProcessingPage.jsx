import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as pharmacyService from "../../services/pharmacyService.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

export default function PrescriptionProcessingPage() {
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);
  const { data, loading, error, reload } = useFetch(() => pharmacyService.prescriptions({ status: "Pending" }), []);

  const act = async (p, fn, msg) => {
    setBusyId(p.id);
    try { await fn(p.id); toast.success(msg); reload(); } catch (e) { toast.error(e); } finally { setBusyId(null); }
  };

  return (
    <>
      <PageHeader title="Dispensing" subtitle="Pending prescriptions waiting at the pharmacy" />
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : data.length === 0 ? (
        <div className="card notice">No pending prescriptions.</div>
      ) : data.map((p) => {
        const short = p.items.some((i) => i.stock_quantity < i.quantity);
        const total = p.items.reduce((s, i) => s + i.quantity * i.unit_price, 0);
        return (
          <section className="card" key={p.id}>
            <div className="card-head">
              <div>
                <h2>Prescription #{p.id} - {p.patient_name} ({p.patient_no})</h2>
                <span className="muted">Dr. {p.doctor_name} &middot; {formatDateTime(p.created_at)}</span>
              </div>
              <div className="row-gap">
                <Button variant="secondary" loading={busyId === p.id} onClick={() => act(p, pharmacyService.cancelPrescription, "Prescription cancelled")}>Cancel</Button>
                <Button loading={busyId === p.id} disabled={short} onClick={() => act(p, pharmacyService.dispense, "Prescription dispensed")}>Dispense</Button>
              </div>
            </div>
            {short && <div className="alert-box">Not enough stock for one or more medicines. Add stock before dispensing.</div>}
            <Table
              columns={[
                { header: "Medicine", key: "medicine_name" }, { header: "Dosage", key: "dosage" }, { header: "Frequency", key: "frequency" },
                { header: "Qty", key: "quantity" },
                { header: "In stock", render: (i) => <span style={{ color: i.stock_quantity < i.quantity ? "var(--danger)" : undefined }}>{i.stock_quantity}</span> },
                { header: "Amount", render: (i) => formatCurrency(i.quantity * i.unit_price) },
              ]}
              rows={p.items}
            />
            <p className="right" style={{ marginBottom: 0 }}>Total: <strong>{formatCurrency(total)}</strong></p>
          </section>
        );
      })}
    </>
  );
}
