import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import Table from "../../components/common/Table.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as patientService from "../../services/patientService.js";
import { calcAge, formatDate } from "../../utils/formatDate.js";
import { ROLES } from "../../utils/constants.js";

const LIMIT = 15;

export default function PatientListPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { hasRole } = useAuth();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const { data, meta, loading, error, reload } = useFetch(() => patientService.list({ q, page, limit: LIMIT }), [q, page]);
  const canWrite = hasRole(ROLES.RECEPTIONIST, ROLES.NURSE);
  const isAdmin = hasRole();

  const remove = async () => {
    try {
      await patientService.remove(toDelete.id);
      toast.success("Patient deleted");
      setToDelete(null);
      reload();
    } catch (e) { toast.error(e); setToDelete(null); }
  };

  const columns = [
    { header: "Patient no", key: "patient_no" },
    { header: "Name", render: (p) => <Link to={`/patients/${p.id}`}>{p.full_name}</Link> },
    { header: "Age", render: (p) => calcAge(p.date_of_birth), width: 60 },
    { header: "Gender", key: "gender" },
    { header: "Phone", key: "phone" },
    { header: "Registered", render: (p) => formatDate(p.created_at) },
    { header: "", render: (p) => (
      <div className="row-gap">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/patients/${p.id}`)}>View</Button>
        {canWrite && <Button variant="ghost" size="sm" onClick={() => navigate(`/patients/${p.id}/edit`)}>Edit</Button>}
        {isAdmin && <Button variant="ghost" size="sm" onClick={() => setToDelete(p)}>Delete</Button>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Patients" subtitle="Search, register and open patient files">
        {canWrite && <Button onClick={() => navigate("/patients/new")}>Register patient</Button>}
      </PageHeader>
      <div className="filters">
        <SearchBar value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Name, phone, NIC or patient no." />
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <>
          <Table columns={columns} rows={data} empty={q ? "No patients match your search" : "No patients registered yet"} />
          <Pagination page={page} limit={LIMIT} total={meta?.total || 0} onChange={setPage} />
        </>
      )}
      <ConfirmDialog open={!!toDelete} danger confirmLabel="Delete patient" onCancel={() => setToDelete(null)} onConfirm={remove}
        message={`Delete ${toDelete?.full_name}? This only works if the patient has no appointments, records or bills.`} />
    </>
  );
}
