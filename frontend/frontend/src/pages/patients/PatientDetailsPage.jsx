import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Table from "../../components/common/Table.jsx";
import PatientHistory from "../../components/patient/PatientHistory.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as patientService from "../../services/patientService.js";
import { calcAge, formatDate, formatDateTime } from "../../utils/formatDate.js";
import { ROLES } from "../../utils/constants.js";

export default function PatientDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { hasRole } = useAuth();
  const [tab, setTab] = useState("overview");
  const [docType, setDocType] = useState("");
  const fileRef = useRef(null);

  const canHistory = hasRole(ROLES.DOCTOR, ROLES.NURSE);
  const canDocs = hasRole(ROLES.DOCTOR, ROLES.NURSE, ROLES.RECEPTIONIST);
  const canEdit = hasRole(ROLES.RECEPTIONIST, ROLES.NURSE);

  const patient = useFetch(() => patientService.getOne(id), [id]);
  const history = useFetch(() => (canHistory ? patientService.history(id) : Promise.resolve({ data: null })), [id]);
  const docs = useFetch(() => (canDocs ? patientService.documents(id) : Promise.resolve({ data: [] })), [id]);

  const upload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return toast.error("Choose a file first");
    try {
      await patientService.uploadDocument(id, file, docType);
      toast.success("Document uploaded");
      fileRef.current.value = "";
      setDocType("");
      docs.reload();
    } catch (e) { toast.error(e); }
  };

  const removeDoc = async (doc) => {
    try { await patientService.removeDocument(doc.id); toast.success("Document deleted"); docs.reload(); } catch (e) { toast.error(e); }
  };

  if (patient.loading) return <Loader />;
  if (patient.error) return <div className="alert-box">{patient.error}</div>;
  const p = patient.data;

  const tabs = [["overview", "Overview"], canHistory && ["history", "Medical history"], canDocs && ["documents", "Documents"]].filter(Boolean);

  return (
    <>
      <PageHeader title={p.full_name} subtitle={`${p.patient_no} · ${calcAge(p.date_of_birth)} years · ${p.gender || "gender not set"}`}>
        {canEdit && <Button variant="secondary" onClick={() => navigate(`/patients/${id}/edit`)}>Edit</Button>}
        {hasRole(ROLES.RECEPTIONIST) && <Button onClick={() => navigate("/appointments/new", { state: { patient: p } })}>Book appointment</Button>}
      </PageHeader>

      <div className="tabs" role="tablist">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={"tab" + (tab === k ? " active" : "")} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ marginBottom: 12 }}>Personal details</h2>
            <dl className="kv">
              <dt>Date of birth</dt><dd>{formatDate(p.date_of_birth)}</dd>
              <dt>NIC</dt><dd>{p.nic || "-"}</dd>
              <dt>Blood group</dt><dd>{p.blood_group || "-"}</dd>
              <dt>Phone</dt><dd>{p.phone || "-"}</dd>
              <dt>Email</dt><dd>{p.email || "-"}</dd>
              <dt>Address</dt><dd>{p.address || "-"}</dd>
            </dl>
          </section>
          <section className="card">
            <h2 style={{ marginBottom: 12 }}>Emergency contact</h2>
            <dl className="kv">
              <dt>Name</dt><dd>{p.emergency_contact_name || "-"}</dd>
              <dt>Phone</dt><dd>{p.emergency_contact_phone || "-"}</dd>
              <dt>Registered</dt><dd>{formatDateTime(p.created_at)}</dd>
            </dl>
          </section>
        </div>
      )}

      {tab === "history" && (history.loading ? <Loader /> : history.error ? <div className="alert-box">{history.error}</div> : <PatientHistory history={history.data} />)}

      {tab === "documents" && (
        <>
          <section className="card no-print" style={{ marginBottom: 14 }}>
            <div className="filters" style={{ marginBottom: 0 }}>
              <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" aria-label="Choose document" />
              <input className="input" placeholder="Document type (e.g. Referral letter)" value={docType} onChange={(e) => setDocType(e.target.value)} />
              <Button onClick={upload}>Upload</Button>
            </div>
          </section>
          {docs.loading ? <Loader /> : (
            <Table
              columns={[
                { header: "File", key: "file_name" },
                { header: "Type", key: "doc_type" },
                { header: "Uploaded", render: (d) => formatDateTime(d.uploaded_at) },
                { header: "By", key: "uploaded_by_name" },
                { header: "", render: (d) => (
                  <div className="row-gap">
                    <Button variant="ghost" size="sm" onClick={() => patientService.downloadDocument(d)}>Download</Button>
                    {canEdit && <Button variant="ghost" size="sm" onClick={() => removeDoc(d)}>Delete</Button>}
                  </div>
                ) },
              ]}
              rows={docs.data || []}
              empty="No documents uploaded"
            />
          )}
        </>
      )}
      <p><Link to="/patients">Back to patients</Link></p>
    </>
  );
}
