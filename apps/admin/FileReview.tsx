import { useEffect, useRef, useState } from "react";
import type {
  Submission,
  ExtractionData,
  DriverSide,
  ReviewResponse,
  FileFix,
} from "@sozo/types/database";
import { documentGroup, type Group } from "./extraction";
import { ManualImport } from "./ManualImport";
import { Icon } from "./Icon";
import { sideNames, sidesOf } from "./VerificationRow";
import { Busy } from "./Feedback";
import { CopyForAI } from "./CopyForAI";
import { DownloadDocuments } from "./DownloadDocuments";
import "./fileReview.css";

export type ReviewFile = {
  id: string;
  side: DriverSide;
  title: string;
  version: string | null;
  hint: string;
};
export function filesFor(sub?: Submission): ReviewFile[] {
  return (
    sub?.rules.flatMap((rule) =>
      sidesOf(rule.sides).map((side) => ({
        id: rule.id,
        side,
        title: rule.name + (side === "single" ? "" : " · " + sideNames[side]),
        version: rule.files[side]?.version ?? null,
        hint: rule.min_cc
          ? "Required from " + rule.min_cc + " CC"
          : rule.requirement === "optional"
            ? "Optional"
            : "Required",
      })),
    ) ?? []
  );
}
export function fixFor(file: ReviewFile, fixes?: FileFix[]) {
  return fixes?.find((f) => f.id === file.id && f.side === file.side);
}
const shortcuts = [
  ["Blurry", "Please send a sharper photo."],
  ["Cut off", "Please include all four corners."],
  ["Expired", "Please upload a valid copy."],
  ["Wrong file", "Please upload the correct file."],
];
type Source = { url: string; pdf: boolean; blob: Blob };
type Props = {
  onDraft: (value: boolean) => void;
  saveDetails: (details: ExtractionData, owner: boolean) => void;
  deciding: boolean;
  copyTarget: HTMLDivElement | null;
  current: Submission;
  previous?: Submission;
  files: ReviewFile[];
  read: (version: string, signal: AbortSignal) => Promise<ReviewResponse>;
  busy: boolean;
  error: string;
  save: (
    action: "flag" | "check" | "clear",
    file: ReviewFile,
    reason: string,
  ) => Promise<boolean>;
  editing: number | null;
  setEditing: (value: number | null) => void;
};
export function FileReview({
  copyTarget,
  onDraft,
  saveDetails,
  deciding,
  current,
  previous,
  files,
  read,
  busy,
  error,
  save,
  editing,
  setEditing,
}: Props) {
  const [view, select] = useState<number | null>(null);
  const [sources, setSources] = useState<Record<string, Source | null>>({});
  const [loaded, ready] = useState<Record<string, boolean>>({});
  const [retry, refresh] = useState(0);
  const [notes, draft] = useState<Record<number, string>>({});
  const [zoom, scale] = useState(1);
  const viewer = useRef<HTMLDialogElement>(null);
  const pending = current.outcome === "pending";
  const submitted = files.flatMap((file, i) => (file.version ? [i] : []));
  const [active, setActive] = useState(() => {
    const first = submitted.find(
      (i) =>
        !current.checked.includes(files[i].version!) &&
        !fixFor(files[i], current.fixes),
    );
    return first ?? submitted[0] ?? 0;
  });
  const [override, changeGroup] = useState<Group>();
  const [rotation, rotate] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const editor = useRef<HTMLFieldSetElement>(null);
  const groupFor = (i: number) => documentGroup(files[i]?.title ?? "");
  const section = override ?? groupFor(active) ?? "driver";
  const locked = busy || deciding || editing !== null;
  function display(i: number) {
    setActive(i);
    changeGroup(undefined);
    rotate(0);
    scale(1);
  }
  useEffect(() => {
    const rail = strip.current;
    const tab = rail?.children[active] as HTMLElement | undefined;
    if (rail && tab)
      rail.scrollLeft =
        tab.offsetLeft - (rail.clientWidth - tab.clientWidth) / 2;
  }, [active]);
  function compare(group: Group) {
    if (groupFor(active) === group) return changeGroup(undefined);
    const match =
      submitted.find((i) => groupFor(i) === group) ??
      files.findIndex((_, i) => groupFor(i) === group);
    if (match >= 0) display(match);
    else changeGroup(group);
  }
  const position = view === null ? -1 : submitted.indexOf(view);
  const open = (i: number) => {
    if (i !== active) display(i);
    scale(1);
    select(i);
    if (!viewer.current?.open) viewer.current?.showModal();
  };
  function close() {
    viewer.current?.close();
    select(null);
    scale(1);
  }
  useEffect(() => {
    if (view === null) return;
    function move(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        busy ||
        editing !== null
      )
        return;
      if (e.key === "ArrowLeft" && position > 0) open(submitted[position - 1]);
      if (e.key === "ArrowRight" && position + 1 < submitted.length)
        open(submitted[position + 1]);
    }
    window.addEventListener("keydown", move);
    return () => window.removeEventListener("keydown", move);
  }, [view, busy, editing]);
  // Fetch only the expanded submission. Never persist private files outside the board.
  useEffect(() => {
    const abort = new AbortController(),
      urls: string[] = [];
    const queue = files.flatMap((f) => (f.version ? [f.version] : []));
    setSources({});
    ready({});
    async function worker() {
      while (!abort.signal.aborted) {
        const version = queue.shift();
        if (!version) return;
        const controller = new AbortController();
        const cancel = () => controller.abort();
        abort.signal.addEventListener("abort", cancel);
        const timer = setTimeout(cancel, 30000);
        try {
          const { mime, content } = await read(version, controller.signal);
          if (abort.signal.aborted) return;
          if (
            !mime ||
            !content ||
            !["application/pdf", "image/png", "image/jpeg"].includes(mime)
          )
            throw Error();
          const bytes = Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
          const blob = new Blob([bytes], { type: mime });
          const url = URL.createObjectURL(blob);
          urls.push(url);
          setSources((v) => ({
            ...v,
            [version]: { url, pdf: mime === "application/pdf", blob },
          }));
        } catch {
          if (!abort.signal.aborted)
            setSources((v) => ({ ...v, [version]: null }));
        } finally {
          clearTimeout(timer);
          abort.signal.removeEventListener("abort", cancel);
        }
      }
    }
    for (let i = 0; i < 3; i++) void worker();
    return () => {
      abort.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [current.id, retry]);
  async function mark(i: number, action: "check" | "flag" | "clear") {
    if (
      !(await save(
        action,
        files[i],
        (notes[i] ?? fixFor(files[i], current.fixes)?.reason ?? "").trim(),
      ))
    )
      return;
    setEditing(null);
    draft((old) => {
      const next = { ...old };
      delete next[i];
      return next;
    });
    if (action !== "clear") {
      const position = submitted.indexOf(i);
      const next = (
        position < 0
          ? submitted
          : [...submitted.slice(position + 1), ...submitted.slice(0, position)]
      ).find(
        (n) =>
          !current.checked.includes(files[n].version!) &&
          !fixFor(files[n], current.fixes),
      );
      if (next !== undefined) {
        if (view !== null) open(next);
        else display(next);
      } else if (view !== null) close();
    }
  }
  function card(i: number, full = false) {
    const file = files[i],
      { version, title, side } = file;
    const rule = current.rules.find((r) => r.id === file.id)!;
    const src = version ? sources[version] : undefined;
    const accepted = !!version && current.checked.includes(version);
    const fix = fixFor(file, current.fixes);
    const writing = editing === i;
    const note = notes[i] ?? fix?.reason ?? "";
    const before = previous?.rules.find((r) => r.id === file.id)?.files[side];
    const changed = !!previous && !!version && before?.version !== version;
    const oldReason =
      fixFor(file, previous?.fixes)?.reason ??
      (previous?.correction === file.id && changed ? previous.reason : null);
    const tone = writing || fix ? "orange" : accepted ? "green" : "";
    const status =
      writing || fix
        ? "Needs fix"
        : accepted
          ? "Accepted"
          : !version
            ? "Not supplied"
            : changed
              ? "Replaced"
              : pending
                ? "To check"
                : "Submitted";
    const blocked = busy || deciding || (editing !== null && !writing);
    const fail = () => {
      if (version) setSources((old) => ({ ...old, [version]: null }));
    };
    const onLoad = () => {
      if (version) ready((old) => ({ ...old, [version]: true }));
    };
    const step = submitted.indexOf(i);
    const another = submitted.some(
      (n) =>
        n !== i &&
        !current.checked.includes(files[n].version!) &&
        !fixFor(files[n], current.fixes),
    );
    const id = (full ? "viewer-note-" : "card-note-") + i;
    return (
      <article
        key={file.id + "-" + side}
        aria-label={title}
        className={"fileCard " + tone + (full ? " fullCard" : "")}
      >
        <div className="cardTitle">
          <strong>
            {rule.name === "Registration Certificate (RC)"
              ? "Registration (RC)"
              : rule.name}
          </strong>
          <div>
            {side !== "single" && <small>{sideNames[side]}</small>}
            <span>
              {tone === "green" && (
                <Icon name="ok" color="currentColor" size={14} />
              )}
              {status}
            </span>
          </div>
        </div>
        <div className="filePicture" key={version ?? file.id}>
          {!version ? (
            <div className="noUpload">
              <Icon name="doc" color="currentColor" />
              {file.hint}
            </div>
          ) : src === null ? (
            <button onClick={() => refresh((n) => n + 1)}>Retry preview</button>
          ) : !src ? (
            <Busy>Loading…</Busy>
          ) : (
            <>
              {src.pdf ? (
                <iframe
                  title={title + " PDF"}
                  src={src.url + "#view=FitH&navpanes=0"}
                  onLoad={onLoad}
                  onError={fail}
                />
              ) : (
                <div
                  className={
                    rotation % 180 ? "imageStage quarterTurn" : "imageStage"
                  }
                  style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
                >
                  <img
                    src={src.url}
                    alt={title}
                    onLoad={onLoad}
                    onError={fail}
                    style={{ transform: "rotate(" + rotation + "deg)" }}
                  />
                </div>
              )}
            </>
          )}
        </div>
        {!full && (
          <div className="previewTools">
            <button
              aria-label="Previous document"
              disabled={locked || i === 0}
              onClick={() => display(i - 1)}
            >
              <Icon name="left" size={16} />
            </button>
            <small>
              {step < 0 ? "Missing" : step + 1 + " / " + submitted.length}
            </small>
            <button
              aria-label="Next document"
              disabled={locked || i === files.length - 1}
              onClick={() => display(i + 1)}
            >
              <Icon name="right" size={16} />
            </button>
            <span />
            {src && !src.pdf && (
              <>
                <button
                  aria-label="Rotate image"
                  title="Rotate image"
                  onClick={() => rotate((r) => (r + 90) % 360)}
                >
                  ↻
                </button>
                <button
                  aria-label="Zoom out"
                  disabled={zoom <= 1}
                  onClick={() => scale(zoom - 0.5)}
                >
                  <Icon name="minus" size={16} />
                </button>
                <button
                  className="fitImage"
                  aria-label="Reset zoom"
                  onClick={() => scale(1)}
                >
                  {zoom * 100}%
                </button>
                <button
                  aria-label="Zoom in"
                  disabled={zoom >= 3}
                  onClick={() => scale(zoom + 0.5)}
                >
                  <Icon name="plus" size={16} />
                </button>
              </>
            )}
            {src && (
              <button
                title="Full screen"
                aria-label={"Full screen " + title}
                onClick={() => open(i)}
              >
                <Icon name="zoom" size={17} />
              </button>
            )}
          </div>
        )}
        {pending && !writing && (
          <div className="fileActions">
            {version && (
              <button
                className="acceptMark"
                aria-pressed={accepted}
                disabled={blocked || !src || !loaded[version]}
                onClick={() => void mark(i, accepted ? "clear" : "check")}
              >
                <Icon name="ok" size={15} color="currentColor" />
                {accepted
                  ? "Undo acceptance"
                  : another
                    ? "Accept & next"
                    : "Accept"}
              </button>
            )}
            <button
              className="fixMark"
              disabled={blocked || (!!version && src === undefined)}
              onClick={() => setEditing(i)}
            >
              <Icon name="edit" size={14} color="currentColor" />
              {fix ? "Edit fix" : version ? "Needs fix" : "Request file"}
            </button>
          </div>
        )}
        {pending && writing && (
          <div className="fixEditor">
            <label htmlFor={id}>Reason for driver</label>
            <textarea
              rows={2}
              id={id}
              autoFocus={full || view === null}
              maxLength={120}
              autoComplete="off"
              value={note}
              placeholder="What needs to change?"
              onChange={(e) => draft({ ...notes, [i]: e.target.value })}
            />
            <div>
              {shortcuts.map(([label, value]) => (
                <button
                  key={label}
                  disabled={busy}
                  aria-pressed={note === value}
                  onClick={() => draft({ ...notes, [i]: value })}
                >
                  {label}
                </button>
              ))}
            </div>
            <div>
              <button
                disabled={busy}
                onClick={() => {
                  setEditing(null);
                  draft({ ...notes, [i]: fix?.reason ?? "" });
                }}
              >
                Cancel
              </button>
              <button
                className="primary"
                disabled={busy || !note.trim()}
                onClick={() => void mark(i, "flag")}
              >
                Save fix
              </button>
            </div>
          </div>
        )}
        {fix && !writing && (
          <div className="fileReason">
            {fix.reason}
            {pending && (
              <button disabled={blocked} onClick={() => void mark(i, "clear")}>
                Clear fix
              </button>
            )}
          </div>
        )}
        {oldReason && oldReason !== fix?.reason && (
          <details className="pastReason" open={pending || full}>
            <summary>Previous issue</summary>
            {oldReason}
          </details>
        )}
      </article>
    );
  }
  const attachments = submitted.map((i) => ({
    title: files[i].title,
    source: sources[files[i].version!],
  }));
  return (
    <>
      {copyTarget && attachments.length > 0 && (
        <>
          <CopyForAI
            key={retry}
            target={copyTarget}
            copied={() => editor.current?.querySelector("textarea")?.focus()}
            busy={busy || deciding}
            files={attachments}
          />
          <DownloadDocuments
            key={current.id + "-" + retry}
            target={copyTarget}
            applicationId={current.id}
            busy={busy || deciding}
            files={attachments}
          />
        </>
      )}
      <div className="fileBoard">
        <div
          onKeyDown={(e) => {
            if (locked || e.altKey || e.ctrlKey || e.metaKey) return;
            const direction =
              e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
            if (!direction) return;
            e.preventDefault();
            const from = Array.from(e.currentTarget.children).indexOf(
              e.target as Element,
            );
            const index = from + direction;
            const button = e.currentTarget.children[index] as
              HTMLButtonElement | undefined;
            if (button) {
              display(index);
              button.focus({ preventScroll: true });
            }
          }}
          className="fileRail"
          ref={strip}
          role="group"
          aria-label="Document previews"
        >
          {files.map((file, i) => {
            const src = file.version && sources[file.version];
            const accepted =
              file.version && current.checked.includes(file.version);
            const fix = fixFor(file, current.fixes);
            const group = groupFor(i);
            const label =
              group === "vehicle"
                ? "Registration"
                : group === "driver"
                  ? "Licence"
                  : group === "insurance"
                    ? "Insurance"
                    : current.rules.find((r) => r.id === file.id)?.name;
            return (
              <button
                key={file.id + file.side}
                aria-pressed={active === i}
                title={file.title}
                aria-label={file.title}
                disabled={locked}
                onClick={() => display(i)}
                className={fix ? "flagged" : accepted ? "accepted" : ""}
              >
                {src && !src.pdf ? (
                  <img src={src.url} alt="" />
                ) : (
                  <span className="railIcon">
                    {src && src.pdf ? (
                      "PDF"
                    ) : (
                      <Icon name="doc" size={17} color="currentColor" />
                    )}
                  </span>
                )}
                <span>
                  {label}
                  {file.side !== "single" && " · " + sideNames[file.side]}
                  <small>
                    {fix
                      ? "Needs fix"
                      : accepted
                        ? "Accepted"
                        : !file.version
                          ? "Not supplied"
                          : pending
                            ? "To check"
                            : "Submitted"}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
        <div className="reviewCompare">
          {files[active] && card(active)}
          <fieldset
            className="comparisonFields"
            ref={editor}
            disabled={busy || deciding || editing !== null}
          >
            <ManualImport
              key={current.extraction?.revision ?? 0}
              current={current}
              dirty={onDraft}
              section={section}
              matched={groupFor(active) === section && !!files[active]?.version}
              onImport={() => {
                if (submitted.length) display(submitted[0]);
                strip.current?.scrollIntoView({ block: "start" });
              }}
              selectSection={compare}
              save={saveDetails}
            />
          </fieldset>
        </div>
      </div>
      <dialog
        className="boardViewer"
        aria-label="Full screen review"
        ref={viewer}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) close();
        }}
      >
        {view !== null && (
          <>
            <div className="viewerTools">
              <button
                aria-label="Previous file"
                disabled={busy || editing !== null || position <= 0}
                onClick={() => open(submitted[position - 1])}
              >
                <Icon name="left" />
              </button>
              <strong>
                {position + 1} / {submitted.length}
              </strong>
              <button
                aria-label="Next file"
                disabled={
                  busy || editing !== null || position + 1 >= submitted.length
                }
                onClick={() => open(submitted[position + 1])}
              >
                <Icon name="right" />
              </button>
              {!sources[files[view].version!]?.pdf && (
                <>
                  <button
                    aria-label="Zoom out"
                    disabled={zoom <= 1}
                    onClick={() => scale(zoom - 0.5)}
                  >
                    <Icon name="minus" />
                  </button>
                  <small>{zoom * 100}%</small>
                  <button
                    aria-label="Zoom in"
                    disabled={zoom >= 3}
                    onClick={() => scale(zoom + 0.5)}
                  >
                    <Icon name="plus" />
                  </button>
                </>
              )}
              <button
                aria-label="Close preview"
                disabled={busy}
                onClick={close}
              >
                <Icon name="close" />
              </button>
            </div>
            {error && <div role="alert">{error}</div>}
            {card(view, true)}
          </>
        )}
      </dialog>
    </>
  );
}
