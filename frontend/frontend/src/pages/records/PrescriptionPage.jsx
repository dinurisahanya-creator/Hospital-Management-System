import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as pharmacyService from "../../services/pharmacyService.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { ROLES } from "../../utils/constants.js";

export default function PrescriptionPage() {
  const toast = useToast();
  const canCancel = useAuth().hasRole(ROLES.DOCTOR);
  const [status, setStatus] = useState("");
  const { data, loading, error, reload } = useFetch(() => pharmacyService.prescriptions({ status }), [status]);

  const cancel = async (p) => {
    try { await pharmacyService.cancelPrescription(p.id); toast.success("Prescription cancelled"); reload(); } catch (e) { toast.error(e); }
  };

  return (
    <>
      <PageHeader title="Prescriptions" subtitle="Track what has been prescribed and dispensed" />
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option><option>Pending</option><option>Dispensed</option><option>Cancelled</option>
        </select>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "No", render: (p) => `#${p.id}`, width: 60 },
            { header: "Created", render: (p) => formatDateTime(p.created_at) },
            { header: "Patient", render: (p) => `${p.patient_name} (${p.patient_no})` },
            { header: "Doctor", key: "doctor_name" },
            { header: "Medicines", render: (p) => p.items.map((i) => `${i.medicine_name} x${i.quantity}`).join(", ") || "-" },
            { header: "Status", render: (p) => <StatusBadge status={p.status} /> },
            { header: "", render: (p) => p.status === "Pending" && canCancel ? <Button variant="ghost" size="sm" onClick={() => cancel(p)}>Cancel</Button> : null },
          ]}
          rows={data}
          empty="No prescriptions found"
        />
      )}
    </>
  );
}
