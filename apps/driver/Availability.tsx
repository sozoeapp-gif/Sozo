import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, GalleryMotion, Icon, s, useReducedMotion } from "@sozo/ui";
import type { DriverAvailability } from "../useDriverAvailability";

const thumb = 48;
const inset = 6;
const green = "#146044";

export function Availability({
  authorize,
  live,
  disabled,
}: {
  authorize?: () => Promise<boolean>;
  live?: DriverAvailability;
  disabled: boolean;
}) {
  // Only the standalone design preview has no signed-in availability source.
  const [preview, setPreview] = useState(false);
  const online = live ? live.online === true : preview;
  const checking = !!live && live.online === undefined;
  const [busy, setBusy] = useState(false);
  const [travel, setTravel] = useState(0);
  const reduced = useReducedMotion();
  const position = useRef(new Animated.Value(0)).current;
  const locked = useRef(false);
  const mounted = useRef(true);
  const blocked = busy || checking || disabled;
  const action = online ? "Go offline" : "Go online";
  const [targetOnline, setTargetOnline] = useState(false);
  const direction = targetOnline ? "Going online…" : "Going offline…";
  useEffect(() => {
    if (!locked.current) position.setValue(online ? 1 : 0);
  }, [checking, online, position]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      position.stopAnimation();
    };
  }, [position]);

  const controls = useMemo(() => {
    const origin = online ? 1 : 0;
    function settle(toValue: number) {
      Animated.timing(position, {
        toValue,
        duration: reduced ? 0 : 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }).start();
    }
    async function toggle() {
      if (blocked || locked.current) return;
      locked.current = true;
      setTargetOnline(!online);
      setBusy(true);
      settle(1 - origin);
      try {
        const [allowed] = await Promise.all([
          (async () => {
            if (!online && authorize && !(await authorize())) return false;
            if (!mounted.current) return false;
            return live ? live.change(!online) : true;
          })(),
          new Promise((resolve) => setTimeout(resolve, reduced ? 0 : 750)),
        ]);
        if (!mounted.current) return;
        if (!allowed) settle(origin);
        else if (!live) setPreview(!online);
      } finally {
        locked.current = false;
        if (mounted.current) setBusy(false);
      }
    }
    const progress = (dx: number) => (online ? -dx : dx) / travel;
    const pan = PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dx, dy, numberActiveTouches }) =>
        !blocked &&
        travel > 0 &&
        numberActiveTouches === 1 &&
        Math.abs(dx) > Math.max(4, Math.abs(dy) * 1.5) &&
        progress(dx) > 0,
      onPanResponderGrant: () => position.stopAnimation(),
      onPanResponderMove: (_, { dx }) =>
        position.setValue(Math.max(0, Math.min(1, origin + dx / travel))),
      onPanResponderRelease: (_, { dx }) => {
        if (progress(dx) >= 0.72) void toggle();
        else settle(origin);
      },
      onPanResponderTerminate: () => settle(origin),
    });
    return { pan, toggle };
  }, [authorize, blocked, live, online, position, reduced, travel]);

  const labelOpacity = position.interpolate({
    inputRange: [0, 0.28, 0.72, 1],
    outputRange: [1, 0, 0, 1],
  });
  return (
    <>
      <View accessibilityLiveRegion="polite">
        <GalleryMotion key={String(online)} kind="saved">
          <View style={s.row}>
            <Text accessibilityRole="header" style={s.title}>
              {checking
                ? live?.error
                  ? "Status unavailable"
                  : "Checking availability…"
                : online
                  ? "You’re online"
                  : "You’re offline"}
            </Text>
            {online && <View style={styles.light} />}
          </View>
          <Text style={styles.description}>
            {live?.error ||
              (checking
                ? "Connecting to Sozo…"
                : online
                  ? !live
                    ? "Preview only. No live job requests."
                    : !live.mine
                      ? "You’re online on another device."
                      : live.background
                        ? "You’ll stay online when you lock your phone."
                        : "Keep the app open to stay online."
                  : "You’re not receiving job requests.")}
          </Text>
        </GalleryMotion>
      </View>
      {live?.error ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => void live.retry()}
          style={[styles.track, { alignItems: "center" }]}
        >
          <Text style={styles.text}>Retry availability</Text>
        </Pressable>
      ) : (
        <View
          {...controls.pan.panHandlers}
          accessible
          accessibilityRole="switch"
          accessibilityLabel={
            busy ? direction : checking ? "Checking availability" : action
          }
          accessibilityState={{ checked: online, disabled: blocked, busy }}
          accessibilityActions={[{ name: "activate", label: action }]}
          onAccessibilityAction={({ nativeEvent }) => {
            if (nativeEvent.actionName === "activate") void controls.toggle();
          }}
          onAccessibilityTap={() => void controls.toggle()}
          onLayout={({ nativeEvent }) =>
            setTravel(Math.max(0, nativeEvent.layout.width - thumb - 2 * inset))
          }
          style={[
            styles.track,
            disabled && !online && !busy && styles.disabled,
          ]}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: green, opacity: position },
            ]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.label, { opacity: busy ? 1 : labelOpacity }]}
          >
            <Text style={styles.text} adjustsFontSizeToFit numberOfLines={1}>
              {busy
                ? direction
                : checking
                  ? "Checking…"
                  : online
                    ? "Swipe to go offline"
                    : "Swipe to go online"}
            </Text>
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.thumb,
              {
                transform: [
                  { translateX: Animated.multiply(position, travel) },
                ],
              },
            ]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accent} />
            ) : (
              <View style={online && styles.reverse}>
                <Icon name="arrow" size={25} stroke={2.3} />
              </View>
            )}
          </Animated.View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  description: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 4,
  },
  light: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#209766",
    borderColor: "#D5F2E4",
    borderWidth: 3,
  },
  track: {
    // Text selection cancels the drag responder in desktop browsers.
    userSelect: "none",
    height: thumb + 2 * inset,
    borderRadius: 32,
    justifyContent: "center",
    backgroundColor: colors.primary,
    overflow: "hidden",
  },
  disabled: { opacity: 0.5 },
  thumb: {
    position: "absolute",
    left: inset,
    width: thumb,
    height: thumb,
    borderRadius: thumb / 2,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  reverse: { transform: [{ rotate: "180deg" }] },
  label: { paddingHorizontal: thumb + inset + 4, alignItems: "center" },
  text: {
    ...s.name,
    fontSize: 16,
    color: colors.onPrimary,
    textAlign: "center",
  },
});
