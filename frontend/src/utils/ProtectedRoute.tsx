import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { isTokenValid } from "./IsTokenValid";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isLoggedIn, isLoading } = useAuth();
  const location = useLocation();

  // ✅ Wait for auth context to finish loading first
  if (isLoading) {
    // return <div className="text-center mt-10">Loading...</div>;
    return null;
  }

  // ✅ Then validate token
  if (!isTokenValid()) {
    localStorage.removeItem("token");
    return <Navigate to="/login" replace />;
  }

  // ✅ Finally check auth status
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
};


export default ProtectedRoute;
