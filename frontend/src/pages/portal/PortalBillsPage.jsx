import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as portalService from "../../services/portalService.js";
import { formatDate } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

export default function PortalBillsPage() {
  const toast = useToast();
  const { data, loading, error } = useFetch(() => portalService.bills(), []);
  const open = async (b) => { try { await portalService.openInvoice(b.id); } catch (e) { toast.error(e); } };

  return (
    <>
      <PageHeader title="Bills" subtitle="Invoices issued by the hospital. Payments are made at the hospital counter." />
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "Invoice", key: "bill_no" },
            { header: "Date", render: (b) => formatDate(b.created_at) },
            { header: "Total", render: (b) => formatCurrency(b.total_amount) },
            { header: "Paid", render: (b) => formatCurrency(b.paid_amount) },
            { header: "Balance", render: (b) => formatCurrency(b.total_amount - b.paid_amount) },
            { header: "Status", render: (b) => <StatusBadge status={b.status} /> },
            { header: "", render: (b) => <Button variant="ghost" size="sm" onClick={() => open(b)}>View PDF</Button> },
          ]}
          rows={data}
          empty="You have no bills"
        />
      )}
    </>
  );
}
