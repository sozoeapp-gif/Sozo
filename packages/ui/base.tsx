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
  useWindowDimensions,
} from "react-native";
import { BlurTargetView, BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { useReducedMotion } from "./motion";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { paths } from "./icons";
import { colors } from "./palette";
import { ThemeArt } from "./ThemeArt";

export { colors };
const c = colors;
export type SymbolName = keyof typeof paths;
export function Icon({
  name,
  size = 22,
  color = name === "right" || name === "down" ? c.ink : c.accent,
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
  note: { fontSize: 14, lineHeight: 20, color: c.muted },
  panel: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  input: {
    backgroundColor: c.surface,
    borderColor: c.outline,
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: c.ink,
    fontSize: 16,
  },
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
    color: c.tab,
    textAlign: "center",
    includeFontPadding: false,
    maxWidth: "100%",
  },
  tabs: {
    alignSelf: "center",
    width: "92%",
    maxWidth: 392,
    position: "absolute",
    bottom: 8,
    padding: 3,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.78)",
    flexDirection: "row",
    boxShadow: "0 5px 18px #16241F1A, 0 1px 3px #16241F14",
  },
  glass: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    borderRadius: 29,
  },
  tabTrack: { flex: 1, flexDirection: "row" },
  tabHighlight: {
    position: "absolute",
    top: 0,
    bottom: 0,
    start: 0,
    borderRadius: 24,
    backgroundColor: c.accent + "F0",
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
  accessibilityLabel = label,
  icon,
  onPress,
  compact = false,
  tone = "primary",
  disabled = false,
  loading = false,
}: {
  label: string;
  accessibilityLabel?: string;
  icon?: SymbolName;
  onPress: () => void;
  compact?: boolean;
  tone?: "primary" | "accent" | "ink" | "error";
  disabled?: boolean;
  loading?: boolean;
}) {
  const foreground = c.onPrimary;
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
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      aria-busy={loading}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        s.button,
        { backgroundColor: disabled && !loading ? c.disabled : c[tone] },
        { paddingVertical: 10, maxWidth: "100%", flexShrink: 1 },
        compact && { minHeight: 48, paddingHorizontal: 12, borderRadius: 26 },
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
        icon && <Icon name={icon} size={19} color={foreground} />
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
  decoratedSheet = false,
  accountHome,
  onAccount,
  driver = false,
  children,
}: {
  decoratedSheet?: boolean;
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
  const content = previewTab ? (
    <View style={{ flex: 1, padding: 20, gap: 16 }}>
      <Text style={s.title}>
        {(driver ? driverTabs : customerTabs)[previewTab][0]}
      </Text>
      <Text style={s.note}>This section isn’t available yet.</Text>
    </View>
  ) : (
    children(set)
  );
  return (
    <SafeAreaView
      edges={docked ? ["top", "left", "right"] : undefined}
      style={s.page}
    >
      {(!decoratedSheet || previewTab !== 0) && <ThemeArt />}
      <View
        style={[
          s.between,
          {
            minHeight: 68,
            paddingHorizontal: 20,
          },
        ]}
      >
        <Text style={s.logo}>Sozo</Text>
        <View style={[s.row, { flexShrink: 1 }]}>
          {driver && !onAccount && !accountHome && (
            <Pressable
              onPress={() => set("Earnings")}
              style={{
                backgroundColor: c.primary,
                minHeight: 44,
                justifyContent: "center",
                flexShrink: 1,
                borderRadius: 24,
                paddingHorizontal: 10,
                paddingVertical: 9,
              }}
            >
              <Text
                style={[
                  s.name,
                  { color: c.onPrimary, fontSize: 14, textAlign: "center" },
                ]}
              >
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
                  backgroundColor: c.primary,
                  borderColor: c.surface,
                  borderWidth: 1,
                }}
              />
            )}
          </Pressable>
        </View>
      </View>
      {docked ? (
        content
      ) : (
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
        >
          {content}
        </Tabs>
      )}
      <Sheet title={panel} close={close}>
        <Text style={s.note}>This section isn’t available yet.</Text>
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
          <ThemeArt placement="sheet" />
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

// Reserve space at the end of a scroll, while allowing content to pass under the glass.
const DockInset = React.createContext(68);
export function DockScrollView({
  bottomSpacing = 0,
  contentContainerStyle,
  ...props
}: React.ComponentProps<typeof ScrollView> & { bottomSpacing?: number }) {
  const inset = React.useContext(DockInset);
  return (
    <ScrollView
      {...props}
      contentContainerStyle={[
        contentContainerStyle,
        { paddingBottom: bottomSpacing + inset },
      ]}
    />
  );
}

// Expo's web blur adds a fill proportional to the blur radius. Keep the
// backdrop clear here so the moving content itself supplies the colour.
const webGlass = {
  ...s.glass,
  backdropFilter: "blur(10px) saturate(135%)",
  WebkitBackdropFilter: "blur(10px) saturate(135%)",
};

function DockGlass({
  target,
}: {
  target: React.RefObject<React.ComponentRef<typeof View> | null>;
}) {
  const liquid = Platform.OS === "ios" && isLiquidGlassAvailable();
  return (
    <View style={s.glass} pointerEvents="none">
      {Platform.OS === "web" ? (
        <View testID="dock-blur" style={webGlass} />
      ) : liquid ? (
        <GlassView
          glassEffectStyle="clear"
          colorScheme="light"
          style={s.glass}
        />
      ) : (
        <BlurView
          testID="dock-blur"
          style={s.glass}
          tint={
            Platform.OS === "ios" ? "systemUltraThinMaterialLight" : "default"
          }
          intensity={24}
          {...(Platform.OS === "android" && {
            blurMethod: "dimezisBlurView" as const,
            blurTarget: target,
            blurReductionFactor: 2,
          })}
        />
      )}
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="dockSheen" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.46} />
            <Stop offset="20%" stopColor="#FFFFFF" stopOpacity={0.06} />
            <Stop offset="55%" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="92%" stopColor="#FFFFFF" stopOpacity={0.06} />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.32} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#dockSheen)" />
      </Svg>
      <View
        style={[
          s.glass,
          { borderWidth: 1, borderColor: "rgba(20,35,30,0.08)" },
        ]}
      />
    </View>
  );
}

