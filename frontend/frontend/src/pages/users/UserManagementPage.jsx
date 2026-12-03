import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Table from "../../components/common/Table.jsx";
import Loader from "../../components/common/Loader.jsx";
import Button from "../../components/common/Button.jsx";
import Modal from "../../components/common/Modal.jsx";
import FormField from "../../components/common/FormField.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import useFetch from "../../hooks/useFetch.js";
import { useToast } from "../../context/ToastContext.jsx";
import * as userService from "../../services/userService.js";
import { formatDateTime } from "../../utils/formatDate.js";

const strong = (p) => p.length >= 8 && /[A-Z]/.test(p) && /\d/.test(p);

export default function UserManagementPage() {
  const toast = useToast();
  const [form, setForm] = useState(null);
  const [reset, setReset] = useState(null);
  const users = useFetch(() => userService.list(), []);
  const roles = useFetch(() => userService.roles(), []);

  const save = async (e) => {
    e.preventDefault();
    if (!form.id) {
      if (form.username.trim().length < 3) return toast.error("Username must be at least 3 characters");
      if (!strong(form.password)) return toast.error("Password needs 8+ characters, an uppercase letter and a number");
    }
    if (!form.role_id) return toast.error("Select a role");
    try {
      if (form.id) await userService.update(form.id, { email: form.email, role_id: Number(form.role_id), is_active: form.is_active });
      else await userService.create({ username: form.username.trim(), password: form.password, email: form.email, role_id: Number(form.role_id) });
      toast.success("User saved");
      setForm(null);
      users.reload();
    } catch (err) { toast.error(err); }
  };

  const doReset = async (e) => {
    e.preventDefault();
    if (!strong(reset.password)) return toast.error("Password needs 8+ characters, an uppercase letter and a number");
    try { await userService.resetPassword(reset.user.id, reset.password); toast.success("Password reset"); setReset(null); } catch (err) { toast.error(err); }
  };

  return (
    <>
      <PageHeader title="User accounts" subtitle="Create logins and control what each role can do">
        <Button onClick={() => setForm({ username: "", email: "", password: "", role_id: "", is_active: true })}>Create user</Button>
      </PageHeader>
      {users.loading ? <Loader /> : users.error ? <div className="alert-box">{users.error}</div> : (
        <Table
          columns={[
            { header: "Username", key: "username" }, { header: "Email", key: "email" }, { header: "Role", key: "role" },
            { header: "Last login", render: (u) => formatDateTime(u.last_login) },
            { header: "Status", render: (u) => <StatusBadge status={u.is_active ? "Active" : "Inactive"} /> },
            { header: "", render: (u) => (
              <div className="row-gap">
                <Button variant="ghost" size="sm" onClick={() => setForm({ ...u, email: u.email || "" })}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => setReset({ user: u, password: "" })}>Reset password</Button>
              </div>
            ) },
          ]}
          rows={users.data}
        />
      )}

      <Modal open={!!form} title={form?.id ? `Edit ${form.username}` : "Create user"} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={save} noValidate>
            <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
              {!form.id && <FormField label="Username" required><input className="input" autoComplete="off" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></FormField>}
              <FormField label="Email"><input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></FormField>
              <FormField label="Role" required>
                <select value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })}>
                  <option value="">Select role</option>
                  {(roles.data || []).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </FormField>
              {!form.id && <FormField label="Temporary password" required><input className="input" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></FormField>}
              {form.id && (
                <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="checkbox" checked={!!form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Account is active
                </label>
              )}
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit">Save user</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!reset} title={reset ? `Reset password - ${reset.user.username}` : ""} onClose={() => setReset(null)}>
        {reset && (
          <form onSubmit={doReset} noValidate>
            <FormField label="New password" required><input className="input" type="password" autoComplete="new-password" value={reset.password} onChange={(e) => setReset({ ...reset, password: e.target.value })} /></FormField>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setReset(null)}>Cancel</Button>
              <Button type="submit">Reset password</Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
