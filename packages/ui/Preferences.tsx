import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  Linking,
  Modal,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, colors, Icon, s } from "./base";
import { GalleryMotion, useReducedMotion } from "./motion";

const labels = {
  booking: "Booking updates",
  payments: "Payment updates",
  news: "Product news",
};
type Updates = Record<keyof typeof labels, boolean>;
export type Store = {
  read: () => Promise<Updates>;
  save: (updates: Updates) => Promise<void>;
};
type Page = "notifications" | "location";
async function permission(page: Page) {
  if (Platform.OS !== "android") return "Check device settings";
  const { check, PERMISSIONS: p } = PermissionsAndroid;
  if (page === "notifications") {
    if (Number(Platform.Version) < 33) return "Check device settings";
    return (await check(p.POST_NOTIFICATIONS)) ? "Allowed" : "Off";
  }
  return (await check(p.ACCESS_FINE_LOCATION))
    ? "Precise"
    : (await check(p.ACCESS_COARSE_LOCATION))
      ? "Approximate"
      : "Off";
}

export function Preferences({
  page,
  driver,
  store,
  close,
}: {
  page: Page;
  driver: boolean;
  store: Store;
  close: (saved: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const notifications = page === "notifications";
  const [status, setStatus] = useState("Checking…");
  const [deviceError, setDeviceError] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [reason, setReason] = useState("");
  const requestingRef = useRef(false);
  async function requestLocation() {
    if (requestingRef.current || Platform.OS !== "android" || notifications)
      return;
    requestingRef.current = true;
    setRequesting(true);
    setReason("");
    setDeviceError(false);
    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      );
      setBlocked(result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN);
      if (result === PermissionsAndroid.RESULTS.DENIED)
        setReason(
          "Access declined. You can continue without sharing your location.",
        );
      setStatus(await permission("location"));
    } catch {
      setDeviceError(true);
    } finally {
      requestingRef.current = false;
      setRequesting(false);
    }
  }
  const [updates, setUpdates] = useState<Updates>();
  const [saved, setSaved] = useState<Updates>();
  const changed =
    !!updates &&
    (Object.keys(labels) as (keyof Updates)[]).some(
      (key) => updates[key] !== saved?.[key],
    );
  function change(key: keyof Updates, value: boolean) {
    if (lock.current) return;
    setError("");
    setUpdates((prev) => prev && { ...prev, [key]: value });
  }
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);
  const storage = useRef(store).current;
  useEffect(() => {
    let revision = 0;
    function refresh() {
      const current = ++revision;
      void permission(page)
        .catch(() => "Check device settings")
        .then((value) => {
          if (current === revision) setStatus(value);
        });
    }
    refresh();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") refresh();
    });
    return () => {
      revision++;
      sub.remove();
    };
  }, [page]);
  useEffect(() => {
    if (!notifications) return;
    let live = true;
    void storage
      .read()
      .then((value) => {
        if (live) {
          setSaved(value);
          setUpdates(value);
        }
      })
      .catch(() => {
        if (live) setError("Could not load your preferences.");
      });
    return () => {
      live = false;
    };
  }, [notifications, storage, attempt]);
  async function save() {
    if (lock.current || !updates || !changed) return;
    lock.current = true;
    setSaving(true);
    setError("");
    try {
      await storage.save(updates);
      close(true);
    } catch {
      lock.current = false;
      setSaving(false);
      setError("Could not save your preferences. Try again.");
    }
  }
  function back() {
    if (!lock.current) close(false);
  }
  const allowed = status === "Precise" || status === "Approximate";
  return (
    <Modal
      visible
      animationType={reduced ? "none" : "slide"}
      onRequestClose={back}
    >
      <SafeAreaView style={s.page}>
        <View
          style={{
            height: 62,
            paddingHorizontal: 11,
            justifyContent: "center",
          }}
        >
          <Pressable
            style={[s.circle, { backgroundColor: "transparent" }]}
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={back}
            disabled={saving}
          >
            <Icon name="back" />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <Text accessibilityRole="header" style={s.title}>
            {notifications ? "Notifications" : "Location access"}
          </Text>
          {notifications ? (
            <>
              <Text style={s.name}>Updates</Text>
              {updates ? (
                (Object.keys(labels) as (keyof Updates)[]).map((key) => (
                  <View key={key} style={[s.between, { gap: 0 }]}>
                    <Pressable
                      accessible={false}
                      importantForAccessibility="no-hide-descendants"
                      disabled={saving}
                      onPress={() => change(key, !updates[key])}
                      style={[
                        s.between,
                        { flex: 1, minHeight: 52, paddingRight: 6 },
                      ]}
                    >
                      <Text style={[s.name, { flex: 1 }]}>{labels[key]}</Text>
                      <Text style={s.note}>{updates[key] ? "On" : "Off"}</Text>
                    </Pressable>
                    <Switch
                      accessibilityLabel={labels[key]}
                      disabled={saving}
                      value={updates[key]}
                      trackColor={{ true: colors.accent, false: colors.line }}
                      thumbColor={colors.surface}
                      onValueChange={(value) => change(key, value)}
                    />
                  </View>
                ))
              ) : error ? (
                <Button
                  tone="soft"
                  label="Try again"
                  onPress={() => {
                    setError("");
                    retry((n) => n + 1);
                  }}
                />
              ) : (
                <ActivityIndicator
                  accessibilityLabel="Loading preferences"
                  color={colors.accent}
                />
              )}
              {!!error && (
                <GalleryMotion kind="error" key={error}>
                  <Text
                    accessibilityRole="alert"
                    style={{ color: colors.error }}
                  >
                    {error}
                  </Text>
                </GalleryMotion>
              )}
              <View style={{ borderTopWidth: 1, borderColor: colors.line }} />
              <Text style={s.name}>Device alerts</Text>
            </>
          ) : (
            <>
              <View style={s.circle}>
                <Icon name="pin" color={colors.accent} />
              </View>
              <Text style={s.name}>
                {allowed
                  ? "Location allowed"
                  : status === "Off"
                    ? "Manual entry"
                    : "Location permission"}
              </Text>
              <Text style={s.note}>
                {driver
                  ? "This screen does not share your location. Trip tracking is not available yet."
                  : "You can enter a pickup address manually. This screen does not collect your location."}
              </Text>
            </>
          )}
          <Text accessibilityLiveRegion="polite" style={s.note}>
            {status}
          </Text>
          {!notifications &&
            Platform.OS === "android" &&
            status === "Off" &&
            (blocked ? (
              <Text style={s.note}>
                Use Manage access to allow location in Android settings.
              </Text>
            ) : (
              <>
                <Text style={s.note}>
                  Optional · Only approximate location while using Sozo.
                </Text>
                <Button
                  label="Allow approximate location"
                  icon="pin"
                  loading={requesting}
                  disabled={requesting}
                  onPress={() => void requestLocation()}
                />
                {!!reason && (
                  <Text accessibilityLiveRegion="polite" style={s.note}>
                    {reason}
                  </Text>
                )}
              </>
            ))}
          {Platform.OS !== "web" && (
            <Button
              tone="soft"
              icon="gear"
              disabled={requesting}
              label={notifications ? "Manage notifications" : "Manage access"}
              onPress={() => {
                setDeviceError(false);
                void Linking.openSettings().catch(() => setDeviceError(true));
              }}
            />
          )}
          {deviceError && (
            <Text accessibilityRole="alert" style={{ color: colors.error }}>
              Open your device settings and select Sozo to manage permissions.
            </Text>
          )}
          {notifications ? (
            <Text style={s.note}>
              These choices are saved on this device. Push delivery is not
              available yet.
            </Text>
          ) : (
            <>
              <View style={{ borderTopWidth: 1, borderColor: colors.line }} />
              <Text style={s.name}>Your data</Text>
              <View style={s.row}>
                <Icon name="user" />
                <Text style={[s.name, { flex: 1 }]}>
                  Request account deletion
                </Text>
              </View>
              <Text style={s.note}>
                Deletion requests are not available in this build.
              </Text>
            </>
          )}
        </ScrollView>
        {notifications && (
          <View style={{ padding: 20 }}>
            <Button
              label="Save preferences"
              disabled={!changed || saving}
              loading={saving}
              onPress={() => void save()}
            />
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}
