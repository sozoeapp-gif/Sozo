import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Platform,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { ThemedPage } from "@sozo/ui/ThemeArt";
import { SvgXml } from "react-native-svg";
import { File } from "expo-file-system";
import { requireOptionalNativeModule } from "expo";
import { AccountStatus } from "@sozo/ui/AccountStatus";
import { Button, Icon, colors, s } from "@sozo/ui/base";
import { GalleryMotion } from "@sozo/ui/motion";
import { Skeleton } from "@sozo/ui/controls";
import type {
  DriverRule,
  DriverSide,
  DriverDocumentsResponse,
} from "@sozo/types/database";
import { createRequests } from "@sozo/api/requests";
import { supabase } from "./client";
import {
  accepted,
  complete,
  identify,
  progress,
  slots,
  reviewIssue,
  fileIssues,
  fileLocked,
} from "./documentRules";
import { DriverDetails } from "./DriverDetails";
import { documentArt } from "./documentArt";

const pdf = requireOptionalNativeModule<{
  render: (
    content: string,
    index: number,
  ) => Promise<{ count: number; image: string }>;
}>("SozoDocumentPreview");
type Preview = {
  content: string;
  mime: string;
  side: DriverSide;
  saved: boolean;
};
const sideNames = { single: "Document", front: "Front", back: "Back" };
const formatNames = {
  either: "JPG, PNG or PDF",
  images: "JPG or PNG",
  pdf: "PDF",
};
async function call(operation: string, payload: object = {}) {
  // Serialize taps in execute(). The server checks both versions on each
  // write, so a timeout must not block unrelated documents or later logins.
  const req = createRequests("driver", supabase, { timeoutMs: 30000 });
  const run = (db: NonNullable<typeof supabase>, signal: AbortSignal) =>
    db.rpc("driver_documents", { operation, payload }).abortSignal(signal);
  const result = await (operation === "read" ||
  operation === "list" ||
  operation === "status"
    ? req.read(run)
    : req.write("driver-document", run));
  if (!result.ok) {
    if (
      (operation === "save" || operation === "remove") &&
      ["network", "timeout", "server", "cancelled", "unknown"].includes(
        result.code,
      )
    )
      throw Error(
        "Couldn’t confirm the change. Return to the checklist and refresh to check the saved file.",
      );
    throw Error(result.message);
  }
  if (result.data?.error === "replace")
    throw Error("Replace every requested file before resubmitting.");
  if (result.data?.error === "incomplete")
    throw Error("Complete the required documents first.");
  if (!result.data || result.data.error)
    throw Error(
      "The checklist has changed. Go back and refresh before continuing.",
    );
  return result.data;
}

