import { useEffect, useState } from "react";
import {
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Icon, s, colors } from "@sozo/ui/base";
import { Skeleton } from "@sozo/ui/controls";
import { GalleryMotion } from "@sozo/ui/motion";
import type { VerifiedDetails } from "@sozo/types/database";
import { requests } from "./client";

type Props = {
  page: "D02" | "D03";
  photo?: string | null;
  phone?: string;
  email?: string;
  back: () => void;
  next: () => void;
  approved: boolean;
};
export function DriverDetails({
  page,
  photo,
  phone,
  email,
  back,
  next,
  approved,
}: Props) {
  const [info, set] = useState<VerifiedDetails | null>();
  const [error, report] = useState("");
  const [tick, reload] = useState(0);
  const [broken, fail] = useState(false);
  useEffect(() => {
    let active = true;
    set(undefined);
    report("");
    void requests
      .read((db, signal) =>
        db.rpc("driver_verified_details", {}).abortSignal(signal),
      )
      .then((result) => {
        if (!active) return;
        if (!result.ok || !result.data)
          report("Couldn’t load your details. Please try again.");
        else set(result.data.details);
      })
      .catch(() => {
        if (active) report("Couldn’t load your details. Please try again.");
      });
    return () => {
      active = false;
    };
  }, [tick, approved]);
  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => handler.remove();
  }, [back]);
  const personal = page === "D02";
  const v = info?.vehicle;
  const rows: [string, string | undefined][] = personal
    ? [
        ["Name as per licence", info?.driver.name],
        ["Contact number", phone || "Not added"],
        ["Email", email || "Not available"],
        ["Licence number", info?.driver.licence_number],
        ["Licence expiry", info?.driver.licence_expiry],
      ]
    : [
        ["Registration", v?.registration_number],
        ["Vehicle type", v?.vehicle_type],
        ["Body", v?.body_type],
        ["Payload capacity", v ? v.payload_kg + " kg" : undefined],
        ["Manufacturer", v?.manufacturer],
        ["Model", v?.model],
        ["Engine capacity", v ? v.engine_cc + " CC" : undefined],
        ["Insurance expiry", info?.insurance_expiry],
      ];
  // Show the gallery's core rows until the rest of the approved record exists.
  if (!info) rows.length = personal ? 3 : 4;
  if (!personal && info?.permit_expiry)
    rows.push(["Permit expiry", info.permit_expiry]);
  return (
    <SafeAreaView style={s.page}>
      <View style={[s.between, { height: 64, paddingHorizontal: 16 }]}>
        <Pressable
          style={s.circle}
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={back}
        >
          <Icon name="back" />
        </Pressable>
        <Text style={s.logo}>Sozo</Text>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView
        key={page}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 18,
          gap: 16,
        }}
      >
        <Text style={s.title} accessibilityRole="header">
          {personal ? "Your details" : "Your vehicle"}
        </Text>
        {error ? (
          <Text
            accessibilityRole="alert"
            style={[s.note, { color: colors.error }]}
          >
            {error}
          </Text>
        ) : info === undefined ? (
          <Skeleton />
        ) : (
          <>
            {personal ? (
              <GalleryMotion kind="photo">
                <View
                  style={[
                    s.circle,
                    {
                      alignSelf: "center",
                      width: 84,
                      height: 84,
                      borderRadius: 42,
                      overflow: "hidden",
                    },
                  ]}
                >
                  {photo && !broken ? (
                    <Image
                      accessibilityLabel="Profile photo"
                      onError={() => fail(true)}
                      style={{ width: 84, height: 84 }}
                      source={{ uri: photo }}
                    />
                  ) : (
                    <Icon name="user" size={36} />
                  )}
                </View>
              </GalleryMotion>
            ) : (
              <View style={s.row}>
                <View style={s.circle}>
                  <Icon name="truck" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>
                    {v ? v.manufacturer + " " + v.model : "Vehicle documents"}
                  </Text>
                  <Text style={s.note}>
                    {v
                      ? "Verified registration"
                      : "Registration certificate and insurance"}
                  </Text>
                </View>
              </View>
            )}
            {!info && (
              <Text style={s.note}>
                {approved
                  ? "Verified details are unavailable for this account. Contact support."
                  : personal
                    ? "Your licence details will appear after approval."
                    : "Your vehicle details will appear after approval."}
              </Text>
            )}
            {rows.map(([label, value]) => (
              <View key={label} style={{ gap: 7 }}>
                <Text style={s.note}>{label}</Text>
                <View
                  style={[
                    s.panel,
                    {
                      paddingVertical: 14,
                      minHeight: 50,
                      justifyContent: "center",
                    },
                  ]}
                >
                  <Text selectable style={value ? s.name : s.note}>
                    {value ??
                      (approved ? "Unavailable" : "Pending verification")}
                  </Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
      <View style={{ padding: 20 }}>
        <Button
          disabled={!error && info === undefined}
          onPress={error ? () => reload((n) => n + 1) : next}
          label={error ? "Retry" : !personal && approved ? "Done" : "Continue"}
        />
      </View>
    </SafeAreaView>
  );
}
