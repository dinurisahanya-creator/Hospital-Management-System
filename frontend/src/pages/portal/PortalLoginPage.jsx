import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Button from "../../components/common/Button.jsx";
import FormField from "../../components/common/FormField.jsx";
import { getErrorMessage } from "../../services/api.js";

export default function PortalLoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === "Patient" ? "/portal" : "/"} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) return setError("Enter your email and password");
    setBusy(true);
    setError("");
    try {
      await login(form.email.trim(), form.password, true);
      navigate(location.state?.from?.pathname || "/portal", { replace: true });
    } catch (err) { setError(getErrorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <div className="portal-auth">
      <form className="portal-card" onSubmit={submit} noValidate>
        <div className="portal-brand"><div className="brand-mark" aria-hidden="true" /><strong>HMS Patient Portal</strong></div>
        <h1>Sign in</h1>
        <p className="muted" style={{ margin: 0 }}>Book appointments, see your records and message the hospital.</p>
        {location.state?.registered && <div className="ok-box" role="status">Account created. Please sign in.</div>}
        {error && <div className="alert-box" role="alert">{error}</div>}
        <FormField label="Email"><input className="input" type="email" autoFocus autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
        <FormField label="Password"><input className="input" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></FormField>
        <Button type="submit" loading={busy}>Sign in</Button>
        <p style={{ margin: 0 }}>New here? <Link to="/portal/register">Create a patient account</Link></p>
        <p style={{ margin: 0 }} className="muted">Hospital staff? <Link to="/login">Use the staff login</Link></p>
      </form>
    </div>
  );
}
