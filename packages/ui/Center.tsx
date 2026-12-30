import React, { useState, useRef, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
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
import type { CenterCall } from "../api/mobileCenter";
import type { MobileCase, MobileNotice, MobileTicket } from "../types/database";
import { Button, Icon, colors, s, type SymbolName } from "./base";
import { GalleryMotion, useReducedMotion } from "./motion";

type Page =
  | "Notifications"
  | "Update"
  | "Help"
  | "Report a problem"
  | "Case"
  | "Add information";
const topics = [
  "Account access",
  "Payment issue",
  "Delivery delay",
  "Damaged item",
  "Handover problem",
  "Other",
];
const date = (v: string) => new Date(v).toLocaleString();
function Row({
  title,
  detail,
  icon,
  press,
  unread,
}: {
  title: string;
  detail?: string;
  icon: SymbolName;
  press: () => void;
  unread?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={press}
      style={({ pressed }) => [s.panel, s.row, { opacity: pressed ? 0.65 : 1 }]}
    >
      <Icon name={icon} color={colors.accent} />
      <View style={{ flex: 1, gap: 5 }}>
        <Text style={s.name}>{title}</Text>
        {!!detail && <Text style={s.note}>{detail}</Text>}
      </View>
      {unread && (
        <View
          accessibilityLabel="Unread"
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: colors.gold,
          }}
        />
      )}
      <Icon name="right" size={17} />
    </Pressable>
  );
}
export function Center({
  start,
  call,
  close,
  unread,
  pick,
  help,
}: {
  start: "Notifications" | "Help";
  call: CenterCall;
  close: () => void;
  unread: (value: boolean) => void;
  pick: () => Promise<string | null>;
  help: () => void;
}) {
  const [page, go] = useState<Page>(start);
  const [notices, setNotices] = useState<MobileNotice[]>([]);
  const [notice, showNotice] = useState<MobileNotice>();
  const [cases, setCases] = useState<MobileCase[]>([]);
  const [ticket, showCase] = useState<MobileTicket>();
  const [topic, select] = useState(topics[0]);
  const [body, write] = useState("");
  const [photo, attach] = useState<string>();
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [error, report] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, saved] = useState("");
  const [choosing, options] = useState(false);
  const lock = useRef(false);
  const reduced = useReducedMotion();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  async function run(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    report("");
    saved("");
    try {
      await action();
    } catch (e) {
      report(
        e instanceof Error ? e.message : "Check your connection and try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function inbox(op: "read" | "read_all" | "inbox", id?: string) {
    const result = await call(op, id ? { id } : {});
    setNotices(result.notices ?? []);
    unread(!!result.unread);
  }
  async function list() {
    setCases((await call("cases")).cases ?? []);
  }
  function refresh() {
    void run(() => (page === "Notifications" ? inbox("inbox") : list()));
  }
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [page]);
  function detail(id: string) {
    void run(async () => {
      const data = await call("detail", { id });
      if (!data.ticket) throw Error("Case unavailable.");
      showCase(data.ticket);
      go("Case");
    });
  }
  function form(
    next: "Add information" | "Report a problem",
    category = topics[0],
  ) {
    report("");
    saved("");
    select(category);
    write("");
    attach(undefined);
    options(false);
    go(next);
  }
  function back(discard = false) {
    if (lock.current) return;
    report("");
    saved("");
    if (choosing) {
      options(false);
      return;
    }
    if (formOpen && !discard && (body.trim() || photo)) {
      Alert.alert(
        "Discard this draft?",
        "Your description and photo haven’t been sent.",
        [
          { text: "Keep editing", style: "cancel" },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => {
              write("");
              attach(undefined);
              back(true);
            },
          },
        ],
      );
      return;
    }
    if (page === start) {
      close();
      return;
    }
    if (page === "Add information") {
      go("Case");
      return;
    }
    if (page === "Case" && start === "Notifications") {
      go("Update");
      return;
    }
    go(start);
  }
  function submit() {
    if (!body.trim()) {
      report("Describe what happened first.");
      return;
    }
    void run(async () => {
      const data = await call(
        page === "Add information" ? "append" : "submit",
        {
          id: page === "Add information" ? ticket?.id : undefined,
          topic,
          body: body.trim(),
          photo,
        },
      );
      if (!data.ticket) throw Error("Check your cases before trying again.");
      const updated = data.ticket;
      showCase(updated);
      setCases((old) => [updated, ...old.filter((c) => c.id !== updated.id)]);
      if (page === "Report a problem" || ticket?.status === "Waiting for you")
        unread(true);
      saved(
        page === "Add information" ? "Information added" : "Issue submitted",
      );
      write("");
      attach(undefined);
      go("Case");
    });
  }
  const formOpen = page === "Report a problem" || page === "Add information";
  return (
    <Modal
      visible
      onRequestClose={() => back()}
      animationType={reduced ? "none" : "slide"}
    >
      <SafeAreaView style={s.page}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={[s.between, { paddingHorizontal: 12, height: 58 }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              disabled={busy}
              style={s.circle}
              onPress={() => back()}
            >
              <Icon name="back" />
            </Pressable>
            {busy ? (
              <ActivityIndicator
                color={colors.accent}
                accessibilityLabel="Loading"
              />
            ) : page === start ? (
              <Pressable
                accessibilityRole="button"
                style={{ padding: 12 }}
                onPress={refresh}
              >
                <Text style={s.name}>Refresh</Text>
              </Pressable>
            ) : null}
          </View>
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 20, gap: 16 }}
          >
            <Text accessibilityRole="header" style={s.title}>
              {page === "Case"
                ? "Case " + ticket?.id.slice(0, 8).toUpperCase()
                : page === "Update"
                  ? notice?.title
                  : page}
            </Text>
            {!!success && (
              <GalleryMotion kind="saved">
                <Text
                  accessibilityLiveRegion="polite"
                  style={[s.name, { color: colors.success }]}
                >
                  {success}
                </Text>
              </GalleryMotion>
            )}
            <View pointerEvents={busy ? "none" : "auto"} style={{ gap: 14 }}>
              {page === "Notifications" && (
                <>
                  {!notices.length && !busy && !error && (
                    <View style={s.panel}>
                      <Icon name="bell" />
                      <Text style={s.name}>No updates yet</Text>
                      <Text style={s.note}>Your updates will appear here.</Text>
                    </View>
                  )}
                  {!!notices.length && (
                    <View style={s.between}>
                      <Text style={s.name}>Recent</Text>
                      {notices.some((n) => !n.seen) ? (
                        <Pressable
                          accessibilityRole="button"
                          style={{ padding: 10 }}
                          onPress={() => void run(() => inbox("read_all"))}
                        >
                          <Text style={[s.name, { color: colors.accent }]}>
                            Mark all read
                          </Text>
                        </Pressable>
                      ) : (
                        <Text style={s.note}>All read</Text>
                      )}
                    </View>
                  )}
                  {notices.map((n, i) => (
                    <React.Fragment key={n.id}>
                      {i === 2 && <Text style={s.name}>Earlier</Text>}
                      <GalleryMotion kind="saved">
                        <Row
                          icon="bell"
                          title={n.title}
                          detail={date(n.created)}
                          unread={!n.seen}
                          press={() =>
                            void run(async () => {
                              if (!n.seen) await inbox("read", n.id);
                              showNotice(n);
                              go("Update");
                            })
                          }
                        />
                      </GalleryMotion>
                    </React.Fragment>
                  ))}
                </>
              )}
              {page === "Update" && notice && (
                <>
                  <Text style={s.note}>{date(notice.created)}</Text>
                  <Text style={s.name}>{notice.body}</Text>
                  {notice.ticket && (
                    <Button
                      label="View case"
                      onPress={() => detail(notice.ticket!)}
                    />
                  )}
                </>
              )}
              {page === "Help" && (
                <>
                  <Text style={s.name}>What do you need?</Text>
                  <Row
                    icon="user"
                    title="Account access"
                    detail="Sign-in and Google recovery"
                    press={help}
                  />
                  <Row
                    icon="help"
                    title="Report a problem"
                    press={() => form("Report a problem", "Other")}
                  />
                  <Text style={s.name}>My support cases</Text>
                  {!cases.length && !busy && !error && (
                    <Text style={s.note}>No cases yet</Text>
                  )}
                  {cases.map((c) => (
                    <Row
                      key={c.id}
                      icon="doc"
                      title={c.topic}
                      detail={c.status + " · " + date(c.updated)}
                      press={() => detail(c.id)}
                    />
                  ))}
                </>
              )}
              {formOpen && (
                <>
                  {page === "Report a problem" && (
                    <>
                      <Text style={s.name}>Category</Text>
                      <Row
                        icon="help"
                        title={topic}
                        press={() => options(!choosing)}
                      />
                      {choosing && (
                        <View style={s.panel}>
                          {topics.map((t) => (
                            <Pressable
                              key={t}
                              accessibilityRole="button"
                              accessibilityState={{ selected: t === topic }}
                              style={{
                                minHeight: 44,
                                justifyContent: "center",
                              }}
                              onPress={() => {
                                select(t);
                                options(false);
                              }}
                            >
                              <Text style={t === topic ? s.name : s.note}>
                                {t}
                              </Text>
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </>
                  )}
                  <Text style={s.name}>
                    {page === "Add information"
                      ? "New information"
                      : "What happened?"}
                  </Text>
                  <TextInput
                    style={[
                      s.panel,
                      {
                        minHeight: 140,
                        fontSize: 16,
                        color: colors.ink,
                        textAlignVertical: "top",
                      },
                    ]}
                    multiline
                    maxLength={500}
                    editable={!busy}
                    value={body}
                    onChangeText={write}
                    placeholder="Describe what happened"
                    placeholderTextColor={colors.muted}
                  />
                  <Text style={s.note}>
                    {body.length}/500 · Don’t include passwords or verification
                    codes.
                  </Text>
                  {photo ? (
                    <>
                      <Image
                        style={{ height: 180, borderRadius: 16 }}
                        resizeMode="contain"
                        source={{ uri: "data:image/jpeg;base64," + photo }}
                      />
                      <Button
                        tone="soft"
                        label="Remove photo"
                        onPress={() => attach(undefined)}
                      />
                    </>
                  ) : (
                    <Row
                      title="Attach photo · Optional"
                      icon="add"
                      detail="JPEG or PNG · Up to 5 MB"
                      press={() =>
                        void run(async () => {
                          const image = await pick();
                          if (image) attach(image);
                        })
                      }
                    />
                  )}
                  <Button
                    label={page === "Add information" ? page : "Submit issue"}
                    disabled={!body.trim() || busy}
                    loading={busy}
                    onPress={submit}
                  />
                </>
              )}
              {page === "Case" && ticket && (
                <>
                  <Text style={[s.name, { color: colors.accent }]}>
                    {ticket.status}
                  </Text>
                  <Text style={s.name}>{ticket.topic}</Text>
                  {ticket.notes.map((n) => (
                    <View key={n.id} style={s.panel}>
                      <Text style={s.note}>
                        {n.staff ? "Support" : "You"} · {date(n.created)}
                      </Text>
                      <Text
                        selectable
                        style={{ color: colors.ink, fontSize: 16 }}
                      >
                        {n.body}
                      </Text>
                      {n.attached &&
                        (photos[n.id] ? (
                          <Image
                            style={{ height: 220 }}
                            resizeMode="contain"
                            source={{
                              uri: "data:image/jpeg;base64," + photos[n.id],
                            }}
                          />
                        ) : (
                          <Button
                            label="View photo"
                            tone="soft"
                            onPress={() =>
                              void run(async () => {
                                const { photo } = await call("photo", {
                                  id: n.id,
                                });
                                if (photo)
                                  setPhotos((old) => ({
                                    ...old,
                                    [n.id]: photo,
                                  }));
                              })
                            }
                          />
                        ))}
                    </View>
                  ))}
                  {ticket.status !== "Resolved" && (
                    <Button
                      label="Add information"
                      onPress={() => form("Add information", ticket.topic)}
                    />
                  )}
                </>
              )}
            </View>
            {!!error && (
              <Text accessibilityRole="alert" style={{ color: colors.error }}>
                {error}
              </Text>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

export function useInbox(call: CenterCall, enabled: boolean) {
  const [unread, set] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const check = () => {
      if (AppState.currentState === "active")
        void call("inbox")
          .then((r) => {
            if (active) set(!!r.unread);
          })
          .catch(() => {});
    };
    check();
    const timer = setInterval(check, 60000);
    const sub = AppState.addEventListener("change", check);
    return () => {
      active = false;
      clearInterval(timer);
      sub.remove();
    };
  }, [call, enabled]);
  return { unread, set };
}
