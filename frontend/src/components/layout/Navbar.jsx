import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Icon from "../common/Icon.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate("/login"); };
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <header className="topbar">
      <span className="topbar-date">{today}</span>
      <div className="topbar-right">
        <div className="who">
          <span className="avatar" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
          <div><strong>{user.username}</strong><small>{user.role}</small></div>
        </div>
        <Link className="icon-link" to="/change-password" title="Change password" aria-label="Change password"><Icon name="key" /></Link>
        <button type="button" className="icon-link" onClick={signOut} title="Log out" aria-label="Log out"><Icon name="logout" /></button>
      </div>
    </header>
  );
}
