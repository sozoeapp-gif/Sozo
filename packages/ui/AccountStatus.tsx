import React from "react";
import {
  Image,
  ScrollView,
  Text,
  View,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { ThemedPage } from "./ThemeArt";
import { Button, Icon, s, colors } from "./base";
import driver from "./driver.webp";
const steps = [
  ["user", "Personal details", "From licence"],
  ["truck", "Vehicle", "From RC"],
  ["doc", "Documents", "View"],
  ["list", "Review", "View"],
] as const;
const labels = {
  D01: ["Driver setup", "Complete these steps to start taking jobs."],
  D08: [
    "Application in review",
    "Documents submitted. New work stays locked until approval.",
  ],
  D09: [
    "Review your documents",
    "Check the requested corrections before submitting again.",
  ],
  D10: ["Application rejected", "Check your inbox for the review decision."],

  error: ["Couldn’t check your profile", ""],
};
export function AccountStatus({
  documents,
  message,
  fix,
  screen,
  continueSetup,
  account,
  retry,
  error,
}: {
  message?: string;
  fix?: () => void;
  documents?: {
    details: (page: "D02" | "D03") => void;
    label: string;
    open: () => void;
    review: () => void;
  };
  screen: keyof typeof labels;
  continueSetup?: () => void;
  account: () => void;
  retry: () => void;
  error?: string;
}) {
  const { height } = useWindowDimensions();
  return (
    <ThemedPage style={s.page}>
      <View style={[s.between, { paddingHorizontal: 20, minHeight: 64 }]}>
        <Text style={s.logo}>Sozo</Text>
        <Pressable
          style={s.circle}
          accessibilityRole="button"
          accessibilityLabel="Account"
          onPress={account}
        >
          <Icon name="user" />
        </Pressable>
      </View>
      <ScrollView>
        {screen.startsWith("D") && (
          <Image
            source={driver}
            style={{ width: "100%", height: Math.min(220, height * 0.23) }}
          />
        )}
        <View style={{ padding: 20, gap: 14 }}>
          <Text accessibilityRole="header" style={s.title}>
            {labels[screen][0]}
          </Text>
          <Text style={s.note}>{error || message || labels[screen][1]}</Text>
          {screen === "D01" &&
            steps.map(([icon, label, status]) => (
              <Pressable
                key={label}
                disabled={!documents}
                accessibilityRole="button"
                onPress={
                  icon === "doc"
                    ? documents?.open
                    : icon === "list"
                      ? documents?.review
                      : () =>
                          documents?.details(icon === "user" ? "D02" : "D03")
                }
                style={[s.row, { minHeight: 58 }]}
              >
                <View style={s.circle}>
                  <Icon name={icon} />
                </View>
                <Text style={[s.name, { flex: 1 }]}>{label}</Text>
                <Text
                  style={[
                    s.note,
                    {
                      maxWidth: "33%",
                      textAlign: "right",
                      color: colors.accent,
                    },
                  ]}
                >
                  {icon === "doc" && documents ? documents.label : status}
                </Text>
                <Icon name="right" />
              </Pressable>
            ))}
        </View>
      </ScrollView>
      <View style={{ padding: 20 }}>
        {screen === "D09" ? (
          <Button label="View documents" onPress={fix ?? retry} />
        ) : screen === "D01" ? (
          <Button label="Continue" onPress={continueSetup ?? account} />
        ) : (
          <Button label={error ? "Retry" : "Check status"} onPress={retry} />
        )}
      </View>
    </ThemedPage>
  );
}
