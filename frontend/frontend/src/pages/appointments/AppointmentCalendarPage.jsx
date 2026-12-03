import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import CalendarView from "../../components/appointment/CalendarView.jsx";
import DoctorSelector from "../../components/appointment/DoctorSelector.jsx";
import useFetch from "../../hooks/useFetch.js";
import * as appointmentService from "../../services/appointmentService.js";
import { formatDate, toISODate } from "../../utils/formatDate.js";

export default function AppointmentCalendarPage() {
  const [month, setMonth] = useState(toISODate().slice(0, 7));
  const [doctorId, setDoctorId] = useState("");
  const [selected, setSelected] = useState(toISODate());
  const { data, error } = useFetch(() => appointmentService.calendar(month, doctorId), [month, doctorId]);
  const appts = data || [];
  const dayList = appts.filter((a) => a.appointment_date === selected);

  return (
    <>
      <PageHeader title="Appointment calendar" subtitle="Click a day to see its appointments">
        <DoctorSelector value={doctorId} onChange={setDoctorId} allowAll activeOnly={false} />
        <Link className="btn btn-secondary" to="/appointments" style={{ textDecoration: "none" }}>List view</Link>
      </PageHeader>
      {error && <div className="alert-box">{error}</div>}
      <section className="card">
        <CalendarView month={month} appointments={appts} selected={selected} onMonthChange={setMonth} onSelect={setSelected} />
      </section>
      <section className="card">
        <div className="card-head"><h2>{formatDate(selected)}</h2></div>
        <Table
          columns={[
            { header: "Time", key: "appointment_time", width: 70 },
            { header: "Patient", key: "patient_name" },
            { header: "Doctor", key: "doctor_name" },
            { header: "Reason", key: "reason" },
            { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={dayList}
          empty="No appointments on this day"
        />
      </section>
    </>
  );
}
