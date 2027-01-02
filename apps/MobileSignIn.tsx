import { mobileCenter } from "@sozo/api/mobileCenter";
import { Center, useInbox } from "@sozo/ui/Center";
import { AccountHelp } from "@sozo/ui/AccountHelp";
import { pickSupportPhoto } from "./profilePhoto";
import { InboxContext, TabShell, colors, s } from "@sozo/ui/base";
import { pickProfilePhoto } from "./profilePhoto";
import { notificationPreferences } from "@sozo/api/preferences";
import { MobileAccount, AccountSettings } from "@sozo/ui/MobileAccount";
import React, { useEffect, useState, useRef } from "react";
import { ActivityIndicator, BackHandler, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { SignInScreen } from "@sozo/ui/welcome";
import { ProfileEntry } from "@sozo/ui/ProfileEntry";
import { AccountStatus } from "@sozo/ui/AccountStatus";
import { AccessNotice, SecurityPage } from "@sozo/ui/SecurityPage";
import { profileName } from "@sozo/api/profile";
import { useGoogleSignIn } from "@sozo/api/signIn";
import type { MobileRole } from "@sozo/api/destination";
import { useDeviceAccess } from "./useDeviceAccess";
import {
  useDriverAvailability,
  type DriverAvailability,
} from "./useDriverAvailability";
import { useLaunchPending } from "./LaunchSplash";

type Session = ReturnType<typeof useGoogleSignIn>;
type Props = {
  DriverAccount?: React.ComponentType<{
    page: "vehicle" | "documents";
    approved: boolean;
    back: () => void;
  }>;
  DriverSetup?: React.ComponentType<{
    phone?: string;
    email?: string;
    photo?: string | null;
    rejected: boolean;
    retry: () => void;
    account: () => void;
    work: () => void;
    verified: boolean;
  }>;
  role: MobileRole;
  client: Parameters<typeof useGoogleSignIn>[1];
  Home: React.ComponentType<{
    onAccount: () => void;
    setup?: () => void;
    active?: boolean;
    goOnline?: () => Promise<boolean>;
    availability?: DriverAvailability;
  }>;
};
export function MobileSignIn({
  role,
  client,
  Home,
  DriverSetup,
  DriverAccount,
}: Props) {
  const session = useGoogleSignIn(role, client);
  return (
    <AccountFlow
      DriverAccount={DriverAccount}
      DriverSetup={DriverSetup}
      client={client}
      key={session.uid ?? "guest"}
      role={role}
      Home={Home}
      session={session}
    />
  );
}
function AccountFlow({
  DriverAccount,
  DriverSetup,
  client,
  role,
  session,
  Home,
}: Props & { session: Session }) {
  const router = useRouter();
  const call = React.useMemo(() => mobileCenter(role, client), [role, client]);
  const [center, showCenter] = useState<
    "Notifications" | "Help" | "Account access" | null
  >(null);
  const inbox = useInbox(call, !!session.devices?.length && !center);
  const [panel, setPanel] = useState<
    | "settings"
    | "identity"
    | "security"
    | "logout"
    | "securityLogout"
    | "vehicle"
    | "documents"
    | null
  >(null);
  const [middle, setMiddle] = useState(0);
  const [explore, setExplore] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { screen, openAccount, lookupError, retry, manage, profile } = session;
  const driverPage = panel === "vehicle" || panel === "documents";
  const currentDevice = session.devices?.some((device) => device.current);
  const ready =
    !!screen &&
    ["C01", "D01", "D08", "D10", "D11"].includes(screen) &&
    !center &&
    !panel &&
    !middle &&
    !manage &&
    !!profile &&
    !session.pending &&
    !session.failure &&
    !!currentDevice;
  const access = useDeviceAccess(role, ready, !!session.entry);
  const availability = useDriverAvailability(
    client,
    role === "driver" &&
      session.tabDestination === "D11" &&
      !!currentDevice &&
      !access.screen,
  );
  const restoring = session.pending === "checking" && !session.previousHome;
  const launching = useLaunchPending(restoring || access.checking);
  useEffect(() => {
    if (screen === "S10" || screen === "S11") {
      showCenter(null);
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
    else router.replace(Platform.OS === "web" ? "/" : "/?welcome=1");
  };
  useEffect(() => {
    if (Platform.OS === "web") return;
    // Driver subpages handle Back themselves, including closing a file first.
    if (driverPage && currentDevice) return;
    if (ready && access.screen) {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (!access.busy) BackHandler.exitApp();
        return true;
      });
      return () => sub.remove();
    }
    if (center || session.failure || session.pending || session.entry) return;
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
  if (launching && restoring) return null;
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
  const dest = session.tabDestination ?? session.previousHome;
  if (
    access.screen &&
    (ready || (session.refreshing && session.wasVerified && !manage))
  )
    return (
      <>
        <StatusBar style="dark" />
        {access.screen}
      </>
    );
  const canShowHome =
    dest === "C01" || dest === "D11" || (dest === "D01" && explore);
  if (
    DriverSetup &&
    role === "driver" &&
    !explore &&
    !manage &&
    !panel &&
    !session.failure &&
    (screen === "D01" ||
      screen === "D10" ||
      (session.refreshing &&
        session.wasVerified &&
        session.wasDriverSetup &&
        !lookupError))
  ) {
    return (
      <>
        <StatusBar style="dark" />
        <DriverSetup
          retry={retry}
          rejected={screen === "D10"}
          phone={session.details?.phone}
          email={profile?.email}
          photo={session.accountPhoto ?? null}
          account={openAccount}
          work={() => setExplore(true)}
          verified={ready}
        />
      </>
    );
  }
  if (
    !panel &&
    profile &&
    !session.failure &&
    (!session.pending || session.previousHome) &&
    (canShowHome ||
      (manage &&
        (session.devices?.length ||
          (session.refreshing && session.wasVerified))))
  ) {
    if (center === "Account access")
      return (
        <>
          <StatusBar style="dark" />
          <AccountHelp signedIn leave={() => showCenter("Help")} />
        </>
      );
    return (
      <>
        <StatusBar style="dark" />
        <InboxContext.Provider
          value={{
            open: () => showCenter("Notifications"),
            unread: inbox.unread,
          }}
        >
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
                  active={!manage && !middle && !center && !launching}
                  goOnline={
                    dest === "D11" && ready ? access.goOnline : undefined
                  }
                  availability={dest === "D11" ? availability : undefined}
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
                  help={() => showCenter("Help")}
                  vehicle={() => setPanel("vehicle")}
                  documents={() => setPanel("documents")}
                />
              ) : null
            }
          />
        </InboxContext.Provider>
        {access.sheet}
        {center && (
          <Center
            start={center}
            call={call}
            unread={inbox.set}
            pick={pickSupportPhoto}
            close={() => showCenter(null)}
            help={() => showCenter("Account access")}
          />
        )}
      </>
    );
  }
  if (
    DriverAccount &&
    manage &&
    driverPage &&
    !session.pending &&
    !session.failure
  ) {
    if (session.refreshing)
      return (
        <ActivityIndicator
          style={s.page}
          color={colors.accent}
          accessibilityLabel="Checking account"
        />
      );
    if (!currentDevice)
      return (
        <AccountStatus
          screen="error"
          error="Couldn’t verify this device. Please try again."
          account={back}
          retry={retry}
        />
      );
    return (
      <>
        <StatusBar style="dark" />
        <DriverAccount page={panel} approved={dest === "D11"} back={back} />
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
            requestDeletion={async () => {
              await call("submit", {
                topic: "Account deletion",
                confirmed: true,
                body: "Please review my request to delete my Sozo account.",
              });
              inbox.set(true);
            }}
            driver={role === "driver"}
            preferences={notificationPreferences(role, session.uid, call)}
            back={back}
            security={() => setPanel("security")}
          />
        </>
      );
  }
  if (
    (panel === "security" ||
      panel === "logout" ||
      panel === "securityLogout") &&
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
  if (screen === "D01" || screen === "D08" || screen === "D10")
    return (
      <>
        <StatusBar style="dark" />
        <AccountStatus
          screen={screen}
          account={openAccount}
          retry={retry}
          continueSetup={() => setExplore(true)}
        />
        {access.sheet}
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
