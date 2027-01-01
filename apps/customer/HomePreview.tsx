import { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { Phone, Button, Sheet, Icon, art, s, colors as c } from "@sozo/ui";
import { trips } from "@sozo/api";
import { HomeArtwork } from "@sozo/ui/HomeArtwork";

export default function Home({
  onAccount,
  active = true,
}: {
  onAccount?: () => void;
  active?: boolean;
}) {
  const { height, width } = useWindowDimensions();
  const [dialog, show] = useState("");
  const [later, schedule] = useState(false);
  const [from, pick] = useState("");
  const [to, drop] = useState("");
  const close = () => show("");
  const recent = trips[0];
  const locations = [...new Set(trips.flatMap((t) => [t.pickup, t.drop]))];
  const pickup = "Pickup location",
    destination = "Drop-off location";
  const route =
    from && to
      ? from + " → " + to
      : "Choose a pickup and drop-off location to continue.";
  return (
    <Phone onAccount={onAccount}>
      {() => (
        <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
          <HomeArtwork
            source={art.day}
            active={active && !dialog}
            height={height < 690 ? 120 : Math.min(height * 0.28, width * 0.65)}
          />
          <View
            style={[s.sheet, { marginTop: -25, gap: height < 700 ? 10 : 15 }]}
          >
            <View style={s.between}>
              <Text style={s.title}>Where to?</Text>
              <Button
                compact
                tone="soft"
                label={later ? "Later" : "Now"}
                icon="time"
                onPress={() => show("Pickup time")}
              />
            </View>
            <View style={[s.panel, { gap: 0, paddingVertical: 0 }]}>
              {[pickup, destination].map((name, i) => (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  onPress={() => show(name)}
                  style={[
                    s.row,
                    { minHeight: 54, borderTopWidth: i, borderColor: c.line },
                  ]}
                >
                  <View
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: i ? 2 : 6,
                      borderWidth: 2,
                      borderColor: c.ink,
                      backgroundColor: i ? c.surface : c.gold,
                    }}
                  />
                  <Text style={{ flex: 1, fontSize: 16, color: c.ink }}>
                    {(i ? to : from) || name}
                  </Text>
                  <Icon name={i ? "right" : "aim"} />
                </Pressable>
              ))}
            </View>
            <Button
              label="Find a carrier"
              icon="search"
              onPress={() =>
                show(!from ? pickup : !to ? destination : "Find a carrier")
              }
            />
            {(onAccount ? ["Post a load"] : ["Post a load", "Recent"]).map(
              (name, i) => (
                <View key={name} style={{ gap: 10 }}>
                  {!!i && <Text style={s.name}>Recent</Text>}
                  <Pressable
                    accessibilityRole="button"
                    style={[
                      s.row,
                      {
                        minHeight: 64,
                        borderRadius: 17,
                        backgroundColor: i ? "transparent" : "white",
                        paddingHorizontal: i ? 0 : 10,
                      },
                    ]}
                    onPress={() => {
                      if (i) {
                        pick(recent.pickup);
                        drop(recent.drop);
                      } else show(name);
                    }}
                  >
                    <View
                      style={[s.circle, !i && { backgroundColor: c.honey }]}
                    >
                      <Icon name={i ? "time" : "add"} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.name}>{i ? recent.pickup : name}</Text>
                      <Text style={s.note}>
                        {i ? recent.drop : "Compare quotes from drivers"}
                      </Text>
                    </View>
                    <Icon name="right" />
                  </Pressable>
                </View>
              ),
            )}
          </View>
          <Sheet title={dialog} close={close}>
            {dialog === "Pickup time" ? (
              ["Now", "Later"].map((label, i) => (
                <Button
                  key={label}
                  label={label}
                  icon={i ? "calendar" : "time"}
                  onPress={() => {
                    schedule(!!i);
                    close();
                  }}
                />
              ))
            ) : dialog === pickup || dialog === destination ? (
              onAccount ? (
                <Text style={s.note}>Location selection is coming soon.</Text>
              ) : (
                locations
                  .filter((l) => l !== (dialog === pickup ? to : from))
                  .map((l) => (
                    <Pressable
                      style={[s.row, { minHeight: 44 }]}
                      key={l}
                      onPress={() => {
                        if (dialog === pickup) pick(l);
                        else drop(l);
                        close();
                      }}
                    >
                      <Icon name="pin" />
                      <Text style={s.name}>{l}</Text>
                    </Pressable>
                  ))
              )
            ) : (
              <>
                <Text style={s.name}>{route}</Text>
                <Text style={s.note}>
                  Preview only. No booking has been sent.
                </Text>
              </>
            )}
          </Sheet>
        </ScrollView>
      )}
    </Phone>
  );
}
