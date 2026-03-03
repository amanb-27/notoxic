import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

const GuestRoute = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();

  if (auth.isLoading) return null;

  return auth.isLoggedIn ? <Navigate to="/dashboard" replace /> : children;
};

export default GuestRoute;
