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
import * as labService from "../../services/labService.js";
import { formatDateTime } from "../../utils/formatDate.js";

export default function LabResultEntryPage() {
  const toast = useToast();
  const [status, setStatus] = useState("Sample Collected");
  const [entry, setEntry] = useState(null); // { request, result }
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useFetch(() => labService.requests({ status }), [status]);

  const collect = async (r) => {
    try { await labService.collectSample(r.id); toast.success("Sample collection recorded"); reload(); } catch (e) { toast.error(e); }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!entry.result.trim()) return toast.error("Enter the result");
    setBusy(true);
    try {
      await labService.enterResult(entry.request.id, entry.result.trim());
      toast.success("Result saved. The report is ready.");
      setEntry(null);
      reload();
    } catch (err) { toast.error(err); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Result entry" subtitle="Collect samples and record test results" />
      <div className="filters">
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option>Requested</option><option>Sample Collected</option>
        </select>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "No", render: (r) => `#${r.id}`, width: 60 },
            { header: "Patient", render: (r) => `${r.patient_name} (${r.patient_no})` },
            { header: "Test", key: "test_name" },
            { header: "Requested", render: (r) => formatDateTime(r.requested_at) },
            { header: "Sample collected", render: (r) => formatDateTime(r.sample_collected_at) },
            { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
            { header: "", render: (r) => r.status === "Requested"
              ? <Button variant="ghost" size="sm" onClick={() => collect(r)}>Collect sample</Button>
              : <Button size="sm" onClick={() => setEntry({ request: r, result: "" })}>Enter result</Button> },
          ]}
          rows={data}
          empty={status === "Requested" ? "No samples waiting for collection" : "No samples waiting for a result"}
        />
      )}
      <Modal open={!!entry} title={entry ? `Result - ${entry.request.test_name}` : ""} onClose={() => setEntry(null)}>
        {entry && (
          <form onSubmit={save} noValidate>
            <p style={{ marginTop: 0 }}>{entry.request.patient_name} ({entry.request.patient_no})</p>
            <FormField label="Result" required><textarea style={{ minHeight: 140 }} value={entry.result} onChange={(e) => setEntry({ ...entry, result: e.target.value })} /></FormField>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setEntry(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Save result</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
