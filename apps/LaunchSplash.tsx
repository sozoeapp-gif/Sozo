import { useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";
import { WebView } from "react-native-webview";
import { animation } from "./launchAnimation";

const source = { html: animation };

export function LaunchSplash({ children }: { children: ReactNode }) {
  const [finished, setFinished] = useState(Platform.OS === "web");
  useEffect(() => {
    if (finished) return;
    // An unavailable or stalled system WebView should never block sign-in.
    const timeout = setTimeout(() => setFinished(true), 8500);
    return () => clearTimeout(timeout);
  }, [finished]);

  if (finished) return children;
  const finish = () => setFinished(true);
  return (
    <WebView
      source={source}
      style={{ flex: 1, backgroundColor: "black" }}
      containerStyle={{ backgroundColor: "black" }}
      scrollEnabled={false}
      allowFileAccess={false}
      domStorageEnabled={false}
      onMessage={(event) => {
        if (event.nativeEvent.data === "finished") finish();
      }}
      onError={finish}
      onRenderProcessGone={finish}
      onContentProcessDidTerminate={finish}
    />
  );
}
