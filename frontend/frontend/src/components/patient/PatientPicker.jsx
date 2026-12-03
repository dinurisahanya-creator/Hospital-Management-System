import { useEffect, useState } from "react";
import * as patientService from "../../services/patientService.js";

// Search-and-select control. value = patient object or null.
export default function PatientPicker({ value, onChange, placeholder = "Search by name, phone, NIC or patient no." }) {
  const [text, setText] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (text.trim().length < 2) { setResults([]); return; }
    const t = setTimeout(() => {
      patientService.list({ q: text.trim(), limit: 8 }).then((r) => { setResults(r.data); setOpen(true); }).catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  if (value) {
    return (
      <span className="chip">
        {value.full_name} ({value.patient_no})
        <button type="button" onClick={() => onChange(null)} aria-label="Clear patient">&times;</button>
      </span>
    );
  }
  return (
    <div className="picker">
      <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label="Find patient" />
      {open && results.length > 0 && (
        <div className="picker-list">
          {results.map((p) => (
            <button type="button" key={p.id} className="picker-item" onClick={() => { onChange(p); setText(""); setOpen(false); }}>
              <strong>{p.full_name}</strong> <span className="muted">{p.patient_no} &middot; {p.phone || "no phone"}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
