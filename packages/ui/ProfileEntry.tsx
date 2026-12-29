import React, { useState, useRef, useEffect } from "react";
import {
  BackHandler,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { art, Button, colors, Icon, s } from "./base";
import { Motion } from "./motion";
import driver from "./driver.webp";

export function ProfileEntry({
  role,
  name,
  email,
  back,
  save,
  normalize,
}: {
  role: "customer" | "driver";
  name: string;
  email: string;
  back: () => void;
  save: (value: string) => Promise<void>;
  normalize: (value: string) => string;
}) {
  const [value, setValue] = useState(name);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const insets = useSafeAreaInsets();
  const [typing, setTyping] = useState(Keyboard.isVisible());
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => setTyping(true));
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setTyping(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const { height } = useWindowDimensions();
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!busy.current) back();
      return true;
    });
    return () => sub.remove();
  }, [back]);
  async function submit() {
    if (busy.current) return;
    const clean = normalize(value);
    if (!clean) {
      setError(
        value.trim().replace(/\s+/g, " ").length > 60
          ? "Use 60 characters or fewer."
          : "Enter a name with at least one letter.",
      );
      input.current?.focus();
      return;
    }
    busy.current = true;
    setSaving(true);
    setError("");
    Keyboard.dismiss();
    try {
      await save(clean);
    } catch {
      setError(
        "Couldn’t confirm your name. Check your connection and try again.",
      );
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <SafeAreaView style={s.page}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={insets.top}
      >
        <View style={[s.row, { paddingHorizontal: 10, paddingVertical: 6 }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            disabled={saving}
            onPress={back}
            style={[s.circle, { backgroundColor: "transparent" }]}
          >
            <Icon name="back" />
          </Pressable>
          <Text style={s.logo}>Sozo</Text>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 18 }}
        >
          {!typing && (
            <Motion>
              <Image
                accessible={false}
                source={role === "driver" ? driver : art.day}
                style={{
                  width: "100%",
                  height: Math.min(220, Math.max(100, height * 0.23)),
                }}
              />
            </Motion>
          )}
          <View style={{ padding: 20, gap: 16 }}>
            <Text style={s.title} accessibilityRole="header">
              What should we call you?
            </Text>
            <View style={{ gap: 7 }}>
              <Text style={[s.note, { fontWeight: "600" }]}>Full name</Text>
              <TextInput
                ref={input}
                accessibilityLabel="Full name"
                value={value}
                editable={!saving}
                autoComplete="off"
                autoCorrect={false}
                autoCapitalize="words"
                maxLength={60}
                onChangeText={(text) => {
                  setValue(text);
                  setError("");
                }}
                submitBehavior="submit"
                returnKeyType="done"
                onSubmitEditing={submit}
                underlineColorAndroid="transparent"
                style={{
                  backgroundColor: colors.soft,
                  color: colors.ink,
                  fontSize: 16,
                  minHeight: 52,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                }}
              />
            </View>
            {!!error && (
              <Text
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={{ color: colors.error }}
              >
                {error}
              </Text>
            )}
            {!!email && <Text style={s.note}>{email}</Text>}
          </View>
        </ScrollView>
        <View style={{ paddingHorizontal: 20, paddingVertical: 14 }}>
          <Button label="Continue" loading={saving} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
