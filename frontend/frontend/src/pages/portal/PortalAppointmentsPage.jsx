import { useState } from "react";
import { Link } from "react-router-dom";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as portalService from "../../services/portalService.js";
import { formatDate, toISODate } from "../../utils/formatDate.js";

export default function PortalAppointmentsPage() {
  const toast = useToast();
  const [toCancel, setToCancel] = useState(null);
  const { data, loading, error, reload } = useFetch(() => portalService.appointments(), []);

  const cancel = async () => {
    try { await portalService.cancel(toCancel.id); toast.success("Appointment cancelled"); reload(); } catch (e) { toast.error(e); }
    setToCancel(null);
  };
  const canCancel = (a) => a.status === "Scheduled" && a.appointment_date >= toISODate();

  return (
    <>
      <PageHeader title="My appointments" subtitle="Your upcoming and past visits">
        <Link className="btn btn-primary" to="/portal/book" style={{ textDecoration: "none" }}>Book appointment</Link>
      </PageHeader>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "Date", render: (a) => formatDate(a.appointment_date) },
            { header: "Time", key: "appointment_time", width: 70 },
            { header: "Doctor", render: (a) => `${a.doctor_name}${a.specialization ? " (" + a.specialization + ")" : ""}` },
            { header: "Reason", key: "reason" },
            { header: "Status", render: (a) => <StatusBadge status={a.status} /> },
            { header: "", render: (a) => canCancel(a) ? <Button variant="ghost" size="sm" onClick={() => setToCancel(a)}>Cancel</Button> : null },
          ]}
          rows={data}
          empty="You have no appointments yet"
        />
      )}
      <ConfirmDialog open={!!toCancel} danger confirmLabel="Cancel appointment" onCancel={() => setToCancel(null)} onConfirm={cancel}
        message={toCancel && `Cancel your appointment with ${toCancel.doctor_name} on ${formatDate(toCancel.appointment_date)} at ${toCancel.appointment_time}?`} />
    </>
  );
}
