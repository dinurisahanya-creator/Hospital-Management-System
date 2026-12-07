import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

export default function ProtectedRoute({ roles, children }) {
  const { user, hasRole } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.role === "Patient") return <Navigate to="/portal" replace />;
  if (roles && !hasRole(roles)) {
    return <div className="card notice">Your role does not have access to this page.</div>;
  }
  return children;
}
