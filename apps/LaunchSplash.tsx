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
import Svg, { Path } from "react-native-svg";
import { WebView } from "react-native-webview";
import { animation } from "./launchAnimation";
import parcel from "./launchParcel.json";

const source = { html: animation };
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
  const [played, setPlayed] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const reduced = useReducedMotion();
  const reveal = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (finished || played) return;
    // Only time out the WebView. A slow session lookup still needs to finish.
    const timeout = setTimeout(() => setPlayed(true), 8500);
    return () => clearTimeout(timeout);
  }, [finished, played]);

  useEffect(() => {
    if (finished || !played || waiting) return;
    if (reduced) {
      setFinished(true);
      return;
    }
    const transition = Animated.timing(reveal, {
      toValue: 1,
      duration: 480,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    });
    transition.start(({ finished }) => {
      if (finished) setFinished(true);
    });
    return () => transition.stop();
  }, [finished, played, waiting, reduced, reveal]);

  if (Platform.OS === "web") return children;
  const finish = () => setPlayed(true);
  return (
    <View style={styles.root}>
      {/* Restore the session and mount the destination underneath the splash. */}
      <Animated.View
        style={[
          styles.root,
          !finished &&
            !reduced && {
              transform: [
                {
                  scale: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1.025, 1],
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
            {
              opacity: reveal.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0],
              }),
              transform: [
                {
                  scale: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.08],
                  }),
                },
              ],
            },
          ]}
          needsOffscreenAlphaCompositing
        >
          {!painted && (
            <Svg width={96} height={96} viewBox="-48 -48 96 96">
              <Path d={parcel.path} fill="white" fillRule="evenodd" />
            </Svg>
          )}
          <WebView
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
              if (nativeEvent.data === "finished") finish();
            }}
            onError={finish}
            onRenderProcessGone={finish}
            onContentProcessDidTerminate={finish}
          />
          {played && waiting && (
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
    backgroundColor: "black",
    alignItems: "center",
    justifyContent: "center",
  },
  canvas: { flex: 1, backgroundColor: "black" },
});
