import { useRef, useState } from "react";
import type { Submission, ExtractionData } from "@sozo/types/database";

import {
  extractionPrompt,
  fields,
  groups,
  optional,
  ownerMismatch,
  readImport,
  savedDraft,
  sections,
  validateImport,
  type Draft,
  type Group,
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
            Paste the JSON in the application’s response box. Compare each field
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

const shortNames = {
  driver: "Licence",
  vehicle: "RC",
  insurance: "Insurance",
  permit: "Permit",
};
type Props = {
  current: Submission;
  section: Group;
  matched: boolean;
  onImport: () => void;
  selectSection: (group: Group) => void;
  dirty: (value: boolean) => void;
  save: (details: ExtractionData, owner: boolean) => void;
};
export function ManualImport({
  current,
  section,
  matched,
  selectSection,
  onImport,
  dirty,
  save,
}: Props) {
  const existing = current.extraction;
  const pending = current.outcome === "pending";
  const approved = current.outcome === "approved" && !!existing;
  const canChange = pending || approved;
  function cancel() {
    start(existing ? savedDraft(existing.details) : undefined);
    setEditing(!existing);
    dirty(false);
  }
  const [raw, type] = useState("");
  const [draft, edit] = useState<Draft | undefined>(() =>
    existing ? savedDraft(existing.details) : undefined,
  );
  const [editing, setEditing] = useState(!existing);
  const [verified, verify] = useState(false);
  const [owner, confirmOwner] = useState(false);
  const [error, report] = useState("");
  const [manual, setManual] = useState(false);
  const [showIssues, reveal] = useState(false);
  const [visited, markVisited] = useState<Record<string, boolean>>({});
  const form = useRef<HTMLDivElement>(null);
  function start(data: Draft | undefined, empty = false) {
    edit(data);
    dirty(!!data);
    setEditing(true);
    setManual(empty);
    verify(false);
    confirmOwner(false);
    markVisited({});
    reveal(false);
    report("");
    type("");
  }
  function parse(text: string) {
    try {
      start(readImport(text));
      onImport();
    } catch (e) {
      type(text);
      dirty(!!existing || !!text);
      report(e instanceof Error ? e.message : "Check the JSON.");
    }
  }
  const help = (
    <small>
      Use approved tools with test files only. Nothing is sent automatically.
    </small>
  );
  if (!draft)
    return (
      <div className="boardForm intake">
        <div>
          <h3>Compare details</h3>
          <small>
            {canChange
              ? "Use Copy for AI to copy all files and the prompt together. Paste the reply below."
              : "No details were saved for this submission."}
          </small>
        </div>
        {canChange && (
          <>
            <label>
              AI response
              <textarea
                aria-label="Extracted JSON"
                autoComplete="off"
                spellCheck={false}
                rows={5}
                placeholder="Paste JSON here to fill all sections"
                value={raw}
                onChange={(e) => {
                  type(e.target.value);
                  dirty(!!existing || !!e.target.value);
                  report("");
                }}
                onPaste={(e) => {
                  const field = e.currentTarget;
                  if (
                    raw &&
                    (field.selectionStart !== 0 ||
                      field.selectionEnd !== raw.length)
                  )
                    return;
                  const text = e.clipboardData.getData("text/plain");
                  if (text) {
                    e.preventDefault();
                    parse(text);
                  }
                }}
              />
            </label>
            {error && <small role="alert">{error}</small>}
            {raw && (
              <button className="primary" onClick={() => parse(raw)}>
                Validate JSON
              </button>
            )}
            {existing && (
              <button className="editLink" onClick={cancel}>
                Cancel edits
              </button>
            )}
            <button
              className="manualStart"
              onClick={() =>
                start(
                  readImport('{"driver":{},"vehicle":{},"insurance":{}}'),
                  true,
                )
              }
            >
              Enter details
            </button>
            {help}
          </>
        )}
      </div>
    );
  const validation = validateImport(draft, current.rules);
  const mismatch = ownerMismatch(draft);
  const issues = validation.issues;
  const count = Object.keys(issues).length;
  function needs(group: Group) {
    return Object.keys(issues).some(
      (key) =>
        key.startsWith(group + ".") ||
        (key === "permit" && group === "permit") ||
        (key === "capacity" && group === "vehicle"),
    );
  }
  const editable = canChange && editing;
  const attention = sections.find(needs);
  return (
    <div className="boardForm" ref={form}>
      <div className="boardLine">
        <h3>{editable ? "Compare details" : "Saved details"}</h3>
        {canChange &&
          (editing ? (
            <button className="editLink" onClick={cancel}>
              {existing ? "Cancel edits" : "Discard draft"}
            </button>
          ) : (
            <>
              <button className="editLink" onClick={() => start(draft)}>
                Edit details
              </button>
              <button
                className="editLink"
                onClick={() => {
                  start(undefined);
                  dirty(true);
                }}
              >
                Replace with JSON
              </button>
            </>
          ))}
      </div>
      <div className="detailTabs" role="group" aria-label="Field groups">
        {sections.map((group) => (
          <button
            key={group}
            aria-label={groups[group] + " fields"}
            onClick={() => selectSection(group)}
            aria-pressed={group === section}
          >
            {shortNames[group]}
            {editable && needs(group) && <i aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div className="fieldGroup">
        <h4>{groups[section]}</h4>
        {!matched && (
          <small className="referenceNote">
            No matching preview selected. Choose the original above to compare.
          </small>
        )}
        {section === "permit" && (
          <small>
            {issues.permit ?? "Leave blank if no permit was supplied."}
          </small>
        )}
        <div className="extractRows" key={section}>
          {Object.entries(fields[section]).map(([key, label]) => {
            const path = section + "." + key;
            const issue =
              editable &&
              (!manual || showIssues || visited[path]) &&
              issues[path];
            return (
              <label key={key}>
                {label}
                {optional(key) ? " (optional)" : ""}
                <input
                  autoComplete="off"
                  spellCheck={false}
                  readOnly={!editable}
                  placeholder={
                    editable
                      ? key.includes("expiry") || key === "date_of_birth"
                        ? "YYYY-MM-DD"
                        : ""
                      : "—"
                  }
                  value={draft[section][key]}
                  aria-invalid={!!issue}
                  onBlur={() =>
                    markVisited((old) => ({ ...old, [path]: true }))
                  }
                  onChange={(e) => {
                    edit({
                      ...draft,
                      [section]: { ...draft[section], [key]: e.target.value },
                    });
                    verify(false);
                    if (path === "driver.name" || path === "vehicle.owner_name")
                      confirmOwner(false);
                  }}
                />
                {issue && <small role="alert">{issue}</small>}
              </label>
            );
          })}
        </div>
      </div>
      {editable && (
        <div className="compareSave">
          {issues.capacity && <small role="alert">{issues.capacity}</small>}
          {mismatch && (
            <label className="grant">
              <input
                type="checkbox"
                checked={owner}
                onChange={(e) => confirmOwner(e.target.checked)}
              />
              The owner name differs. I verified the driver’s permission to use
              this vehicle.
            </label>
          )}
          {count ? (
            <button
              className="issueJump"
              onClick={() => {
                reveal(true);
                if (attention) selectSection(attention);
                requestAnimationFrame(() =>
                  form.current
                    ?.querySelector<HTMLInputElement>(
                      "input[aria-invalid=true]",
                    )
                    ?.focus(),
                );
              }}
            >
              {count} {count === 1 ? "field" : "fields"} to review ·{" "}
              {attention && shortNames[attention]} →
            </button>
          ) : (
            <>
              <small className="validationPassed" role="status">
                Validation passed
              </small>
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
                disabled={!verified || (mismatch && !owner)}
                onClick={() => {
                  if (
                    !existing ||
                    window.confirm(
                      approved
                        ? "Update this verified driver’s details? Approval stays in place and the previous details remain in the history."
                        : "Replace the saved details with this revision?",
                    )
                  )
                    save(validation.details, mismatch && owner);
                }}
              >
                Save verified details
              </button>
            </>
          )}
        </div>
      )}
      {pending && !editing && (
        <small role="status">
          {existing?.mine
            ? "Details saved. Changes require a new comparison."
            : "Review and save these details yourself before approving."}
        </small>
      )}
    </div>
  );
}
