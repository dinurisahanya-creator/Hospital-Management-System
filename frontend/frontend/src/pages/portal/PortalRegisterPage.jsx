import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Button from "../../components/common/Button.jsx";
import FormField from "../../components/common/FormField.jsx";
import * as portalService from "../../services/portalService.js";
import { getErrorMessage } from "../../services/api.js";
import { toISODate } from "../../utils/formatDate.js";

const EMPTY = { full_name: "", date_of_birth: "", gender: "", phone: "", nic: "", email: "", address: "", password: "", confirm: "" };

export default function PortalRegisterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  if (user) return <Navigate to={user.role === "Patient" ? "/portal" : "/"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (v.full_name.trim().length < 2) err.full_name = "Enter your full name";
    if (!v.date_of_birth) err.date_of_birth = "Enter your date of birth";
    else if (v.date_of_birth > toISODate()) err.date_of_birth = "Date of birth cannot be in the future";
    if (!/^[0-9+\-\s]{7,20}$/.test(v.phone)) err.phone = "Enter a valid phone number";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) err.email = "Enter a valid email";
    if (v.password.length < 8 || !/[A-Z]/.test(v.password) || !/\d/.test(v.password)) err.password = "8+ characters, one uppercase letter and one number";
    if (v.password !== v.confirm) err.confirm = "Passwords do not match";
    setErrors(err);
    if (Object.keys(err).length) return;
    setBusy(true);
    setServerError("");
    try {
      const { confirm, ...body } = v;
      await portalService.register(body);
      navigate("/portal/login", { state: { registered: true, email: v.email.trim().toLowerCase() } });
    } catch (e2) { setServerError(getErrorMessage(e2)); } finally { setBusy(false); }
  };

  return (
    <div className="portal-auth">
      <form className="portal-card wide" onSubmit={submit} noValidate>
        <div className="portal-brand"><div className="brand-mark" aria-hidden="true" /><strong>HMS Patient Portal</strong></div>
        <h1>Create your patient account</h1>
        {serverError && <div className="alert-box" role="alert">{serverError}</div>}
        <div className="form-grid">
          <FormField label="Full name" required error={errors.full_name} className="full"><input className="input" value={v.full_name} onChange={set("full_name")} /></FormField>
          <FormField label="Date of birth" required error={errors.date_of_birth}><input className="input" type="date" max={toISODate()} value={v.date_of_birth} onChange={set("date_of_birth")} /></FormField>
          <FormField label="Gender">
            <select value={v.gender} onChange={set("gender")}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select>
          </FormField>
          <FormField label="Phone" required error={errors.phone}><input className="input" value={v.phone} onChange={set("phone")} /></FormField>
          <FormField label="NIC (optional)"><input className="input" value={v.nic} onChange={set("nic")} /></FormField>
          <FormField label="Email (you will sign in with this)" required error={errors.email} className="full"><input className="input" type="email" autoComplete="username" value={v.email} onChange={set("email")} /></FormField>
          <FormField label="Address" className="full"><textarea value={v.address} onChange={set("address")} /></FormField>
          <FormField label="Password" required error={errors.password}><input className="input" type="password" autoComplete="new-password" value={v.password} onChange={set("password")} /></FormField>
          <FormField label="Confirm password" required error={errors.confirm}><input className="input" type="password" autoComplete="new-password" value={v.confirm} onChange={set("confirm")} /></FormField>
        </div>
        <Button type="submit" loading={busy}>Create account</Button>
        <p style={{ margin: 0 }}>Already registered? <Link to="/portal/login">Sign in</Link></p>
      </form>
    </div>
  );
}
