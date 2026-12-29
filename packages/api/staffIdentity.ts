import { createClient } from "@supabase/supabase-js";
import type { Database } from "@sozo/types";

export function createStaffClient(url?: string, key?: string) {
  if (
    !url ||
    !key?.startsWith("sb_publishable_") ||
    !/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url)
  )
    return null;
  let storage: Storage | undefined;
  try {
    if (typeof window !== "undefined") storage = window.sessionStorage;
  } catch {
    /* Private browsing can disable storage. */
  }
  return createClient<Database>(url, key, {
    auth: {
      storageKey: "sozo-admin",
      storage,
      persistSession: !!storage,
      autoRefreshToken: !!storage,
      detectSessionInUrl: false,
    },
  });
}
