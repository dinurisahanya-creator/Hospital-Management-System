import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import ConfirmDialog from "../../components/common/ConfirmDialog.jsx";
import useFetch from "../../hooks/useFetch.js";
import useAuth from "../../hooks/useAuth.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as pharmacyService from "../../services/pharmacyService.js";
import { formatDate, formatDateTime } from "../../utils/formatDate.js";
import { formatCurrency } from "../../utils/formatCurrency.js";
import { ROLES } from "../../utils/constants.js";

const EMPTY = { name: "", generic_name: "", category: "", batch_no: "", supplier: "", unit_price: "", stock_quantity: "", reorder_level: 10, expiry_date: "" };

export default function InventoryPage() {
  const toast = useToast();
  const canManage = useAuth().hasRole(ROLES.PHARMACIST);
  const [q, setQ] = useState("");
  const [alert, setAlert] = useState("");
  const [form, setForm] = useState(null);
  const [stock, setStock] = useState(null);
  const [history, setHistory] = useState(null); // { medicine, rows }
  const [toDelete, setToDelete] = useState(null);
  const { data, loading, error, reload } = useFetch(() => pharmacyService.medicines({ q, alert }), [q, alert]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Medicine name is required");
    if (form.unit_price === "" || Number(form.unit_price) < 0) return toast.error("Enter a valid unit price");
    const body = {
      ...form, unit_price: Number(form.unit_price), reorder_level: Number(form.reorder_level) || 0,
      stock_quantity: form.stock_quantity === "" ? 0 : Number(form.stock_quantity), expiry_date: form.expiry_date || null,
    };
    try {
      if (form.id) await pharmacyService.updateMedicine(form.id, body); else await pharmacyService.createMedicine(body);
      toast.success("Medicine saved");
      setForm(null);
      reload();
    } catch (err) { toast.error(err); }
  };

  const adjust = async (e) => {
    e.preventDefault();
    if (stock.quantity === "" || Number(stock.quantity) < 0) return toast.error("Enter a quantity");
    try {
      await pharmacyService.adjustStock(stock.medicine.id, { type: stock.type, quantity: Number(stock.quantity), reference: stock.reference });
      toast.success("Stock updated");
      setStock(null);
      reload();
    } catch (err) { toast.error(err); }
  };

  const openHistory = async (m) => {
    try { const r = await pharmacyService.transactions(m.id); setHistory({ medicine: m, rows: r.data }); } catch (e) { toast.error(e); }
  };
  const remove = async () => {
    try { await pharmacyService.removeMedicine(toDelete.id); toast.success("Medicine deleted"); reload(); } catch (e) { toast.error(e); }
    setToDelete(null);
  };

  const columns = [
    { header: "Medicine", render: (m) => <div><strong>{m.name}</strong><br /><span className="muted">{m.generic_name}</span></div> },
    { header: "Batch", key: "batch_no" },
    { header: "Price", render: (m) => formatCurrency(m.unit_price) },
    { header: "Stock", render: (m) => <span style={{ color: m.low_stock ? "var(--danger)" : undefined, fontWeight: m.low_stock ? 700 : 400 }}>{m.stock_quantity}{m.low_stock ? " (low)" : ""}</span> },
    { header: "Expiry", render: (m) => <span style={{ color: m.expired ? "var(--danger)" : m.expiring_soon ? "var(--warn)" : undefined }}>{formatDate(m.expiry_date)}{m.expired ? " (expired)" : m.expiring_soon ? " (soon)" : ""}</span> },
    ...(canManage ? [{ header: "", render: (m) => (
      <div className="row-gap">
        <Button variant="ghost" size="sm" onClick={() => setStock({ medicine: m, type: "IN", quantity: "", reference: "" })}>Stock</Button>
        <Button variant="ghost" size="sm" onClick={() => openHistory(m)}>History</Button>
        <Button variant="ghost" size="sm" onClick={() => setForm({ ...EMPTY, ...Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v ?? ""])) })}>Edit</Button>
        <Button variant="ghost" size="sm" onClick={() => setToDelete(m)}>Delete</Button>
      </div>
    ) }] : []),
  ];

  return (
    <>
      <PageHeader title="Medicine inventory" subtitle="Stock levels, batches and expiry dates">
        {canManage && <Button onClick={() => setForm({ ...EMPTY })}>Add medicine</Button>}
      </PageHeader>
      <div className="filters">
        <SearchBar value={q} onChange={setQ} placeholder="Search medicine" />
        <select value={alert} onChange={(e) => setAlert(e.target.value)} aria-label="Filter">
          <option value="">All medicines</option><option value="low">Low stock</option><option value="expiring">Expiring in 30 days</option><option value="expired">Expired</option>
        </select>
      </div>
      {loading ? <Loader /> : error ? <div className="alert-box">{error}</div> : <Table columns={columns} rows={data} empty="No medicines found" />}

      <Modal open={!!form} title={form?.id ? "Edit medicine" : "Add medicine"} onClose={() => setForm(null)} wide>
        {form && (
          <form onSubmit={save} noValidate>
            <div className="form-grid">
              <FormField label="Name" required><input className="input" value={form.name} onChange={set("name")} /></FormField>
              <FormField label="Generic name"><input className="input" value={form.generic_name} onChange={set("generic_name")} /></FormField>
              <FormField label="Category"><input className="input" value={form.category} onChange={set("category")} /></FormField>
              <FormField label="Batch number"><input className="input" value={form.batch_no} onChange={set("batch_no")} /></FormField>
              <FormField label="Supplier"><input className="input" value={form.supplier} onChange={set("supplier")} /></FormField>
              <FormField label="Unit price (Rs.)" required><input className="input" type="number" min="0" step="0.01" value={form.unit_price} onChange={set("unit_price")} /></FormField>
              {!form.id && <FormField label="Opening stock"><input className="input" type="number" min="0" value={form.stock_quantity} onChange={set("stock_quantity")} /></FormField>}
              <FormField label="Reorder level"><input className="input" type="number" min="0" value={form.reorder_level} onChange={set("reorder_level")} /></FormField>
              <FormField label="Expiry date"><input className="input" type="date" value={form.expiry_date || ""} onChange={set("expiry_date")} /></FormField>
            </div>
            {form.id && <p className="muted">Change the quantity with the Stock button so every movement is recorded.</p>}
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit">Save medicine</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!stock} title={stock ? `Update stock - ${stock.medicine.name}` : ""} onClose={() => setStock(null)}>
        {stock && (
          <form onSubmit={adjust} noValidate>
            <p style={{ marginTop: 0 }}>Current stock: <strong>{stock.medicine.stock_quantity}</strong></p>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              <FormField label="Action">
                <select value={stock.type} onChange={(e) => setStock({ ...stock, type: e.target.value })}>
                  <option value="IN">Add stock (received)</option><option value="OUT">Remove stock (damaged, returned)</option><option value="ADJUST">Set exact count (stock take)</option>
                </select>
              </FormField>
              <FormField label={stock.type === "ADJUST" ? "New stock count" : "Quantity"} required><input className="input" type="number" min="0" value={stock.quantity} onChange={(e) => setStock({ ...stock, quantity: e.target.value })} /></FormField>
              <FormField label="Reference (invoice, reason)"><input className="input" value={stock.reference} onChange={(e) => setStock({ ...stock, reference: e.target.value })} /></FormField>
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setStock(null)}>Cancel</Button>
              <Button type="submit">Update stock</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!history} title={history ? `Stock history - ${history.medicine.name}` : ""} onClose={() => setHistory(null)} wide>
        {history && <Table columns={[
          { header: "Date", render: (r) => formatDateTime(r.created_at) }, { header: "Type", key: "type" }, { header: "Qty", key: "quantity" },
          { header: "Reference", key: "reference" }, { header: "By", key: "username" },
        ]} rows={history.rows} empty="No stock movements yet" />}
      </Modal>
      <ConfirmDialog open={!!toDelete} danger confirmLabel="Delete medicine" onCancel={() => setToDelete(null)} onConfirm={remove}
        message={`Delete ${toDelete?.name}? Medicines that were prescribed cannot be deleted.`} />
    </>
  );
}
