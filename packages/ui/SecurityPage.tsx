import React, { useState, useRef } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, colors, Icon, s, Sheet } from "./base";
import { AccessLayout } from "./GoogleRecovery";
import type { LoginDevice } from "../types/database";

function Plain({
  label,
  press,
  disabled = false,
}: {
  label: string;
  press: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => ({
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text style={[s.name, { color: colors.accent }]}>{label}</Text>
    </Pressable>
  );
}
export function AccessNotice({
  restricted,
  back,
  action,
  help,
  error,
}: {
  restricted: boolean;
  back: () => void;
  action: () => void;
  help: () => void;
  error: string;
}) {
  return (
    <AccessLayout back={back}>
      <Text accessibilityRole="header" style={s.title}>
        {restricted ? "Access restricted" : "Sign in again"}
      </Text>
      <Text style={s.note}>
        {restricted
          ? "This account can’t open this page."
          : "Your session expired. Sign in to continue."}
      </Text>
      {restricted && (
        <View style={s.panel}>
          <Text style={s.name}>Check your account</Text>
          <Text style={s.note}>
            Try the Google account you used to join Sozo.
          </Text>
        </View>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: colors.error }}>
          {error}
        </Text>
      )}
      <Button
        label={restricted ? "Switch account" : "Sign in"}
        onPress={action}
      />
      {restricted && <Plain label="Get help" press={help} />}
    </AccessLayout>
  );
}
export function SecurityPage({
  devices,
  back,
  confirm,
  logout,
  revoke,
  requestLogout,
  busy,
  error,
  refresh,
}: {
  devices?: LoginDevice[];
  back: () => void;
  confirm: boolean;
  logout: () => void;
  revoke: (login: number) => Promise<void>;
  requestLogout: () => void;
  busy: boolean;
  error: string;
  refresh: () => void;
}) {
  const [target, choose] = useState<LoginDevice>();
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const [message, notify] = useState("");
  async function remove() {
    if (!target || lock.current || target.current) return;
    lock.current = true;
    setPending(true);
    try {
      await revoke(target.login);
      notify("Session signed out.");
    } catch {
      notify("Couldn’t confirm sign-out. Refresh the list and try again.");
    } finally {
      lock.current = false;
      setPending(false);
      choose(undefined);
    }
  }
  return (
    <SafeAreaView style={s.page}>
      <View
        style={{ height: 62, paddingHorizontal: 11, justifyContent: "center" }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          disabled={busy}
          onPress={back}
          style={[s.circle, { backgroundColor: "transparent" }]}
        >
          <Icon name="back" />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, flexGrow: 1 }}>
        <Text accessibilityRole="header" style={s.title}>
          {confirm ? "Sign out?" : "Security"}
        </Text>
        {confirm ? (
          <>
            <Text style={s.note}>
              You’ll need to sign in again to manage your bookings.
            </Text>
            <Plain label="Cancel" disabled={busy} press={back} />
          </>
        ) : (
          <>
            <View style={s.row}>
              <Icon name="shield" />
              <Text style={s.note}>Signed in with Google</Text>
            </View>
            <Text style={s.name}>Devices</Text>
            {devices?.map((device) => (
              <Pressable
                key={device.login}
                disabled={device.current}
                accessibilityRole={device.current ? "text" : "button"}
                onPress={() => choose(device)}
                style={[s.panel, s.row]}
              >
                <Icon name={device.current ? "phone" : "time"} />
                <View style={{ flex: 1, gap: 5 }}>
                  <Text style={s.name}>
                    {device.current ? "This phone · " : ""}
                    {device.app === "customer" ? "Customer" : "Driver"}
                  </Text>
                  <Text style={s.note}>
                    {device.current
                      ? "Current session"
                      : new Date(device.seen).toLocaleString()}
                  </Text>
                  {!device.current && (
                    <Text style={s.note}>Sign out this session</Text>
                  )}
                </View>
                {!device.current && <Icon name="right" />}
              </Pressable>
            ))}
            {!devices?.length && (
              <Text style={s.note}>
                Session list unavailable. Check your connection and refresh.
              </Text>
            )}
            {!!message && (
              <Text accessibilityLiveRegion="polite" style={s.note}>
                {message}
              </Text>
            )}
            <Plain
              label="Refresh"
              press={() => {
                notify("");
                refresh();
              }}
            />
            <Plain label="Sign out of this device" press={requestLogout} />
          </>
        )}
        {!!error && (
          <Text accessibilityRole="alert" style={{ color: colors.error }}>
            {error}
          </Text>
        )}
      </ScrollView>
      {confirm && (
        <View style={{ padding: 20 }}>
          <Button label="Sign out" loading={busy} onPress={logout} />
        </View>
      )}
      <Sheet
        title={target ? "Sign out this session?" : ""}
        close={() => {
          if (!pending) choose(undefined);
        }}
      >
        <Text style={s.note}>
          The other session will need to sign in again. This session will stay
          active.
        </Text>
        <Button label="Sign out" loading={pending} onPress={remove} />
        <Plain
          label="Cancel"
          disabled={pending}
          press={() => choose(undefined)}
        />
      </Sheet>
    </SafeAreaView>
  );
}
