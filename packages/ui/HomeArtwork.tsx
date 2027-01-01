import { useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  Easing,
  Image,
  type ImageSourcePropType,
  Platform,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { useReducedMotion } from "./motion";

// The two illustrations share an autumn canopy in the upper left. Keep
// the leaves in that part of the scene, clear of the driver's face.
function Leaf({ height, small }: { height: number; small?: boolean }) {
  const time = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const drift = Animated.loop(
      Animated.timing(time, {
        toValue: 1,
        duration: small ? 9300 : 7600,
        easing: Easing.linear,
        isInteraction: false,
        useNativeDriver: Platform.OS !== "web",
      }),
    );
    drift.start();
    return () => drift.stop();
  }, [small, time]);

  const size = small ? 11 : 16;
  const start = small ? 0.35 : 0;
  const fall = time.interpolate({
    inputRange: [start, start + 0.62],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const inputRange = [0, 0.25, 0.5, 0.75, 1];
  return (
    <Animated.View
      style={{
        position: "absolute",
        left: small ? "12%" : "30%",
        opacity: fall.interpolate({
          inputRange: [0, 0.1, 0.75, 1],
          outputRange: [0, 0.9, 0.85, 0],
        }),
        transform: [
          { translateY: Animated.multiply(fall, height * 0.84) },
          {
            translateX: fall.interpolate({
              inputRange,
              outputRange: small ? [0, 32, 12, 46, 30] : [0, -26, 12, -14, 26],
            }),
          },
          {
            rotate: fall.interpolate({
              inputRange,
              outputRange: ["25deg", "-35deg", "70deg", "35deg", "145deg"],
            }),
          },
          {
            scaleX: fall.interpolate({
              inputRange,
              outputRange: [1, 0.55, 1, 0.45, 1],
            }),
          },
        ],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          fill={small ? "#FFBE35" : "#F08717"}
          d="M12 1l2.3 5 2.3-1.3-1 6.1 3.1-3 .6 2.1 4-1-1.6 4 1.4.8-6.2 4.6.8 2.2-5.2-1.1.3 4h-1.6l.3-4-5.2 1.1.8-2.2L1 13.7l1.4-.8-1.6-4 4 1 .6-2.1 3.1 3-1-6.1L10 6Z"
        />
        <Path
          fill="#B7460C"
          opacity={0.55}
          d="M12 1v18.4l-5.7 1.1.8-2.2L1 13.7l9.2 2.6Z"
        />
      </Svg>
    </Animated.View>
  );
}

export function HomeArtwork({
  source,
  height,
  active = true,
}: {
  source: ImageSourcePropType;
  height: number;
  active?: boolean;
}) {
  const reduced = useReducedMotion();
  const [foreground, setForeground] = useState(
    AppState.currentState === "active",
  );
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) =>
      setForeground(state === "active"),
    );
    return () => sub.remove();
  }, []);
  return (
    <View pointerEvents="none" style={{ height, overflow: "hidden" }}>
      <Image
        accessible={false}
        source={source}
        style={{ width: "100%", height }}
        resizeMode="cover"
      />
      {active && foreground && !reduced && (
        <>
          <Leaf height={height} />
          <Leaf height={height} small />
        </>
      )}
    </View>
  );
}
