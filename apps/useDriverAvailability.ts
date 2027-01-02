import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, PermissionsAndroid, Platform } from "react-native";
import { requireOptionalNativeModule } from "expo";
import type { createAppClient } from "@sozo/api/client";
import {
  availabilityLease,
  type BackgroundService,
  type Status,
} from "./availabilityLease";

type Client = Pick<NonNullable<ReturnType<typeof createAppClient>>, "rpc">;
type Action = "status" | "online" | "offline" | "heartbeat";
const background =
  Platform.OS === "android"
    ? requireOptionalNativeModule<BackgroundService>("SozoAvailability")
    : null;

export function useDriverAvailability(client: Client | null, enabled: boolean) {
  const [state, setState] = useState<(Status & { background: boolean }) | null>(
    null,
  );
  const [error, report] = useState("");
  const request = useRef<AbortController | null>(null);
  const lease = useRef(availabilityLease(background)).current;
  const started = useRef(0);

  const sync = useCallback(
    async (action: Action) => {
      if (!client || !enabled) return false;
      const swipe = action === "online" || action === "offline";
      // JS timeouts can be suspended while locked. A native tick may replace
      // a stalled request, but never interrupt a fresh swipe.
      if (request.current && !swipe && Date.now() - started.current < 12000)
        return false;
      started.current = Date.now();
      if (action === "offline") lease.stop();
      // A background status read must never overwrite a newer swipe.
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        if (
          action === "heartbeat" &&
          Platform.OS === "android" &&
          !(await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          ))
        ) {
          action = "offline";
          lease.stop();
        }
        if (request.current !== controller) return false;
        const { data, error } = await client
          .rpc("driver_availability", { operation: action })
          .abortSignal(controller.signal);
        if (request.current !== controller) return false;
        if (error?.code === "42501" || error?.code === "PGRST301")
          lease.clear();
        if (
          error ||
          typeof data?.online !== "boolean" ||
          typeof data.mine !== "boolean"
        )
          throw Error();
        const running = lease.accept(data, action === "online");
        setState({ ...data, background: running });
        report("");
        return !swipe || data.online === (action === "online");
      } catch {
        if (request.current === controller) {
          // A timeout is ambiguous. Read the server again before the next change.
          setState(null);
          report(
            "Couldn’t confirm availability. Check your connection and retry.",
          );
        }
        return false;
      } finally {
        clearTimeout(timer);
        if (request.current === controller) request.current = null;
      }
    },
    [client, enabled, lease],
  );

  useEffect(() => {
    setState(null);
    report("");
    if (!enabled) return;
    function refresh() {
      if (AppState.currentState === "active" || Platform.OS === "web")
        void sync(lease.next());
    }
    const ticks = background?.addListener("heartbeat", () => {
      if (lease.nativeTick()) void sync("heartbeat");
    });
    void sync("status");
    const timer = setInterval(() => {
      // While online, the Android service owns the timer, even on the Work tab.
      if (!lease.nativeTick() || Date.now() - started.current > 30000)
        refresh();
    }, 20000);
    const sub = AppState.addEventListener("change", (stage) => {
      if (stage === "active") refresh();
    });
    return () => {
      clearInterval(timer);
      ticks?.remove();
      lease.clear();
      sub.remove();
      request.current?.abort();
      request.current = null;
    };
  }, [enabled, sync, lease]);

  return {
    online: state?.online,
    background: state?.background,
    mine: state?.mine,
    error,
    retry: () => sync("status"),
    change: (online: boolean) => sync(online ? "online" : "offline"),
  };
}
export type DriverAvailability = ReturnType<typeof useDriverAvailability>;
