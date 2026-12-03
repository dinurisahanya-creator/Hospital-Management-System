import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import PatientForm from "../../components/patient/PatientForm.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import * as patientService from "../../services/patientService.js";

export default function AddPatientPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const save = async (values) => {
    setBusy(true);
    try {
      const res = await patientService.create(values);
      toast.success(`Registered as ${res.data.patient_no}`);
      navigate(`/patients/${res.data.id}`);
    } catch (e) { toast.error(e); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Register patient" />
      <div className="card"><PatientForm onSubmit={save} onCancel={() => navigate("/patients")} submitting={busy} /></div>
    </>
  );
}
