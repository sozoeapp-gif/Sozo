import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  Animated,
  Platform,
  type TextInputProps,
} from "react-native";
import { Button, Icon, Sheet, colors as c, s, type SymbolName } from "./base";
import { Motion, useReducedMotion } from "./motion";

export const layout = { gutter: 20, section: 16, label: 6, radius: 14 };
const styles = StyleSheet.create({
  field: {
    ...s.row,
    minHeight: 52,
    paddingHorizontal: 14,
    backgroundColor: c.surface,
    borderRadius: layout.radius,
    borderWidth: 1,
    borderColor: c.outline,
  },
  label: { fontSize: 15, color: c.muted, fontWeight: "600" },
  text: { fontSize: 16, color: c.ink, flexShrink: 1 },
  option: { ...s.row, minHeight: 48, paddingVertical: 6 },
  card: {
    ...s.panel,
    borderRadius: layout.radius,
    padding: 14,
    gap: 12,
  },
});

export function Input({
  style,
  onFocus,
  onBlur,
  invalid = false,
  ...props
}: React.ComponentPropsWithRef<typeof TextInput> & { invalid?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={c.muted}
      selectionColor={c.accent}
      underlineColorAndroid="transparent"
      aria-invalid={invalid}
      {...props}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        s.input,
        style,
        focused && { borderColor: c.accent, outlineWidth: 0 },
        invalid && { borderColor: c.error },
      ]}
    />
  );
}

export function Header({
  title,
  back,
  action,
}: {
  title: string;
  back?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <View style={[s.row, { minHeight: 48 }]}>
      {back && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={s.circle}
          onPress={back}
        >
          <Icon name="back" />
        </Pressable>
      )}
      <Text
        accessibilityRole="header"
        style={[s.title, { flex: 1, fontSize: 24 }]}
      >
        {title}
      </Text>
      {action}
    </View>
  );
}
export function Field({
  label,
  error,
  search = false,
  ...props
}: TextInputProps & { label: string; error?: string; search?: boolean }) {
  const [focused, set] = useState(false);
  return (
    <View style={{ gap: layout.label }}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          focused && { borderColor: c.accent },
          !!error && { borderColor: c.error },
        ]}
      >
        {search && <Icon name="search" size={20} />}
        <TextInput
          {...props}
          accessibilityLabel={label}
          accessibilityHint={error}
          aria-invalid={!!error}
          placeholderTextColor={c.muted}
          selectionColor={c.accent}
          underlineColorAndroid="transparent"
          onFocus={(e) => {
            set(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            set(false);
            props.onBlur?.(e);
          }}
          style={[
            styles.text,
            { flex: 1, minWidth: 0, minHeight: 48, outlineWidth: 0 },
            props.style,
          ]}
        />
        {search && !!props.value && props.editable !== false && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={s.circle}
            onPress={() => props.onChangeText?.("")}
          >
            <Icon name="close" size={18} />
          </Pressable>
        )}
      </View>
      {!!error && (
        <Text
          accessibilityRole="alert"
          style={{ color: c.error, fontSize: 14 }}
        >
          {error}
        </Text>
      )}
    </View>
  );
}

