import { accountInfo } from "./accountInfo";
import { GalleryMotion } from "./motion";
import { EditProfile, initials, type EditProps } from "./EditProfile";
import { Preferences, type Store } from "./Preferences";
import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { ThemedPage } from "./ThemeArt";
import {
  Button,
  InboxContext,
  DockScrollView,
  Icon,
  Phone,
  Sheet,
  s,
  colors,
  type SymbolName,
} from "./base";
import { ProfileRow } from "./welcome";

function MenuItem({
  name,
  icon,
  detail,
  open,
}: {
  name: string;
  icon: SymbolName;
  detail?: string;
  open: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        s.row,
        {
          minHeight: 60,
          paddingVertical: 10,
          paddingHorizontal: 14,
          backgroundColor: pressed ? colors.soft : "transparent",
          opacity: pressed ? 0.65 : 1,
        },
      ]}
      onPress={open}
    >
      <Icon name={icon} color={colors.accent} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={s.name}>{name}</Text>
        {!!detail && <Text style={s.note}>{detail}</Text>}
      </View>
      <Icon name="right" />
    </Pressable>
  );
}
export function MobileAccount({
  vehicle,
  documents,
  pickPhoto,
  details,
  normalize,
  save,
  driver,
  profile,
  home,
  identity,
  settings,
  signOut,
  help,
}: {
  driver: boolean;
  profile: React.ComponentProps<typeof ProfileRow>["profile"];
  home: () => void;
  identity: () => void;
  settings: () => void;
  signOut: () => void;
  vehicle: () => void;
  documents: () => void;
  help: () => void;
} & EditProps) {
  const inbox = React.useContext(InboxContext);
  const [editing, edit] = useState(false);
  const [saved, setSaved] = useState(false);
  const shown = details
    ? { ...profile, name: details.name, initials: initials(details.name) }
    : profile;
  return (
    <Phone driver={driver} accountHome={home}>
      {() => (
        <DockScrollView
          bottomSpacing={20}
          contentContainerStyle={{ padding: 20, gap: 18 }}
        >
          <Text accessibilityRole="header" style={s.title}>
            Account
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={[
              shown.name,
              profile.email,
              "Manage Google sign-in",
            ]
              .filter(Boolean)
              .join(", ")}
            onPress={identity}
            style={s.row}
          >
            <ProfileRow key={shown.photo?.slice(-40)} profile={shown} />
          </Pressable>
          {editing && (
            <EditProfile
              pickPhoto={pickPhoto}
              photo={shown.photo}
              details={details}
              normalize={normalize}
              save={save}
              email={profile.email}
              fallback={profile.name}
              close={(done) => {
                edit(false);
                setSaved(done);
              }}
            />
          )}
          {saved && (
            <GalleryMotion kind="saved">
              <Text
                accessibilityLiveRegion="polite"
                style={[s.note, { color: colors.success }]}
              >
                Profile saved
              </Text>
            </GalleryMotion>
          )}
          <View style={[s.panel, { padding: 0, gap: 0, overflow: "hidden" }]}>
            <MenuItem
              icon="user"
              name="Edit profile"
              open={() => {
                setSaved(false);
                edit(true);
              }}
            />
            {driver && (
              <>
                <MenuItem icon="truck" name="Vehicle" open={vehicle} />
                <MenuItem icon="doc" name="Documents" open={documents} />
              </>
            )}
            <MenuItem
              icon="bell"
              name="Notifications"
              open={() => inbox?.open()}
            />
            <MenuItem icon="gear" name="Settings" open={settings} />
            <MenuItem icon="help" name="Help and support" open={help} />
            <Button
              label="Sign out"
              icon="back"
              tone="accent"
              onPress={signOut}
            />
          </View>
        </DockScrollView>
      )}
    </Phone>
  );
}
export function AccountSettings({
  requestDeletion,
  back,
  security,
  driver,
  preferences,
}: {
  driver: boolean;
  requestDeletion: () => Promise<void>;
  preferences: Store;
  back: () => void;
  security: () => void;
}) {
  const [title, open] = useState("");
  const [page, select] = useState<"notifications" | "location" | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <ThemedPage style={s.page}>
      <View
        style={{ height: 62, paddingHorizontal: 11, justifyContent: "center" }}
      >
        <Pressable
          onPress={back}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={[s.circle, { backgroundColor: "transparent" }]}
        >
          <Icon name="back" />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text accessibilityRole="header" style={s.title}>
          Settings
        </Text>
        <View style={[s.panel, { padding: 0, gap: 0, overflow: "hidden" }]}>
          <MenuItem
            icon="bell"
            name="Notifications"
            detail="Booking and payment updates"
            open={() => {
              setSaved(false);
              select("notifications");
            }}
          />
          <MenuItem
            icon="pin"
            name="Location and privacy"
            detail="Location access and data"
            open={() => {
              setSaved(false);
              select("location");
            }}
          />
          <MenuItem
            icon="shield"
            name="Security"
            detail="Signed-in devices"
            open={security}
          />
        </View>
        {saved && (
          <GalleryMotion kind="saved">
            <Text
              accessibilityLiveRegion="polite"
              style={[s.note, { color: colors.success }]}
            >
              Preferences saved
            </Text>
          </GalleryMotion>
        )}
        <View style={{ borderTopWidth: 1, borderColor: colors.line }} />
        {["Terms of service", "Privacy policy"].map((label) => (
          <Button
            key={label}
            compact
            tone="accent"
            label={label}
            onPress={() => open(label)}
          />
        ))}
      </ScrollView>
      {page && (
        <Preferences
          requestDeletion={requestDeletion}
          page={page}
          driver={driver}
          store={preferences}
          close={(done) => {
            setSaved(done);
            select(null);
          }}
        />
      )}
      <Sheet title={title} close={() => open("")}>
        <Text style={s.note}>
          {accountInfo[title as keyof typeof accountInfo]}
        </Text>
      </Sheet>
    </ThemedPage>
  );
}
