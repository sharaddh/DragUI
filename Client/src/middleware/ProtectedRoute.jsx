import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { PageSkeleton } from "../components/LoadingSkeleton";
import { AuthContext } from "../context/authContext";

export default function ProtectedRoute({ children }) {
  const { token, loading } = useContext(AuthContext) || {};
  const location = useLocation();

  if (loading && token) {
    return <PageSkeleton studio={location.pathname === "/builder"}/>;
  }

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
