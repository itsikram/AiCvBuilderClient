import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

/**
 * Log out. The server also has to clear its 30-day sign-in cookie: without that, the next person at a shared
 * computer could be signed back in to this account.
 */
export const signOut = () => {
  // Offline, the browser still forgets everything it stores itself
  api.post("/auth/logout").catch(() => undefined);
  useAuthStore.getState().logout();
};
