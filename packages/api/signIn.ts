import type { LoginDevice, MobileProfile } from "../types/database";
import { AppState } from "react-native";
import { destination, type MobileRole } from "./destination";
import type { createAppClient } from "./client";
import { createRequests } from "./requests";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createAuthFlow } from "./authFlow";
import Constants from "expo-constants";
import { getApps, initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signOut, type Auth } from "firebase/auth";
import { createAuth, connect } from "./google";
import { signInMessage } from "./signInErrors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { updateProfile, type User } from "firebase/auth";
import {
  accountProfile,
  confirmationKey,
  isConfirmed,
  confirmName,
} from "./profile";
const settings = Constants.expoConfig?.extra?.firebase ?? {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  projectId: "sozo-dev-a6125",
  authDomain: "sozo-dev-a6125.firebaseapp.com",
};
let session: Auth | undefined;
function auth() {
  if (!settings.apiKey || !settings.appId) throw { code: "config" };
  if (!session) {
    const { apiKey, authDomain, projectId, appId } = settings;
    const existing = getApps().find((a) => a.name === appId);
    session = existing
      ? getAuth(existing)
      : createAuth(
          initializeApp({ apiKey, authDomain, projectId, appId }, appId),
        );
  }
  return session;
}
const flow = createAuthFlow(
  (checking) => connect(auth(), settings.webClientId, checking),
  () => signOut(auth()),
  signInMessage,
);

