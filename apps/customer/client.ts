import { createAppClient } from "@sozo/api/client";
import { createRequests } from "@sozo/api/requests";

import { firebaseToken } from "@sozo/api/signIn";
export const supabase = createAppClient(
  "customer",
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  firebaseToken,
);

export const requests = createRequests("customer", supabase);
