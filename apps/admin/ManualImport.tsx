import { useRef, useEffect, useState } from "react";
import type {
  Submission,
  ExtractionData,
  ReviewResponse,
} from "@sozo/types/database";
import { Busy } from "./Feedback";
import {
  extractionPrompt,
  fields,
  groups,
  optional,
  ownerMismatch,
  readImport,
  sections,
  validateImport,
  type Draft,
} from "./extraction";
export function PromptGuide() {
  const modal = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <>
      <button
        className="primary"
        onClick={() => {
          setState("");
          modal.current?.showModal();
        }}
      >
        Extraction prompt
      </button>
      <dialog
        className="accessDialog reviewDialog"
        aria-labelledby="promptHeading"
        ref={modal}
      >
        <div className="reviewStack">
          <div className="reviewLine">
            <h2 id="promptHeading">Manual extraction</h2>
            <button onClick={() => modal.current?.close()}>Close</button>
          </div>
          <small>
            Use this prompt with one set of synthetic documents in an approved
            tool. Sozo sends no files automatically.
          </small>
          <textarea
            className="promptText"
            ref={field}
            aria-label="AI prompt"
            readOnly
            value={extractionPrompt}
            rows={14}
          />
          <small>
            Open a pending application and choose Import JSON. Compare every
            field with the original files before saving.
          </small>
          {state && <small role="status">{state}</small>}
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(extractionPrompt);
                setState("Prompt copied.");
              } catch {
                field.current?.select();
                setState("Press Ctrl+C to copy the selected prompt.");
              }
            }}
          >
            Copy prompt
          </button>
        </div>
      </dialog>
    </>
  );
}
type Props = {
  current: Submission;
  slots: { title: string; version: string }[];
  cancel: () => void;
  read: (version: string, signal: AbortSignal) => Promise<ReviewResponse>;
  save: (details: ExtractionData, owner: boolean) => void;
};
export function ManualImport({ current, slots, cancel, read, save }: Props) {
  const existing = current.extraction;
  const [raw, type] = useState("");
  const [draft, edit] = useState<Draft | undefined>(() =>
    existing ? readImport(JSON.stringify(existing.details)) : undefined,
  );
  const [verified, verify] = useState(false);
  const [owner, confirmOwner] = useState(false);
  const [error, report] = useState("");
  const [prompt, show] = useState(false);
  const [copied, copy] = useState(false);
  const [index, select] = useState(0);
  const [source, view] = useState<{ url: string; mime: string }>();
  const [problem, fail] = useState(false);
  const [retry, reload] = useState(0);
  const slot = slots[index];
  const pending = current.outcome === "pending";
  useEffect(() => {
    view(undefined);
    fail(false);
    if (!slot) return;
    const controller = new AbortController();
    let url = "";
    const timer = setTimeout(() => controller.abort(), 30000);
    let live = true;
    void read(slot.version, controller.signal)
      .then(({ content, mime }) => {
        if (!live) return;
        if (
          !content ||
          !mime ||
          !["application/pdf", "image/jpeg", "image/png"].includes(mime)
        )
          throw Error();
        const bytes = Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
        url = URL.createObjectURL(new Blob([bytes], { type: mime }));
        view({ url, mime });
      })
      .catch(() => {
        if (live) fail(true);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      live = false;
      clearTimeout(timer);
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [slot?.version, retry]);
  function parse(event: React.MouseEvent<HTMLButtonElement>) {
    try {
      edit(readImport(raw));
      event.currentTarget.closest("dialog")?.scrollTo(0, 0);
      verify(false);
      confirmOwner(false);
      report("");
      show(false);
      type("");
    } catch (e) {
      report(e instanceof Error ? e.message : "Check the JSON.");
    }
  }
  const validation = draft && validateImport(draft, current.rules);
  const mismatch = draft && ownerMismatch(draft);
  const count = Object.keys(validation?.issues ?? {}).length;
  return (
    <>
      <div className="reviewLine">
        <h3>{pending ? "Manual extraction" : "Verified details"}</h3>
        <button onClick={cancel}>Back to application</button>
      </div>
      <div className="extractGrid">
        <div className="extractSource">
          <label>
            Submitted document
            <select
              value={index}
              onChange={(e) => {
                view(undefined);
                select(Number(e.target.value));
              }}
            >
              {slots.map((s, i) => (
                <option key={s.version} value={i}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          {problem ? (
            <button onClick={() => reload((n) => n + 1)}>
              Couldn’t open file. Retry
            </button>
          ) : !source ? (
            <Busy>Opening file…</Busy>
          ) : source.mime === "application/pdf" ? (
            <iframe title={slot.title} src={source.url} />
          ) : (
            <img alt={slot.title} src={source.url} onError={() => fail(true)} />
          )}
          {source && (
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              View full size
            </a>
          )}
          <small>
            Use synthetic documents in development. Sozo never sends files to an
            AI tool.
          </small>
        </div>
        <div className="extractFields">
          {!draft ? (
            <>
              <h3>Extract with your approved tool</h3>
              <small>
                Copy the prompt and use it with the submitted documents. Paste
                the result here, then compare every field.
              </small>
              <div className="reviewLine">
                <button
                  className="editLink"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(extractionPrompt);
                      copy(true);
                    } catch {
                      show(true);
                    }
                  }}
                >
                  {copied ? "Prompt copied" : "Copy prompt"}
                </button>
                <button onClick={() => show(!prompt)}>
                  {prompt ? "Hide prompt" : "View prompt"}
                </button>
              </div>
              {prompt && (
                <textarea
                  aria-label="Extraction prompt"
                  readOnly
                  rows={7}
                  value={extractionPrompt}
                  onFocus={(e) => e.target.select()}
                />
              )}
              <label>
                Extracted JSON
                <textarea
                  autoComplete="off"
                  spellCheck={false}
                  rows={8}
                  placeholder="Paste the JSON response"
                  value={raw}
                  onChange={(e) => {
                    type(e.target.value);
                    report("");
                  }}
                />
              </label>
              {error && <small role="alert">{error}</small>}
              <button
                className="primary"
                disabled={!raw.trim()}
                onClick={parse}
              >
                Validate JSON
              </button>
            </>
          ) : (
            <>
              <div className="reviewLine">
                <small role="status">
                  {count ? count + " fields to review" : "Validation passed"}
                </small>
                {pending && (
                  <button
                    className="editLink"
                    onClick={() => {
                      type(JSON.stringify(validation?.details, null, 2));
                      edit(undefined);
                    }}
                  >
                    Edit JSON
                  </button>
                )}
              </div>
              {validation?.issues.capacity && (
                <small role="alert">{validation.issues.capacity}</small>
              )}
              {sections.map((section) => (
                <section key={section}>
                  <h3>{groups[section]}</h3>
                  {section === "permit" && (
                    <small>
                      {validation?.issues.permit ??
                        "Leave blank if no permit was supplied."}
                    </small>
                  )}
                  <div className="extractRows">
                    {Object.entries(fields[section]).map(([key, label]) => {
                      const issue = validation?.issues[section + "." + key];
                      return (
                        <label key={key}>
                          {label}
                          {optional(key) ? " (optional)" : ""}
                          <input
                            autoComplete="off"
                            spellCheck={false}
                            readOnly={!pending}
                            value={draft[section][key]}
                            aria-invalid={!!issue}
                            onChange={(e) => {
                              edit({
                                ...draft,
                                [section]: {
                                  ...draft[section],
                                  [key]: e.target.value,
                                },
                              });
                              verify(false);
                              confirmOwner(false);
                            }}
                          />
                          {issue && <small role="alert">{issue}</small>}
                        </label>
                      );
                    })}
                  </div>
                </section>
              ))}
              {pending && (
                <>
                  {mismatch && (
                    <label className="grant">
                      <input
                        type="checkbox"
                        checked={owner}
                        onChange={(e) => confirmOwner(e.target.checked)}
                      />
                      The owner name differs. I verified the driver’s permission
                      to use this vehicle.
                    </label>
                  )}
                  <label className="grant">
                    <input
                      type="checkbox"
                      checked={verified}
                      onChange={(e) => verify(e.target.checked)}
                    />
                    I compared these details with the original files.
                  </label>
                  <button
                    className="primary"
                    disabled={!verified || !!count || (!!mismatch && !owner)}
                    onClick={() => {
                      if (validation)
                        save(validation.details, !!mismatch && owner);
                    }}
                  >
                    Save verified details
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