export function leaveAccountHelp(retry: boolean) {
  if (retry) void tryAnotherAccount();
  else flow.dismiss();
}
function tryAnotherAccount() {
  return flow.run("select");
}
export async function firebaseToken() {
  const user = auth().currentUser;
  if (!user) return null;
  const token = await user.getIdToken();
  return auth().currentUser === user ? token : null;
}
export function useRestoredSession() {
  const [ready, setReady] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      return onAuthStateChanged(
        auth(),
        (user) => setReady(!!user),
        () => setReady(false),
      );
    } catch {
      setReady(false);
    }
  }, []);
  return ready;
}
export function useGoogleSignIn(
  role: MobileRole,
  client: Pick<NonNullable<ReturnType<typeof createAppClient>>, "rpc"> | null,
) {
  const [initialized, init] = useState(false);
  const [version, refresh] = useState(0);
  const [route, setRoute] = useState<{
    user: User;
    version: number;
    devices?: LoginDevice[];
    details?: MobileProfile;
    screen?: ReturnType<typeof destination>;
    error?: string;
  }>();
  const [expired, setExpired] = useState(false);
  const [manage, setManage] = useState(false);
  const retry = () => refresh((v) => v + 1);

  const [account, setAccount] = useState<{
    user: User;
    profile: NonNullable<ReturnType<typeof accountProfile>>;
    confirmed: boolean;
  } | null>(null);
  const [deferred, setDeferred] = useState(false);
  const profile = account?.profile ?? null;
  const state = useSyncExternalStore(
    flow.subscribe,
    flow.snapshot,
    flow.snapshot,
  );
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const fail = (e: unknown) => {
      setAccount(null);
      setRoute(undefined);
      init(true);
      setError(signInMessage(e));
    };
    try {
      const client = auth();
      let previous = false;
      const off = onAuthStateChanged(
        client,
        async (user) => {
          setExpired(
            !user && previous && flow.snapshot().pending !== "signOut",
          );
          previous = !!user;
          setError("");
          setDeferred(false);
          setManage(false);
          setRoute(undefined);
          init(!user);
          setAccount(null);
          const info = accountProfile(user);
          if (!user || !info) return;
          const saved = await AsyncStorage.getItem(
            confirmationKey(user.uid),
          ).catch(() => null);
          if (live && client.currentUser === user) {
            init(true);
            setAccount({
              user,
              profile: info,
              confirmed: isConfirmed(user.displayName ?? "", saved),
            });
          }
        },
        fail,
      );
      return () => {
        live = false;
        off();
      };
    } catch (e) {
      fail(e);
    }
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" && account) refresh((v) => v + 1);
    });
    return () => sub.remove();
  }, [account]);
  useEffect(() => {
    if (!account || state.pending || state.failure) return;
    let live = true;
    const { user, confirmed, profile } = account;
    const requests = createRequests(role, client);
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function lookup() {
      const call = (name?: string) =>
        requests.read((db, signal) => {
          if (auth().currentUser !== user) throw Error("Account changed");
          return db
            .rpc("mobile_access", { app_name: role, confirmed_name: name })
            .abortSignal(signal);
        });
      let result = await call();
      // Import an already confirmed S05 profile once. Creation is idempotent.
      if (
        live &&
        result.ok &&
        result.data?.status === "incomplete" &&
        confirmed
      )
        result = await call(profile.name);
      if (!live || auth().currentUser !== user) return;
      if (!result.ok) {
        setRoute(
          result.code === "session"
            ? { user, version, screen: "S11" }
            : { user, version, error: result.message },
        );
        return;
      }
      if (!result.data) throw Error("Missing session");
      const screen = destination(role, result.data.status);
      if (screen === "S10" || screen === "S11") setManage(false);
      setRoute({
        user,
        version,
        screen,
        details: result.data.profile,
        devices: result.data.devices,
      });
      if (
        screen !== "S05" &&
        screen !== "S11" &&
        AppState.currentState === "active"
      ) {
        timer = setTimeout(() => {
          if (live && AppState.currentState === "active")
            void lookup().catch(failed);
        }, 60000);
      }
    }
    function failed() {
      if (live)
        setRoute({
          user,
          version,
          error: "Could not verify your profile. Please try again.",
        });
    }
    void lookup().catch(failed);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [account, client, role, state.pending, state.failure, version]);
  const active =
    account && route?.user === account.user && route.version === version
      ? route
      : null;
  const idle = !state.pending && !state.failure;
  const [portrait, setPortrait] = useState<{
    user: User;
    uri: string | null;
  }>();
  const owner = account?.user;
  const currentRevision = active?.details?.revision;
  useEffect(() => {
    if (!owner) {
      setPortrait(undefined);
      return;
    }
    if (!manage || currentRevision === undefined) return;
    let live = true;
    void createRequests(role, client)
      .read((db, signal) => db.rpc("my_profile_photo", {}).abortSignal(signal))
      .then((result) => {
        if (live && result.ok && auth().currentUser === owner)
          setPortrait({
            user: owner,
            uri: result.data ? "data:image/jpeg;base64," + result.data : null,
          });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [owner, manage, currentRevision, role, client]);
  async function editProfile(
    name: string,
    phone: string,
    revision: number,
    photo?: string,
  ) {
    const user = account?.user;
    if (
      !user ||
      auth().currentUser !== user ||
      !active?.details ||
      !active.devices?.some((item) => item.current)
    )
      return "Sign in again to edit your profile.";
    if (revision !== active.details.revision)
      return "Profile changed. Cancel and reopen to review it.";
    const result = await createRequests(role, client).write(
      "edit-profile",
      (db, signal) => {
        const args = { full_name: name, phone, expected_revision: revision };
        return (
          photo
            ? db.rpc("edit_mobile_profile_photo", {
                ...args,
                photo_base64: photo,
              })
            : db.rpc("edit_mobile_profile", args)
        ).abortSignal(signal);
      },
    );
    if (auth().currentUser !== user) return "Account changed.";
    if (!result.ok) {
      retry();
      return result.message;
    }
    if (result.data === "invalid")
      return photo
        ? "Check your details or select another photo."
        : "Check your name and contact number.";
    retry();
    if (result.data === "conflict")
      return "Profile changed. Cancel and reopen to review it.";
    if (result.data !== "saved") return "Could not update this account.";
    if (photo) setPortrait({ user, uri: "data:image/jpeg;base64," + photo });
    return "";
  }
  async function endLogin(login: number) {
    const user = account?.user;
    if (
      !user ||
      auth().currentUser !== user ||
      !active?.devices?.some((item) => item.login === login)
    )
      throw Error("Session unavailable");
    const result = await createRequests(role, client, {
      timeoutMs: 6000,
    }).write("revoke-" + login, (db, signal) =>
      db
        .rpc("mobile_access", { app_name: role, revoke_login: login })
        .abortSignal(signal),
    );
    if (!result.ok || !result.data || auth().currentUser !== user)
      throw Error("Could not end session");
    const self = active.devices?.some(
      (item) => item.login === login && item.current,
    );
    if (!self) {
      if (
        !result.data.devices?.some((item) => item.current) ||
        result.data.devices.some((item) => item.login === login)
      ) {
        retry();
        throw Error("Session removal was not confirmed");
      }
      setRoute({
        user,
        version,
        screen: destination(role, result.data.status),
        details: result.data.profile,
        devices: result.data.devices,
      });
    }
  }
  async function logout() {
    const user = auth().currentUser;
    const current = active?.devices?.find((item) => item.current);
    if (current && account?.user === user) {
      // Local sign-out must remain possible without a connection.
      await endLogin(current.login).catch(() => {});
    }
    if (auth().currentUser === user) {
      await flow.run("signOut");
      if (user && !auth().currentUser) {
        setExpired(false);
        await AsyncStorage.removeItem(confirmationKey(user.uid)).catch(
          () => {},
        );
      }
    }
  }
  const incomplete = account && active?.screen === "S05" && idle;
  const checking = (!initialized || (!!account && !active)) && idle && !manage;
  // Preserve only the last home view during a foreground check. Actions,
  // details and device permissions still require the current response.
  const previousHome =
    checking &&
    account &&
    route?.user === account.user &&
    route.devices?.some((device) => device.current) &&
    (route.screen === "C01" || route.screen === "D11")
      ? route.screen
      : undefined;
  return {
    previousHome,
    uid: account?.user.uid,
    details: active?.details,
    editProfile,
    accountPhoto:
      portrait && portrait.user === owner
        ? (portrait.uri ?? profile?.photo)
        : profile?.photo,
    wasVerified:
      !!account && route?.user === account.user && !!route.devices?.length,
    wasDriverSetup:
      !!account && route?.user === account.user && route.screen === "D01",
    refreshing: !!account && !active && idle,
    devices: active?.devices,
    endLogin,
    logout,
    screen:
      idle && (expired || active?.screen === "S11")
        ? ("S11" as const)
        : idle && !manage
          ? active?.screen
          : null,
    reauthenticate: async () => {
      setExpired(false);
      if (auth().currentUser) await flow.run("signOut");
    },
    openAccount: () => setManage(true),
    closeAccount: () => setManage(false),
    tabDestination: idle ? active?.screen : undefined,
    manage,
    lookupError: idle && !manage ? active?.error : undefined,
    retry,
    profile,
    resumeProfile:
      incomplete && deferred ? () => setDeferred(false) : undefined,
    entry:
      incomplete && !deferred && !manage
        ? {
            uid: account.user.uid,
            ...account.profile,
            back: () => setDeferred(true),
            save: async (input: string) => {
              const { user } = account;
              const current = () => auth().currentUser === user;
              await confirmName(
                input,
                current,
                (name) => updateProfile(user, { displayName: name }),
                (name) => AsyncStorage.setItem(confirmationKey(user.uid), name),
              );
              if (current()) {
                retry();
                setAccount({
                  user,
                  profile: accountProfile(user)!,
                  confirmed: true,
                });
              }
            },
          }
        : null,
    pending: checking ? ("checking" as const) : state.pending,
    slow: state.slow,
    failure: state.failure,
    dismiss: flow.dismiss,
    error: state.signOutError || error,
    submit: tryAnotherAccount,
    switchAccount: tryAnotherAccount,
  };
}
