import useFetch from "../../hooks/useFetch.js";
import * as doctorService from "../../services/doctorService.js";

export default function DoctorSelector({ value, onChange, allowAll = false, activeOnly = true, label = "Doctor" }) {
  const { data } = useFetch(() => doctorService.list(activeOnly ? { status: "Active" } : {}), []);
  return (
    <select value={value || ""} onChange={(e) => onChange(e.target.value)} aria-label={label}>
      <option value="">{allowAll ? "All doctors" : "Select doctor"}</option>
      {(data || []).map((d) => (
        <option key={d.id} value={d.id}>{d.full_name}{d.specialization ? ` - ${d.specialization}` : ""}</option>
      ))}
    </select>
  );
}
