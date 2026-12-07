import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import useFetch from "../../hooks/useFetch.js";
import * as portalService from "../../services/portalService.js";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";

export default function PortalRecordsPage() {
  const { data, loading, error } = useFetch(() => portalService.records(), []);
  if (loading) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;

  return (
    <>
      <PageHeader title="Health records" subtitle="Visits, medicines and lab results added by your doctors" />
      {data.records.length === 0 && <div className="card notice">No visits recorded yet.</div>}
      {data.records.map((r) => (
        <section className="card" key={r.id}>
          <div className="card-head"><h2>{formatDate(r.visit_date)}</h2><span className="muted">{r.doctor_name}</span></div>
          <dl className="kv">
            <dt>Diagnosis</dt><dd>{r.diagnosis || "-"}</dd>
            <dt>Treatment</dt><dd>{r.treatment || "-"}</dd>
          </dl>
          {r.medicines.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ marginBottom: 6 }}>Medicines</h3>
              <Table columns={[
                { header: "Medicine", key: "medicine_name" }, { header: "Dosage", key: "dosage" },
                { header: "How often", key: "frequency" }, { header: "Days", key: "duration_days" }, { header: "Qty", key: "quantity" },
              ]} rows={r.medicines} />
            </div>
          )}
        </section>
      ))}
      <section className="card">
        <div className="card-head"><h2>Lab results</h2></div>
        <Table columns={[
          { header: "Date", render: (l) => formatDateTime(l.result_date) }, { header: "Test", key: "test_name" }, { header: "Result", key: "result" },
        ]} rows={data.labs} empty="No lab results yet" />
      </section>
    </>
  );
}
