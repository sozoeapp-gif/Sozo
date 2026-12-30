import { accountInfo } from "./accountInfo";
import React, { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { Button, colors, Icon, s, Sheet } from "./base";
import { useReducedMotion } from "./motion";

import night from "./night.webp";

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#052032" },
  backdrop: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
  brand: {
    color: "white",
    fontSize: 44,
    lineHeight: 51,
    letterSpacing: -2.4,
    fontWeight: "800",
  },
  title: {
    color: "white",
    fontWeight: "700",
    letterSpacing: -1.3,
    marginBottom: 22,
  },
  action: {
    ...s.button,
    backgroundColor: colors.surface,
    paddingHorizontal: 44,
    paddingVertical: 10,
  },
  label: {
    fontWeight: "600",
    color: colors.ink,
    fontSize: 20,
    lineHeight: 29,
    letterSpacing: -0.15,
    textAlign: "center",
    flexShrink: 1,
  },
});
function useEntrance() {
  const reduced = useReducedMotion();
  const logo = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const options = {
      toValue: 1,
      easing: Easing.bezier(0.2, 0.75, 0.22, 1),
      useNativeDriver: Platform.OS !== "web",
    };
    const animation = Animated.parallel([
      Animated.timing(logo, { ...options, duration: 760 }),
      Animated.timing(title, { ...options, duration: 550, delay: 120 }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [logo, title, reduced]);
  return reduced
    ? {}
    : {
        logo: {
          opacity: logo.interpolate({
            inputRange: [0, 1],
            outputRange: [0.1, 1],
          }),
          transform: [
            {
              translateY: logo.interpolate({
                inputRange: [0, 1],
                outputRange: [-14, 0],
              }),
            },
            {
              scale: logo.interpolate({
                inputRange: [0, 0.7, 1],
                outputRange: [0.8, 1.035, 1],
              }),
            },
          ],
        },
        title: {
          opacity: title.interpolate({
            inputRange: [0, 1],
            outputRange: [0.18, 1],
          }),
          transform: [
            {
              translateY: title.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        },
      };
}

export function Welcome({
  role,
  onStart,
}: {
  role: "customer" | "driver";
  onStart: () => void;
}) {
  const { width } = useWindowDimensions();
  const safe = useSafeAreaInsets();
  const gutter = width < 360 ? 16 : 20;
  const fontSize = Math.min(42, Math.max(31, width * 0.09));
  const entrance = useEntrance();
  return (
    <View style={styles.screen}>
      <Image
        accessible={false}
        source={night}
        resizeMode="cover"
        style={styles.backdrop}
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="nightShade" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="55%" stopColor="#06130D" stopOpacity={0} />
              <Stop offset="100%" stopColor="#06130D" stopOpacity={0.81} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#nightShade)" />
        </Svg>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingLeft: gutter + safe.left,
          paddingRight: gutter + safe.right,
          paddingTop: Math.max(38, safe.top + 10),
          paddingBottom: Math.max(38, safe.bottom + 12),
        }}
      >
        <Animated.Text style={[styles.brand, entrance.logo]}>
          Sozo
        </Animated.Text>
        <View style={{ flex: 1, minHeight: 32 }} />
        <Animated.Text
          accessibilityRole="header"
          style={[
            styles.title,
            { fontSize, lineHeight: fontSize * 1.15 },
            entrance.title,
          ]}
        >
          {role === "driver" ? "Drive with Sozo" : "Send a load"}
        </Animated.Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Get started"
          onPress={onStart}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.label}>Get started</Text>
          <View
            pointerEvents="none"
            style={{ position: "absolute", right: 16 }}
          >
            <Icon name="arrow" size={24} />
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

type Profile = {
  name: string;
  email: string;
  photo: string | null;
  initials: string;
};

export function ProfileRow({
  profile,
  chevron = true,
}: {
  profile: Profile;
  chevron?: boolean;
}) {
  const [loaded, setLoaded] = React.useState(false);
  return (
    <>
      <View
        style={{
          width: 58,
          height: 58,
          borderRadius: 29,
          backgroundColor: colors.honey,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {!loaded && (
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#412B00" }}>
            {profile.initials}
          </Text>
        )}
        {profile.photo && (
          <Image
            source={{ uri: profile.photo }}
            accessibilityLabel="Google profile photo"
            style={{
              position: "absolute",
              width: 58,
              height: 58,
              borderRadius: 29,
              opacity: loaded ? 1 : 0,
            }}
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(false)}
          />
        )}
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        {!!profile.name && <Text style={s.name}>{profile.name}</Text>}
        {!!profile.email && <Text style={s.note}>{profile.email}</Text>}
      </View>
      {chevron && <Icon name="right" />}
    </>
  );
}

export function AccountSpinner() {
  const reduced = useReducedMotion();
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const spin = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
        isInteraction: false,
      }),
    );
    spin.start();
    return () => spin.stop();
  }, [turn, reduced]);
  return (
    <Animated.View
      style={{
        width: 34,
        height: 34,
        borderWidth: 3,
        borderRadius: 17,
        borderColor: colors.line,
        borderTopColor: colors.ink,
        transform: [
          {
            rotate: reduced
              ? "0deg"
              : turn.interpolate({
                  inputRange: [0, 1],
                  outputRange: ["0deg", "360deg"],
                }),
          },
        ],
      }}
    />
  );
}

