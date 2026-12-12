import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Button from "../../components/common/Button.jsx";
import Icon from "../../components/common/Icon.jsx";
import { getErrorMessage } from "../../services/api.js";

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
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
    <div className="auth-split">
      <section className="auth-art">
        <div className="brand-lockup"><span className="brand-mark" aria-hidden="true" /><strong>HMS</strong></div>
        <div className="auth-copy">
          <h1>One record, from front desk to pharmacy.</h1>
          <p>Registration, appointments, wards, laboratory, pharmacy and billing all work from the same patient file.</p>
          <ul className="auth-points">
            <li><span className="dot"><Icon name="patients" size={20} /></span><span>Register patients and book visits in seconds</span></li>
            <li><span className="dot"><Icon name="record" size={20} /></span><span>Doctors, lab and pharmacy see the same record</span></li>
            <li><span className="dot"><Icon name="invoice" size={20} /></span><span>Invoices are built from what was actually done</span></li>
          </ul>
        </div>
        <svg className="ecg" viewBox="0 0 1000 200" aria-hidden="true">
          <path pathLength="1" d="M0 110 H260 L290 110 L315 40 L350 170 L380 110 H520 L545 110 L570 75 L595 135 L620 110 H1000" />
        </svg>
        <small>Hospital Management System</small>
      </section>

      <section className="auth-form-side">
        <form className="auth-form" onSubmit={submit} noValidate>
          <div>
            <h2>Welcome back</h2>
            <p className="muted">Staff sign in. Use the account your administrator created for you.</p>
          </div>
          {error && <div className="alert-box" role="alert" style={{ marginBottom: 0 }}>{error}</div>}
          <label className="field">
            <span>Username</span>
            <div className="input-wrap">
              <Icon name="user" />
              <input className="input" autoFocus autoComplete="username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
          </label>
          <label className="field">
            <span>Password</span>
            <div className="input-wrap has-toggle">
              <Icon name="lock" />
              <input className="input" type={show ? "text" : "password"} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
                <Icon name={show ? "eyeOff" : "eye"} />
              </button>
            </div>
          </label>
          <Button type="submit" className="btn-block" loading={busy}>Sign in</Button>
          <p className="auth-alt">Are you a patient? <Link to="/portal/login">Open the patient portal</Link></p>
        </form>
      </section>
    </div>
  );
}
