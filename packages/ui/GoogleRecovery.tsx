import React, { useState } from "react";
import {
  Image,
  StyleSheet,
  Linking,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Button, Icon, colors, s } from "./base";
import { createRecoveryLauncher, googleRecoveryUrl } from "./helpNavigation";
import { Motion } from "./motion";
import night from "./night.webp";

const launchRecovery = createRecoveryLauncher((url) => Linking.openURL(url));

export function GoogleRecovery({
  back,
  login,
  help,
  signedIn = false,
}: {
  back: () => void;
  login: () => void;
  help: () => void;
  signedIn?: boolean;
}) {
  const [unavailable, setUnavailable] = useState(false);
  const compact = useWindowDimensions().height <= 670;
  const [opening, setOpening] = useState(false);
  async function recover() {
    if (opening) return;
    setOpening(true);
    try {
      const result = await launchRecovery();
      if (result !== "busy") setUnavailable(result === "unavailable");
    } finally {
      setOpening(false);
    }
  }
  return (
    <AccessLayout back={back}>
      <Text
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        style={s.title}
      >
        Recover account
      </Text>
      <Text style={s.note}>
        Use Google to recover the account you signed in with.
      </Text>
      <Pressable
        accessibilityRole="link"
        disabled={opening}
        accessibilityState={{ busy: opening, disabled: opening }}
        accessibilityLabel="Continue with Google"
        accessibilityHint="Opens Google Account recovery outside Sozo"
        onPress={recover}
        style={({ pressed }) => [
          s.panel,
          {
            padding: 14,
            borderRadius: 14,
            gap: 10,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <Text style={[s.name, { marginTop: 4 }]}>
          {opening ? "Opening Google…" : "Continue with Google"}
        </Text>
        <Text style={s.note}>
          Follow Google’s recovery steps, then return to Sozo and sign in again.
        </Text>
      </Pressable>
      {unavailable && (
        <Text
          accessibilityRole="alert"
          selectable
          style={[s.note, { color: colors.error }]}
        >
          Couldn’t open Google. Try again or open this address on another
          device.{"\n"}
          {googleRecoveryUrl}
        </Text>
      )}
      <Button
        label={signedIn ? "Back to Help" : "Back to sign-in"}
        onPress={login}
      />
      <Pressable
        accessibilityRole="button"
        onPress={help}
        style={({ pressed }) => ({
          alignItems: "center",
          justifyContent: "center",
          minHeight: 44,
          marginTop: compact ? -6 : -8,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Text style={[s.name, { color: colors.accent }]}>Get help</Text>
      </Pressable>
    </AccessLayout>
  );
}
export function AccessLayout({
  artwork = night,
  back,
  children,
}: {
  back: () => void;
  artwork?: React.ComponentProps<typeof Image>["source"];
  children: React.ReactNode;
}) {
  const inset = useSafeAreaInsets();
  const compact = useWindowDimensions().height <= 670;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#052032" }}
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <StatusBar barStyle="light-content" />
      <View
        style={{
          flexGrow: 1,
          flexBasis: compact ? 116 : 150,
          minHeight: inset.top + 100,
        }}
      >
        <Image
          accessible={false}
          source={artwork}
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }]}
        />
        <Svg
          style={StyleSheet.absoluteFill}
          width="100%"
          height="50%"
          pointerEvents="none"
        >
          <Defs>
            <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#031624" stopOpacity={0.5} />
              <Stop offset="1" stopColor="#031624" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#shade)" />
        </Svg>
        <View
          style={[
            s.row,
            { height: 62, marginTop: inset.top, marginLeft: inset.left + 11 },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={back}
            style={({ pressed }) => [
              s.circle,
              { backgroundColor: "transparent", opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Icon name="back" color="white" />
          </Pressable>
          <Text style={[s.logo, { fontSize: 32, color: "white" }]}>Sozo</Text>
        </View>
      </View>
      <View
        style={[
          s.sheet,
          {
            marginTop: -32,
            paddingTop: compact ? 18 : 26,
            paddingBottom: inset.bottom + (compact ? 10 : 18),
            paddingLeft: 20 + inset.left,
            paddingRight: 20 + inset.right,
          },
        ]}
      >
        <Motion>
          <View style={{ gap: compact ? 12 : 17 }}>{children}</View>
        </Motion>
      </View>
    </ScrollView>
  );
}
