import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import FormField from "../../components/common/FormField.jsx";
import Button from "../../components/common/Button.jsx";
import Loader from "../../components/common/Loader.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as portalService from "../../services/portalService.js";
import { formatDateTime } from "../../utils/formatDate.js";

export default function PortalMessagesPage() {
  const toast = useToast();
  const [form, setForm] = useState({ subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useFetch(() => portalService.messages(), []);

  const send = async (e) => {
    e.preventDefault();
    if (form.subject.trim().length < 3) return toast.error("Enter a subject");
    if (form.message.trim().length < 5) return toast.error("Write your message");
    setBusy(true);
    try {
      await portalService.sendMessage(form);
      toast.success("Message sent to the hospital");
      setForm({ subject: "", message: "" });
      reload();
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Messages" subtitle="Ask the hospital a question. Staff reply here." />
      <form className="card" onSubmit={send}>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
          <FormField label="Subject" required><input className="input" maxLength={150} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></FormField>
          <FormField label="Message" required><textarea value={form.message} maxLength={2000} onChange={(e) => setForm({ ...form, message: e.target.value })} /></FormField>
        </div>
        <div className="form-actions"><Button type="submit" loading={busy}>Send message</Button></div>
        <p className="muted" style={{ margin: 0 }}>For emergencies, call the hospital or visit the emergency department. Do not use this form.</p>
      </form>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : data.map((m) => (
        <section className="card" key={m.id}>
          <div className="card-head"><h3>{m.subject}</h3><StatusBadge status={m.status} /></div>
          <p style={{ margin: "0 0 4px" }}>{m.message}</p>
          <small className="muted">Sent {formatDateTime(m.created_at)}</small>
          {m.reply && (
            <div className="reply-box">
              <strong>Hospital reply</strong> <small className="muted">{formatDateTime(m.replied_at)}</small>
              <p style={{ margin: "4px 0 0" }}>{m.reply}</p>
            </div>
          )}
        </section>
      ))}
    </>
  );
}
