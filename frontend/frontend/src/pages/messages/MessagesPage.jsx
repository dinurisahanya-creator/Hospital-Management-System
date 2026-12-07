import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as messageService from "../../services/messageService.js";
import { formatDateTime } from "../../utils/formatDate.js";

export default function MessagesPage() {
  const toast = useToast();
  const [status, setStatus] = useState("New");
  const [open, setOpen] = useState(null); // { message, reply }
  const { data, loading, error, reload } = useFetch(() => messageService.list({ status }), [status]);

  const send = async (e) => {
    e.preventDefault();
    if (open.reply.trim().length < 2) return toast.error("Write a reply");
    try {
      await messageService.reply(open.message.id, open.reply.trim());
      toast.success("Reply sent. The patient will see it in the portal.");
      setOpen(null);
      reload();
    } catch (err) { toast.error(err); }
  };

  const close = async (m) => {
    try { await messageService.close(m.id); toast.success("Message closed"); reload(); } catch (e) { toast.error(e); }
  };

  return (
    <>
      <PageHeader title="Patient messages" subtitle="Questions sent by patients from the patient portal" />
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="New">Waiting for reply</option><option value="Replied">Replied</option><option value="Closed">Closed</option><option value="">All</option>
        </select>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "Received", render: (m) => formatDateTime(m.created_at) },
            { header: "Patient", render: (m) => `${m.patient_name} (${m.patient_no})` },
            { header: "Phone", key: "phone" },
            { header: "Subject", key: "subject" },
            { header: "Status", render: (m) => <StatusBadge status={m.status} /> },
            { header: "", render: (m) => (
              <div className="row-gap">
                <Button variant="ghost" size="sm" onClick={() => setOpen({ message: m, reply: m.reply || "" })}>{m.status === "New" ? "Read & reply" : "View"}</Button>
                {m.status !== "Closed" && <Button variant="ghost" size="sm" onClick={() => close(m)}>Close</Button>}
              </div>
            ) },
          ]}
          rows={data}
          empty="No messages"
        />
      )}
      <Modal open={!!open} title={open ? open.message.subject : ""} onClose={() => setOpen(null)}>
        {open && (
          <form onSubmit={send} noValidate>
            <p style={{ marginTop: 0 }}><strong>{open.message.patient_name}</strong> <span className="muted">({open.message.patient_no}, {open.message.phone || "no phone"})</span></p>
            <div className="reply-box" style={{ marginTop: 0 }}>{open.message.message}</div>
            {open.message.replied_by_name && <p className="muted">Replied by {open.message.replied_by_name} on {formatDateTime(open.message.replied_at)}</p>}
            <FormField label="Your reply" required><textarea style={{ minHeight: 120 }} value={open.reply} onChange={(e) => setOpen({ ...open, reply: e.target.value })} /></FormField>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setOpen(null)}>Close window</Button>
              <Button type="submit">{open.message.status === "Replied" ? "Update reply" : "Send reply"}</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}