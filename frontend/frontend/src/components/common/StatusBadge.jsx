export default function StatusBadge({ status }) {
  if (!status) return null;
  const slug = String(status).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return <span className={`badge badge-${slug}`}>{status}</span>;
}
