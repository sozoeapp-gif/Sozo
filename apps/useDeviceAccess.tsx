import { permissionPlan } from "@sozo/api/permissionPlan";
import { Button, Sheet, s, Icon, art, colors } from "@sozo/ui/base";
import { GalleryMotion } from "@sozo/ui/motion";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Linking,
  PermissionsAndroid as android,
  Platform,
  Text,
  View,
  ScrollView,
  Image,
  useWindowDimensions,
} from "react-native";
import { ThemedPage } from "@sozo/ui/ThemeArt";
import driverArt from "../packages/ui/driver.webp";

type Plan = ReturnType<typeof permissionPlan>;
type Kind = keyof Plan;
const permission = (kind: Kind) =>
  kind === "notifications"
    ? android.PERMISSIONS.POST_NOTIFICATIONS
    : android.PERMISSIONS.ACCESS_COARSE_LOCATION;

export function useDeviceAccess(
  role: "customer" | "driver",
  ready: boolean,
  signingUp: boolean,
) {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [message, setMessage] = useState("");
  const [blocked, block] = useState<Kind | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const signup = useRef(false);
  const [checked, setChecked] = useState(Platform.OS !== "android");
  const firstCheck = useRef(true);
  const [notice, show] = useState("");
  const driver = role === "driver";
  const { height } = useWindowDimensions();

  useEffect(() => {
    if (signingUp) signup.current = true;
  }, [signingUp]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && !lock.current) {
        if (Platform.OS === "android") setChecked(false);
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!ready || checked || Platform.OS !== "android" || lock.current) return;
    let cancelled = false;
    async function check() {
      const api = Number(Platform.Version);
      const includeAlerts = signup.current || !!plan?.notifications;
      const location = await android
        .check(permission("location"))
        .catch(() => false);
      const notifications =
        includeAlerts &&
        api >= 33 &&
        (await android.check(permission("notifications")).catch(() => false));
      if (cancelled || lock.current) return;
      signup.current = false;
      setChecked(true);
      firstCheck.current = false;
      const next = permissionPlan(includeAlerts, api, location, notifications);
      setPlan(next.location || next.notifications ? next : null);
      if (blocked && !next[blocked]) block(null);
      setMessage("");
    }
    void check();
    return () => {
      cancelled = true;
    };
  }, [ready, checked, plan, blocked]);

  async function grant() {
    if (lock.current || !plan) return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      if (blocked && plan[blocked]) {
        await Linking.openSettings();
        return;
      }
      const remaining = { ...plan };
      let blockedKind: Kind | null = null;
      for (const kind of ["location", "notifications"] as const) {
        if (!plan[kind]) continue;
        const result = await android.request(permission(kind));
        remaining[kind] = result !== android.RESULTS.GRANTED;
        if (result === android.RESULTS.NEVER_ASK_AGAIN) blockedKind ??= kind;
      }
      block(blockedKind);
      setPlan(remaining.location || remaining.notifications ? remaining : null);
      if (remaining.location || remaining.notifications) {
        setMessage(
          blockedKind
            ? "Open Settings and allow the permissions shown above to continue."
            : "Access is still off. Grant the remaining permissions to continue.",
        );
      }
    } catch {
      setMessage(
        "Couldn’t open permissions. Check Sozo in your phone settings.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function goOnline() {
    if (!driver || !ready || lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      if (
        Platform.OS === "android" &&
        !(await android.check(permission("location")))
      ) {
        setPlan({ location: true, notifications: false });
        return false;
      }
      // The backend separately verifies approval and the active driver login.
      return true;
    } catch {
      show("Check location access in your phone settings.");
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const checking = !checked && !plan && ready && firstCheck.current;
  const screen = checking ? (
    <ThemedPage style={[s.page, { justifyContent: "center" }]}>
      <ActivityIndicator
        accessibilityLabel="Checking permissions"
        color={colors.accent}
      />
    </ThemedPage>
  ) : plan ? (
    <ThemedPage style={s.page}>
      <View style={[s.row, { height: 64, paddingHorizontal: 20 }]}>
        <Text style={s.logo}>Sozo</Text>
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <Image
          source={driver ? driverArt : art.day}
          style={{ width: "100%", height: Math.min(220, height * 0.23) }}
        />
        <GalleryMotion kind="photo">
          <View style={{ padding: 20, gap: 14 }}>
            <Text accessibilityRole="header" style={s.title}>
              {plan.notifications ? "App permissions" : "Location access"}
            </Text>
            <Text style={[s.note, { lineHeight: 21 }]}>
              {plan.notifications
                ? plan.location
                  ? "Android will ask for location and notification access separately."
                  : "Android will ask for notification access."
                : "Allow approximate location while using Sozo to continue."}
            </Text>
            {(["location", "notifications"] as const).map(
              (kind) =>
                plan[kind] && (
                  <View
                    key={kind}
                    style={[
                      s.row,
                      { alignItems: "flex-start", paddingVertical: 5 },
                    ]}
                  >
                    <View style={s.circle}>
                      <Icon name={kind === "location" ? "pin" : "bell"} />
                    </View>
                    <View style={{ flex: 1, gap: 5 }}>
                      <Text style={s.name}>
                        {kind === "location"
                          ? "Approximate location"
                          : "Notifications"}
                      </Text>
                      <Text style={[s.note, { lineHeight: 20 }]}>
                        {kind === "notifications"
                          ? "Allow alerts when they become available."
                          : driver
                            ? "Required to go online. Sozo doesn’t track your trips."
                            : "Required to continue. Precise location isn’t needed."}
                      </Text>
                    </View>
                  </View>
                ),
            )}
            {!!message && (
              <Text accessibilityLiveRegion="polite" style={s.note}>
                {message}
              </Text>
            )}
          </View>
        </GalleryMotion>
      </ScrollView>
      <View style={{ padding: 20, gap: 10 }}>
        <Button
          label={blocked ? "Open settings" : "Grant permissions"}
          loading={busy}
          disabled={busy}
          onPress={() => void grant()}
        />
      </View>
    </ThemedPage>
  ) : null;
  const sheet = notice ? (
    <Sheet title="You’re offline" close={() => show("")}>
      <Text style={s.note}>{notice}</Text>
      <Button label="Got it" onPress={() => show("")} />
    </Sheet>
  ) : null;
  return { screen, checking, sheet, goOnline, busy };
}