function SignInReturn({
  failure,
  slow,
  retry,
  dismiss,
  getHelp,
}: {
  failure: string;
  slow: boolean;
  retry: () => void;
  dismiss: () => void;
  getHelp: () => void;
}) {
  useEffect(() => {
    if (!failure || Platform.OS !== "android") return;
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      dismiss();
      return true;
    });
    return () => handler.remove();
  }, [failure, dismiss]);
  return (
    <>
      <Text
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        style={[s.title, { fontSize: 28 }]}
      >
        {failure ? "Sign-in failed" : "Signing in…"}
      </Text>
      {failure ? (
        <>
          <Text accessibilityRole="alert" style={s.note}>
            {failure}
          </Text>
          <Button label="Retry" onPress={retry} />
          <Pressable
            accessibilityRole="button"
            onPress={getHelp}
            style={({ pressed }) => ({
              minHeight: 44,
              alignItems: "center",
              justifyContent: "center",
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <Text style={[s.name, { color: colors.accent, fontWeight: "500" }]}>
              Get help
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Checking your Google account"
            style={{ alignSelf: "flex-start" }}
          >
            <AccountSpinner />
          </View>
          <Text accessibilityLiveRegion="polite" style={s.note}>
            {slow
              ? "This is taking longer than usual. Check your connection. You can go back while we finish."
              : "Checking your Google account."}
          </Text>
        </>
      )}
    </>
  );
}

export function SignInScreen({
  back,
  profile,
  pending,
  slow,
  failure,
  dismiss,
  getHelp,
  error,
  submit,
  security,
  resumeProfile,
  switchAccount,
}: {
  back: () => void;
  profile: Profile | null;
  pending: "select" | "signOut" | "checking" | null;
  slow: boolean;
  failure: string;
  dismiss: () => void;
  getHelp: () => void;
  error: string;
  submit: () => void;
  security?: () => void;
  resumeProfile?: () => void;
  switchAccount: () => void;
}) {
  const busy = pending !== null;
  const switching = !!profile && pending === "select";
  const submitting = busy && !switching;
  const insets = useSafeAreaInsets();
  const [info, openInfo] = React.useState<keyof typeof accountInfo>();
  return (
    <View style={styles.screen}>
      <Sheet title={info ?? ""} close={() => openInfo(undefined)}>
        <ScrollView>
          <Text style={s.note}>{info && accountInfo[info]}</Text>
        </ScrollView>
      </Sheet>
      <Image
        source={night}
        accessible={false}
        resizeMode="cover"
        style={styles.backdrop}
      />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: Math.max(22, insets.top),
        }}
      >
        <View style={[s.row, { paddingLeft: insets.left + 10 }]}>
          <Pressable
            accessibilityLabel="Back"
            accessibilityRole="button"
            style={[s.circle, { backgroundColor: "transparent" }]}
            onPress={failure ? dismiss : back}
          >
            <Icon name="back" color="white" />
          </Pressable>
          <Text style={[s.logo, { color: "white", fontSize: 26 }]}>Sozo</Text>
        </View>
        <View style={{ flex: 1, minHeight: 48 }} />
        <View
          style={[
            s.sheet,
            {
              paddingTop: 34,
              minHeight: 316,
              paddingBottom: Math.max(34, insets.bottom + 10),
              paddingLeft: 20 + insets.left,
              paddingRight: 20 + insets.right,
            },
          ]}
        >
          {pending === "checking" || failure ? (
            <SignInReturn
              getHelp={getHelp}
              failure={failure}
              slow={slow}
              retry={switchAccount}
              dismiss={dismiss}
            />
          ) : (
            <>
              <Text
                accessibilityRole="header"
                style={[s.title, { fontSize: 28 }]}
              >
                {profile ? "Signed in" : "Welcome to Sozo"}
              </Text>
              {profile ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={[
                    profile.name,
                    profile.email,
                    "Switch account",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  accessibilityState={{ disabled: busy, busy: switching }}
                  disabled={busy}
                  onPress={switchAccount}
                  style={({ pressed }) => [
                    s.row,
                    { opacity: pressed ? 0.65 : 1 },
                  ]}
                >
                  <ProfileRow
                    key={profile.photo ?? profile.email}
                    profile={profile}
                  />
                </Pressable>
              ) : (
                <Text style={[s.name, { fontWeight: "400", fontSize: 16 }]}>
                  Sign in or create an account.
                </Text>
              )}
              {security && profile && (
                <Pressable
                  accessibilityRole="button"
                  disabled={busy}
                  onPress={security}
                  style={[s.row, { minHeight: 44 }]}
                >
                  <Icon name="shield" color={colors.accent} />
                  <Text style={[s.name, { flex: 1 }]}>
                    Security and sessions
                  </Text>
                  <Icon name="right" />
                </Pressable>
              )}
              {resumeProfile && (
                <Button label="Confirm profile" onPress={resumeProfile} />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: busy, busy: submitting }}
                disabled={busy}
                onPress={submit}
                style={({ pressed }) => [
                  s.button,
                  {
                    marginTop: 10,
                    backgroundColor: pressed ? colors.soft : "white",
                    borderWidth: 1,
                    borderColor: "#85898C",
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    gap: 11,
                  },
                ]}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.ink} />
                ) : (
                  !profile && <GoogleMark />
                )}
                <Text
                  style={[
                    s.name,
                    { flexShrink: 1, fontWeight: "500", textAlign: "center" },
                  ]}
                >
                  {submitting
                    ? pending === "signOut"
                      ? "Signing out…"
                      : "Signing in…"
                    : profile
                      ? "Sign out"
                      : "Continue with Google"}
                </Text>
              </Pressable>
              {profile && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: busy, busy: switching }}
                  disabled={busy}
                  onPress={switchAccount}
                  style={({ pressed }) => [
                    s.row,
                    {
                      minHeight: 48,
                      justifyContent: "center",
                      opacity: pressed ? 0.65 : 1,
                    },
                  ]}
                >
                  {switching && <ActivityIndicator color={colors.accent} />}
                  <Text
                    style={[
                      s.name,
                      {
                        color: colors.accent,
                        fontWeight: "500",
                        textAlign: "center",
                      },
                    ]}
                  >
                    {switching ? "Choosing account…" : "Switch account"}
                  </Text>
                </Pressable>
              )}
              {error ? (
                <Text
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                  style={[s.note, { textAlign: "center", color: "#A32727" }]}
                >
                  {error}
                </Text>
              ) : null}
              {!profile && (
                <View style={{ marginTop: "auto", paddingTop: 12 }}>
                  <Text
                    style={[
                      s.note,
                      { textAlign: "center", fontSize: 13, lineHeight: 21 },
                    ]}
                  >
                    By continuing, you agree to our{"\n"}
                    <Text
                      accessibilityRole="link"
                      onPress={() => openInfo("Terms of service")}
                      style={{ textDecorationLine: "underline" }}
                    >
                      Terms of Service
                    </Text>{" "}
                    and{" "}
                    <Text
                      accessibilityRole="link"
                      onPress={() => openInfo("Privacy policy")}
                      style={{ textDecorationLine: "underline" }}
                    >
                      Privacy Policy
                    </Text>
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

export function GoogleMark() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.09-1.92 3.27-4.75 3.27-8.1z"
      />
      <Path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <Path
        fill="#FBBC05"
        d="M5.84 14.1a6.61 6.61 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88z"
      />
      <Path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38z"
      />
    </Svg>
  );
}
