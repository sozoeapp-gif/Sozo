import React, { useEffect, useState, useRef } from "react";
import { AccessibilityInfo, Animated, Platform } from "react-native";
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
