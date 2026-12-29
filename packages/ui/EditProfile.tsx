import React, { useRef, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, colors, Icon, s } from "./base";
import { GalleryMotion, useReducedMotion } from "./motion";

export type EditProps = {
  details?: { name: string; phone: string; revision: number };
  normalize: (name: string) => string;
  pickPhoto: () => Promise<string | null>;
  save: (
    name: string,
    phone: string,
    revision: number,
    photo?: string,
  ) => Promise<string>;
};
export function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => Array.from(part)[0])
      .join("")
      .toUpperCase() || "?"
  );
}
export function EditProfile({
  details,
  normalize,
  save,
  email,
  fallback,
  photo,
  pickPhoto,
  close,
}: EditProps & {
  email: string;
  fallback: string;
  photo: string | null;
  close: (saved: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const [original, setOriginal] = useState(details);
  const newer =
    details && details.revision !== original?.revision ? details : undefined;
  const [name, setName] = useState(original?.name ?? fallback);
  const [phone, setPhone] = useState(original?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const [draft, setDraft] = useState<string>();
  const [picking, setPicking] = useState(false);
  const [failed, setFailed] = useState<string>();
  const uri = draft ? "data:image/jpeg;base64," + draft : photo;
  async function choose() {
    if (lock.current) return;
    lock.current = true;
    setPicking(true);
    setError("");
    try {
      const selected = await pickPhoto();
      if (selected) {
        setFailed(undefined);
        setDraft(selected);
      }
    } catch {
      setError(
        "Could not open this photo. Choose another image or check your device permissions.",
      );
    } finally {
      lock.current = false;
      setPicking(false);
    }
  }
  function cancel() {
    if (!lock.current) close(false);
  }
  async function submit() {
    if (!original || newer || lock.current) return;
    const clean = normalize(name);
    if (!clean)
      return setError(
        "Enter a name with at least one letter and up to 60 characters.",
      );
    if (phone && !/^[0-9]{10}$/.test(phone))
      return setError("Enter a 10-digit contact number or leave it blank.");
    lock.current = true;
    setSaving(true);
    setError("");
    try {
      const message = await save(clean, phone, original.revision, draft);
      if (!message) {
        close(true);
        return;
      }
      setError(message);
    } catch {
      setError(
        "Could not confirm the change. Reopen your profile before trying again.",
      );
    }
    lock.current = false;
    setSaving(false);
  }
  const field = {
    backgroundColor: colors.soft,
    borderRadius: 14,
    minHeight: 52,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 17,
  };
  const editable = !!original && !saving && !picking;
  return (
    <Modal
      visible
      onRequestClose={cancel}
      animationType={reduced ? "none" : "slide"}
    >
      <SafeAreaView style={s.page}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View
            style={{
              height: 62,
              paddingHorizontal: 11,
              justifyContent: "center",
            }}
          >
            <Pressable
              accessibilityLabel="Back"
              accessibilityRole="button"
              disabled={saving}
              onPress={cancel}
              style={[s.circle, { backgroundColor: "transparent" }]}
            >
              <Icon name="back" />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 16, padding: 20 }}
          >
            <Text accessibilityRole="header" style={s.title}>
              Edit profile
            </Text>
            <View style={[s.row, { gap: 16, paddingBottom: 4 }]}>
              <Pressable
                onPress={choose}
                disabled={!editable}
                accessibilityRole="button"
                accessibilityLabel="Choose profile photo"
              >
                <GalleryMotion kind="photo" key={uri?.slice(-36) ?? "initials"}>
                  <View
                    style={[
                      s.circle,
                      {
                        width: 76,
                        height: 76,
                        borderRadius: 38,
                        overflow: "hidden",
                      },
                    ]}
                  >
                    {uri && uri !== failed ? (
                      <Image
                        source={{ uri }}
                        style={{ width: 76, height: 76 }}
                        onError={() => setFailed(uri)}
                      />
                    ) : (
                      <Text style={s.name}>{initials(name)}</Text>
                    )}
                  </View>
                </GalleryMotion>
              </Pressable>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.name}>Google account</Text>
                <Text style={[s.note, { color: colors.ink }]} selectable>
                  {email}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={choose}
                  disabled={!editable}
                  style={{ minHeight: 42, justifyContent: "center" }}
                >
                  <Text
                    style={[s.name, { fontSize: 15, color: colors.accent }]}
                  >
                    {picking
                      ? "Choosing photo…"
                      : saving && draft
                        ? "Uploading photo…"
                        : "Change photo"}
                  </Text>
                </Pressable>
              </View>
              {draft && (
                <GalleryMotion
                  key={saving ? "saving" : "preview"}
                  kind="progress"
                />
              )}
            </View>
            {newer && !saving ? (
              <View style={s.panel}>
                <Text accessibilityLiveRegion="polite" style={s.name}>
                  A newer profile is available
                </Text>
                <Text style={s.note}>
                  {newer.name} · {newer.phone || "No contact number"}
                </Text>
                <Text style={s.note}>Loading it will replace your draft.</Text>
                <Button
                  label="Load latest profile"
                  onPress={() => {
                    setDraft(undefined);
                    setName(newer.name);
                    setPhone(newer.phone);
                    setOriginal(newer);
                    setError("");
                  }}
                />
              </View>
            ) : (
              !original && (
                <Text style={s.note}>
                  Waiting for your profile. If it does not load, reopen this
                  page.
                </Text>
              )
            )}
            <View style={{ gap: 7 }}>
              <Text style={s.name}>Full name</Text>
              <TextInput
                accessibilityLabel="Full name"
                editable={editable}
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  setError("");
                }}
                autoCapitalize="words"
                maxLength={60}
                style={field}
              />
            </View>
            <View style={{ gap: 7 }}>
              <Text style={s.name}>Contact number</Text>
              <TextInput
                accessibilityLabel="Contact number"
                editable={editable}
                value={phone}
                onChangeText={(value) => {
                  setPhone(value);
                  setError("");
                }}
                keyboardType="phone-pad"
                placeholder="10 digits"
                placeholderTextColor={colors.muted}
                style={field}
              />
              <Text style={s.note}>Optional · Unverified</Text>
            </View>
            {!!error && !newer && (
              <GalleryMotion kind="error" key={error}>
                <Text accessibilityRole="alert" style={{ color: colors.error }}>
                  {error}
                </Text>
              </GalleryMotion>
            )}
            <Button
              tone="soft"
              label="Cancel"
              onPress={cancel}
              disabled={saving}
            />
          </ScrollView>
          <View style={{ padding: 20 }}>
            <Button
              label="Save changes"
              disabled={
                !editable ||
                !!newer ||
                !details ||
                (!draft &&
                  normalize(name) === original?.name &&
                  phone === original?.phone)
              }
              loading={saving}
              onPress={() => void submit()}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
