import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

// Only signed-in patient accounts may open the portal
export default function PortalRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/portal/login" state={{ from: location }} replace />;
  if (user.role !== "Patient") return <Navigate to="/" replace />;
  return children;
}
