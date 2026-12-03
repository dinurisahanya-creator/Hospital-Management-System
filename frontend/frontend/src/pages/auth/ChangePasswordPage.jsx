import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import FormField from "../../components/common/FormField.jsx";
import Button from "../../components/common/Button.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import * as authService from "../../services/authService.js";

export default function ChangePasswordPage() {
  const toast = useToast();
  const [v, setV] = useState({ current: "", next: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (v.next.length < 8 || !/[A-Z]/.test(v.next) || !/\d/.test(v.next))
      return toast.error("New password needs 8+ characters, an uppercase letter and a number");
    if (v.next !== v.confirm) return toast.error("New password and confirmation do not match");
    setBusy(true);
    try {
      await authService.changePassword(v.current, v.next);
      toast.success("Password changed");
      setV({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Change password" />
      <form className="card" style={{ maxWidth: 420 }} onSubmit={submit}>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
          <FormField label="Current password"><input className="input" type="password" value={v.current} onChange={set("current")} /></FormField>
          <FormField label="New password"><input className="input" type="password" value={v.next} onChange={set("next")} /></FormField>
          <FormField label="Confirm new password"><input className="input" type="password" value={v.confirm} onChange={set("confirm")} /></FormField>
        </div>
        <div className="form-actions"><Button type="submit" loading={busy}>Update password</Button></div>
      </form>
    </>
  );
}
