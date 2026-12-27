import { useState } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { authLink, safeNext } from "@/lib/nextPath";
import { useAuthStore } from "@/store/authStore";

interface Props {
  children: React.ReactNode;
  adminOnly?: boolean;
}

export function ProtectedRoute({ children, adminOnly }: Props) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  // After Log out the button decides where to go, and AuthProvider sends an ended session to Login. Going there from
  // here too would pass this page's address on to the next person at a shared computer.
  const [arrivedSignedIn] = useState(isAuthenticated);

  if (!isAuthenticated) {
    return arrivedSignedIn ? null : <Navigate to={authLink("/login", { next: safeNext(location.pathname + location.search) })} replace />;
  }

  if (adminOnly && user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// Component to redirect logged-in users away from auth pages
interface PublicRouteProps {
  children: React.ReactNode;
}

export function PublicRoute({ children }: PublicRouteProps) {
  const { isAuthenticated } = useAuthStore();
  const [params] = useSearchParams();

  // Also runs the moment someone signs in or up here, so it must know where they were going
  if (isAuthenticated) return <Navigate to={safeNext(params.get("next")) ?? "/dashboard"} replace />;

  return <>{children}</>;
}
