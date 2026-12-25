import { Platform } from "react-native";
import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useReducedMotion } from "./motion";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { paths } from "./icons";

export const colors = {
  accent: "#173553",
  page: "#FFFFFF",
  soft: "#F3F4F6",
  gold: "#FFBF24",
  honey: "#FFF0C3",
  primary: "#10141B",
  ink: "#111923",
  muted: "#505966",
  line: "#DFE3E4",
  surface: "#FFFFFF",
  error: "#952F22",
  success: "#22593E",
};
const c = colors;
export type SymbolName = keyof typeof paths;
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
  panel: { backgroundColor: c.soft, borderRadius: 18, padding: 16, gap: 14 },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    minHeight: 54,
    borderRadius: 13,
    backgroundColor: c.primary,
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
    backgroundColor: c.surface,
    borderColor: "#16293F17",
    flexDirection: "row",
    boxShadow: "0 4px 14px #10243816",
  },
  overlay: {
    flex: 1,
    backgroundColor: "#11192355",
    justifyContent: "flex-end",
  },
  logo: { fontSize: 30, fontWeight: "800", letterSpacing: -1.65, color: c.ink },
});
export function Button({
  label,
  icon,
  onPress,
  compact = false,
  tone = "primary",
  disabled = false,
  loading = false,
}: {
  label: string;
  icon?: SymbolName;
  onPress: () => void;
  compact?: boolean;
  tone?: "primary" | "soft" | "ink" | "error";
  disabled?: boolean;
  loading?: boolean;
}) {
  const foreground = disabled
    ? c.muted
    : tone === "error"
      ? "#902A26"
      : tone === "soft"
        ? c.ink
        : c.surface;
  const reduced = useReducedMotion();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      aria-busy={loading}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        { backgroundColor: disabled ? "#E3E6E6" : c[tone] },
        !disabled &&
          tone === "error" && {
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: "#D7ABA8",
          },
        compact && { minHeight: 46, paddingHorizontal: 12, borderRadius: 26 },
        pressed && { opacity: 0.72 },
      ]}
    >
      {loading ? (
        reduced ? (
          <Icon name="time" color={foreground} />
        ) : (
          <ActivityIndicator color={foreground} />
        )
      ) : (
        icon && (
          <Icon
            name={icon}
            size={19}
            color={icon === "play" ? c.gold : foreground}
          />
        )
      )}
      <Text
        style={[
          s.name,
          { color: foreground, flexShrink: 1, textAlign: "center" },
          compact && { fontSize: 15 },
        ]}
      >
        {label}
      </Text>
      {!loading && icon === "time" && (
        <Icon name="down" size={15} color={foreground} />
      )}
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
            paddingRight: __DEV__ && Platform.OS === "android" ? 62 : 20,
          },
        ]}
      >
        <Text style={s.logo}>Sozo</Text>
        <View style={s.row}>
          {driver && (
            <Pressable
              onPress={() => set("Earnings")}
              style={{
                backgroundColor: c.ink,
                borderRadius: 24,
                paddingHorizontal: 10,
                paddingVertical: 9,
              }}
            >
              <Text style={[s.name, { color: c.surface, fontSize: 14 }]}>
                ₹1,450 today
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={() => set("Notifications")}
            accessibilityLabel="Notifications"
            style={s.circle}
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
                backgroundColor: c.gold,
              }}
            />
          </Pressable>
        </View>
      </View>
      {children(set)}
      <Tabs
        driver={driver}
        selected={0}
        onChange={(i, label) => (i ? set(label) : close())}
      />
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
  centered = false,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
  centered?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <Modal
      visible={!!title}
      animationType={reduced ? "none" : centered ? "fade" : "slide"}
      transparent
      onRequestClose={close}
    >
      <View
        style={[
          s.overlay,
          centered && { justifyContent: "center", padding: 16 },
        ]}
      >
        <Pressable
          accessibilityLabel="Dismiss"
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <SafeAreaView
          edges={["bottom"]}
          style={[
            s.sheet,
            {
              width: "100%",
              maxWidth: 520,
              alignSelf: "center",
              maxHeight: "90%",
            },
            centered && { borderRadius: 26 },
          ]}
        >
          <View style={s.between}>
            <Text style={[s.title, { fontSize: 24, flex: 1 }]}>{title}</Text>
            <Pressable
              accessibilityLabel="Close"
              accessibilityRole="button"
              style={s.circle}
              onPress={close}
            >
              <Icon name="close" />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 15, padding: 2 }}
          >
            {children}
          </ScrollView>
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

export function Tabs({
  driver = false,
  selected,
  onChange,
}: {
  driver?: boolean;
  selected: number;
  onChange: (index: number, label: string) => void;
}) {
  return (
    <View
      accessibilityRole="tablist"
      style={[s.tabs, !driver && { marginHorizontal: "5%" }]}
    >
      {(driver ? driverTabs : customerTabs).map(([label, icon], i) => (
        <Pressable
          key={label}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === selected }}
          aria-selected={i === selected}
          style={[s.tab, i === selected && { backgroundColor: c.ink }]}
          onPress={() => onChange(i, label)}
        >
          <Icon name={icon} color={i !== selected ? c.muted : c.surface} />
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: i !== selected ? c.muted : c.surface,
            }}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
