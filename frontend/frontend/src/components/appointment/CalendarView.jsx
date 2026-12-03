import Button from "../common/Button.jsx";
import { toISODate } from "../../utils/formatDate.js";

const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// month = "YYYY-MM", appointments = [{appointment_date, appointment_time, patient_name}]
export default function CalendarView({ month, appointments, selected, onMonthChange, onSelect }) {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const today = toISODate();
  const byDay = {};
  appointments.forEach((a) => { (byDay[a.appointment_date] = byDay[a.appointment_date] || []).push(a); });

  const shift = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  };

  const cells = [];
  for (let i = 0; i < first.getDay(); i++) cells.push(<div key={"b" + i} className="cal-day blank" />);
  for (let d = 1; d <= days; d++) {
    const iso = `${month}-${String(d).padStart(2, "0")}`;
    const list = byDay[iso] || [];
    cells.push(
      <button key={iso} type="button" onClick={() => onSelect(iso)}
        className={"cal-day" + (iso === today ? " today" : "") + (iso === selected ? " selected" : "")}>
        <span className="cal-num">{d}</span>
        {list.slice(0, 2).map((a) => <span key={a.id} className="cal-evt">{a.appointment_time} {a.patient_name}</span>)}
        {list.length > 2 && <span className="cal-more">+{list.length - 2} more</span>}
      </button>
    );
  }

  return (
    <div>
      <div className="card-head">
        <h2>{first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2>
        <div className="row-gap">
          <Button variant="secondary" size="sm" onClick={() => shift(-1)}>Previous</Button>
          <Button variant="secondary" size="sm" onClick={() => onMonthChange(today.slice(0, 7))}>Today</Button>
          <Button variant="secondary" size="sm" onClick={() => shift(1)}>Next</Button>
        </div>
      </div>
      <div className="calendar">
        {DOW.map((d) => <div key={d} className="cal-dow">{d}</div>)}
        {cells}
      </div>
    </div>
  );
}
