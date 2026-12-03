import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth.js";
import Button from "../common/Button.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => { await logout(); navigate("/login"); };

  return (
    <header className="topbar">
      <div className="who">
        <strong>{user.username}</strong><br />
        <small>{user.role}</small>
      </div>
      <Link to="/change-password">Change password</Link>
      <Button variant="secondary" size="sm" onClick={signOut}>Log out</Button>
    </header>
  );
}
