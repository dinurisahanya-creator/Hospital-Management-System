import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import FormField from "../../components/common/FormField.jsx";
import DoctorSelector from "../../components/appointment/DoctorSelector.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as appointmentService from "../../services/appointmentService.js";
import * as doctorService from "../../services/doctorService.js";
import { formatDate, toISODate } from "../../utils/formatDate.js";
import { ROLES } from "../../utils/constants.js";

const LIMIT = 15;

export default function AppointmentListPage() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const canManage = hasRole(ROLES.RECEPTIONIST);
  const canComplete = hasRole(ROLES.RECEPTIONIST, ROLES.DOCTOR);
  const [filters, setFilters] = useState({ date: toISODate(), doctor_id: "", status: "" });
  const [page, setPage] = useState(1);
  const [cancelRow, setCancelRow] = useState(null);
  const [resched, setResched] = useState(null); // { row, date, time }
  const [slots, setSlots] = useState(null);
  const { data, meta, loading, error, reload } = useFetch(() => appointmentService.list({ ...filters, page, limit: LIMIT }), [filters, page]);

  const setFilter = (k, v) => { setFilters({ ...filters, [k]: v }); setPage(1); };

  const act = async (fn, okMsg) => {
    try { await fn(); toast.success(okMsg); reload(); } catch (e) { toast.error(e); }
  };

  const openResched = (row) => { setResched({ row, date: row.appointment_date, time: "" }); setSlots(null); loadSlots(row.doctor_id, row.appointment_date); };
  const loadSlots = async (doctorId, date) => {
    try { const r = await doctorService.availability(doctorId, date); setSlots(r.data.slots); } catch (e) { toast.error(e); }
  };
  const confirmResched = async () => {
    if (!resched.time) return toast.error("Pick a new time slot");
    await act(() => appointmentService.reschedule(resched.row.id, resched.date, resched.time), "Appointment rescheduled");
    setResched(null);
  };

  const columns = [
    { header: "Date", render: (r) => formatDate(r.appointment_date) },
    { header: "Time", key: "appointment_time", width: 70 },
    { header: "Patient", render: (r) => <span><Link to={`/patients/${r.patient_id}`}>{r.patient_name}</Link>{r.booked_online && <> <span className="badge badge-online">Online</span></>}</span> },
    { header: "Doctor", key: "doctor_name" },
    { header: "Reason", key: "reason" },
    { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { header: "", render: (r) => r.status !== "Scheduled" ? null : (
      <div className="row-gap">
        {canComplete && <Button variant="ghost" size="sm" onClick={() => act(() => appointmentService.setStatus(r.id, "Completed"), "Marked completed")}>Complete</Button>}
        {canComplete && <Button variant="ghost" size="sm" onClick={() => act(() => appointmentService.setStatus(r.id, "No-Show"), "Marked no-show")}>No-show</Button>}
        {canManage && <Button variant="ghost" size="sm" onClick={() => openResched(r)}>Reschedule</Button>}
        {canManage && <Button variant="ghost" size="sm" onClick={() => setCancelRow(r)}>Cancel</Button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Appointments" subtitle="Track bookings and their status">
        <Link className="btn btn-secondary" to="/appointments/calendar" style={{ textDecoration: "none" }}>Calendar view</Link>
        {canManage && <Link className="btn btn-primary" to="/appointments/new" style={{ textDecoration: "none" }}>Book appointment</Link>}
      </PageHeader>
      <div className="filters">
        <input className="input" type="date" value={filters.date} onChange={(e) => setFilter("date", e.target.value)} aria-label="Date" />
        <DoctorSelector value={filters.doctor_id} onChange={(v) => setFilter("doctor_id", v)} allowAll activeOnly={false} />
        <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          {["Scheduled", "Completed", "Cancelled", "No-Show"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <Button variant="secondary" size="sm" onClick={() => { setFilters({ date: "", doctor_id: "", status: "" }); setPage(1); }}>Show all dates</Button>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <>
          <Table columns={columns} rows={data} empty="No appointments match these filters" />
          <Pagination page={page} limit={LIMIT} total={meta?.total || 0} onChange={setPage} />
        </>
      )}

      <ConfirmDialog open={!!cancelRow} danger confirmLabel="Cancel appointment" onCancel={() => setCancelRow(null)}
        message={cancelRow && `Cancel ${cancelRow.patient_name}'s appointment on ${formatDate(cancelRow.appointment_date)} at ${cancelRow.appointment_time}?`}
        onConfirm={async () => { await act(() => appointmentService.cancel(cancelRow.id), "Appointment cancelled"); setCancelRow(null); }} />

      <Modal open={!!resched} title="Reschedule appointment" onClose={() => setResched(null)}
        footer={<><Button variant="secondary" onClick={() => setResched(null)}>Close</Button><Button onClick={confirmResched}>Save new time</Button></>}>
        {resched && (
          <>
            <p style={{ marginTop: 0 }}>{resched.row.patient_name} with {resched.row.doctor_name}</p>
            <FormField label="New date">
              <input className="input" type="date" min={toISODate()} value={resched.date}
                onChange={(e) => { setResched({ ...resched, date: e.target.value, time: "" }); loadSlots(resched.row.doctor_id, e.target.value); }} />
            </FormField>
            <p style={{ marginBottom: 6, fontWeight: 600 }}>Available times</p>
            {slots === null ? <Loader /> : slots.length === 0 ? <p className="muted">No free slots on this day.</p> : (
              <div className="slots">
                {slots.map((s) => <button type="button" key={s} className={"slot" + (resched.time === s ? " selected" : "")} onClick={() => setResched({ ...resched, time: s })}>{s}</button>)}
              </div>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
