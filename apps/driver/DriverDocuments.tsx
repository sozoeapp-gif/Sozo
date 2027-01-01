import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { requireOptionalNativeModule } from "expo";
import { Button, Icon, colors, s } from "@sozo/ui/base";
import { Skeleton } from "@sozo/ui/controls";
import type { AccountDocuments, AccountSubmission } from "@sozo/types/database";
import { fileName, outcomes, submittedRows } from "./documentRules";
import { requests } from "./client";

type Selection = { name: string; version: string };
type FileData = { mime: string; content: string };
type Page = { count: number; image: string };
const pdf = requireOptionalNativeModule<{
  render: (content: string, page: number) => Promise<Page>;
}>("SozoDocumentPreview");
const date = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

function FileRow({
  name,
  version,
  mime,
  status,
  reason,
  open,
}: {
  name: string;
  version?: string;
  mime?: string;
  status: string;
  reason?: string | null;
  open: (file: Selection) => void;
}) {
  const format =
    mime === "application/pdf" ? "PDF" : mime === "image/jpeg" ? "JPG" : "PNG";
  return (
    <Pressable
      accessibilityRole={version ? "button" : "text"}
      disabled={!version}
      onPress={() => version && open({ name, version })}
      style={({ pressed }) => [s.row, styles.file, pressed && { opacity: 0.6 }]}
    >
      <View style={[s.circle, { backgroundColor: colors.honey }]}>
        <Icon name="doc" />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.name}>{name}</Text>
        <Text style={s.note}>
          {version ? format : "Missing file"} · {status}
        </Text>
        {!!reason && (
          <Text style={[s.note, { color: colors.error }]}>{reason}</Text>
        )}
      </View>
      {!!version && <Icon name="right" size={19} />}
    </Pressable>
  );
}

function Attempt({
  item,
  latest,
  open,
}: {
  item: AccountSubmission;
  latest: boolean;
  open: (file: Selection) => void;
}) {
  const [expanded, expand] = useState(latest);
  const files = submittedRows(item);
  const flagged = item.rules.find((rule) => rule.id === item.correction);
  const color =
    item.outcome === "approved"
      ? colors.success
      : item.outcome === "pending"
        ? colors.accent
        : colors.error;
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={[s.panel, s.row]}
        onPress={() => expand(!expanded)}
      >
        <Icon
          name={
            item.outcome === "approved"
              ? "shield"
              : item.outcome === "pending"
                ? "time"
                : "doc"
          }
          color={color}
        />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[s.name, { color }]}>{outcomes[item.outcome]}</Text>
          <Text style={s.note}>
            Submission {item.attempt} · {date(item.submitted)}
          </Text>
        </View>
        <Icon name={expanded ? "down" : "right"} size={20} />
      </Pressable>
      {expanded && (
        <>
          {!!item.reason && (
            <Text style={[s.note, styles.feedback]}>
              {flagged && (
                <Text style={s.name}>
                  {flagged.name}
                  {"\n"}
                </Text>
              )}
              {item.reason}
            </Text>
          )}
          {files.map((row, index) => (
            <FileRow key={row.version ?? index} {...row} open={open} />
          ))}
        </>
      )}
    </View>
  );
}

