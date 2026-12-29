import AsyncStorage from "@react-native-async-storage/async-storage";
import { isRunningInExpoGo } from "expo";
import { Platform } from "react-native";
import { selectGoogleAccount } from "./accountSelection";
import {
  GoogleAuthProvider,
  initializeAuth,
  signInWithCredential,
} from "firebase/auth";
import * as sdk from "firebase/auth";
import type { FirebaseApp } from "firebase/app";
import type { Auth, Persistence } from "firebase/auth";

export function createAuth(app: FirebaseApp) {
  // Metro resolves Firebase's React Native entry, which supplies this export.
  const { getReactNativePersistence } = sdk as typeof sdk & {
    getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
  };
  return initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}
export async function connect(
  auth: Auth,
  webClientId: string,
  checking: () => void,
) {
  if (Platform.OS !== "android" || isRunningInExpoGo())
    throw { code: "native-build" };
  if (!webClientId) throw { code: "config" };
  // Bundle with the app so a Metro refresh cannot leave a stale async chunk.
  // Resolve only after the Expo Go guard because it lacks the native module.
  type GoogleModule =
    typeof import("@react-native-google-signin/google-signin");
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const google: GoogleModule = require("@react-native-google-signin/google-signin");
  const { GoogleSignin } = google;
  GoogleSignin.configure({ webClientId });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  await selectGoogleAccount(GoogleSignin, (token) => {
    checking();
    return signInWithCredential(auth, GoogleAuthProvider.credential(token));
  });
}
