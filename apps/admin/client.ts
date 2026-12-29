import { createStaffClient } from "@sozo/api/staffIdentity";
export const supabase = createStaffClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
