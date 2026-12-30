import { useRestoredSession } from "@sozo/api/signIn";
import { Redirect } from "expo-router";
import { lazy, Suspense, useRef, useCallback } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Welcome } from "@sozo/ui/welcome";
const Preview = __DEV__ ? lazy(() => import("../HomePreview")) : null;
export default function Entry() {
  const restored = useRestoredSession();
  const router = useRouter();
  const { preview } = useLocalSearchParams();
  const opening = useRef(false);
  useFocusEffect(
    useCallback(() => {
      opening.current = false;
    }, []),
  );
  if (Preview && preview === "home")
    return (
      <Suspense fallback={null}>
        <StatusBar style="dark" />
        <Preview />
      </Suspense>
    );
  if (restored === null) return null;
  if (restored) return <Redirect href="/sign-in" />;
  return (
    <Welcome
      role="customer"
      onStart={() => {
        if (opening.current) return;
        opening.current = true;
        router.replace("/sign-in");
      }}
    />
  );
}
