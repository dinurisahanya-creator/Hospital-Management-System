import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import FormField from "../../components/common/FormField.jsx";
import Button from "../../components/common/Button.jsx";
import Loader from "../../components/common/Loader.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as portalService from "../../services/portalService.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { toISODate } from "../../utils/formatDate.js";

export default function PortalBookPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const doctors = useFetch(() => portalService.doctors(), []);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(toISODate());
  const [slots, setSlots] = useState(null);
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setTime("");
    if (!doctorId || !date) { setSlots(null); return; }
    let alive = true;
    setSlots(null);
    portalService.availability(doctorId, date).then((r) => alive && setSlots(r.data.slots)).catch((e) => alive && toast.error(e));
    return () => { alive = false; };
  }, [doctorId, date, toast]);

  const doctor = (doctors.data || []).find((d) => String(d.id) === String(doctorId));

  const submit = async (e) => {
    e.preventDefault();
    if (!doctorId) return toast.error("Choose a doctor");
    if (!time) return toast.error("Choose a time slot");
    setBusy(true);
    try {
      await portalService.book({ doctor_id: Number(doctorId), appointment_date: date, appointment_time: time, reason });
      toast.success("Appointment booked. The hospital can now see it.");
      navigate("/portal");
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  if (doctors.loading) return <Loader />;

  return (
    <>
      <PageHeader title="Book an appointment" subtitle="Choose a doctor, a day and a free time" />
      <form className="card" onSubmit={submit}>
        <div className="form-grid">
          <FormField label="Doctor" required>
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
              <option value="">Select doctor</option>
              {(doctors.data || []).map((d) => <option key={d.id} value={d.id}>{d.full_name}{d.specialization ? ` - ${d.specialization}` : ""}</option>)}
            </select>
          </FormField>
          <FormField label="Date" required><input className="input" type="date" min={toISODate()} value={date} onChange={(e) => setDate(e.target.value)} /></FormField>
          {doctor && <p className="muted full" style={{ margin: 0 }}>Consultation fee: {formatCurrency(doctor.consultation_fee)} (paid at the hospital)</p>}
          <div className="full">
            <p style={{ margin: "0 0 6px", fontWeight: 600, fontSize: 13 }}>Available times *</p>
            {!doctorId ? <p className="muted" style={{ margin: 0 }}>Choose a doctor to see free times.</p>
              : slots === null ? <Loader />
              : slots.length === 0 ? <p className="muted" style={{ margin: 0 }}>No free times on this day. Try another date.</p>
              : <div className="slots">{slots.map((s) => <button type="button" key={s} className={"slot" + (time === s ? " selected" : "")} onClick={() => setTime(s)}>{s}</button>)}</div>}
          </div>
          <FormField label="Reason for visit" className="full"><textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Describe your symptoms or the reason for the visit" /></FormField>
        </div>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => navigate("/portal")}>Cancel</Button>
          <Button type="submit" loading={busy}>Book appointment</Button>
        </div>
      </form>
    </>
  );
}
