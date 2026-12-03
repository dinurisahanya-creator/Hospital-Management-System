import { useCallback } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import useAuth from "../../hooks/useAuth.js";
import useSessionTimeout from "../../hooks/useSessionTimeout.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function MainLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const onTimeout = useCallback(async () => {
    await logout();
    toast.error("You were logged out after 30 minutes of inactivity.");
    navigate("/login");
  }, [logout, navigate, toast]);

  useSessionTimeout(onTimeout, 30);

  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Navbar />
        <main className="content"><Outlet /></main>
        <Footer />
      </div>
    </div>
  );
}
