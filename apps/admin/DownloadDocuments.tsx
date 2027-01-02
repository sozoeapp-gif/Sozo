import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Busy, Feedback } from "./Feedback";

export function DownloadDocuments({
  applicationId,
  target,
  files,
  busy,
}: {
  applicationId: string;
  target: HTMLDivElement;
  files: { title: string; source?: { blob: Blob } | null }[];
  busy: boolean;
}) {
  const job = useRef<AbortController | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  useLayoutEffect(() => () => job.current?.abort(), []);
  const pending = files.some((file) => !file.source);
  const failed = files.some((file) => file.source === null);

  async function download() {
    if (job.current || busy || pending) return;
    const controller = new AbortController();
    job.current = controller;
    setWorking(true);
    setError("");
    try {
      const { createReviewPdf } = await import("./reviewPdf");
      const pdf = await createReviewPdf(
        files.map(({ title, source }) => ({ title, blob: source!.blob })),
        controller.signal,
      );
      controller.signal.throwIfAborted();
      const link = document.createElement("a");
      link.download = "application-" + applicationId + "-documents.pdf";
      link.href = URL.createObjectURL(pdf);
      try {
        link.click();
      } finally {
        // Give the browser time to start consuming the download.
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
    } catch (problem) {
      if (!controller.signal.aborted)
        setError(
          problem instanceof Error && problem.name === "DocumentExportError"
            ? problem.message
            : "Couldn’t generate the documents PDF. Please try again.",
        );
    } finally {
      job.current = null;
      setWorking(false);
    }
  }

  return (
    <>
      {createPortal(
        <button
          type="button"
          className="historyButton copyAI"
          disabled={busy || pending || working}
          aria-busy={working}
          aria-label={working ? "Generating PDF…" : undefined}
          title={
            failed
              ? "Retry missing previews first."
              : pending
                ? "Loading submitted files…"
                : "Download the JSON prompt and all submitted pages in one PDF."
          }
          onClick={() => void download()}
        >
          {working ? (
            <Busy>Generating PDF…</Busy>
          ) : (
            <>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
              </svg>
              Download Documents as PDF
            </>
          )}
        </button>,
        target,
      )}
      {error && <Feedback>{error}</Feedback>}
    </>
  );
}
