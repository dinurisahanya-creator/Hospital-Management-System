import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import Table from "../../components/common/Table.jsx";
import FormField from "../../components/common/FormField.jsx";
import InvoiceView from "../../components/billing/InvoiceView.jsx";
import ReceiptPrint from "../../components/billing/ReceiptPrint.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as billingService from "../../services/billingService.js";
import { formatDateTime } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { PAYMENT_METHODS } from "../../utils/constants.js";

export default function InvoicePage() {
  const { id } = useParams();
  const toast = useToast();
  const { data: bill, loading, error, reload } = useFetch(() => billingService.getOne(id), [id]);
  const [itemForm, setItemForm] = useState(null);
  const [payForm, setPayForm] = useState(null);
  const [receipt, setReceipt] = useState(null);

  if (loading) return <Loader />;
  if (error) return <div className="alert-box">{error}</div>;
  const balance = Math.round((bill.total_amount - bill.paid_amount) * 100) / 100;

  const addItem = async (e) => {
    e.preventDefault();
    if (!itemForm.description.trim() || itemForm.unit_price === "") return toast.error("Enter a description and price");
    try {
      await billingService.addItem(id, { ...itemForm, quantity: Number(itemForm.quantity) || 1, unit_price: Number(itemForm.unit_price) });
      toast.success("Item added");
      setItemForm(null);
      reload();
    } catch (err) { toast.error(err); }
  };

  const removeItem = async (item) => {
    try { await billingService.removeItem(id, item.id); toast.success("Item removed"); reload(); } catch (err) { toast.error(err); }
  };

  const pay = async (e) => {
    e.preventDefault();
    const amount = Number(payForm.amount);
    if (!amount || amount <= 0) return toast.error("Enter an amount");
    if (amount > balance + 0.001) return toast.error("Amount is more than the balance");
    try {
      const res = await billingService.pay({ bill_id: Number(id), amount, method: payForm.method });
      toast.success("Payment recorded");
      setPayForm(null);
      setReceipt(res.data);
      reload();
    } catch (err) { toast.error(err); }
  };

  return (
    <>
      <PageHeader title={`Invoice ${bill.bill_no}`}>
        <Link to="/billing">Back to invoices</Link>
        <Button variant="secondary" onClick={() => billingService.openInvoice(id)}>Open PDF</Button>
        {bill.status !== "Paid" && <Button variant="secondary" onClick={() => setItemForm({ item_type: "Consultation", description: "", quantity: 1, unit_price: "" })}>Add item</Button>}
        {balance > 0 && <Button onClick={() => setPayForm({ amount: balance, method: "Cash" })}>Record payment</Button>}
      </PageHeader>

      <section className="card"><InvoiceView bill={bill} canEdit={bill.status !== "Paid"} onRemoveItem={removeItem} /></section>

      <section className="card">
        <div className="card-head"><h2>Payments</h2></div>
        <Table
          columns={[
            { header: "Receipt", key: "receipt_no" },
            { header: "Date", render: (p) => formatDateTime(p.paid_at) },
            { header: "Method", key: "method" },
            { header: "Amount", render: (p) => formatCurrency(p.amount) },
            { header: "", render: (p) => <Button variant="ghost" size="sm" onClick={() => setReceipt(p)}>Receipt</Button> },
          ]}
          rows={bill.payments}
          empty="No payments recorded yet"
        />
      </section>

      <Modal open={!!itemForm} title="Add charge" onClose={() => setItemForm(null)}>
        {itemForm && (
          <form onSubmit={addItem} noValidate>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <FormField label="Type">
                <select value={itemForm.item_type} onChange={(e) => setItemForm({ ...itemForm, item_type: e.target.value })}>
                  {["Consultation", "Laboratory", "Pharmacy", "Admission"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </FormField>
              <FormField label="Description" required><input className="input" value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} /></FormField>
              <FormField label="Quantity"><input className="input" type="number" min="1" value={itemForm.quantity} onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })} /></FormField>
              <FormField label="Unit price (Rs.)" required><input className="input" type="number" min="0" step="0.01" value={itemForm.unit_price} onChange={(e) => setItemForm({ ...itemForm, unit_price: e.target.value })} /></FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setItemForm(null)}>Cancel</Button>
              <Button type="submit">Add charge</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!payForm} title="Record payment" onClose={() => setPayForm(null)}>
        {payForm && (
          <form onSubmit={pay} noValidate>
            <p style={{ marginTop: 0 }}>Outstanding balance: <strong>{formatCurrency(balance)}</strong></p>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <FormField label="Amount (Rs.)" required><input className="input" type="number" min="0.01" step="0.01" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} /></FormField>
              <FormField label="Payment method">
                <select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}>
                  {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
              </FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setPayForm(null)}>Cancel</Button>
              <Button type="submit">Save payment</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!receipt} title="Payment receipt" onClose={() => setReceipt(null)}>
        {receipt && <ReceiptPrint payment={receipt} patientName={bill.patient.full_name} invoiceNo={bill.bill_no} onClose={() => setReceipt(null)} />}
      </Modal>
    </>
  );
}
