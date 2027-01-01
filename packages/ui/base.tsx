import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
  Easing,
  I18nManager,
  Platform,
} from "react-native";
import { useReducedMotion } from "./motion";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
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
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    gap: 2,
    borderRadius: 24,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#566373",
    textAlign: "center",
    includeFontPadding: false,
    maxWidth: "100%",
  },
  tabs: {
    alignSelf: "center",
    width: "92%",
    maxWidth: 392,
    marginBottom: 8,
    marginTop: 4,
    padding: 3,
    borderRadius: 30,
    borderWidth: 1,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderColor: "#E5EAF0",
    flexDirection: "row",
    boxShadow: "0 4px 16px #17355312, 0 1px 3px #17355308",
  },
  tabTrack: { flex: 1, flexDirection: "row" },
  tabGlass: {
    position: "absolute",
    top: 0,
    bottom: 0,
    start: 0,
    borderRadius: 24,
    backgroundColor: "rgba(210,225,241,0.68)",
    borderWidth: 1,
    borderColor: "#D5E2EF",
    boxShadow: "0 1px 3px #1735530D",
    overflow: "hidden",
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
  const items = driver ? driverTabs : customerTabs;
  const [width, measure] = useState(0);
  const reduced = useReducedMotion();
  const position = React.useRef(new Animated.Value(selected)).current;
  const translateX = React.useMemo(
    () => Animated.multiply(position, I18nManager.isRTL ? -width : width),
    [position, width],
  );
  React.useLayoutEffect(() => {
    if (reduced) {
      position.setValue(selected);
      return;
    }
    // Keep one moving highlight, even when another tap interrupts the slide.
    const slide = Animated.timing(position, {
      toValue: selected,
      duration: 240,
      easing: Easing.bezier(0.22, 0.7, 0.25, 1),
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    slide.start();
    return () => slide.stop();
  }, [selected, position, reduced]);
  return (
    <View
      accessibilityRole="tablist"
      style={[s.tabs, !driver && { width: "84%", maxWidth: 316 }]}
    >
      <View
        style={s.tabTrack}
        onLayout={({ nativeEvent }) =>
          measure(nativeEvent.layout.width / items.length)
        }
      >
        {width > 0 && (
          <Animated.View
            testID="tab-highlight"
            pointerEvents="none"
            accessible={false}
            style={[s.tabGlass, { width, transform: [{ translateX }] }]}
          >
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id="tabSheen" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
                  <Stop offset="46%" stopColor="#FFFFFF" stopOpacity={0.32} />
                  <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.06} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#tabSheen)" />
            </Svg>
          </Animated.View>
        )}
        {items.map(([label, icon], i) => (
          <DockItem
            key={label}
            label={label}
            icon={icon}
            active={i === selected}
            open={() => onChange(i, label)}
          />
        ))}
      </View>
    </View>
  );
}

function DockItem({
  label,
  icon,
  active,
  open,
}: {
  label: string;
  icon: SymbolName;
  active: boolean;
  open: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      aria-selected={active}
      style={({ pressed }) => [s.tab, pressed && { opacity: 0.7 }]}
      onPress={() => {
        if (!active) open();
      }}
    >
      <Icon
        name={icon}
        size={20}
        stroke={active ? 2.2 : 1.8}
        color={active ? c.accent : s.tabLabel.color}
      />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[s.tabLabel, active && { fontWeight: "700", color: c.accent }]}
      >
        {label}
      </Text>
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
