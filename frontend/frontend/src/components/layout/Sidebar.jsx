import { NavLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import { ACCESS, NAV } from "../../utils/constants.js";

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
                  {i.label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
