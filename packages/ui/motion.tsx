import React, { useEffect, useState, useRef } from "react";
import { AccessibilityInfo, Animated, Easing, Platform } from "react-native";
export function GalleryMotion({
  kind,
  children,
}: {
  kind: "photo" | "tab" | "progress" | "saved" | "error";
  children?: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced) {
      v.setValue(1);
      return;
    }
    v.setValue(0);
    const animation = Animated.timing(v, {
      toValue: 1,
      duration: { tab: 500, progress: 860, photo: 360, saved: 360, error: 320 }[
        kind
      ],
      easing:
        kind === "progress"
          ? Easing.out(Easing.ease)
          : Easing.bezier(0.2, 0.75, 0.22, 1),
      useNativeDriver: Platform.OS !== "web",
      isInteraction: false,
    });
    animation.start();
    return () => animation.stop();
  }, [kind, reduced, v]);
  if (kind === "saved" || kind === "error")
    return (
      <Animated.View
        style={{
          opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [kind === "error" ? -3 : 10, 0],
              }),
            },
          ],
        }}
      >
        {children}
      </Animated.View>
    );
  if (kind === "progress")
    return reduced ? null : (
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          bottom: 0,
          left: "5%",
          width: "90%",
          height: 3,
          borderRadius: 4,
          backgroundColor: "#FFBF24",
          transformOrigin: "left center",
          opacity: v.interpolate({
            inputRange: [0, 0.8, 1],
            outputRange: [1, 1, 0],
          }),
          transform: [
            {
              scaleX: v.interpolate({
                inputRange: [0, 0.8, 1],
                outputRange: [0, 1, 1],
              }),
            },
          ],
        }}
      />
    );
  const step = (outputRange: number[]) =>
    v.interpolate({ inputRange: [0, 0.55, 1], outputRange });
  return (
    <Animated.View
      style={
        kind === "tab"
          ? {
              transform: [
                { translateY: step([5, -3, 0]) },
                { scale: step([0.72, 1.16, 1]) },
              ],
            }
          : {
              opacity: v.interpolate({
                inputRange: [0, 1],
                outputRange: [0.18, 1],
              }),
              transform: [{ translateY: step([12, 5, 0]) }],
            }
      }
    >
      {children}
    </Animated.View>
  );
}
export function useReducedMotion() {
  const [reduced, set] = useState(true);
  useEffect(() => {
    if (
      Platform.OS === "web" &&
      typeof window !== "undefined" &&
      window.matchMedia
    ) {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      const sync = () => set(media.matches);
      sync();
      media.addEventListener("change", sync);
      return () => media.removeEventListener("change", sync);
    }
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (live) set(value);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", set);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}

export function Motion({
  children,
  shimmer = false,
}: {
  children: React.ReactNode;
  shimmer?: boolean;
}) {
  const reduced = useReducedMotion();
  const [width, measure] = useState(0);
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) {
      value.setValue(1);
      return;
    }
    const to = (toValue: number, duration: number) =>
      Animated.timing(value, {
        toValue,
        duration,
        useNativeDriver: Platform.OS !== "web",
        isInteraction: false,
      });
    value.setValue(0);
    const anim = shimmer ? Animated.loop(to(1, 1350)) : to(1, 240);
    anim.start();
    return () => anim.stop();
  }, [value, reduced, shimmer]);
  if (shimmer)
    return (
      <Animated.View
        onLayout={(e) => measure(e.nativeEvent.layout.width)}
        style={{ overflow: "hidden" }}
      >
        {children}
        {!reduced && width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: 88,
              backgroundColor: "#FFFFFF88",
              transform: [
                {
                  translateX: value.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-100, width + 12],
                  }),
                },
                { skewX: "-10deg" },
              ],
            }}
          />
        )}
      </Animated.View>
    );
  return (
    <Animated.View style={{ opacity: reduced ? 1 : value }}>
      {children}
    </Animated.View>
  );
}
