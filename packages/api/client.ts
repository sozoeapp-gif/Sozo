import { createClient } from "@supabase/supabase-js";
import type { Database, Role } from "@sozo/types";

export function createAppClient(
  role: Role,
  url?: string,
  key?: string,
  accessToken?: () => Promise<string | null>,
) {
  // Fresh checkouts and CI can still run the fictional previews offline.
  if (!url && !key) return null;
  if (
    !url ||
    !/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url) ||
    !key?.startsWith("sb_publishable_")
  ) {
    throw new Error(
      "Check the public Supabase settings in " + role + "/.env.local",
    );
  }
  return createClient<Database>(url, key, {
    accessToken,
    // The shared request layer owns the retry budget.
    db: { retry: false },
    auth: {
      storageKey: "sozo-" + role + "-auth",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
