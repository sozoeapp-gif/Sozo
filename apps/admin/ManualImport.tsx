import { useRef, useState } from "react";
import type { Submission, ExtractionData } from "@sozo/types/database";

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
            Choose Import JSON under a pending application. Compare every field
            with the original files before saving.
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
  manual: boolean;
  cancel: () => void;
  save: (details: ExtractionData, owner: boolean) => void;
};
export function ManualImport({ current, manual, cancel, save }: Props) {
  const existing = current.extraction;
  const [raw, type] = useState("");
  const [draft, edit] = useState<Draft | undefined>(() =>
    existing
      ? readImport(JSON.stringify(existing.details))
      : manual
        ? readImport('{"driver":{},"vehicle":{},"insurance":{}}')
        : undefined,
  );
  const [verified, verify] = useState(false);
  const [owner, confirmOwner] = useState(false);
  const [error, report] = useState("");
  const [prompt, show] = useState(false);
  const [copied, copy] = useState(false);
  const pending = current.outcome === "pending";
  const [visited, markVisited] = useState<Record<string, boolean>>({});
  function parse() {
    try {
      edit(readImport(raw));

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
      <div className="boardForm">
        <div className="boardLine">
          <h3>{pending ? "Driver and vehicle details" : "Verified details"}</h3>
          <button onClick={cancel}>
            {pending ? "Cancel" : "Hide details"}
          </button>
        </div>
        <div className="extractFields">
          {!draft ? (
            <>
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
                  rows={4}
                  placeholder="Paste extracted details here"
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
                {pending && !manual && (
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
                  <h4>{groups[section]}</h4>
                  {section === "permit" && (
                    <small>
                      {validation?.issues.permit ??
                        "Leave blank if no permit was supplied."}
                    </small>
                  )}
                  <div className="extractRows">
                    {Object.entries(fields[section]).map(([key, label]) => {
                      const path = section + "." + key;
                      const issue =
                        (!manual || existing || verified || visited[path]) &&
                        validation?.issues[path];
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
                            onBlur={() =>
                              markVisited((old) => ({ ...old, [path]: true }))
                            }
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
