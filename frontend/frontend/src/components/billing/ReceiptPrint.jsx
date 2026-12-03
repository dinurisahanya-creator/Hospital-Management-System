import Button from "../common/Button.jsx";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { formatDateTime } from "../../utils/formatDate.js";
import * as billingService from "../../services/billingService.js";

// payment = row from /payments (or the payment just recorded)
export default function ReceiptPrint({ payment, patientName, invoiceNo, onClose }) {
  return (
    <div>
      <div className="receipt">
        <h3>Receipt {payment.receipt_no}</h3>
        <dl className="kv">
          <dt>Date</dt><dd>{formatDateTime(payment.paid_at)}</dd>
          <dt>Patient</dt><dd>{patientName || "-"}</dd>
          <dt>Invoice</dt><dd>{invoiceNo || payment.bill_no || "-"}</dd>
          <dt>Method</dt><dd>{payment.method}</dd>
          <dt>Amount received</dt><dd><strong>{formatCurrency(payment.amount)}</strong></dd>
        </dl>
      </div>
      <div className="form-actions">
        {onClose && <Button variant="secondary" onClick={onClose}>Close</Button>}
        <Button onClick={() => billingService.openReceipt(payment.id)}>Open printable PDF</Button>
      </div>
    </div>
  );
}
