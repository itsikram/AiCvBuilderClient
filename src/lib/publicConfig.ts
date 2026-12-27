import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { ManualMethod } from "@/lib/payments";
import { useHydrated } from "@/lib/useHydrated";

interface PublicConfig {
  googleClientId: string;
  /** Support WhatsApp number as 8801XXXXXXXXX, or "" while none is set: then show no WhatsApp button */
  supportWhatsapp: string;
  /** Support hours as the admin wrote them, or "" */
  supportHours: string;
  /** Wallets checkout offers right now; undefined until loaded (or from a server without this field) */
  wallets?: ManualMethod[];
}

const buildTimeGoogleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

/**
 * Non-secret settings managed in Admin -> Settings; VITE_* values are the fallback. The static pages are built
 * without them, so a page counts them as not loaded until it has hydrated: they can arrive before its last part has.
 */
export function usePublicConfig(): PublicConfig {
  const hydrated = useHydrated();
  const { data: loaded } = useQuery({
    queryKey: ["public-config"],
    queryFn: async () => (await api.get("/config")).data.data as Partial<PublicConfig>,
    staleTime: 5 * 60_000,
    enabled: typeof window !== "undefined",
  });
  const data = hydrated ? loaded : undefined;
  return {
    googleClientId: data?.googleClientId || buildTimeGoogleClientId,
    supportWhatsapp: data?.supportWhatsapp ?? "",
    supportHours: data?.supportHours ?? "",
    wallets: data?.wallets,
  };
}
