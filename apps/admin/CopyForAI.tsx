import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { extractionPrompt } from "./extraction";
import { Busy } from "./Feedback";
import { CopyProblem, makeSheet } from "./reviewClipboard";

type Mode = "image" | "prompt";

export function CopyForAI({
  target,
  copied,
  busy,
  files,
}: {
  target: HTMLDivElement;
  copied: () => void;
  busy: boolean;
  files: { title: string; source?: { blob: Blob } | null }[];
}) {
  const job = useRef<AbortController | null>(null);
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error?: boolean }>();
  useLayoutEffect(() => () => job.current?.abort(), []);
  const failed = files.some((f) => f.source === null);
  const pending = files.some((f) => !f.source);

  async function copy(mode: Mode) {
    if (job.current || (mode !== "prompt" && pending) || busy) return;
    const controller = new AbortController();
    job.current = controller;
    setWorking(true);
    setNotice(undefined);
    try {
      if (mode === "prompt") {
        await navigator.clipboard.writeText(extractionPrompt);
        setNotice({ message: "JSON prompt copied." });
        return;
      }
      if (!window.ClipboardItem || !navigator.clipboard?.write)
        throw new CopyProblem(
          "Image copying needs Chrome on HTTPS or localhost.",
        );
      const sheet = makeSheet(
        files.map(({ title, source }) => ({ title, blob: source!.blob })),
        controller.signal,
      );
      // Start the clipboard write during the click. Some browsers expire the
      // user gesture before PDF rendering finishes.
      let problem: unknown;
      const png = sheet.then(
        ({ image }) => image,
        (error) => {
          problem = error;
          throw error;
        },
      );
      void png.catch(() => {});
      try {
        // ChatGPT prefers text/plain and drops the image if both are present.
        // The sheet already includes the full prompt and JSON template.
        const item = new ClipboardItem({ "image/png": png });
        await navigator.clipboard.write([item]);
      } catch (error) {
        throw problem ?? error;
      }
      const { count } = await sheet;
      if (controller.signal.aborted) return;
      copied();
      const label = count === 1 ? "1 page" : count + " pages";
      setNotice({
        message:
          label +
          " and the JSON prompt copied as one image. Paste it into your AI tool, then paste the reply here.",
      });
    } catch (error) {
      if (!controller.signal.aborted)
        setNotice({
          error: true,
          message:
            error instanceof CopyProblem
              ? error.message
              : "Couldn’t copy. Allow clipboard access and keep this tab active, then retry.",
        });
    } finally {
      controller.abort();
      job.current = null;
      setWorking(false);
    }
  }
  return (
    <>
      {createPortal(
        <button
          className="historyButton copyAI"
          disabled={busy || working || pending}
          title={
            failed
              ? "Retry missing previews first."
              : pending
                ? "Loading submitted files…"
                : "Copy the documents and JSON prompt as one image. Nothing is sent."
          }
          onClick={() => void copy("image")}
        >
          {working ? (
            <Busy>Preparing…</Busy>
          ) : (
            <>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
              >
                <rect x="8" y="8" width="13" height="13" rx="3" />
                <path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1" />
              </svg>
              Copy for AI
            </>
          )}
        </button>,
        target,
      )}
      {notice && (
        <div
          className={
            "boardLine copyNotice" + (notice.error ? " copyFailed" : "")
          }
        >
          <span role={notice.error ? "alert" : "status"}>{notice.message}</span>
          <div className="boardLine">
            <button disabled={busy} onClick={() => void copy("prompt")}>
              Copy prompt only
            </button>
            <button
              aria-label="Dismiss copy message"
              onClick={() => setNotice(undefined)}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
