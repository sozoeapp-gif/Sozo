import { supportEmail } from "./accountInfo";
import { GoogleRecovery } from "./GoogleRecovery";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Linking,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { ThemedPage } from "./ThemeArt";
import { Button, colors, Icon, s, type SymbolName } from "./base";
import { Motion } from "./motion";
import {
  helpDestination,
  type HelpAction,
  type HelpPage,
} from "./helpNavigation";

function HelpRow({
  icon,
  label,
  onPress,
}: {
  icon: SymbolName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.panel,
        s.row,
        {
          minHeight: 60,
          borderRadius: 14,
          padding: 14,
          gap: 12,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Icon name={icon} color={colors.accent} />
      <Text style={[s.name, { flex: 1 }]}>{label}</Text>
      <Icon name="right" />
    </Pressable>
  );
}

export function AccountHelp({
  leave,
  signedIn = false,
}: {
  leave: (retry: boolean) => void;
  signedIn?: boolean;
}) {
  const [page, setPage] = useState<HelpPage>("S06");
  const [mailError, setMailError] = useState(false);
  const leaving = useRef(false);
  const act = useCallback(
    (action: HelpAction) => {
      if (leaving.current) return;
      const next = helpDestination(page, action);
      if (next === "S02" || next === "S03") {
        leaving.current = true;
        leave(next === "S03");
      } else setPage(next);
    },
    [leave, page],
  );
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      act("back");
      return true;
    });
    return () => sub.remove();
  }, [act]);
  if (page === "S07")
    return (
      <GoogleRecovery
        signedIn={signedIn}
        back={() => act("back")}
        login={() => act("login")}
        help={() => act("support")}
      />
    );
  return (
    <ThemedPage style={s.page}>
      <View
        style={{ height: 62, paddingHorizontal: 11, justifyContent: "center" }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => act("back")}
          style={({ pressed }) => [
            s.circle,
            { backgroundColor: pressed ? colors.soft : "transparent" },
          ]}
        >
          <Icon name="back" />
        </Pressable>
      </View>
      <ScrollView key={page} contentContainerStyle={{ padding: 20 }}>
        <Motion>
          <View style={{ gap: 16 }}>
            <Text
              accessibilityRole="header"
              accessibilityLiveRegion="polite"
              style={s.title}
            >
              {page === "S06" ? "Trouble signing in?" : "Help"}
            </Text>
            {page === "S06" ? (
              <>
                <Text style={s.note}>Check which Google account you used.</Text>
                <HelpRow
                  icon="shield"
                  label="Recover account"
                  onPress={() => act("recover")}
                />
                <HelpRow
                  icon="help"
                  label="Get help"
                  onPress={() => act("support")}
                />
              </>
            ) : (
              <>
                <Text style={s.name}>Account access</Text>
                <Text style={s.note}>
                  Check your connection and update Google Play services. Then
                  try the Google account you used to join Sozo.
                </Text>
                <Text style={s.note}>
                  Email {supportEmail} for sign-in help. Never include a
                  password or verification code.
                </Text>
                <Button
                  label="Email support"
                  tone="accent"
                  onPress={() => {
                    setMailError(false);
                    void Linking.openURL(
                      "mailto:" +
                        supportEmail +
                        "?subject=Sozo%20sign-in%20help",
                    ).catch(() => setMailError(true));
                  }}
                />
                {mailError && (
                  <Text selectable accessibilityRole="alert" style={s.note}>
                    No email app available. Contact {supportEmail} from another
                    device.
                  </Text>
                )}
              </>
            )}
          </View>
        </Motion>
      </ScrollView>
      <View
        style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}
      >
        <Button
          label={
            signedIn
              ? "Back to Help"
              : page === "S06"
                ? "Try another account"
                : "Back to sign-in"
          }
          onPress={() => act(!signedIn && page === "S06" ? "retry" : "login")}
        />
      </View>
    </ThemedPage>
  );
}
