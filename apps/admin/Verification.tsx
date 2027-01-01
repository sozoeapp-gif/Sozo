import { useRef, useEffect, useState } from "react";
import type {
  ReviewRow,
  VerificationRow,
  ReviewOutcome,
  Submission,
} from "@sozo/types/database";
import { supabase } from "./client";
import { Busy, Feedback, Loading } from "./Feedback";
import { DateFilter, Pager, NoMatches, useTableWindow } from "./TableControls";
import { PAGE_SIZE } from "./dateRange";
import { ManualImport, PromptGuide } from "./ManualImport";
import { ReviewOptions } from "./ReviewOptions";
import { FileReview, filesFor, fixFor } from "./FileReview";
import { Icon } from "./Icon";
import "./verification.css";

import {
  DriverEntry,
  labels,
  time,
  sidesOf,
  sideNames,
} from "./VerificationRow";

const rejectionReasons = [
  { label: "Expired", value: "The document has expired." },
  {
    label: "Unreadable or incomplete",
    value: "The document is incomplete or unreadable.",
  },
  {
    label: "Name mismatch",
    value: "The name does not match the driving licence.",
  },
  {
    label: "Vehicle mismatch",
    value: "The vehicle details do not match the registration certificate.",
  },
  {
    label: "Insurance mismatch",
    value: "The insurance does not cover this vehicle.",
  },
  {
    label: "Permit issue",
    value: "The required permit is missing or invalid.",
  },
  { label: "Unverifiable", value: "The document could not be verified." },
  { label: "Custom reason", value: "" },
];
class AccessLost extends Error {}
async function request(
  operation: string,
  payload: object,
  signal?: AbortSignal,
) {
  if (!supabase) throw Error("Supabase is unavailable.");
  const { data, error } = await supabase
    .rpc("admin_driver_review", { operation, payload })
    .abortSignal(signal ?? AbortSignal.timeout(30000));
  if (error?.code === "42501")
    throw new AccessLost("You don’t have access to this review.");
  if (error?.code === "40001")
    throw Error(
      "The application or account changed. Close and refresh the queue.",
    );
  if (error?.code === "23505")
    throw Error(
      "This licence or registration is already linked to a driver. Check the documents.",
    );
  if (error?.code === "22023")
    throw Error(
      "Check the files and decision details, then refresh the application.",
    );
  if (error || !data)
    throw Error("Couldn’t confirm the result. Refresh before trying again.");
  return data;
}
type Props = {
  initialQuery?: string;
  period?: "This month" | "All dates";
  refresh: number;
  setLoading: (v: boolean) => void;
  allow: (v: string[]) => void;
  updated: (v: string) => void;
};
export function Verification({
  initialQuery,
  period,
  refresh,
  setLoading,
  allow,
  updated,
}: Props) {
  const control = useTableWindow(period);
  const { page, move, start_at, end_before } = control;
  const [query, search] = useState(initialQuery ?? "");
  const [filter, select] = useState("");
  const [tick, reload] = useState(0);
  const [error, report] = useState("");
  const [notice, notify] = useState("");
  const [rows, show] = useState<VerificationRow[]>();
  const [total, count] = useState(0);
  const [active, expand] = useState<number | null>(0);
  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    show(undefined);
    setLoading(true);
    report("");
    updated("");
    const timeout = setTimeout(() => controller.abort(), 20000);
    const timer = setTimeout(async () => {
      try {
        const data = await request(
          "list",
          {
            include_drivers: true,
            include_documents: true,
            start_at,
            end_before,
            filter: filter || null,
            query: query.trim(),
            offset: (page - 1) * PAGE_SIZE,
          },
          controller.signal,
        );
        if (!current) return;
        if (!data.rows || !data.allowed || !data.as_of)
          throw Error("Unable to load applications.");
        if (!data.rows.length && page > 1) {
          move(1);
          return;
        }
        expand(0);
        show(data.rows);
        count(data.total ?? 0);
        allow(data.allowed);
        updated(data.as_of);
      } catch (e) {
        if (current)
          report(
            e instanceof Error ? e.message : "Unable to load applications.",
          );
      } finally {
        if (current) setLoading(false);
        clearTimeout(timeout);
      }
    }, 220);
    return () => {
      current = false;
      controller.abort();
      clearTimeout(timeout);
      clearTimeout(timer);
    };
  }, [start_at, end_before, page, query, filter, tick, refresh]);
  return (
    <>
      {notice && (
        <Feedback key={notice + tick} success>
          {notice}
        </Feedback>
      )}
      <div className="tools directoryTools">
        <label>
          <Icon name="search" size={18} />
          <input
            type="search"
            placeholder="Search driver or application ID"
            aria-label="Search applications"
            value={query}
            onChange={(e) => {
              move(1);
              search(e.target.value);
            }}
          />
        </label>
        <div className="directoryFilters">
          <DateFilter control={control} field="Activity" />
          <div className="accessPicker docStatus">
            <select
              aria-label="Application status"
              value={filter}
              onChange={(e) => {
                move(1);
                select(e.target.value);
              }}
            >
              <option value="">All statuses</option>
              <option value="unverified">All unverified</option>
              {Object.entries(labels).map(([key, label]) => (
                <option key={key} value={key}>
                  {key === "approved" ? "Verified (approved)" : label}
                </option>
              ))}
            </select>
            <Icon name="down" size={16} color="#173553" />
          </div>
          {rows && <PromptGuide />}
        </div>
      </div>
      {error ? (
        <Feedback
          retry={() => {
            notify("");
            reload((n) => n + 1);
          }}
        >
          {error}
        </Feedback>
      ) : !rows ? (
        <Loading label="Loading applications…" />
      ) : (
        <div className="verificationBoards">
          {rows.map((row, i) => (
            <DriverEntry
              key={row.id ?? i}
              row={row}
              expanded={active === i}
              toggle={() => expand(active === i ? null : i)}
            >
              {row.id !== null && (
                <DriverBoard
                  driver={row}
                  close={(message) => {
                    notify(message);
                    reload((n) => n + 1);
                  }}
                />
              )}
            </DriverEntry>
          ))}
          {!rows.length && (
            <NoMatches control={control}>
              No drivers match these filters.
            </NoMatches>
          )}
          <Pager control={control} total={total} />
        </div>
      )}
    </>
  );
}
function DriverBoard({
  driver,
  close,
}: {
  driver: ReviewRow;
  close: (message: string) => void;
}) {
  const [history, setHistory] = useState<Submission[]>([]);
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState<number | null>(null);
  const [manual, enterManually] = useState(false);
  const [expanded, toggleHistory] = useState(false);
  const [copyTarget, setCopyTarget] = useState<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState("");
  const [error, report] = useState("");

  const [choice, choose] = useState<Exclude<ReviewOutcome, "pending">>();

  const [reason, explain] = useState("");
  const [category, setCategory] = useState("");
  const [affected, setAffected] = useState("");
  function resetReason() {
    explain("");
    setCategory("");
    setAffected("");
    confirming(false);
  }
  const rejecting = choice === "rejected";
  const message = [
    rejecting && affected ? affected + " —" : "",
    rejecting ? category : "",
    reason.trim(),
  ]
    .filter(Boolean)
    .join(" ");
  const messageValid = !!(category || reason.trim()) && message.length <= 180;
  const [importing, openImport] = useState(false);
  const [confirm, confirming] = useState(false);
  const lock = useRef(false);
  const current = history[index];
  const pending = current?.outcome === "pending";
  const files = filesFor(current);
  const slots = files.flatMap((f) =>
    f.version ? [{ ...f, version: f.version }] : [],
  );
  const fixes = current?.fixes ?? [];
  const completeReview = slots.every(
    (f) => current.checked.includes(f.version) || fixFor(f, fixes),
  );
  const requested = files.filter((f) => fixFor(f, fixes));
  const details = current?.extraction?.details;
  const engine =
    current?.extraction?.details.vehicle.engine_cc?.toString() ?? "";
  const conditional =
    current?.rules.filter((r) => r.requirement === "conditional") ?? [];
  const missing = conditional.find(
    (r) => Number(engine) >= r.min_cc! && !Object.keys(r.files).length,
  );
  const allChecked =
    slots.length > 0 && slots.every((f) => current.checked.includes(f.version));
  const canApprove =
    fixes.length === 0 &&
    !!current?.extraction?.mine &&
    allChecked &&
    (!conditional.length || (/^[1-9]\d{0,4}$/.test(engine) && !missing));
  const valid =
    choice === "approved"
      ? canApprove
      : choice === "correction"
        ? completeReview && fixes.length > 0
        : !!choice && messageValid;
  async function run(label: string, action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(label);
    report("");
    try {
      await action();
    } catch (e) {
      if (e instanceof AccessLost) {
        openImport(false);
        setHistory([]);
      }
      report(e instanceof Error ? e.message : "Unable to open this review.");
    } finally {
      setBusy("");
      lock.current = false;
    }
  }
  function load() {
    void run("Loading application…", async () => {
      const result = await request("detail", { id: driver.id });
      if (!result.history?.length) throw Error("No submissions found.");
      setHistory(result.history);
    });
  }
  useEffect(() => {
    load();
  }, []);
  async function readFile(version: string, signal: AbortSignal) {
    try {
      return await request("file", { id: current.id, version }, signal);
    } catch (e) {
      if (e instanceof AccessLost) {
        setHistory([]);
        openImport(false);
        report(e.message);
      }
      throw e;
    }
  }
  function decide() {
    if (!choice || !valid || !confirm) return;
    void run("Recording decision…", async () => {
      const result = await request("decide", {
        id: current.id,
        revision: current.extraction?.revision ?? 0,
        outcome: choice,
        reason: rejecting ? message : null,
        ...(choice === "correction" ? { fixes } : {}),
        cc: choice === "approved" && conditional.length ? Number(engine) : null,
      });
      if (!result.ok) throw Error("Refresh to verify the decision.");
      close(driver.name + " · " + labels[choice]);
    });
  }

  function beginDecision(c: Exclude<ReviewOutcome, "pending">) {
    resetReason();
    choose(c);
    confirming(c !== "rejected");
  }
  const canRequest = completeReview && fixes.length > 0;
  const blocked = editing !== null || importing;
  return (
    <section className="boardBody" aria-label={"Documents for " + driver.name}>
      {error && (
        <Feedback retry={!current ? load : undefined}>{error}</Feedback>
      )}
      {!current && busy && <Loading label={busy} />}
      {current && (
        <>
          <div className="boardLine boardBar">
            <div className="boardLine">
              <h3>Submitted documents</h3>
              <span className={"boardBadge " + current.outcome}>
                {labels[current.outcome]}
              </span>
              <small aria-live="polite">
                {
                  slots.filter(
                    (f) =>
                      current.checked.includes(f.version) || fixFor(f, fixes),
                  ).length
                }{" "}
                of {slots.length} checked
              </small>
              {busy && <Busy>{busy}</Busy>}
            </div>
            <div className="boardLine">
              <div ref={setCopyTarget} />
              {history.length > 1 && (
                <button
                  className="historyButton"
                  aria-expanded={expanded}
                  disabled={!!busy || blocked}
                  onClick={() => toggleHistory(!expanded)}
                >
                  <Icon name="time" size={16} color="currentColor" />
                  History ({history.length})
                  <Icon name="down" color="currentColor" size={14} />
                </button>
              )}
            </div>
          </div>
          {expanded && (
            <div
              className="attemptList"
              role="group"
              aria-label="Review history"
            >
              {history.map((h, i) => (
                <button
                  key={h.id}
                  aria-pressed={i === index}
                  disabled={!!busy || blocked}
                  onClick={() => {
                    setIndex(i);
                    toggleHistory(false);
                    choose(undefined);
                    resetReason();
                    report("");
                  }}
                >
                  <span>
                    Submission {h.attempt} {i === 0 ? "· Latest" : ""}
                  </span>
                  <small>{time(h.submitted)}</small>
                  <span className={"boardBadge " + h.outcome}>
                    {labels[h.outcome]}
                  </span>
                </button>
              ))}
            </div>
          )}
          {index > 0 && !expanded && (
            <button className="backLatest" onClick={() => setIndex(0)}>
              <Icon name="back" size={16} />
              Submission {current.attempt} · Back to latest
            </button>
          )}
          {current.reason && !pending && (
            <div className="boardReason">{current.reason}</div>
          )}
          <FileReview
            key={current.id}
            copyTarget={copyTarget}
            current={current}
            previous={history[index + 1]}
            files={files}
            read={readFile}
            busy={!!busy}
            error={error}
            editing={editing}
            setEditing={(value) => {
              choose(undefined);
              setEditing(value);
            }}
            save={async (action, file, reason) => {
              choose(undefined);
              confirming(false);
              let saved = false;
              await run("Saving review…", async () => {
                const result = await request(action, {
                  id: current.id,
                  version: file.version,
                  rule: file.id,
                  side: file.side,
                  reason,
                });
                if (!result.ok || (action !== "check" && !result.fixes))
                  throw Error("Review was not saved. Refresh and try again.");
                setHistory((list) =>
                  list.map((item) => {
                    if (item.id !== current.id) return item;
                    const checked = item.checked.filter(
                      (v) => v !== file.version,
                    );
                    if (action === "check" && file.version)
                      checked.push(file.version);
                    return {
                      ...item,
                      checked,
                      fixes:
                        result.fixes ??
                        item.fixes?.filter((f) => f.version !== file.version),
                    };
                  }),
                );
                saved = true;
              });
              return saved;
            }}
          />
          <fieldset disabled={!!busy} className="boardControls">
            {!importing && (pending || details) && (
              <div className="boardLine detailBar">
                {details ? (
                  <div className="driverFacts">
                    {[
                      ["Name on licence", details.driver.name],
                      ["Registration", details.vehicle.registration_number],
                      [
                        "Vehicle",
                        details.vehicle.vehicle_type +
                          " · " +
                          details.vehicle.body_type,
                      ],
                      ["Engine", engine ? engine + " CC" : "—"],
                      [
                        "Payload",
                        details.vehicle.payload_kg
                          ? details.vehicle.payload_kg + " kg"
                          : "—",
                      ],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <small>{k}</small>
                        <strong>{v}</strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <strong>Driver and vehicle details</strong>
                )}
                <div className="boardLine">
                  <button
                    disabled={editing !== null}
                    onClick={() => {
                      enterManually(true);
                      openImport(true);
                      choose(undefined);
                    }}
                  >
                    <Icon
                      name={pending ? "edit" : "doc"}
                      size={16}
                      color="currentColor"
                    />
                    {details
                      ? pending
                        ? "Review details"
                        : "View details"
                      : "Enter details"}
                  </button>
                  {!details && (
                    <button
                      disabled={editing !== null}
                      onClick={() => {
                        enterManually(false);
                        openImport(true);
                        choose(undefined);
                      }}
                    >
                      Import JSON
                    </button>
                  )}
                </div>
              </div>
            )}
            {importing && (
              <ManualImport
                current={current}
                manual={manual}
                cancel={() => {
                  openImport(false);
                  report("");
                }}
                save={(details, owner_checked) => {
                  void run("Saving verified details…", async () => {
                    const result = await request("import", {
                      id: current.id,
                      revision: current.extraction?.revision ?? 0,
                      details,
                      owner_checked,
                      verified: true,
                    });
                    if (!result.extraction)
                      throw Error("Refresh before saving again.");
                    setHistory((list) =>
                      list.map((s) =>
                        s.id === current.id
                          ? { ...s, extraction: result.extraction }
                          : s,
                      ),
                    );
                    openImport(false);
                    confirming(false);
                    choose(undefined);
                  });
                }}
              />
            )}
            {pending && !importing && (
              <>
                {!choice && (
                  <div className="boardLine decisionBar">
                    <small>
                      {editing !== null
                        ? "Save or cancel the open correction."
                        : !completeReview
                          ? "Check every submitted file before sending a decision."
                          : canRequest
                            ? fixes.length === 1
                              ? "1 correction ready to send."
                              : fixes.length + " corrections ready to send."
                            : missing
                              ? "Request " +
                                missing.name +
                                " for this engine capacity."
                              : canApprove
                                ? "Files and details verified."
                                : "Verify the driver and vehicle details before approval."}
                    </small>
                    <div className="boardLine">
                      <button
                        className="rejectLink"
                        disabled={blocked}
                        onClick={() => beginDecision("rejected")}
                      >
                        Reject application
                      </button>
                      {fixes.length ? (
                        <button
                          className="primary"
                          disabled={blocked || !canRequest}
                          onClick={() => beginDecision("correction")}
                        >
                          Request correction
                        </button>
                      ) : (
                        <button
                          className="primary"
                          disabled={blocked || !canApprove}
                          onClick={() => beginDecision("approved")}
                        >
                          Approve driver
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {choice && (
                  <div className="finalDecision">
                    {!confirm && (
                      <>
                        {rejecting && (
                          <>
                            <ReviewOptions
                              label="Rejection reason"
                              value={category}
                              options={rejectionReasons}
                              onChange={setCategory}
                            />
                            {category && (
                              <small aria-live="polite">{category}</small>
                            )}
                            <ReviewOptions
                              label="Affected document or image"
                              value={affected}
                              options={[
                                { value: "", label: "Whole application" },
                                ...current.rules.flatMap((rule) =>
                                  sidesOf(rule.sides).map((side) => {
                                    const label =
                                      rule.name +
                                      (side === "single"
                                        ? ""
                                        : " · " + sideNames[side]);
                                    return { value: label, label };
                                  }),
                                ),
                              ]}
                              onChange={setAffected}
                            />
                          </>
                        )}
                        {rejecting && (
                          <>
                            <label>
                              Message to driver
                              <textarea
                                rows={2}
                                maxLength={180}
                                placeholder={
                                  rejecting && category
                                    ? "Add a note if needed"
                                    : "Explain what needs attention"
                                }
                                value={reason}
                                onChange={(e) => {
                                  explain(e.target.value);
                                  confirming(false);
                                }}
                              />
                            </label>
                            <small
                              role={message.length > 180 ? "alert" : undefined}
                              className={message.length > 180 ? "tooLong" : ""}
                            >
                              {message.length > 180
                                ? "Shorten the message. "
                                : ""}
                              {message.length} / 180 characters
                              {rejecting
                                ? " including the selected reason"
                                : ""}
                            </small>
                          </>
                        )}
                      </>
                    )}
                    {confirm && (
                      <div role="status">
                        <strong>
                          {rejecting
                            ? "Permanently reject this application?"
                            : choice === "approved"
                              ? "Approve " + driver.name + "?"
                              : "Send all corrections to " + driver.name + "?"}
                        </strong>
                        {rejecting ? (
                          <p>{message}</p>
                        ) : choice === "correction" ? (
                          requested.map((f) => (
                            <p key={f.id + f.side}>
                              {f.title} · {fixFor(f, fixes)?.reason}
                            </p>
                          ))
                        ) : (
                          <p>Driver and vehicle details will be verified.</p>
                        )}
                        <small>
                          This decision will be recorded and sent to the
                          driver's inbox.
                        </small>
                      </div>
                    )}
                    <div className="boardLine">
                      <button onClick={() => choose(undefined)}>Cancel</button>
                      {confirm && rejecting && (
                        <button onClick={() => confirming(false)}>
                          Edit decision
                        </button>
                      )}
                      <button
                        className={
                          rejecting ? "primary rejectDecision" : "primary"
                        }
                        disabled={!valid || blocked}
                        onClick={() => (confirm ? decide() : confirming(true))}
                      >
                        {confirm ? "Confirm decision" : "Review decision"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
            {!pending && current.decided && (
              <small>
                {labels[current.outcome]} · {time(current.decided)} · Read only
              </small>
            )}
          </fieldset>
        </>
      )}
    </section>
  );
}
