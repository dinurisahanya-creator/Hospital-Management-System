import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Button from "../../components/common/Button.jsx";
import FormField from "../../components/common/FormField.jsx";
import { getErrorMessage } from "../../services/api.js";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password) return setError("Enter your username and password");
    setBusy(true);
    setError("");
    try {
      await login(form.username.trim(), form.password);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-side">
        <div className="brand"><div className="brand-mark" aria-hidden="true" /><div><strong>HMS</strong></div></div>
        <div>
          <h1>Every patient, bill and prescription in one place.</h1>
          <ul>
            <li>Registration, appointments and admissions</li>
            <li>Medical records, laboratory and pharmacy</li>
            <li>Invoices, payments and reports</li>
          </ul>
        </div>
        <small>Hospital Management System</small>
      </section>
      <section className="login-form-wrap">
        <form className="login-form" onSubmit={submit} noValidate>
          <div>
            <h2>Staff sign in</h2>
            <p>For hospital staff. Use the account created by your administrator.</p>
          </div>
          {error && <div className="alert-box" role="alert">{error}</div>}
          <FormField label="Username">
            <input className="input" autoFocus autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </FormField>
          <FormField label="Password">
            <input className="input" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </FormField>
          <Button type="submit" loading={busy}>Sign in</Button>
          <p>Are you a patient? <Link to="/portal/login">Open the patient portal</Link></p>
        </form>
      </section>
    </div>
  );
}
