import { NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Icon from "../common/Icon.jsx";
import { ACCESS, NAV } from "../../utils/constants.js";

const ICONS = {
  "/": "dashboard", "/patients": "patients", "/appointments": "calendar", "/appointments/calendar": "calendar",
  "/admissions": "bed", "/messages": "chat", "/doctors": "doctor", "/records": "record", "/records/prescriptions": "pill",
  "/laboratory": "flask", "/laboratory/results": "flask", "/pharmacy": "pill", "/pharmacy/dispensing": "pill",
  "/pharmacy/alerts": "alert", "/billing": "invoice", "/billing/payments": "card", "/staff": "patients",
  "/staff/attendance": "clock", "/staff/leave": "calendar", "/users": "shield", "/reports": "chart",
};

export default function Sidebar() {
  const { hasRole } = useAuth();
  const allowed = (item) => !item.access || hasRole(ACCESS[item.access]);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true" />
        <div><strong>HMS</strong><span>Hospital management</span></div>
      </div>
      <nav aria-label="Main">
        {NAV.map((g) => {
          const items = g.items.filter(allowed);
          if (!items.length) return null;
          return (
            <div className="nav-group" key={g.group}>
              <p>{g.group}</p>
              {items.map((i) => (
                <NavLink key={i.to} to={i.to} end={i.end} className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
                  <Icon name={ICONS[i.to] || "dashboard"} />
                  <span>{i.label}</span>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
