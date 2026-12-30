import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { Phone, Button, Icon, art, s, colors as c } from "@sozo/ui";
import { vehicle } from "@sozo/api";
export default function Work({
  onAccount,
  setup,
  goOnline,
  checkingAccess,
}: {
  onAccount?: () => void;
  setup?: () => void;
  goOnline?: () => void;
  checkingAccess?: boolean;
}) {
  const [online, set] = useState(false);
  const { width } = useWindowDimensions();
  return (
    <Phone onAccount={onAccount} driver>
      {(open) => (
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={{ minHeight: 210, flex: 1 }}>
            <Image
              source={art.map}
              style={{ width: "100%", height: "100%", position: "absolute" }}
            />
          </View>
          <View
            style={[
              s.sheet,
              {
                marginTop: -18,
                gap: 18,
                paddingHorizontal: 16,
                paddingBottom: 14,
              },
            ]}
          >
            <View style={[s.between, { flexWrap: "wrap" }]}>
              <Text
                style={[s.title, { fontSize: Math.min(30, width * 0.067) }]}
              >
                {online ? "You’re online" : "You’re offline"}
              </Text>
              <Button
                compact
                tone={online ? "soft" : "ink"}
                label={online ? "Go offline" : "Go online"}
                icon={online ? "pause" : "play"}
                disabled={!!onAccount && (!goOnline || checkingAccess)}
                onPress={onAccount ? () => goOnline?.() : () => set(!online)}
              />
            </View>
            {setup && (
              <Pressable
                accessibilityRole="button"
                onPress={setup}
                style={s.row}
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
                <View>
                  <Text style={s.name}>{vehicle.name}</Text>
                  <Text style={s.note}>
                    {vehicle.registration} · {vehicle.payloadKg} kg
                  </Text>
                </View>
              </View>
            )}
            <View style={s.row}>
              {["My routes", "Find jobs"].map((label, i) => (
                <Pressable
                  accessibilityRole="button"
                  key={label}
                  style={[
                    s.row,
                    {
                      flex: 1,
                      backgroundColor: c.soft,
                      justifyContent: "center",
                      borderRadius: 14,
                      minHeight: 57,
                    },
                  ]}
                  onPress={() => open(label)}
                >
                  <Icon name={i ? "search" : "route"} />
                  <Text style={[s.name, { fontSize: 15 }]}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </Phone>
  );
}
