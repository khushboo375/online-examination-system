/**
 * Frontend route guard. This is a UX convenience only - it prevents
 * flashing the wrong UI and redirects unauthenticated/unauthorized users.
 * It is NOT a security boundary: every API call is independently checked
 * by authenticateToken/requireRole on the backend regardless of what the
 * frontend renders.
 */
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-text">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard"} replace />;
  }

  return children;
}
