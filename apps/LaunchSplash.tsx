import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useReducedMotion } from "@sozo/ui/motion";
import { colors } from "@sozo/ui/palette";
import Svg, { Path } from "react-native-svg";
import { WebView } from "react-native-webview";
import { animation } from "./launchAnimation";
import parcel from "./launchParcel.json";

const source = { html: animation(colors.primary) };
const enterDuration = 840;
const LaunchPending = createContext<((pending: boolean) => void) | null>(null);

// Only the active startup screen can delay the reveal. Subsequent account
// checks and navigation must never replay the launch animation.
export function useLaunchPending(pending: boolean) {
  const report = useContext(LaunchPending);
  useLayoutEffect(() => {
    if (!report) return;
    report(pending);
    return () => report(false);
  }, [pending, report]);
  return report !== null;
}

export function LaunchSplash({ children }: { children: ReactNode }) {
  const [finished, setFinished] = useState(Platform.OS === "web");
  const [painted, setPainted] = useState(false);
  const [stage, setStage] = useState<
    "playing" | "ready" | "still" | "fallback"
  >("playing");
  const [waiting, setWaiting] = useState(false);
  const reduced = useReducedMotion();
  const player = useRef<WebView<unknown>>(null);
  const reveal = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (finished || stage !== "playing") return;
    // Only time out the WebView. A slow session lookup still needs to finish.
    const timeout = setTimeout(() => setStage("fallback"), 8500);
    return () => clearTimeout(timeout);
  }, [finished, stage, painted]);

  useEffect(() => {
    if (finished || waiting || stage === "playing") return;
    if (
      reduced ||
      stage === "still" ||
      stage === "fallback" ||
      !player.current
    ) {
      const fade = Animated.timing(opacity, {
        toValue: 0,
        duration: reduced || stage === "still" ? 180 : 360,
        useNativeDriver: true,
      });
      fade.start(({ finished }) => {
        if (finished) setFinished(true);
      });
      return () => fade.stop();
    }
    // Only open the wordmark over a mounted, ready destination. The WebView
    // removes the centre of its own canvas, exposing the live app below.
    player.current.injectJavaScript(`window.enterSozo(${enterDuration});true;`);
    const transition = Animated.timing(reveal, {
      toValue: 1,
      duration: enterDuration,
      easing: Easing.bezier(0.36, 0, 0.2, 1),
      useNativeDriver: true,
    });
    transition.start();
    const timeout = setTimeout(() => setStage("fallback"), enterDuration + 900);
    return () => {
      clearTimeout(timeout);
      transition.stop();
    };
  }, [finished, stage, waiting, reduced, reveal, opacity]);

  if (Platform.OS === "web") return children;
  const fallback = () => setStage("fallback");
  return (
    <View style={styles.root}>
      {/* Restore the session and mount the destination underneath the splash. */}
      <Animated.View
        style={[
          styles.root,
          stage === "ready" &&
            !finished &&
            !reduced && {
              transform: [
                {
                  scale: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.94, 1],
                  }),
                },
              ],
            },
        ]}
        pointerEvents={finished ? "auto" : "none"}
        accessibilityElementsHidden={!finished}
        importantForAccessibility={finished ? "auto" : "no-hide-descendants"}
      >
        <LaunchPending.Provider value={finished ? null : setWaiting}>
          {children}
        </LaunchPending.Provider>
      </Animated.View>
      {!finished && (
        <Animated.View
          style={[
            styles.splash,
            { opacity },
            !painted && { backgroundColor: colors.primary },
          ]}
        >
          {!painted && (
            <Svg width={96} height={96} viewBox="-48 -48 96 96">
              <Path d={parcel.path} fill="white" fillRule="evenodd" />
            </Svg>
          )}
          <WebView<unknown>
            ref={player}
            source={source}
            style={styles.canvas}
            containerStyle={[
              StyleSheet.absoluteFill,
              { opacity: painted ? 1 : 0 },
            ]}
            scrollEnabled={false}
            allowFileAccess={false}
            domStorageEnabled={false}
            onMessage={({ nativeEvent }) => {
              if (nativeEvent.data === "painted") setPainted(true);
              if (
                nativeEvent.data === "finished" ||
                nativeEvent.data === "still"
              ) {
                const next = nativeEvent.data === "still" ? "still" : "ready";
                setStage((current) => (current === "playing" ? next : current));
              }
              if (nativeEvent.data === "revealed") setFinished(true);
              if (nativeEvent.data === "failed") fallback();
            }}
            onError={fallback}
            onRenderProcessGone={fallback}
            onContentProcessDidTerminate={fallback}
          />
          {stage !== "playing" && waiting && (
            <ActivityIndicator
              style={styles.progress}
              color="white"
              accessibilityLabel="Loading your account"
            />
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  progress: { position: "absolute", top: "60%" },
  splash: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  canvas: { flex: 1, backgroundColor: "transparent" },
});
