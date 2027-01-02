import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { Phone, DockScrollView, Icon, art, s, colors as c } from "@sozo/ui";
import { HomeArtwork } from "@sozo/ui/HomeArtwork";
import { ThemeArt } from "@sozo/ui/ThemeArt";
import { Availability } from "./Availability";
import type { DriverAvailability } from "../useDriverAvailability";
import { vehicle } from "@sozo/api";
import driverArt from "../../packages/ui/driver.webp";

const shortcuts = [
  { label: "My routes", icon: "route", detail: "View your saved routes" },
  { label: "Find jobs", icon: "search", detail: "Browse available loads" },
] as const;

export default function Work({
  onAccount,
  setup,
  goOnline,
  availability,
  active,
}: {
  onAccount?: () => void;
  setup?: () => void;
  goOnline?: () => Promise<boolean>;
  availability?: DriverAvailability;
  active?: boolean;
}) {
  const { height, width } = useWindowDimensions();
  const compact = height < 700;
  const imageHeight = Math.min(width * 0.76, height * (compact ? 0.27 : 0.35));
  return (
    <Phone onAccount={onAccount} driver decoratedSheet>
      {(open) => (
        <DockScrollView showsVerticalScrollIndicator={false}>
          <HomeArtwork
            active={active}
            source={driverArt}
            height={imageHeight}
          />
          <View style={[s.sheet, styles.work, compact && styles.compact]}>
            <ThemeArt placement="sheet" />
            <Availability
              authorize={goOnline}
              live={availability}
              disabled={
                !!setup || (!!onAccount && (!goOnline || !availability))
              }
            />
            {setup && (
              <Pressable
                accessibilityRole="button"
                onPress={setup}
                style={[s.row, styles.setup]}
              >
                <Icon name="shield" />
                <Text style={[s.note, { flex: 1 }]}>
                  Complete driver setup and get approved to take jobs.
                </Text>
                <Icon name="right" />
              </Pressable>
            )}
            {!onAccount && (
              <View style={s.row}>
                <Image source={art.van} style={{ width: 88, height: 44 }} />
                <View style={styles.copy}>
                  <Text style={s.name}>{vehicle.name}</Text>
                  <Text style={s.note}>
                    {vehicle.registration} · {vehicle.payloadKg} kg
                  </Text>
                </View>
              </View>
            )}
            <View>
              {shortcuts.map(({ label, icon, detail }, index) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={label}
                  accessibilityHint={detail}
                  key={label}
                  style={({ pressed }) => [
                    s.row,
                    styles.shortcut,
                    compact && styles.shortcutCompact,
                    index > 0 && styles.divider,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => open(label)}
                >
                  <View style={s.circle}>
                    <Icon name={icon} />
                  </View>
                  <View style={styles.copy}>
                    <Text style={s.name}>{label}</Text>
                    <Text style={s.note}>{detail}</Text>
                  </View>
                  <Icon name="right" size={20} />
                </Pressable>
              ))}
            </View>
          </View>
        </DockScrollView>
      )}
    </Phone>
  );
}

const styles = StyleSheet.create({
  work: {
    marginTop: -24,
    gap: 18,
    paddingTop: 24,
    paddingBottom: 12,
  },
  compact: { gap: 10, paddingTop: 16, paddingBottom: 4, marginTop: -16 },
  setup: { minHeight: 48 },
  shortcut: { gap: 14, minHeight: 82, paddingVertical: 12 },
  shortcutCompact: { minHeight: 66, paddingVertical: 8 },
  divider: { borderTopColor: c.line, borderTopWidth: StyleSheet.hairlineWidth },
  pressed: { opacity: 0.65 },
  copy: { flex: 1, gap: 3 },
});
