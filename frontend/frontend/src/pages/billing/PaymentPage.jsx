import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import ReceiptPrint from "../../components/billing/ReceiptPrint.jsx";
import useFetch from "../../hooks/useFetch.js";
import * as billingService from "../../services/billingService.js";
import { formatDateTime, toISODate } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";

const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return toISODate(d); };

export default function PaymentPage() {
  const [range, setRange] = useState({ from: daysAgo(30), to: toISODate() });
  const [receipt, setReceipt] = useState(null);
  const { data, loading, error } = useFetch(() => billingService.payments(range), [range]);
  const total = (data || []).reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <PageHeader title="Payments" subtitle="Payments received and printable receipts">
        <Link to="/billing">Back to invoices</Link>
      </PageHeader>
      <div className="filters">
        <input className="input" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} aria-label="From" />
        <input className="input" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} aria-label="To" />
        <strong>Total: {formatCurrency(total)}</strong>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : (
        <Table
          columns={[
            { header: "Receipt", key: "receipt_no" },
            { header: "Date", render: (p) => formatDateTime(p.paid_at) },
            { header: "Invoice", render: (p) => <Link to={`/billing/${p.bill_id}`}>{p.bill_no}</Link> },
            { header: "Patient", key: "patient_name" },
            { header: "Method", key: "method" },
            { header: "Amount", render: (p) => formatCurrency(p.amount) },
            { header: "Received by", key: "received_by_name" },
            { header: "", render: (p) => <Button variant="ghost" size="sm" onClick={() => setReceipt(p)}>Receipt</Button> },
          ]}
          rows={data}
          empty="No payments in this period"
        />
      )}
      <Modal open={!!receipt} title="Payment receipt" onClose={() => setReceipt(null)}>
        {receipt && <ReceiptPrint payment={receipt} patientName={receipt.patient_name} invoiceNo={receipt.bill_no} onClose={() => setReceipt(null)} />}
      </Modal>
    </>
  );
}
