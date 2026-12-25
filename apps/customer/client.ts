import { createAppClient } from "@sozo/api/client";
import { createRequests } from "@sozo/api/requests";

export const supabase = createAppClient(
  "customer",
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);

export const requests = createRequests("customer", supabase);
