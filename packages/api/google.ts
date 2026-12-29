import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import type { FirebaseApp } from "firebase/app";
import type { Auth } from "firebase/auth";
export function createAuth(app: FirebaseApp) {
  return getAuth(app);
}
export const connect: (
  auth: Auth,
  webClientId: string,
  checking: () => void,
) => Promise<void> = async (auth) => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await signInWithPopup(auth, provider);
};
