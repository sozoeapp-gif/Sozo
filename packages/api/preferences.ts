import type { CenterCall } from "./mobileCenter";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { MobileRole } from "./destination";

export type Updates = { booking: boolean; payments: boolean; news: boolean };

export function notificationPreferences(
  role: MobileRole,
  uid: string,
  call: CenterCall,
) {
  const key = "sozo:updates:v1:" + role + ":" + uid;
  return {
    async read(): Promise<Updates> {
      const remote = await call("preferences");
      if (remote.preferences) return remote.preferences;
      const raw = await AsyncStorage.getItem(key);
      if (raw === null) return { booking: true, payments: true, news: false };
      const value = JSON.parse(raw);
      if (
        typeof value?.booking !== "boolean" ||
        typeof value?.payments !== "boolean" ||
        typeof value?.news !== "boolean"
      )
        throw Error("Invalid notification preferences");
      return {
        booking: value.booking,
        payments: value.payments,
        news: value.news,
      };
    },
    async save(updates: Updates) {
      await call("preferences", { preferences: updates });
      await AsyncStorage.removeItem(key).catch(() => {});
    },
  };
}
