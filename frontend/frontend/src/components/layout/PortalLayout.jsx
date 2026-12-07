import { useCallback } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import useSessionTimeout from "../../hooks/useSessionTimeout.js";
import { useToast } from "../../context/ToastContext.jsx";
import Button from "../common/Button.jsx";

const LINKS = [
  ["/portal", "My appointments", true],
  ["/portal/book", "Book appointment"],
  ["/portal/records", "Health records"],
  ["/portal/bills", "Bills"],
  ["/portal/messages", "Messages"],
  ["/portal/profile", "My profile"],
];

export default function PortalLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const signOut = useCallback(async () => { await logout(); navigate("/portal/login"); }, [logout, navigate]);
  const onTimeout = useCallback(async () => {
    await logout();
    toast.error("You were signed out after 30 minutes of inactivity.");
    navigate("/portal/login");
  }, [logout, navigate, toast]);
  useSessionTimeout(onTimeout, 30);

  return (
    <div className="portal">
      <header className="portal-top">
        <div className="portal-brand"><div className="brand-mark" aria-hidden="true" /><strong>HMS Patient Portal</strong></div>
        <nav aria-label="Patient portal">
          {LINKS.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => "portal-link" + (isActive ? " active" : "")}>{label}</NavLink>
          ))}
        </nav>
        <div className="portal-user">
          <span>{user.username}</span>
          <Button variant="secondary" size="sm" onClick={signOut}>Sign out</Button>
        </div>
      </header>
      <main className="portal-main"><Outlet /></main>
      <footer className="footer">Hospital Management System &middot; Patient portal</footer>
    </div>
  );
}
