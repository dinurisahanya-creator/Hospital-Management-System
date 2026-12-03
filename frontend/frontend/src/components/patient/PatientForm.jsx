import { useState } from "react";
import FormField from "../common/FormField.jsx";
import Button from "../common/Button.jsx";

const EMPTY = {
  full_name: "", date_of_birth: "", gender: "", nic: "", phone: "", email: "", address: "",
  blood_group: "", emergency_contact_name: "", emergency_contact_phone: "",
};

export default function PatientForm({ initial, onSubmit, onCancel, submitting }) {
  const [v, setV] = useState({ ...EMPTY, ...(initial || {}) });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!v.full_name.trim()) err.full_name = "Full name is required";
    if (!v.date_of_birth) err.date_of_birth = "Date of birth is required";
    if (v.date_of_birth && v.date_of_birth > new Date().toISOString().slice(0, 10)) err.date_of_birth = "Date of birth cannot be in the future";
    if (v.phone && !/^[0-9+\-\s]{7,20}$/.test(v.phone)) err.phone = "Enter a valid phone number";
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) err.email = "Enter a valid email";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSubmit(v);
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        <FormField label="Full name" required error={errors.full_name} className="full">
          <input className="input" value={v.full_name} onChange={set("full_name")} />
        </FormField>
        <FormField label="Date of birth" required error={errors.date_of_birth}>
          <input className="input" type="date" value={v.date_of_birth} onChange={set("date_of_birth")} />
        </FormField>
        <FormField label="Gender">
          <select value={v.gender || ""} onChange={set("gender")}>
            <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
          </select>
        </FormField>
        <FormField label="NIC / ID number"><input className="input" value={v.nic || ""} onChange={set("nic")} /></FormField>
        <FormField label="Blood group">
          <select value={v.blood_group || ""} onChange={set("blood_group")}>
            <option value="">Unknown</option>
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((b) => <option key={b}>{b}</option>)}
          </select>
        </FormField>
        <FormField label="Phone" error={errors.phone}><input className="input" value={v.phone || ""} onChange={set("phone")} /></FormField>
        <FormField label="Email" error={errors.email}><input className="input" value={v.email || ""} onChange={set("email")} /></FormField>
        <FormField label="Address" className="full"><textarea value={v.address || ""} onChange={set("address")} /></FormField>
        <FormField label="Emergency contact name"><input className="input" value={v.emergency_contact_name || ""} onChange={set("emergency_contact_name")} /></FormField>
        <FormField label="Emergency contact phone"><input className="input" value={v.emergency_contact_phone || ""} onChange={set("emergency_contact_phone")} /></FormField>
      </div>
      <div className="form-actions">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={submitting}>Save patient</Button>
      </div>
    </form>
  );
}