type Selection = {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  disabled?: boolean;
};
export function Select({
  label,
  value,
  options,
  onChange,
  disabled,
}: Selection) {
  const [open, set] = useState(false);
  const locked = disabled || !options.length;
  return (
    <View style={{ gap: layout.label }}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        style={styles.field}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open, disabled: locked }}
        aria-expanded={open}
        disabled={locked}
        onPress={() => set(true)}
      >
        <Text style={[styles.text, { flex: 1 }]}>
          {options.length ? value || "Select" : "No options"}
        </Text>
        <Icon name="down" size={18} />
      </Pressable>
      <Sheet title={open ? label : ""} close={() => set(false)}>
        {options.map((item) => (
          <Choice
            key={item}
            kind="radio"
            label={item}
            checked={item === value}
            onChange={() => {
              onChange(item);
              set(false);
            }}
          />
        ))}
      </Sheet>
    </View>
  );
}
export function Choice({
  kind,
  label,
  checked,
  onChange,
  disabled = false,
}: {
  kind: "radio" | "checkbox" | "switch" | "chip";
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  const chip = kind === "chip";
  const toggle = kind === "switch";
  return (
    <Pressable
      accessibilityRole={chip ? "button" : kind}
      aria-checked={chip ? undefined : checked}
      {...(chip ? { "aria-pressed": checked } : {})}
      accessibilityLabel={label}
      accessibilityState={
        chip ? { selected: checked, disabled } : { checked, disabled }
      }
      disabled={disabled}
      onPress={() => onChange(kind === "radio" || !checked)}
      style={({ pressed }) => [
        styles.option,
        { opacity: disabled ? 0.45 : pressed ? 0.7 : 1 },
        chip && {
          borderRadius: 24,
          paddingHorizontal: 16,
          backgroundColor: checked ? c.accent : c.soft,
          maxWidth: "100%",
        },
      ]}
    >
      {!toggle && !chip && (
        <View
          style={{
            width: 22,
            height: 22,
            borderWidth: 2,
            borderRadius: kind === "radio" ? 11 : 6,
            borderColor: checked ? c.accent : c.muted,
            backgroundColor: checked ? c.accent : c.surface,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {checked && <Icon name="ok" size={16} color={c.surface} />}
        </View>
      )}
      <Text
        style={[
          styles.text,
          toggle && { flex: 1 },
          chip && checked && { color: c.surface },
        ]}
      >
        {label}
      </Text>
      {toggle && <ToggleTrack checked={checked} />}
    </Pressable>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}
export function ListRow({
  title,
  detail,
  icon,
  onPress,
}: {
  title: string;
  detail?: string;
  icon: SymbolName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.option, pressed && { opacity: 0.65 }]}
    >
      <View style={s.circle}>
        <Icon name={icon} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.name}>{title}</Text>
        {!!detail && <Text style={s.note}>{detail}</Text>}
      </View>
      <Icon name="right" size={18} />
    </Pressable>
  );
}
export function Badge({ label }: { label: string }) {
  return (
    <View
      style={{
        alignSelf: "flex-start",
        backgroundColor: c.soft,
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        maxWidth: "100%",
      }}
    >
      <Text style={{ fontWeight: "600", color: c.accent }}>{label}</Text>
    </View>
  );
}
export function Confirm({
  title,
  detail,
  onClose,
  onConfirm,
}: {
  title: string;
  detail: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Sheet centered title={title} close={onClose}>
      <Text style={s.note}>{detail}</Text>
      <Button label="Confirm" onPress={onConfirm} />
      <Button tone="accent" label="Cancel" onPress={onClose} />
    </Sheet>
  );
}
export function Skeleton() {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading results"
      accessibilityState={{ busy: true }}
    >
      <Motion shimmer>
        <View style={{ gap: 16 }}>
          {[0, 1, 2].map((n) => (
            <View key={n} style={s.row}>
              <View style={s.circle} />
              <View style={{ flex: 1, gap: 8 }}>
                {[0, 1].map((i) => (
                  <View
                    key={i}
                    style={{
                      backgroundColor: c.line,
                      borderRadius: 8,
                      height: 15,
                      width: i ? "54%" : "90%",
                    }}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      </Motion>
    </View>
  );
}
export function Feedback({
  kind,
  message,
  retry,
}: {
  kind: "empty" | "success" | "offline" | "error";
  message: string;
  retry?: () => void;
}) {
  const bad = kind === "error" || kind === "offline";
  return (
    <Motion>
      <Card>
        <View
          accessibilityLiveRegion="polite"
          accessibilityRole={bad ? "alert" : undefined}
          style={s.row}
        >
          <Icon
            name={bad ? "help" : kind === "success" ? "ok" : "search"}
            color={bad ? c.error : kind === "success" ? c.success : c.ink}
          />
          <Text style={styles.text}>{message}</Text>
        </View>
        {retry && <Button label="Retry" onPress={retry} />}
      </Card>
    </Motion>
  );
}

function ToggleTrack({ checked }: { checked: boolean }) {
  const reduced = useReducedMotion();
  const offset = React.useRef(new Animated.Value(checked ? 18 : 0)).current;
  React.useEffect(() => {
    const toValue = checked ? 18 : 0;
    if (reduced) {
      offset.setValue(toValue);
      return;
    }
    const animation = Animated.timing(offset, {
      toValue,
      duration: 260,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [checked, reduced, offset]);
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={{
        width: 42,
        height: 24,
        padding: 3,
        borderRadius: 14,
        backgroundColor: checked ? c.accent : "#727E84",
      }}
    >
      <Animated.View
        style={{
          height: 18,
          width: 18,
          borderRadius: 10,
          backgroundColor: c.surface,
          transform: [{ translateX: offset }],
        }}
      />
    </View>
  );
}
