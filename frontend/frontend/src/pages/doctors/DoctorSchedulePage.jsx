import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import FormField from "../../components/common/FormField.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as doctorService from "../../services/doctorService.js";
import { DAYS } from "../../utils/constants.js";
import { formatTime } from "../../utils/formatDate.js";

export default function DoctorSchedulePage() {
  const { id } = useParams();
  const toast = useToast();
  const isAdmin = useAuth().hasRole();
  const [form, setForm] = useState({ day_of_week: 1, start_time: "09:00", end_time: "13:00", slot_minutes: 15 });
  const doctor = useFetch(() => doctorService.getOne(id), [id]);
  const schedule = useFetch(() => doctorService.schedule(id), [id]);

  const add = async (e) => {
    e.preventDefault();
    if (form.end_time <= form.start_time) return toast.error("End time must be after start time");
    try {
      await doctorService.addSchedule(id, { ...form, day_of_week: Number(form.day_of_week), slot_minutes: Number(form.slot_minutes) });
      toast.success("Schedule added");
      schedule.reload();
    } catch (err) { toast.error(err); }
  };
  const remove = async (row) => {
    try { await doctorService.removeSchedule(row.id); schedule.reload(); } catch (err) { toast.error(err); }
  };

  if (doctor.loading || schedule.loading) return <Loader />;
  if (doctor.error) return <div className="alert-box">{doctor.error}</div>;

  return (
    <>
      <PageHeader title={`${doctor.data.full_name} - weekly schedule`} subtitle={doctor.data.specialization}>
        <Link to="/doctors">Back to doctors</Link>
      </PageHeader>
      <Table
        columns={[
          { header: "Day", render: (r) => DAYS[r.day_of_week] },
          { header: "From", render: (r) => formatTime(r.start_time) },
          { header: "To", render: (r) => formatTime(r.end_time) },
          { header: "Slot length", render: (r) => `${r.slot_minutes} min` },
          ...(isAdmin ? [{ header: "", render: (r) => <Button variant="ghost" size="sm" onClick={() => remove(r)}>Remove</Button> }] : []),
        ]}
        rows={[...(schedule.data || [])].sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time))}
        empty="No schedule set. Appointments can be booked at any time until a schedule is added."
      />
      {isAdmin && (
        <form className="card" onSubmit={add}>
          <h2 style={{ marginBottom: 12 }}>Add working hours</h2>
          <div className="form-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            <FormField label="Day">
              <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}>
                {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </select>
            </FormField>
            <FormField label="From"><input className="input" type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} /></FormField>
            <FormField label="To"><input className="input" type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} /></FormField>
            <FormField label="Slot (minutes)"><input className="input" type="number" min="5" max="120" value={form.slot_minutes} onChange={(e) => setForm({ ...form, slot_minutes: e.target.value })} /></FormField>
          </div>
          <div className="form-actions"><Button type="submit">Add hours</Button></div>
        </form>
      )}
    </>
  );
}
