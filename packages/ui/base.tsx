import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Easing,
  Animated,
  Platform,
} from "react-native";
import { GalleryMotion, useReducedMotion } from "./motion";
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
  stroke = 1.8,
}: {
  name: SymbolName;
  size?: number;
  color?: string;
  stroke?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={paths[name]}
        stroke={color}
        strokeWidth={stroke}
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
    marginBottom: 10,
    marginTop: 2,
    gap: 1,
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderRadius: 36,
    borderWidth: 1,
    backgroundColor: c.surface,
    borderColor: "#16293F17",
    flexDirection: "row",
    boxShadow: "0 7px 24px #10243824, 0 2px 5px #1421310d",
  },
  overlay: {
    flex: 1,
    backgroundColor: "#11192355",
    justifyContent: "flex-end",
  },
  logo: { fontSize: 30, fontWeight: "800", letterSpacing: -1.65, color: c.ink },
});
const AnimatedButton = Animated.createAnimatedComponent(Pressable);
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
  const pulse = React.useRef(new Animated.Value(1)).current;
  function animatePress() {
    if (reduced) return;
    pulse.stopAnimation();
    pulse.setValue(1);
    const step = (toValue: number, duration: number) =>
      Animated.timing(pulse, {
        toValue,
        duration,
        useNativeDriver: Platform.OS !== "web",
        isInteraction: false,
      });
    Animated.sequence([
      step(0.948, 105),
      step(1.012, 120),
      step(1, 75),
    ]).start();
  }
  return (
    <AnimatedButton
      onPressIn={animatePress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      aria-busy={loading}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        s.button,
        { backgroundColor: disabled ? "#E3E6E6" : c[tone] },
        !disabled &&
          tone === "error" && {
            backgroundColor: "transparent",
            borderWidth: 1,
            borderColor: "#D7ABA8",
          },
        compact && { minHeight: 46, paddingHorizontal: 12, borderRadius: 26 },
        !reduced && { transform: [{ scale: pulse }] },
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
    </AnimatedButton>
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
const InDock = React.createContext(false);
export const InboxContext = React.createContext<{
  open: () => void;
  unread: boolean;
} | null>(null);
export function Phone({
  accountHome,
  onAccount,
  driver = false,
  children,
}: {
  driver?: boolean;
  onAccount?: () => void;
  accountHome?: () => void;
  children: (open: (title: string) => void) => React.ReactNode;
}) {
  const [previewTab, preview] = useState(0);
  const inbox = React.useContext(InboxContext);
  const docked = React.useContext(InDock);
  const [panel, set] = useState("");
  const close = () => set("");
  return (
    <SafeAreaView
      edges={docked ? ["top", "left", "right"] : undefined}
      style={s.page}
    >
      <View
        style={[
          s.between,
          {
            height: 68,
            paddingHorizontal: 20,
          },
        ]}
      >
        <Text style={s.logo}>Sozo</Text>
        <View style={s.row}>
          {driver && !onAccount && !accountHome && (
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
            onPress={inbox?.open ?? (() => set("Notifications"))}
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            style={s.circle}
          >
            <Icon name="bell" size={25} />
            {!!inbox?.unread && (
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
            )}
          </Pressable>
        </View>
      </View>
      {previewTab ? (
        <View style={{ flex: 1, padding: 20, gap: 16 }}>
          <Text style={s.title}>
            {(driver ? driverTabs : customerTabs)[previewTab][0]}
          </Text>
          <Text style={s.note}>
            This section is planned for a later development step.
          </Text>
        </View>
      ) : (
        children(set)
      )}
      {!docked && (
        <Tabs
          driver={driver}
          selected={
            previewTab ||
            (accountHome ? (driver ? driverTabs : customerTabs).length - 1 : 0)
          }
          onChange={(i, label) => {
            if (i && label !== "Account") {
              preview(i);
              return;
            }
            preview(0);
            if (!i) accountHome?.();
            else onAccount?.();
          }}
        />
      )}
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
        <DockItem
          key={label}
          label={label}
          icon={icon}
          driver={driver}
          active={i === selected}
          open={() => onChange(i, label)}
        />
      ))}
    </View>
  );
}

function DockItem({
  label,
  icon,
  driver,
  active,
  open,
}: {
  label: string;
  icon: SymbolName;
  driver: boolean;
  active: boolean;
  open: () => void;
}) {
  const reduced = useReducedMotion();
  const progress = React.useRef(new Animated.Value(1)).current;
  React.useEffect(() => {
    if (!active || reduced) {
      progress.setValue(1);
      return;
    }
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 380,
      easing: Easing.bezier(0.2, 0.75, 0.22, 1),
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [active, reduced, progress]);
  const wide = active && !driver;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      aria-selected={active}
      style={{ flex: wide ? 1.22 : 1, minWidth: 0 }}
      onPress={() => {
        if (!active) open();
      }}
    >
      <Animated.View
        style={[
          s.tab,
          { paddingVertical: 5 },
          wide && { flexDirection: "row", gap: 6 },
          active && {
            backgroundColor: c.ink,
            opacity: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0.48, 1],
            }),
            transform: [
              {
                scale: progress.interpolate({
                  inputRange: [0, 0.65, 1],
                  outputRange: [0.9, 1.035, 1],
                }),
              },
            ],
          },
        ]}
      >
        {active ? (
          <GalleryMotion kind="tab">
            <Icon name={icon} size={23} stroke={2.2} color={c.gold} />
          </GalleryMotion>
        ) : (
          <Icon name={icon} size={23} color={c.muted} />
        )}
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            flexShrink: 1,
            fontSize: driver ? 12 : wide ? 14 : 13,
            fontWeight: active ? "700" : "500",
            color: active ? c.surface : c.muted,
          }}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export function TabShell({
  driver,
  account,
  middle,
  select,
  home,
  profile,
}: {
  driver: boolean;
  account: boolean;
  middle: number;
  select: (index: number, last: boolean) => void;
  home: React.ReactNode;
  profile: React.ReactNode;
}) {
  const items = driver ? driverTabs : customerTabs;
  const index = middle || (account ? items.length - 1 : 0);
  const title = items[index][0];
  return (
    <SafeAreaView edges={["bottom"]} style={s.page}>
      <InDock.Provider value={true}>
        <View style={{ flex: 1, display: index === 0 ? "flex" : "none" }}>
          {home}
        </View>
        <View
          style={{
            flex: 1,
            display: index === items.length - 1 ? "flex" : "none",
          }}
        >
          {profile}
        </View>
        {!!middle && (
          <Phone
            driver={driver}
            onAccount={() => select(items.length - 1, true)}
          >
            {() => (
              <View style={{ flex: 1, padding: 20, gap: 16 }}>
                <Text accessibilityRole="header" style={s.title}>
                  {title}
                </Text>
                <View style={s.panel}>
                  <Icon name={items[index][1]} />
                  <Text style={s.note}>
                    {title} will be available in a later build.
                  </Text>
                </View>
              </View>
            )}
          </Phone>
        )}
      </InDock.Provider>
      <Tabs
        driver={driver}
        selected={index}
        onChange={(i) => select(i, i === items.length - 1)}
      />
    </SafeAreaView>
  );
}
