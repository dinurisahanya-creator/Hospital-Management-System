import Table from "../common/Table.jsx";
import StatusBadge from "../common/StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";

// bill = response of GET /billing/:id
export default function InvoiceView({ bill, onRemoveItem, canEdit }) {
  const balance = bill.total_amount - bill.paid_amount;
  const columns = [
    { header: "Type", key: "item_type" },
    { header: "Description", key: "description" },
    { header: "Qty", key: "quantity", width: 60 },
    { header: "Unit price", render: (r) => formatCurrency(r.unit_price) },
    { header: "Amount", render: (r) => formatCurrency(r.amount) },
  ];
  if (canEdit && bill.paid_amount === 0) {
    columns.push({ header: "", render: (r) => <button className="btn btn-ghost btn-sm" onClick={() => onRemoveItem(r)}>Remove</button> });
  }
  return (
    <>
      <dl className="kv" style={{ marginBottom: 14 }}>
        <dt>Invoice</dt><dd>{bill.bill_no} <StatusBadge status={bill.status} /></dd>
        <dt>Patient</dt><dd>{bill.patient.full_name} ({bill.patient.patient_no})</dd>
        <dt>Issued</dt><dd>{formatDateTime(bill.created_at)}</dd>
      </dl>
      <Table columns={columns} rows={bill.items} empty="No items on this invoice" />
      <div className="invoice-total">
        <div><span>Total</span><span>{formatCurrency(bill.total_amount)}</span></div>
        <div><span>Paid</span><span>{formatCurrency(bill.paid_amount)}</span></div>
        <div className="grand"><span>Balance</span><span>{formatCurrency(balance)}</span></div>
      </div>
    </>
  );
}
