import { Navigate, Outlet } from "react-router-dom";
import { authService } from "../api/services/auth";

export default function ProtectedRoute() {
  const session = authService.getSession();
  // token yoksa login'e
  if (!session?.token) return <Navigate to="/login" replace />;
  return <Outlet />; // alt route'ları render et
}
