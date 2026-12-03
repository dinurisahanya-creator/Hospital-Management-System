import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import PatientPicker from "../../components/patient/PatientPicker.jsx";
import DoctorSelector from "../../components/appointment/DoctorSelector.jsx";
import FormField from "../../components/common/FormField.jsx";
import Button from "../../components/common/Button.jsx";
import Loader from "../../components/common/Loader.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import * as appointmentService from "../../services/appointmentService.js";
import * as doctorService from "../../services/doctorService.js";
import { toISODate } from "../../utils/formatDate.js";

export default function BookAppointmentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [patient, setPatient] = useState(location.state?.patient || null);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(toISODate());
  const [slots, setSlots] = useState(null);
  const [time, setTime] = useState("");
  const [manualTime, setManualTime] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTime("");
    if (!doctorId || !date) { setSlots(null); return; }
    let alive = true;
    setSlots(null);
    doctorService.availability(doctorId, date).then((r) => alive && setSlots(r.data.slots)).catch((e) => alive && toast.error(e));
    return () => { alive = false; };
  }, [doctorId, date, toast]);

  const submit = async (e) => {
    e.preventDefault();
    const chosen = time || manualTime;
    if (!patient) return toast.error("Select a patient");
    if (!doctorId) return toast.error("Select a doctor");
    if (!chosen) return toast.error("Choose a time");
    setBusy(true);
    try {
      await appointmentService.book({ patient_id: patient.id, doctor_id: Number(doctorId), appointment_date: date, appointment_time: chosen, reason });
      toast.success("Appointment booked");
      navigate("/appointments");
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Book appointment" subtitle="Pick a patient, a doctor and a free time slot" />
      <form className="card" onSubmit={submit}>
        <div className="form-grid">
          <FormField label="Patient" required className="full"><PatientPicker value={patient} onChange={setPatient} /></FormField>
          <FormField label="Doctor" required><DoctorSelector value={doctorId} onChange={setDoctorId} /></FormField>
          <FormField label="Date" required><input className="input" type="date" min={toISODate()} value={date} onChange={(e) => setDate(e.target.value)} /></FormField>
          <div className="full">
            <p style={{ margin: "0 0 6px", fontWeight: 600, fontSize: 13 }}>Time *</p>
            {!doctorId ? <p className="muted" style={{ margin: 0 }}>Select a doctor to see free slots.</p> : slots === null ? <Loader /> : slots.length > 0 ? (
              <div className="slots">
                {slots.map((s) => <button type="button" key={s} className={"slot" + (time === s ? " selected" : "")} onClick={() => setTime(s)}>{s}</button>)}
              </div>
            ) : (
              <div>
                <p className="muted" style={{ marginTop: 0 }}>No scheduled slots for this day. If the doctor has no weekly schedule, enter a time manually.</p>
                <input className="input" style={{ maxWidth: 160 }} type="time" value={manualTime} onChange={(e) => setManualTime(e.target.value)} aria-label="Manual time" />
              </div>
            )}
          </div>
          <FormField label="Reason for visit" className="full"><textarea value={reason} onChange={(e) => setReason(e.target.value)} /></FormField>
        </div>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => navigate("/appointments")}>Cancel</Button>
          <Button type="submit" loading={busy}>Book appointment</Button>
        </div>
      </form>
    </>
  );
}