function Tabs({
  children,
  driver = false,
  selected,
  onChange,
}: {
  driver?: boolean;
  selected: number;
  children: React.ReactNode;
  onChange: (index: number, label: string) => void;
}) {
  const items = driver ? driverTabs : customerTabs;
  const target = React.useRef<React.ComponentRef<typeof View>>(null);
  const [inset, setInset] = useState(68);
  const [width, measure] = useState(0);
  const reduced = useReducedMotion();
  const lead = React.useRef(new Animated.Value(selected)).current;
  const trail = React.useRef(new Animated.Value(selected)).current;
  const { translateX, counterX, stretch, inverse } = React.useMemo(() => {
    // The two edges trade roles on reversal. Limit the pull on long jumps
    // so the highlight never spans a whole row of unrelated tabs.
    const stretch = Animated.subtract(lead, trail).interpolate({
      inputRange: [-0.5, 0, 0.5],
      outputRange: [1.5, 1, 1.5],
      extrapolate: "clamp",
    });
    const translateX = Animated.multiply(
      Animated.add(lead, trail),
      (I18nManager.isRTL ? -width : width) / 2,
    );
    return {
      translateX,
      counterX: Animated.multiply(translateX, -1),
      stretch,
      inverse: Animated.divide(1, stretch),
    };
  }, [lead, trail, width]);
  React.useLayoutEffect(() => {
    if (reduced) {
      lead.setValue(selected);
      trail.setValue(selected);
      return;
    }
    const timing = {
      toValue: selected,
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    };
    // Retarget from the current shape, even midway through a pull.
    const pull = Animated.parallel([
      Animated.timing(lead, {
        ...timing,
        duration: 270,
        easing: Easing.bezier(0.2, 0.78, 0.28, 1),
      }),
      Animated.timing(trail, {
        ...timing,
        duration: 390,
        easing: Easing.bezier(0.44, 0.04, 0.19, 1),
      }),
    ]);
    pull.start();
    return () => pull.stop();
  }, [selected, lead, trail, reduced]);
  return (
    <View style={{ flex: 1 }}>
      <BlurTargetView ref={target} style={{ flex: 1 }}>
        <DockInset.Provider value={inset}>{children}</DockInset.Provider>
      </BlurTargetView>
      <View
        onLayout={({ nativeEvent }) => setInset(nativeEvent.layout.height + 12)}
        accessibilityRole="tablist"
        style={[s.tabs, !driver && { width: "84%", maxWidth: 316 }]}
      >
        <DockGlass target={target} />
        <View
          style={s.tabTrack}
          onLayout={({ nativeEvent }) =>
            measure(nativeEvent.layout.width / items.length)
          }
        >
          {items.map(([label, icon], i) => (
            <Pressable
              key={label}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: selected === i }}
              aria-selected={selected === i}
              style={({ pressed }) => [s.tab, pressed && { opacity: 0.7 }]}
              onPress={() => {
                if (selected !== i) onChange(i, label);
              }}
            >
              <TabContent label={label} icon={icon} />
            </Pressable>
          ))}
          {/* Undo the stretch around the pill's centre before offsetting the
            icon row. Only the glass highlight changes shape. */}
          {width > 0 && (
            <Animated.View
              testID="tab-highlight"
              pointerEvents="none"
              aria-hidden
              importantForAccessibility="no-hide-descendants"
              style={[
                s.tabHighlight,
                { width, transform: [{ translateX }, { scaleX: stretch }] },
              ]}
            >
              <Animated.View
                style={[
                  StyleSheet.absoluteFill,
                  { transform: [{ scaleX: inverse }] },
                ]}
              >
                <Animated.View
                  style={{
                    position: "absolute",
                    start: 0,
                    top: 0,
                    bottom: 0,
                    flexDirection: "row",
                    width: width * items.length,
                    transform: [{ translateX: counterX }],
                  }}
                >
                  {items.map(([label, icon]) => (
                    <View key={label} style={s.tab}>
                      <TabContent label={label} icon={icon} active />
                    </View>
                  ))}
                </Animated.View>
              </Animated.View>
            </Animated.View>
          )}
        </View>
      </View>
    </View>
  );
}

function TabContent({
  label,
  icon,
  active = false,
}: {
  label: string;
  icon: SymbolName;
  active?: boolean;
}) {
  const compact = useWindowDimensions().width < 360;
  return (
    <>
      <Icon
        name={icon}
        size={20}
        stroke={active ? 2.2 : 1.8}
        color={active ? c.onPrimary : s.tabLabel.color}
      />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[
          s.tabLabel,
          compact && { fontSize: 11 },
          active && { fontWeight: "700", color: c.surface },
        ]}
      >
        {label}
      </Text>
    </>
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
      <Tabs
        driver={driver}
        selected={index}
        onChange={(i) => select(i, i === items.length - 1)}
      >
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
                      This section isn’t available yet.
                    </Text>
                  </View>
                </View>
              )}
            </Phone>
          )}
        </InDock.Provider>
      </Tabs>
    </SafeAreaView>
  );
}
