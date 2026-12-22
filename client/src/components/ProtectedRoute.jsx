import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useFlash } from "../context/FlashContext";

export default function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();
  const { showFlash } = useFlash();
  const location = useLocation();

  useEffect(() => {
    if (!authLoading && !user) {
      showFlash("error", "You must be logged in to access this page.");
    }
  }, [authLoading, user, showFlash]);

  if (authLoading) {
    return (
      <div className="center-state">
        <div className="spinner"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
}
