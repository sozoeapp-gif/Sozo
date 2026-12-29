import { TabShell } from "@sozo/ui/base";
import { pickProfilePhoto } from "./profilePhoto";
import { notificationPreferences } from "@sozo/api/preferences";
import { MobileAccount, AccountSettings } from "@sozo/ui/MobileAccount";
import React, { useEffect, useState, useRef } from "react";
import { BackHandler } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { SignInScreen } from "@sozo/ui/welcome";
import { ProfileEntry } from "@sozo/ui/ProfileEntry";
import { AccountStatus } from "@sozo/ui/AccountStatus";
import { AccessNotice, SecurityPage } from "@sozo/ui/SecurityPage";
import { profileName } from "@sozo/api/profile";
import { useGoogleSignIn } from "@sozo/api/signIn";
import type { MobileRole } from "@sozo/api/destination";

type Session = ReturnType<typeof useGoogleSignIn>;
type Props = {
  role: MobileRole;
  client: Parameters<typeof useGoogleSignIn>[1];
  Home: React.ComponentType<{ onAccount: () => void; setup?: () => void }>;
};
export function MobileSignIn({ role, client, Home }: Props) {
  const session = useGoogleSignIn(role, client);
  return (
    <AccountFlow
      key={session.uid ?? "guest"}
      role={role}
      Home={Home}
      session={session}
    />
  );
}
function AccountFlow({
  role,
  session,
  Home,
}: Omit<Props, "client"> & { session: Session }) {
  const router = useRouter();
  const [panel, setPanel] = useState<
    "settings" | "identity" | "security" | "logout" | "securityLogout" | null
  >(null);
  const [middle, setMiddle] = useState(0);
  const [explore, setExplore] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { screen, openAccount, lookupError, retry, manage, profile } = session;
  useEffect(() => {
    if (screen === "S10" || screen === "S11") {
      setPanel(null);
      setMiddle(0);
    }
  }, [screen]);
  const help = () => {
    session.dismiss();
    router.replace("/account-help");
  };
  const back = () => {
    if (lock.current) return;
    if (middle) {
      setMiddle(0);
      return;
    }
    if (panel) {
      setPanel(
        panel === "securityLogout"
          ? "security"
          : panel === "security" && manage
            ? "settings"
            : null,
      );
      return;
    }
    if (screen === "S11") {
      void session.reauthenticate();
      return;
    }
    if (manage) {
      session.closeAccount();
      return;
    }
    if (screen === "D01" && explore) {
      setExplore(false);
      return;
    }
    if (profile) openAccount();
    else router.replace("/");
  };
  useEffect(() => {
    if (session.failure || session.pending || session.entry) return;
    if (
      !middle &&
      !panel &&
      !manage &&
      profile &&
      screen !== "S10" &&
      screen !== "S11" &&
      !(screen === "D01" && explore)
    )
      return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => sub.remove();
  });
  async function logout() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await session.logout();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  if (screen === "S10" || screen === "S11")
    return (
      <AccessNotice
        restricted={screen === "S10"}
        back={back}
        action={
          screen === "S10" ? session.switchAccount : session.reauthenticate
        }
        help={help}
        error={session.error}
      />
    );
  const dest = session.tabDestination;
  const canShowHome =
    dest === "C01" || dest === "D11" || (dest === "D01" && explore);
  if (
    !panel &&
    profile &&
    !session.failure &&
    !session.pending &&
    (canShowHome ||
      (manage &&
        (session.devices?.length ||
          (session.refreshing && session.wasVerified))))
  ) {
    return (
      <>
        <StatusBar style="dark" />
        <TabShell
          driver={role === "driver"}
          account={manage}
          middle={middle}
          select={(index, last) => {
            setMiddle(last ? 0 : index);
            if (last) {
              if (!manage) openAccount();
              return;
            }
            if (!index) {
              if (dest === "D01") setExplore(true);
              if (manage) session.closeAccount();
            }
          }}
          home={
            canShowHome ? (
              <Home
                onAccount={openAccount}
                setup={dest === "D01" ? () => setExplore(false) : undefined}
              />
            ) : null
          }
          profile={
            manage ? (
              <MobileAccount
                pickPhoto={pickProfilePhoto}
                details={session.details}
                save={session.editProfile}
                normalize={profileName}
                driver={role === "driver"}
                profile={{ ...profile, photo: session.accountPhoto ?? null }}
                home={back}
                identity={() => setPanel("identity")}
                settings={() => setPanel("settings")}
                signOut={() => setPanel("logout")}
                help={help}
              />
            ) : null
          }
        />
      </>
    );
  }
  if (
    manage &&
    profile &&
    !session.failure &&
    !session.pending &&
    session.uid &&
    (session.devices?.length ||
      ((panel === "settings" || !panel) &&
        session.refreshing &&
        session.wasVerified))
  ) {
    if (panel === "settings")
      return (
        <>
          <StatusBar style="dark" />
          <AccountSettings
            driver={role === "driver"}
            preferences={notificationPreferences(role, session.uid)}
            back={back}
            security={() => setPanel("security")}
          />
        </>
      );
  }
  if (
    panel &&
    panel !== "settings" &&
    panel !== "identity" &&
    profile &&
    !session.failure
  )
    return (
      <>
        <StatusBar style="dark" />
        <SecurityPage
          devices={session.devices}
          back={back}
          confirm={panel !== "security"}
          logout={logout}
          revoke={session.endLogin}
          requestLogout={() => setPanel("securityLogout")}
          busy={busy}
          error={session.error}
          refresh={retry}
        />
      </>
    );
  if (lookupError)
    return (
      <>
        <StatusBar style="dark" />
        <AccountStatus
          screen="error"
          error={lookupError}
          account={openAccount}
          retry={retry}
        />
      </>
    );
  if (screen === "D01" || screen === "D08" || screen === "D09")
    return (
      <>
        <StatusBar style="dark" />
        <AccountStatus
          screen={screen}
          account={openAccount}
          retry={retry}
          continueSetup={() => setExplore(true)}
        />
      </>
    );
  if (session.entry)
    return (
      <ProfileEntry {...session.entry} normalize={profileName} role={role} />
    );
  return (
    <SignInScreen
      {...session}
      getHelp={help}
      back={back}
      security={
        session.devices?.length ? () => setPanel("security") : undefined
      }
      submit={profile ? () => setPanel("logout") : session.submit}
    />
  );
}
