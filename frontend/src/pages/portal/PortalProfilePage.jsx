import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import FormField from "../../components/common/FormField.jsx";
import Button from "../../components/common/Button.jsx";
import Loader from "../../components/common/Loader.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as portalService from "../../services/portalService.js";
import * as authService from "../../services/authService.js";
import { formatDate } from "../../utils/formatDate.js";

export default function PortalProfilePage() {
  const toast = useToast();
  const { data, loading, error } = useFetch(() => portalService.profile(), []);
  const [v, setV] = useState(null);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) setV({ phone: data.phone || "", address: data.address || "", emergency_contact_name: data.emergency_contact_name || "", emergency_contact_phone: data.emergency_contact_phone || "" });
  }, [data]);

  const save = async (e) => {
    e.preventDefault();
    if (!/^[0-9+\-\s]{7,20}$/.test(v.phone)) return toast.error("Enter a valid phone number");
    setBusy(true);
    try { await portalService.updateProfile(v); toast.success("Profile updated"); } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.next.length < 8 || !/[A-Z]/.test(pw.next) || !/\d/.test(pw.next)) return toast.error("New password needs 8+ characters, an uppercase letter and a number");
    if (pw.next !== pw.confirm) return toast.error("New password and confirmation do not match");
    try { await authService.changePassword(pw.current, pw.next); toast.success("Password changed"); setPw({ current: "", next: "", confirm: "" }); } catch (err) { toast.error(err); }
  };

  if (loading || !v) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;

  return (
    <>
      <PageHeader title="My profile" subtitle={`Patient number ${data.patient_no}`} />
      <div className="grid-2">
        <form className="card" onSubmit={save}>
          <h2 style={{ marginBottom: 12 }}>Details</h2>
          <dl className="kv" style={{ marginBottom: 14 }}>
            <dt>Name</dt><dd>{data.full_name}</dd>
            <dt>Date of birth</dt><dd>{formatDate(data.date_of_birth)}</dd>
            <dt>Email</dt><dd>{data.email}</dd>
          </dl>
          <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
            <FormField label="Phone"><input className="input" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></FormField>
            <FormField label="Address"><textarea value={v.address} onChange={(e) => setV({ ...v, address: e.target.value })} /></FormField>
            <FormField label="Emergency contact name"><input className="input" value={v.emergency_contact_name} onChange={(e) => setV({ ...v, emergency_contact_name: e.target.value })} /></FormField>
            <FormField label="Emergency contact phone"><input className="input" value={v.emergency_contact_phone} onChange={(e) => setV({ ...v, emergency_contact_phone: e.target.value })} /></FormField>
          </div>
          <div className="form-actions"><Button type="submit" loading={busy}>Save changes</Button></div>
        </form>
        <form className="card" onSubmit={changePassword}>
          <h2 style={{ marginBottom: 12 }}>Change password</h2>
          <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
            <FormField label="Current password"><input className="input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></FormField>
            <FormField label="New password"><input className="input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></FormField>
            <FormField label="Confirm new password"><input className="input" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></FormField>
          </div>
          <div className="form-actions"><Button type="submit">Update password</Button></div>
        </form>
      </div>
    </>
  );
}
