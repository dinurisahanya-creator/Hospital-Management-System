import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import useFetch from "../../hooks/useFetch.js";
import * as pharmacyService from "../../services/pharmacyService.js";
import { formatDate } from "../../utils/formatDate.js";

const expiryCols = [
  { header: "Medicine", key: "name" }, { header: "Batch", key: "batch_no" },
  { header: "Expiry", render: (m) => formatDate(m.expiry_date) }, { header: "Stock", key: "stock_quantity" },
];

export default function ExpiryAlertsPage() {
  const { data, loading, error } = useFetch(() => pharmacyService.alerts(), []);
  if (loading) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;

  return (
    <>
      <PageHeader title="Stock alerts" subtitle="Medicines that need attention" />
      <section className="card">
        <div className="card-head"><h2>Expired ({data.expired.length})</h2></div>
        <Table columns={expiryCols} rows={data.expired} empty="Nothing has expired" />
      </section>
      <section className="card">
        <div className="card-head"><h2>Expiring within 30 days ({data.expiring_soon.length})</h2></div>
        <Table columns={expiryCols} rows={data.expiring_soon} empty="Nothing expires in the next 30 days" />
      </section>
      <section className="card">
        <div className="card-head"><h2>Low stock ({data.low_stock.length})</h2></div>
        <Table
          columns={[{ header: "Medicine", key: "name" }, { header: "Stock", key: "stock_quantity" }, { header: "Reorder level", key: "reorder_level" }, { header: "Supplier", key: "supplier" }]}
          rows={data.low_stock}
          empty="All medicines are above their reorder level"
        />
      </section>
    </>
  );
}
