import { useRestoredSession } from "@sozo/api/signIn";
import { Redirect } from "expo-router";
import { Platform } from "react-native";
import { lazy, Suspense, useRef, useCallback } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Welcome } from "@sozo/ui/welcome";
const Preview = __DEV__ ? lazy(() => import("../HomePreview")) : null;
export default function Entry() {
  const { preview, welcome } = useLocalSearchParams();
  if (Preview && preview === "home")
    return (
      <Suspense fallback={null}>
        <StatusBar style="dark" />
        <Preview />
      </Suspense>
    );
  if (Platform.OS !== "web" && welcome !== "1")
    return <Redirect href="/sign-in" />;
  return <WelcomeScreen />;
}

function WelcomeScreen() {
  const restored = useRestoredSession();
  const router = useRouter();
  const opening = useRef(false);
  useFocusEffect(
    useCallback(() => {
      opening.current = false;
    }, []),
  );
  if (restored === null) return null;
  if (restored) return <Redirect href="/sign-in" />;
  return (
    <Welcome
      role="customer"
      onStart={() => {
        if (opening.current) return;
        opening.current = true;
        router.push("/sign-in");
      }}
    />
  );
}