function FilePreview({ file }: { file: Selection }) {
  const [data, setData] = useState<FileData>();
  const [page, setPage] = useState(0);
  const [rendered, render] = useState<Page>();
  const [error, fail] = useState("");
  const [retry, reload] = useState(0);
  useEffect(() => {
    let live = true;
    void requests
      .read((db, signal) =>
        db
          .rpc("driver_account_documents", { file_version: file.version })
          .abortSignal(signal),
      )
      .then((result) => {
        if (!live) return;
        if (!result.ok) fail(result.message);
        else if (result.data && "content" in result.data) setData(result.data);
        else fail("This file is unavailable. Refresh your documents.");
      });
    return () => {
      live = false;
    };
  }, [file.version, retry]);
  useEffect(() => {
    if (data?.mime !== "application/pdf") return;
    if (!pdf) {
      fail("PDF previews require the Android Driver app.");
      return;
    }
    let live = true;
    void pdf
      .render(data.content, page)
      .then((value) => {
        if (live) render(value);
      })
      .catch(() => {
        if (live) fail("This PDF could not be displayed.");
      });
    return () => {
      live = false;
    };
  }, [data, page]);
  const uri =
    data?.mime === "application/pdf"
      ? rendered && "data:image/jpeg;base64," + rendered.image
      : data && "data:" + data.mime + ";base64," + data.content;
  if (error)
    return (
      <View style={styles.message}>
        <Text accessibilityRole="alert" style={s.note}>
          {error}
        </Text>
        <Button
          label="Retry"
          onPress={() => {
            fail("");
            setData(undefined);
            render(undefined);
            reload((n) => n + 1);
          }}
        />
      </View>
    );
  return (
    <View style={{ flex: 1, padding: 16, gap: 14 }}>
      {!uri ? (
        <ActivityIndicator
          style={{ flex: 1 }}
          accessibilityLabel="Loading file"
        />
      ) : (
        <Image
          style={{ flex: 1 }}
          source={{ uri }}
          accessibilityLabel="Document preview"
          resizeMode="contain"
          onError={() => fail("This image could not be displayed.")}
        />
      )}
      {rendered && rendered.count > 1 && (
        <View style={s.between}>
          <Button
            compact
            tone="soft"
            label="Previous"
            disabled={!page}
            onPress={() => {
              render(undefined);
              setPage(page - 1);
            }}
          />
          <Text style={s.note}>
            {page + 1} / {rendered.count}
          </Text>
          <Button
            compact
            tone="soft"
            label="Next"
            disabled={page + 1 >= rendered.count}
            onPress={() => {
              render(undefined);
              setPage(page + 1);
            }}
          />
        </View>
      )}
    </View>
  );
}

export function DriverDocuments({ back }: { back: () => void }) {
  const [data, setData] = useState<AccountDocuments>();
  const [error, fail] = useState("");
  const [tick, refresh] = useState(0);
  const [file, open] = useState<Selection>();
  const close = () => (file ? open(undefined) : back());
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => sub.remove();
  });
  useEffect(() => {
    let live = true;
    fail("");
    setData(undefined);
    void requests
      .read((db, signal) =>
        db.rpc("driver_account_documents", {}).abortSignal(signal),
      )
      .then((result) => {
        if (!live) return;
        if (!result.ok) fail(result.message);
        else if (result.data && "history" in result.data) setData(result.data);
        else fail("Couldn’t load your documents.");
      });
    return () => {
      live = false;
    };
  }, [tick]);
  return (
    <SafeAreaView style={s.page}>
      <View style={[s.row, styles.bar]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={close}
          style={s.circle}
        >
          <Icon name="back" />
        </Pressable>
        <Text
          style={[s.name, { flex: 1, fontSize: 21 }]}
          accessibilityRole="header"
        >
          {file?.name ?? "Documents"}
        </Text>
        {!file && !!data && (
          <Pressable
            accessibilityRole="button"
            onPress={() => refresh((n) => n + 1)}
            style={{ paddingVertical: 12 }}
          >
            <Text style={[s.name, { fontSize: 15, color: colors.accent }]}>
              Refresh
            </Text>
          </Pressable>
        )}
      </View>
      {file && <FilePreview file={file} />}
      <ScrollView
        style={file && { display: "none" }}
        contentContainerStyle={styles.list}
      >
        {error ? (
          <>
            <Text accessibilityRole="alert" style={s.note}>
              {error}
            </Text>
            <Button label="Retry" onPress={() => refresh((n) => n + 1)} />
          </>
        ) : !data ? (
          <Skeleton />
        ) : (
          <>
            {!data.drafts.length && !data.history.length && (
              <View style={s.panel}>
                <Text style={s.name}>No uploads yet</Text>
                <Text style={s.note}>
                  Files saved during driver setup will appear here.
                </Text>
              </View>
            )}
            {!!data.drafts.length && (
              <View>
                <Text style={s.name}>Saved · Not submitted</Text>
                {data.drafts.map((draft) => (
                  <FileRow
                    key={draft.version}
                    {...draft}
                    name={fileName(draft.name, draft.side)}
                    status={"Saved " + date(draft.saved)}
                    open={open}
                  />
                ))}
              </View>
            )}
            {data.history.map((item, index) => (
              <View key={item.attempt} style={{ gap: 12 }}>
                {index === 1 && (
                  <Text style={s.name}>Previous submissions</Text>
                )}
                <Attempt item={item} latest={!index} open={open} />
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: 68, paddingHorizontal: 18, paddingVertical: 10, gap: 12 },
  list: { padding: 20, gap: 22, paddingBottom: 40 },
  file: {
    paddingVertical: 16,
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  feedback: { paddingVertical: 12, lineHeight: 20 },
  message: { padding: 20, gap: 16 },
});
