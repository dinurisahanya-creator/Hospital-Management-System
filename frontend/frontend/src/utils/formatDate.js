const OPTS = { day: "2-digit", month: "short", year: "numeric" };

// 'YYYY-MM-DD' strings are treated as local dates (no timezone shift)
export function formatDate(value) {
  if (!value) return "-";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", OPTS);
  }
  return new Date(value).toLocaleDateString("en-GB", OPTS);
}

export function formatDateTime(value) {
  if (!value) return "-";
  return new Date(value).toLocaleString("en-GB", { ...OPTS, hour: "2-digit", minute: "2-digit" });
}

export const formatTime = (t) => (t ? String(t).slice(0, 5) : "-");

export const toISODate = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const calcAge = (dob) => {
  if (!dob) return "-";
  const [y, m, d] = dob.split("-").map(Number);
  const now = new Date();
  let age = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
  return age;
};
