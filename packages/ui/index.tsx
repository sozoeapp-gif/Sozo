import { Platform } from "react-native";
import React, { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { paths } from "./icons";

export const colors = {
  accent: "#D4EC74",
  page: "#F0F8CD",
  soft: "#E7F799",
  deep: "#304514",
  ink: "#15191C",
  muted: "#565F64",
  line: "#E2E6DD",
  surface: "#FFFFFF",
  error: "#952F22",
  success: "#22593E",
};
const c = colors;
type SymbolName = keyof typeof paths;
export function Icon({
  name,
  size = 22,
  color = c.ink,
}: {
  name: SymbolName;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: c.page },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -1, color: c.ink },
  name: { fontSize: 17, fontWeight: "700", color: c.ink },
  note: { fontSize: 14, color: c.muted },
  panel: { backgroundColor: c.surface, borderRadius: 20, padding: 16, gap: 14 },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    minHeight: 54,
    borderRadius: 28,
    backgroundColor: c.accent,
    paddingHorizontal: 14,
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: c.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  sheet: {
    padding: 20,
    gap: 15,
    backgroundColor: c.page,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    gap: 3,
    borderRadius: 30,
  },
  tabs: {
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 5,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: "#DCE4C1",
    flexDirection: "row",
    boxShadow: "0 4px 14px #10243816",
  },
  overlay: {
    flex: 1,
    backgroundColor: "#15191C55",
    justifyContent: "flex-end",
  },
  logo: { fontSize: 30, fontWeight: "800", letterSpacing: -1.65, color: c.ink },
});
export function Button({
  label,
  icon,
  onPress,
  compact = false,
}: {
  label: string;
  icon: SymbolName;
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        compact && { minHeight: 46, paddingHorizontal: 12 },
        pressed && { opacity: 0.72 },
      ]}
    >
      <Icon name={icon} size={19} />
      <Text style={[s.name, compact && { fontSize: 15 }]}>{label}</Text>
      {icon === "time" && <Icon name="down" size={15} />}
    </Pressable>
  );
}
const customerTabs = [
  ["Home", "home"],
  ["Orders", "box"],
  ["Account", "user"],
] as const;
const driverTabs = [
  ["Work", "truck"],
  ["Listings", "list"],
  ["Jobs", "jobs"],
  ["Earnings", "earn"],
  ["Account", "user"],
] as const;
export function Phone({
  driver = false,
  children,
}: {
  driver?: boolean;
  children: (open: (title: string) => void) => React.ReactNode;
}) {
  const [panel, set] = useState("");
  const close = () => set("");
  return (
    <SafeAreaView style={s.page}>
      <View
        style={[
          s.between,
          {
            height: 68,
            paddingHorizontal: 20,
            paddingRight:
              __DEV__ &&
              Platform.OS === "android"
                ? 62
                : 20,
          },
        ]}
      >
        <Text style={s.logo}>Sozo</Text>
        <View style={s.row}>
          {driver && (
            <Pressable onPress={() => set("Earnings")}>
              <Text style={[s.name, { color: c.deep }]}>₹1,450 today</Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => set("Notifications")}
            accessibilityLabel="Notifications"
            style={[s.circle, { backgroundColor: "transparent" }]}
          >
            <Icon name="bell" size={25} />
            <View
              style={{
                position: "absolute",
                right: 8,
                top: 7,
                width: 9,
                height: 9,
                borderRadius: 5,
                backgroundColor: c.deep,
              }}
            />
          </Pressable>
        </View>
      </View>
      {children(set)}
      <View style={[s.tabs, !driver && { marginHorizontal: "5%" }]}>
        {(driver ? driverTabs : customerTabs).map(([label, icon], i) => (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: i === 0 }}
            style={[s.tab, i === 0 && { backgroundColor: c.accent }]}
            onPress={() => (i ? set(label) : close())}
          >
            <Icon name={icon} />
            <Text
              style={{
                fontSize: 12,
                fontWeight: "600",
                color: i ? c.muted : c.ink,
              }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      <Sheet title={panel} close={close}>
        <Text style={s.note}>
          This section is planned for a later development step.
        </Text>
      </Sheet>
    </SafeAreaView>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal
      visible={!!title}
      animationType="slide"
      transparent
      onRequestClose={close}
    >
      <View style={s.overlay}>
        <Pressable
          accessibilityLabel="Dismiss"
          style={{ flex: 1 }}
          onPress={close}
        />
        <SafeAreaView edges={["bottom"]} style={s.sheet}>
          <View style={s.between}>
            <Text style={[s.title, { fontSize: 24, flex: 1 }]}>{title}</Text>
            <Pressable
              accessibilityLabel="Close"
              style={s.circle}
              onPress={close}
            >
              <Icon name="close" />
            </Pressable>
          </View>
          {children}
        </SafeAreaView>
      </View>
    </Modal>
  );
}
export const art = {
  day: require("./day.png"),
  map: require("./map.png"),
  van: require("./van.png"),
};
