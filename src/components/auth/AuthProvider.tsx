import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { setAuthRedirectCallback } from "@/lib/api";
import { authLink, safeNext } from "@/lib/nextPath";
import { useAuthStore } from "@/store/authStore";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const navigateRef = useRef(navigate);

  // Update the ref when navigate changes
  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    // Set up the auth redirect callback
    const callback = () => {
      // Clear the auth state first
      logout();
      // Public pages need no account: stay there, now signed out. Login is one of them, so when several requests
      // fail at once the later ones don't lose the page to come back to. (The router ignores case too.)
      const { pathname, search } = window.location;
      if (!/^\/(?:dashboard|admin)(?:\/|$)/i.test(pathname)) return;
      // Navigate to login using React Router, and come back here after signing in again
      navigateRef.current(authLink("/login", { next: safeNext(pathname + search) }));
    };

    setAuthRedirectCallback(callback);

    // Cleanup on unmount
    return () => {
      setAuthRedirectCallback(null);
    };
  }, [logout]);

  return <>{children}</>;
}