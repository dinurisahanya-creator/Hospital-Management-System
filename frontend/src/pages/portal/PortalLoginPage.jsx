import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Button from "../../components/common/Button.jsx";
import Icon from "../../components/common/Icon.jsx";
import { getErrorMessage } from "../../services/api.js";

export default function PortalLoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [show, setShow] = useState(false);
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
    <div className="auth-split">
      <section className="auth-art patient">
        <div className="brand-lockup"><span className="brand-mark" aria-hidden="true" /><strong>HMS Patient Portal</strong></div>
        <div className="auth-copy">
          <h1>Your visits, results and bills in one place.</h1>
          <p>Book a doctor, check your lab results and ask the hospital a question without a phone call.</p>
          <ul className="auth-points">
            <li><span className="dot"><Icon name="calendar" size={20} /></span><span>Pick a doctor and a free time</span></li>
            <li><span className="dot"><Icon name="record" size={20} /></span><span>See your records, medicines and lab results</span></li>
            <li><span className="dot"><Icon name="chat" size={20} /></span><span>Message the hospital and read the reply here</span></li>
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
            <h2>Sign in</h2>
            <p className="muted">Use the email and password you registered with.</p>
          </div>
          {location.state?.registered && <div className="ok-box" role="status">Account created. Please sign in.</div>}
          {error && <div className="alert-box" role="alert" style={{ marginBottom: 0 }}>{error}</div>}
          <label className="field">
            <span>Email</span>
            <div className="input-wrap">
              <Icon name="mail" />
              <input className="input" type="email" autoFocus autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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
          <p className="auth-alt">New here? <Link to="/portal/register">Create a patient account</Link></p>
          <p className="auth-alt">Hospital staff? <Link to="/login">Use the staff sign in</Link></p>
        </form>
      </section>
    </div>
  );
}
