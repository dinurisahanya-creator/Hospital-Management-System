import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import PatientForm from "../../components/patient/PatientForm.jsx";
import Loader from "../../components/common/Loader.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as patientService from "../../services/patientService.js";

export default function EditPatientPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { data, loading, error } = useFetch(() => patientService.getOne(id), [id]);

  const save = async (values) => {
    setBusy(true);
    try {
      await patientService.update(id, values);
      toast.success("Patient updated");
      navigate(`/patients/${id}`);
    } catch (e) { toast.error(e); } finally { setBusy(false); }
  };

  if (loading) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;
  return (
    <>
      <PageHeader title={`Edit ${data.full_name}`} subtitle={data.patient_no} />
      <div className="card"><PatientForm initial={data} onSubmit={save} onCancel={() => navigate(`/patients/${id}`)} submitting={busy} /></div>
    </>
  );
}