export function DriverSetup({
  email,
  phone,
  photo,
  retry,
  rejected,
  account,
  work,
  verified,
}: {
  phone?: string;
  email?: string;
  photo?: string | null;
  retry: () => void;
  rejected: boolean;
  account: () => void;
  work: () => void;
  verified: boolean;
}) {
  const [details, showDetails] = useState<"D02" | "D03" | undefined>();
  const [info, setInfo] = useState<DriverDocumentsResponse>({});
  const [review, setReview] = useState(false);
  const [open, show] = useState(false);
  const [rules, setRules] = useState<DriverRule[]>();
  const [selected, select] = useState<string>();
  const [preview, setPreview] = useState<Preview>();
  const [page, setPage] = useState(0);
  const [rendered, render] = useState<{ count: number; image: string }>();
  const [ready, loaded] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, report] = useState("");
  const [notice, notify] = useState("");
  const lock = useRef(false);
  const mounted = useRef(true);
  const rule = rules?.find((r) => r.id === selected);
  const { done, total } = progress(rules ?? [], info);
  const summary = total ? done + " of " + total : "View";
  const issue = reviewIssue(rules ?? [], info);
  const fix = rules?.find((r) => r.id === info.correction);
  const locked = rule && preview && fileLocked(rule, preview.side, info);
  const corrections = (rules ?? []).flatMap((r) =>
    fileIssues(r, info).map((f) => ({ ...f, name: r.name })),
  );
  const remaining = corrections.filter((f) => !f.resolved);
  const feedback = corrections.length
    ? remaining.length
      ? remaining.length +
        (remaining.length === 1 ? " file needs a fix" : " files need a fix")
      : "Replacements saved. Review and resubmit."
    : undefined;
  const viewingPdf = preview?.mime === "application/pdf";
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function execute(label: string, fn: () => Promise<void>) {
    if (lock.current || !verified) return;
    lock.current = true;
    setBusy(label);
    report("");
    notify("");
    try {
      await fn();
    } catch (e) {
      report(e instanceof Error ? e.message : "Try again.");
    } finally {
      lock.current = false;
      setBusy("");
    }
  }
  function refresh() {
    void execute("Loading checklist…", async () => {
      if (rejected) {
        setInfo(await call("status"));
        return;
      }
      const data = await call("list");
      setInfo(data);
      if (!data.rules) throw Error("Unable to load the checklist.");
      setRules(data.rules);
    });
  }
  function submit() {
    if (!rules || issue || lock.current) return;
    Alert.alert(
      "Submit application?",
      "You won’t be able to edit your documents while they’re under review.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Submit",
          onPress: () => {
            if (mounted.current)
              void execute("Submitting…", async () => {
                const result = await call("submit", {
                  rules,
                  attempt: info.attempt,
                }).catch(async (failure: unknown) => {
                  // A timed-out write may already have committed. Read back once, never repost.
                  const status = await call("status").catch(() => null);
                  if (status?.outcome === "pending") return status;
                  if (
                    status?.outcome === "approved" ||
                    status?.outcome === "rejected"
                  )
                    retry();
                  throw failure;
                });
                if (result.outcome !== "pending")
                  throw Error(
                    "Check your application status before trying again.",
                  );
                setInfo(result);
                show(false);
                retry();
              });
          },
        },
      ],
    );
  }
  useEffect(() => {
    if (verified && !open) refresh();
  }, [verified, open, rejected]);
  useEffect(() => {
    if (!viewingPdf || !preview) return;
    let live = true;
    if (!pdf) {
      report("PDF preview needs the latest Android Driver build.");
      return;
    }
    void pdf
      .render(preview.content, page)
      .then((value) => {
        if (live) render(value);
      })
      .catch(() => {
        if (live)
          report("Can’t open this PDF. Choose a readable, unlocked file.");
      });
    return () => {
      live = false;
    };
  }, [preview, page]);
  function view(next?: Preview) {
    setPreview(next);
    loaded(false);
    render(undefined);
    setPage(0);
    report("");
    notify("");
  }
  function back() {
    if (lock.current && busy !== "Loading checklist…") return;
    if (preview) view();
    else if (rule) {
      select(undefined);
      refresh();
    } else if (review) {
      setReview(false);
      report("");
      notify("");
    } else {
      show(false);
      report("");
      notify("");
    }
  }
  useEffect(() => {
    if (!open) return;
    if (Platform.OS !== "android") return;
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => handler.remove();
  });
  function args(r: DriverRule, side: DriverSide) {
    return {
      id: r.id,
      revision: r.revision,
      side,
      version: r.files[side]?.version ?? null,
    };
  }
  function choose(r: DriverRule, side: DriverSide) {
    void execute("Opening files…", async () => {
      const picked = await File.pickFileAsync({ mimeTypes: accepted(r) });
      if (picked.canceled || !mounted.current) return;
      if (picked.result.size > 4194304)
        throw Error("Choose a file under 4 MB.");
      let content: string;
      try {
        content = await picked.result.base64();
      } catch {
        throw Error("Can’t read this file. Choose a local copy.");
      }
      const mime = identify(r, content);
      view({ side, mime, content, saved: false });
    });
  }
  function check(r: DriverRule, side: DriverSide) {
    if (!r.files[side]) {
      choose(r, side);
      return;
    }
    void execute("Loading preview…", async () => {
      const data = await call("read", args(r, side));
      if (!data.content || !data.mime) throw Error("Unable to open this file.");
      view({ side, content: data.content, mime: data.mime, saved: true });
    });
  }
  function persist(r: DriverRule, file: Preview, remove = false) {
    void execute(remove ? "Removing…" : "Uploading…", async () => {
      const result = await call(remove ? "remove" : "save", {
        ...args(r, file.side),
        ...(!remove ? { content: file.content, mime: file.mime } : {}),
      });
      if (!result.rules) throw Error("Refresh to check your upload.");
      setRules(result.rules);
      setInfo(result);
      view();
      const current = result.rules.find((v) => v.id === r.id);
      if (
        current &&
        complete(current) &&
        !fileIssues(current, result).some((f) => !f.resolved)
      )
        select(undefined);
      notify(
        remove
          ? "File removed."
          : r.name + " · " + sideNames[file.side] + " saved.",
      );
    });
  }
  if (!verified)
    return (
      <ThemedPage style={[s.page, { justifyContent: "center" }]}>
        <ActivityIndicator
          accessibilityLabel="Checking access"
          color={colors.accent}
        />
      </ThemedPage>
    );
  if (details) {
    return (
      <DriverDetails
        page={details}
        approved={false}
        phone={phone}
        email={email}
        photo={photo}
        back={() => showDetails(details === "D03" ? "D02" : undefined)}
        next={() => {
          if (details === "D02") showDetails("D03");
          else {
            showDetails(undefined);
            show(true);
            refresh();
          }
        }}
      />
    );
  }
  if (rejected || info.outcome === "pending")
    return (
      <AccountStatus
        screen={rejected ? "D10" : "D08"}
        account={account}
        error={error || undefined}
        message={info.reason ?? undefined}
        retry={() => {
          refresh();
          retry();
        }}
      />
    );
  if (!open)
    return (
      <AccountStatus
        screen={info.outcome === "correction" ? "D09" : "D01"}
        message={
          info.outcome === "correction"
            ? (feedback ?? [fix?.name, info.reason].filter(Boolean).join(" · "))
            : undefined
        }
        error={error || undefined}
        fix={() => {
          show(true);
          setReview(false);
          select(remaining.length === 1 ? remaining[0]?.id : fix?.id);
        }}
        account={account}
        retry={refresh}
        continueSetup={work}
        documents={{
          details: showDetails,
          review: () => {
            setReview(true);
            show(true);
            refresh();
          },
          label: rules ? summary : busy ? "Checking…" : "View",
          open: () => {
            show(true);
            refresh();
          },
        }}
      />
    );
  const pending = !!busy || !verified;
  const source =
    preview &&
    (viewingPdf
      ? rendered && "data:image/jpeg;base64," + rendered.image
      : "data:" + preview.mime + ";base64," + preview.content);
  const title = preview
    ? viewingPdf
      ? "Check the PDF"
      : "Check the photo"
    : (rule?.name ?? (review ? "Review application" : "Your documents"));
  return (
    <ThemedPage style={s.page}>
      <View style={[s.between, { paddingHorizontal: 16, minHeight: 64 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={s.circle}
          onPress={back}
        >
          <Icon name="back" />
        </Pressable>
        <Text style={s.logo}>Sozo</Text>
        {rule ? (
          <View style={{ width: 44 }} />
        ) : (
          <Button
            compact
            tone="accent"
            label="Refresh"
            accessibilityLabel="Refresh documents"
            disabled={pending}
            onPress={refresh}
          />
        )}
      </View>
      <ScrollView
        key={title + selected}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 20,
          gap: 16,
        }}
      >
        <Text accessibilityRole="header" style={s.title}>
          {title}
        </Text>
        {!preview && (
          <View style={{ alignItems: "center" }}>
            <SvgXml xml={documentArt} width={218} height={124} />
          </View>
        )}
        {!preview && feedback && !rule && (
          <View style={s.panel}>
            <Text style={s.name}>{feedback}</Text>
            {corrections.map((f) => (
              <Pressable
                disabled={pending}
                key={f.id + f.side}
                accessibilityRole="button"
                onPress={() => select(f.id)}
                style={{ paddingVertical: 6 }}
              >
                <Text style={s.name}>
                  {f.name} · {sideNames[f.side]}
                </Text>
                <Text style={s.note}>
                  {f.resolved ? "Replacement saved" : f.reason}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        {!preview && !feedback && info.reason && (
          <View style={s.panel}>
            <Text style={s.name}>{fix?.name ?? "Review feedback"}</Text>
            <Text style={s.note}>{info.reason}</Text>
          </View>
        )}
        {!!notice && (
          <GalleryMotion kind="saved">
            <Text
              accessibilityLiveRegion="polite"
              style={[s.name, { color: colors.accent }]}
            >
              {notice}
            </Text>
          </GalleryMotion>
        )}
        {!!error && (
          <GalleryMotion kind="error">
            <Text
              accessibilityRole="alert"
              style={[s.note, { color: colors.error }]}
            >
              {error}
            </Text>
          </GalleryMotion>
        )}
        {!rule ? (
          busy ? (
            <Skeleton />
          ) : !rules?.length ? (
            <Text style={s.note}>
              {error ? "Refresh to try again." : "No documents requested yet."}
            </Text>
          ) : (
            <>
              {review && (
                <Text style={s.note}>
                  Check your files before submitting. You can take jobs after
                  approval.
                </Text>
              )}
              <View style={s.row}>
                <View
                  style={{
                    flex: 1,
                    borderRadius: 6,
                    height: 8,
                    backgroundColor: colors.soft,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      height: 8,
                      backgroundColor: colors.primary,
                      width: total
                        ? (((100 * done) / total + "%") as `${number}%`)
                        : "0%",
                    }}
                  />
                </View>
                <Text style={s.note}>
                  {done} of {total} required
                </Text>
              </View>
              {rules.map((r, i) => (
                <Pressable
                  key={r.id}
                  accessibilityRole="button"
                  disabled={pending}
                  onPress={() => {
                    select(r.id);
                    notify("");
                    report("");
                  }}
                  style={[s.row, { minHeight: 60, paddingVertical: 8 }]}
                >
                  <View style={s.circle}>
                    <Icon name={i === 0 ? "card" : i === 1 ? "doc" : "list"} />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.name}>{r.name}</Text>
                    <Text style={s.note}>
                      {r.min_cc
                        ? "From " + r.min_cc + " CC"
                        : r.requirement === "optional"
                          ? "Optional"
                          : "Required"}{" "}
                      ·{" "}
                      {r.sides === "both"
                        ? "Front and back"
                        : r.sides === "single"
                          ? "One file"
                          : sideNames[r.sides]}
                    </Text>
                  </View>
                  <Text
                    style={[s.note, { maxWidth: "30%", textAlign: "right" }]}
                  >
                    {fileIssues(r, info).some((f) => !f.resolved)
                      ? "Needs fix"
                      : complete(r)
                        ? review
                          ? "Review"
                          : "Added"
                        : Object.values(r.files).some((f) => !f.valid)
                          ? "Replace"
                          : Object.keys(r.files).length
                            ? "1 of 2"
                            : review &&
                                r.requirement !== "required" &&
                                r.id !== info.correction
                              ? "Not added"
                              : "Add"}
                  </Text>
                  <Icon name="right" />
                </Pressable>
              ))}
            </>
          )
        ) : preview ? (
          <>
            <Text style={s.name}>
              {rule.name} · {sideNames[preview.side]}
            </Text>
            <GalleryMotion kind="photo">
              <View
                style={[
                  s.panel,
                  {
                    height: preview.saved && viewingPdf ? 248 : 320,
                    padding: 6,
                  },
                ]}
              >
                {source ? (
                  <Image
                    accessibilityLabel="Document preview"
                    resizeMode="contain"
                    style={{ flex: 1 }}
                    source={{ uri: source }}
                    onLoad={() => loaded(true)}
                    onError={() => {
                      loaded(false);
                      report(
                        "This file can’t be displayed. Choose another file.",
                      );
                    }}
                  />
                ) : (
                  !error && <ActivityIndicator color={colors.accent} />
                )}
              </View>
            </GalleryMotion>
            {rendered && rendered.count > 1 && (
              <View style={s.between}>
                {[-1, 1].map((n) => (
                  <Button
                    key={n}
                    compact
                    tone="accent"
                    label={n === 1 ? "Next" : "Previous"}
                    disabled={
                      pending || page + n < 0 || page + n >= rendered.count
                    }
                    onPress={() => {
                      render(undefined);
                      loaded(false);
                      setPage(page + n);
                    }}
                  />
                ))}
                <Text style={s.note}>
                  {page + 1} of {rendered.count}
                </Text>
              </View>
            )}
            <Text style={s.note}>
              Check that all details are clear and readable.
            </Text>
            {fileIssues(rule, info)
              .filter((f) => f.side === preview.side && !f.resolved)
              .map((f) => (
                <Text key={f.side} style={s.note}>
                  {f.reason}
                </Text>
              ))}
            {!locked && (
              <Button
                tone="accent"
                label="Replace file"
                disabled={pending}
                onPress={() => choose(rule, preview.side)}
              />
            )}
            {!locked && preview.saved && (
              <Button
                tone="error"
                label="Remove file"
                disabled={pending}
                onPress={() =>
                  Alert.alert(
                    "Remove file?",
                    rule.name + " · " + sideNames[preview.side],
                    [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Remove",
                        style: "destructive",
                        onPress: () => persist(rule, preview, true),
                      },
                    ],
                  )
                }
              />
            )}
          </>
        ) : (
          <>
            <Text style={s.name}>Include all four corners</Text>
            <Text style={s.note}>
              Keep the image in focus. Avoid glare and shadows.
            </Text>
            <Text style={s.note}>
              {formatNames[rule.formats]} · Up to 4 MB per file
            </Text>
            {slots(rule).map((side) => {
              const fixed = fileIssues(rule, info).find((f) => f.side === side);
              const sideLocked = fileLocked(rule, side, info);
              return (
                <Pressable
                  accessibilityRole="button"
                  key={side}
                  disabled={pending || (!!sideLocked && !rule.files[side])}
                  style={[s.row, { minHeight: 58, paddingVertical: 8 }]}
                  onPress={() => check(rule, side)}
                >
                  <View style={s.circle}>
                    <Icon name="doc" />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={s.name}>{sideNames[side]}</Text>
                    {fixed ? (
                      <Text style={s.note}>
                        {fixed.resolved ? "Replacement saved" : fixed.reason}
                      </Text>
                    ) : sideLocked && rule.files[side] ? (
                      <Text style={s.note}>No changes needed</Text>
                    ) : null}
                  </View>
                  <Text
                    style={[
                      s.note,
                      {
                        maxWidth: "32%",
                        textAlign: "right",
                        color: colors.accent,
                      },
                    ]}
                  >
                    {rule.files[side]
                      ? rule.files[side]?.valid
                        ? "Preview"
                        : "Replace"
                      : sideLocked
                        ? "Not requested"
                        : "Choose file"}
                  </Text>
                  <Icon name="right" />
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>
      <View style={{ padding: 20, gap: 10 }}>
        {review && !rule && !pending && !!issue && (
          <Text style={s.note}>{issue}</Text>
        )}
        <Button
          label={
            busy ||
            (!rule
              ? review
                ? info.outcome === "correction"
                  ? "Resubmit"
                  : "Submit application"
                : "Review application"
              : !preview
                ? review
                  ? "Back to review"
                  : "Back to checklist"
                : preview.saved
                  ? "Done"
                  : "Use this file")
          }
          loading={!!busy}
          disabled={
            pending ||
            (review && !rule && (!!issue || !!error)) ||
            (!!preview && !preview.saved && !ready)
          }
          onPress={() => {
            if (!rule) {
              if (review) submit();
              else {
                setReview(true);
                refresh();
              }
            } else if (rule && preview && !preview.saved)
              persist(rule, preview);
            else back();
          }}
        />
      </View>
    </ThemedPage>
  );
}
