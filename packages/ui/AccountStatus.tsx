import React from "react";
import {
  Image,
  ScrollView,
  Text,
  View,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Icon, s, colors } from "./base";
import driver from "./driver.webp";
const steps = [
  ["user", "Personal details", "Start"],
  ["truck", "Vehicle", "Next"],
  ["doc", "Documents", "0 of 4"],
  ["list", "Review", "Locked"],
] as const;
const labels = {
  D01: ["Driver setup", "Complete these steps to start taking jobs."],
  D08: [
    "Application in review",
    "Documents submitted. New work stays locked until approval.",
  ],
  D09: [
    "Correction required",
    "Review your application before submitting again.",
  ],

  error: ["Couldn’t check your profile", ""],
};
export function AccountStatus({
  screen,
  continueSetup,
  account,
  retry,
  error,
}: {
  screen: keyof typeof labels;
  continueSetup?: () => void;
  account: () => void;
  retry: () => void;
  error?: string;
}) {
  const { height } = useWindowDimensions();
  return (
    <SafeAreaView style={s.page}>
      <View style={[s.between, { paddingHorizontal: 20, height: 64 }]}>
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
          <Text style={s.note}>{error || labels[screen][1]}</Text>
          {screen === "D01" &&
            steps.map(([icon, label, status]) => (
              <View key={label} style={[s.row, { minHeight: 58 }]}>
                <View style={[s.circle, { backgroundColor: colors.soft }]}>
                  <Icon name={icon} />
                </View>
                <Text style={[s.name, { flex: 1 }]}>{label}</Text>
                <Text style={s.note}>{status}</Text>
                <Icon name="right" />
              </View>
            ))}
        </View>
      </ScrollView>
      <View style={{ padding: 20 }}>
        {screen === "D01" ? (
          <Button label="Continue" onPress={continueSetup ?? account} />
        ) : (
          <Button label={error ? "Retry" : "Check status"} onPress={retry} />
        )}
      </View>
    </SafeAreaView>
  );
}
